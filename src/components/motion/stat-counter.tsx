"use client";

import { useEffect, useRef } from "react";
import { cn } from "@/lib/utils";
import { loadMotion } from "./gsap-loader";
import { usePrefersReducedMotion } from "./use-media";

type Props = {
  value: number;
  prefix?: string;
  suffix?: string;
  label: string;
  /** Always-visible caveat, e.g. "(brand-reported)" (plan M6). */
  caveat?: string;
  className?: string;
};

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
  caveat,
  className,
}: Props) {
  const numberRef = useRef<HTMLSpanElement>(null);
  const reduced = usePrefersReducedMotion();

  useEffect(() => {
    const el = numberRef.current;
    if (!el || reduced) return;

    let cancelled = false;
    let tween: { kill: () => void } | undefined;

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue;
          observer.disconnect();
          loadMotion()
            .then((motion) => {
              if (cancelled) return;
              const counter = { n: 0 };
              el.textContent = "0";
              tween = motion.gsap.to(counter, {
                n: value,
                duration: 1.4,
                ease: "power1.out",
                onUpdate: () => {
                  el.textContent = String(Math.round(counter.n));
                },
                onComplete: () => {
                  el.textContent = String(value);
                },
              });
            })
            .catch(() => {
              el.textContent = String(value);
            });
        }
      },
      { threshold: 0.4 },
    );
    observer.observe(el);
    return () => {
      cancelled = true;
      observer.disconnect();
      tween?.kill();
    };
  }, [value, reduced]);

  return (
    <div className={cn("flex flex-col gap-2", className)}>
      <div className="font-mono text-h1 leading-none tracking-tight text-ink">
        <span aria-hidden="true">{prefix}</span>
        <span ref={numberRef}>{value}</span>
        <span aria-hidden="true">{suffix}</span>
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
