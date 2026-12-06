"use client";

import { useEffect, useRef } from "react";
import { loadMotion } from "./gsap-loader";
import { usePrefersReducedMotion } from "./use-media";

type MotionModule = typeof import("./use-motion");

/**
 * Run a gsap.context setup while `enabled` and motion is allowed. The motion
 * bundle loads lazily; the context reverts on cleanup, killing every
 * ScrollTrigger/tween created inside it — the "kill all triggers on route
 * change" contract (plan M11). If the component unmounts before the chunk
 * arrives, the setup is skipped entirely.
 */
export function useGsapEffect(
  enabled: boolean,
  setup: (motion: MotionModule) => void | (() => void),
): void {
  const reduced = usePrefersReducedMotion();
  const setupRef = useRef(setup);

  // Keep the latest closure without touching refs during render.
  useEffect(() => {
    setupRef.current = setup;
  });

  useEffect(() => {
    if (!enabled || reduced) return;
    let cancelled = false;
    let teardown: void | (() => void);
    let revert: (() => void) | undefined;

    loadMotion()
      .then((motion) => {
        if (cancelled) return;
        const context = motion.gsap.context(() => {
          teardown = setupRef.current(motion);
        });
        revert = () => context.revert();
      })
      .catch((error) => {
        console.error("motion bundle failed to load:", error);
      });

    return () => {
      cancelled = true;
      if (revert) {
        teardown?.();
        revert();
      }
    };
  }, [enabled, reduced]);
}
