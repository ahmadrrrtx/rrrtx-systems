"use client";

import { scrollToY } from "@/components/motion/lenis-registry";

/** Noncritical desktop P2 timeline, loaded only after the hero paint. The
 * server-rendered evidence remains a complete list if this chunk fails. */

type Motion = typeof import("@/components/motion/use-motion");
const clamp = (value: number) => Math.max(0, Math.min(1, value));

/** Four boundary timelines live inside one paused master timeline. The
 * existing section ScrollTrigger alone supplies its time; no child owns a
 * trigger or a pin. The 40% overlap is relative to each tween's duration. */
export function createCapabilityTimeline(section: HTMLElement, cards: HTMLElement[], motion: Motion) {
  const { gsap } = motion;
  const OVERLAP = 0.4;
  const windowLength = 0.45;
  const duration = windowLength / (2 - OVERLAP);
  const labels = Array.from(section.querySelectorAll<HTMLElement>(".cap-option-label"));

  gsap.set(cards, { y: 24, opacity: 0, scale: 0.98 });
  gsap.set(cards[0], { y: 0, opacity: 1, scale: 1 });
  const timeline = gsap.timeline({ paused: true });
  cards.slice(0, -1).forEach((card, index) => {
    const start = index + 0.45;
    // The outgoing fade accelerates while the incoming fade decelerates;
    // both stay perceptible during their 40% overlap instead of flashing empty.
    timeline.to(card, { y: -24, opacity: 0, scale: 0.98, duration, ease: "power2.in" }, start);
    timeline.to(cards[index + 1], { y: 0, opacity: 1, scale: 1, duration, ease: "power2.out" }, start + duration * (1 - OVERLAP));
  });

  return {
    seek(progress: number) {
      const value = clamp(progress);
      const scaled = value * cards.length;
      timeline.time(scaled, false);
      section.style.setProperty("--cap-progress", String(value));
      labels.forEach((label, index) => label.style.setProperty("--cap-underline", String(clamp(scaled - index))));
      // Update the interactive card at the midpoint of each overlap, from
      // exactly the same progress that drives the visible timeline.
      const step = Math.min(cards.length - 1, Math.floor(scaled));
      return Math.min(cards.length - 1, step + Number(scaled - step >= 0.675));
    },
    dispose() {
      timeline.kill();
      section.style.removeProperty("--cap-progress");
      labels.forEach((label) => label.style.removeProperty("--cap-underline"));
    },
  };
}

/** Only collapse the static list into a pin when it is below the viewport.
 * If loading finishes while someone is reading it, wait until it leaves view.
 * A later resize can retry a pin that had to fall back because it did not fit. */
export function activateCapabilityWhenSafe(section: HTMLElement, startPin: () => void) {
  let observer: IntersectionObserver | null = null;
  const attempt = () => {
    if (section.getBoundingClientRect().top < window.innerHeight) return;
    observer?.disconnect();
    observer = null;
    startPin();
  };
  if (section.getBoundingClientRect().top < window.innerHeight && "IntersectionObserver" in window) {
    observer = new IntersectionObserver(attempt);
    observer.observe(section);
  } else {
    attempt();
  }
  window.addEventListener("resize", attempt, { passive: true });
  return () => {
    observer?.disconnect();
    window.removeEventListener("resize", attempt);
  };
}

/** A focused link must not remain faded, clipped, or behind the next chapter. */
export function guardCapabilityFocus(
  section: HTMLElement,
  deck: HTMLElement,
  handoff: HTMLElement,
  selectedPosition: () => number | null,
) {
  let lastFocus: HTMLElement | null = null;
  const onFocus = (event: FocusEvent) => {
    if (!(event.target instanceof HTMLElement)) return;
    lastFocus = event.target;
    const destination = selectedPosition();
    if (destination === null) return;
    const doors = handoff.nextElementSibling;
    if (!(doors instanceof HTMLElement)) return;
    const focused = event.target.getBoundingClientRect();
    const cover = doors.getBoundingClientRect();
    const card = event.target.closest<HTMLElement>("[data-cap-card]");
    const deckBox = deck.getBoundingClientRect();
    const clipped = Boolean(card && (focused.top < deckBox.top || focused.bottom > deckBox.bottom));
    const faded = Boolean(card && Number(getComputedStyle(card).opacity) < 0.95);
    const covered = focused.bottom > cover.top && focused.top < cover.bottom;
    if (clipped || faded || covered) scrollToY(destination, true);
  };
  const onBlur = (event: FocusEvent) => {
    // CSS can hide a control before the reduced-motion change reaches React.
    // Retain that focus only for this forced blur, not for an intentional one.
    if (!(event.target instanceof HTMLElement) || event.relatedTarget || event.target.getClientRects().length) lastFocus = null;
  };
  section.addEventListener("focusin", onFocus);
  section.addEventListener("focusout", onBlur);
  return {
    capture() {
      const active = document.activeElement;
      const focused = active instanceof HTMLElement && section.contains(active) ? active
        : active === document.body && lastFocus && !lastFocus.getClientRects().length ? lastFocus : null;
      if (!focused) return;
      const selected = deck.querySelector<HTMLElement>("[data-cap-card]:not([inert]) a");
      return () => {
        if (!section.isConnected || (document.activeElement !== document.body && document.activeElement !== focused)) return;
        const available = focused.isConnected && focused.getClientRects().length &&
          !(focused instanceof HTMLButtonElement && focused.disabled) && !focused.closest("[inert]");
        const destination = available ? focused : selected;
        if (!destination?.isConnected) return;
        destination.focus({ preventScroll: true });
        destination.scrollIntoView({ block: "nearest", inline: "nearest", behavior: "instant" });
      };
    },
    dispose() {
      section.removeEventListener("focusin", onFocus);
      section.removeEventListener("focusout", onBlur);
    },
  };
}

/** Re-measure the sticky handoff and abandon the pin if zoom, a font, or a
 * viewport change makes any evidence clip. Static flow keeps every link. */
export function watchCapabilityLayout(
  section: HTMLElement,
  handoff: HTMLElement,
  cards: HTMLElement[],
  onOverflow: () => void,
) {
  let alive = true;
  let frame = 0;
  const measure = () => {
    frame = 0;
    if (!alive) return;
    const top = Math.min(0, window.innerHeight - handoff.offsetHeight);
    handoff.style.setProperty("--cap-handoff-top", `${top}px`);
    if (section.offsetHeight > window.innerHeight + 2 ||
        cards.some((card) => card.scrollHeight > card.clientHeight + 2)) onOverflow();
  };
  const schedule = () => { if (!frame) frame = window.requestAnimationFrame(measure); };
  const observer = typeof ResizeObserver === "undefined" ? null : new ResizeObserver(schedule);
  observer?.observe(handoff);
  cards.forEach((card) => card.querySelectorAll<HTMLElement>(".cap-card-header, .cap-window, .cap-card-chips, .cap-card-link").forEach((part) => observer?.observe(part)));
  window.addEventListener("resize", schedule, { passive: true });
  void document.fonts?.ready.then(() => { if (alive) schedule(); });
  schedule();
  return () => {
    alive = false;
    observer?.disconnect();
    window.removeEventListener("resize", schedule);
    if (frame) window.cancelAnimationFrame(frame);
  };
}
