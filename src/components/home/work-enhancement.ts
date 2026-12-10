"use client";

import { scrollToY } from "@/components/motion/lenis-registry";
import type { ScrollTrigger } from "gsap/ScrollTrigger";

type Motion = typeof import("@/components/motion/use-motion");

/** Own exactly one pin; the asynchronous module creates and reverts its own
 * context because it resolves after the caller's original context callback. */
export function createWorkPin(
  motion: Motion,
  section: HTMLElement,
  track: HTMLElement,
  paint: (progress: number) => void,
  onOverflow: () => void,
) {
  const distance = () => Math.max(0, track.scrollWidth - window.innerWidth + 48);
  const images = Array.from(track.querySelectorAll("img"));
  let tween: ReturnType<Motion["gsap"]["to"]> | undefined;
  const context = motion.gsap.context(() => {
    tween = motion.gsap.to(track, {
      x: () => -distance(),
      ease: "none",
      scrollTrigger: {
        id: "selected-work-gallery",
        trigger: section,
        start: "top top",
        end: () => `+=${distance()}`,
        pin: true,
        pinType: "transform",
        scrub: true,
        anticipatePin: 1,
        invalidateOnRefresh: true,
        onUpdate: (self) => {
          paint(self.progress);
          const half = window.innerWidth / 2;
          for (const img of images) {
            const card = img.closest("article");
            if (!card) continue;
            const rect = card.getBoundingClientRect();
            const t = (rect.left + rect.width / 2) / half - 1;
            motion.gsap.set(img, { y: Math.max(-20, Math.min(20, t * -20)) });
          }
        },
      },
    });
  }, section);
  const trigger = tween?.scrollTrigger ?? null;
  const stop = watchWorkLayout(motion, section, track, images, onOverflow);
  return {
    trigger,
    dispose: () => {
      stop();
      context.revert();
      images.forEach((img) => { img.style.removeProperty("transform"); });
    },
  };
}

/** Refresh the existing gallery trigger when its geometry can change. */
export function watchWorkLayout(motion: Motion, section: HTMLElement, track: HTMLElement, images: HTMLImageElement[], onOverflow: () => void) {
  let alive = true;
  let frame = 0;
  const schedule = () => {
    if (!alive || frame) return;
    frame = requestAnimationFrame(() => {
      frame = 0;
      if (!alive) return;
      const active = document.activeElement;
      const focused = active instanceof HTMLElement && section.contains(active) ? active : null;
      const focusedCard = focused?.closest("article");
      const viewport = track.parentElement;
      const clipped = section.scrollHeight > section.clientHeight + 2 ||
        Boolean(viewport && viewport.scrollHeight > viewport.clientHeight + 2);
      if (section.dataset.workPinned && clipped) {
        onOverflow(); // natural native carousel preserves all content when zoomed
      } else {
        motion.ScrollTrigger.refresh();
      }
      // ScrollTrigger refresh/revert moves the pin's DOM and can blur a focused
      // link. Restore only involuntary body focus, never steal focus elsewhere.
      if (focused) requestAnimationFrame(() => {
        if (!section.isConnected || !focused.isConnected || document.activeElement !== document.body) return;
        focused.focus({ preventScroll: true });
        // Align the complete card before the link. Native snap can otherwise
        // leave a zoomed link partially outside the horizontal viewport.
        focusedCard?.scrollIntoView({ block: "nearest", inline: "start", behavior: "instant" });
        focused.scrollIntoView({ block: "nearest", inline: "nearest", behavior: "instant" });
      });
    });
  };
  const observer = typeof ResizeObserver === "undefined" ? null : new ResizeObserver(schedule);
  observer?.observe(track);
  window.addEventListener("resize", schedule, { passive: true });
  images.forEach((image) => {
    image.addEventListener("load", schedule);
    image.addEventListener("error", schedule);
  });
  void document.fonts?.ready.then(schedule).catch(() => {});
  return () => {
    alive = false;
    if (frame) cancelAnimationFrame(frame);
    observer?.disconnect();
    window.removeEventListener("resize", schedule);
    images.forEach((image) => {
      image.removeEventListener("load", schedule);
      image.removeEventListener("error", schedule);
    });
  };
}

/** One-shot decorative Desk thread. Failure or a late load leaves the
 * server-rendered final reply in place, never a looping animation. */
export function guardDeskTyping() {
  const art = document.querySelector<HTMLElement>(".desk-art");
  if (!art) return () => {};
  const preference = window.matchMedia("(prefers-reduced-motion: reduce)");
  const finish = () => { if (preference.matches) art.classList.add("desk-once-done"); };
  if (preference.matches || art.classList.contains("reveal-in")) art.classList.add("desk-once-done");
  else art.classList.add("desk-once-ready");
  preference.addEventListener("change", finish);
  return () => preference.removeEventListener("change", finish);
}

/** Avoid collapsing or pinning a carousel while someone is already reading it. */
export function activateWorkWhenSafe(section: HTMLElement, activate: () => void) {
  let observer: IntersectionObserver | null = null;
  const attempt = () => {
    if (section.getBoundingClientRect().top < window.innerHeight) return;
    observer?.disconnect();
    observer = null;
    activate();
  };
  if (section.getBoundingClientRect().top >= window.innerHeight) attempt();
  else if ("IntersectionObserver" in window) {
    observer = new IntersectionObserver(attempt);
    observer.observe(section);
  }
  return () => observer?.disconnect();
}

/** Enhance only the homepage's #work link; modified and no-JS clicks remain native. */
export function installWorkAnchor(section: HTMLElement, trigger: () => ScrollTrigger | null, reduced: boolean) {
  const onAnchor = (event: MouseEvent) => {
    const target = event.target instanceof Element ? event.target.closest<HTMLAnchorElement>('a[href="#work"]') : null;
    if (!target || event.defaultPrevented || event.button !== 0 ||
        event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || target.hasAttribute("download") ||
        (target.target && target.target !== "_self")) return;
    event.preventDefault();
    window.history.pushState(window.history.state, "", "#work");
    const top = trigger()?.start ?? section.getBoundingClientRect().top + window.scrollY;
    scrollToY(top, reduced);
    section.focus({ preventScroll: true });
  };
  document.addEventListener("click", onAnchor);
  return () => document.removeEventListener("click", onAnchor);
}

/** Keep a keyboard-focused proof link in the pinned clipped viewport. */
export function revealFocusedWorkCard(target: HTMLElement, viewport: HTMLElement | null, trigger: ScrollTrigger | null) {
  const card = target.closest("article");
  if (!trigger || !viewport || !card) return;
  viewport.scrollLeft = 0;
  const outer = viewport.getBoundingClientRect();
  const rect = card.getBoundingClientRect();
  // Horizontal translation and the pin's vertical span are both `distance`.
  const delta = rect.left < outer.left ? rect.left - outer.left - 24
    : rect.right > outer.right ? rect.right - outer.right + 24 : 0;
  if (delta) scrollToY(Math.max(trigger.start, Math.min(trigger.end, trigger.scroll() + delta)), true);
}
