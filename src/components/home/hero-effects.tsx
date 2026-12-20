"use client";

import { useEffect, useRef, useState } from "react";
import { scrollToY } from "@/components/motion/lenis-registry";

/**
 * Hero chrome for the light-system hero:
 *
 * - HeroEffects: the centre scroll cue (fades after the first scroll), the
 *   hero:verb listener (the word glows + the signal rings answer), and the
 *   reversible CSS-sticky card handoff that lets the next chapter slide over
 *   the hero (hero.dataset.heroCard / hero:covered / --hero-card-top).
 *   No opacity scrub, no nested pin.
 * - Magnetic: ≤4px pull on the primary CTA; off under RM / coarse pointers.
 */

export function HeroEffects() {
  const [cueHidden, setCueHidden] = useState(false);

  useEffect(() => {
    const timers = new Map<HTMLElement, number>();
    const rings = document.querySelector<HTMLElement>(".hero-signal-rings");
    let ringTimer = 0;
    const onScroll = () => setCueHidden(true);
    const onVerb = (event: Event) => {
      const verb = (event as CustomEvent<string>).detail;
      const target = document.querySelector<HTMLElement>(`[data-verb="${verb}"]`);
      if (rings) {
        rings.classList.remove("is-pulsing");
        void rings.offsetWidth;
        rings.classList.add("is-pulsing");
        window.clearTimeout(ringTimer);
        ringTimer = window.setTimeout(() => rings.classList.remove("is-pulsing"), 700);
      }
      if (!target) return;
      window.clearTimeout(timers.get(target));
      target.classList.remove("verb-hot");
      void target.offsetWidth; // restart the sweep
      target.classList.add("verb-hot");
      timers.set(target, window.setTimeout(() => {
        target.classList.remove("verb-hot");
        timers.delete(target);
      }, 400));
    };
    window.addEventListener("scroll", onScroll, { once: true, passive: true });
    window.addEventListener("hero:verb", onVerb);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("hero:verb", onVerb);
      window.clearTimeout(ringTimer);
      timers.forEach((timer, target) => { window.clearTimeout(timer); target.classList.remove("verb-hot"); });
    };
  }, []);

  // The hero remains in ordinary flow until its bottom reaches the viewport;
  // then capabilities can slide over it like the next card in a deck. A tall
  // mobile hero gets a negative sticky top, so none of its content is trapped
  // below the viewport. No ScrollTrigger or additional pin is needed.
  useEffect(() => {
    const hero = document.querySelector<HTMLElement>('section[aria-label="Introduction"]');
    const opening = hero?.parentElement;
    const next = opening?.querySelector<HTMLElement>('section[aria-label="What we build"]');
    if (!hero || !opening || !next) return;

    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
    let armed = false;
    let covered = false;
    let frame = 0;
    let stickyTop = Number.NaN;

    const measure = () => {
      const top = Math.min(0, window.innerHeight - hero.offsetHeight);
      if (top !== stickyTop) {
        stickyTop = top;
        // Geometry changes only on resize, never on every scroll frame.
        hero.style.setProperty("--hero-card-top", `${top}px`);
      }
    };

    const setCovered = (value: boolean) => {
      if (covered === value) return;
      covered = value;
      hero.dataset.heroCovered = String(value);
      window.dispatchEvent(new CustomEvent("hero:covered", { detail: value }));
    };

    const update = () => {
      frame = 0;
      if (reduced.matches) {
        delete hero.dataset.heroCard;
        armed = false;
        setCovered(false);
        return;
      }
      const openingBox = opening.getBoundingClientRect();
      // If hydration or a media change happens after the user has scrolled,
      // don't make a visible card jump into sticky position. Arm once its
      // natural top is back above the sticky threshold.
      if (!armed && openingBox.top >= stickyTop - 1) {
        hero.dataset.heroCard = "ready";
        armed = true;
      }
      if (!armed) return;
      if (openingBox.bottom <= 0) {
        setCovered(true);
        return;
      }
      const heroBox = hero.getBoundingClientRect();
      const nextBox = next.getBoundingClientRect();
      const visibleTop = Math.max(0, heroBox.top);
      const visibleBottom = Math.min(window.innerHeight, heroBox.bottom);
      setCovered(nextBox.top <= visibleTop + 1 && nextBox.bottom >= visibleBottom - 1);
    };
    const schedule = () => {
      if (!frame) frame = window.requestAnimationFrame(update);
    };
    const onResize = () => { measure(); schedule(); };
    const observer = typeof ResizeObserver === "undefined" ? null : new ResizeObserver(onResize);
    observer?.observe(hero);
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", onResize, { passive: true });
    reduced.addEventListener("change", schedule);
    measure();
    update();

    // A keyboard user can tab back to a hero link even while the next card is
    // on top. Reveal that focused link rather than leaving it behind the card.
    const onFocus = (event: FocusEvent) => {
      if (!armed || !(event.target instanceof HTMLElement)) return;
      const focusBox = event.target.getBoundingClientRect();
      const nextBox = next.getBoundingClientRect();
      if (focusBox.bottom <= nextBox.top || focusBox.top >= nextBox.bottom) return;
      const heroBox = hero.getBoundingClientRect();
      const naturalHeroTop = opening.getBoundingClientRect().top + window.scrollY;
      const naturalFocusTop = naturalHeroTop + focusBox.top - heroBox.top;
      scrollToY(naturalFocusTop - Math.max(96, window.innerHeight * 0.33), true);
    };
    hero.addEventListener("focusin", onFocus);

    return () => {
      observer?.disconnect();
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", onResize);
      reduced.removeEventListener("change", schedule);
      hero.removeEventListener("focusin", onFocus);
      if (frame) window.cancelAnimationFrame(frame);
      setCovered(false);
      delete hero.dataset.heroCovered;
      delete hero.dataset.heroCard;
      hero.style.removeProperty("--hero-card-top");
    };
  }, []);

  // The mark is reactive: it tilts toward the pointer and its sheen
  // slides with it (≤5°, damped by CSS). Off for coarse pointers / RM.
  // Reduced motion also freezes the scaffold's gliding sparks (SMIL).
  useEffect(() => {
    const hero = document.querySelector<HTMLElement>('section[aria-label="Introduction"]');
    const mark = hero?.querySelector<HTMLElement>(".hero-core-mark");
    const sheen = hero?.querySelector<HTMLElement>(".hero-core-sheen");
    const network = hero?.querySelector<SVGSVGElement>(".hero-network");
    if (!hero || !mark || !sheen) return;

    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
    const applyStatic = () => {
      if (reduced.matches) network?.pauseAnimations();
      else network?.unpauseAnimations();
    };
    applyStatic();
    reduced.addEventListener("change", applyStatic);
    if (reduced.matches || !window.matchMedia("(pointer: fine)").matches) return () => {
      reduced.removeEventListener("change", applyStatic);
    };

    const onMove = (e: PointerEvent) => {
      const r = hero.getBoundingClientRect();
      const nx = ((e.clientX - r.left) / Math.max(r.width, 1)) * 2 - 1;
      const ny = ((e.clientY - r.top) / Math.max(r.height, 1)) * 2 - 1;
      mark.style.setProperty("--tilt-x", `${(-ny * 5).toFixed(2)}deg`);
      mark.style.setProperty("--tilt-y", `${(nx * 5).toFixed(2)}deg`);
      sheen.style.setProperty("--sheen-x", `${(nx * 3.2).toFixed(2)}px`);
      sheen.style.setProperty("--sheen-y", `${(ny * 3.2).toFixed(2)}px`);
    };
    const onLeave = () => {
      mark.style.setProperty("--tilt-x", "0deg");
      mark.style.setProperty("--tilt-y", "0deg");
      sheen.style.setProperty("--sheen-x", "0px");
      sheen.style.setProperty("--sheen-y", "0px");
    };
    hero.addEventListener("pointermove", onMove, { passive: true });
    hero.addEventListener("pointerleave", onLeave);
    return () => {
      reduced.removeEventListener("change", applyStatic);
      hero.removeEventListener("pointermove", onMove);
      hero.removeEventListener("pointerleave", onLeave);
    };
  }, []);

  return (
    <div
      aria-hidden="true"
      className={`hero-scroll-cue pointer-events-none absolute bottom-[112px] left-1/2 hidden -translate-x-1/2 flex-col items-center gap-2 transition-opacity duration-300 md:flex ${
        cueHidden ? "opacity-0" : "opacity-100"
      }`}
    >
      <span className="flex h-11 w-11 items-center justify-center rounded-full border border-line bg-paper-2/85">
        <svg viewBox="0 0 16 16" className="h-4 w-4 text-green" fill="none" aria-hidden="true">
          <path d="M8 2v10M4 9l4 4 4-4" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </span>
      <span className="font-mono text-[11px] uppercase tracking-[0.18em] text-ink-2">
        Scroll to explore
      </span>
    </div>
  );
}

