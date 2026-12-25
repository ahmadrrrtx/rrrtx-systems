"use client";

import { useEffect, useRef } from "react";

/**
 * SectionLight — the emerald light system that continues the hero's field
 * into this chapter, alive the same way the hero's is.
 *
 * One canvas behind the whole section. The hero's descending filament is
 * caught at the card's top edge (the seam) and carried downward as a soft
 * emerald stream; a fifth of the way in it splits into ribbons that travel
 * behind the project showcase and along the lower sweep, with a wider,
 * fainter layer behind for depth. Two more ribbons run along the foot band,
 * so the light also flows behind "Explore our capabilities".
 *
 * Reactive, like the hero's field:
 * - the cursor bends the ribbons — they lean toward the pointer within a
 *   couple hundred pixels and brighten, then ease home;
 * - scrolling quickens the flow and lifts the glow with velocity;
 * - as the page-turn completes, a bright pulse physically travels down the
 *   entering stream from the seam — the light visibly arrives with you;
 * - every discipline selection (`ei:switch`) sends a surge down the whole
 *   system — the light never restarts, it answers.
 *
 * Fine technical geometry — dotted grid, arcs, nodes, the same scaffold
 * language as the hero network — sits underneath, drifting a hair with the
 * scroll. Sparks ride the ribbon paths and answer the cursor politely.
 * Under reduced motion or save-data the canvas never starts and a still
 * CSS wash carries the same composition.
 */

const GREEN = "11 122 85";
const GREEN_BRIGHT = "0 179 104";
const MINT = "52 211 153";

const clamp01 = (x: number) => Math.min(1, Math.max(0, x));

type RibbonDef = {
  /** control points as fractions of the section box */
  pts: [number, number][];
  width: number;
  alpha: number;
  /** px/s the flow pulse travels along this ribbon */
  speed: number;
  phase: number;
};

