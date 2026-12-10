"use client";

import { useEffect, useRef } from "react";
import { cn } from "@/lib/utils";
import { usePrefersReducedMotion } from "./use-media";

type Props = {
  value: number;
  prefix?: string;
  suffix?: string;
  label: string;
  /** Display thousands compactly while preserving the full accessible value. */
  compact?: boolean;
  /** Always-visible caveat, e.g. "(brand-reported)" (plan M6). */
  caveat?: string;
  className?: string;
};

const formatNumber = (number: number, compact: boolean) => compact && number >= 1000
  ? `${Math.floor(number / 1000)}K`
  : String(Math.round(number));

/**
 * Animated stat counter (plan M6): counts up when it enters the viewport,
 * JetBrains Mono figures, caveat always visible, instant final value under
 * prefers-reduced-motion. The server renders the final figure — no-JS and
 * first paint show the real number; the effect only rewinds to 0 in the frame
 * it starts animating. Motion chunk loads lazily (budget split). Figures
 * come from locked copy only — never invented.
 */
export function StatCounter({
  value,
  prefix = "",
  suffix = "",
  label,
  compact = false,
  caveat,
  className,
}: Props) {
  const numberRef = useRef<HTMLSpanElement>(null);
  const reduced = usePrefersReducedMotion();

  useEffect(() => {
    const el = numberRef.current;
    if (!el || reduced) return;

    let cancelled = false;
    let stop: (() => void) | undefined;
    const observer = new IntersectionObserver((entries) => {
      if (!entries.some((entry) => entry.isIntersecting)) return;
      observer.disconnect();
      void import("./stat-counter-motion").then((module) => {
        if (!cancelled) stop = module.animateStat(el, value, (n) => formatNumber(n, compact));
      }).catch(() => {});
    }, { threshold: 0.4 });
    observer.observe(el);
    return () => {
      cancelled = true;
      observer.disconnect();
      stop?.();
      el.textContent = formatNumber(value, compact);
    };
  }, [value, compact, reduced]);

  return (
    <div className={cn("flex flex-col gap-2", className)}>
      <div className="font-mono text-h1 leading-none tracking-tight text-ink">
        <span className="sr-only">{prefix}{value.toLocaleString("en-US")}{suffix === "/mo" ? " per month" : suffix}</span>
        <span aria-hidden="true">{prefix}<span ref={numberRef}>{formatNumber(value, compact)}</span>{suffix}</span>
      </div>
      <p className="text-small text-ink-2">
        {label}
        {caveat ? (
          <>
            {" "}
            <span className="font-mono text-label">{caveat}</span>
          </>
        ) : null}
      </p>
    </div>
  );
}