/** Magnetic wrapper: primary CTA pulls ≤4px toward the pointer and springs
 *  back on leave. Disabled for reduced-motion and coarse pointers. */
export function Magnetic({ children }: { children: React.ReactNode }) {
  const ref = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    if (!window.matchMedia("(pointer: fine)").matches) return;

    const onMove = (event: PointerEvent) => {
      const rect = el.getBoundingClientRect();
      const dx = event.clientX - (rect.left + rect.width / 2);
      const dy = event.clientY - (rect.top + rect.height / 2);
      const dist = Math.hypot(dx, dy);
      const radius = Math.max(rect.width, rect.height) * 0.9 + 40;
      if (dist > radius || dist === 0) {
        el.style.transform = "";
        return;
      }
      const pull = 4 * (1 - dist / radius); // ≤4px
      el.style.transform = `translate(${((dx / dist) * pull).toFixed(2)}px, ${((dy / dist) * pull).toFixed(2)}px)`;
    };
    const onLeave = () => {
      el.style.transform = "";
    };
    el.addEventListener("pointermove", onMove);
    el.addEventListener("pointerleave", onLeave);
    return () => {
      el.removeEventListener("pointermove", onMove);
      el.removeEventListener("pointerleave", onLeave);
    };
  }, []);

  return (
    <span
      ref={ref}
      className="inline-block transition-transform duration-300 ease-[cubic-bezier(0.34,1.56,0.64,1)] will-change-transform"
    >
      {children}
    </span>
  );
}
