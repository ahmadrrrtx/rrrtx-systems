"use client";

import { useRef, type KeyboardEvent, type MouseEvent, type ReactNode } from "react";
import { scrollToY } from "@/components/motion/lenis-registry";
import { useGsapEffect } from "@/components/motion/use-gsap-effect";
import { useCanStackCapabilities, usePrefersReducedMotion } from "@/components/motion/use-media";

const COUNT = 5;
const pad = (n: number) => String(n).padStart(2, "0");
const clampStep = (n: number) => Math.min(COUNT - 1, Math.max(0, n));

/**
 * The five complete cards are server children. One section-level pin controls
 * the incoming card, while an ordinary CSS-sticky wrapper holds the finished
 * chapter for the next section's handoff. No nested pins or wheel interception.
 * If motion cannot initialize, the cards remain a complete vertical list.
 */
export function CapabilitiesExperience({ children }: { children: ReactNode }) {
  const sectionRef = useRef<HTMLElement>(null);
  const triggerRef = useRef<import("gsap/ScrollTrigger").ScrollTrigger | null>(null);
  const activeRef = useRef(0);
  const canStack = useCanStackCapabilities();
  const reduced = usePrefersReducedMotion();

  const updateActive = (section: HTMLElement, index: number, force = false) => {
    const next = clampStep(index);
    if (!force && next === activeRef.current) return;
    const changed = next !== activeRef.current;
    activeRef.current = next;

    const cards = Array.from(section.querySelectorAll<HTMLElement>("[data-cap-card]"));
    const isPinned = section.dataset.capabilitiesPinned === "true";
    const focused = document.activeElement;
    const prev = section.querySelector<HTMLButtonElement>("[data-cap-prev]");
    const after = section.querySelector<HTMLButtonElement>("[data-cap-next]");
    if (prev) prev.disabled = next === 0;
    if (after) after.disabled = next === COUNT - 1;
    if (isPinned && cards.some((card, i) => i !== next && card.contains(focused))) {
      // Never leave focus inside a newly covered/inert card. Short phones hide
      // the category list, so use an enabled arrow there instead.
      const choice = section.querySelector<HTMLButtonElement>(`[data-cap-go="${next}"]`);
      const destination = choice?.getClientRects().length ? choice : next > 0 ? prev : after;
      destination?.focus({ preventScroll: true });
    }

    section.querySelectorAll<HTMLButtonElement>("[data-cap-go]").forEach((button) => {
      const selected = Number(button.dataset.capGo) === next;
      button.classList.toggle("is-active", selected);
      if (selected) button.setAttribute("aria-current", "step");
      else button.removeAttribute("aria-current");
    });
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
  };

  useGsapEffect(canStack && !reduced, (motion) => {
    const section = sectionRef.current;
    const deck = section?.querySelector<HTMLElement>("[data-cap-deck]");
    const handoff = section?.closest<HTMLElement>("[data-capabilities-handoff]");
    if (!section || !deck || !handoff) return;
    const cards = Array.from(deck.querySelectorAll<HTMLElement>("[data-cap-card]"));
    if (cards.length !== COUNT) return;
    let alive = true;
    let observer: IntersectionObserver | null = null;
    let sizeObserver: ResizeObserver | null = null;
    let trigger: import("gsap/ScrollTrigger").ScrollTrigger | null = null;
    let enhanced = false;

    const paint = (progress: number) => {
      const scaled = Math.max(0, Math.min(1, progress)) * COUNT;
      const step = Math.min(COUNT - 1, Math.floor(scaled));
      // Hold the current card, then bring the NEXT opaque card up over it.
      // The same mapping runs backwards on upward scroll, with no snapping.
      const fraction = step === COUNT - 1 ? 0 : scaled - step;
      const raw = Math.max(0, Math.min(1, (fraction - 0.45) / 0.45));
      const eased = raw * raw * (3 - 2 * raw);
      cards.forEach((card, index) => {
        const y = index <= step ? 0 : index === step + 1 ? (1 - eased) * 100 : 100;
        card.style.transform = `translate3d(0, ${y.toFixed(3)}%, 0)`;
      });
      updateActive(section, step + (step < COUNT - 1 && raw >= 0.5 ? 1 : 0));
    };

    const measureHandoff = () => {
      // The pin spacer is taller than the viewport. Its parent becomes sticky
      // only when its bottom reaches the viewport; no CSS bottom inset is set.
      const top = Math.min(0, window.innerHeight - handoff.offsetHeight);
      handoff.style.setProperty("--cap-handoff-top", `${top}px`);
    };

    const clearPin = () => {
      triggerRef.current = null;
      sizeObserver?.disconnect();
      sizeObserver = null;
      window.removeEventListener("resize", measureHandoff);
      handoff.dataset.capabilitiesHandoff = "";
      handoff.style.removeProperty("--cap-handoff-top");
      // Delayed setup runs outside gsap.context, so explicitly kill its pin.
      trigger?.kill();
      trigger = null;
      delete section.dataset.capabilitiesPinned;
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
      // The enhancement is installed only while the whole chapter is below
      // view; late loading must not collapse a list someone is reading.
      section.dataset.capabilitiesPinned = "true";
      enhanced = true;
      cards.forEach((card, index) => { card.style.zIndex = String(index + 1); });
      paint(0);
      updateActive(section, 0, true);
      // Text zoom, font changes or unusually small windows must never trap
      // evidence outside the pinned viewport or clip a card's proof link.
      if (section.offsetHeight > window.innerHeight + 2 ||
          cards.some((card) => card.scrollHeight > card.clientHeight + 2)) {
        clearPin();
        return;
      }
      try {
        trigger = motion.ScrollTrigger.create({
          id: "capabilities-stage",
          trigger: section,
          start: "top top",
          end: () => `+=${Math.round(window.innerHeight * 3)}`,
          pin: true,
          // Transform pinning avoids a large fixed-position layout shift.
          pinType: "transform",
          pinSpacing: true,
          anticipatePin: 1,
          invalidateOnRefresh: true,
          onUpdate: (self) => paint(self.progress),
          onRefresh: (self) => paint(self.progress),
        });
        triggerRef.current = trigger;
        paint(trigger.progress);
        measureHandoff();
        handoff.dataset.capabilitiesHandoff = "ready";
        sizeObserver = typeof ResizeObserver === "undefined" ? null : new ResizeObserver(measureHandoff);
        sizeObserver?.observe(handoff);
        window.addEventListener("resize", measureHandoff, { passive: true });
      } catch (error) {
        clearPin();
        console.error("capabilities pin failed to initialize:", error);
        return;
      }
      void document.fonts?.ready.then(() => {
        if (alive && trigger) motion.ScrollTrigger.refresh();
      });
    };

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
    const retryAfterResize = () => {
      if (!enhanced && section.getBoundingClientRect().top >= window.innerHeight) startPin();
    };
    window.addEventListener("resize", retryAfterResize, { passive: true });

    // Shift-Tab from the following chapter can focus a link behind it. Bring
    // the currently selected evidence back into view rather than hiding focus.
    const onFocus = (event: FocusEvent) => {
      if (!trigger || !(event.target instanceof HTMLElement)) return;
      const doors = handoff.nextElementSibling;
      if (!(doors instanceof HTMLElement)) return;
      const focused = event.target.getBoundingClientRect();
      const cover = doors.getBoundingClientRect();
      const card = event.target.closest<HTMLElement>("[data-cap-card]");
      const deckBox = deck.getBoundingClientRect();
      const clipped = Boolean(card && (focused.top < deckBox.top || focused.bottom > deckBox.bottom));
      const covered = focused.bottom > cover.top && focused.top < cover.bottom;
      if (!clipped && !covered) return;
      const span = trigger.end - trigger.start;
      scrollToY(trigger.start + ((activeRef.current + 0.25) / COUNT) * span, true);
    };
    section.addEventListener("focusin", onFocus);

    return () => {
      alive = false;
      observer?.disconnect();
      window.removeEventListener("resize", retryAfterResize);
      section.removeEventListener("focusin", onFocus);
      if (enhanced) clearPin();
    };
  });

  const goTo = (index: number) => {
    const section = sectionRef.current;
    if (!section) return;
    const next = clampStep(index);
    const trigger = triggerRef.current;
    if (trigger) {
      const span = trigger.end - trigger.start;
      scrollToY(trigger.start + ((next + 0.25) / COUNT) * span);
      return;
    }
    const card = section.querySelectorAll<HTMLElement>("[data-cap-card]")[next];
    if (!card) return;
    card.scrollIntoView({ block: "center", behavior: reduced ? "auto" : "smooth" });
    updateActive(section, next);
  };

  const onClick = (event: MouseEvent<HTMLElement>) => {
    const target = event.target as Element;
    const button = target.closest<HTMLButtonElement>("[data-cap-go], [data-cap-prev], [data-cap-next]");
    if (!button || !event.currentTarget.contains(button) || button.disabled) return;
    if (button.hasAttribute("data-cap-go")) goTo(Number(button.dataset.capGo));
    else goTo(activeRef.current + (button.hasAttribute("data-cap-next") ? 1 : -1));
  };

  const onKeyDown = (event: KeyboardEvent<HTMLElement>) => {
    const target = event.target as HTMLElement;
    if (!target.hasAttribute("data-cap-deck") || !triggerRef.current) return;
    if (event.key !== "ArrowRight" && event.key !== "ArrowLeft") return;
    event.preventDefault();
    goTo(activeRef.current + (event.key === "ArrowRight" ? 1 : -1));
  };

  return (
    <section ref={sectionRef} aria-label="What we build" className="capabilities-section" onClick={onClick} onKeyDown={onKeyDown}>
      {children}
    </section>
  );
}
