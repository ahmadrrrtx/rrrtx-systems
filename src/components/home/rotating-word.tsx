"use client";

import { useEffect, useRef, useState } from "react";
import { Container } from "@/components/site/container";
import { cn } from "@/lib/utils";
import { scrollToY } from "@/components/motion/lenis-registry";
import { useGsapEffect } from "@/components/motion/use-gsap-effect";
import {
  useIsDesktop,
  usePrefersReducedMotion,
} from "@/components/motion/use-media";
import { Chevron } from "./chevron";

/** Locked capability words (plan M4). */
const WORDS = [
  "Storefronts",
  "Websites",
  "AI agents",
  "Automations",
  "Dashboards",
] as const;

const pad = (n: number) => String(n).padStart(2, "0");

/**
 * 2 · ROTATING WORD (plan §3 / M4): pinned "We build …" with five scroll
 * steps (≈2.5 viewport heights), `01 / 05` aria-live counter, prev/next +
 * linked capability list (keyboard-operable). Mobile: no pin — auto-rotates
 * every 2.5 s, pausable on hover/focus/hidden tab. Reduced motion: static
 * word, manual steps only, counter retained.
 */
export function RotatingWordSection() {
  const sectionRef = useRef<HTMLElement>(null);
  const triggerRef = useRef<import("gsap/ScrollTrigger").ScrollTrigger | null>(null);
  const pausedRef = useRef(false);
  const reduced = usePrefersReducedMotion();
  const desktop = useIsDesktop();
  const pinned = desktop && !reduced;
  const [active, setActive] = useState(0);

  // Desktop pin: discrete steps over 2.5 viewport heights of scroll (M4).
  useGsapEffect(pinned, (motion) => {
    const el = sectionRef.current;
    if (!el) return;
    const trigger = motion.ScrollTrigger.create({
      trigger: el,
      start: "top top",
      end: () => `+=${Math.round(window.innerHeight * 2.5)}`,
      pin: true,
      anticipatePin: 1,
      invalidateOnRefresh: true,
      onUpdate: (self) => {
        const step = Math.min(
          WORDS.length - 1,
          Math.floor(self.progress * WORDS.length),
        );
        setActive((prev) => (prev === step ? prev : step));
      },
    });
    triggerRef.current = trigger;
    return () => {
      triggerRef.current = null;
    };
  });

  // Mobile auto-rotate: 2.5 s, pausable (M4).
  useEffect(() => {
    if (desktop || reduced) return;
    const id = window.setInterval(() => {
      if (pausedRef.current || document.hidden) return;
      setActive((prev) => (prev + 1) % WORDS.length);
    }, 2500);
    return () => window.clearInterval(id);
  }, [desktop, reduced]);

  const goTo = (index: number) => {
    const next = Math.min(WORDS.length - 1, Math.max(0, index));
    const trigger = triggerRef.current;
    if (pinned && trigger) {
      // Land mid-segment so floor(progress * N) resolves to `next`.
      const span = trigger.end - trigger.start;
      const target = trigger.start + ((next + 0.5) / WORDS.length) * span;
      scrollToY(target);
      return;
    }
    setActive(next);
  };

  return (
    <section
      ref={sectionRef}
      aria-label="What we build"
      className={cn(
        "relative border-t border-b border-line",
        pinned ? "flex h-screen flex-col justify-center" : "py-24",
      )}
      onPointerEnter={() => {
        pausedRef.current = true;
      }}
      onPointerLeave={() => {
        pausedRef.current = false;
      }}
      onFocus={() => {
        pausedRef.current = true;
      }}
      onBlur={() => {
        pausedRef.current = false;
      }}
    >
      <Container>
        <h2 className="text-h1 font-extrabold tracking-tight">
          We build{" "}
          <span className="word-mask text-green">
            <span key={active} className="word-swap">
              {WORDS[active]}
            </span>
          </span>
        </h2>

        <div className="mt-10 flex flex-wrap items-center justify-between gap-8">
          <ul className="flex flex-wrap gap-x-7 gap-y-3">
            {WORDS.map((word, index) => (
              <li key={word}>
                <button
                  type="button"
                  onClick={() => goTo(index)}
                  aria-current={index === active ? "true" : undefined}
                  className={cn(
                    "text-body transition-colors duration-200",
                    index === active
                      ? "text-ink underline decoration-green decoration-2 underline-offset-8"
                      : "text-ink/60 hover:text-ink",
                  )}
                >
                  {word}
                </button>
              </li>
            ))}
          </ul>

          <div className="flex items-center gap-3">
            <span
              aria-live="polite"
              className="font-mono text-label text-ink-2 tabular-nums"
            >
              {pad(active + 1)} / {pad(WORDS.length)}
            </span>
            <button
              type="button"
              aria-label="Previous capability"
              onClick={() => goTo(active - 1)}
              className="inline-flex h-10 w-10 items-center justify-center rounded-md border border-line transition-colors duration-200 hover:border-ink"
            >
              <Chevron direction="left" />
            </button>
            <button
              type="button"
              aria-label="Next capability"
              onClick={() => goTo(active + 1)}
              className="inline-flex h-10 w-10 items-center justify-center rounded-md border border-line transition-colors duration-200 hover:border-ink"
            >
              <Chevron direction="right" />
            </button>
          </div>
        </div>
      </Container>
    </section>
  );
}
