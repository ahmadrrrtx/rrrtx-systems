"use client";

import { useCallback, useEffect, useRef, type FocusEvent, type KeyboardEvent, type MouseEvent, type ReactNode, type UIEvent } from "react";
import { scrollToY } from "@/components/motion/lenis-registry";
import { useGsapEffect } from "@/components/motion/use-gsap-effect";
import { useCanStackCapabilities, usePrefersReducedMotion } from "@/components/motion/use-media";

const COUNT = 5;
const pad = (n: number) => String(n).padStart(2, "0");
const clampStep = (n: number) => Math.min(COUNT - 1, Math.max(0, n));
const carouselStep = (deck: HTMLElement) => {
  const maximum = deck.scrollWidth - deck.clientWidth;
  return maximum > 0 ? Math.round(deck.scrollLeft / maximum * (COUNT - 1)) : 0;
};

type Enhancement = typeof import("./capabilities-enhancement");
type CapabilityTimeline = ReturnType<Enhancement["createCapabilityTimeline"]>;

/**
 * The five complete cards are server children. One section-level desktop pin
 * controls the overlapping transitions; phones use native horizontal snap.
 * There are no nested pins or touch interception, and failure leaves evidence
 * reachable as a static list or native carousel.
 */
export function CapabilitiesExperience({ children }: { children: ReactNode }) {
  const sectionRef = useRef<HTMLElement>(null);
  const triggerRef = useRef<import("gsap/ScrollTrigger").ScrollTrigger | null>(null);
  const activeRef = useRef(0);
  const scrollFrame = useRef(0);
  const canStack = useCanStackCapabilities();
  const reduced = usePrefersReducedMotion();

  const updateActive = useCallback((section: HTMLElement, index: number, force = false) => {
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
  }, []);

  // Reset responsive state and cancel any pending carousel frame on teardown.
  useEffect(() => {
    const small = window.matchMedia("(max-width: 767px)");
    const reset = () => {
      if (scrollFrame.current) window.cancelAnimationFrame(scrollFrame.current);
      scrollFrame.current = 0;
      const section = sectionRef.current;
      const deck = section?.querySelector<HTMLElement>("[data-cap-deck]");
      if (section) updateActive(section, !reduced && small.matches && deck ? carouselStep(deck) : 0, true);
    };
    // A native swipe or focus can happen before hydration; synchronize the
    // controls with the actual scroll position rather than assuming slide 1.
    reset();
    small.addEventListener("change", reset);
    return () => {
      small.removeEventListener("change", reset);
      if (scrollFrame.current) window.cancelAnimationFrame(scrollFrame.current);
      scrollFrame.current = 0;
    };
  }, [reduced, updateActive]);

  useGsapEffect(canStack && !reduced, (motion) => {
    const section = sectionRef.current;
    const deck = section?.querySelector<HTMLElement>("[data-cap-deck]");
    const handoff = section?.closest<HTMLElement>("[data-capabilities-handoff]");
    if (!section || !deck || !handoff) return;
    const cards = Array.from(deck.querySelectorAll<HTMLElement>("[data-cap-card]"));
    if (cards.length !== COUNT) return;
    let alive = true;
    let trigger: import("gsap/ScrollTrigger").ScrollTrigger | null = null;
    let timeline: CapabilityTimeline | null = null;
    let createTimeline: Enhancement["createCapabilityTimeline"] | null = null;
    let watchLayout: Enhancement["watchCapabilityLayout"] | null = null;
    let focusGuard: ReturnType<Enhancement["guardCapabilityFocus"]> | undefined;
    let releaseLayout: (() => void) | undefined;
    let releaseActivation: (() => void) | undefined;
    let enhanced = false;

    const paint = (progress: number) => {
      const step = timeline?.seek(progress);
      if (step !== undefined) updateActive(section, step);
    };

    const clearPin = () => {
      const restoreFocus = focusGuard?.capture();
      triggerRef.current = null;
      releaseLayout?.();
      releaseLayout = undefined;
      handoff.dataset.capabilitiesHandoff = "";
      handoff.style.removeProperty("--cap-handoff-top");
      // Delayed setup runs outside gsap.context, so explicitly kill its pin.
      trigger?.kill();
      trigger = null;
      timeline?.dispose();
      timeline = null;
      delete section.dataset.capabilitiesPinned;
      cards.forEach((card) => {
        card.style.removeProperty("transform");
        card.style.removeProperty("opacity");
        card.style.removeProperty("z-index");
      });
      updateActive(section, window.innerWidth < 768 ? carouselStep(deck) : 0, true);
      enhanced = false;
      restoreFocus?.();
    };

    const startPin = () => {
      if (!alive || enhanced || !createTimeline || !watchLayout) return;
      // The enhancement is installed only while the whole chapter is below
      // view; late loading must not collapse a list someone is reading.
      section.dataset.capabilitiesPinned = "true";
      enhanced = true;
      cards.forEach((card, index) => { card.style.zIndex = String(index + 1); });
      try {
        timeline = createTimeline(section, cards, motion);
        paint(0);
        updateActive(section, 0, true);
        // Text zoom or unusually short windows must not clip proof links.
        if (section.offsetHeight > window.innerHeight + 2 ||
            cards.some((card) => card.scrollHeight > card.clientHeight + 2)) {
          clearPin();
          return;
        }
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
        handoff.dataset.capabilitiesHandoff = "ready";
        releaseLayout = watchLayout(section, handoff, cards, clearPin);
      } catch (error) {
        clearPin();
        console.error("capabilities pin failed to initialize:", error);
        return;
      }
      void document.fonts?.ready.then(() => {
        if (alive && trigger) motion.ScrollTrigger.refresh();
      });
    };

    // Keep the P2 timeline out of the initial route bundle. A failed optional
    // module leaves the complete server-rendered static list untouched.
    void import("./capabilities-enhancement").then((module) => {
      if (!alive) return;
      createTimeline = module.createCapabilityTimeline;
      watchLayout = module.watchCapabilityLayout;
      focusGuard = module.guardCapabilityFocus(section, deck, handoff, () => trigger
        ? trigger.start + ((activeRef.current + 0.25) / COUNT) * (trigger.end - trigger.start)
        : null);
      releaseActivation = module.activateCapabilityWhenSafe(section, startPin);
    }).catch(() => {});

    return () => {
      alive = false;
      releaseActivation?.();
      if (enhanced) clearPin();
      focusGuard?.dispose();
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
    if (!reduced && window.innerWidth < 768) {
      const deck = section.querySelector<HTMLElement>("[data-cap-deck]");
      if (deck) deck.scrollTo({ left: (deck.scrollWidth - deck.clientWidth) * next / (COUNT - 1), behavior: "smooth" });
      return;
    }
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
    const mobile = !reduced && window.innerWidth < 768;
    if (!target.hasAttribute("data-cap-deck") || (!triggerRef.current && !mobile)) return;
    if (event.key !== "ArrowRight" && event.key !== "ArrowLeft") return;
    event.preventDefault();
    goTo(activeRef.current + (event.key === "ArrowRight" ? 1 : -1));
  };

  const onFocus = (event: FocusEvent<HTMLElement>) => {
    if (!reduced && window.innerWidth < 768 && event.target.closest("[data-cap-card]")) {
      event.target.scrollIntoView({ block: "nearest", inline: "nearest", behavior: "instant" });
    }
  };

  const onScroll = (event: UIEvent<HTMLElement>) => {
    const deck = event.target;
    const section = sectionRef.current;
    if (!(deck instanceof HTMLElement) || !deck.hasAttribute("data-cap-deck") || !section || reduced ||
        window.innerWidth >= 768 || scrollFrame.current) return;
    // Read native scroll at most once per frame; do not intercept touch.
    scrollFrame.current = window.requestAnimationFrame(() => {
      scrollFrame.current = 0;
      updateActive(section, carouselStep(deck));
    });
  };

  return (
    <section ref={sectionRef} aria-label="What we build" className="capabilities-section" onClick={onClick} onKeyDown={onKeyDown} onFocusCapture={onFocus} onScrollCapture={onScroll}>
      {children}
    </section>
  );
}
