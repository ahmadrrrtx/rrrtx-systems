"use client";

import { useSyncExternalStore } from "react";

/** Reactive media query via useSyncExternalStore (SSR snapshot: false). */
function useMediaQuery(query: string): boolean {
  return useSyncExternalStore(
    (onChange) => {
      const mq = window.matchMedia(query);
      mq.addEventListener("change", onChange);
      return () => mq.removeEventListener("change", onChange);
    },
    () => window.matchMedia(query).matches,
    () => false,
  );
}

/** Live prefers-reduced-motion flag (never hides content; only gates motion). */
export function usePrefersReducedMotion(): boolean {
  return useMediaQuery("(prefers-reduced-motion: reduce)");
}

/** True on desktop widths (Lenis + pinned sections are desktop-only per plan). */
export function useIsDesktop(): boolean {
  return useMediaQuery("(min-width: 1024px)");
}
