"use client";

import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type KeyboardEvent,
  type PointerEvent,
  type ReactNode,
} from "react";
import { cn } from "@/lib/utils";

/**
 * Selected work — a 3D parallax shelf.
 *
 * Reference: the hemisphere carousel on FreeFrontend (glass cards projected
 * along an arc, multi-depth parallax, mouse-guided tilt, inertia drag, keyboard
 * navigation). Re-expressed in house language: paper cards with an ink, matted
 * print well instead of glass — no blur, no glow, no glassmorphism.
 *
 * How it works
 * - Each card is placed by its signed distance `d` from the active index:
 *   translateX(d · gap), translateZ(−|d| · depth), rotateY(d · −18°),
 *   scale(1 − |d| · 0.06), with brightness/opacity falling off. That is the
 *   hemisphere: neighbours swing back along an arc and dim with depth.
 * - Inside each card the print sits on a layer that moves *against* the tilt,
 *   so the image shifts at a different rate than its frame — the parallax.
 * - Pointer position over the shelf maps to a small rotateX/rotateY (clamped),
 *   which eases back to level when the pointer leaves.
 * - Dragging walks the index with inertia: a flick coasts and snaps.
 *
 * Accessibility
 * - Real <ol>/<li> children keep the DOM and heading order intact, so the
 *   existing card specs (article, h3) still hold.
 * - Arrow keys, Home/End, and the visible buttons move the shelf; the region
 *   is a labelled group with a live counter.
 * - Off-active cards get `inert` (not focusable, not clickable) so keyboard and
 *   screen-reader order stays linear — no duplicate tab stops on the same links.
 * - `prefers-reduced-motion`: no tilt, no inertia; cards sit flat in a plain
 *   scroll-snap row.
 *
 * Self-advance (the "arrive and it moves" behaviour)
 * - An IntersectionObserver starts a slow single pass when the shelf is more
 *   than half on screen, and stops it the moment the shelf leaves view.
 * - One pass only: it walks 1 → n and hands control back. Nothing keeps moving
 *   under a reader who has settled.
 * - Any interaction (drag, key, click, arrow) cancels it for good, and a
 *   visible pause control cancels it too (WCAG 2.2.2 — content that starts
 *   moving on its own must offer a way to stop it).
 * - While it is running the counter is `aria-live="off"`: announcing a new
 *   card every few seconds would talk over a screen-reader user.
 */
export type ShelfProps = {
  count: number;
  children: ReactNode;
  /** Extra classes for the card list. */
  className?: string;
};

const clamp = (value: number, min: number, max: number) => Math.min(max, Math.max(min, value));

/** Dwell time per card in the self-advance pass. Longer than the 620ms
 *  transition, so a card is settled and readable before the next move. */
const PASS_MS = 4200;

