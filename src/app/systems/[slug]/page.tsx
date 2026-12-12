import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowRight, ArrowUpRight } from "lucide-react";
import { Button } from "@/components/site/button";
import { Container } from "@/components/site/container";
import { Kicker } from "@/components/site/kicker";
import { Reveal } from "@/components/site/reveal";
import { SiteFooter } from "@/components/site/site-footer";
import { SiteHeaderDock } from "@/components/site/site-header-dock";
import { JsonLd } from "@/components/JsonLd";
import { SystemArt } from "@/components/systems/system-art";
import { SYSTEMS, getSystem, getSystemNeighbours, getSystemSlugs } from "@/lib/systems-data";
import { createMetadata, absoluteUrl } from "@/lib/seo";
import { SITE_URL } from "@/lib/site-config";

type SystemParams = { params: Promise<{ slug: string }> };

export const dynamicParams = false;

export function generateStaticParams() {
  return getSystemSlugs().map((slug) => ({ slug }));
}

export async function generateMetadata({ params }: SystemParams): Promise<Metadata> {
  const { slug } = await params;
  const system = getSystem(slug);
  if (!system) return {};
  return createMetadata({
    title: `${system.name} — Systems`,
    description: system.summary.slice(0, 160),
    path: `/systems/${slug}`,
  });
}

/**
 * /systems/[slug] — one page per system, built from the same typed source as
 * the gallery, so a fact can never drift between the card and the page.
 *
 * Static, like the case studies: generateStaticParams + dynamicParams=false, so
 * an unknown slug 404s rather than rendering an empty page.
 */
