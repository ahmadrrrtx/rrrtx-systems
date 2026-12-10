"use client";

import { useRef } from "react";

/**
 * Pointer plumbing for the `/work` grid, kept to the one interaction the CSS
 * cannot do on its own: the foil follows the pointer, and a click leaves a
 * hairline ripple.
 *
 * Why an effect and not React state: `pointermove` fires at pointer rate, and
 * re-rendering a card on every move would be the most expensive thing on the
 * page. This writes two custom properties straight to the node, so the work is
 * a style recalc on one element and nothing else. No layout read on move — the
 * card rect is measured once on enter and cached until it changes.
 *
 * Event delegation: one pair of listeners on the grid wrapper serves every
 * card, present or future.
 */
export function useWorkPointer<T extends HTMLElement>() {
  const ref = useRef<T | null>(null);

  const attach = (root: T | null) => {
    ref.current = root;
    if (!root) return () => {};
    if (root.dataset.workPointer === "on") return () => {};
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return () => {};
    root.dataset.workPointer = "on";

    let activeMedia: HTMLElement | null = null;
    let rect: DOMRect | null = null;

    const measure = () => {
      activeMedia = (root.querySelector("[data-work-hover]") as HTMLElement) ?? null;
      rect = activeMedia?.getBoundingClientRect() ?? null;
    };

    const onEnter = (event: Event) => {
      const media = (event.target as HTMLElement | null)?.closest<HTMLElement>("[data-work-media]");
      if (!media || media === activeMedia) return;
      activeMedia = media;
      rect = media.getBoundingClientRect();
    };

    const onMove = (event: PointerEvent) => {
      if (!activeMedia || !rect) return;
      const foil = activeMedia.querySelector<HTMLElement>("[data-work-foil]");
      if (!foil) return;
      const x = ((event.clientX - rect.left) / rect.width) * 100;
      const y = ((event.clientY - rect.top) / rect.height) * 100;
      foil.style.setProperty("--mx", `${x.toFixed(2)}%`);
      foil.style.setProperty("--my", `${y.toFixed(2)}%`);
    };

    const onLeave = () => {
      activeMedia = null;
      rect = null;
    };

    const onDown = (event: PointerEvent) => {
      const media = (event.target as HTMLElement | null)?.closest<HTMLElement>("[data-work-media]");
      if (!media) return;
      const ripple = media.querySelector<HTMLElement>("[data-work-ripple]");
      if (!ripple) return;
      const box = media.getBoundingClientRect();
      ripple.style.left = `${event.clientX - box.left}px`;
      ripple.style.top = `${event.clientY - box.top}px`;
      ripple.classList.remove("work-ripple-go");
      void ripple.offsetWidth; // restart the animation
      ripple.classList.add("work-ripple-go");
    };

    root.addEventListener("pointerover", onEnter, { passive: true });
    root.addEventListener("pointermove", onMove, { passive: true });
    root.addEventListener("pointerout", onLeave, { passive: true });
    root.addEventListener("pointerdown", onDown, { passive: true });
    window.addEventListener("resize", measure, { passive: true });

    return () => {
      root.removeEventListener("pointerover", onEnter);
      root.removeEventListener("pointermove", onMove);
      root.removeEventListener("pointerout", onLeave);
      root.removeEventListener("pointerdown", onDown);
      window.removeEventListener("resize", measure);
      delete root.dataset.workPointer;
    };
  };

  return attach;
}
