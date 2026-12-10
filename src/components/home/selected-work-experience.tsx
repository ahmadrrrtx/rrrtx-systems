"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { Container } from "@/components/site/container";
import { Kicker } from "@/components/site/kicker";
import { SectionHeading } from "@/components/site/section-heading";
import { cn } from "@/lib/utils";
import { scrollToY } from "@/components/motion/lenis-registry";
import { useGsapEffect } from "@/components/motion/use-gsap-effect";
import {
  useCanPinHomeWork,
  usePrefersReducedMotion,
} from "@/components/motion/use-media";
import { Chevron } from "./chevron";

const pad = (n: number) => String(n).padStart(2, "0");
const GAP = 24;

/**
 * 4 · SELECTED WORK (plan §3 / M7): four catalog cards — locked labels,
 * outcome titles, mono facts. Desktop + motion: pinned horizontal gallery
 * driven by vertical scroll (progress bar, drag, arrow keys), image
 * parallax ≤ 20 px. Mobile / reduced motion: native snap-x carousel with
 * the same counter and keyboard controls. This gallery and the capabilities
 * chapter remain the only pinned sections on the homepage.
 */
export function SelectedWorkExperience({ count, children }: { count: number; children: ReactNode }) {
  const sectionRef = useRef<HTMLElement>(null);
  const viewportRef = useRef<HTMLDivElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const barRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<import("gsap/ScrollTrigger").ScrollTrigger | null>(null);
  const dragRef = useRef<{ startX: number; startScroll: number } | null>(null);
  const dragMovedRef = useRef(false);
  const focusGuardRef = useRef<typeof import("./work-enhancement").revealFocusedWorkCard | null>(null);

  const reduced = usePrefersReducedMotion();
  const desktop = useCanPinHomeWork();
  const canPin = desktop && !reduced;
  const [pinActive, setPinActive] = useState(false);
  const pinned = canPin && pinActive;
  const [index, setIndex] = useState(0);

  const setBar = (progress: number) => {
    if (barRef.current) {
      barRef.current.style.transform = `scaleX(${Math.max(0, Math.min(1, progress))})`;
    }
  };

  // Pinned horizontal scrub (desktop, motion allowed).
  useGsapEffect(canPin, (motion) => {
    const section = sectionRef.current;
    const track = trackRef.current;
    if (!section || !track) return;

    let alive = true;
    let release: (() => void) | undefined;
    let stopActivation: (() => void) | undefined;
    const clear = () => {
      triggerRef.current = null;
      delete section.dataset.workPinned;
      release?.();
      release = undefined;
      setPinActive(false);
    };
    void import("./work-enhancement").then((module) => {
      if (!alive) return;
      stopActivation = module.activateWorkWhenSafe(section, () => {
        if (!alive) return;
        const pin = module.createWorkPin(motion, section, track, (progress) => {
          setBar(progress);
          const next = Math.round(progress * (count - 1));
          setIndex((prev) => (prev === next ? prev : next));
        }, clear);
        triggerRef.current = pin.trigger;
        release = pin.dispose;
        if (pin.trigger) {
          section.dataset.workPinned = "true";
          setPinActive(true);
        } else clear();
      });
    }).catch(() => {});
    return () => {
      alive = false;
      stopActivation?.();
      clear();
    };
  });

  // Keep the enhancement out of initial JS. Until it loads, ordinary #work
  // anchors remain usable; on cleanup no homepage listeners survive routing.
  useEffect(() => {
    let alive = true;
    let stopAnchor: (() => void) | undefined;
    let stopDesk: (() => void) | undefined;
    void import("./work-enhancement").then((module) => {
      const section = sectionRef.current;
      if (!alive || !section) return;
      focusGuardRef.current = module.revealFocusedWorkCard;
      stopAnchor = module.installWorkAnchor(section, () => triggerRef.current, reduced);
      stopDesk = module.guardDeskTyping();
    }).catch(() => {});
    return () => { alive = false; stopAnchor?.(); stopDesk?.(); focusGuardRef.current = null; };
  }, [reduced]);

  const goTo = (next: number) => {
    const target = Math.max(0, Math.min(count - 1, next));
    const trigger = triggerRef.current;
    if (pinned && trigger && count > 1) {
      const span = trigger.end - trigger.start;
      scrollToY(trigger.start + (target / (count - 1)) * span);
      return;
    }
    const viewport = viewportRef.current;
    const track = trackRef.current;
    if (!viewport || !track) return;
    const card = track.children[0] as HTMLElement | undefined;
    const step = (card?.offsetWidth ?? viewport.clientWidth) + GAP;
    const current = Math.round(viewport.scrollLeft / step);
    const clamped = Math.max(0, Math.min(count - 1, target));
    viewport.scrollBy({
      left: (clamped - current) * step,
      behavior: reduced ? "auto" : "smooth",
    });
  };

  const onKeyDown = (event: React.KeyboardEvent<HTMLDivElement>) => {
    if (event.key !== "ArrowRight" && event.key !== "ArrowLeft") return;
    event.preventDefault();
    goTo(index + (event.key === "ArrowRight" ? 1 : -1));
  };

  // Native-scroll mode progress (mobile / reduced motion).
  const onScroll = () => {
    const viewport = viewportRef.current;
    if (!viewport || pinned) return;
    const max = viewport.scrollWidth - viewport.clientWidth;
    const progress = max > 0 ? viewport.scrollLeft / max : 0;
    setBar(progress);
    const next = Math.round(progress * (count - 1));
    setIndex((prev) => (prev === next ? prev : next));
  };

  const onFocusCapture = (event: React.FocusEvent<HTMLDivElement>) => {
    if (pinned) focusGuardRef.current?.(event.target as HTMLElement, viewportRef.current, triggerRef.current);
  };

  // Drag-to-scroll (pinned mode only): 1 px of drag = 1 px of scroll space.
  const onPointerDown = (event: React.PointerEvent<HTMLDivElement>) => {
    const trigger = triggerRef.current;
    if (!pinned || !trigger) return;
    dragRef.current = { startX: event.clientX, startScroll: trigger.scroll() };
    dragMovedRef.current = false;
    event.currentTarget.setPointerCapture(event.pointerId);
  };

  const onPointerMove = (event: React.PointerEvent<HTMLDivElement>) => {
    const drag = dragRef.current;
    const trigger = triggerRef.current;
    if (!drag || !pinned || !trigger) return;
    const dx = event.clientX - drag.startX;
    if (Math.abs(dx) > 6) dragMovedRef.current = true;
    scrollToY(drag.startScroll - dx, true);
  };

  const onPointerUp = (event: React.PointerEvent<HTMLDivElement>) => {
    if (!dragRef.current) return;
    dragRef.current = null;
    if (event.currentTarget.hasPointerCapture(event.pointerId)) {
      event.currentTarget.releasePointerCapture(event.pointerId);
    }
  };

  // A drag that ends on a link must not navigate.
  const onClickCapture = (event: React.MouseEvent<HTMLDivElement>) => {
    if (dragMovedRef.current) {
      dragMovedRef.current = false;
      event.preventDefault();
      event.stopPropagation();
    }
  };

  return (
    <section
      ref={sectionRef}
      id="work"
      tabIndex={-1}
      aria-label="Selected work"
      className={cn(
        "relative border-b border-line",
        pinned && "flex h-screen flex-col justify-center overflow-hidden",
      )}
    >
      <Container>
        <div className="flex flex-wrap items-end justify-between gap-6">
          <div>
            <Kicker className="mb-3">03 — SELECTED WORK</Kicker>
            <SectionHeading>Selected work</SectionHeading>
          </div>
          <div className="flex items-center gap-3">
            <span
              role="status"
              aria-label="Slide counter"
              className="font-mono text-label text-ink-2 tabular-nums"
            >
              {pad(index + 1)} / {pad(count)}
            </span>
            <button
              type="button"
              aria-label="Previous case study"
              disabled={index === 0}
              onClick={() => goTo(index - 1)}
              className="inline-flex h-10 w-10 items-center justify-center rounded-md border border-line transition-colors duration-200 hover:border-ink disabled:pointer-events-none disabled:opacity-40"
            >
              <Chevron direction="left" />
            </button>
            <button
              type="button"
              aria-label="Next case study"
              disabled={index === count - 1}
              onClick={() => goTo(index + 1)}
              className="inline-flex h-10 w-10 items-center justify-center rounded-md border border-line transition-colors duration-200 hover:border-ink disabled:pointer-events-none disabled:opacity-40"
            >
              <Chevron direction="right" />
            </button>
          </div>
        </div>
      </Container>

      <div
        ref={viewportRef}
        tabIndex={0}
        role="region"
        aria-label="Case study gallery — use left and right arrow keys to move"
        onKeyDown={onKeyDown}
        onFocusCapture={onFocusCapture}
        onScroll={pinned ? undefined : onScroll}
        onPointerDown={pinned ? onPointerDown : undefined}
        onPointerMove={pinned ? onPointerMove : undefined}
        onPointerUp={pinned ? onPointerUp : undefined}
        onPointerCancel={pinned ? onPointerUp : undefined}
        onClickCapture={pinned ? onClickCapture : undefined}
        className={cn(
          "focus-visible:outline-2 focus-visible:-outline-offset-4 focus-visible:outline-green",
          pinned
            ? "mt-8 cursor-grab overflow-hidden py-2 active:cursor-grabbing"
            : "mt-8 overflow-x-auto pb-4 snap-x snap-proximity scroll-pl-6",
        )}
      >
        <div
          ref={trackRef}
          className={cn("flex", pinned ? "w-max" : "gap-6", !pinned && "px-6")}
          style={pinned ? { gap: `${GAP}px` } : undefined}
        >
          {children}
        </div>
      </div>

      <Container>
        <div
          className="mt-8 h-[2px] w-full overflow-hidden bg-line"
          aria-hidden="true"
        >
          <div
            ref={barRef}
            className="h-full w-full origin-left bg-green"
            style={{ transform: "scaleX(0)" }}
          />
        </div>
      </Container>
    </section>
  );
}
