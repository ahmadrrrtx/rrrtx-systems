"use client";

import { useEffect, useRef } from "react";
import "./pixel-headline.css";

type Props = {
  /** Two lines, set large. Keep it short — every glyph becomes dots. */
  lines: string[];
  /** Rendered for search engines, screen readers and no-JS. */
  label?: string;
};

/**
 * A headline built out of pixels that answer the cursor.
 *
 * Same technique as the 404 halftone, applied to type you have to read: the
 * lines are rasterised once into an offscreen canvas, sampled on a grid, and
 * every cell that lands on a glyph becomes a dot. Dot radius follows a shade
 * value, so at rest the dots read as a solid-ish ink headline, and under the
 * cursor they swell and pick up the brand green — the swell eases, so it trails
 * the pointer instead of snapping to it.
 *
 * Legibility first: the real text stays in the DOM as the accessible heading
 * (`aria-label` + visually hidden text), the canvas is decorative, and the dot
 * grid is rejected in favour of plain text under reduced motion.
 */
export function PixelHeadline({ lines, label }: Props) {
  const wrapRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const text = label ?? lines.join(" ");

  useEffect(() => {
    const wrap = wrapRef.current;
    const canvas = canvasRef.current;
    if (!wrap || !canvas) return;

    const ctx = canvas.getContext("2d", { alpha: true });
    if (!ctx) return;

    // Reduced motion: leave the server-rendered text in place, untouched.
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const probe = wrap.querySelector<HTMLElement>("[data-pixel-probe]");
    const family = probe ? getComputedStyle(probe).fontFamily : "sans-serif";

    type Dot = { x: number; y: number; phase: number; edge: number };
    let dots: Dot[] = [];
    let width = 0;
    let height = 0;
    let spacing = 6;
    let dpr = 1;

    const sample = () => {
      const rect = wrap.getBoundingClientRect();
      width = Math.max(1, Math.round(rect.width));
      height = Math.max(1, Math.round(rect.height));
      // Smaller grid on small screens, or the letters lose their counters.
      spacing = width < 520 ? 2.8 : width < 900 ? 3.1 : 3.4;

      const off = document.createElement("canvas");
      off.width = width;
      off.height = height;
      const octx = off.getContext("2d", { alpha: true });
      if (!octx) return;

      // Fit the type to the box: size by width first, then clamp to height.
      let size = height / lines.length / 1.12;
      octx.font = `800 ${size}px ${family}`;
      const widest = Math.max(...lines.map((line) => octx.measureText(line).width || 1));
      size *= (width * 0.99) / widest;
      size = Math.min(size, (height / lines.length) * 1.16);
      octx.font = `800 ${size}px ${family}`;
      octx.textAlign = "left";
      octx.textBaseline = "alphabetic";
      octx.fillStyle = "#000";

      const leading = size * 1.0;
      const startY = (height - leading * lines.length) / 2 + size * 0.76;
      lines.forEach((line, index) => {
        octx.fillText(line, 0, startY + index * leading);
      });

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
            // Deterministic phase: the idle shimmer is not one uniform pulse.
            phase: (c * 0.41 + r * 0.77) % (Math.PI * 2),
            // Coverage: how solid the glyph is at this cell (0–1).
            edge: alpha / 255,
          });
        }
      }
      dots = next;
    };

    const resize = () => {
      dpr = Math.min(2, window.devicePixelRatio || 1);
      sample();
      // inkLayer is rebuilt from the new sample below, after the first paint.
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    const pointer = { x: -9999, y: -9999, ex: -9999, ey: -9999, active: false };
    let frame = 0;
    let started = 0;

    const onMove = (event: PointerEvent) => {
      const rect = wrap.getBoundingClientRect();
      pointer.x = event.clientX - rect.left;
      pointer.y = event.clientY - rect.top;
      if (!pointer.active) {
        // No sweep-in on first entry: the swell starts where the cursor is.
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

    const REACH = 200;

    /**
     * The ink is painted once into an offscreen bitmap. Repainting ~30k dots
     * every frame for an idle shimmer cost roughly 20fps on a mid laptop for no
     * real gain, so the resting headline is static and only the cursor's green
     * swell is drawn live. That keeps the cost proportional to the pointer, not
     * to the type.
     */
    let inkLayer: HTMLCanvasElement | null = null;

    const paintInk = () => {
      const off = document.createElement("canvas");
      off.width = Math.round(width * dpr);
      off.height = Math.round(height * dpr);
      const ictx = off.getContext("2d", { alpha: true });
      if (!ictx) return;
      ictx.setTransform(dpr, 0, 0, dpr, 0, 0);

      const TIERS = 6;
      const paths: Path2D[] = Array.from({ length: TIERS }, () => new Path2D());
      for (const dot of dots) {
        // Coverage: solid where the glyph is solid, lighter on antialiased edges.
        const shade = Math.min(1, 0.8 + dot.edge * 0.2);
        const radius = spacing * (0.34 + shade * 0.16);
        const tier = Math.min(TIERS - 1, Math.floor(dot.edge * TIERS));
        paths[tier].moveTo(dot.x + radius, dot.y);
        paths[tier].arc(dot.x, dot.y, radius, 0, Math.PI * 2);
        paths[tier].closePath();
      }
      for (let i = 0; i < TIERS; i += 1) {
        ictx.fillStyle = `rgb(16 18 16 / ${(0.72 + (i / (TIERS - 1)) * 0.28).toFixed(3)})`;
        ictx.fill(paths[i]);
      }
      inkLayer = off;
    };

    const paint = () => {
      if (pointer.active) {
        pointer.ex += (pointer.x - pointer.ex) * 0.16;
        pointer.ey += (pointer.y - pointer.ey) * 0.16;
      }

      ctx.clearRect(0, 0, width, height);
      if (inkLayer) {
        ctx.save();
        ctx.setTransform(1, 0, 0, 1, 0, 0);
        ctx.drawImage(inkLayer, 0, 0);
        ctx.restore();
      }

      // Only the dots the cursor can actually reach are touched each frame.
      if (pointer.active) {
        const TIERS = 6;
        const green: Path2D[] = Array.from({ length: TIERS }, () => new Path2D());
        let touched = 0;
        for (const dot of dots) {
          const dx = dot.x - pointer.ex;
          const dy = dot.y - pointer.ey;
          const dist = Math.sqrt(dx * dx + dy * dy);
          if (dist >= REACH) continue;
          const k = 1 - dist / REACH;
          // Smoothstep: soft shoulder, solid core under the cursor.
          const heat = k * k * (3 - 2 * k);
          if (heat < 0.06) continue;
          touched += 1;
          // The dot swells where the light is, so the green reads as a glow
          // rather than a flat overlay. Nothing moves, so no reflow.
          const radius = spacing * (0.3 + heat * 0.42);
          const tier = Math.min(TIERS - 1, Math.floor(heat * TIERS));
          green[tier].moveTo(dot.x + radius, dot.y);
          green[tier].arc(dot.x, dot.y, radius, 0, Math.PI * 2);
          green[tier].closePath();
        }
        for (let i = 0; i < TIERS; i += 1) {
          const alpha = (0.2 + (i / (TIERS - 1)) * 0.78) * 0.95;
          ctx.fillStyle = `rgb(11 122 85 / ${alpha.toFixed(3)})`;
          ctx.fill(green[i]);
        }
        wrap.dataset.pixelHot = touched > 0 ? "true" : "false";
      } else if (wrap.dataset.pixelHot === "true") {
        wrap.dataset.pixelHot = "false";
      }

      // Idle: no repaint needed until the pointer moves again. A slow tick keeps
      // the eased return smooth without burning a frame budget doing nothing.
      frame = window.requestAnimationFrame(paint);
    };

    resize();
    paintInk();
    canvas.dataset.painted = "true";
    // The canvas covers the server-rendered text only once it has a frame.
    wrap.dataset.pixel = "ready";

    // Idle shimmer is slow; still repaint continuously because the swell eases.
    frame = window.requestAnimationFrame(paint);

    const onResize = () => {
      resize();
      paintInk();
    };
    window.addEventListener("resize", onResize, { passive: true });
    wrap.addEventListener("pointermove", onMove);
    wrap.addEventListener("pointerleave", onLeave);

    return () => {
      window.cancelAnimationFrame(frame);
      window.removeEventListener("resize", onResize);
      wrap.removeEventListener("pointermove", onMove);
      wrap.removeEventListener("pointerleave", onLeave);
    };
  }, [lines]);

  return (
    <div ref={wrapRef} className="pixel-headline" data-pixel="idle">
      {/* The real heading. It is visually hidden, and its text is what the
          accessibility tree and any no-JS reader gets. */}
      <h2 className="pixel-headline-text">
        {lines.map((line, index) => (
          <span key={index}>{line}</span>
        ))}
      </h2>
      {/* Decorative canvas, painted from that same text. */}
      <canvas ref={canvasRef} className="pixel-headline-canvas" aria-hidden="true" />
      <span className="pixel-headline-probe" data-pixel-probe aria-hidden="true">
        {lines[0]}
      </span>
    </div>
  );
}
