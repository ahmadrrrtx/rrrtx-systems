import { describe, expect, it } from "vitest";
import { readFileSync, existsSync } from "node:fs";
import { join } from "node:path";

/**
 * P7 visual-redesign guards (docs/RESEARCH-visual-2026-12.md):
 *  1. The assistant ships in brand tokens only — no legacy chatbot theme
 *     (blue/purple gradients, cyan beacons, slate canvas, MessageSquare).
 *  2. The launcher sits above the WhatsApp float and mirrors between the
 *     lazy button and the real widget (no layout jump on activation).
 *  3. The hero keeps its split layout: locked type stack + framed figure
 *     with the generated brand asset.
 */

const ROOT = process.cwd();
const read = (relative: string) => readFileSync(join(ROOT, relative), "utf8");

describe("P7 assistant theme guard", () => {
  const widget = read("src/components/ChatbotWidget.tsx");
  const lazy = read("src/components/LazyChatbot.tsx");

  const FORBIDDEN: Array<[RegExp, string]> = [
    [/from-blue|to-purple|from-purple|to-blue/, "blue/purple gradient"],
    [/cyan-/, "cyan accent"],
    [/bg-slate-950|border-slate-800|text-slate-/, "slate canvas"],
    [/animate-ping/, "pulsing beacon"],
    [/MessageSquare/, "legacy chatbot icon"],
    [/bg-gradient|text-gradient/, "gradient utility"],
    [/rounded-2xl/, "off-brand radius (site uses rounded-md/lg)"],
  ];

  for (const [pattern, label] of FORBIDDEN) {
    it(`never ships: ${label}`, () => {
      for (const [name, source] of [
        ["ChatbotWidget.tsx", widget],
        ["LazyChatbot.tsx", lazy],
      ]) {
        expect(
          pattern.test(source),
          `${label} found in ${name} (${pattern})`,
        ).toBe(false);
      }
    });
  }

  it("uses the shared launcher classes in both the lazy button and the widget", () => {
    const classes =
      "inline-flex h-12 items-center gap-2 rounded-full border border-ink bg-ink px-4 text-paper";
    expect(lazy).toContain(classes);
    expect(widget).toContain(classes);
  });

  it("sits above the WhatsApp float (bottom-24 vs WhatsApp bottom-5)", () => {
    expect(lazy).toContain("bottom-24");
    expect(widget).toContain("bottom-24");
    const whatsapp = read("src/components/site/whatsapp-button.tsx");
    expect(whatsapp).toContain("bottom-5");
    expect(whatsapp).toContain("z-40");
  });

  it("discloses AI + answers only from site content", () => {
    expect(widget).toContain("AI assistant · answers from site content");
    expect(widget).toContain('id="rrrtx-guide-panel"');
    expect(widget).toContain('id="rrrtx-guide-input"');
    expect(widget).toContain('aria-live="polite"');
    // Esc closes and returns focus to the launcher
    expect(widget).toContain('"Escape"');
    expect(widget).toContain("launcherRef.current?.focus()");
  });

  it("serves the assistant from the static typed payload", () => {
    const route = read("src/app/api/chatbot/data/route.ts").replace(
      /\/\*[\s\S]*?\*\//g,
      "",
    );
    expect(route).toContain("RRRTX Assistant");
    expect(route).toContain("answer only from this site");
    expect(route).not.toContain("site_settings");
    expect(route).not.toContain("drizzle");
  });
});

describe("P7 hero split guard", () => {
  const hero = read("src/components/home/home-hero.tsx");

  it("keeps the locked copy anchors (also asserted in home-motion-guard)", () => {
    expect(hero).toContain("Systems that answer, book, and sell.");
    expect(hero).toContain("15K+ orders (brand-reported)");
    expect(hero).toContain("$7/mo agent in production");
    expect(hero).toContain("4 shipped");
    expect(hero).toContain('aria-label="Introduction"');
    expect(hero).toContain("<LineMaskHeadline");
  });

  it("ships the framed figure with the generated brand asset", () => {
    expect(hero).toContain("<figure");
    expect(hero).toContain("/assets/home/hero-system.webp");
    expect(hero).toContain('alt="Abstract topology');
    expect(existsSync(join(ROOT, "public/assets/home/hero-system.webp"))).toBe(
      true,
    );
  });

  it("keeps one primary CTA pair and the proof strip inside the hero", () => {
    expect(hero).toContain('href="/contact"');
    expect(hero).toContain('href="#work"');
    expect(hero).toContain("ProofStrip");
  });
});
