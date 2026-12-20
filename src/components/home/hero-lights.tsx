"use client";

import { useEffect, useRef } from "react";

/**
 * HeroLights — the emerald light system.
 *
 * Two mirrored ribbon systems enter from the left and right edges and
 * converge into a calm eye around the central mark: broad soft haze, mid
 * ribbons, a bright band, white-green cores and ink hairlines. Fine
 * technical geometry (hairlines, nodes) holds the composition together.
 *
 * Scroll story: the broad ribbons compress into ONE precise filament along
 * the centre line, which then travels down to the hero foot and powers the
 * next chapter (published as --beam-p on :root).
 *
 * Physical-system feel: slow CSS drift + dash-flow carry the ambient life;
 * pulses of light travel inward along the cores and each arrival dispatches
 * hero:verb so the headline words answer in step. A restrained pointer
 * parallax shifts the whole system a few pixels against the copy.
 *
 * SVG/CSS + one vanilla rAF loop. No three.js, no framer-motion, no eager
 * gsap/lenis (home motion guard). Transform/attribute writes only, frame-
 * diffed; the loop lives only while pulses run or targets settle; static
 * spread pose under reduced-motion or save-data.
 */

function clamp01(v: number) {
  return v < 0 ? 0 : v > 1 ? 1 : v;
}

function smooth(v: number) {
  return v * v * (3 - 2 * v);
}

/** Gentle converging arc from the edge (y0) into the eye (y1). */
function ribbonArc(y0: number, y1: number) {
  const dy = y1 - y0;
  return `M -60 ${y0} C 200 ${(y0 + dy * 0.14).toFixed(1)} 430 ${(y1 - dy * 0.26).toFixed(1)} 660 ${y1}`;
}

type Cubic = readonly [number, number, number, number, number, number, number, number];

/** The bright core filament (left side) — also sampled by the pulses. */
const CORE_LEFT: Cubic = [-60, 344, 200, 306, 430, 352, 600, 360];

function cubicAt(t: number, c: Cubic): [number, number] {
  const u = 1 - t;
  const [x0, y0, x1, y1, x2, y2, x3, y3] = c;
  return [
    u * u * u * x0 + 3 * u * u * t * x1 + 3 * u * t * t * x2 + t * t * t * x3,
    u * u * u * y0 + 3 * u * u * t * y1 + 3 * u * t * t * y2 + t * t * t * y3,
  ];
}

const VERBS = ["answer", "book", "sell"] as const;

