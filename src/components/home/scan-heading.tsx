"use client";

import { Fragment, useEffect, useRef, type CSSProperties } from "react";
import { cn } from "@/lib/utils";

/**
 * ScanHeading — the section heading, drawn in on entry.
 *
 * Letters rise one by one, a single flat emerald scan bar crosses the line
 * once, and the letter under the cursor warms into a neon green glow. The
 * full phrase is the accessible name; the letter spans are hidden from
 * assistive tech. Letters only hide once JavaScript has armed the effect, so
 * no-JS readers get the plain heading. Reduced motion shows it at rest.
 */
export function ScanHeading({
  text,
  className,
}: {
  text: string;
  className?: string;
}) {
  const ref = useRef<HTMLHeadingElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    // Classes are toggled on the node directly: the className prop is constant,
    // so React never overwrites them on re-render.
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      el.classList.add("is-live");
      return;
    }
    el.classList.add("is-armed");
    const io = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          el.classList.replace("is-armed", "is-live");
          io.disconnect();
        }
      },
      { threshold: 0.35 },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  const words = text.split(" ");
  let index = 0;
  return (
    <h2
      ref={ref}
      className={cn("sh-title text-balance font-extrabold text-h2", className)}
      aria-label={text}
    >
      {words.map((word, wi) => (
        <Fragment key={wi}>
          <span className="sh-word" aria-hidden="true">
            {Array.from(word).map((ch) => {
              const i = index++;
              return (
                <span
                  className="sh-char"
                  style={{ "--i": i } as CSSProperties}
                  key={i}
                >
                  {ch}
                </span>
              );
            })}
          </span>
          {wi < words.length - 1 ? " " : null}
        </Fragment>
      ))}
      <span className="sh-scan" aria-hidden="true" />
    </h2>
  );
}
