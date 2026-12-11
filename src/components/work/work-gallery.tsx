"use client";

import { useEffect } from "react";
import type { WorkSummary } from "@/lib/work";
import { useWorkPointer } from "./use-work-pointer";
import "./work-gallery.css";

/**
 * The `/work` project grid.
 *
 * Server-rendered, complete, and fully readable with JavaScript off: every
 * card, title, fact and link is in the HTML. The client component exists only
 * to attach the pointer listeners that drive the foil and the click ripple —
 * everything else (the stacked prints, the neon, the pill glow) is CSS.
 *
 * Each card is exactly one link to its case study. The tag pills and the
 * caption are inside that hit area but carry no interactive role of their own,
 * so a screen reader hears one project, not six tags in a row.
 */
export function WorkGallery({ items }: { items: WorkSummary[] }) {
  const attach = useWorkPointer<HTMLDivElement>();

  useEffect(() => {
    const cleanup = attach(document.getElementById("work-projects") as HTMLDivElement | null);
    return cleanup;
  }, [attach]);

  return (
    <section aria-labelledby="work-grid-title" className="work-grid-section">
      <div className="mx-auto w-full max-w-[1160px] px-6">
        <div className="work-head">
          <h2 id="work-grid-title">Selected work</h2>
          <span className="work-head-count">
            {`${String(items.length).padStart(2, "0")} projects`}
            <span className="work-head-hint"> · hover a card</span>
          </span>
        </div>

        <div className="work-projects" id="work-projects">
          {items.map((item, index) => (
            <WorkCard key={item.slug} item={item} index={index} total={items.length} />
          ))}
        </div>
      </div>
    </section>
  );
}

function WorkCard({ item, index, total }: { item: WorkSummary; index: number; total: number }) {
  const num = String(index + 1).padStart(2, "0");

  return (
    <article className="work-card" data-work-card>
      <div className="work-media" data-work-media>
        <div className="work-media-inner" data-work-hover>
          <div className="work-stack">
            <div
              className="work-shot work-shot-back"
              style={{ backgroundImage: `url(${item.detailShots[0]})` }}
              aria-hidden="true"
            />
            <div
              className="work-shot work-shot-mid"
              style={{ backgroundImage: `url(${item.detailShots[1]})` }}
              aria-hidden="true"
            />
            <div className="work-shot work-shot-front">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={item.image}
                alt={`${item.title} — product screenshot`}
                width={1200}
                height={750}
                loading={index === 0 ? "eager" : "lazy"}
                decoding="async"
              />
            </div>
          </div>
          <div className="work-foil" data-work-foil aria-hidden="true" />
          <div className="work-scan" aria-hidden="true" />
          <span className="work-neon work-neon-top" aria-hidden="true" />
          <span className="work-neon work-neon-bottom" aria-hidden="true" />
          <span className="work-ripple" data-work-ripple aria-hidden="true" />
        </div>
        <div className="work-cap">
          <span className="work-cap-label">{item.label}</span>
          <span className="work-cap-num">
            {num} / {String(total).padStart(2, "0")}
          </span>
        </div>
      </div>

      <div className="work-body">
        <h3 className="work-title">{item.title}</h3>
        <p className="work-facts">{item.facts}</p>
        {item.tags.length > 0 ? (
          <ul className="work-tags">
            {item.tags.map((tag) => (
              <li key={tag} className="work-tag">
                {tag}
              </li>
            ))}
          </ul>
        ) : null}
        <a className="work-cta work-card-link" href={item.href}>
          View case study
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8} aria-hidden="true">
            <path d="M5 12h13m0 0-5.2-5.2M18 12l-5.2 5.2" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </a>
      </div>
    </article>
  );
}
