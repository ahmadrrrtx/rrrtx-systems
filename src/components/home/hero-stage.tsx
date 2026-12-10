"use client";

import { useEffect, useRef, useState } from "react";
import { scrollToY } from "@/components/motion/lenis-registry";
import { waitForHeroPaint } from "@/components/motion/hero-paint";
import { usePrefersReducedMotion } from "@/components/motion/use-media";

/**
 * P1 hero v2 stage chrome (docs/CHAPTERS-PLAN.md §C–§G).
 *
 * - HeroStage: fixed-aspect stage (zero CLS): 240px <768, 4:3 ≥768.
 *   A still captured from the approved live scene is the pre-boot,
 *   reduced-motion, and permanent fallback. Ambient = 8 CSS dots (poster path). The live scene
 *   mounts only through the §E loader gates (kill switch → ≥768 → fine
 *   pointer → !RM → !saveData → IO 200px → hero paint → idle) and crossfades over the
 *   poster (poster stays mounted: LCP + zero CLS).
 * - HeroEffects: scroll cue, hero:verb listener, and a reversible CSS-sticky
 *   card handoff to capabilities. No hero opacity scrub or nested pin.
 * - Magnetic: ≤4px pull on the primary CTA; off under RM / coarse pointers.
 *
 * No three.js import in this file — the scene loads only through the
 * dynamic import of the hero-live module (home-path guards).
 */

/** Poster-path dots stay still until their post-paint observer is ready. */
function AmbientDots({ dimmed }: { dimmed: boolean }) {
  return (
    <div aria-hidden="true" className={`hero-ambient-dots ${dimmed ? "opacity-0" : "opacity-100"}`}>
      <i /><i /><i /><i /><i /><i /><i /><i />
    </div>
  );
}

type LiveScene = React.ComponentType<{
  onLive: () => void;
  onDegrade: () => void;
}>;

// Transparent layers captured from the approved live scene, not the removed
// older poster. They are requested only for the coarse/narrow fallback path.
const FALLBACK_LAYERS = ["left", "base", "right-top", "right-bottom"] as const;

/** Fixed-aspect stage: zero CLS at every breakpoint (task §C). `poster`
 *  is passed from the server parent (the still is server-rendered, keeping
 *  the image markup out of the client bundle). */
