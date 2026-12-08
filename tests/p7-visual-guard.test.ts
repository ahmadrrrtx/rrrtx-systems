import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { join } from "node:path";

/**
 * P7 visual-redesign guards (docs/RESEARCH-visual-2026-12.md):
 *  1. The assistant ships in brand tokens only — no legacy chatbot theme
 *     (blue/purple gradients, cyan beacons, slate canvas, MessageSquare).
 *  2. The launcher sits above the WhatsApp float and mirrors between the
 *     lazy button and the real widget (no layout jump on activation).
 *  3. The hero keeps the editorial split: locked type stack left, "System
 *     Core" scene right (live WebGL + SVG poster fallback) — no framed
 *     figure, no image asset, three.js dynamic-only.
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

  it("keeps one primary CTA pair and the proof strip inside the hero", () => {
    expect(hero).toContain('href="/contact"');
    expect(hero).toContain('href="#work"');
    expect(hero).toContain("ProofStrip");
  });

  it("mounts the SystemScene behind the type stack (no framed figure)", () => {
    expect(hero).toContain("<SystemScene");
    expect(hero).toContain("relative z-10"); // copy paints above the canvas
    expect(hero).not.toContain("<figure");
    expect(hero).not.toContain("hero-system");
  });
});

describe("P7 system scene contract", () => {
  const scene = read("src/components/home/system-scene.tsx");

  it("ships three only via dynamic import (never a static from \"three\")", () => {
    expect(scene).toContain('import("three")');
    expect(scene).toContain("RoomEnvironment"); // code-only env, no HDR file
    expect(scene).not.toMatch(/from ["']three["']/);
    expect(scene).not.toMatch(/import\s+[\w*{][\w\s,{}]*from\s+["']three/);
  });

  it("boots on user intent with a timed fallback — never on first paint", () => {
    expect(scene).toContain("INTENT_EVENTS");
    expect(scene).toContain('"pointerdown"');
    expect(scene).toContain('"wheel"');
    expect(scene).toContain("BOOT_FALLBACK_MS");
    expect(scene).toContain("prefers-reduced-motion");
  });

  it("renders one static frame under reduced motion (no loop)", () => {
    expect(scene).toContain("renderOnce");
    // the rAF loop is only ever started through start(), which refuses
    // when reduced motion is on
    expect(scene).toMatch(/if \(running \|\| reduced/);
  });

  it("pauses off-screen and on hidden tabs, disposes on unmount", () => {
    expect(scene).toContain("IntersectionObserver");
    expect(scene).toContain("visibilitychange");
    expect(scene).toContain("teardown");
    expect(scene).toContain("geometry.dispose");
    expect(scene).toContain("renderer.dispose");
  });

  it("keeps the canvas aria-hidden decoration with the poster fallback", () => {
    expect(scene).toContain('aria-hidden="true"');
    expect(scene).toContain("PosterBlueprint");
    expect(scene).toContain("WebGLRenderer"); // designed failure path keeps the poster
    expect(scene).toContain("static poster fallback");
  });

  it("ships the clean text hero below lg (mobile never boots)", () => {
    expect(scene).toContain("MIN_WIDTH = 1024");
    expect(scene).toContain("lg:block");
    expect(scene).not.toContain("<figure");
  });
});
