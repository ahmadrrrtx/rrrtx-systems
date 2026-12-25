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
 * Performance: geometry is cached and measured only on resize, the hot
 * path is pure arithmetic over window.scrollY, and the rAF loop sleeps
 * whenever the scrub settles — scroll events wake it. The scaffold's
 * SMIL sparks pause once the page has fully turned. Inert under
 * prefers-reduced-motion (the runway collapses in CSS).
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

    const network = hero.querySelector<SVGSVGElement>(".hero-network");
    const setTurned = (turned: boolean) => {
      // the invisible, turned card must not swallow clicks meant for the
      // chapter beneath it
      frame.classList.toggle("is-turned", turned);
    };

    let frameTop = 0;
    let runway = 1;
    const measure = () => {
      // Document-absolute (rect + scrollY), never offsetTop — the frame's
      // offset parent is not the document, and a stale measure plays the
      // whole turn in slow motion.
      const fr = frame.getBoundingClientRect();
      const hr = hero.getBoundingClientRect();
      frameTop = fr.top + window.scrollY;
      runway = Math.max(fr.height - hr.height, 1);
    };
    measure();
    // Self-healing: fonts settle after hydration, and the first layout can
    // differ from the emulated one — so re-measure when they land, and once
    // more every time a scroll gesture wakes the driver.
    window.addEventListener("load", measure);
    window.addEventListener("resize", measure);
    window.addEventListener("orientationchange", measure);
    if (document.fonts?.ready) {
      document.fonts.ready.then(measure).catch(() => {});
    }
    const measureRo =
      typeof ResizeObserver === "undefined" ? null : new ResizeObserver(measure);
    measureRo?.observe(frame);
    measureRo?.observe(hero);
    window.requestAnimationFrame(measure);

    let raf = 0;
    let q = 0;
    let awake = false;
    const last: Record<string, string> = {};
    const set = (name: string, value: string) => {
      if (last[name] === value) return;
      last[name] = value;
      frame.style.setProperty(name, value);
    };

    const apply = (v: number) => {
      // the bend answers the very first flick of scroll — the page must
      // never feel stuck while the pinned runway plays
      const tilt = smoothstep(0.02, 0.78, v);
      set("--exit-rx", `${(tilt * 14).toFixed(2)}deg`);
      set("--exit-s", (1 - tilt * 0.06).toFixed(4));
      set("--exit-y", `${(-smoothstep(0.02, 0.9, v) * 9).toFixed(2)}vh`);
      // the light does not die mid-bend — it rides the card down to the
      // seam, where the next chapter's stream carries it onward
      set("--lights-o", (1 - smoothstep(0.12, 0.8, v)).toFixed(3));
      set("--content-o", (1 - smoothstep(0.4, 0.88, v)).toFixed(3));
      set(
        "--shadow-o",
        (smoothstep(0.02, 0.48, v) * (1 - smoothstep(0.82, 1, v))).toFixed(3),
      );
    };

    const tick = () => {
      const target = clamp01((window.scrollY - frameTop) / runway);
      q += (target - q) * 0.14;
      if (Math.abs(target - q) < 0.0008) q = target;
      apply(q);

      // the scaffold's gliding sparks rest once the page has turned
      const turned = target >= 0.999;
      setTurned(turned);
      if (network) {
        network.classList.toggle("is-resting", turned);
        if (turned) network.pauseAnimations();
        else network.unpauseAnimations();
      }

      if (q === target) {
        // settled (at rest or mid-gesture) — sleep until the next scroll
        awake = false;
        return;
      }
      raf = requestAnimationFrame(tick);
    };

    const onScroll = () => {
      if (awake) return;
      measure(); // self-healing, once per gesture
      awake = true;
      raf = requestAnimationFrame(tick);
    };
    window.addEventListener("scroll", onScroll, { passive: true });

    return () => {
      cancelAnimationFrame(raf);
      measureRo?.disconnect();
      window.removeEventListener("load", measure);
      window.removeEventListener("resize", measure);
      window.removeEventListener("orientationchange", measure);
      window.removeEventListener("scroll", onScroll);
      network?.unpauseAnimations();
      frame.classList.remove("is-turned");
      for (const name of Object.keys(last)) frame.style.removeProperty(name);
    };
  }, []);

  return null;
}
