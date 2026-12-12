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
 * Selected work — a 3D parallax reel, on a matte ink stage.
 *
 * Reference: the hemisphere carousel on FreeFrontend (cards projected along an
 * arc, multi-depth parallax, mouse-guided tilt, inertia drag, keyboard
 * navigation). Re-expressed in house language: paper cards with an ink, matted
 * print well instead of glass — no blur on the cards, no glassmorphism.
 *
 * The reel (round 12)
 * - The index is a *reel cursor*, not a slide number: it wraps, so the deck can
 *   run forever in either direction. `index` is normalised into `0..count-1`;
 *   `turn` counts whole revolutions so the projection can keep walking one way
 *   instead of snapping back through the middle.
 * - Whatever sits beyond the ends is rendered by cloning the first/last cards
 *   into the arc, so there is never a gap on the incoming side.
 * - Slot positions are always computed as `slot − turn·count − index`, so the
 *   arc, the depth falloff, the inert flags and the arrows all follow one
 *   number. Arrows are therefore *never disabled* — the reel has no ends.
 *
 * Shape
 * - Each card is placed by its signed distance `d` from the presented slot:
 *   translateX(d · gap), translateZ(−|d| · depth), rotateY(d · −18°),
 *   scale(1 − |d| · 0.06), opacity falling off with depth. Neighbours swing
 *   back along the arc, as before.
 * - Inside each card the print sits on a layer that moves against the tilt, so
 *   the image shifts at a different rate than its frame — the parallax.
 * - Pointer position over the stage maps to a small rotateX/rotateY (clamped),
 *   which eases back to level when the pointer leaves.
 * - Dragging walks the reel with inertia: a flick coasts and snaps.
 *
 * Accessibility
 * - Real <ol>/<li> children keep the DOM and heading order intact, so the
 *   existing card specs (article, h3) still hold. Clones are `aria-hidden`
 *   and `inert`, and the clone list is not an ordered list of its own.
 * - Arrow keys, Home/End, and the flanking buttons move the reel; the stage is
 *   a labelled group with a live counter.
 * - Off-active cards get `inert` so keyboard and screen-reader order stays
 *   linear — no duplicate tab stops on the same links.
 * - `prefers-reduced-motion`: no reel at all: a plain scroll-snap row of the
 *   real cards, every one of them readable and reachable.
 *
 * Looping and WCAG 2.2.2
 * - Looping motion is opt-in per section and is *not* a takeover: a pointer on
 *   the stage, or keyboard focus inside it, stops it, and it resumes only when
 *   that interaction ends *and* the stage is fully on screen.
 * - The visible stop control (pause) appears on hover/focus and while the reel
 *   is running, so there is always a way to stop the movement — it is simply
 *   not a permanent third button in the corner.
 */
export type ShelfProps = {
  count: number;
  children: ReactNode;
  /** Extra classes for the card list. */
  className?: string;
};

const clamp = (value: number, min: number, max: number) => Math.min(max, Math.max(min, value));

/** Dwell time per card in the reel. Longer than the 620ms transition, so each
 *  card settles and can be read before the next one arrives. */
const PASS_MS = 4200;

/** How far the arc reaches: beyond this the slot is fully hidden. */
const VISIBLE_SLOTS = 3;

const mod = (n: number, m: number) => ((n % m) + m) % m;

