import { describe, expect, it } from "vitest";
import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";

/**
 * P7 visual-redesign guards (docs/HERO-PLAN.md + task "The Live System"):
 *  1. The assistant ships in brand tokens only — no legacy chatbot theme
 *     (blue/purple gradients, cyan beacons, slate canvas, MessageSquare).
 *  2. The launcher is the SINGLE floating action (WhatsApp circle deleted)
 *     and mirrors between the lazy button and the real widget.
 *  3. The hero keeps the task structure: kicker row + chip, three H1
 *     line-blocks with data-verb hooks, exact copy, inline poster stage —
 *     no framed figure, no image asset, no static three.js in home path.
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
      "inline-flex h-12 items-center gap-2 rounded-full border border-ink bg-paper px-4 text-ink";
    expect(lazy).toContain(classes);
    expect(widget).toContain(classes);
  });

  it("is the single floating action (WhatsApp circle removed)", () => {
    expect(lazy).toContain("bottom-5 right-5");
    expect(widget).toContain("bottom-5 right-5");
    expect(
      existsSync(join(ROOT, "src/components/site/whatsapp-button.tsx")),
    ).toBe(false);
    const layout = read("src/app/layout.tsx");
    expect(layout).not.toContain("WhatsappButton");
    expect(layout).toContain("<LazyChatbot />");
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

describe("P7 hero structure guard (task §2)", () => {
  const hero = read("src/components/home/home-hero.tsx");

  it("keeps the task-exact copy anchors", () => {
    expect(hero).toContain("ENGINEERING STUDIO · PUNJAB → WORLDWIDE");
    expect(hero).toContain("Accepting engagements");
    expect(hero).toContain("Systems that");
    expect(hero).toContain('data-verb="answer"');
    expect(hero).toContain('data-verb="book"');
    expect(hero).toContain('data-verb="sell"');
    expect(hero).toContain("Every line of code.");
    expect(hero).toContain('aria-label="Introduction"');
    expect(hero).toContain("ProofStrip");
    expect(hero).toContain("orders on a storefront we built");
    expect(hero).toContain("source-linked");
  });

  it("keeps one primary CTA pair wired to /contact and /work", () => {
    expect(hero).toContain('href="/contact"');
    expect(hero).toContain('href="/work"');
    expect(hero).toContain("See the work");
    expect(hero).not.toContain('href="#work"');
  });

  it("mounts the poster stage with hero-scoped tokens (no framed figure)", () => {
    expect(hero).toContain("<HeroStage");
    expect(hero).toContain("hero-scope"); // D1: task hexes, hero subtree only
    expect(hero).not.toContain("<figure");
    expect(hero).not.toContain("hero-system");
    expect(hero).not.toContain("LineMaskHeadline");
  });
});

describe("P7 stage contract (P1 — scene lands in P2)", () => {
  const stage = read("src/components/home/hero-stage.tsx");

  it("ships the hand-built inline poster as the SSR visual", () => {
    expect(stage).toContain("PosterPlate");
    expect(stage).toContain('aria-hidden="true"');
    expect(stage).toContain("data-hero-stage");
    expect(stage).toContain("aspect-[4/3]"); // fixed aspect = zero CLS
  });

  it("keeps three.js fully out of the home path", () => {
    expect(heroSource()).not.toMatch(/from ["']three["']/);
    expect(stage).not.toMatch(/from ["']three["']/);
    // the superseded P1 scene file is gone; P2 mounts behind a dynamic import
    expect(
      existsSync(join(ROOT, "src/components/home/system-scene.tsx")),
    ).toBe(false);
  });

  it("wires the entrance + verb-sync chrome", () => {
    expect(stage).toContain("hero:verb");
    expect(stage).toContain("cueHidden"); // scroll cue fades after first scroll
    expect(stage).toContain("Magnetic");
    expect(stage).toContain("prefers-reduced-motion");
  });
});

function heroSource(): string {
  return read("src/components/home/home-hero.tsx");
}
