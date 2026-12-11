import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import path from "node:path";

/**
 * The 404 is the one page every mistyped URL lands on, and it carries a canvas
 * loop. These guards keep the honest parts honest: a no-JS floor, a reduced
 * motion path, no layout shift, and no runaway paint when offscreen.
 */
const read = (file: string) => readFileSync(path.join(__dirname, "..", file), "utf8");

describe("404 halftone band", () => {
  const tsx = read("src/components/not-found/halftone-number.tsx");
  const css = read("src/components/not-found/halftone-number.css");
  const page = read("src/app/not-found.tsx");

  it("ships a no-JS floor that CSS can paint without script", () => {
    expect(tsx).toContain('className="halftone-fallback"');
    // The floor is masked text, not pattern-filled SVG (which misregisters).
    expect(css).toContain("mask-image");
    expect(tsx).not.toContain("<pattern");
  });

  it("retires the floor once the canvas has painted", () => {
    expect(tsx).toContain('wrap.dataset.ready = "true"');
    expect(css).toContain('.halftone-band[data-ready="true"] .halftone-fallback');
    expect(css).toContain("opacity: 0");
  });

  it("honours reduced motion: one static frame, no listeners, no glow chase", () => {
    expect(tsx).toContain('matchMedia("(prefers-reduced-motion: reduce)")');
    expect(tsx).toMatch(/if \(reduced\) \{\s*paint\(performance\.now\(\)\);/);
    expect(css).toMatch(/@media \(prefers-reduced-motion: reduce\)/);
  });

  it("keeps green strictly a pointer response", () => {
    // Without engagement the field must stay pure ink.
    expect(tsx).toContain("const engaged = pointer.active || ring > 0.02;");
    expect(tsx).toContain("const hot = engaged ?");
  });

  it("stops painting when offscreen or when the tab is hidden", () => {
    expect(tsx).toContain("IntersectionObserver");
    expect(tsx).toContain("if (onScreen && !document.hidden) paint(now);");
  });

  it("does not reserve a shifting box: the band has a fixed aspect ratio", () => {
    expect(css).toContain("aspect-ratio");
  });

  it("keeps the locked copy, actions and decorative semantics", () => {
    expect(page).toContain("This route has not shipped.");
    expect(page).toContain('aria-hidden="true"');
    expect(page).toContain('href="/"');
    expect(page).toContain('href="/work"');
    expect(page).toContain("robots: { index: false, follow: false }");
  });
});
