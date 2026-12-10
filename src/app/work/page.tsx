import { SiteFooter } from "@/components/site/site-footer";
import { SiteHeaderDock } from "@/components/site/site-header-dock";
import { Container } from "@/components/site/container";
import { Reveal } from "@/components/site/reveal";
import { WorkGallery } from "@/components/work/work-gallery";
import { WorkIndex } from "@/components/work/work-index";
import { getWorkIndex } from "@/lib/work";
import { createMetadata } from "@/lib/seo";

export const metadata = createMetadata({
  title: "Portfolio & Case Studies",
  description:
    "Selected ecommerce platforms, automation systems, and AI tooling built for growth, clarity, and long-term performance.",
  path: "/work",
});

/**
 * `/work` — one scannable grid of every case study, then a closing index.
 *
 * This replaced the pinned horizontal gallery plus a redundant text index: the
 * gallery only showed two and a half of four cards without dragging, and said
 * nothing about a project until you read its mono paragraph. The grid shows
 * all four with their outcome facts, the real stack tags, and a stacked
 * preview that fans out on hover. The index below it stays for scanning and
 * carries each project's live evidence link.
 *
 * All copy comes from `project-data.ts` — titles, metrics, tags and images are
 * typed catalog content, so nothing here can drift from the case studies.
 */
export default function WorkPage() {
  const items = getWorkIndex();
  const count = String(items.length).padStart(2, "0");

  return (
    <>
      <SiteHeaderDock />
      <main id="main">
        <section className="border-b border-line pt-32 pb-16 md:pb-20">
          <Container>
            <Reveal>
              <h1 className="max-w-[16ch] text-display font-extrabold tracking-[-0.04em]">
                Portfolio &amp; Case Studies
              </h1>
              <p className="mt-5 max-w-[60ch] text-lead text-ink-2">
                Selected ecommerce platforms, automation systems, and AI tooling
                built for growth, clarity, and long-term performance.
              </p>
              <div className="mt-8 flex flex-wrap gap-x-7 gap-y-3 font-mono text-label uppercase tracking-[0.1em] text-ink-2">
                <span>
                  <b className="font-semibold text-ink">{count}</b> case studies
                </span>
                <span>
                  <b className="font-semibold text-ink">Client</b>, concept &amp; open source
                </span>
                <span>
                  <b className="font-semibold text-ink">2024 — 2026</b>
                </span>
              </div>
            </Reveal>
          </Container>
        </section>

        <WorkGallery items={items} />
        <WorkIndex items={items} />
      </main>
      <SiteFooter />
    </>
  );
}
