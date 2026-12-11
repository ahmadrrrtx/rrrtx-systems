"use client";

import { useEffect, useRef } from "react";
import "./halftone-number.css";

type Props = { text?: string };

/**
 * A halftone "404" that answers the cursor.
 *
 * The glyph is rasterised once into an offscreen canvas, then sampled on a
 * grid: every cell that lands on the glyph becomes a dot. Dot radius follows a
 * shade value (ambient wave + pointer proximity + click ripple), so dots are
 * pinprick specks far away and bleed solid under the cursor, where they also
 * pick up the brand green.
 *
 * The server renders the same band as an SVG whose text is pattern-filled with
 * dots, so the page reads correctly with JavaScript off; this canvas fades in
 * over it once the first frame is painted. Reduced motion gets a single static
 * frame and no listeners.
 */
export function HalftoneNumber({ text = "404" }: Props) {
  const wrapRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const wrap = wrapRef.current;
    const canvas = canvasRef.current;
    if (!wrap || !canvas) return;

    const ctx = canvas.getContext("2d", { alpha: true });
    if (!ctx) return;

    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const probe = wrap.querySelector<HTMLElement>("[data-halftone-probe]");
    const family = probe ? getComputedStyle(probe).fontFamily : "sans-serif";

    // Glyph sampled at the current size. Rebuilt on resize.
    type Dot = { x: number; y: number; phase: number; bias: number };
    let dots: Dot[] = [];
    let width = 0;
    let height = 0;
    let spacing = 11;
    let dpr = 1;

    const sample = () => {
      const rect = wrap.getBoundingClientRect();
      width = Math.max(1, Math.round(rect.width));
      height = Math.max(1, Math.round(rect.height));
      spacing = width < 560 ? 9 : width < 900 ? 10 : 11;

      const off = document.createElement("canvas");
      off.width = width;
      off.height = height;
      const octx = off.getContext("2d", { alpha: true });
      if (!octx) return;

      // Set the word slightly wider than the band so it crops at both edges.
      let size = height;
      octx.font = `800 ${size}px ${family}`;
      const measured = octx.measureText(text).width || 1;
      size *= (width * 1.14) / measured;
      size = Math.min(size, height * 1.34);
      octx.font = `800 ${size}px ${family}`;
      octx.textAlign = "center";
      octx.textBaseline = "middle";
      octx.fillStyle = "#000";
      octx.fillText(text, width / 2, height * 0.52);

      const pixels = octx.getImageData(0, 0, width, height).data;
      const next: Dot[] = [];
      const cols = Math.floor(width / spacing);
      const rows = Math.floor(height / spacing);
      const offsetX = (width - cols * spacing) / 2 + spacing / 2;
      const offsetY = (height - rows * spacing) / 2 + spacing / 2;

      for (let r = 0; r < rows; r += 1) {
        for (let c = 0; c < cols; c += 1) {
          const x = offsetX + c * spacing;
          const y = offsetY + r * spacing;
          const px = Math.min(width - 1, Math.round(x));
          const py = Math.min(height - 1, Math.round(y));
          const alpha = pixels[(py * width + px) * 4 + 3];
          if (alpha < 40) continue;
          next.push({
            x,
            y,
            // Deterministic per-dot phase so the idle wave is not a uniform pulse.
            phase: (c * 0.37 + r * 0.61) % (Math.PI * 2),
            // Edge dots sit slightly smaller: they look like dithered fringe.
            bias: alpha / 255,
          });
        }
      }
      dots = next;
    };

    const resize = () => {
      dpr = Math.min(2, window.devicePixelRatio || 1);
      sample();
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    // --- interaction state -------------------------------------------------
    const pointer = { x: -9999, y: -9999, ex: -9999, ey: -9999, active: false };
    let ripple: { x: number; y: number; at: number } | null = null;
    let frame = 0;
    let started = 0;

    const onMove = (event: PointerEvent) => {
      const rect = wrap.getBoundingClientRect();
      pointer.x = event.clientX - rect.left;
      pointer.y = event.clientY - rect.top;
      if (!pointer.active) {
        // Jump the eased position on first entry so there is no sweep-in.
        pointer.ex = pointer.x;
        pointer.ey = pointer.y;
        pointer.active = true;
      }
    };

    const onLeave = () => {
      pointer.active = false;
      pointer.x = -9999;
      pointer.y = -9999;
    };

    const onDown = (event: PointerEvent) => {
      const rect = wrap.getBoundingClientRect();
      ripple = { x: event.clientX - rect.left, y: event.clientY - rect.top, at: performance.now() };
    };

    // --- painting ----------------------------------------------------------
    const REACH = 230;
    const RING_W = 74;
    const RING_MS = 900;

    const paint = (now: number) => {
      if (!started) started = now;
      const t = now - started;

      // Ease the pointer so the swell trails the cursor slightly.
      const ease = reduced ? 1 : 0.14;
      if (pointer.active) {
        pointer.ex += (pointer.x - pointer.ex) * ease;
        pointer.ey += (pointer.y - pointer.ey) * ease;
      } else {
        pointer.ex += (-9999 - pointer.ex) * 0.06;
        pointer.ey += (-9999 - pointer.ey) * 0.06;
      }

      let rippleAge = -1;
      if (ripple) {
        rippleAge = now - ripple.at;
        if (rippleAge > RING_MS) ripple = null;
      }
      const rippleRadius = ripple ? (rippleAge / RING_MS) * Math.max(width, height) * 0.85 : 0;
      const rippleAmp = ripple ? 1 - rippleAge / RING_MS : 0;

      ctx.clearRect(0, 0, width, height);

        // Batch by quantised alpha tier: smooth gradients, few fill calls.
      const TIERS = 9;
      const ink: Path2D[] = Array.from({ length: TIERS }, () => new Path2D());
      const green: Path2D[] = Array.from({ length: 5 }, () => new Path2D());

      for (const dot of dots) {
        // Ambient: a slow travelling wave, gentle enough to read as breathing.
        const wave = reduced ? 0.5 : 0.5 + 0.5 * Math.sin(dot.phase + t * 0.0009);
        // Horizontal falloff: the centre reads darkest, the outer digits fade
        // out like ink running dry at the edge of the page.
        const hx = (dot.x / width - 0.5) * Math.PI;
        const depth = 0.66 + 0.42 * Math.cos(hx);
        let shade = (0.19 + wave * 0.3) * depth;

        // Pointer proximity: a soft gaussian-ish well, not a hard disc.
        if (pointer.active) {
          const dx = dot.x - pointer.ex;
          const dy = dot.y - pointer.ey;
          const dist = Math.sqrt(dx * dx + dy * dy);
          if (dist < REACH) {
            const k = 1 - dist / REACH;
            shade += k * k * (3 - 2 * k) * 1.15;
          }
        }

        // Click ripple: a bright ring travelling outward.
        let ring = 0;
        if (ripple) {
          const dx = dot.x - ripple.x;
          const dy = dot.y - ripple.y;
          const dist = Math.sqrt(dx * dx + dy * dy);
          const delta = (dist - rippleRadius) / RING_W;
          ring = Math.exp(-delta * delta) * rippleAmp;
          shade += ring * 0.9;
        }

        shade = Math.min(shade, 1.2) * (0.6 + 0.4 * dot.bias);

        const radius = spacing * (0.11 + 0.4 * Math.min(shade, 1));
        if (radius < 0.35) continue;

        if (reduced) {
          ink[4].moveTo(dot.x + radius, dot.y);
          ink[4].arc(dot.x, dot.y, radius, 0, Math.PI * 2);
          continue;
        }

        // Green is strictly a pointer response: at rest the field is pure ink.
        const engaged = pointer.active || ring > 0.02;
        const hot = engaged ? Math.min(1, Math.max(0, (shade - 0.5) / 0.55)) : 0;
        if (hot > 0.02) {
          const tier = Math.min(4, Math.floor(hot * 5));
          green[tier].moveTo(dot.x + radius, dot.y);
          green[tier].arc(dot.x, dot.y, radius, 0, Math.PI * 2);
        } else {
          const tier = Math.min(TIERS - 1, Math.floor(Math.min(shade, 0.99) * TIERS));
          ink[tier].moveTo(dot.x + radius, dot.y);
          ink[tier].arc(dot.x, dot.y, radius, 0, Math.PI * 2);
        }
      }

      ink.forEach((path, i) => {
        const a = 0.1 + (i / (TIERS - 1)) * 0.84;
        ctx.fillStyle = `rgba(16, 18, 16, ${reduced ? 0.82 : a})`;
        ctx.fill(path);
      });
      green.forEach((path, i) => {
        ctx.fillStyle = `rgba(11, 122, 85, ${0.34 + (i / 4) * 0.6})`;
        ctx.fill(path);
      });
    };

    // Skip painting when the band is offscreen or the tab is hidden: the page
    // is a 404, not a dashboard, but it should still cost nothing in a
    // background tab.
    let onScreen = true;
    const loop = (now: number) => {
      if (onScreen && !document.hidden) paint(now);
      frame = requestAnimationFrame(loop);
    };

    resize();
    canvas.dataset.painted = "true";
    // Lets CSS retire the no-JS floor now that the real field is drawn.
    wrap.dataset.ready = "true";

    if (reduced) {
      paint(performance.now());
    } else {
      frame = requestAnimationFrame(loop);
      wrap.addEventListener("pointermove", onMove);
      wrap.addEventListener("pointerleave", onLeave);
      wrap.addEventListener("pointerdown", onDown);
    }

    let resizeFrame = 0;
    const observer = new ResizeObserver(() => {
      if (resizeFrame) return;
      resizeFrame = requestAnimationFrame(() => {
        resizeFrame = 0;
        resize();
        if (reduced) paint(performance.now());
      });
    });
    observer.observe(wrap);

    const seen = new IntersectionObserver(
      (entries) => {
        onScreen = entries.some((entry) => entry.isIntersecting);
      },
      { threshold: 0 },
    );
    seen.observe(wrap);

    return () => {
      cancelAnimationFrame(frame);
      cancelAnimationFrame(resizeFrame);
      observer.disconnect();
      seen.disconnect();
      wrap.removeEventListener("pointermove", onMove);
      wrap.removeEventListener("pointerleave", onLeave);
      wrap.removeEventListener("pointerdown", onDown);
    };
  }, [text]);

  return (
    <div className="halftone-band" ref={wrapRef} aria-hidden="true">
      {/* No-JS floor: the same number, dotted by a pure-CSS mask (no script). */}
      <span className="halftone-fallback">{text}</span>
      <canvas className="halftone-canvas" ref={canvasRef} />
      <span className="halftone-probe" data-halftone-probe>
        {text}
      </span>
    </div>
  );
}
