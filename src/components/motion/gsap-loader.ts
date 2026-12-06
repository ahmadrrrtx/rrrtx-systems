"use client";

/**
 * Code-split entry for the motion kernel (budget: JS ≤ 170 KB gz on route).
 * gsap + ScrollTrigger + SplitText + lenis never sit in the initial script
 * tags — they load right after hydration, once, and are cached.
 */
let pending: Promise<typeof import("./use-motion")> | null = null;

export function loadMotion(): Promise<typeof import("./use-motion")> {
  if (!pending) {
    pending = import("./use-motion").catch((error) => {
      pending = null; // allow retry after a transient chunk failure
      throw error;
    });
  }
  return pending;
}
