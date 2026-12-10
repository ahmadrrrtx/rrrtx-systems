import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";

const source = (path: string) => readFileSync(join(process.cwd(), path), "utf8");

describe("P1 hero polish safeguards", () => {
  const stage = source("src/components/home/hero-stage.tsx");
  const scene = source("src/components/hero-live/hero-scene.tsx");
  const interactions = source("src/components/hero-live/hero-interactions.ts");
  const css = source("src/app/globals.css");

  it("keeps one bounded, deferred Three particle cloud and the approved poster", () => {
    expect(scene.match(/new THREE\.Points\(/g)).toHaveLength(1);
    expect(scene).toContain("const PARTICLE_COUNT = 140");
    expect(scene).toContain("opacity: 0.22");
    expect(stage).toContain('import("@/components/hero-live/hero-scene")');
    expect(stage).toContain("{poster}");
    expect(stage).toContain("data-hero-fallback-layers");
    expect(scene).not.toContain("makeShadowTexture");
    expect(css).toContain(".hero-contact-ellipse");
    expect(css).toContain("clip-path: inset(0 0 12% 0)");
  });

  it("keeps the persistent toggle distinct from temporary holds and deliberate turns", () => {
    expect(stage).toContain("aria-pressed={paused}");
    expect(stage).toContain("data-hero-motion-toggle");
    expect(stage).toContain("data-hero-mark-control");
    expect(scene).toContain("!userPaused && !interactionHold && turnStarted === null");
    expect(interactions).toContain("now - lastActivation < 1200");
    expect(interactions).toContain('verb("answer")');
    expect(interactions).toContain('verb("book"), 300');
    expect(interactions).toContain('verb("sell"), 600');
    expect(css).toContain("min-height: 44px");
  });

  it("gates and cleans up animation work and composes bounded outline offsets", () => {
    expect(stage).toContain("conn?.saveData");
    expect(scene).toContain("motionPreference.matches");
    expect(scene).toContain("io.unobserve(host)");
    expect(scene).toContain("io.takeRecords()");
    expect(scene).toContain('motionPreference.removeEventListener("change", onMotionPreference)');
    expect(interactions).toContain("Math.max(-10, Math.min(10, value))");
    expect(interactions).toContain("observer.disconnect()");
    expect(interactions).toContain("window.clearTimeout(timer)");
    expect(interactions).toContain('window.removeEventListener("hero:request-activation", activate)');
    expect(scene).toContain("cancelAnimationFrame(rafId)");
    expect(scene).toContain("renderer.dispose()");
    expect(css).toContain("var(--hero-outline-y, 0px) + var(--hero-outline-scroll, 0px)");
  });
});
