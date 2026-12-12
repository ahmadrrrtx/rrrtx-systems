"use client";

import { useEffect, useRef } from "react";
import "./pixel-headline.css";

/** The paper the headline sits on — the eraser's only colour. */
const PAPER = "#faf9f7";

type Props = {
  /** Two lines, set large. Keep it short — every glyph becomes dots. */
  lines: string[];
  /** Rendered for search engines, screen readers and no-JS. */
  label?: string;
  /**
   * Heading level for the accessible text. The home page uses h2 under its
   * section kicker; a page whose headline IS the h1 passes 1.
   */
  as?: "h1" | "h2";
  /** Adds the neon rim + halo treatment (used on /systems). */
  neon?: boolean;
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
export function PixelHeadline({ lines, label, as = "h2", neon = false }: Props) {
  const wrapRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const text = label ?? lines.join(" ");
  const Heading = as;

  useEffect(() => {
    const wrap = wrapRef.current;
    const canvas = canvasRef.current;
    if (!wrap || !canvas) return;

    const ctx = canvas.getContext("2d", { alpha: true });
    if (!ctx) return;

    // Reduced motion: leave the server-rendered text in place, untouched.
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    /* Neon mode paints a green halo under every resting dot, then relights that
       halo as the cursor reaches it — so the glow is a wave the pointer drags
       across the words, not a static shadow. */
    const neon = wrap.dataset.neon === "true";

    /* The halo radiates outward from each dot, so the type has to be inset from
       the canvas edge or the glyphs on the top and left edges get their glow
       clipped — which is exactly what made the first pass look like it had been
       cropped. */
    const BLEED = neon ? 12 : 0;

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
      // A tighter grid than a decorative halftone: this is a headline people
      // have to read, so the dots close up enough for the counters of "e", "a"
      // and "s" to survive at every width.
      spacing = width < 520 ? 2.5 : width < 900 ? 2.7 : 2.9;

      const off = document.createElement("canvas");
      off.width = width;
      off.height = height;
      const octx = off.getContext("2d", { alpha: true });
      if (!octx) return;

      // Fit the type to the box: size by width first, then clamp to height.
      // The width term is what actually drives the size — a wider box now
      // means bigger glyphs, which is what makes the dots read as letterforms
      // instead of texture.
      const fitW = Math.max(1, width - BLEED * 2);
      const fitH = Math.max(1, height - BLEED * 2);
      let size = fitH / lines.length / 1.12;
      octx.font = `800 ${size}px ${family}`;
      const widest = Math.max(...lines.map((line) => octx.measureText(line).width || 1));
      size *= (fitW * 1.0) / widest;
      size = Math.min(size, (fitH / lines.length) * 1.2);
      octx.font = `800 ${size}px ${family}`;
      octx.textAlign = "left";
      octx.textBaseline = "alphabetic";
      octx.fillStyle = "#000";

      const leading = size * 1.0;
      const startY = (height - leading * lines.length) / 2 + size * 0.76;
      lines.forEach((line, index) => {
        octx.fillText(line, BLEED, startY + index * leading);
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
      dx = new Float32Array(dots.length);
      dy = new Float32Array(dots.length);
      vx = new Float32Array(dots.length);
      vy = new Float32Array(dots.length);
      lx = new Float32Array(dots.length);
      ly = new Float32Array(dots.length);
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

    const onMove = (event: PointerEvent) => {
      const rect = wrap.getBoundingClientRect();
      pointer.x = event.clientX - rect.left;
      pointer.y = event.clientY - rect.top;
      if (!pointer.active) {
        // No sweep-in on first entry: the disturbance starts where the cursor is.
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

    /* How far the cursor's influence reaches, and how hard it shoves. */
    const REACH = 132;
    const PUSH = 1.5;
    /* Dots are shoved aside like children, not launched: they slide out of the
       cursor's way and drift back. Without a cap they accelerate every frame
       they stay in reach and smear into streaks. */
    const MAX_SHIFT = 15;
    /* Spring constants: the dots are scattered children, not a rigid mask —
       they get shoved aside, overshoot a little, then find their way home. */
    const SPRING = 0.16;
    const DAMPING = 0.8;

    /* Per-dot displacement and velocity, allocated once per sample so the paint
       loop never allocates. 30k dots is ~3 typed arrays, which is nothing next
       to the per-frame garbage of an object per dot. */
    let dx = new Float32Array(0);
    let dy = new Float32Array(0);
    let vx = new Float32Array(0);
    let vy = new Float32Array(0);
    /* Where each dot was last drawn, so its trail can be erased next frame. */
    let lx = new Float32Array(0);
    let ly = new Float32Array(0);

    /**
     * The ink is painted once into an offscreen bitmap. Repainting ~30k dots
     * every frame just to hold the resting headline cost roughly 20fps on a mid
     * laptop for no real gain, so the resting type is static and only the dots
     * the cursor is disturbing are drawn live. That keeps the cost proportional
     * to the disturbance, not to the amount of type.
     */
    let inkLayer: HTMLCanvasElement | null = null;
    let inkBlank = false;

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
        // Coverage: solid where the glyph is solid, slightly lighter on the
        // antialiased edge. The radius is just under half the pitch, so
        // neighbouring dots meet and the letterforms read as ink rather than
        // as a field of specks — with a hairline of paper left between them so
        // it still reads as pixels.
        const shade = Math.min(1, 0.86 + dot.edge * 0.14);
        const radius = spacing * (0.42 + shade * 0.1);
        const tier = Math.min(TIERS - 1, Math.floor(dot.edge * TIERS));
        paths[tier].moveTo(dot.x + radius, dot.y);
        paths[tier].arc(dot.x, dot.y, radius, 0, Math.PI * 2);
        paths[tier].closePath();
      }
      if (neon) {
        // The halo: the same dots, wider, very soft, in brand green — a shadow
        // that reads as light about to happen.
        ictx.globalAlpha = 0.5;
        ictx.fillStyle = "#0b7a55";
        ictx.shadowColor = "rgb(52 211 153 / 0.95)";
        ictx.shadowBlur = spacing * 4.4;
        for (let i = 0; i < TIERS; i += 1) ictx.fill(paths[i]);
        ictx.shadowBlur = 0;
        ictx.globalAlpha = 1;
      }
      for (let i = 0; i < TIERS; i += 1) {
        ictx.fillStyle = `rgb(14 16 14 / ${(0.9 + (i / (TIERS - 1)) * 0.1).toFixed(3)})`;
        ictx.fill(paths[i]);
      }
      inkLayer = off;
      inkBlank = false;
    };

    /** Paper-coloured batched eraser: where a dot left home, its ink must go. */
    const paint = () => {
      if (pointer.active) {
        pointer.ex += (pointer.x - pointer.ex) * 0.22;
        pointer.ey += (pointer.y - pointer.ey) * 0.22;
      }

      ctx.clearRect(0, 0, width, height);
      if (inkLayer) {
        ctx.save();
        ctx.setTransform(1, 0, 0, 1, 0, 0);
        ctx.drawImage(inkLayer, 0, 0);
        ctx.restore();
      }

      const n = dots.length;
      if (n === 0) {
        frame = window.requestAnimationFrame(paint);
        return;
      }

      // ── physics: shove, then spring home ──────────────────────────────────
      /*
       * Cost note, learned the hard way: the first version drew every displaced
       * dot as a canvas arc into a Path2D and filled the tiers. With the whole
       * neighbourhood moving that is ~12k beziers a frame and it measured 12fps
       * on a desk machine. Two changes fixed it and neither is visible at this
       * pitch: an eraser rectangle that covers the dot's whole swept path, and
       * square blits for the moving dots. A dot is 2.9px across — a square and
       * a disc are the same pixel at that size, and fillRect allocates no path.
       */
      const reach2 = REACH * REACH;
      const HOT = 6;
      const hotBins: number[][] = Array.from({ length: HOT }, () => []);
      let moved = 0;
      let dirty = false;
      const half = spacing * 0.5;

      for (let i = 0; i < n; i += 1) {
        const dot = dots[i];

        if (pointer.active) {
          const ox = dot.x + dx[i] - pointer.ex;
          const oy = dot.y + dy[i] - pointer.ey;
          const dist2 = ox * ox + oy * oy;
          if (dist2 < reach2) {
            const dist = Math.sqrt(dist2) || 1;
            const k = 1 - dist / REACH;
            // Smoothstep: a soft shoulder with a firm core right under the
            // pointer, so even a small move is felt at once.
            const heat = k * k * (3 - 2 * k);
            vx[i] += (ox / dist) * heat * PUSH;
            vy[i] += (oy / dist) * heat * PUSH;
          }
        }

        const atRest = dx[i] === 0 && dy[i] === 0 && vx[i] === 0 && vy[i] === 0;
        if (atRest && lx[i] === 0 && ly[i] === 0) continue;

        if (!atRest) {
          vx[i] += -dx[i] * SPRING;
          vy[i] += -dy[i] * SPRING;
          vx[i] *= DAMPING;
          vy[i] *= DAMPING;
          dx[i] += vx[i];
          dy[i] += vy[i];

          // Hard cap: past this a dot stops being a neighbour and becomes a
          // speck in the wrong place.
          const shift = Math.hypot(dx[i], dy[i]);
          if (shift > MAX_SHIFT) {
            dx[i] = (dx[i] / shift) * MAX_SHIFT;
            dy[i] = (dy[i] / shift) * MAX_SHIFT;
            vx[i] = 0;
            vy[i] = 0;
          }

          // Settle: kill the last sub-pixel jitter so the loop can idle.
          if (Math.abs(dx[i]) < 0.04 && Math.abs(dy[i]) < 0.04) {
            dx[i] = 0;
            dy[i] = 0;
            vx[i] = 0;
            vy[i] = 0;
          }
        }

        const nx = dot.x + dx[i];
        const ny = dot.y + dy[i];
        const wasOut = lx[i] !== 0 || ly[i] !== 0;
        const isOut = dx[i] !== 0 || dy[i] !== 0;
        if (!wasOut && !isOut) continue;

        // One paper rectangle covering where the dot was, where it is now, and
        // where it was drawn last frame: erases its old ink and its own trail.
        const minX = Math.min(dot.x, nx, lx[i] || nx) - half;
        const minY = Math.min(dot.y, ny, ly[i] || ny) - half;
        const maxX = Math.max(dot.x, nx, lx[i] || nx) + half;
        const maxY = Math.max(dot.y, ny, ly[i] || ny) + half;
        if (!dirty) {
          ctx.fillStyle = PAPER;
          dirty = true;
        }
        ctx.fillRect(minX, minY, maxX - minX + 1, maxY - minY + 1);

        lx[i] = isOut ? nx : 0;
        ly[i] = isOut ? ny : 0;
        if (!isOut) continue;

        moved += 1;
        // Bin by how far it has been thrown: further = brighter green.
        const heat = Math.min(1, Math.hypot(dx[i], dy[i]) / 11);
        hotBins[Math.min(HOT - 1, Math.floor(heat * HOT))].push(nx, ny);
      }

      if (moved > 0) {
        for (let b = 0; b < HOT; b += 1) {
          const bin = hotBins[b];
          if (bin.length === 0) continue;
          // Rest: ink. Displaced: brand green, brightest at the cursor's core.
          // 14/16/14 (ink) → 11/122/85 (green) → 52/211/153 (green-dark).
          const t = b / (HOT - 1);
          if (neon) {
            ctx.shadowColor = "rgb(52 211 153 / 1)";
            ctx.shadowBlur = 10 + t * 16;
          }
          ctx.fillStyle = `rgb(${Math.round(14 + t * 38)} ${Math.round(16 + t * 195)} ${Math.round(14 + t * 139)})`;
          const size = spacing * (0.86 + t * 0.24);
          for (let j = 0; j < bin.length; j += 2) {
            ctx.fillRect(bin[j] - size / 2, bin[j + 1] - size / 2, size, size);
          }
          if (neon) ctx.shadowBlur = 0;
          bin.length = 0;
        }
        if (wrap.dataset.pixelHot !== "true") wrap.dataset.pixelHot = "true";
      } else if (wrap.dataset.pixelHot === "true") {
        wrap.dataset.pixelHot = "false";
      }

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
    <div
      ref={wrapRef}
      className="pixel-headline"
      data-pixel="idle"
      data-neon={neon ? "true" : "false"}
      data-label={text}
    >
      {/* The real heading. It is visually hidden, and its text is what the
          accessibility tree and any no-JS reader gets. */}
      <Heading className="pixel-headline-text">
        {lines.map((line, index) => (
          <span key={index}>{line}</span>
        ))}
      </Heading>
      {/* Decorative canvas, painted from that same text. */}
      <canvas ref={canvasRef} className="pixel-headline-canvas" aria-hidden="true" />
      <span className="pixel-headline-probe" data-pixel-probe aria-hidden="true">
        {lines[0]}
      </span>
    </div>
  );
}