export default async function SystemDetailPage({ params }: SystemParams) {
  const { slug } = await params;
  const system = getSystem(slug);
  if (!system) notFound();

  const { previous, next } = getSystemNeighbours(slug);
  const external = system.cta.href.startsWith("http");

  return (
    <>
      <JsonLd
        id="system-jsonld"
        data={{
          "@context": "https://schema.org",
          "@type": "Service",
          name: system.name,
          description: system.summary,
          serviceType: system.name,
          provider: { "@type": "Organization", name: "RRRTX Systems", url: SITE_URL },
          url: absoluteUrl(`/systems/${slug}`),
        }}
      />
      <JsonLd
        id="system-breadcrumb-jsonld"
        data={{
          "@context": "https://schema.org",
          "@type": "BreadcrumbList",
          itemListElement: [
            { "@type": "ListItem", position: 1, name: "Home", item: SITE_URL },
            { "@type": "ListItem", position: 2, name: "Systems", item: absoluteUrl("/systems") },
            { "@type": "ListItem", position: 3, name: system.name, item: absoluteUrl(`/systems/${slug}`) },
          ],
        }}
      />
      <SiteHeaderDock />
      <main id="main">
        {/* ── head ─────────────────────────────────────────────────────────── */}
        <section className="border-b border-line pt-32 pb-16">
          <Container>
            <Link
              href="/systems"
              className="inline-flex items-center gap-2 font-mono text-label uppercase tracking-[0.08em] text-ink-2 hover:text-green"
            >
              <ArrowLeft size={14} strokeWidth={2} aria-hidden="true" />
              All four systems
            </Link>
            <Reveal>
              <div className="mt-8 grid gap-12 lg:grid-cols-[minmax(0,1fr)_minmax(0,0.72fr)] lg:items-end">
                <div>
                  <Kicker>
                    {system.n} — {system.fact}
                  </Kicker>
                  <h1 className="mt-4 max-w-[18ch] text-display font-extrabold tracking-[-0.04em]">
                    {system.tagline[0]}
                    <br />
                    {system.tagline[1]}
                  </h1>
                  <p className="mt-6 max-w-[62ch] text-lead text-ink-2">{system.lede}</p>
                  <div className="mt-8 flex flex-wrap items-center gap-3">
                    <Button href={system.cta.href}>{system.cta.label}</Button>
                    <Button href="/contact" variant="ghost">
                      Get a quote
                    </Button>
                  </div>
                  <p className="mt-4 font-mono text-label uppercase tracking-[0.08em] text-ink-2">
                    Engagement — {system.engagement} · no price list
                  </p>
                </div>
                <div className="lg:pb-2">
                  <SystemArt kind={system.visual} />
                </div>
              </div>
            </Reveal>
          </Container>
        </section>

        {/* ── what is included ─────────────────────────────────────────────── */}
        <section aria-label="What is included" className="border-b border-line py-20">
          <Container>
            <Reveal>
              <Kicker className="mb-3">Included</Kicker>
              <h2 className="max-w-[26ch] text-h2 font-extrabold tracking-[-0.03em]">
                What the engagement actually contains.
              </h2>
            </Reveal>
            <div className="mt-12 grid gap-x-10 gap-y-9 md:grid-cols-2 lg:grid-cols-3">
              {system.includes.map((item, index) => (
                <Reveal key={item.title} delay={index * 0.04}>
                  <div className="border-t border-line pt-5">
                    <span className="font-mono text-label text-ink-2">
                      {String(index + 1).padStart(2, "0")}
                    </span>
                    <h3 className="mt-2 text-body font-bold text-ink">{item.title}</h3>
                    <p className="mt-2 max-w-[46ch] text-small text-ink-2">{item.note}</p>
                  </div>
                </Reveal>
              ))}
            </div>
          </Container>
        </section>

        {/* ── how it runs ──────────────────────────────────────────────────── */}
        <section aria-label="How it runs" className="border-b border-line py-20">
          <Container>
            <Reveal>
              <Kicker className="mb-3">The run</Kicker>
              <h2 className="max-w-[24ch] text-h2 font-extrabold tracking-[-0.03em]">
                Step by step, end to end.
              </h2>
            </Reveal>
            <ol className="mt-12 grid gap-x-8 gap-y-8 sm:grid-cols-2 lg:grid-cols-5">
              {system.stages.map((stage, index) => (
                <li key={stage.n} className="border-t border-line pt-5">
                  <Reveal delay={index * 0.05}>
                    <span className="font-mono text-label text-green">{stage.n}</span>
                    <h3 className="mt-2 text-body font-bold text-ink">{stage.title}</h3>
                    <p className="mt-2 text-small text-ink-2">{stage.note}</p>
                  </Reveal>
                </li>
              ))}
            </ol>
          </Container>
        </section>

        {/* ── fit / proof ──────────────────────────────────────────────────── */}
        <section aria-label="Fit and proof" className="border-b border-line py-20">
          <Container>
            <div className="grid gap-12 lg:grid-cols-[minmax(0,1fr)_minmax(0,0.9fr)]">
              <Reveal>
                <Kicker className="mb-3">Fit</Kicker>
                <h2 className="max-w-[22ch] text-h3 font-bold tracking-tight">
                  Worth a call if this is you.
                </h2>
                <ul className="mt-6 flex flex-col gap-3">
                  {system.fit.map((line) => (
                    <li key={line} className="flex items-start gap-3 text-body text-ink">
                      <span aria-hidden="true" className="mt-2.5 h-1 w-1 shrink-0 rounded-full bg-green" />
                      {line}
                    </li>
                  ))}
                </ul>
                <h3 className="mt-9 font-mono text-label uppercase tracking-[0.08em] text-ink-2">
                  Not a fit when
                </h3>
                <ul className="mt-4 flex flex-col gap-2">
                  {system.notFit.map((line) => (
                    <li key={line} className="max-w-[52ch] text-small text-ink-2">
                      — {line}
                    </li>
                  ))}
                </ul>
              </Reveal>

              <Reveal delay={0.06}>
                <Kicker className="mb-3">Evidence</Kicker>
                <h2 className="max-w-[22ch] text-h3 font-bold tracking-tight">
                  What is already shipped.
                </h2>
                <div className="mt-6 flex flex-col gap-3">
                  {system.proof.map((item) =>
                    item.external ? (
                      <a
                        key={item.href}
                        href={item.href}
                        target="_blank"
                        rel="noreferrer"
                        className="group rounded-md border border-line bg-paper p-5 transition-colors duration-200 hover:border-ink"
                      >
                        <span className="flex items-center justify-between gap-3 text-body font-semibold text-ink">
                          {item.label}
                          <ArrowUpRight
                            size={16}
                            strokeWidth={2}
                            aria-hidden="true"
                            className="text-ink-2 transition-colors group-hover:text-green"
                          />
                        </span>
                        <span className="mt-1 block text-small text-ink-2">{item.note}</span>
                      </a>
                    ) : (
                      <Link
                        key={item.href}
                        href={item.href}
                        className="group rounded-md border border-line bg-paper p-5 transition-colors duration-200 hover:border-ink"
                      >
                        <span className="flex items-center justify-between gap-3 text-body font-semibold text-ink">
                          {item.label}
                          <ArrowRight
                            size={16}
                            strokeWidth={2}
                            aria-hidden="true"
                            className="text-ink-2 transition-colors group-hover:text-green"
                          />
                        </span>
                        <span className="mt-1 block text-small text-ink-2">{item.note}</span>
                      </Link>
                    ),
                  )}
                </div>

                <h3 className="mt-9 font-mono text-label uppercase tracking-[0.08em] text-ink-2">
                  Built with
                </h3>
                <ul className="mt-4 flex flex-wrap gap-2">
                  {system.stack.map((chip) => (
                    <li
                      key={chip}
                      className="rounded-full border border-line bg-paper-2 px-3 py-1 font-mono text-label text-ink-2"
                    >
                      {chip}
                    </li>
                  ))}
                </ul>
              </Reveal>
            </div>
          </Container>
        </section>

        {/* ── questions ────────────────────────────────────────────────────── */}
        <section aria-label="Questions about this system" className="border-b border-line py-20">
          <Container>
            <div className="grid gap-12 lg:grid-cols-[7fr_5fr]">
              <div>
                <Reveal>
                  <Kicker className="mb-3">Questions</Kicker>
                  <h2 className="max-w-[22ch] text-h2 font-extrabold tracking-[-0.03em]">
                    Before you ask.
                  </h2>
                </Reveal>
                <div className="mt-8 flex flex-col gap-3">
                  {system.faq.map((item, index) => (
                    <Reveal key={item.q} delay={index * 0.04}>
                      <details className="group rounded-lg border border-line bg-paper-2 px-5 py-4">
                        <summary className="cursor-pointer list-none text-body font-semibold text-ink marker:hidden">
                          {item.q}
                          <span
                            className="float-right ml-4 text-ink-2 transition-transform duration-200 group-open:rotate-45"
                            aria-hidden="true"
                          >
                            +
                          </span>
                        </summary>
                        <p className="mt-3 max-w-[70ch] text-small leading-6 text-ink-2">{item.a}</p>
                      </details>
                    </Reveal>
                  ))}
                </div>
              </div>
              <Reveal className="lg:sticky lg:top-28 lg:self-start">
                <div className="rounded-md border border-line bg-paper p-8">
                  <h3 className="text-h3 font-bold tracking-tight">Get a quote for this.</h3>
                  <p className="mt-3 text-body text-ink-2">
                    Tell us the constraint and the outcome you need. You get a
                    scope and a number — not a package with padding in it.
                  </p>
                  <div className="mt-6 flex flex-wrap gap-3">
                    <Button href="/contact">Get a quote</Button>
                    {external ? (
                      <Button href={system.cta.href} variant="ghost">
                        {system.cta.label}
                      </Button>
                    ) : null}
                  </div>
                </div>
              </Reveal>
            </div>
          </Container>
        </section>

        {/* ── neighbours ───────────────────────────────────────────────────── */}
        <section aria-label="Other systems" className="py-16">
          <Container>
            <div className="grid gap-4 sm:grid-cols-2">
              {previous ? (
                <Link
                  href={`/systems/${previous.slug}`}
                  className="group rounded-md border border-line p-6 transition-colors hover:border-ink"
                >
                  <span className="font-mono text-label uppercase tracking-[0.08em] text-ink-2">
                    ← Previous
                  </span>
                  <span className="mt-2 block text-h3 font-bold tracking-tight text-ink">
                    {previous.name}
                  </span>
                </Link>
              ) : (
                <Link
                  href="/systems"
                  className="group rounded-md border border-line p-6 transition-colors hover:border-ink"
                >
                  <span className="font-mono text-label uppercase tracking-[0.08em] text-ink-2">
                    ← Back
                  </span>
                  <span className="mt-2 block text-h3 font-bold tracking-tight text-ink">
                    All four systems
                  </span>
                </Link>
              )}
              {next ? (
                <Link
                  href={`/systems/${next.slug}`}
                  className="group rounded-md border border-line p-6 text-right transition-colors hover:border-ink"
                >
                  <span className="font-mono text-label uppercase tracking-[0.08em] text-ink-2">
                    Next →
                  </span>
                  <span className="mt-2 block text-h3 font-bold tracking-tight text-ink">
                    {next.name}
                  </span>
                </Link>
              ) : (
                <Link
                  href="/pricing"
                  className="group rounded-md border border-line p-6 text-right transition-colors hover:border-ink"
                >
                  <span className="font-mono text-label uppercase tracking-[0.08em] text-ink-2">
                    Next →
                  </span>
                  <span className="mt-2 block text-h3 font-bold tracking-tight text-ink">
                    How engagements are priced
                  </span>
                </Link>
              )}
            </div>
            <p className="mt-10 max-w-[70ch] text-small text-ink-2">
              {SYSTEMS.length} systems, one standard: {SYSTEMS.map((item) => item.name).join(" · ")}.
            </p>
          </Container>
        </section>
      </main>
      <SiteFooter />
    </>
  );
}
