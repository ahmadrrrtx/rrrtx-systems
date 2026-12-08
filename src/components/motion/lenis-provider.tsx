"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";
import { loadMotion } from "./gsap-loader";
import { waitForHeroPaint } from "./hero-paint";
import { setLenis } from "./lenis-registry";

/**
 * Global smooth scroll (plan M1): Lenis with lerp ≈ 0.1, desktop only,
 * disabled entirely under prefers-reduced-motion. Both lenis and the motion
 * kernel are dynamic imports (initial-JS budget); they attach to gsap's
 * ticker and stay in sync with ScrollTrigger, re-evaluated when the media
 * queries flip, and refreshed after every route change.
 */
export function LenisProvider({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();

  useEffect(() => {
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
    const desktop = window.matchMedia("(min-width: 1024px)");
    let disposed = false;
    let detach: (() => void) | null = null;

    const attach = async () => {
      if (detach || reduced.matches || !desktop.matches) return;
      // Keep even the Lenis chunk off the homepage's critical paint.
      await waitForHeroPaint();
      if (disposed || detach || reduced.matches || !desktop.matches) return;
      const [{ default: Lenis }, motion] = await Promise.all([
        import("lenis"),
        loadMotion(),
      ]);
      if (disposed || detach || reduced.matches || !desktop.matches) return;

      const lenis = new Lenis({ lerp: 0.1, smoothWheel: true });
      const tick = (time: number) => lenis.raf(time * 1000);
      lenis.on("scroll", motion.ScrollTrigger.update);
      motion.gsap.ticker.add(tick);
      motion.gsap.ticker.lagSmoothing(0);
      setLenis(lenis);

      detach = () => {
        motion.gsap.ticker.remove(tick);
        lenis.destroy();
        setLenis(null);
        detach = null;
      };
    };

    const sync = () => {
      detach?.();
      void attach().catch((error) => console.error("smooth scroll failed to load:", error));
      // Refresh triggers after the media flip (motion kernel may still be
      // loading on first run; ScrollTrigger.refresh is idempotent).
      void loadMotion()
        .then((motion) => motion.ScrollTrigger.refresh())
        .catch(() => {});
    };

    void attach().catch((error) => console.error("smooth scroll failed to load:", error));
    reduced.addEventListener("change", sync);
    desktop.addEventListener("change", sync);
    return () => {
      disposed = true;
      reduced.removeEventListener("change", sync);
      desktop.removeEventListener("change", sync);
      detach?.();
    };
  }, []);

  // Route change: the new page mounts its own triggers; refresh measurements
  // after paint so pins/progress land on the right geometry (plan M11).
  useEffect(() => {
    let disposed = false;
    const frame = requestAnimationFrame(() => {
      void loadMotion()
        .then((motion) => {
          if (!disposed) motion.ScrollTrigger.refresh();
        })
        .catch(() => {});
    });
    return () => {
      disposed = true;
      cancelAnimationFrame(frame);
    };
  }, [pathname]);

  return <>{children}</>;
}
