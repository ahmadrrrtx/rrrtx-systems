"use client";

import { useRef, type PointerEvent, type ReactNode } from "react";
import { cn } from "@/lib/utils";

/**
 * PpTilt — a light, cursor-following tilt for the principles cards and the
 * layered visual. Mouse only: touch and pen keep the flat, still card. The
 * tilt is written to CSS custom properties; reduced motion turns it off.
 */
export function PpTilt({
  children,
  className,
  strength = 5,
}: {
  children: ReactNode;
  className?: string;
  strength?: number;
}) {
  const ref = useRef<HTMLDivElement>(null);

  const onMove = (event: PointerEvent<HTMLDivElement>) => {
    const el = ref.current;
    if (!el || event.pointerType !== "mouse") return;
    const rect = el.getBoundingClientRect();
    const px = (event.clientX - rect.left) / rect.width - 0.5;
    const py = (event.clientY - rect.top) / rect.height - 0.5;
    el.style.setProperty("--ry", `${(px * strength).toFixed(2)}deg`);
    el.style.setProperty("--rx", `${(-py * strength).toFixed(2)}deg`);
  };

  const onLeave = () => {
    const el = ref.current;
    if (!el) return;
    el.style.setProperty("--ry", "0deg");
    el.style.setProperty("--rx", "0deg");
  };

  return (
    <div ref={ref} className={cn("pp-tilt", className)} onPointerMove={onMove} onPointerLeave={onLeave}>
      {children}
    </div>
  );
}
