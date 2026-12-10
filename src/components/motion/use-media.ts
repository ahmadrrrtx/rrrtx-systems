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

/** Desktop width used by the existing gallery and Lenis. */
export function useIsDesktop(): boolean {
  return useMediaQuery("(min-width: 1024px)");
}

/** The homepage work gallery uses native snap in short desktop viewports. */
export function useCanPinHomeWork(): boolean {
  return useMediaQuery("(min-width: 1024px) and (min-height: 760px)");
}

/** Pin only tablet/desktop layouts where the whole active card can fit. */
export function useCanStackCapabilities(): boolean {
  return useMediaQuery("(min-width: 768px) and (min-height: 420px)");
}
