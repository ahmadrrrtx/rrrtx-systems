#!/usr/bin/env node
// Measure the actual homepage HTML references, not every file in .next.
// Modern browsers do not request noModule scripts; print both totals so the
// original legacy-inclusive count is never confused with the chosen gate.
import { readFileSync, readdirSync, existsSync } from "node:fs";
import { join } from "node:path";
import { spawnSync } from "node:child_process";

const root = process.cwd();
const htmlPath = join(root, ".next/server/app/index.html");
if (!existsSync(htmlPath)) {
  console.error("Build the app first: .next/server/app/index.html is missing.");
  process.exit(1);
}
const html = readFileSync(htmlPath, "utf8");
const scripts = new Map();
const styles = new Set();

function attributes(tag) {
  const result = new Map();
  const body = tag.replace(/^<\s*[\w-]+/, "").replace(/\/?\s*>$/, "");
  for (const match of body.matchAll(/([^\s=/>]+)(?:\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s>]+)))?/g)) {
    result.set(match[1].toLowerCase(), match[2] ?? match[3] ?? match[4] ?? "");
  }
  return result;
}

for (const match of html.matchAll(/<(script|link)\b[^>]*>/gi)) {
  const kind = match[1].toLowerCase();
  const attrs = attributes(match[0]);
  const url = kind === "script" ? attrs.get("src") : attrs.get("href");
  if (!url?.startsWith("/_next/")) continue;
  const pathname = new URL(url, "http://local.invalid").pathname;
  if (kind === "script" || attrs.get("rel") === "modulepreload" ||
      (attrs.get("rel") === "preload" && attrs.get("as") === "script")) {
    const isLegacy = kind === "script" && attrs.has("nomodule");
    scripts.set(pathname, (scripts.get(pathname) ?? true) && isLegacy);
  } else if (kind === "link" && attrs.get("rel") === "stylesheet") {
    styles.add(pathname);
  }
}

const kib = (bytes) => (bytes / 1024).toFixed(2);
// Use the same system gzip -9 method as the earlier phase reports. Node's
// bundled zlib can produce slightly different byte counts for the same input.
const gzipSize = (path) => {
  const result = spawnSync("gzip", ["-9n", "-c", path], { maxBuffer: 8 * 1024 * 1024 });
  if (result.error || result.status !== 0) {
    throw new Error(`gzip -9 failed for ${path}: ${result.error?.message ?? result.stderr.toString()}`);
  }
  return result.stdout.byteLength;
};
const assetPath = (url) => join(root, ".next", url.replace(/^\/_next\//, ""));
let modern = 0;
let legacyOnly = 0;
let css = 0;
let missing = false;
for (const [url, isLegacy] of scripts) {
  const path = assetPath(url);
  if (!existsSync(path)) { console.error(`MISSING ${url}`); missing = true; continue; }
  const bytes = gzipSize(path);
  if (isLegacy) legacyOnly += bytes;
  else modern += bytes;
  console.log(`${isLegacy ? "legacy" : "modern"} ${kib(bytes).padStart(7)} KiB  ${url}`);
}
for (const url of styles) {
  const path = assetPath(url);
  if (!existsSync(path)) { console.error(`MISSING ${url}`); missing = true; continue; }
  css += gzipSize(path);
}

console.log(`Modern referenced initial JS: ${kib(modern)} KiB gz`);
console.log(`All referenced initial JS, including noModule: ${kib(modern + legacyOnly)} KiB gz`);
console.log(`Legacy-only noModule: ${kib(legacyOnly)} KiB gz`);
console.log(`Referenced CSS, separate: ${kib(css)} KiB gz`);

const chunksDir = join(root, ".next/static/chunks");
for (const name of readdirSync(chunksDir).filter((name) => name.endsWith(".js"))) {
  const path = join(chunksDir, name);
  if (readFileSync(path, "utf8").includes("WebGLRenderer")) {
    const url = `/_next/static/chunks/${name}`;
    console.log(`WebGL renderer chunk: ${kib(gzipSize(path))} KiB gz (${scripts.has(url) ? "initial" : "deferred"})`);
  }
}

if (missing || scripts.size === 0 || (process.argv.includes("--check") && modern > 170 * 1024)) {
  if (modern > 170 * 1024) console.error("Modern initial JS exceeds the 170 KiB gate.");
  process.exit(1);
}
