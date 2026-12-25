"use client";

import { useEffect, useRef } from "react";

/**
 * DoorsJunction — the light that arrives from Section 01 and divides.
 *
 * A single emerald stream descends from the top of this chapter (where the
 * "What we build" foot band ends) and gathers in the centre, between the two
 * cards. From that junction two pathways branch outward and enter each card's
 * edge. Hovering a card brightens its pathway; the cursor bends the nearby
 * light; scrolling into the chapter swells the flow. Under reduced motion or
 * on touch devices it paints one still composition and stops.
 */

type Pt = [number, number];

const GREEN = "0 179 104";
const BRIGHT = "0 224 122";
const MINT = "52 211 153";

/** cubic bezier sampler */
function bezier(p0: Pt, c1: Pt, c2: Pt, p3: Pt, n: number): Pt[] {
  const out: Pt[] = [];
  for (let i = 0; i <= n; i += 1) {
    const t = i / n;
    const u = 1 - t;
    out.push([
      u * u * u * p0[0] + 3 * u * u * t * c1[0] + 3 * u * t * t * c2[0] + t * t * t * p3[0],
      u * u * u * p0[1] + 3 * u * u * t * c1[1] + 3 * u * t * t * c2[1] + t * t * t * p3[1],
    ]);
  }
  return out;
}

