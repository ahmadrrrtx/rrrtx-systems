"use client";

import { useEffect, useRef } from "react";
import { cn } from "@/lib/utils";

/**
 * Fade-up reveal wrapper. Server HTML renders fully visible (no-JS safe);
 * once hydrated, elements are marked pending and revealed on intersection.
 * prefers-reduced-motion never hides content.
 */
export function Reveal({
  children,
  className,
  delay = 0,
}: {
  children: React.ReactNode;
  className?: string;
  delay?: number;
}) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    el.classList.add("reveal-pending");
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          // `threshold: 0.1` is a trap for tall elements: a panel taller than
          // the viewport can never expose 10% of itself, so it would stay
          // `reveal-pending` (and any one-shot animation hanging off
          // `reveal-in` would never arm). A zero threshold with an inset root
          // margin means "the top of it has entered the page's lower eighth".
          if (entry.isIntersecting) {
            el.classList.add("reveal-in");
            observer.disconnect();
          }
        }
      },
      { rootMargin: "0px 0px -8% 0px", threshold: 0 },
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  return (
    <div
      ref={ref}
      className={cn("reveal", className)}
      style={delay ? { transitionDelay: `${delay}ms` } : undefined}
    >
      {children}
    </div>
  );
}
