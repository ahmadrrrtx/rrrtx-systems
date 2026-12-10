import { Kicker } from "@/components/site/kicker";
import type { WorkSummary } from "@/lib/work";
import "./work-gallery.css";

/**
 * The closing index on `/work` — the dense, scannable list of the same four
 * case studies, each row carrying its live evidence link where the project
 * has one.
 *
 * Server component, no JavaScript: it is a list of links, so it should be a
 * list of links. The stretched case-study hit area is a plain anchor, and the
 * live link sits above it in the stacking order (z-index 2 vs 1) so the two
 * targets stay separate for pointer and keyboard alike.
 */
export function WorkIndex({ items }: { items: WorkSummary[] }) {
  return (
    <section aria-labelledby="work-index-title" className="work-index">
      <div className="mx-auto w-full max-w-[1160px] px-6">
        <div className="work-head">
          <h2 id="work-index-title">Index</h2>
          <span className="work-head-count">
            {`${String(items.length).padStart(2, "0")} projects · scan, don’t scroll`}
          </span>
        </div>

        <div className="work-rows">
          {items.map((item, index) => (
            <div key={item.slug} className="work-row">
              <span className="work-row-label">{item.label}</span>
              <span className="work-row-num">{String(index + 1).padStart(2, "0")}</span>
              <span className="work-row-main">
                <h3 className="work-row-title">{item.title}</h3>
                <p className="work-row-facts">{item.facts}</p>
              </span>
              <span className="work-row-thumb" aria-hidden="true">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={item.image} alt="" width={184} height={120} loading="lazy" decoding="async" />
              </span>
              {item.primaryLink ? (
                <a
                  className="work-row-live"
                  href={item.primaryLink.href}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  {item.primaryLink.label}
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8} aria-hidden="true">
                    <path d="M8 16 16 8m0 0H9.5M16 8v6.5" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                  <span className="sr-only"> (opens in a new tab)</span>
                </a>
              ) : (
                <span className="work-row-live" aria-hidden="true" />
              )}
              <span className="work-row-arrow" aria-hidden="true">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.6}>
                  <path d="M5 12h13m0 0-5.2-5.2M18 12l-5.2 5.2" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              </span>
              <a className="work-row-hit" href={item.href}>
                <span>Read the {item.title} case study</span>
              </a>
            </div>
          ))}
        </div>

        <Kicker className="mt-10">Every project links to its full case study</Kicker>
      </div>
    </section>
  );
}
