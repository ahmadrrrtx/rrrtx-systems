import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";

const root = process.cwd();
const read = (path: string) => readFileSync(join(root, path), "utf8");

describe("P3 decision cards and scroll system", () => {
  it("keeps the exact two-door positioning, features, and destinations", () => {
    const doors = read("src/components/home/two-doors.tsx");
    for (const text of [
      'id="doors"', 'aria-label="Two doors"', "02 — TWO WAYS WE WORK", "Two ways we work",
      "PRODUCT · GULF", "STUDIO · WORLDWIDE", "RRRTX Desk", "Custom Systems",
      "The AI front desk for Gulf service businesses. Every WhatsApp answered in seconds, every job booked — in English, Arabic, Hindi and Urdu. Installed in 7 days. Owned by you, run by us.",
      "Commerce platforms, business websites, and AI agents built around your logic — not a template with different colors. Real integrations, clean architecture, full ownership.",
      "WhatsApp-native", "4 languages", "daily revenue digest", "Next.js + Turso", "real integrations", "source owned",
      "Explore Desk", "Scope a build", "https://desk.rrrtx-systems.com", 'href: "/contact"',
      "template resells · logo-only projects · ad-spend management · crypto builds.", 'href="/audit"',
    ]) expect(doors).toContain(text);
    expect(doors).toContain('className="door-card"');
    expect(doors).toContain("aria-labelledby");
    expect(doors).not.toContain("<Button"); // no nested interactive CTA
  });

  it("uses static visual bands, whole-card focus/hover and 120px chapter rhythm", () => {
    const css = read("src/components/home/two-doors.css");
    // The rebuilt "what we build" chapter keeps the same 120px rhythm, now
    // expressed as a vertical padding on its own stylesheet.
    expect(css).toContain("padding-block: 120px");
    const build = read("src/components/home/build-tabs.css");
    // The chapter keeps a tall card rhythm (round 10: sticky card + tab panel).
    expect(build).toMatch(/\.capabilities-section\s*\{[^}]*padding:\s*2\.25rem 0 2\.5rem/);
    expect(css).toContain(".door-card:focus-within");
    expect(css).toContain(".door-card-link::before { position: absolute; inset: 0;");
    expect(css).toContain(".door-card:hover .door-art");
    expect(css).toContain("prefers-reduced-motion");
    expect(css).toMatch(/\.door-visual\s*\{[^}]*height:\s*300px/);
    expect(css).toMatch(/\.door-card\s*\{[^}]*border:\s*1px solid rgb\(16 18 16 \/ 0\.12\)/);
    expect(css).toContain("desk-typing-window 1.2s");
    expect(css).toContain("desk-reply-in 1.2s");
    expect(css).not.toMatch(/desk-typing[^\n]*infinite/);
    expect(read("src/components/home/two-doors.tsx")).toContain('<Reveal className="door-art desk-art">');
    expect(read("src/components/home/work-enhancement.ts")).toContain("guardDeskTyping");
  });

  it("removes the older R artwork and hero exit fade without removing the light system", () => {
    expect(existsSync(join(root, "src/components/home/system-scene.tsx"))).toBe(false);
    expect(existsSync(join(root, "src/components/HeroScene.tsx"))).toBe(false);
    expect(existsSync(join(root, "src/components/home/poster-plate.tsx"))).toBe(false);
    // The heavyweight scene + poster were retired by the light field (v4).
    expect(existsSync(join(root, "src/components/hero-live"))).toBe(false);
    expect(existsSync(join(root, "src/components/home/hero-lights-gl.tsx"))).toBe(true);
    const effects = read("src/components/home/hero-effects.tsx");
    expect(effects).not.toContain("opacity: 0.2");
    expect(effects).not.toContain("+=60vh");
    expect(effects).toContain('hero.dataset.heroCard = "ready"');
    expect(effects).toContain("scrollToY(naturalFocusTop");
    // The light loop rests while covered/hidden (reversible handoff contract).
    expect(read("src/components/home/hero-lights-gl.tsx")).toContain("!covered");
    expect(read("src/app/globals.css")).not.toContain("poster-float");
  });

  it("keeps global progress separate, lazy, transform-only and available under reduced motion", () => {
    const progress = read("src/components/motion/scroll-progress.tsx");
    const css = read("src/app/globals.css");
    expect(read("src/app/layout.tsx")).toContain("<ScrollProgress />");
    expect(progress).toContain('id: "global-scroll-progress"');
    expect(progress).toContain("motion.ScrollTrigger.create");
    expect(progress).toContain("fill.style.transform = `scaleX(");
    expect(progress).toContain("window.addEventListener(\"scroll\"");
    expect(progress).toContain("trigger?.kill()");
    expect(progress).not.toContain("prefers-reduced-motion"); // state indicator stays active
    expect(css).toContain(".scroll-progress-fill");
    expect(css).toContain("height: 2px");
  });
});
