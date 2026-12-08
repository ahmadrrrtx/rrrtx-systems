import { describe, expect, it } from "vitest";
import { readFileSync, readdirSync, statSync } from "node:fs";
import { join } from "node:path";

/**
 * Plan §e.3 — brand grep guards for the editorial redesign.
 *
 * Scans every source file for legacy-theme and legacy-structure tokens that
 * must never come back. The admin dashboard keeps its dark operator theme on
 * purpose, so `src/app/dashboard/**` and DashboardLayout are excluded.
 */

const ROOT = join(__dirname, "..", "src");

/** Forbidden tokens: [pattern, human label]. */
const FORBIDDEN: Array<[RegExp, string]> = [
  [/#22d3ee/, "old cyan accent"],
  [/text-gradient/, "gradient text utility"],
  [/glassmorphism|backdrop-blur/, "glass effect"],
  [/from ["']framer-motion["']/, "framer-motion import"],
  [/from ["']three["']/, "three.js import"],
  [/\b0313 \d/, "old local phone format (use +92 313 778 1543)"],
  [/\$500–\$10,000/, "old price band"],
  [/Scto Grotesk/, "retired typeface"],
  [/bg-\[#020617\]/, "old dark canvas"],
];

function walk(dir: string, out: string[] = []): string[] {
  for (const entry of readdirSync(dir)) {
    const full = join(dir, entry);
    if (statSync(full).isDirectory()) {
      walk(full, out);
    } else if (/\.(ts|tsx)$/.test(entry)) {
      out.push(full);
    }
  }
  return out;
}

function stripComments(source: string): string {
  return source.replace(/\/\*[\s\S]*?\*\//g, "").replace(/(^|[^:])\/\/[^\n]*/g, "$1");
}

describe("brand grep guards (plan §e.3)", () => {
  const files = walk(ROOT).filter((file) => {
    const rel = file.slice(ROOT.length);
    // Admin dashboard keeps the dark operator theme.
    if (rel.includes("/app/dashboard/")) return false;
    if (file.endsWith("DashboardLayout.tsx")) return false;
    return true;
  });

  it("scans the public source tree", () => {
    expect(files.length).toBeGreaterThan(40);
  });

  for (const [pattern, label] of FORBIDDEN) {
    it(`never ships: ${label}`, () => {
      const offenders: string[] = [];
      for (const file of files) {
        // Single sanctioned three.js boundary: the hero-live scene module
        // (raw three, dynamic-imported by hero-stage — CHAPTERS-PLAN Q1).
        if (label === "three.js import" && file.includes("/hero-live/")) {
          continue;
        }
        const source = stripComments(readFileSync(file, "utf8"));
        if (pattern.test(source)) offenders.push(file.slice(ROOT.length + 1));
      }
      expect(offenders, `${pattern} found in:\n${offenders.join("\n")}`).toEqual([]);
    });
  }
});