export function SectionLight() {
  const hostRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const host = hostRef.current;
    if (!host) return;
    const canvas = host.querySelector("canvas");
    if (!canvas) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    // @ts-expect-error — Safari-only field
    if (navigator.connection && navigator.connection.saveData) return;
    const ctx = canvas.getContext("2d", { alpha: true });
    if (!ctx) return;

    let width = 0;
    let height = 0;
    let dpr = 1;
    let geometry: HTMLCanvasElement | null = null;
    let sectionTop = 0;
    let heroFrame: HTMLElement | null = null;
    let heroFrameTop = 0;
    let heroRunway = 1;

    const measure = () => {
      const rect = host.getBoundingClientRect();
      width = Math.max(1, Math.round(rect.width));
      height = Math.max(1, Math.round(rect.height));
      dpr = Math.min(1.5, window.devicePixelRatio || 1);
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      sectionTop = rect.top + window.scrollY;
      heroFrame = document.querySelector<HTMLElement>(".hero-tilt-frame");
      if (heroFrame) {
        const fr = heroFrame.getBoundingClientRect();
        heroFrameTop = fr.top + window.scrollY;
        const hero = document.querySelector<HTMLElement>('section[aria-label="Introduction"]');
        const hr = hero?.getBoundingClientRect();
        heroRunway = Math.max(fr.height - (hr?.height ?? window.innerHeight), 1);
      }
      buildGeometry();
    };

    /* ── the technical scaffold, painted once per size ─────────────────── */
    const buildGeometry = () => {
      const off = document.createElement("canvas");
      off.width = Math.round(width * dpr);
      off.height = Math.round(height * dpr);
      const g = off.getContext("2d", { alpha: true });
      if (!g) return;
      g.setTransform(dpr, 0, 0, dpr, 0, 0);
      g.fillStyle = "rgb(16 18 16 / 0.05)";
      const step = width < 640 ? 22 : 26;
      for (let y = step; y < height; y += step) {
        for (let x = step; x < width; x += step) {
          g.fillRect(x, y, 1.2, 1.2);
        }
      }
      g.strokeStyle = "rgb(16 18 16 / 0.06)";
      g.lineWidth = 1;
      g.setLineDash([1, 7]);
      const arcs: [number, number, number, number, number, number][] = [
        [0.04, 0.3, 0.3, 0.16, 0.3, 0.52],
        [0.96, 0.22, 0.72, 0.1, 0.74, 0.5],
        [0.06, 0.78, 0.34, 0.64, 0.36, 0.94],
      ];
      for (const [x0, y0, cx, cy, x1, y1] of arcs) {
        g.beginPath();
        g.moveTo(x0 * width, y0 * height);
        g.quadraticCurveTo(cx * width, cy * height, x1 * width, y1 * height);
        g.stroke();
      }
      g.setLineDash([]);
      g.strokeStyle = "rgb(16 18 16 / 0.1)";
      g.fillStyle = "rgb(16 18 16 / 0.16)";
      const nodes: [number, number][] = [
        [0.08, 0.3], [0.3, 0.16], [0.92, 0.24], [0.72, 0.1], [0.08, 0.78],
        [0.34, 0.64], [0.5, 0.085], [0.86, 0.86],
      ];
      for (const [nx, ny] of nodes) {
        g.beginPath();
        g.arc(nx * width, ny * height, 2.6, 0, Math.PI * 2);
        g.stroke();
        g.beginPath();
        g.arc(nx * width, ny * height, 0.8, 0, Math.PI * 2);
        g.fill();
      }
      geometry = off;
    };

    /* ── ribbons ───────────────────────────────────────────────────────── */
    const ribbons: RibbonDef[] = [
      // the entering filament: seam → split point, centre stage
      { pts: [[0.5, -0.02], [0.5, 0.1], [0.5, 0.17], [0.5, 0.24]], width: 0.055, alpha: 0.5, speed: 110, phase: 0 },
      // right branch — passes behind the showcase frames
      { pts: [[0.5, 0.22], [0.66, 0.3], [0.82, 0.38], [0.9, 0.52], [0.78, 0.68], [0.6, 0.8]], width: 0.062, alpha: 0.4, speed: 84, phase: 1.7 },
      // lower-left sweep
      { pts: [[0.5, 0.24], [0.4, 0.4], [0.28, 0.56], [0.16, 0.74], [0.1, 0.9]], width: 0.052, alpha: 0.32, speed: 72, phase: 3.1 },
      // deep layer — wider, fainter, behind everything
      { pts: [[0.5, 0.2], [0.7, 0.34], [0.86, 0.5], [0.7, 0.72], [0.46, 0.9]], width: 0.13, alpha: 0.16, speed: 50, phase: 4.4 },
      { pts: [[0.5, 0.26], [0.34, 0.44], [0.18, 0.62], [0.08, 0.84]], width: 0.11, alpha: 0.13, speed: 44, phase: 2.2 },
      // the foot band — light flowing behind "Explore our capabilities"
      { pts: [[0.06, 0.965], [0.3, 0.94], [0.55, 0.975], [0.78, 0.945], [0.96, 0.97]], width: 0.02, alpha: 0.4, speed: 130, phase: 5.3 },
      { pts: [[0.1, 1.0], [0.4, 0.985], [0.68, 1.0], [0.92, 0.985]], width: 0.045, alpha: 0.18, speed: 90, phase: 0.9 },
    ];

    /** Sample a ribbon into points with a slow wobble + cursor bend. */
    const sampleRibbon = (r: RibbonDef, t: number, out: number[][]) => {
      out.length = 0;
      const n = r.pts.length - 1;
      const pointerLive = pointer.active && !coarse;
      for (let i = 0; i <= 22; i += 1) {
        const u = i / 22;
        const seg = Math.min(n - 1, Math.floor(u * n));
        const lu = u * n - seg;
        const p0 = r.pts[seg];
        const p1 = r.pts[seg + 1];
        let x = (p0[0] + (p1[0] - p0[0]) * lu) * width;
        let y = (p0[1] + (p1[1] - p0[1]) * lu) * height;
        // silk wobble — perpendicular, growing toward the middle
        const wob = Math.sin(t * 0.55 + r.phase + u * 4.2) * 6.5 * Math.sin(u * Math.PI);
        x += wob;
        y += Math.cos(t * 0.45 + r.phase * 1.3 + u * 3.1) * 3.2 * Math.sin(u * Math.PI);
        // the field leans toward the cursor — reactive, like the hero's
        if (pointerLive) {
          const ox = pointer.ex - x;
          const oy = pointer.ey - y;
          const d2 = ox * ox + oy * oy;
          if (d2 < 220 * 220) {
            const d = Math.sqrt(d2) || 1;
            const k = 1 - d / 220;
            const ease = k * k * (3 - 2 * k);
            x += (ox / d) * ease * 15;
            y += (oy / d) * ease * 15;
          }
        }
        out.push([x, y]);
      }
    };

    /** Offset a centre-line into one strand of a twisting braid. */
    const braid = (pts: number[][], r: RibbonDef, t: number, j: number, core: number) => {
      const out: number[][] = [];
      const n = pts.length;
      const amp = Math.max(8, core * 0.4);
      for (let i = 0; i < n; i += 1) {
        const a = pts[Math.max(0, i - 1)];
        const b = pts[Math.min(n - 1, i + 1)];
        const tx = b[0] - a[0];
        const ty = b[1] - a[1];
        const len = Math.hypot(tx, ty) || 1;
        const nx = -ty / len;
        const ny = tx / len;
        const u = i / (n - 1);
        // 120° apart per strand, travelling with time — the twist flows
        const off =
          Math.sin(u * Math.PI * 2.4 + t * 0.9 + r.phase + j * 2.094) *
          amp *
          Math.sin(u * Math.PI);
        out.push([pts[i][0] + nx * off, pts[i][1] + ny * off]);
      }
      return out;
    };

    const drawRibbon = (pts: number[][], w: number, alpha: number, vertical: boolean) => {
      if (pts.length < 2 || alpha <= 0.004) return;
      const grad = vertical
        ? ctx.createLinearGradient(0, pts[0][1], 0, pts[pts.length - 1][1])
        : ctx.createLinearGradient(pts[0][0], 0, pts[pts.length - 1][0], 0);
      grad.addColorStop(0, `rgb(${GREEN_BRIGHT} / 0)`);
      grad.addColorStop(0.2, `rgb(${GREEN_BRIGHT} / 1)`);
      grad.addColorStop(0.75, `rgb(${MINT} / 1)`);
      grad.addColorStop(1, `rgb(${MINT} / 0)`);
      ctx.strokeStyle = grad;
      ctx.lineCap = "round";
      ctx.lineJoin = "round";
      // soft under-glow, then the silk core — the hero's recipe
      ctx.globalAlpha = alpha * 0.5;
      ctx.lineWidth = w * 2.1;
      strokePath(pts);
      ctx.globalAlpha = alpha;
      ctx.lineWidth = w;
      strokePath(pts);
      ctx.globalAlpha = 1;
    };
    const strokePath = (pts: number[][]) => {
      ctx.beginPath();
      ctx.moveTo(pts[0][0], pts[0][1]);
      for (let i = 1; i < pts.length; i += 1) ctx.lineTo(pts[i][0], pts[i][1]);
      ctx.stroke();
    };

    /** A bright pulse travelling along a ribbon — light visibly flowing. */
    const drawPulse = (pts: number[][], s: number, alpha: number, lw = 2.2) => {
      const n = pts.length - 1;
      const at = (u: number) => {
        const i = Math.min(n - 1, Math.max(0, Math.floor(u * n)));
        const lu = u * n - i;
        return [
          pts[i][0] + (pts[i + 1][0] - pts[i][0]) * lu,
          pts[i][1] + (pts[i + 1][1] - pts[i][1]) * lu,
        ];
      };
      const from = at(Math.max(0, s - 0.08));
      const to = at(Math.min(1, s + 0.08));
      const mid = at(s);
      const g = ctx.createLinearGradient(from[0], from[1], to[0], to[1]);
      g.addColorStop(0, `rgb(${MINT} / 0)`);
      g.addColorStop(0.5, `rgb(190 255 220 / ${alpha.toFixed(3)})`);
      g.addColorStop(1, `rgb(${MINT} / 0)`);
      ctx.strokeStyle = g;
      ctx.lineCap = "round";
      ctx.lineWidth = lw;
      ctx.beginPath();
      ctx.moveTo(from[0], from[1]);
      ctx.lineTo(mid[0], mid[1]);
      ctx.lineTo(to[0], to[1]);
      ctx.stroke();
    };

    /* ── sparks riding the paths ───────────────────────────────────────── */
    type Spark = { rib: number; s: number; speed: number; off: number; r: number };
    const sparks: Spark[] = Array.from({ length: 30 }, (_, i) => ({
      // a third of the sparks ride the foot-band ribbons
      rib: i < 20 ? i % 5 : 5 + (i % 2),
      s: (i * 0.137) % 1,
      speed: 0.02 + (i % 5) * 0.008,
      off: ((i * 7) % 11) - 5,
      r: 1.1 + (i % 4) * 0.4,
    }));

    const pointer = { x: -1e4, y: -1e4, ex: -1e4, ey: -1e4, active: false };
    const coarse = window.matchMedia("(pointer: coarse)").matches;
    const onMove = (event: PointerEvent) => {
      const rect = host.getBoundingClientRect();
      pointer.x = event.clientX - rect.left;
      pointer.y = event.clientY - rect.top;
      if (!pointer.active) {
        pointer.ex = pointer.x;
        pointer.ey = pointer.y;
        pointer.active = true;
      }
    };
    const onLeave = () => {
      pointer.active = false;
      pointer.x = -1e4;
      pointer.y = -1e4;
    };

    /* scroll + turn state */
    let velocity = 0;
    let lastScrollY = window.scrollY;
    const onScroll = () => {
      const y = window.scrollY;
      velocity = velocity * 0.82 + Math.min(Math.abs(y - lastScrollY), 70) * 0.18;
      lastScrollY = y;
    };

    let pulseT = 2; // >1 = idle; 0..1 = a discipline-switch surge travelling
    const onSwitch = () => {
      pulseT = 0;
    };

    let raf = 0;
    let running = false;
    const t0 = performance.now();
    const seamHost = host.closest<HTMLElement>(".capabilities-section");
    let lastSeam = "";

    const paint = () => {
      const t = (performance.now() - t0) / 1000;
      velocity *= 0.95;
      const flow = 1 + Math.min(velocity / 22, 1.6);
      if (pointer.active) {
        pointer.ex += (pointer.x - pointer.ex) * 0.16;
        pointer.ey += (pointer.y - pointer.ey) * 0.16;
      }

      // the hero's turn: the stream catches the falling filament, then settles
      const turn = heroFrame
        ? clamp01((window.scrollY - heroFrameTop) / heroRunway)
        : 1;
      const catchGlow = Math.sin(Math.min(turn, 1) * Math.PI) * 0.8;
      const energy = 0.85 + catchGlow + Math.min(velocity / 60, 0.35);

      // the seam threads above answer the same energy
      if (seamHost) {
        const seam = Math.min(1, 0.45 + catchGlow + Math.max(0, 1 - Math.abs(turn - 1) * 4) * 0.35).toFixed(3);
        if (seam !== lastSeam) {
          lastSeam = seam;
          seamHost.style.setProperty("--seam-glow", seam);
        }
      }

      ctx.clearRect(0, 0, width, height);

      // geometry, drifting a hair against the scroll
      if (geometry) {
        const par = Math.max(-14, Math.min(14, (window.scrollY - sectionTop) * -0.03));
        ctx.drawImage(geometry, 0, par);
      }

      if (pulseT <= 1.2) pulseT += 0.02 * flow;
      const switchGlow = pulseT <= 1 ? Math.sin(pulseT * Math.PI) * 0.95 : 0;

      const pts: number[][] = [];
      ribbons.forEach((r, ri) => {
        sampleRibbon(r, t, pts);
        // slow breathing — the field is alive even at rest
        const breath = 0.86 + 0.14 * Math.sin(t * 0.5 + r.phase * 1.9);
        const footBand = ri >= 5;
        let alpha = r.alpha * breath * (energy + switchGlow) * (ri === 0 ? 1.15 : 1);
        if (footBand) alpha *= 0.9 + 0.2 * Math.sin(t * 0.8 + ri);
        const widen = ri === 0 ? 1 + catchGlow * 0.5 : 1;
        const core = Math.max(6, r.width * Math.min(width, 1300)) * widen;
        // silk, not stripes: three fine strands braided around the centre
        // line, so the light twists as it travels rather than sliding flat
        for (let j = 0; j < 3; j += 1) {
          drawRibbon(
            braid(pts, r, t, j, core),
            Math.max(1.4, core * 0.26),
            alpha * (j === 1 ? 1 : 0.62),
            ri === 0 || footBand,
          );
        }
        // two ever-flowing pulses per ribbon, out of phase
        const base = (t * r.speed * flow) / Math.max(width, height) + r.phase * 0.13;
        drawPulse(pts, base % 1, Math.min(0.65, alpha * 1.7));
        drawPulse(pts, (base + 0.5) % 1, Math.min(0.45, alpha * 1.3));
        // the light physically arrives with the page-turn: a bright pulse
        // descends the entering stream in step with the bend
        if (ri === 0 && turn > 0.02 && turn < 1.02) {
          drawPulse(pts, Math.min(1, turn), 0.85, 3.2);
        }
        // a discipline switch sends a surge down the whole system
        if (pulseT <= 1) drawPulse(pts, pulseT, 0.8 * (1 - ri * 0.08), 3);
      });

      // sparks
      const reach2 = 150 * 150;
      for (const sp of sparks) {
        sp.s = (sp.s + (sp.speed * flow) / 60) % 1;
        const r = ribbons[sp.rib];
        sampleRibbon(r, t, pts);
        const idx = Math.min(pts.length - 1, Math.floor(sp.s * (pts.length - 1)));
        let x = pts[idx][0] + sp.off;
        let y = pts[idx][1] + sp.off * 0.6;
        let near = 0;
        if (pointer.active && !coarse) {
          const ox = pointer.ex - x;
          const oy = pointer.ey - y;
          const d2 = ox * ox + oy * oy;
          if (d2 < reach2) {
            const d = Math.sqrt(d2) || 1;
            near = 1 - d / 150;
            x += (ox / d) * near * 9;
            y += (oy / d) * near * 9;
          }
        }
        const fade = Math.sin(sp.s * Math.PI); // die at the path ends, not mid-air
        ctx.fillStyle = `rgb(${GREEN} / ${(fade * (0.32 + near * 0.5)).toFixed(3)})`;
        ctx.beginPath();
        ctx.arc(x, y, sp.r + near * 0.8, 0, Math.PI * 2);
        ctx.fill();
      }

      if (running) raf = window.requestAnimationFrame(paint);
    };

    const start = () => {
      if (running) return;
      running = true;
      raf = window.requestAnimationFrame(paint);
    };
    const stop = () => {
      running = false;
      window.cancelAnimationFrame(raf);
    };

    measure();
    paint();
    start();

    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting && !document.hidden) start();
        else stop();
      },
      { threshold: [0, 0.02] },
    );
    io.observe(host);
    const onVisibility = () => {
      if (document.hidden) stop();
      else start();
    };
    let resizeTimer = 0;
    const onResize = () => {
      window.clearTimeout(resizeTimer);
      resizeTimer = window.setTimeout(() => {
        measure();
        if (!running) paint();
      }, 120);
    };

    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onResize, { passive: true });
    window.addEventListener("ei:switch", onSwitch);
    if (!coarse) {
      host.addEventListener("pointermove", onMove);
      host.addEventListener("pointerleave", onLeave);
    }
    document.addEventListener("visibilitychange", onVisibility);

    return () => {
      stop();
      io.disconnect();
      window.clearTimeout(resizeTimer);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onResize);
      window.removeEventListener("ei:switch", onSwitch);
      host.removeEventListener("pointermove", onMove);
      host.removeEventListener("pointerleave", onLeave);
      document.removeEventListener("visibilitychange", onVisibility);
      seamHost?.style.removeProperty("--seam-glow");
    };
  }, []);

  return (
    <div ref={hostRef} className="section-light" aria-hidden="true">
      <canvas />
    </div>
  );
}
