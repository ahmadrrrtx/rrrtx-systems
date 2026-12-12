import { describe, expect, it } from "vitest";
import { readFileSync, readdirSync, statSync } from "node:fs";
import path from "node:path";

/**
 * P4 exit gate: zero price contradictions. The locked pricing (plan §e.2) is
 * Discovery $250 credited · Custom builds $2,500–8,000 · Care & growth
 * $300+/mo · Desk on its subdomain — and the legacy ranges must not survive
 * anywhere on the new surfaces.
 */

function walk(target: string): string[] {
  const stats = statSync(target, { throwIfNoEntry: false });
  if (!stats) return [];
  if (!stats.isDirectory()) return [target];
  return readdirSync(target).flatMap((entry) => {
    const full = path.join(target, entry);
    return walk(full);
  });
}

function readSources(...dirs: string[]): string {
  return dirs
    .flatMap((dir) => walk(path.join(__dirname, "..", dir)))
    .filter((file) => /\.(tsx?|jsx?)$/.test(file))
    .map((file) => readFileSync(file, "utf8"))
    .join("\n");
}

const NEW_SURFACES = ["src/app/pricing", "src/app/systems", "src/app/about", "src/app/not-found.tsx"];

describe("P4 pricing lock", () => {
  const source = readSources(...NEW_SURFACES);

  it("publishes the locked ranges", () => {
    expect(source).toContain("$250");
    expect(source).toContain("$2,500 – $8,000");
    expect(source).toContain("$300+ / month");
    expect(source).toContain("desk.rrrtx-systems.com");
  });

  it("carries no legacy or contradictory prices", () => {
    // scan rendered strings only — strip line/block comments so prose about
    // the old ranges cannot false-positive
    const flat = source
      .replace(/\/\*[\s\S]*?\*\//g, "")
      .replace(/(^|[^:])\/\/.*$/gm, "$1");
    const forbidden = [
      /\$500\s*[–-]\s*\$10,000/,
      /\$100\s*[–-]\s*\$300/,
      /\$500\+\s*\/ month/,
      /\$50,000/,
      /50k/i,
      /\$10,000/,
      /\$500/,
    ];
    for (const pattern of forbidden) {
      expect(flat, String(pattern)).not.toMatch(pattern);
    }
  });

  it("carries no legacy theme or framer leftovers on new surfaces", () => {
    for (const banned of ["text-gradient", "#22d3ee", "bg-[#020617]", "framer-motion", "slate-400"]) {
      expect(source, banned).not.toContain(banned);
    }
  });
});

describe("P4 systems + about structure", () => {
  const systems = readSources("src/app/systems");
  // Round 14: the four systems are typed once in lib and imported by both the
  // page and every detail route, so the lock has to read that source too.
  const systemData = readFileSync(
    path.join(__dirname, "..", "src/lib/systems-data.ts"),
    "utf8",
  );
  const about = readSources("src/app/about");

  it("locks the systems heading, four systems, and don't-do line", () => {
    const flat = systems.replace(/\s+/g, " ");
    // Owner change (round 14): Desk is a service, so the page promises four and
    // the heading says four. The four names now live in one typed source.
    expect(flat).toContain("Four systems. One standard.");
    expect(systemData).toContain("Front Desk");
    expect(systemData).toContain("Commerce & Web Systems");
    expect(systemData).toContain("AI Agents & Automation");
    expect(systemData).toContain("Full-Stack Systems");
    expect(flat).toContain(
      "Template resells · logo-only projects · ad-spend management · crypto builds.",
    );
    // folds /process and /faq
    expect(systems).toContain("PROCESS_STAGES");
    expect(systems).toContain("faq-content");
  });

  it("keeps about copy and the trimmed engineering list", () => {
    expect(about).toContain("We Build Systems.");
    expect(about).toContain("Not Just Websites.");
    expect(about).toContain('id="engineering"');
    // exactly the ~12 tools actually used — no legacy long-tail
    expect(about).not.toMatch(/\b(Rust|Nginx|MongoDB|Firebase)\b/);
    const toolCount = (about.match(/category: "/g) ?? []).length;
    expect(toolCount).toBe(12);
  });

  it("custom 404 uses brand primitives and new IA links", () => {
    const notFound = readSources("src/app/not-found.tsx");
    expect(notFound).toContain("This route has not shipped.");
    expect(notFound).toContain('href="/"');
    expect(notFound).toContain('href="/work"');
    expect(notFound).toContain("HalftoneNumber");
    expect(notFound).not.toContain("/services");
    expect(notFound).not.toContain("#020617");
  });
});
