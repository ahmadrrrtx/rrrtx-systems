"use client";

import { waitForHeroPaint } from "./hero-paint";

/**
 * Code-split entry for the motion kernel (budget: JS ≤ 170 KB gz on route).
 * gsap + ScrollTrigger + SplitText + lenis never sit in the initial script
 * tags — on home, they wait for critical hero paint, then load once and cache.
 */
let pending: Promise<typeof import("./use-motion")> | null = null;

export function loadMotion(): Promise<typeof import("./use-motion")> {
  if (!pending) {
    pending = waitForHeroPaint().then(() => import("./use-motion")).catch((error) => {
      pending = null; // allow retry after a transient chunk failure
      throw error;
    });
  }
  return pending;
}
