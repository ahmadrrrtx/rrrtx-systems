"use client";

import { useEffect, useRef, useState } from "react";

/**
 * P1 hero stage chrome (docs/HERO-PLAN.md §2/§4/§6).
 *
 * - HeroStage: fixed-aspect stage (zero CLS) holding the hand-built inline
 *   SVG poster. The poster paints in SSR HTML — it IS the pre-boot visual,
 *   the reduced-motion visual, and the permanent fallback. P2 mounts the
 *   dynamic R3F scene over it with a 400ms crossfade.
 * - HeroEffects: scroll cue (fades after first scroll) + the hero:verb
 *   listener that drives the H1 underline sweep (fed by the P2 pulse).
 * - Magnetic: ≤4px pull on the primary CTA, spring back; off under
 *   reduced-motion / coarse pointers.
 *
 * No three.js in this file — the scene loads only through the P2 dynamic
 * import boundary (home-path guards ban any static three import here).
 */

/** Isometric blueprint of the scene composition — core R-mark (green
 *  extrusion + ink face), three message cards, green-soft connectors,
 *  pulse dots. Zero network requests; brand hexes per owner decision D1. */
function PosterPlate({ className }: { className?: string }) {
  const markPaths = (
    <>
      <path d="M4 8 L10.57 15.16 L28.73 15.35 L29.89 17.87 L27.57 20 L32.6 25.03 L37.24 19.61 L36.85 13.03 L32.02 8.39 Z" />
      <path d="M14.05 17.67 L35.11 39.15 L43.81 39.15 L22.74 17.67 Z" />
      <path d="M11.92 21.16 L12.12 40.51 L22.55 31.8 Z" />
    </>
  );
  return (
    <svg
      viewBox="0 0 640 480"
      fill="none"
      className={className}
      aria-hidden="true"
      focusable="false"
    >
      {/* ground contact shadow */}
      <ellipse cx="322" cy="352" rx="148" ry="13" fill="#101210" opacity="0.06" />

      {/* connectors: card → core (green-soft, matching the scene tubes) */}
      <path d="M214 113 C 252 132 252 178 272 208" stroke="#e6f2ec" strokeWidth="2.5" />
      <path d="M432 107 C 402 128 400 168 376 202" stroke="#e6f2ec" strokeWidth="2.5" />
      <path d="M436 329 C 408 318 398 298 378 278" stroke="#e6f2ec" strokeWidth="2.5" />

      {/* core: green extrusion edge behind the ink face (mirrors the 3D materials) */}
      <g transform="translate(217.4 137.4) scale(4.4)" fill="#0b7a55">
        {markPaths}
      </g>
      <g transform="translate(214.4 134.4) scale(4.4)" fill="#101210">
        {markPaths}
      </g>
      <circle cx="320" cy="240" r="9" fill="#0b7a55" />

      {/* pulse dots on each connector */}
      <circle cx="245" cy="158" r="5" fill="#0b7a55" />
      <circle cx="404" cy="142" r="5" fill="#0b7a55" />
      <circle cx="408" cy="308" r="5" fill="#0b7a55" />

      {/* Card A — customer. Outer g takes the CSS float; inner g keeps the tilt. */}
      <g className="poster-card poster-card-1">
        <g transform="rotate(-4 119 113)">
          <rect x="24" y="60" width="190" height="106" rx="10" fill="#faf9f7" stroke="#101210" strokeWidth="1.5" />
          <circle cx="198" cy="76" r="4" fill="#0b7a55" />
          <text x="38" y="96" fontSize="13" fill="#101210" className="font-mono">AC not cooling —</text>
          <text x="38" y="116" fontSize="13" fill="#101210" className="font-mono">Business Bay</text>
          <text x="38" y="146" fontSize="11" fill="#4a4d48" className="font-mono">19:12</text>
        </g>
      </g>

      {/* Card B — agent */}
      <g className="poster-card poster-card-2">
        <g transform="rotate(4 527 107)">
          <rect x="432" y="54" width="190" height="106" rx="10" fill="#faf9f7" stroke="#101210" strokeWidth="1.5" />
          <circle cx="606" cy="70" r="4" fill="#0b7a55" />
          <text x="446" y="92" fontSize="13" fill="#101210" className="font-mono">Booked · Tue 10:00 ✓</text>
          <text x="446" y="124" fontSize="10" fill="#0b7a55" className="font-mono">reply in 8s · EN·AR·HI·UR</text>
        </g>
      </g>

      {/* Card C — owner */}
      <g className="poster-card poster-card-3">
        <g transform="rotate(-3 531 329)">
          <rect x="436" y="276" width="190" height="106" rx="10" fill="#faf9f7" stroke="#101210" strokeWidth="1.5" />
          <circle cx="610" cy="292" r="4" fill="#0b7a55" />
          <text x="450" y="312" fontSize="13" fill="#101210" className="font-mono">Today: 11 inquiries</text>
          <text x="450" y="332" fontSize="13" fill="#101210" className="font-mono">4 booked</text>
          <text x="450" y="360" fontSize="10.5" fill="#0b7a55" className="font-mono">≈ AED 1,400 captured</text>
        </g>
      </g>
    </svg>
  );
}

/** Fixed-aspect stage: zero CLS at every breakpoint (HERO-PLAN §2). */
export function HeroStage() {
  return (
    <div
      data-hero-stage
      className="relative h-[260px] w-full md:h-[320px] lg:h-auto lg:aspect-[4/3]"
    >
      <PosterPlate className="hero-poster absolute inset-0 h-full w-full" />
      {/* P2: dynamic R3F scene mounts here, crossfading over the poster */}
    </div>
  );
}

/** Scroll cue (bottom-left) + the hero:verb listener for the H1 sweep. */
export function HeroEffects() {
  const [cueHidden, setCueHidden] = useState(false);

  useEffect(() => {
    const onScroll = () => setCueHidden(true);
    const onVerb = (event: Event) => {
      const verb = (event as CustomEvent<string>).detail;
      const target = document.querySelector<HTMLElement>(`[data-verb="${verb}"]`);
      if (!target) return;
      target.classList.remove("verb-hot");
      void target.offsetWidth; // restart the sweep
      target.classList.add("verb-hot");
      window.setTimeout(() => target.classList.remove("verb-hot"), 400);
    };
    window.addEventListener("scroll", onScroll, { once: true, passive: true });
    window.addEventListener("hero:verb", onVerb);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("hero:verb", onVerb);
    };
  }, []);

  return (
    <div
      aria-hidden="true"
      className={`pointer-events-none absolute bottom-6 left-6 hidden flex-col items-start gap-3 transition-opacity duration-300 md:flex ${
        cueHidden ? "opacity-0" : "opacity-100"
      }`}
    >
      <span className="font-mono text-[11px] uppercase tracking-[0.2em] text-ink-2">
        Scroll
      </span>
      <span className="h-10 w-px bg-line" />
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
