"use client";

import { useEffect, useRef } from "react";

/**
 * Oversized closing wordmark.
 *
 * Two copies of the same lockup are stacked: a pale base, and a green twin that
 * is masked by a radial gradient pinned to the pointer. Moving the cursor only
 * writes two CSS custom properties, so following the pointer costs no layout
 * and no React render — the browser just moves a mask origin.
 *
 * Purely decorative: the footer lockup above already names the company, so this
 * is hidden from assistive technology.
 */
export function FooterWordmark({ className }: { className?: string }) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    const move = (event: PointerEvent) => {
      const rect = el.getBoundingClientRect();
      if (rect.width === 0 || rect.height === 0) return;
      el.style.setProperty("--mx", `${((event.clientX - rect.left) / rect.width) * 100}%`);
      el.style.setProperty("--my", `${((event.clientY - rect.top) / rect.height) * 100}%`);
    };

    el.addEventListener("pointermove", move, { passive: true });
    el.addEventListener("pointerenter", move, { passive: true });
    return () => {
      el.removeEventListener("pointermove", move);
      el.removeEventListener("pointerenter", move);
    };
  }, []);

  const lockup = (variant: "base" | "glow") => (
    <svg
      className={`footer-wordmark-lockup ${variant}`}
      viewBox="0 0 760 168"
      preserveAspectRatio="xMidYMax meet"
      aria-hidden="true"
      focusable="false"
    >
      <text
        x="0"
        y="140"
        fontFamily="var(--font-sans)"
        fontSize="168"
        fontWeight="800"
        letterSpacing="-10"
        fill="currentColor"
        textLength="760"
        lengthAdjust="spacingAndGlyphs"
      >
        RRRTX
      </text>
    </svg>
  );

  return (
    <div ref={ref} className={`footer-wordmark ${className ?? ""}`} aria-hidden="true">
      {lockup("base")}
      {lockup("glow")}
    </div>
  );
}
