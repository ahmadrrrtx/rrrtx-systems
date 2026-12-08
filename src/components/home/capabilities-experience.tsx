"use client";

import { useRef, type KeyboardEvent, type MouseEvent, type ReactNode, type UIEvent } from "react";
import { scrollToY } from "@/components/motion/lenis-registry";
import { useGsapEffect } from "@/components/motion/use-gsap-effect";
import { useIsSplitLayout, usePrefersReducedMotion } from "@/components/motion/use-media";

const COUNT = 5;
const pad = (n: number) => String(n).padStart(2, "0");
const clampStep = (n: number) => Math.min(COUNT - 1, Math.max(0, n));

/**
 * Interaction only; the five complete evidence cards are server children.
 * One section-level pin owns the continuous rolling transform. It never
 * creates child ScrollTriggers or sets React state on a scroll frame.
 * Without the motion chunk, the server-rendered cards remain a readable list.
 */
export function CapabilitiesExperience({ children }: { children: ReactNode }) {
  const sectionRef = useRef<HTMLElement>(null);
  const triggerRef = useRef<import("gsap/ScrollTrigger").ScrollTrigger | null>(null);
  const activeRef = useRef(0);
  const scrollFrameRef = useRef<number | null>(null);
  const wide = useIsSplitLayout();
  const reduced = usePrefersReducedMotion();

  const updateActive = (section: HTMLElement, index: number, force = false) => {
    const next = clampStep(index);
    if (!force && next === activeRef.current) return;
    const changed = next !== activeRef.current;
    activeRef.current = next;

    section.querySelectorAll<HTMLButtonElement>("[data-cap-go]").forEach((button) => {
      const selected = Number(button.dataset.capGo) === next;
      button.classList.toggle("is-active", selected);
      if (selected) button.setAttribute("aria-current", "step");
      else button.removeAttribute("aria-current");
    });

    const cards = Array.from(section.querySelectorAll<HTMLElement>("[data-cap-card]"));
    const isPinned = section.dataset.capabilitiesPinned === "true";
    cards.forEach((card, cardIndex) => {
      const inactive = isPinned && cardIndex !== next;
      card.inert = inactive;
      if (inactive) card.setAttribute("aria-hidden", "true");
      else card.removeAttribute("aria-hidden");
      // Also protect focus in browsers without native inert support.
      card.querySelectorAll<HTMLAnchorElement>("a").forEach((link) => {
        if (inactive) link.tabIndex = -1;
        else link.removeAttribute("tabindex");
      });
    });

    const counter = section.querySelector<HTMLElement>("[data-cap-counter]");
    if (counter) counter.textContent = `${pad(next + 1)} / ${pad(COUNT)}`;
    const live = section.querySelector<HTMLElement>("[data-cap-live]");
    if (live && (changed || force)) {
      live.textContent = `${cards[next]?.dataset.capName ?? "Capability"}, ${pad(next + 1)} of ${pad(COUNT)}`;
    }
    const prev = section.querySelector<HTMLButtonElement>("[data-cap-prev]");
    const after = section.querySelector<HTMLButtonElement>("[data-cap-next]");
    if (prev) prev.disabled = next === 0;
    if (after) after.disabled = next === COUNT - 1;
  };

  useGsapEffect(wide && !reduced, (motion) => {
    const section = sectionRef.current;
    const deck = section?.querySelector<HTMLElement>("[data-cap-deck]");
    if (!section || !deck) return;
    const cards = Array.from(deck.querySelectorAll<HTMLElement>("[data-cap-card]"));
    if (cards.length !== COUNT) return;
    let alive = true;
    let observer: IntersectionObserver | null = null;
    let trigger: import("gsap/ScrollTrigger").ScrollTrigger | null = null;
    let enhanced = false;

    const paint = (progress: number) => {
      const bounded = Math.max(0, Math.min(1, progress));
      const scaled = bounded * COUNT;
      const step = Math.min(COUNT - 1, Math.floor(scaled));
      // Hold the readable card through most of each step, then roll into the
      // next one, directly coupled to the user's scroll in either direction.
      const fraction = step === COUNT - 1 ? 0 : scaled - step;
      const raw = Math.max(0, Math.min(1, (fraction - 0.6) / 0.4));
      const eased = raw * raw * (3 - 2 * raw);
      const position = step + eased;

      cards.forEach((card, index) => {
        const distance = index - position;
        const behind = distance >= 0;
        const y = behind ? distance * 27 : distance * 148;
        const x = distance * 11;
        const scale = 1 - Math.min(2, Math.abs(distance)) * 0.035;
        const opacity = distance < 0 ? Math.max(0, 1 + distance) : distance > 2 ? 0 : 1;
        card.style.transform = `translate3d(${x.toFixed(2)}px, ${y.toFixed(2)}px, 0) rotate(${(distance * 1.4).toFixed(2)}deg) scale(${scale.toFixed(4)})`;
        card.style.opacity = String(opacity);
        card.style.zIndex = String(index <= step ? 20 - (step - index) : 10 - (index - step));
      });
      updateActive(section, step);
    };

    const clearPin = () => {
      triggerRef.current = null;
      // A delayed IntersectionObserver setup runs outside gsap.context, so
      // explicitly kill it as well as letting the context revert synchronous work.
      trigger?.kill();
      trigger = null;
      delete section.dataset.capabilitiesPinned;
      deck.tabIndex = 0;
      cards.forEach((card) => {
        card.style.removeProperty("transform");
        card.style.removeProperty("opacity");
        card.style.removeProperty("z-index");
      });
      updateActive(section, 0, true);
      enhanced = false;
    };

    const startPin = () => {
      if (!alive || enhanced) return;
      // Only enhance after the kernel has loaded. Failed loading leaves the
      // five complete server cards in normal document flow.
      section.dataset.capabilitiesPinned = "true";
      enhanced = true;
      deck.tabIndex = -1;
      updateActive(section, activeRef.current, true);
      try {
        trigger = motion.ScrollTrigger.create({
          id: "capabilities-stage",
          trigger: section,
          start: "top top",
          end: () => `+=${Math.round(window.innerHeight * 1.5)}`,
          pin: true,
          pinSpacing: true,
          anticipatePin: 1,
          invalidateOnRefresh: true,
          onUpdate: (self) => paint(self.progress),
          onRefresh: (self) => paint(self.progress),
        });
        triggerRef.current = trigger;
        paint(trigger.progress);
      } catch (error) {
        clearPin();
        console.error("capabilities pin failed to initialize:", error);
        return;
      }
      // ScrollTrigger handles resize; font settlement can change the pin start.
      void document.fonts?.ready.then(() => {
        if (alive && trigger) motion.ScrollTrigger.refresh();
      });
    };

    // Never collapse the static list into a pinned stack while somebody is
    // already looking at it. Fast scrolls / slow networks keep the steady
    // fallback until the chapter is fully below the viewport again.
    if (section.getBoundingClientRect().top >= window.innerHeight) {
      startPin();
    } else if ("IntersectionObserver" in window) {
      observer = new IntersectionObserver(() => {
        if (section.getBoundingClientRect().top >= window.innerHeight) {
          observer?.disconnect();
          observer = null;
          startPin();
        }
      });
      observer.observe(section);
    }

    return () => {
      alive = false;
      observer?.disconnect();
      if (enhanced) clearPin();
      if (scrollFrameRef.current !== null) cancelAnimationFrame(scrollFrameRef.current);
      scrollFrameRef.current = null;
    };
  });

  const goTo = (index: number) => {
    const section = sectionRef.current;
    if (!section) return;
    const next = clampStep(index);
    const trigger = triggerRef.current;
    if (trigger) {
      const span = trigger.end - trigger.start;
      scrollToY(trigger.start + ((next + 0.5) / COUNT) * span);
      return;
    }

    const deck = section.querySelector<HTMLElement>("[data-cap-deck]");
    const card = deck?.querySelectorAll<HTMLElement>("[data-cap-card]")[next];
    if (!deck || !card) return;
    if (window.matchMedia("(min-width: 768px)").matches || reduced) {
      // Complete static fallback if the motion chunk did not load.
      card.scrollIntoView({ block: "center", behavior: reduced ? "auto" : "smooth" });
      updateActive(section, next);
      return;
    }
    const left = deck.scrollLeft + card.getBoundingClientRect().left - deck.getBoundingClientRect().left;
    // Let the native scroll event report the actually visible card rather
    // than announcing the destination and then jumping back through steps.
    if (Math.abs(left - deck.scrollLeft) < 1) updateActive(section, next);
    deck.scrollTo({ left, behavior: "smooth" });
  };

  const onClick = (event: MouseEvent<HTMLElement>) => {
    const target = event.target as Element;
    const button = target.closest<HTMLButtonElement>("[data-cap-go], [data-cap-prev], [data-cap-next]");
    if (!button || !event.currentTarget.contains(button) || button.disabled) return;
    if (button.hasAttribute("data-cap-go")) goTo(Number(button.dataset.capGo));
    else goTo(activeRef.current + (button.hasAttribute("data-cap-next") ? 1 : -1));
  };

  const onScrollCapture = (event: UIEvent<HTMLElement>) => {
    const deck = event.target as HTMLElement;
    if (!deck.hasAttribute("data-cap-deck") || wide || reduced) return;
    if (scrollFrameRef.current !== null) return;
    scrollFrameRef.current = requestAnimationFrame(() => {
      scrollFrameRef.current = null;
      const section = sectionRef.current;
      if (!section) return;
      const left = deck.getBoundingClientRect().left;
      const cards = Array.from(deck.querySelectorAll<HTMLElement>("[data-cap-card]"));
      const closest = cards.reduce((best, card, index) =>
        Math.abs(card.getBoundingClientRect().left - left) <
        Math.abs(cards[best].getBoundingClientRect().left - left) ? index : best, 0);
      updateActive(section, closest);
    });
  };

  const onKeyDown = (event: KeyboardEvent<HTMLElement>) => {
    const target = event.target as HTMLElement;
    if (!target.hasAttribute("data-cap-deck") || wide || reduced) return;
    if (event.key !== "ArrowRight" && event.key !== "ArrowLeft") return;
    event.preventDefault();
    goTo(activeRef.current + (event.key === "ArrowRight" ? 1 : -1));
  };

  return (
    <section ref={sectionRef} aria-label="What we build" className="capabilities-section" onClick={onClick} onScrollCapture={onScrollCapture} onKeyDown={onKeyDown}>
      {children}
    </section>
  );
}