export function DoorsJunction() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const nodeRef = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const node = nodeRef.current;
    const section = canvas?.closest<HTMLElement>(".doors-section");
    if (!canvas || !node || !section) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const coarse = window.matchMedia("(pointer: coarse)").matches;

    let width = 1;
    let height = 1;
    let dpr = 1;
    const pointer = { x: -1e4, y: -1e4, ex: -1e4, ey: -1e4, active: false };
    let hot = 0; // -1 desk, 1 custom, 0 neither
    let hotEase = 0;
    let frame = 0;
    let running = false;
    const t0 = performance.now();

    const resize = () => {
      const rect = section.getBoundingClientRect();
      width = Math.max(1, Math.round(rect.width));
      height = Math.max(1, Math.round(rect.height));
      dpr = Math.min(1.5, window.devicePixelRatio || 1);
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    const geometry = () => {
      const sr = section.getBoundingClientRect();
      const grid = section.querySelector<HTMLElement>(".doors-grid");
      const cards = section.querySelectorAll<HTMLElement>(".door-card");
      if (!grid || cards.length < 2) return null;
      const gr = grid.getBoundingClientRect();
      const L = cards[0].getBoundingClientRect();
      const R = cards[1].getBoundingClientRect();
      const node: Pt = [(L.right + R.left) / 2 - sr.left, gr.top + gr.height / 2 - sr.top];
      return {
        node,
        leftEdge: L.right - sr.left,
        rightEdge: R.left - sr.left,
        leftTop: L.top - sr.top,
        rightTop: R.top - sr.top,
        leftBottom: L.bottom - sr.top,
        rightBottom: R.bottom - sr.top,
        // when the chapter is in view, how far it has come up the screen
        enter: Math.max(0, Math.min(1, (window.innerHeight - sr.top) / (window.innerHeight * 0.9))),
      };
    };

    /** Bend a point toward the live pointer, like the section light does. */
    const bend = (p: Pt): Pt => {
      if (!pointer.active || coarse) return p;
      const ox = pointer.ex - p[0];
      const oy = pointer.ey - p[1];
      const d2 = ox * ox + oy * oy;
      if (d2 > 200 * 200) return p;
      const d = Math.sqrt(d2) || 1;
      const k = 1 - d / 200;
      const e = k * k * (3 - 2 * k);
      return [p[0] + (ox / d) * e * 12, p[1] + (oy / d) * e * 12];
    };

    const strokeLine = (pts: Pt[], lw: number, alpha: number, rgb: string) => {
      if (alpha <= 0.003 || pts.length < 2) return;
      ctx.strokeStyle = `rgb(${rgb} / ${alpha.toFixed(3)})`;
      ctx.lineWidth = lw;
      ctx.lineCap = "round";
      ctx.lineJoin = "round";
      ctx.beginPath();
      ctx.moveTo(pts[0][0], pts[0][1]);
      for (let i = 1; i < pts.length; i += 1) ctx.lineTo(pts[i][0], pts[i][1]);
      ctx.stroke();
    };

    const dot = (p: Pt, r: number, alpha: number) => {
      ctx.fillStyle = `rgb(${BRIGHT} / ${alpha.toFixed(3)})`;
      ctx.beginPath();
      ctx.arc(p[0], p[1], r, 0, Math.PI * 2);
      ctx.fill();
    };

    const draw = (now: number) => {
      const g = geometry();
      ctx.clearRect(0, 0, width, height);
      if (!g) return;
      const t = (now - t0) / 1000;
      const energy = 0.3 + 0.7 * g.enter;
      hotEase += (hot - hotEase) * 0.1;
      if (pointer.active && !coarse) {
        pointer.ex += (pointer.x - pointer.ex) * 0.16;
        pointer.ey += (pointer.y - pointer.ey) * 0.16;
      }

      const [nx, ny] = g.node;

      // 1) the entering stream: from the top of the chapter down to the junction
      const entry: Pt[] = [];
      const top: Pt = [nx, -10];
      for (let i = 0; i <= 36; i += 1) {
        const u = i / 36;
        const y = top[1] + (ny - top[1]) * u;
        const wob = Math.sin(t * 0.7 + u * 5) * 4 * Math.sin(u * Math.PI);
        entry.push(bend([nx + wob, y]));
      }
      strokeLine(entry, 10, 0.1 * energy, GREEN);
      strokeLine(entry, 2.2, 0.55 * energy, BRIGHT);

      // 2) two pathways from the junction into each card's edge
      const deskPath = bezier(
        [nx, ny],
        [nx - 36, ny - 26],
        [g.leftEdge + 34, ny + 6],
        [g.leftEdge, ny],
        34,
      ).map(bend);
      const customPath = bezier(
        [nx, ny],
        [nx + 36, ny - 26],
        [g.rightEdge - 34, ny + 6],
        [g.rightEdge, ny],
        34,
      ).map(bend);

      const deskHot = Math.max(0, -hotEase);
      const customHot = Math.max(0, hotEase);
      const pathways: { pts: Pt[]; boost: number; phase: number; dir: number }[] = [
        { pts: deskPath, boost: deskHot, phase: 0, dir: -1 },
        { pts: customPath, boost: customHot, phase: 2.4, dir: 1 },
      ];
      for (const p of pathways) {
        const a = (0.42 + p.boost * 0.45) * energy;
        strokeLine(p.pts, 9, 0.1 * a, GREEN);
        strokeLine(p.pts, 2, 0.5 * a, BRIGHT);
        // a faint secondary strand, braided against the main one
        const sec = p.pts.map((q, i) => [q[0], q[1] + Math.sin(i * 0.4 + t * 0.9 + p.phase) * 4] as Pt);
        strokeLine(sec, 1, 0.18 * a, MINT);

        // light moving out of the junction along the pathway
        for (let k = 0; k < 2; k += 1) {
          const u = (t * (0.11 + p.boost * 0.06) + k * 0.5 + p.phase * 0.1) % 1;
          const idx = Math.min(p.pts.length - 1, Math.floor(u * (p.pts.length - 1)));
          const q = p.pts[idx];
          dot(q, 2.6, Math.min(0.9, 0.5 * a + 0.2));
          dot(q, 7, 0.08 * a);
        }
      }

      // 3) the junction is the RRRTX mark, a lit tile the light falls into
      node.style.transform = `translate(${(nx - 24).toFixed(1)}px, ${(ny - 24).toFixed(1)}px)`;
      node.dataset.live = energy > 0.6 ? "true" : "false";

      // 4) a few sparks drifting down the entering stream
      for (let k = 0; k < 3; k += 1) {
        const u = (t * 0.16 + k / 3) % 1;
        const idx = Math.floor(u * (entry.length - 1));
        dot(entry[idx], 1.8, 0.6 * energy);
      }
    };

    const loop = (now: number) => {
      draw(now);
      if (running) frame = window.requestAnimationFrame(loop);
    };
    const start = () => {
      if (running || reduced || coarse) return;
      running = true;
      frame = window.requestAnimationFrame(loop);
    };
    const stop = () => {
      running = false;
      window.cancelAnimationFrame(frame);
    };

    resize();
    draw(performance.now());

    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting && !document.hidden) start();
        else stop();
      },
      { threshold: [0, 0.05] },
    );
    io.observe(section);

    const onResize = () => {
      resize();
      if (!running) draw(performance.now());
    };
    const onScroll = () => {
      if (!running) draw(performance.now());
    };
    const onVisibility = () => (document.hidden ? stop() : start());

    const cards = Array.from(section.querySelectorAll<HTMLElement>(".door-card"));
    const enterCard = (index: number) => () => {
      hot = index === 0 ? -1 : 1;
    };
    const leaveCard = () => {
      hot = 0;
    };
    const cardHandlers = cards.map((card, i) => [card, enterCard(i)] as const);
    if (!coarse) {
      cardHandlers.forEach(([card, fn]) => {
        card.addEventListener("pointerenter", fn);
        card.addEventListener("pointerleave", leaveCard);
      });
      section.addEventListener("pointermove", (event: PointerEvent) => {
        const rect = section.getBoundingClientRect();
        pointer.x = event.clientX - rect.left;
        pointer.y = event.clientY - rect.top;
        if (!pointer.active) {
          pointer.ex = pointer.x;
          pointer.ey = pointer.y;
          pointer.active = true;
        }
      });
      section.addEventListener("pointerleave", () => {
        pointer.active = false;
      });
    }

    window.addEventListener("resize", onResize, { passive: true });
    window.addEventListener("scroll", onScroll, { passive: true });
    document.addEventListener("visibilitychange", onVisibility);

    return () => {
      stop();
      io.disconnect();
      window.removeEventListener("resize", onResize);
      window.removeEventListener("scroll", onScroll);
      document.removeEventListener("visibilitychange", onVisibility);
      cardHandlers.forEach(([card, fn]) => {
        card.removeEventListener("pointerenter", fn);
        card.removeEventListener("pointerleave", leaveCard);
      });
    };
  }, []);

  return (
    <>
      <canvas ref={canvasRef} className="doors-junction" aria-hidden="true" />
      <span ref={nodeRef} className="doors-node" aria-hidden="true">
        {/* the brand's own R mark — the same one as the site's favicon */}
        {/* eslint-disable-next-line @next/next/no-img-element -- static brand SVG */}
        <img src="/brand/favicon.svg" width={40} height={40} alt="" />
      </span>
    </>
  );
}
