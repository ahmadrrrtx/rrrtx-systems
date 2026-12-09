"use client";

import { useEffect, useRef } from "react";
import { usePathname } from "next/navigation";
import { loadMotion } from "./gsap-loader";

/**
 * A single global scroll-state indicator, not a scroll animation. It starts
 * with a native-scroll fallback and upgrades to one standalone ScrollTrigger
 * after the existing lazy motion kernel loads. It also works under reduced
 * motion, updates only a transform, and cleans up on route changes.
 */
export function ScrollProgress() {
  const fillRef = useRef<HTMLDivElement>(null);
  const pathname = usePathname();

  useEffect(() => {
    const fill = fillRef.current;
    if (!fill) return;
    let disposed = false;
    let frame = 0;
    let trigger: import("gsap/ScrollTrigger").ScrollTrigger | null = null;

    const paint = (progress: number) => {
      const value = Math.max(0, Math.min(1, progress));
      fill.style.transform = `scaleX(${value})`;
    };
    const paintNative = () => {
      frame = 0;
      const max = document.documentElement.scrollHeight - window.innerHeight;
      paint(max > 0 ? window.scrollY / max : 0);
    };
    const schedule = () => {
      if (!frame) frame = window.requestAnimationFrame(paintNative);
    };
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule, { passive: true });
    // Pins and streamed content can change the document height without a
    // scroll or viewport resize. Repaint on those changes without writing
    // layout properties or forcing a ScrollTrigger refresh loop.
    const sizeObserver = typeof ResizeObserver === "undefined" ? null : new ResizeObserver(schedule);
    sizeObserver?.observe(document.body);
    paintNative();

    void loadMotion().then((motion) => {
      if (disposed) return;
      // One global trigger: it is independent of both chapter pins and has
      // no animation, pin, nested trigger, or per-scroll React state updates.
      const paintTrigger = (self: import("gsap/ScrollTrigger").ScrollTrigger) => {
        const max = Math.max(0, document.documentElement.scrollHeight - window.innerHeight);
        // A global trigger may be created before streamed content or another
        // section's pin spacer. Until its next refresh, use the real scroll
        // range instead of displaying the stale trigger endpoint as 100%.
        paint(max > 0 && Math.abs(self.end - max) < 2 ? self.progress : max > 0 ? window.scrollY / max : 0);
      };
      trigger = motion.ScrollTrigger.create({
        id: "global-scroll-progress",
        start: 0,
        end: "max",
        refreshPriority: -100,
        invalidateOnRefresh: true,
        onUpdate: paintTrigger,
        onRefresh: paintTrigger,
      });
      paintTrigger(trigger);
    }).catch(() => {
      // Native scroll tracking remains active if the motion chunk fails.
    });

    return () => {
      disposed = true;
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
      if (frame) window.cancelAnimationFrame(frame);
      sizeObserver?.disconnect();
      trigger?.kill();
    };
  }, [pathname]);

  return (
    <div className="scroll-progress-track" aria-hidden="true" data-scroll-progress>
      <div className="scroll-progress-fill" ref={fillRef} />
    </div>
  );
}
