"use client";

import { useEffect } from "react";

/**
 * HeroExit — the page-turn dismissal driver.
 *
 * Scroll scrubs the hero's exit like a card being lifted away: the whole
 * section tilts back on a bottom pivot (rotateX under the frame's
 * perspective), drifts up and scales down a touch, while the lights go
 * out mid-tilt and the copy fades a beat later. A soft lift shadow
 * breathes in under the card. Then the next section's seam completes
 * the page change.
 *
 * All motion is transform/opacity via CSS custom properties written on
 * the tilt frame (so the shadow slab and the section share one set):
 *   --exit-rx / --exit-s / --exit-y — the card transform
 *   --lights-o  — the light field, network, rings (fade first)
 *   --content-o — copy, CTAs, mark, proof (fade a beat later)
 *   --shadow-o  — the lift shadow
 *
 * Inert under prefers-reduced-motion (plain scroll). Values are lerped
 * toward their scroll targets each frame for a buttery, scrubbed feel
 * that works in both scroll directions.
 */

const clamp01 = (x: number) => Math.min(1, Math.max(0, x));
const smoothstep = (a: number, b: number, x: number) => {
  const t = clamp01((x - a) / (b - a));
  return t * t * (3 - 2 * t);
};

export default function HeroExit() {
  useEffect(() => {
    const frame = document.querySelector<HTMLElement>(".hero-tilt-frame");
    const hero = document.querySelector<HTMLElement>('section[aria-label="Introduction"]');
    if (!frame || !hero) return;

    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
    if (reduced.matches) return;

    let raf = 0;
    let q = 0;
    const last: Record<string, string> = {};
    const set = (name: string, value: string) => {
      if (last[name] === value) return;
      last[name] = value;
      frame.style.setProperty(name, value);
    };

    const tick = () => {
      const r = hero.getBoundingClientRect();
      const h = Math.max(r.height, 1);
      // 1 slightly before the hero fully leaves, so the card is gone
      // by the time the next section's seam arrives.
      const target = clamp01(-r.top / (h * 0.72));
      q += (target - q) * 0.14;
      if (Math.abs(target - q) < 0.0008) q = target;

      const tilt = smoothstep(0.3, 1, q);
      set("--exit-rx", `${(tilt * 13).toFixed(2)}deg`);
      set("--exit-s", (1 - tilt * 0.05).toFixed(4));
      set("--exit-y", `${(-tilt * 3.2).toFixed(2)}vh`);
      set("--lights-o", (1 - smoothstep(0.26, 0.7, q)).toFixed(3));
      set("--content-o", (1 - smoothstep(0.48, 0.9, q)).toFixed(3));
      set(
        "--shadow-o",
        (smoothstep(0.3, 0.62, q) * (1 - smoothstep(0.86, 1, q))).toFixed(3),
      );

      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(raf);
      for (const name of Object.keys(last)) frame.style.removeProperty(name);
    };
  }, []);

  return null;
}
