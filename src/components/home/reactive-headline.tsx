"use client";

import { useEffect, useRef } from "react";
import "./build-tabs.css";

/**
 * ReactiveHeadline — solid typography with a restrained dot field.
 *
 * The words are plain, real, fully visible type (search, readers and no-JS
 * get the exact heading). Around and behind them a sparse technical dot
 * field — the same scaffold language as the hero network — answers the
 * cursor (dots ease a few pixels aside and warm toward green, then settle
 * home) and the scroll (rows drift a hair and brighten with velocity).
 *
 * Readability is never at stake: the text paints above the canvas, the
 * dots stay faint and small, and under reduced motion or coarse pointers
 * the field rests as a still texture. The loop is gated on visibility and
 * hidden tabs, and the whole thing costs a few hundred fillRects a frame.
 */
export function ReactiveHeadline({ lines, label }: { lines: string[]; label: string }) {
  const wrapRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const wrap = wrapRef.current;
    const canvas = canvasRef.current;
    if (!wrap || !canvas) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const ctx = canvas.getContext("2d", { alpha: true });
    if (!ctx) return;

    type Dot = { x: number; y: number; row: number; seed: number; green: boolean };
    let dots: Dot[] = [];
    let width = 0;
    let height = 0;
    let spacing = 15;
    let dpr = 1;

    const build = () => {
      const rect = wrap.getBoundingClientRect();
      width = Math.max(1, Math.round(rect.width));
      height = Math.max(1, Math.round(rect.height));
      spacing = width < 520 ? 11 : width < 900 ? 13 : 15;
      dots = [];
      let row = 0;
      for (let y = spacing / 2; y < height; y += spacing, row += 1) {
        let col = 0;
        for (let x = spacing / 2; x < width; x += spacing, col += 1) {
          // a sparse, deterministic field — never noise
          const seed = (col * 0.53 + row * 0.31) % 1;
          if (seed < 0.14) continue;
          dots.push({ x, y, row, seed, green: seed > 0.93 });
        }
      }
    };

    const resize = () => {
      dpr = Math.min(1.5, window.devicePixelRatio || 1);
      build();
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    const pointer = { x: -1e4, y: -1e4, ex: -1e4, ey: -1e4, active: false };
    let scrollDrift = 0;
    let driftTarget = 0;
    let velocity = 0;
    let lastScrollY = window.scrollY;
    let glow = 0;

    const coarse = window.matchMedia("(pointer: coarse)").matches;
    const REACH = 120;

    const onMove = (event: PointerEvent) => {
      const rect = wrap.getBoundingClientRect();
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
    const onScroll = () => {
      const y = window.scrollY;
      velocity = velocity * 0.8 + Math.min(Math.abs(y - lastScrollY), 60) * 0.2;
      lastScrollY = y;
    };

    let raf = 0;
    let running = false;
    const t0 = performance.now();

    const paint = () => {
      if (pointer.active) {
        pointer.ex += (pointer.x - pointer.ex) * 0.2;
        pointer.ey += (pointer.y - pointer.ey) * 0.2;
      }
      velocity *= 0.94;
      glow += (Math.min(velocity / 26, 1) - glow) * 0.08;
      scrollDrift += (driftTarget - scrollDrift) * 0.06;

      ctx.clearRect(0, 0, width, height);
      const t = (performance.now() - t0) / 1000;
      const reach2 = REACH * REACH;

      for (const dot of dots) {
        let px = dot.x;
        let py = dot.y + scrollDrift * (0.35 + (dot.row % 5) * 0.16);
        let greenMix = 0;
        let lift = 0;

        if (pointer.active && !coarse) {
          const ox = px - pointer.ex;
          const oy = py - pointer.ey;
          const d2 = ox * ox + oy * oy;
          if (d2 < reach2) {
            const d = Math.sqrt(d2) || 1;
            const k = 1 - d / REACH;
            const ease = k * k * (3 - 2 * k);
            // a few pixels of polite space, then home again
            px += (ox / d) * ease * 4.5;
            py += (oy / d) * ease * 4.5;
            greenMix = ease;
            lift = ease * 0.5;
          }
        }

        // idle shimmer: the field breathes very slowly
        const shimmer = 0.5 + 0.5 * Math.sin(t * 0.6 + dot.seed * Math.PI * 2);
        let alpha = 0.1 + shimmer * 0.06 + glow * 0.1 + lift * 0.25;
        if (dot.green) alpha += 0.16;
        const r = 1 + dot.seed * 0.55 + lift * 0.7;
        if (dot.green || greenMix > 0.05) {
          const g = Math.min(1, greenMix + (dot.green ? 0.55 : 0));
          ctx.fillStyle = `rgb(11 122 85 / ${Math.min(0.55, alpha + g * 0.3).toFixed(3)})`;
        } else {
          ctx.fillStyle = `rgb(16 18 16 / ${Math.min(0.3, alpha).toFixed(3)})`;
        }
        ctx.fillRect(px - r / 2, py - r / 2, r, r);
      }

      if (running) raf = window.requestAnimationFrame(paint);
    };

    const start = () => {
      if (running || coarse) return;
      running = true;
      raf = window.requestAnimationFrame(paint);
    };
    const stop = () => {
      running = false;
      window.cancelAnimationFrame(raf);
    };

    resize();
    paint();
    if (coarse) {
      // still texture on touch devices — painted once, no loop
      running = false;
    } else {
      start();
    }

    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting && !document.hidden) start();
        else stop();
      },
      { threshold: [0, 0.05] },
    );
    io.observe(wrap);

    const onVisibility = () => {
      if (document.hidden) stop();
      else start();
    };
    const onResize = () => {
      resize();
      if (!running) paint();
    };
    const onScrollDrift = () => {
      const rect = wrap.getBoundingClientRect();
      const p = 1 - (rect.top + rect.height) / (window.innerHeight + rect.height);
      driftTarget = Math.max(-1, Math.min(1, p * 2 - 1)) * 3;
    };

    window.addEventListener("resize", onResize, { passive: true });
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("scroll", onScrollDrift, { passive: true });
    if (!coarse) {
      wrap.addEventListener("pointermove", onMove);
      wrap.addEventListener("pointerleave", onLeave);
    }
    document.addEventListener("visibilitychange", onVisibility);

    return () => {
      stop();
      io.disconnect();
      window.removeEventListener("resize", onResize);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("scroll", onScrollDrift);
      wrap.removeEventListener("pointermove", onMove);
      wrap.removeEventListener("pointerleave", onLeave);
      document.removeEventListener("visibilitychange", onVisibility);
    };
  }, []);

  const last = lines.length - 1;
  return (
    <div className="rh-wrap" ref={wrapRef}>
      {/* the real, visible heading — solid type, verbatim copy */}
      <h2 className="rh-text" aria-label={label}>
        {lines.map((line, index) => (
          <span className="rh-line" key={index}>
            {index === last && line.endsWith(".") ? (
              <>
                {line.slice(0, -1)}
                <span className="rh-period">.</span>
              </>
            ) : (
              line
            )}
          </span>
        ))}
      </h2>
      <canvas ref={canvasRef} className="rh-canvas" aria-hidden="true" />
    </div>
  );
}