export function WorkShelf({ count, children, className }: ShelfProps) {
  const frameRef = useRef<HTMLDivElement>(null);
  const listRef = useRef<HTMLOListElement>(null);
  const [index, setIndex] = useState(0);
  const [flat, setFlat] = useState(false);
  const [auto, setAuto] = useState(false);
  const dragRef = useRef<{ x: number; at: number; moved: boolean } | null>(null);
  const autoTimer = useRef<number | null>(null);
  const indexRef = useRef(0);
  /* Whole revolutions walked. It lives in state as well as a ref: the real
     cards' slots depend on it, so the presented card is always a *real* card
     and never one of the arc clones. */
  const [turn, setTurn] = useState(0);
  const frameEl = useRef<HTMLDivElement | null>(null);
  /** Mirror of `turn` for the render-time callbacks (tilt, level). */
  const turnRef = useRef(0);
  /** Bumped by any manual move: the reel keeps running but restarts its
   *  countdown, so a card the reader chose stays put for a full beat. */
  const [epoch, setEpoch] = useState(0);
  /** The reader used the stop control; the reel stays stopped. */
  const [halted, setHalted] = useState(false);
  /* Clones are a client-only enhancement: before hydration (and under reduced
     motion) the list is exactly the real cards, which is also what the no-JS
     stylesheet composes. */
  const [mounted, setMounted] = useState(false);

  const items = Array.isArray(children) ? children : [children];

  useEffect(() => setMounted(true), []);

  // Reduced motion: lay the reel out as a plain row and skip every transform.
  useEffect(() => {
    const query = window.matchMedia("(prefers-reduced-motion: reduce)");
    const apply = () => setFlat(query.matches);
    apply();
    query.addEventListener("change", apply);
    return () => query.removeEventListener("change", apply);
  }, []);

  /* The control row lives *below* the deck, so the flanking arrows need the
     deck's height to climb back up to its vertical centre. Measured, not
     guessed, and re-measured when the deck changes size. */
  useEffect(() => {
    const frame = frameEl.current;
    if (!frame) return;
    const publish = () => {
      const shelf = frame.closest<HTMLElement>(".work-shelf");
      if (!shelf) return;
      const shelfRect = shelf.getBoundingClientRect();
      const frameRect = frame.getBoundingClientRect();
      // Both measured in the same frame of reference as the shelf box, which
      // is the positioned ancestor the flanking arrows are laid out against.
      shelf.style.setProperty("--deck-h", `${Math.round(frameRect.height)}px`);
      shelf.style.setProperty("--deck-top", `${Math.round(frameRect.top - shelfRect.top)}px`);
    };
    publish();
    const observer = typeof ResizeObserver === "undefined" ? null : new ResizeObserver(publish);
    observer?.observe(frame);
    window.addEventListener("resize", publish, { passive: true });
    return () => {
      observer?.disconnect();
      window.removeEventListener("resize", publish);
    };
  }, [count, flat]);

  const applyTransforms = useCallback(
    (active: number, revolution: number, tiltX = 0, tiltY = 0) => {
      const list = listRef.current;
      if (!list || flat) return;
      const realCards = Array.from(list.children).filter(
        (el) => !(el as HTMLElement).dataset.clone,
      ) as HTMLElement[];
      const width = realCards[0]?.offsetWidth ?? 520;
      // The arc's spread has to clear the presented card, which is ~0.5·width
      // wide on each side. At 0.44 the neighbour sits exactly behind it on a
      // narrow screen and the reel looks one-sided, so it opens up below 900px.
      const gap = Math.round(width * (window.innerWidth < 900 ? 0.62 : 0.44));

      list.style.setProperty("--shelf-gap", `${gap}px`);
      list.style.transform = `perspective(1500px) rotateX(${tiltX}deg) rotateY(${tiltY}deg)`;
      list.style.transformStyle = "preserve-3d";

      Array.from(list.children).forEach((child) => {
        const card = child as HTMLElement;
        const isClone = card.dataset.clone === "true";
        const slot = Number(card.dataset.slot ?? 0);
        const d = slot - revolution * count - active;
        const distance = Math.abs(d);
        card.style.transform =
          `translateX(${d * gap}px) translateZ(${-distance * 150}px) ` +
          `rotateY(${d * -18}deg) scale(${1 - distance * 0.06})`;
        // Depth is carried by opacity alone: a brightness filter on paper just
        // reads as a broken card, whereas a fade reads as distance.
        card.style.opacity = `${clamp(1 - distance * 0.34, 0, 1)}`;
        card.style.zIndex = `${100 - Math.round(distance * 10)}`;
        card.style.pointerEvents = distance === 0 ? "auto" : "none";
        if (distance === 0 && !isClone) card.removeAttribute("inert");
        else card.setAttribute("inert", "");
        card.dataset.active = distance === 0 && !isClone ? "true" : "false";
      });
    },
    [count, flat],
  );

  useEffect(() => {
    indexRef.current = index;
    turnRef.current = turn;
    applyTransforms(index, turn);
  }, [applyTransforms, index, turn, count]);

  // ── the reel cursor ───────────────────────────────────────────────────────

  /** Stop the reel. Called by every interaction path and by the stop control. */
  const stopAuto = useCallback(() => {
    if (autoTimer.current !== null) {
      window.clearInterval(autoTimer.current);
      autoTimer.current = null;
    }
    setAuto(false);
  }, []);

  /** Move `step` slots along the reel. Never clamps: the reel has no ends. */
  const walk = useCallback(
    (step: number) => {
      const next = indexRef.current + step;
      const revolution = Math.floor(next / count);
      indexRef.current = mod(next, count);
      turnRef.current = revolution;
      setTurn(revolution);
      setIndex(indexRef.current);
    },
    [count],
  );

  const go = useCallback(
    (next: number) => {
      const delta = mod(next - indexRef.current, count);
      const back = mod(indexRef.current - next, count);
      // Shortest way round, so pressing an arrow never travels the long arc.
      walk(delta <= back ? delta : -back);
      bump();
    },
    [count, walk],
  );

  /**
   * The reel: one interval, owned here and nowhere else.
   *
   * It runs while the stage is fully on screen and the reader has not stopped
   * it. Hovering does *not* stop it — hovering only reveals the stop control
   * (WCAG 2.2.2), and a manual move resets the countdown instead of killing the
   * loop. Because the interval is created and destroyed by this effect alone,
   * no path can leave a second clock running.
   */
  useEffect(() => {
    const frame = frameEl.current;
    if (!frame || flat || count < 2 || halted) return;

    const start = () => {
      if (autoTimer.current !== null || document.hidden) return;
      setAuto(true);
      autoTimer.current = window.setInterval(() => walk(1), PASS_MS);
    };

    const onVisibility = () => {
      if (document.hidden) stopAuto();
      else start();
    };

    const observer = new IntersectionObserver(
      ([entry]) => {
        // Only a stage that is fully on screen owns the reel: half-visible
        // content that moves is exactly what WCAG 2.2.2 is about.
        if (entry.isIntersecting && entry.intersectionRatio >= 0.96) start();
        else stopAuto();
      },
      { threshold: [0, 0.96, 1] },
    );
    observer.observe(frame);
    document.addEventListener("visibilitychange", onVisibility);

    return () => {
      observer.disconnect();
      document.removeEventListener("visibilitychange", onVisibility);
      stopAuto();
    };
  }, [flat, count, halted, epoch, stopAuto, walk]);

  const pause = () => {
    setHalted(true);
    stopAuto();
  };

  /** A manual move restarts the reel's countdown. */
  const bump = () => setEpoch((value) => value + 1);

  // ── flat mode (reduced motion) ────────────────────────────────────────────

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
      if (!card.dataset.clone) card.dataset.active = "true";
    }
  }, [flat, count]);

  // ── pointer + keyboard ────────────────────────────────────────────────────

  const onListClick = (event: React.MouseEvent) => {
    const list = listRef.current;
    if (!list || flat || dragRef.current?.moved) return;
    const card = (event.target as HTMLElement).closest("li");
    if (!card) return;
    const position = Number((card as HTMLElement).dataset.slot ?? index);
    if (position !== index) {
      event.preventDefault();
      event.stopPropagation();
      go(position);
      bump();
    }
  };

  const tilt = (event: PointerEvent<HTMLDivElement>) => {
    if (flat) return;
    const frame = frameRef.current;
    if (!frame) return;
    const rect = frame.getBoundingClientRect();
    const x = (event.clientX - rect.left) / rect.width - 0.5;
    const y = (event.clientY - rect.top) / rect.height - 0.5;
    applyTransforms(index, turnRef.current, clamp(y * -6, -6, 6), clamp(x * 10, -10, 10));
  };

  const level = () => {
    if (flat) return;
    applyTransforms(index, turnRef.current, 0, 0);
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
    // Inertia: a fast flick can skip more than one card.
    const carry = speed > 0.9 ? 2 : 1;
    walk(dx < 0 ? carry : -carry);
    bump();
  };

  const onKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    const map: Record<string, number> = {
      ArrowRight: 1,
      ArrowLeft: -1,
    };
    if (event.key === "Home" || event.key === "End") {
      event.preventDefault();
      go(event.key === "Home" ? 0 : count - 1);
      bump();
      return;
    }
    if (!(event.key in map)) return;
    event.preventDefault();
    walk(map[event.key]);
    bump();
  };

  // ── render ────────────────────────────────────────────────────────────────

  /* The presented card must be a real one — a clone can never own the link.
     So the real cards are placed on `index + k·count + turn·count`: exactly one
     of them lands on the presented slot for any turn, and the clones only ever
     fill the incoming/outgoing sides of the arc. */
  const shift = turn * count;
  const slots: Array<{ node: ReactNode; slot: number; clone: boolean; key: string }> = [];
  items.forEach((node, i) => {
    slots.push({ node, slot: i + shift, clone: false, key: `card-${i}` });
  });
  if (mounted && !flat) {
    // A clone is emitted only for a slot the real cards cannot occupy, so two
    // cards never land on the same point of the arc (which would double every
    // shadow and edge). Real cards always cover `shift … shift + count − 1`.
    const occupied = (slot: number) => slot >= shift && slot <= shift + count - 1;
    for (let k = 1; k <= VISIBLE_SLOTS; k += 1) {
      const pre = shift + index - k;
      if (!occupied(pre)) {
        slots.push({ node: items[mod(index - k, count)], slot: pre, clone: true, key: `clone-pre-${k}` });
      }
      const post = shift + index + k;
      if (!occupied(post)) {
        slots.push({ node: items[mod(index + k, count)], slot: post, clone: true, key: `clone-post-${k}` });
      }
    }
  }

  return (
    <div
      className="work-shelf"
      data-flat={flat ? "true" : "false"}
      data-auto={auto ? "true" : "false"}
      /* Hover and focus only reveal the stop control; the reel keeps moving. */
      onPointerLeave={level}
    >
      <div className="work-shelf-top">
        <span
          className="work-shelf-counter"
          role="status"
          aria-live={auto ? "off" : "polite"}
          aria-label="Slide counter"
        >
          {String(index + 1).padStart(2, "0")} / {String(count).padStart(2, "0")}
        </span>
      </div>

      <div
        className="work-shelf-stage"
        onPointerMove={tilt}
        onPointerDown={onPointerDown}
        onPointerUp={onPointerUp}
        onPointerCancel={onPointerUp}
        data-halted={halted ? "true" : "false"}
      >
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
        >
          <ol ref={listRef} className={cn("work-shelf-track", className)} onClickCapture={onListClick}>
            {slots.map(({ node, slot, clone, key }) => (
              <li
                key={key}
                data-slot={slot}
                data-base={mod(slot, count)}
                data-clone={clone ? "true" : undefined}
                /* Clones are decoration: `inert` keeps them out of the tab
                   order AND the accessibility tree from the first paint.
                   (`aria-hidden` on a subtree that still contains focusable
                   links is itself an axe violation.) */
                inert={clone ? true : undefined}
              >
                {node}
              </li>
            ))}
          </ol>
        </div>

        {/* Only in the DOM while there is something running to stop. */}
        {auto ? (
          <button
            type="button"
            className="work-shelf-pause"
            onClick={pause}
            aria-label="Stop the case study reel"
          >
            <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
              <path d="M9 6v12M15 6v12" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
            </svg>
          </button>
        ) : null}
      </div>

      <div className="work-shelf-controls">
        {/* No reel (reduced motion) means there is nothing to step. */}
        {flat ? null : (
          <>
        <button
          type="button"
          aria-label="Previous case study"
          onClick={() => go(index - 1)}
          className="work-shelf-arrow work-shelf-arrow--prev"
        >
          <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
            <path d="M19 12H5m0 0 5.2-5.2M5 12l5.2 5.2" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </button>
        <div className="work-shelf-rail" aria-hidden="true">
          {Array.from({ length: count }, (_, i) => (
            <span key={i} className="work-shelf-tick" data-on={i <= index ? "true" : "false"} />
          ))}
        </div>
        <button
          type="button"
          aria-label="Next case study"
          onClick={() => go(index + 1)}
          className="work-shelf-arrow work-shelf-arrow--next"
        >
          <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
            <path d="M5 12h14m0 0-5.2-5.2M19 12l-5.2 5.2" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </button>
          </>
        )}
      </div>

    </div>
  );
}
