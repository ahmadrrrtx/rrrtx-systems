"use client";

import { useEffect } from "react";

/**
 * HeroExit — the page-turn dismissal driver.
 *
 * The hero pins (sticky) inside a taller tilt runway; scroll progress
 * through the runway scrubs the dismissal like a card lifted off a
 * desk: the section tilts back on a bottom pivot under the frame's
 * perspective, drifts up and eases down in scale while the lights go
 * out early and the whole card (paper ground included) fades a beat
 * later — revealing the second section rising underneath in the same
 * scroll. A soft lift shadow breathes in under the card.
 *
 * Vars (written on the frame so the shadow slab and the section share
 * one set):
 *   --exit-rx / --exit-s / --exit-y — the card transform
 *   --lights-o  — the light field, network, rings (fade first)
 *   --content-o — the whole card incl. paper ground (fade later)
 *   --shadow-o  — the lift shadow
 *
 * Inert under prefers-reduced-motion (the runway collapses in CSS and
 * the page scrolls plainly). Values are lerped toward their scroll
 * targets each frame — buttery and reversible in both directions.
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
      const fr = frame.getBoundingClientRect();
      const hh = hero.offsetHeight || window.innerHeight;
      const runway = Math.max(fr.height - hh, 1);
      const target = clamp01(-fr.top / runway);
      q += (target - q) * 0.14;
      if (Math.abs(target - q) < 0.0008) q = target;

      // The bend is visible from the first flick; the second section's
      // card rises underneath through the same scroll (layout-synced).
      const tilt = smoothstep(0.1, 0.85, q);
      set("--exit-rx", `${(tilt * 14).toFixed(2)}deg`);
      set("--exit-s", (1 - tilt * 0.06).toFixed(4));
      set("--exit-y", `${(-smoothstep(0.1, 0.95, q) * 9).toFixed(2)}vh`);
      set("--lights-o", (1 - smoothstep(0.08, 0.5, q)).toFixed(3));
      set("--content-o", (1 - smoothstep(0.42, 0.9, q)).toFixed(3));
      set(
        "--shadow-o",
        (smoothstep(0.1, 0.5, q) * (1 - smoothstep(0.82, 1, q))).toFixed(3),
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
