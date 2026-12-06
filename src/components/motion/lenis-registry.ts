import type Lenis from "lenis";

/**
 * Module-level handle on the global Lenis instance so scroll-driven sections
 * (pinned gallery, rotator step jumps) can programmatic-scroll through the
 * same smooth-scroll pipeline instead of fighting it with window.scrollTo.
 */
let instance: Lenis | null = null;

export function setLenis(lenis: Lenis | null): void {
  instance = lenis;
}

export function getLenis(): Lenis | null {
  return instance;
}

/** Scroll the page to an absolute Y position, honoring Lenis + reduced motion. */
export function scrollToY(top: number, immediate = false): void {
  const clamped = Math.max(0, top);
  if (instance) {
    instance.scrollTo(clamped, { immediate });
    return;
  }
  window.scrollTo({ top: clamped, behavior: immediate ? "auto" : "smooth" });
}
