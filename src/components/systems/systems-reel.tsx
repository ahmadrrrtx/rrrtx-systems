"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import type { System } from "@/lib/systems-data";
import { SystemArt } from "./system-art";
import "./systems-reel.css";

const PASS_MS = 4200;

/**
 * A small auto-advancing reel of the four systems, for the space beside the
 * page headline.
 *
 * Deliberately NOT an image carousel of stock or generated pictures: the only
 * honest imagery we have for these systems is the ink diagrams we already draw
 * for the cards, so the reel shows those, at poster scale, with the system's own
 * tagline and mono facts. It is the same object as the gallery below, one size
 * larger — which is why it reads as part of the page rather than as an ad.
 *
 * Behaviour:
 * - advances on a 4.2s clock;
 * - holds while the pointer is over it, and while it has keyboard focus, so it
 *   never slides out from under a hand or a screen reader;
 * - stops entirely under prefers-reduced-motion (the first system stays, and
 *   the three dots become honest links to the detail pages);
 * - the counter is text, so "01 / 04" is readable rather than decorative.
 */
export function SystemsReel({ systems }: { systems: System[] }) {
  const [index, setIndex] = useState(0);
  const [held, setHeld] = useState(false);
  const [reduced, setReduced] = useState(false);
  const timer = useRef<number | null>(null);

  useEffect(() => {
    setReduced(window.matchMedia("(prefers-reduced-motion: reduce)").matches);
  }, []);

  useEffect(() => {
    if (reduced || held) return;
    const id = window.setInterval(() => {
      setIndex((current) => (current + 1) % systems.length);
    }, PASS_MS);
    timer.current = id;
    return () => window.clearInterval(id);
  }, [reduced, held, systems.length]);

  const current = systems[index];

  return (
    <div
      className="sreel"
      data-held={held ? "true" : "false"}
      data-reduced={reduced ? "true" : "false"}
      style={{ ["--sreel-index" as string]: index }}
      onMouseEnter={() => setHeld(true)}
      onMouseLeave={() => setHeld(false)}
      onFocusCapture={() => setHeld(true)}
      onBlurCapture={() => setHeld(false)}
    >
      <div className="sreel-head">
        <span className="sreel-kicker">In the studio</span>
        <span className="sreel-count">
          {String(index + 1).padStart(2, "0")} <span>/ {String(systems.length).padStart(2, "0")}</span>
        </span>
      </div>

      <div className="sreel-stage">
        {systems.map((system, i) => (
          <div
            key={system.slug}
            className="sreel-slide"
            data-on={i === index ? "true" : "false"}
            /* Not aria-hidden: every slide is a real link, and the stack is
               walked by keyboard like any list of links. */
          >
            <div className="sreel-art">
              <SystemArt kind={system.visual} />
            </div>
            <div className="sreel-meta">
              <span className="sreel-n">{system.n}</span>
              <Link href={`/systems/${system.slug}`} className="sreel-name" tabIndex={i === index ? undefined : -1}>
                {system.name}
              </Link>
              <span className="sreel-fact">{system.fact}</span>
            </div>
          </div>
        ))}
      </div>

      <div className="sreel-foot">
        <div className="sreel-dots" role="tablist" aria-label="Systems preview">
          {systems.map((system, i) => (
            <button
              key={system.slug}
              type="button"
              role="tab"
              aria-selected={i === index}
              aria-label={`Show ${system.name}`}
              className="sreel-dot"
              data-on={i === index ? "true" : "false"}
              onClick={() => setIndex(i)}
            />
          ))}
        </div>
        <Link href={`/systems/${current.slug}`} className="sreel-open">
          Open <span aria-hidden="true">↗</span>
        </Link>
      </div>
    </div>
  );
}
