"use client";

import { useEffect, useRef, type ReactNode } from "react";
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
/** Each letter becomes its own span so the cursor can act on it. Spaces stay
 *  plain text, so the line still wraps at word boundaries as before. */
function splitLine(line: string, withPeriod: boolean) {
  const body = withPeriod ? line.slice(0, -1) : line;
  const words = body.split(" ");
  const nodes: ReactNode[] = [];
  words.forEach((word, wi) => {
    if (wi > 0) nodes.push(" ");
    nodes.push(
      <span className="rh-word" key={`w${wi}`}>
        {Array.from(word).map((ch, ci) => (
          <span className="rh-char" aria-hidden="true" key={ci}>
            {ch}
          </span>
        ))}
      </span>,
    );
  });
  if (withPeriod) {
    nodes.push(
      <span className="rh-char rh-period" aria-hidden="true" key="period">
        .
      </span>,
    );
  }
  return nodes;
}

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

    // spreading ripples: the cursor leaves a ring of light that travels
    // outward from where it passed and fades — the field answers the hand
    type Ripple = { x: number; y: number; born: number };
    const ripples: Ripple[] = [];
    const RIPPLE_SPEED = 240; // px per second
    const RIPPLE_LIFE = 1.7; // seconds
    const RIPPLE_WIDTH = 30; // px, ring thickness
    let lastSpawnX = -1e4;
    let lastSpawnY = -1e4;

    const onMove = (event: PointerEvent) => {
      const rect = wrap.getBoundingClientRect();
      pointer.x = event.clientX - rect.left;
      pointer.y = event.clientY - rect.top;
      if (!pointer.active) {
        pointer.ex = pointer.x;
        pointer.ey = pointer.y;
        pointer.active = true;
      }
      // a new ring every time the cursor has moved on enough
      const moved = Math.hypot(pointer.x - lastSpawnX, pointer.y - lastSpawnY);
      if (moved > 26) {
        lastSpawnX = pointer.x;
        lastSpawnY = pointer.y;
        ripples.push({ x: pointer.x, y: pointer.y, born: performance.now() });
        if (ripples.length > 12) ripples.shift();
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
      const now = performance.now();
      const t = (now - t0) / 1000;
      const reach2 = REACH * REACH;

      // retire spent rings; keep the live ones for this frame
      while (ripples.length && (now - ripples[0].born) / 1000 > RIPPLE_LIFE) {
        ripples.shift();
      }
      const live = ripples.map((r) => {
        const age = (now - r.born) / 1000;
        return { x: r.x, y: r.y, radius: age * RIPPLE_SPEED, fade: 1 - age / RIPPLE_LIFE };
      });

      for (const dot of dots) {
        let px = dot.x;
        let py = dot.y + scrollDrift * (0.35 + (dot.row % 5) * 0.16);
        let greenMix = 0;
        let lift = 0;

        // rings push dots outward as they pass, then the field settles
        for (const ring of live) {
          const rdx = dot.x - ring.x;
          const rdy = dot.y - ring.y;
          const rd = Math.sqrt(rdx * rdx + rdy * rdy) || 1;
          const offset = (rd - ring.radius) / RIPPLE_WIDTH;
          if (Math.abs(offset) > 2.2) continue;
          const crest = Math.exp(-offset * offset) * ring.fade;
          px += (rdx / rd) * crest * 5;
          py += (rdy / rd) * crest * 5;
          greenMix = Math.max(greenMix, crest);
          lift = Math.max(lift, crest * 0.7);
        }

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
        let alpha = 0.1 + shimmer * 0.06 + glow * 0.1 + lift * 0.3;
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

  // The heading's own letters answer the cursor: each one lifts, spreads
  // apart and takes on a neon-green glow as the pointer nears it.
  useEffect(() => {
    const wrap = wrapRef.current;
    if (!wrap) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    if (window.matchMedia("(pointer: coarse)").matches) return;
    const chars = Array.from(wrap.querySelectorAll<HTMLElement>(".rh-char"));
    const REACH = 180;
    let px = -1e4;
    let py = -1e4;
    let active = false;
    let frame = 0;

    const update = () => {
      frame = 0;
      for (const el of chars) {
        let e = 0;
        if (active) {
          const r = el.getBoundingClientRect();
          const d = Math.hypot(r.left + r.width / 2 - px, r.top + r.height / 2 - py);
          const k = Math.max(0, 1 - d / REACH);
          e = k * k * (3 - 2 * k);
        }
        el.style.setProperty("--k", e.toFixed(3));
      }
    };
    const schedule = () => {
      if (!frame) frame = window.requestAnimationFrame(update);
    };
    const onMove = (event: PointerEvent) => {
      px = event.clientX;
      py = event.clientY;
      active = true;
      schedule();
    };
    const onLeave = () => {
      active = false;
      schedule();
    };
    wrap.addEventListener("pointermove", onMove);
    wrap.addEventListener("pointerleave", onLeave);
    return () => {
      window.cancelAnimationFrame(frame);
      wrap.removeEventListener("pointermove", onMove);
      wrap.removeEventListener("pointerleave", onLeave);
    };
  }, []);

  const last = lines.length - 1;
  return (
    <div className="rh-wrap" ref={wrapRef}>
      {/* the real, visible heading — solid type, verbatim copy */}
      <h2 className="rh-text" aria-label={label}>
        {lines.map((line, index) => (
          <span className="rh-line" key={index}>
            {splitLine(line, index === last && line.endsWith("."))}
          </span>
        ))}
      </h2>
      <canvas ref={canvasRef} className="rh-canvas" aria-hidden="true" />
    </div>
  );
}
