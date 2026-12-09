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
  const launcher = read("src/components/chatbot-launcher.tsx");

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
        ["chatbot-launcher.tsx", launcher],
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
    // The pill markup ships in chatbot-launcher (initial-JS split); the
    // LazyChatbot shell keeps it out of the critical path.
    expect(launcher).toContain(classes);
    expect(lazy).toContain("chatbot-launcher"); // dynamic mount shell
    expect(widget).toContain(classes);
  });

  it("is the single floating action (WhatsApp circle removed)", () => {
    expect(launcher).toContain("bottom-5 right-5");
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

describe("P7 stage contract (hero v2 — CHAPTERS-PLAN §C–§G)", () => {
  const stage = read("src/components/home/hero-stage.tsx");
  const hero = heroSource();

  it("ships a static still of the approved scene as the SSR fallback", () => {
    expect(hero).toContain("LiveSystemPoster");
    expect(existsSync(join(ROOT, "src/components/home/poster-plate.tsx"))).toBe(false);
    expect(existsSync(join(ROOT, "public/assets/live-system-poster.webp"))).toBe(true);
    expect(read("src/components/home/live-system-poster.tsx")).toContain('data-live-system-poster');
    expect(stage).toContain("{poster}");
    expect(stage).toContain('aria-hidden="true"');
    expect(stage).toContain("data-hero-stage");
    expect(stage).toContain("aspect-[4/3]"); // fixed aspect ≥768, zero CLS
    expect(stage).toContain("h-[240px]"); // mobile stage height (task §C)
  });

  it("keeps three.js fully out of the home path", () => {
    expect(heroSource()).not.toMatch(/from ["']three["']/);
    expect(stage).not.toMatch(/from ["']three["']/);
    // scene lives behind the hero-live dynamic import only
    expect(stage).toContain('import("@/components/hero-live/hero-scene")');
    expect(stage).not.toMatch(/from ["']@\/components\/hero-live\//);
    expect(
      existsSync(join(ROOT, "src/components/home/system-scene.tsx")),
    ).toBe(false);
    expect(existsSync(join(ROOT, "src/components/hero-live/hero-scene.tsx"))).toBe(
      true,
    );
  });

  it("arms the §E loader gates (kill switch first, ≥768, fine, idle)", () => {
    expect(stage).toContain('NEXT_PUBLIC_HERO_3D === "off"');
    expect(stage).toContain("if (killSwitchOff) return");
    expect(stage).toContain("(min-width: 768px)");
    expect(stage).toContain("(pointer: fine)");
    expect(stage).toContain("prefers-reduced-motion");
    expect(stage).toContain("saveData");
    expect(stage).toContain('classList.add("is-save-data")');
    expect(read("src/app/globals.css")).toContain(".is-save-data .hero-ambient-dots");
    expect(stage).toContain("requestIdleCallback");
    expect(stage).toContain("prepareAfterHeroPaint");
    expect(stage).toContain("waitForHeroPaint");
    expect(read("src/components/motion/hero-paint.ts")).toContain("animation.finished");
    expect(stage).toContain('rootMargin: "200px"');
  });

  it("wires ambient layers + entrance/verb and the non-fading card handoff", () => {
    expect(hero).toContain("hero-dotgrid"); // §D.1 dot grid, zero JS
    expect(hero).toContain("DepthArcs"); // §D.3 two concentric arcs
    expect(stage).toContain("hero-ambient-dots"); // §D.2 poster-path 8 dots
    // Preserve the approved clipped, staggered headline entrance.
    const entrance = read("src/app/globals.css").match(/@keyframes hero-line-in\s*\{([\s\S]*?)\n\}/)?.[1];
    expect(entrance).toContain("clip-path: inset(0 0 100% 0)");
    expect(entrance).toContain("translateY(24px)");
    expect(stage).toContain("hero:verb");
    expect(stage).toContain("cueHidden"); // scroll cue fades after first scroll
    expect(stage).toContain("Magnetic");
    expect(stage).toContain('hero.dataset.heroCard = "ready"');
    expect(stage).toContain('hero:covered');
    expect(stage).not.toContain("opacity: 0.2"); // owner removed old exit fade
    expect(stage).not.toContain('end: "+=60vh"');
    expect(stage).not.toContain("pin: true"); // no extra ScrollTrigger pin
  });
});

function heroSource(): string {
  return read("src/components/home/home-hero.tsx");
}
