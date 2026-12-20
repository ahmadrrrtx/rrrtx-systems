import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";

/**
 * Hero light-field safeguards (hero v4):
 *  1. The emerald light field is one fullscreen shader quad + a DOM
 *     scaffold — three.js only via the code-split dynamic import, and the
 *     copy panel's zone is masked out of the glow so the words stay crisp.
 *  2. The word sync (hero:verb → verb-hot + signal rings) and the sticky
 *     card handoff contract stay wired exactly.
 *  3. Animation work is gated (reduced-motion, save-data, off-screen,
 *     covered, tab hidden) and fully cleaned up on unmount; context loss
 *     falls back to the CSS still layer.
 */

const source = (path: string) => readFileSync(join(process.cwd(), path), "utf8");

describe("hero light-field safeguards", () => {
  const lights = source("src/components/home/hero-lights-gl.tsx");
  const effects = source("src/components/home/hero-effects.tsx");
  const hero = source("src/components/home/home-hero.tsx");
  const css = source("src/app/globals.css");

  it("is one shader quad + scaffold: code-split three, masked panel zone, no heavyweight scene", () => {
    expect(lights).toContain('await import("three")');
    expect(lights).not.toMatch(/from ["']three["']/);
    expect(lights).not.toMatch(/from ["']framer-motion["']/);
    expect(lights).not.toMatch(/GLTFLoader|OrbitControls|Raycaster/);
    // one quad, no scene graph weight
    expect(lights).toContain("PlaneGeometry(2, 2)");
    expect(lights).toContain("OrthographicCamera");
    // the copy panel's zone is kept clear of the glow
    expect(lights).toContain("uPanel");
    expect(lights).toContain("measurePanel");
    expect(lights).toContain(".hero-copy-panel");
    // the convergence follows the mark's centre
    expect(lights).toContain("uCenterX");
    expect(lights).toContain(".hero-core");
    // the central mark is the original brand silhouette
    expect(hero).toContain("M4 8 L10.57 15.16 L28.73 15.35");
    expect(hero).toContain("hero-core");
    expect(hero).toContain("HeroNetwork");
  });

  it("keeps the word sync and the sticky card handoff contract", () => {
    expect(lights).toContain('new CustomEvent("hero:verb"');
    expect(lights).toContain("VERBS");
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
    expect(lights).toContain('classList.toggle("is-static"');
    expect(lights).toContain("webglcontextlost");
    expect(lights).toContain("is-fallback");
    expect(lights).toContain("io.disconnect()");
    expect(lights).toContain("cancelAnimationFrame(raf)");
    expect(lights).toContain('document.removeEventListener("visibilitychange", onVisibility)');
    expect(lights).toContain("dispose()");
    expect(effects).toContain("observer?.disconnect()");
    expect(effects).toContain("window.clearTimeout");
    // Reduced-motion / save-data rest state in CSS.
    expect(css).toContain(".hero-lights-gl");
    expect(css).toContain(".hero-lights-fallback");
    expect(css).toContain("prefers-reduced-motion: reduce");
  });
});
