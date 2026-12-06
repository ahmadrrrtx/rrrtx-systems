/** Render brand SVG sources to PNG with resvg (no browser needed). */
import { Resvg } from "@resvg/resvg-js";
import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const jobs = [
  { src: "build/og-default.svg", out: "public/brand/og-default.png", width: 1200 },
  { src: "build/apple-touch-icon.svg", out: "public/brand/apple-touch-icon.png", width: 180 },
];

for (const job of jobs) {
  const svg = readFileSync(join(root, job.src), "utf8");
  const resvg = new Resvg(svg, {
    fitTo: { mode: "width", value: job.width },
    background: "rgba(0,0,0,0)",
  });
  const png = resvg.render().asPng();
  mkdirSync(dirname(join(root, job.out)), { recursive: true });
  writeFileSync(join(root, job.out), png);
  console.log(`wrote ${job.out} (${png.length} bytes)`);
}
