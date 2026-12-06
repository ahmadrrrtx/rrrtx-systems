"use client";

import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { SplitText } from "gsap/SplitText";

/**
 * Motion kernel (plan M1–M11): gsap + ScrollTrigger + SplitText.
 * Loaded lazily through `loadMotion()` so the heavy libs stay out of the
 * initial route JS; registration happens once, client-side only.
 */
if (typeof window !== "undefined") {
  gsap.registerPlugin(ScrollTrigger, SplitText);
}

export { gsap, ScrollTrigger, SplitText };
