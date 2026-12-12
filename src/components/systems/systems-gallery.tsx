"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { ArrowUpRight } from "lucide-react";
import type { System } from "@/lib/systems-data";
import { SystemArt } from "./system-art";
import "./systems-gallery.css";

/**
 * The four systems as one expanding row.
 *
 * Inspiration only: an accordion gallery whose columns widen on hover and whose
 * corners are cut by a notch. What we took is the IDEA — a resting row that
 * opens the card you point at — and rebuilt it in this site's language: ink
 * panels on paper, one green, mono labels, no gradients.
 *
 * This is an ACCORDION, not a tab widget, and it is marked up as one
 * (`aria-expanded` + `aria-controls` on each button, a labelled `region` per
 * panel). That is both the honest description and the reason a screen reader
 * gets four complete systems instead of one panel of four: nothing is removed
 * from the page when a card is closed, it is only `inert` — so a collapsed
 * card's link is out of the tab order without any aria-hidden focus trap.
 *
 * - Pointer: pointing at a card previews it open. Moving off the row settles
 *   back to the selected card, so nothing is ever left half-open.
 * - Keyboard: plain Tab reaches each button and each open panel's link; Space
 *   or Enter opens a card. Closed panels are inert, so the list stays short.
 * - Touch: no hover, so a tap is what opens a card.
 * - With JavaScript off: every card renders open, stacked. The responder only
 *   arms after mount.
 */
export function SystemsGallery({ systems }: { systems: System[] }) {
  const [active, setActive] = useState(0);
  const [armed, setArmed] = useState(false);
  const [preview, setPreview] = useState<number | null>(null);
  const canHover = useRef(false);

  useEffect(() => {
    canHover.current = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
    setArmed(true);
  }, []);

  const shown = preview ?? active;

  return (
    <div
      className="sg"
      data-armed={armed ? "true" : "false"}
      data-open={shown}
      style={{ ["--sg-open" as string]: 3.2 }}
      onMouseLeave={() => setPreview(null)}
    >
      <div className="sg-row">
        {systems.map((system, index) => {
          const open = index === shown;
          const panelId = `sg-panel-${system.slug}`;
          const tabId = `sg-tab-${system.slug}`;
          return (
            <div
              key={system.slug}
              className="sg-item"
              data-open={open ? "true" : "false"}
              /* Pointing ANYWHERE on the card opens it — the spine and the sheet
                 included, not just the header band. Pointer only, so a touch
                 device still needs the deliberate tap on the tab. */
              onMouseEnter={() => {
                if (canHover.current) setPreview(index);
              }}
            >
              <button
                type="button"
                id={tabId}
                aria-expanded={open}
                aria-controls={panelId}
                className="sg-tab"
                data-open={open ? "true" : "false"}
                onClick={() => {
                  setActive(index);
                  setPreview(null);
                }}
                onFocus={() => setPreview(null)}
              >
                <span className="sg-tab-n">{system.n}</span>
                <span className="sg-tab-name">{system.name}</span>
                <span className="sg-tab-arrow" aria-hidden="true">
                  <ArrowUpRight size={16} strokeWidth={1.75} />
                </span>
              </button>

              {/* The spine: only visible while the card is closed. It gives a
                  narrow column a body — the number set large, the engagement
                  line at the foot — so the resting row reads as four cards
                  rather than four bars over empty paper. */}
              <div className="sg-spine" aria-hidden="true">
                <span className="sg-spine-fact">{system.fact}</span>
                <span className="sg-spine-n">{system.n}</span>
                <span className="sg-spine-engagement">{system.engagement}</span>
              </div>

              <div
                id={panelId}
                role="region"
                aria-labelledby={tabId}
                className="sg-panel"
                data-open={open ? "true" : "false"}
                /* Inert, not aria-hidden: a collapsed panel keeps its height
                   transition while its link leaves the tab order and the
                   accessibility tree. React 19 passes this through directly. */
                inert={open ? false : true}
              >
                <div className="sg-panel-inner">
                  <div className="sg-panel-copy">
                    <p className="sg-panel-fact">{system.fact}</p>
                    <h3 className="sg-panel-title">
                      {system.tagline[0]}
                      <br />
                      {system.tagline[1]}
                    </h3>
                    <p className="sg-panel-summary">{system.summary}</p>

                    <ul className="sg-chips">
                      {system.stack.slice(0, 3).map((chip) => (
                        <li key={chip}>{chip}</li>
                      ))}
                    </ul>

                    <div className="sg-panel-foot">
                      <Link href={`/systems/${system.slug}`} className="sg-link">
                        See the {system.name} system
                        <ArrowUpRight size={15} strokeWidth={2} aria-hidden="true" />
                      </Link>
                      <span className="sg-engagement">{system.engagement}</span>
                    </div>
                  </div>

                  <div className="sg-panel-art" aria-hidden="true">
                    <SystemArt kind={system.visual} />
                  </div>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* The four-segment sequence bar: the reference's slide counter, rebuilt
          as one green segment per system so the row reads as a sequence. */}
      <div className="sg-bar" aria-hidden="true">
        {systems.map((system, index) => (
          <span
            key={system.slug}
            data-on={index === active ? "true" : "false"}
            data-shown={index === shown ? "true" : "false"}
            style={{ ["--sg-seg" as string]: system.bar }}
          />
        ))}
      </div>
    </div>
  );
}
