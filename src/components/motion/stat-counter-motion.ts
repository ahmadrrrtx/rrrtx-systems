"use client";

import { loadMotion } from "./gsap-loader";

/** The counter animation is optional; final, accessible figures already render. */
export function animateStat(el: HTMLElement, value: number, format: (n: number) => string) {
  let cancelled = false;
  let tween: { kill: () => void } | undefined;
  void loadMotion().then((motion) => {
    if (cancelled) return;
    const counter = { n: 0 };
    el.textContent = "0";
    tween = motion.gsap.to(counter, {
      n: value,
      duration: 1.4,
      ease: "power1.out",
      onUpdate: () => { el.textContent = format(counter.n); },
      onComplete: () => { el.textContent = format(value); },
    });
  }).catch(() => { if (!cancelled) el.textContent = format(value); });
  return () => { cancelled = true; tween?.kill(); };
}