export default function HeroLights() {
  const rootRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;
    const hero = root.closest<HTMLElement>(".hero-scope") ?? root.parentElement;
    if (!hero) return;

    const q = <T extends SVGElement>(sel: string) => root.querySelector<T>(sel);
    const body = q<SVGGElement>("[data-lights-body]");
    const broad = q<SVGGElement>("[data-lights-broad]");
    const cores = q<SVGGElement>("[data-lights-cores]");
    const glow = q<SVGEllipseElement>("[data-lights-glow]");
    const pulseL = q<SVGCircleElement>("[data-lights-pulse-l]");
    const pulseR = q<SVGCircleElement>("[data-lights-pulse-r]");
    const coreLayer = hero.querySelector<HTMLElement>(".hero-core");

    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
    const fine = window.matchMedia("(pointer: fine)");
    const conn = (
      navigator as Navigator & {
        connection?: EventTarget & { saveData?: boolean };
      }
    ).connection;
    const saveData = Boolean(conn?.saveData);
    const staticMode = () => reduced.matches || saveData;

    let targetP = 0;
    let targetX = 0.5;
    let targetY = 0;
    let curP = 0;
    let curX = 0.5;
    let curY = 0;
    let raf = 0;
    let inView = true;
    let covered = false;
    let alive = true;
    let verbIndex = 0;
    let lastVerbAt = -1e9;
    const t0 = performance.now();
    const last: Record<string, string> = {};

    const draw = (now: number) => {
      raf = 0;
      const still = staticMode();
      const k = still ? 1 : 0.11;
      curP += (targetP - curP) * k;
      curX += (targetX - curX) * k;
      curY += (targetY - curY) * k;
      if (Math.abs(targetP - curP) < 0.0005) curP = targetP;
      if (Math.abs(targetX - curX) < 0.0005) curX = targetX;
      if (Math.abs(targetY - curY) < 0.0005) curY = targetY;

      // Static mode freezes the visual story at the spread pose.
      const p = still ? 0 : smooth(clamp01(curP));
      const merge = smooth(clamp01(p / 0.5)); // compress into one filament
      const fall = smooth(clamp01((p - 0.5) / 0.5)); // filament travels down

      // Compression about the centre line (360/720), then the descent.
      const scaleY = 1 - 0.985 * merge;
      const ty = fall * 330;
      const transform = `translate(0 ${(ty + 360).toFixed(1)}) scale(1 ${scaleY.toFixed(4)}) translate(0 -360)`;
      if (last.bodyT !== transform) {
        last.bodyT = transform;
        body?.setAttribute("transform", transform);
      }

      // Broad haze thins out as the filament takes over.
      const broadOp = (1 - merge * 0.8).toFixed(3);
      if (last.broadOp !== broadOp) {
        last.broadOp = broadOp;
        broad?.setAttribute("opacity", broadOp);
      }
      const coreOp = (0.92 + merge * 0.08).toFixed(3);
      if (last.coreOp !== coreOp) {
        last.coreOp = coreOp;
        cores?.setAttribute("opacity", coreOp);
      }

      // The convergence glow condenses into the filament and rides down.
      if (glow) {
        const glowKey = `${(180 * (1 - merge * 0.55)).toFixed(0)},${ty.toFixed(0)},${(1 - fall * 0.35).toFixed(2)}`;
        if (last.glow !== glowKey) {
          last.glow = glowKey;
          glow.setAttribute("rx", (180 * (1 - merge * 0.55)).toFixed(1));
          glow.setAttribute("cy", (360 + ty).toFixed(1));
          glow.setAttribute("opacity", (0.26 * (1 - fall * 0.35)).toFixed(3));
        }
      }

      // Restrained pointer parallax: the light system against the copy.
      const par = still ? 0 : 1 - p * 0.7;
      const px = ((curX - 0.5) * 12 * par).toFixed(2);
      const py = ((curY - 0.5) * 8 * par).toFixed(2);
      if (last.par !== `${px},${py}`) {
        last.par = `${px},${py}`;
        root.style.transform = `translate3d(${px}px, ${py}px, 0)`;
        if (coreLayer) {
          coreLayer.style.setProperty("--hero-core-x", `${(-px * 0.35).toFixed(2)}px`);
          coreLayer.style.setProperty("--hero-core-y", `${(-py * 0.35).toFixed(2)}px`);
        }
      }

      // Inward pulses + the verb sync: one interconnected system.
      const pulsesLive = !still && fine.matches;
      if (pulseL && pulseR) {
        const onKey = pulsesLive ? "on" : "off";
        if (last.pulses !== onKey) {
          last.pulses = onKey;
          if (!pulsesLive) {
            pulseL.setAttribute("opacity", "0");
            pulseR.setAttribute("opacity", "0");
          }
        }
        if (pulsesLive) {
          const clock = (now - t0) / 1000;
          const travel = (clock / 3.2) % 1;
          const [lx, ly] = cubicAt(travel, CORE_LEFT);
          pulseL.setAttribute("cx", lx.toFixed(1));
          pulseL.setAttribute("cy", (ly + ty + (360 - ly) * 0 + (360 - ly) * (1 - scaleY)).toFixed(1));
          pulseL.setAttribute("opacity", (Math.min(1, travel * 5) * (1 - travel) * 1.4 * (1 - fall * 0.6)).toFixed(3));
          const [rx, ry] = cubicAt(travel, CORE_LEFT);
          pulseR.setAttribute("cx", (1200 - rx).toFixed(1));
          pulseR.setAttribute("cy", (ry + ty + (360 - ry) * (1 - scaleY)).toFixed(1));
          pulseR.setAttribute("opacity", (Math.min(1, travel * 5) * (1 - travel) * 1.4 * (1 - fall * 0.6)).toFixed(3));

          // Arrival at the eye answers with a word (answer → book → sell).
          if (lastVerbAt <= 0.92 && travel > 0.92) {
            window.dispatchEvent(
              new CustomEvent("hero:verb", { detail: VERBS[verbIndex % VERBS.length] }),
            );
            verbIndex += 1;
          }
          lastVerbAt = travel;
        }
      }

      // Vars for the hero subtree + the next chapter's handoff.
      hero.style.setProperty("--beam-p", curP.toFixed(4));
      document.documentElement.style.setProperty("--beam-p", curP.toFixed(4));

      const pulsesActive = pulsesLive;
      const targetsMoving =
        Math.abs(targetP - curP) > 0.0005 ||
        Math.abs(targetX - curX) > 0.0005 ||
        Math.abs(targetY - curY) > 0.0005;
      if (alive && !still && inView && !covered && !document.hidden && (pulsesActive || targetsMoving)) {
        raf = window.requestAnimationFrame(draw);
      }
    };

    const schedule = () => {
      if (!raf) raf = window.requestAnimationFrame(draw);
    };

    const onScroll = () => {
      const top = hero.offsetTop;
      const h = hero.offsetHeight || window.innerHeight;
      targetP = clamp01((window.scrollY - top) / h);
      schedule();
    };

    const onPointer = (e: PointerEvent) => {
      if (!fine.matches) return;
      const r = hero.getBoundingClientRect();
      targetX = clamp01((e.clientX - r.left) / Math.max(1, r.width));
      targetY = clamp01((e.clientY - r.top) / Math.max(1, r.height));
      schedule();
    };

    const io = new IntersectionObserver(
      ([entry]) => {
        inView = entry.isIntersecting;
        if (inView) schedule();
      },
      { threshold: 0 },
    );
    io.observe(hero);

    const onVisibility = () => {
      if (!document.hidden) schedule();
    };

    // While the next card fully covers the hero nothing is visible — pause
    // the system (the handoff dispatches hero:covered).
    const onCovered = (event: Event) => {
      covered = Boolean((event as CustomEvent<boolean>).detail);
      if (!covered) schedule();
    };

    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", schedule);
    window.addEventListener("hero:covered", onCovered);
    hero.addEventListener("pointermove", onPointer, { passive: true });
    document.addEventListener("visibilitychange", onVisibility);

    const applyStatic = () => root.classList.toggle("is-static", staticMode());
    applyStatic();

    onScroll();
    schedule();

    return () => {
      alive = false;
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", schedule);
      window.removeEventListener("hero:covered", onCovered);
      hero.removeEventListener("pointermove", onPointer);
      document.removeEventListener("visibilitychange", onVisibility);
      io.disconnect();
      if (raf) window.cancelAnimationFrame(raf);
      hero.style.removeProperty("--beam-p");
      document.documentElement.style.removeProperty("--beam-p");
      root.style.transform = "";
      root.classList.remove("is-static");
      if (coreLayer) {
        coreLayer.style.removeProperty("--hero-core-x");
        coreLayer.style.removeProperty("--hero-core-y");
      }
    };
  }, []);

  const haze = (extra: string, opacity: number) => (
    <path
      className="lights-ribbon"
      d={ribbonArc(extra === "a" ? 198 : extra === "b" ? 492 : extra === "c" ? 252 : 452, extra === "a" ? 352 : extra === "b" ? 372 : extra === "c" ? 348 : 380)}
      stroke="url(#ribbon-haze)"
      strokeWidth={extra === "a" ? 110 : extra === "b" ? 85 : extra === "c" ? 42 : 34}
      strokeLinecap="round"
      fill="none"
      opacity={opacity}
    />
  );

  return (
    <div ref={rootRef} className="hero-lights" aria-hidden="true">
      <svg
        viewBox="0 0 1200 720"
        preserveAspectRatio="none"
        className="hero-lights-svg"
        focusable="false"
      >
        <defs>
          <filter id="lights-blur" x="-10%" y="-30%" width="120%" height="160%">
            <feGaussianBlur stdDeviation="18" />
          </filter>
          <filter id="lights-blur-sm" x="-10%" y="-30%" width="120%" height="160%">
            <feGaussianBlur stdDeviation="7" />
          </filter>
          <linearGradient id="ribbon-haze" x1="-60" y1="0" x2="660" y2="0" gradientUnits="userSpaceOnUse">
            <stop offset="0" stopColor="#00c271" stopOpacity="0.5" />
            <stop offset="0.45" stopColor="#00c271" stopOpacity="1" />
            <stop offset="0.82" stopColor="#00c271" stopOpacity="0.3" />
            <stop offset="1" stopColor="#00c271" stopOpacity="0" />
          </linearGradient>
          <linearGradient id="ribbon-band" x1="-60" y1="0" x2="660" y2="0" gradientUnits="userSpaceOnUse">
            <stop offset="0" stopColor="#00a862" stopOpacity="0.75" />
            <stop offset="0.5" stopColor="#00c271" stopOpacity="1" />
            <stop offset="1" stopColor="#00e07a" stopOpacity="0.15" />
          </linearGradient>
          <linearGradient id="ribbon-core" x1="-60" y1="0" x2="660" y2="0" gradientUnits="userSpaceOnUse">
            <stop offset="0" stopColor="#00e07a" stopOpacity="0.55" />
            <stop offset="0.5" stopColor="#00e07a" stopOpacity="1" />
            <stop offset="1" stopColor="#eafff5" stopOpacity="0.9" />
          </linearGradient>
          <radialGradient id="eye-glow" cx="50%" cy="50%" r="50%">
            <stop offset="0" stopColor="#00e07a" stopOpacity="0.32" />
            <stop offset="0.55" stopColor="#00e07a" stopOpacity="0.14" />
            <stop offset="1" stopColor="#00e07a" stopOpacity="0" />
          </radialGradient>
        </defs>

        {/* Fine technical geometry — the architectural scaffold */}
        <g className="lights-geometry" stroke="#101210" fill="none">
          <g strokeOpacity="0.05" strokeWidth="1">
            <line x1="300" y1="48" x2="300" y2="672" />
            <line x1="600" y1="24" x2="600" y2="696" strokeOpacity="0.07" />
            <line x1="900" y1="48" x2="900" y2="672" />
            <line x1="96" y1="360" x2="1104" y2="360" strokeOpacity="0.06" strokeDasharray="2 10" />
          </g>
          <g strokeOpacity="0.07" strokeWidth="1" strokeDasharray="1 9">
            <line x1="24" y1="24" x2="330" y2="196" />
            <line x1="1176" y1="24" x2="870" y2="196" />
            <line x1="24" y1="696" x2="330" y2="524" />
            <line x1="1176" y1="696" x2="870" y2="524" />
          </g>
          <g fill="#101210" stroke="none" fillOpacity="0.16">
            <rect x="147" y="117" width="6" height="6" />
            <rect x="1047" y="117" width="6" height="6" />
            <rect x="147" y="597" width="6" height="6" />
            <rect x="1047" y="597" width="6" height="6" />
          </g>
          <g fill="#101210" stroke="none" fillOpacity="0.12">
            <circle cx="300" cy="196" r="2.5" />
            <circle cx="900" cy="196" r="2.5" />
            <circle cx="300" cy="524" r="2.5" />
            <circle cx="900" cy="524" r="2.5" />
          </g>
          <g strokeOpacity="0.1" strokeWidth="1">
            <line x1="150" y1="120" x2="272" y2="188" />
            <line x1="1050" y1="120" x2="928" y2="188" />
            <line x1="150" y1="600" x2="272" y2="532" />
            <line x1="1050" y1="600" x2="928" y2="532" />
          </g>
        </g>

        {/* The convergence eye — calm light behind the mark */}
        <ellipse data-lights-glow cx="600" cy="360" rx="180" ry="150" fill="url(#eye-glow)" opacity="0.26" />

        <g data-lights-body>
          {/* Broad + mid ribbons: left system, then the right mirror —
              all inside the fading group so the filament takes over. */}
          <g data-lights-broad opacity="1">
            <g filter="url(#lights-blur)">
              {haze("a", 0.11)}
              {haze("b", 0.09)}
            </g>
            <g filter="url(#lights-blur-sm)">
              {haze("c", 0.15)}
              {haze("d", 0.13)}
            </g>
            <path className="lights-ribbon" d={ribbonArc(286, 356)} stroke="#101210" strokeOpacity="0.12" strokeWidth="1.2" fill="none" />
            <path className="lights-ribbon" d={ribbonArc(420, 372)} stroke="#101210" strokeOpacity="0.1" strokeWidth="1.2" fill="none" />
            <path className="lights-ribbon" d={ribbonArc(230, 344)} stroke="#101210" strokeOpacity="0.06" strokeWidth="1" fill="none" />
            <g transform="translate(1200,0) scale(-1,1)">
              <g filter="url(#lights-blur)">
                {haze("a", 0.11)}
                {haze("b", 0.09)}
              </g>
              <g filter="url(#lights-blur-sm)">
                {haze("c", 0.15)}
                {haze("d", 0.13)}
              </g>
              <path className="lights-ribbon" d={ribbonArc(286, 356)} stroke="#101210" strokeOpacity="0.12" strokeWidth="1.2" fill="none" />
              <path className="lights-ribbon" d={ribbonArc(420, 372)} stroke="#101210" strokeOpacity="0.1" strokeWidth="1.2" fill="none" />
              <path className="lights-ribbon" d={ribbonArc(230, 344)} stroke="#101210" strokeOpacity="0.06" strokeWidth="1" fill="none" />
            </g>
          </g>

          {/* Bright bands + white-green cores (the filament family) */}
          <g data-lights-cores opacity="0.92">
            <path className="lights-band" d={ribbonArc(330, 360)} stroke="url(#ribbon-band)" strokeWidth="18" strokeLinecap="round" fill="none" opacity="0.42" />
            <path className="lights-core" d={ribbonArc(344, 362)} stroke="url(#ribbon-core)" strokeWidth="2.4" strokeLinecap="round" fill="none" />
            <g transform="translate(1200,0) scale(-1,1)">
              <path className="lights-band" d={ribbonArc(330, 360)} stroke="url(#ribbon-band)" strokeWidth="18" strokeLinecap="round" fill="none" opacity="0.42" />
              <path className="lights-core" d={ribbonArc(344, 362)} stroke="url(#ribbon-core)" strokeWidth="2.4" strokeLinecap="round" fill="none" />
            </g>
          </g>
        </g>

        {/* Inward pulses — light feeding the eye (own cheap layer) */}
        <circle data-lights-pulse-l r="3.4" fill="#00c271" opacity="0" />
        <circle data-lights-pulse-r r="3.4" fill="#00c271" opacity="0" />
      </svg>
      {/* Foot line: the one filament's landing edge, lit by --beam-p */}
      <div className="hero-lights-footline" aria-hidden="true" />
    </div>
  );
}