export function HeroStage({ poster }: { poster: React.ReactNode }) {
  const rootRef = useRef<HTMLDivElement>(null);
  const [Scene, setScene] = useState<LiveScene | null>(null);
  const [live, setLive] = useState(false);
  const [posterStatic, setPosterStatic] = useState(false);
  const [layered, setLayered] = useState(false);
  const [paused, setPaused] = useState(false);
  const [connectionEpoch, setConnectionEpoch] = useState(0);
  const reduced = usePrefersReducedMotion();

  // A real control lets people pause the new automatic motion. It is hidden
  // until JS is ready, and remains hidden for reduced-motion/data-saver users.
  useEffect(() => {
    const root = rootRef.current;
    const button = root?.querySelector<HTMLButtonElement>("[data-hero-motion-toggle]");
    if (!root || !button) return;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
    const conn = (navigator as Navigator & { connection?: EventTarget & { saveData?: boolean } }).connection;
    const sync = () => {
      const saving = Boolean(conn?.saveData);
      button.hidden = reduced.matches || saving;
      root.classList.toggle("is-save-data", saving);
    };
    const onConnectionChange = () => {
      sync();
      // Unmount any live renderer before re-evaluating the network gate.
      setScene(null);
      setLive(false);
      setLayered(false);
      setConnectionEpoch((epoch) => epoch + 1);
    };
    sync();
    reduced.addEventListener("change", sync);
    conn?.addEventListener?.("change", onConnectionChange);
    return () => {
      reduced.removeEventListener("change", sync);
      conn?.removeEventListener?.("change", onConnectionChange);
    };
  }, []);

  useEffect(() => {
    window.dispatchEvent(new CustomEvent("hero:motion-pause", { detail: paused }));
  }, [paused]);

  // Noncritical pointer, touch and outline work stays out of the first-paint
  // bundle. The poster and pause control remain useful if this import fails.
  useEffect(() => {
    const root = rootRef.current;
    const conn = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection;
    if (!root || reduced || window.matchMedia("(prefers-reduced-motion: reduce)").matches || conn?.saveData) return;
    let cancelled = false;
    let cleanup: (() => void) | undefined;
    void waitForHeroPaint()
      .then(() => cancelled ? null : import("@/components/hero-live/hero-interactions"))
      .then((mod) => {
        if (!cancelled && mod) cleanup = mod.mountHeroInteractions(root);
      })
      .catch(() => {});
    return () => { cancelled = true; cleanup?.(); };
  }, [reduced, connectionEpoch]);

  // §E loader gates — kill switch checked FIRST; boot only when every gate
  // passes: viewport ≥768, pointer fine, !RM, !saveData, IO 200px, hero paint, idle.
  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;
    // Check the kill switch first, while still applying a static poster if
    // save-data is also enabled (the two fallback conditions can coexist).
    const killSwitchOff = process.env.NEXT_PUBLIC_HERO_3D === "off";
    if (reduced || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const conn = (
      navigator as Navigator & { connection?: { saveData?: boolean } }
    ).connection;
    if (conn?.saveData) {
      // Data-saver keeps the new scene still and hides decorative particles,
      // rather than downloading or mounting the WebGL scene.
      root.classList.add("is-save-data");
      return () => root.classList.remove("is-save-data");
    }
    if (!window.matchMedia("(min-width: 768px)").matches || !window.matchMedia("(pointer: fine)").matches) {
      let cancelled = false;
      // Keep the complete still in place until all four light layers decode.
      // This avoids a partial/blank R on slow connections and adds no layout shift.
      void waitForHeroPaint().then(() => {
        if (cancelled) return;
        return Promise.all(FALLBACK_LAYERS.map((name) => {
          const image = new Image();
          image.src = `/assets/hero-scene-layers/${name}.webp`;
          return image.decode();
        }));
      }).then(() => { if (!cancelled) setLayered(true); }).catch(() => {});
      return () => { cancelled = true; };
    }
    if (killSwitchOff) return;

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
  }, [reduced, connectionEpoch]);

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
      data-hero-motion-paused={paused ? "true" : undefined}
      className="relative h-[240px] w-full overflow-hidden md:h-auto md:aspect-[4/3]"
    >
      <AmbientDots dimmed={live} />
      <div className="hero-contact-ellipse" aria-hidden="true" />
      {/* Inline styles, not utilities: unlayered .hero-poster CSS outranks
          Tailwind's layered animate-none/opacity-0 (§L crossfade). */}
      <div
        className={`hero-poster absolute inset-0 h-full w-full ${layered ? "is-layered" : ""}`}
        style={{
          animation: posterStatic ? "none" : undefined,
          opacity: live ? 0 : 1,
        }}
      >
        {poster}
        {layered ? (
          <div className="hero-fallback-layers" aria-hidden="true" data-hero-fallback-layers>
            {FALLBACK_LAYERS.map((name) => (
              // eslint-disable-next-line @next/next/no-img-element -- already-decoded decorative scene layers
              <img key={name} src={`/assets/hero-scene-layers/${name}.webp`} alt="" className={`hero-fallback-layer hero-fallback-${name}`} />
            ))}
            <svg className="hero-fallback-orbit" viewBox="0 0 958 720" aria-hidden="true" focusable="false">
              <g transform="translate(479 360) scale(1 .68)">
                <g className="hero-fallback-orbit-dot"><circle cx="220" cy="0" r="8" transform="scale(1 1.47)" fill="#0b7a55" /></g>
              </g>
            </svg>
          </div>
        ) : null}
      </div>
      {Scene ? (
        <div className={`hero-scene-layer absolute inset-0 ${live ? "is-live" : ""}`}>
          <Scene onLive={goLive} onDegrade={goDegrade} />
        </div>
      ) : null}
      <button
        type="button"
        className="hero-mark-keyboard"
        data-hero-mark-control
        hidden={!(live || layered) || reduced}
        aria-label="Animate the hero mark"
        onClick={() => window.dispatchEvent(new Event("hero:request-activation"))}
      >
        ANIMATE MARK
      </button>
      <button
        type="button"
        className="hero-motion-toggle"
        data-hero-motion-toggle
        hidden
        aria-pressed={paused}
        aria-label={paused ? "Resume hero animation" : "Pause hero animation"}
        onClick={() => setPaused((value) => !value)}
      >
        {paused ? "PLAY" : "PAUSE"}
      </button>
    </div>
  );
}

/** Scroll cue + verb listener + a reversible, non-fading card handoff. */
export function HeroEffects() {
  const [cueHidden, setCueHidden] = useState(false);

  useEffect(() => {
    const timers = new Map<HTMLElement, number>();
    const onScroll = () => setCueHidden(true);
    const onVerb = (event: Event) => {
      const verb = (event as CustomEvent<string>).detail;
      const target = document.querySelector<HTMLElement>(`[data-verb="${verb}"]`);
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
      // The new scene pauses while the next opaque card completely covers it.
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