export function WorkShelf({ count, children, className }: ShelfProps) {
  const frameRef = useRef<HTMLDivElement>(null);
  const listRef = useRef<HTMLOListElement>(null);
  const [index, setIndex] = useState(0);
  const [flat, setFlat] = useState(false);
  const [auto, setAuto] = useState(false);
  const dragRef = useRef<{ x: number; at: number; moved: boolean } | null>(null);
  // Once the reader takes over, the shelf never moves on its own again.
  const takenOver = useRef(false);
  const autoTimer = useRef<number | null>(null);
  const indexRef = useRef(0);
  const frameEl = useRef<HTMLDivElement | null>(null);

  // Reduced motion: lay the shelf out flat and skip every transform below.
  useEffect(() => {
    const query = window.matchMedia("(prefers-reduced-motion: reduce)");
    const apply = () => setFlat(query.matches);
    apply();
    query.addEventListener("change", apply);
    return () => query.removeEventListener("change", apply);
  }, []);

  const applyTransforms = useCallback(
    (active: number, tiltX = 0, tiltY = 0) => {
      const list = listRef.current;
      if (!list || flat) return;
      const cards = Array.from(list.children) as HTMLElement[];
      const width = cards[0]?.offsetWidth ?? 520;
      const gap = Math.round(width * 0.44);

      list.style.setProperty("--shelf-gap", `${gap}px`);
      list.style.transform = `perspective(1500px) rotateX(${tiltX}deg) rotateY(${tiltY}deg)`;
      list.style.transformStyle = "preserve-3d";

      cards.forEach((card, i) => {
        const d = i - active;
        const distance = Math.abs(d);
        card.style.transform =
          `translateX(${d * gap}px) translateZ(${-distance * 150}px) ` +
          `rotateY(${d * -18}deg) scale(${1 - distance * 0.06})`;
        // Depth is carried by opacity alone: a brightness filter on paper just
        // reads as a broken card, whereas a fade reads as distance.
        card.style.opacity = `${clamp(1 - distance * 0.34, 0, 1)}`;
        card.style.zIndex = `${100 - Math.round(distance * 10)}`;
        card.style.pointerEvents = distance === 0 ? "auto" : "none";
        if (distance === 0) card.removeAttribute("inert");
        else card.setAttribute("inert", "");
        card.dataset.active = distance === 0 ? "true" : "false";
      });
    },
    [flat],
  );

  useEffect(() => {
    indexRef.current = index;
    applyTransforms(index);
  }, [applyTransforms, index, count]);

  /** Stop the self-advance for good — used by every interaction path. */
  const stopAuto = useCallback(() => {
    takenOver.current = true;
    if (autoTimer.current !== null) {
      window.clearTimeout(autoTimer.current);
      autoTimer.current = null;
    }
    setAuto(false);
  }, []);

  /**
   * Self-advance: one slow pass when the shelf arrives, then hands control back.
   *
   * PASS_MS is longer than a card's 620ms transition plus reading time, so each
   * card settles before the next one moves, and the pass stops on the last card
   * instead of looping forever. It is cleared on exit from view, on any
   * interaction, and on unmount.
   */
  useEffect(() => {
    const frame = frameEl.current;
    if (!frame || flat || count < 2) return;

    const stopTimer = () => {
      if (autoTimer.current !== null) {
        window.clearInterval(autoTimer.current);
        autoTimer.current = null;
      }
      setAuto(false);
    };

    const step = () => {
      const next = indexRef.current + 1;
      if (next > count - 1) {
        stopTimer();
        return;
      }
      indexRef.current = next;
      setIndex(next);
      if (next === count - 1) stopTimer();
    };

    const observer = new IntersectionObserver(
      ([entry]) => {
        const arrived = entry.isIntersecting && entry.intersectionRatio >= 0.5;
        if (arrived && autoTimer.current === null && !takenOver.current) {
          setAuto(true);
          autoTimer.current = window.setInterval(step, PASS_MS);
        } else if (!entry.isIntersecting && autoTimer.current !== null) {
          // Out of view: pause, but do not spend the "taken over" flag, so
          // scrolling back resumes the pass where it stopped.
          stopTimer();
        }
      },
      { threshold: [0, 0.5] },
    );
    observer.observe(frame);

    return () => {
      observer.disconnect();
      if (autoTimer.current !== null) window.clearInterval(autoTimer.current);
      autoTimer.current = null;
    };
    // Deliberately not re-run on `index`: the pass owns its own cursor via
    // indexRef, so restarting on every step would reset the interval.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [flat, count]);

  /**
   * Flat mode (reduced motion): every card is present, readable and reachable.
   * The projection leaves inline transforms and `inert` behind, so they are
   * cleared explicitly — otherwise three of the four cards stay unreachable.
   */
  useEffect(() => {
    if (!flat) return;
    const list = listRef.current;
    if (list) list.style.transform = "";
    for (const card of Array.from(listRef.current?.children ?? []) as HTMLElement[]) {
      card.style.transform = "";
      card.style.opacity = "";
      card.style.zIndex = "";
      card.style.pointerEvents = "";
      card.removeAttribute("inert");
      card.dataset.active = "true";
    }
  }, [flat, count]);

  /**
   * Clicks on a card that is not the active one advance to it instead of
   * following the link — the neighbour is a preview, not the target. Capture
   * phase so the anchor never navigates on the first click.
   */
  const onListClick = (event: React.MouseEvent) => {
    const list = listRef.current;
    if (!list || flat || dragRef.current?.moved) return;
    const card = (event.target as HTMLElement).closest("li");
    if (!card) return;
    const cards = Array.from(list.children);
    const position = cards.indexOf(card as HTMLElement);
    if (position >= 0 && position !== index) {
      event.preventDefault();
      event.stopPropagation();
      stopAuto();
      setIndex(position);
    } else if (position === index) {
      // Tapping the presented card counts as taking over too.
      stopAuto();
    }
  };

  const tilt = (event: PointerEvent<HTMLDivElement>) => {
    if (flat) return;
    const frame = frameRef.current;
    if (!frame) return;
    const rect = frame.getBoundingClientRect();
    const x = (event.clientX - rect.left) / rect.width - 0.5;
    const y = (event.clientY - rect.top) / rect.height - 0.5;
    applyTransforms(index, clamp(y * -6, -6, 6), clamp(x * 10, -10, 10));
  };

  const level = () => {
    if (flat) return;
    applyTransforms(index, 0, 0);
  };

  const onPointerDown = (event: PointerEvent<HTMLDivElement>) => {
    dragRef.current = { x: event.clientX, at: performance.now(), moved: false };
  };

  const onPointerUp = (event: PointerEvent<HTMLDivElement>) => {
    const drag = dragRef.current;
    dragRef.current = null;
    if (!drag || flat) return;
    const dx = event.clientX - drag.x;
    const elapsed = Math.max(1, performance.now() - drag.at);
    const speed = Math.abs(dx) / elapsed; // px per ms
    if (Math.abs(dx) < 30) return;
    drag.moved = true;
    stopAuto();
    // Inertia: a fast flick can skip more than one card.
    const carry = speed > 0.9 ? 2 : 1;
    const step = dx < 0 ? carry : -carry;
    setIndex((prev) => clamp(prev + step, 0, count - 1));
  };

  const onKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    const map: Record<string, number> = {
      ArrowRight: index + 1,
      ArrowLeft: index - 1,
      Home: 0,
      End: count - 1,
    };
    if (!(event.key in map)) return;
    event.preventDefault();
    stopAuto();
    setIndex(clamp(map[event.key], 0, count - 1));
  };

  const go = (next: number) => {
    stopAuto();
    setIndex(clamp(next, 0, count - 1));
  };

  return (
    <div className="work-shelf" data-flat={flat ? "true" : "false"} data-auto={auto ? "true" : "false"}>
      <div className="work-shelf-controls">
        <span
          className="work-shelf-counter"
          role="status"
          aria-live={auto ? "off" : "polite"}
          aria-label="Slide counter"
        >
          {String(index + 1).padStart(2, "0")} / {String(count).padStart(2, "0")}
        </span>
        {auto ? (
          <button type="button" className="work-shelf-pause" onClick={stopAuto} aria-label="Pause the case study reel">
            <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
              <path d="M9 6v12M15 6v12" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
            </svg>
          </button>
        ) : null}
        <button
          type="button"
          aria-label="Previous case study"
          disabled={index === 0}
          onClick={() => go(index - 1)}
          className="work-shelf-arrow"
        >
          <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
            <path d="M19 12H5m0 0 5.2-5.2M5 12l5.2 5.2" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </button>
        <button
          type="button"
          aria-label="Next case study"
          disabled={index === count - 1}
          onClick={() => go(index + 1)}
          className="work-shelf-arrow"
        >
          <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
            <path d="M5 12h14m0 0-5.2-5.2M19 12l-5.2 5.2" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </button>
      </div>

      <div
        ref={(node) => {
          frameRef.current = node;
          frameEl.current = node;
        }}
        className="work-shelf-frame"
        role="group"
        aria-label="Case studies — drag, use the arrow keys, or the buttons to move"
        tabIndex={0}
        onKeyDown={onKeyDown}
        onPointerMove={tilt}
        onPointerLeave={level}
        onPointerDown={onPointerDown}
        onPointerUp={onPointerUp}
        onPointerCancel={onPointerUp}
      >
        <ol
          ref={listRef}
          className={cn("work-shelf-track", className)}
          onClickCapture={onListClick}
        >
          {children}
        </ol>
      </div>

      <div className="work-shelf-rail" aria-hidden="true">
        {Array.from({ length: count }, (_, i) => (
          <span key={i} className="work-shelf-tick" data-on={i <= index ? "true" : "false"} />
        ))}
      </div>
    </div>
  );
}
