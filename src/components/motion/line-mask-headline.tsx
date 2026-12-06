"use client";

import { useEffect, useRef } from "react";
import { cn } from "@/lib/utils";
import { loadMotion } from "./gsap-loader";
import { usePrefersReducedMotion } from "./use-media";

type Props = {
  text: string;
  as?: "h1" | "h2";
  className?: string;
};

/**
 * Line-mask headline reveal (plan M2): SplitText into lines with mask, then
 * `y: 110% → 0`, 0.7 s, 90 ms stagger, once on load. The motion chunk loads
 * lazily after hydration (budget split).
 *
 * Progressive enhancement contract:
 *  - Server renders the plain text — visible with no JS and immediately for
 *    the first paint (LCP stays on the raw text until hydration).
 *  - The head script adds `motion-ready` (JS on, motion allowed), which hides
 *    `.lm-prehide` before hydration paints, so there is no flash-then-replay.
 *  - Split waits for `document.fonts.ready` so line breaks are final.
 *  - Reduced motion / script failure never hides anything (`motion-fallback`
 *    in the head script is the 3 s safety net).
 */
export function LineMaskHeadline({ text, as: Tag = "h2", className }: Props) {
  const ref = useRef<HTMLHeadingElement | null>(null);
  const reduced = usePrefersReducedMotion();

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (reduced) {
      el.classList.remove("lm-prehide");
      return;
    }

    let cancelled = false;
    let revert: (() => void) | undefined;

    const run = (motion: (typeof import("./use-motion")) | null) => {
      if (cancelled || !ref.current) return;
      const node = ref.current;
      try {
        if (!motion) throw new Error("motion module unavailable");
        const context = motion.gsap.context(() => {
          const split = motion.SplitText.create(node, {
            type: "lines",
            mask: "lines",
          });
          node.classList.remove("lm-prehide");
          motion.gsap.from(split.lines, {
            yPercent: 110,
            duration: 0.7,
            stagger: 0.09,
            ease: "power3.out",
            delay: 0.05,
          });
        }, node);
        revert = () => context.revert();
      } catch (error) {
        console.error("LineMaskHeadline split failed:", error);
        node.classList.remove("lm-prehide");
      }
    };

    const start = () => {
      loadMotion()
        .then((motion) => run(motion))
        .catch((error) => {
          console.error("LineMaskHeadline motion load failed:", error);
          run(null);
        });
    };

    if (document.fonts?.ready) {
      document.fonts.ready.then(start).catch(start);
    } else {
      start();
    }

    return () => {
      cancelled = true;
      revert?.();
      el.classList.remove("lm-prehide");
    };
  }, [reduced]);

  return (
    <Tag ref={ref} className={cn("lm-prehide", className)}>
      {text}
    </Tag>
  );
}
