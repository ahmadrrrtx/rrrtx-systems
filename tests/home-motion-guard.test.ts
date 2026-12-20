import { readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";

/**
 * P2 motion-phase guard rails (plan §e.3):
 *  1. Home path (page + home/motion components + layout) ships no three.js,
 *     no framer-motion, no legacy HeroScene — motion is gsap + lenis only.
 *  2. Homepage section order is the locked §3 order.
 *  3. Locked copy anchors (hero title, proof strip, stats triple) are present.
 */

const ROOT = process.cwd();

const read = (relative: string) =>
  readFileSync(join(ROOT, relative), "utf8");

function homePathSources(): string[] {
  const files = [
    "src/app/page.tsx",
    "src/app/layout.tsx",
    ...readdirSync(join(ROOT, "src/components/home")).map(
      (f) => `src/components/home/${f}`,
    ),
    ...readdirSync(join(ROOT, "src/components/motion")).map(
      (f) => `src/components/motion/${f}`,
    ),
  ];
  return files;
}

describe("home path motion guard", () => {
  it("never imports three statically, framer-motion, or HeroScene; three only via the hero light field's dynamic import", () => {
    const offenders: string[] = [];
    for (const file of homePathSources()) {
      const source = read(file);
      if (/from ["']three["']/.test(source)) offenders.push(`${file}: three`);
      if (/from ["']framer-motion["']/.test(source))
        offenders.push(`${file}: framer-motion`);
      if (/HeroScene/.test(source)) offenders.push(`${file}: HeroScene`);
      // three.js reaches the home path only through the hero light
      // field's code-split dynamic import — never anywhere else.
      if (/import\(["']three["']\)/.test(source) && !file.endsWith("hero-lights-gl.tsx"))
        offenders.push(`${file}: dynamic three outside hero-lights-gl`);
    }
    expect(offenders).toEqual([]);
  });

  it("keeps gsap/lenis behind the lazy loader (no eager kernel imports)", () => {
    const eager: string[] = [];
    for (const file of homePathSources()) {
      if (file.endsWith("motion/use-motion.ts")) continue; // the kernel itself
      if (file.endsWith("motion/gsap-loader.ts")) continue; // the loader
      const lines = read(file)
        .split("\n")
        .map((line) => line.trim())
        .filter((line) => line.startsWith("import ") && !line.startsWith("import type"));
      for (const line of lines) {
        if (/from ["']gsap["']|from ["']gsap\//.test(line))
          eager.push(`${file}: gsap (${line})`);
        if (/from ["']lenis["']/.test(line))
          eager.push(`${file}: lenis (${line})`);
      }
    }
    expect(eager).toEqual([]);
  });
});

describe("homepage locked structure (plan §3)", () => {
  const page = read("src/app/page.tsx");

  it("renders the nine sections in the locked order", () => {
    const order = [
      "<HomeHero />",
      "<BuildStage />",
      "<TwoDoors />",
      "<SelectedWork",
      "<PrinciplesProcess />",
      "<StatsSection />",
      "<FounderSection />",
      "<InsightsTeaser",
      "<CTABand />",
    ];
    let cursor = -1;
    for (const marker of order) {
      const at = page.indexOf(marker);
      expect(at, `missing section marker ${marker}`).toBeGreaterThan(-1);
      expect(at, `section ${marker} out of order`).toBeGreaterThan(cursor);
      cursor = at;
    }
  });

  it("keeps the locked hero title and absolute metadata title", () => {
    const hero = read("src/components/home/home-hero.tsx");
    // Three controlled line-blocks with verb hooks (task §2 exact structure).
    expect(hero).toContain("Systems that");
    expect(hero).toContain('data-verb="answer"');
    expect(hero).toContain('data-verb="book"');
    expect(hero).toContain('data-verb="sell"');
    expect(page).toContain(
      "Custom Websites, Ecommerce & AI Automations | RRRTX SYSTEMS",
    );
    // Proof strip — task-exact copy (fragments span JSX lines deliberately).
    expect(hero).toContain("orders on a storefront we built");
    expect(hero).toContain("(brand-reported)");
    expect(hero).toContain("$7/mo");
    expect(hero).toContain("AI agent in");
    expect(hero).toContain("shipped systems");
    expect(hero).toContain("source-linked");
  });

  it("keeps the locked stats triple with the brand-reported caveat", () => {
    const stats = read("src/components/home/stats.tsx");
    expect(stats).toContain("value={15000}");
    expect(stats).toContain("value={7}");
    expect(stats).toContain("value={4}");
    expect(stats).toContain("(brand-reported)");
  });

  it("keeps the four locked disciplines (round 10 rebuild)", () => {
    const stage = read("src/components/home/build-stage.tsx");
    for (const word of [
      "Storefronts & Websites",
      "AI Agents & Automations",
      "Dashboards & Chatbots",
      "Full-Stack Systems",
    ]) {
      expect(stage).toContain(word);
    }
    // The panel is server-rendered: the island must not own the copy.
    expect(stage).not.toContain('"use client"');
    expect(stage).toContain("<BuildTabs tabs={TABS} />");
  });
});
