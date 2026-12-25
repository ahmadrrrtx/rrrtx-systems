"use client";

import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { PpTilt } from "./pp-tilt";

export type HoloKind = "scan" | "code" | "launch" | "meter";

/* Each icon is drawn on a 24-unit grid and repeated in three offset layers,
   which gives the hologram its depth. Parts that animate carry class names. */
const BODY: Record<HoloKind, ReactNode> = {
  scan: (
    <>
      <circle className="ph-lens" cx="10.5" cy="10.5" r="6.5" />
      <path d="M15.4 15.4 20.5 20.5" strokeWidth="1.8" />
      <path d="M7.2 9.4a3.7 3.7 0 0 1 3.3-3" />
    </>
  ),
  code: (
    <>
      <path className="ph-bracket" d="M8.5 7 3.5 12l5 5" />
      <path className="ph-bracket" d="M15.5 7l5 5-5 5" />
      <path d="M13.8 4.5 10.2 19.5" />
    </>
  ),
  launch: (
    <>
      <path className="ph-rocket ph-body" d="M12 3.2c3.1 2.4 4.4 5.7 4.4 9.1L14.2 15H9.8l-2.2-2.7c0-3.4 1.3-6.7 4.4-9.1Z" />
      <circle className="ph-rocket" cx="12" cy="10.2" r="1.7" />
      <path className="ph-rocket" d="M9.8 13.6 6.9 16.1l.2 3.3 2.7-1.4" />
      <path className="ph-rocket" d="M14.2 13.6l2.9 2.5-.2 3.3-2.7-1.4" />
      <path className="ph-flame" d="M10.6 20.8 12 23l1.4-2.2" />
      <path className="ph-spark" d="M8.2 21.4 6.6 23.4M15.8 21.4l1.6 2M12 22.6v2.4" />
      <path className="ph-pad" d="M4.6 22.6h14.8" />
      <path className="ph-trail" d="M12 24.2c-2.8 1.6-3.4 3.6-1.6 5.6M12 24.2c2.8 1.6 3.4 3.6 1.6 5.6" />
    </>
  ),
  meter: (
    <>
      <circle cx="12" cy="12" r="8.6" />
      {Array.from({ length: 12 }, (_, i) => (
        <line
          key={i}
          className="ph-tick"
          style={{ "--i": i } as CSSProperties}
          x1="12"
          y1="4.6"
          x2="12"
          y2={i % 3 === 0 ? "6.4" : "5.5"}
          transform={`rotate(${i * 30} 12 12)`}
        />
      ))}
    </>
  ),
};

const GLYPHS = ["0", "1", "{", "}", "<", ">", "/", "A", "F", "7", "3", "#"];
const LAYERS = [
  { cls: "ph-l0", x: 7, y: 7 },
  { cls: "ph-l1", x: 3.5, y: 3.5 },
  { cls: "ph-l2", x: 0, y: 0 },
] as const;

/**
 * ProcessHologram — a floating emerald hologram beside each stage. Hover makes
 * it come alive, each in its own way: the scanner sweeps the lens, binary digits
 * fall out of the code, the rocket flies inside its block on a trail, and the
 * clock's dial and second hand react.
 */
export function ProcessHologram({ kind, label }: { kind: HoloKind; label: string }) {
  const [digits, setDigits] = useState<{ id: number; x: number; ch: string; d: number }[]>([]);
  const timer = useRef<number | undefined>(undefined);
  const seq = useRef(0);

  useEffect(() => () => window.clearTimeout(timer.current), []);

  // code: a burst of digits falls out of the brackets on each hover
  const onEnter = () => {
    if (kind !== "code") return;
    const burst = Array.from({ length: 14 }, () => {
      seq.current += 1;
      return {
        id: seq.current,
        x: 12 + Math.random() * 76,
        ch: GLYPHS[Math.floor(Math.random() * GLYPHS.length)],
        d: Math.random() * 0.5,
      };
    });
    setDigits(burst);
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => setDigits([]), 1900);
  };

  return (
    <PpTilt className={`ph-wrap ph-${kind}`} strength={9}>
      <div className="ph-stage" role="img" aria-label={label} onPointerEnter={onEnter}>
        <svg className="ph-svg" viewBox="0 0 120 120" aria-hidden="true" focusable="false">
          {LAYERS.map((layer) => (
            <g key={layer.cls} className={`ph-layer ${layer.cls}`} transform={`translate(${layer.x} ${layer.y})`}>
              <g transform="translate(15 15) scale(3.75)">{BODY[kind]}</g>
            </g>
          ))}
        </svg>
        {kind === "scan" && <span className="ph-scanline" aria-hidden="true" />}
        {kind === "meter" && (
          <>
            <span className="ph-hand ph-hour" aria-hidden="true" />
            <span className="ph-hand ph-min" aria-hidden="true" />
            <span className="ph-hand ph-sec" aria-hidden="true" />
          </>
        )}
        {kind === "code" &&
          digits.map((item) => (
            <span
              key={item.id}
              className="ph-digit"
              aria-hidden="true"
              style={{ left: `${item.x}%`, "--d": `${item.d}s` } as CSSProperties}
            >
              {item.ch}
            </span>
          ))}
      </div>
    </PpTilt>
  );
}
