"use client";

import { useEffect, useRef, useState } from "react";
import { useGsapEffect } from "@/components/motion/use-gsap-effect";
import { waitForHeroPaint } from "@/components/motion/hero-paint";

/**
 * P1 hero v2 stage chrome (docs/CHAPTERS-PLAN.md §C–§G).
 *
 * - HeroStage: fixed-aspect stage (zero CLS): 240px <768, 4:3 ≥768.
 *   Poster paints in SSR HTML — pre-boot visual, reduced-motion visual,
 *   permanent fallback. Ambient = 8 CSS dots (poster path). The live scene
 *   mounts only through the §E loader gates (kill switch → ≥768 → fine
 *   pointer → !RM → !saveData → IO 200px → hero paint → idle) and crossfades over the
 *   poster (poster stays mounted: LCP + zero CLS).
 * - HeroEffects: scroll cue, hero:verb listener (H1 underline sweep), and
 *   the §G1 exit scrub (60vh, no pin) via the lazy gsap kernel.
 * - Magnetic: ≤4px pull on the primary CTA; off under RM / coarse pointers.
 *
 * No three.js import in this file — the scene loads only through the
 * dynamic import of the hero-live module (home-path guards).
 */

/** Poster-path ambient: 8 transform-only dots; paused offscreen via IO,
 *  faded when the scene goes live, hidden under reduced-motion (CSS). */
function AmbientDots({ dimmed }: { dimmed: boolean }) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(
      ([entry]) => el.classList.toggle("is-paused", !entry.isIntersecting),
      { rootMargin: "120px" },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  return (
    <div
      ref={ref}
      aria-hidden="true"
      className={`hero-ambient-dots ${dimmed ? "opacity-0" : "opacity-100"}`}
    >
      <i /><i /><i /><i /><i /><i /><i /><i />
    </div>
  );
}

type LiveScene = React.ComponentType<{
  onLive: () => void;
  onDegrade: () => void;
}>;

/** Fixed-aspect stage: zero CLS at every breakpoint (task §C). `poster`
 *  is passed from the server parent (PosterPlate is a server component —
 *  its markup hydrates as children, keeping the SVG out of client JS). */
export function HeroStage({ poster }: { poster: React.ReactNode }) {
  const rootRef = useRef<HTMLDivElement>(null);
  const [Scene, setScene] = useState<LiveScene | null>(null);
  const [live, setLive] = useState(false);
  const [posterStatic, setPosterStatic] = useState(false);

  // §E loader gates — kill switch checked FIRST; boot only when every gate
  // passes: viewport ≥768, pointer fine, !RM, !saveData, IO 200px, hero paint, idle.
  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;
    // Check the kill switch first, while still applying a static poster if
    // save-data is also enabled (the two fallback conditions can coexist).
    const killSwitchOff = process.env.NEXT_PUBLIC_HERO_3D === "off";
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const conn = (
      navigator as Navigator & { connection?: { saveData?: boolean } }
    ).connection;
    if (conn?.saveData) {
      // Data-saver is also a motion fallback: hide the decorative particles
      // and stop poster drift, not just the WebGL import.
      root.classList.add("is-save-data");
      return () => root.classList.remove("is-save-data");
    }
    if (killSwitchOff) return;
    if (!window.matchMedia("(min-width: 768px)").matches) return;
    if (!window.matchMedia("(pointer: fine)").matches) return;

    let cancelled = false;
    let idleId = 0;
    let timerId = 0;
    // Narrowing-safe idle handles (lib.dom lacks cancelIdleCallback in some
    // targets; `in` checks would type window as never in the else branch).
    const win = window as Window & {
      requestIdleCallback?: (
        cb: () => void,
        opts?: { timeout: number },
      ) => number;
      cancelIdleCallback?: (id: number) => void;
    };

    const boot = async () => {
      const mod = await import("@/components/hero-live/hero-scene");
      if (cancelled) return;
      setScene(() => mod.LiveScene);
    };
    const arm = () => {
      if (typeof win.requestIdleCallback === "function") {
        idleId = win.requestIdleCallback(() => void boot(), { timeout: 2000 });
      } else {
        timerId = win.setTimeout(() => void boot(), 200);
      }
    };

    // Text and fonts paint before the expensive scene import/shader work;
    // after that, use the same idle gate as the original loader contract.
    const prepareAfterHeroPaint = () => {
      void waitForHeroPaint().then(() => {
        if (!cancelled) arm();
      });
    };

    const io = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          io.disconnect();
          prepareAfterHeroPaint();
        }
      },
      { rootMargin: "200px" },
    );
    io.observe(root);

    return () => {
      cancelled = true;
      io.disconnect();
      if (idleId) win.cancelIdleCallback?.(idleId);
      if (timerId) win.clearTimeout(timerId);
    };
  }, []);

  const goLive = () => {
    setPosterStatic(true);
    setLive(true);
  };
  const goDegrade = () => {
    // EMA >26ms: unmount the scene, keep the poster (never blank).
    setPosterStatic(true);
    setLive(false);
    setScene(null);
  };

  return (
    <div
      ref={rootRef}
      data-hero-stage
      className="relative h-[240px] w-full overflow-hidden md:h-auto md:aspect-[4/3]"
    >
      <AmbientDots dimmed={live} />
      {/* Inline styles, not utilities: unlayered .hero-poster CSS outranks
          Tailwind's layered animate-none/opacity-0 (§L crossfade). */}
      <div
        className="hero-poster absolute inset-0 h-full w-full"
        style={{
          animation: posterStatic ? "none" : undefined,
          opacity: live ? 0 : 1,
        }}
      >
        {poster}
      </div>
      {Scene ? (
        <div className={`hero-scene-layer absolute inset-0 ${live ? "is-live" : ""}`}>
          <Scene onLive={goLive} onDegrade={goDegrade} />
        </div>
      ) : null}
    </div>
  );
}

/** Scroll cue + verb listener + §G1 exit scrub (60vh, transform/opacity
 *  only, no pin — the next section's 1px top line slides over instead). */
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

  // Exit scrub: one timeline, one owner per element (no nested STs).
  useGsapEffect(true, (motion) => {
    const section = document.querySelector<HTMLElement>(
      'section[aria-label="Introduction"]',
    );
    const inner = section?.querySelector<HTMLElement>(".hero-inner");
    const stage = section?.querySelector<HTMLElement>("[data-hero-stage]");
    if (!section || !inner || !stage) return;

    const timeline = motion.gsap.timeline({
      scrollTrigger: {
        trigger: section,
        start: "top top",
        end: "+=60vh",
        scrub: true,
        invalidateOnRefresh: true,
      },
    });
    timeline
      .to(inner, { y: -40, opacity: 0.2, ease: "none" }, 0)
      .to(stage, { scale: 0.96, ease: "none" }, 0);
  });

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
