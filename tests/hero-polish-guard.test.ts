import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";

/**
 * Hero light-system safeguards (hero v3):
 *  1. The emerald light system is SVG/CSS + one vanilla loop — bounded
 *     layers only, no three.js / framer-motion in the home path, and the
 *     heavy blur layers are frame-diffed (idle frames write nothing).
 *  2. The word sync (hero:verb → verb-hot + signal rings) and the sticky
 *     card handoff contract stay wired exactly.
 *  3. Animation work is gated (reduced-motion, save-data, off-screen, tab
 *     hidden) and fully cleaned up on unmount.
 */

const source = (path: string) => readFileSync(join(process.cwd(), path), "utf8");

describe("hero light-system safeguards", () => {
  const lights = source("src/components/home/hero-lights.tsx");
  const effects = source("src/components/home/hero-effects.tsx");
  const hero = source("src/components/home/home-hero.tsx");
  const css = source("src/app/globals.css");

  it("is SVG/CSS light: bounded layers, frame-diffed writes, no heavyweight tech", () => {
    expect(lights).not.toMatch(/from ["']three["']/);
    expect(lights).not.toMatch(/from ["']framer-motion["']/);
    expect(lights).not.toMatch(/from ["']gsap["']|from ["']lenis["']/);
    // Bounded layer families: haze/broad, cores, one glow, two pulses.
    expect(lights.match(/data-lights-pulse-[lr]/g)?.length).toBeGreaterThanOrEqual(4);
    expect(lights).toContain("data-lights-broad");
    expect(lights).toContain("data-lights-cores");
    expect(lights).toContain("data-lights-glow");
    // Expensive layers are written only when the pose changes.
    expect(lights).toContain("if (last.bodyT !== transform)");
    expect(lights).toContain("if (last.broadOp !== broadOp)");
    // Both mirrored systems converge on one centre.
    expect(lights).toContain("translate(1200,0) scale(-1,1)");
    // The central mark is the original brand silhouette.
    expect(hero).toContain("M4 8 L10.57 15.16 L28.73 15.35");
    expect(hero).toContain("hero-core");
  });

  it("keeps the word sync and the sticky card handoff contract", () => {
    expect(lights).toContain('new CustomEvent("hero:verb"');
    expect(effects).toContain('window.addEventListener("hero:verb", onVerb)');
    expect(effects).toContain("verb-hot");
    expect(effects).toContain("is-pulsing");
    expect(effects).toContain("cueHidden");
    expect(effects).toContain("Magnetic");
    expect(effects).toContain('hero.dataset.heroCard = "ready"');
    expect(effects).toContain("hero:covered");
    expect(effects).toContain("scrollToY");
    expect(effects).toContain('aria-hidden="true"');
  });

  it("gates and cleans up all animation work", () => {
    expect(lights).toContain("prefers-reduced-motion");
    expect(lights).toContain("saveData");
    expect(lights).toContain("document.hidden");
    expect(lights).toContain("IntersectionObserver");
    expect(lights).toContain("classList.toggle(\"is-static\"");
    expect(lights).toContain("io.disconnect()");
    expect(lights).toContain("cancelAnimationFrame(raf)");
    expect(lights).toContain('document.removeEventListener("visibilitychange", onVisibility)');
    expect(effects).toContain("observer?.disconnect()");
    expect(effects).toContain("window.clearTimeout");
    // Reduced-motion / save-data rest state in CSS.
    expect(css).toContain(".hero-lights.is-static");
    expect(css).toContain(".hero-lights-footline");
    expect(css).toContain("prefers-reduced-motion: reduce");
  });
});
