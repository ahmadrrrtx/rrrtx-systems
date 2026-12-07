import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowRight, ExternalLink } from "lucide-react";
import { Button } from "@/components/site/button";
import { Container } from "@/components/site/container";
import { Kicker } from "@/components/site/kicker";
import { Reveal } from "@/components/site/reveal";
import { SiteFooter } from "@/components/site/site-footer";
import { SiteHeader } from "@/components/site/site-header";
import { JsonLd } from "@/components/JsonLd";
import { CaseMedia } from "@/components/work/case-media";
import { getWorkCase, getWorkIndex, getWorkSlugs } from "@/lib/work";
import { createMetadata, absoluteUrl } from "@/lib/seo";
import { SITE_URL } from "@/lib/site-config";

type CaseParams = { params: Promise<{ slug: string }> };

export const dynamicParams = false;

export function generateStaticParams() {
  return getWorkSlugs().map((slug) => ({ slug }));
}

export async function generateMetadata({ params }: CaseParams): Promise<Metadata> {
  const { slug } = await params;
  const item = getWorkCase(slug);
  if (!item) return {};
  return createMetadata({
    title: `${item.title} — Case Study`,
    description: item.excerpt.slice(0, 160),
    path: `/work/${slug}`,
    image: `/work/${slug}/opengraph-image`,
    type: "article",
  });
}

const EVIDENCE_FALLBACK: Record<string, { href: string; label: string }> = {
  "janjua-sports-ecommerce": { href: "https://janjua-sports.vercel.app/", label: "View the live site" },
  "lovebites-restaurant-website": { href: "https://lovebites-nine.vercel.app/", label: "View the live site" },
  "gemma-rss-intelligence-agent": { href: "https://github.com/ahmadrrrtx/Gemma-4-RSS-Intelligence-Monitor", label: "View the repository" },
  "make-automation-agent": { href: "https://www.linkedin.com/posts/ahmadrrrtx_aiautomation-make-com-apiintegrations-activity-7441495653597224960", label: "View the public post" },
};

export default async function CaseStudyPage({ params }: CaseParams) {
  const { slug } = await params;
  const item = getWorkCase(slug);
  if (!item) notFound();

  const items = getWorkIndex();
  const position = items.findIndex((row) => row.slug === slug);
  const previous = position > 0 ? items[position - 1] : null;
  const next = position >= 0 && position < items.length - 1 ? items[position + 1] : null;
  const links = item.links.length > 0 ? item.links : [EVIDENCE_FALLBACK[item.slug]].filter(Boolean);

  return (
    <>
      <JsonLd
        id="case-study-jsonld"
        data={{
          "@context": "https://schema.org",
          "@type": "Article",
          headline: item.title,
          datePublished: item.publishedAt.toISOString(),
          image: absoluteUrl(item.image),
          author: { "@type": "Organization", name: "RRRTX Systems" },
        }}
      />
      <JsonLd
        id="breadcrumb-jsonld"
        data={{
          "@context": "https://schema.org",
          "@type": "BreadcrumbList",
          itemListElement: [
            { "@type": "ListItem", position: 1, name: "Home", item: SITE_URL },
            { "@type": "ListItem", position: 2, name: "Work", item: absoluteUrl("/work") },
            { "@type": "ListItem", position: 3, name: item.title, item: absoluteUrl(`/work/${slug}`) },
          ],
        }}
      />
      <SiteHeader />
      <main id="main">
        <article className="border-b border-line pt-32 pb-24">
          <Container>
            <Reveal>
              <Link
                href="/work"
                className="inline-flex items-center gap-2 font-mono text-small text-ink-2 hover:text-green"
              >
                <ArrowLeft className="h-4 w-4" aria-hidden="true" />
                Back to work
              </Link>
              <Kicker className="mt-10">{item.label}</Kicker>
              <h1 className="mt-4 max-w-[18ch] text-display font-extrabold tracking-[-0.04em]">
                {item.title}
              </h1>
              <p className="mt-5 text-lead text-ink-2">{item.clientName}</p>
              {item.facts ? (
                <p className="mt-4 font-mono text-small text-ink-2">{item.facts}</p>
              ) : null}
              {links.length > 0 ? (
                <ul className="mt-6 flex flex-wrap gap-6">
                  {links.map((link) => (
                    <li key={link.href}>
                      <a
                        href={link.href}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-1.5 border-b border-line pb-0.5 font-mono text-small text-ink transition-colors hover:border-green hover:text-green"
                      >
                        {link.label}
                        <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                      </a>
                    </li>
                  ))}
                </ul>
              ) : null}
            </Reveal>

            <Reveal className="mt-12">
              <CaseMedia
                src={item.image}
                alt={`${item.title} — evidence capture`}
                priority
              />
            </Reveal>

            <div className="mt-20 grid gap-x-16 gap-y-14 md:grid-cols-2">
              <Reveal>
                <section aria-labelledby="case-challenge">
                  <h2 id="case-challenge" className="text-h2 font-extrabold tracking-[-0.03em]">
                    The challenge
                  </h2>
                  <p className="mt-5 whitespace-pre-line text-body text-ink-2">
                    {item.challenge}
                  </p>
                </section>
              </Reveal>
              <Reveal delay={0.08}>
                <section aria-labelledby="case-system">
                  <h2 id="case-system" className="text-h2 font-extrabold tracking-[-0.03em]">
                    The system
                  </h2>
                  <p className="mt-5 whitespace-pre-line text-body text-ink-2">
                    {item.solution}
                  </p>
                </section>
              </Reveal>
            </div>

            <Reveal className="mt-14">
              <section aria-labelledby="case-result">
                <h2 id="case-result" className="text-h2 font-extrabold tracking-[-0.03em]">
                  The result
                </h2>
                <p className="mt-5 max-w-[80ch] whitespace-pre-line text-body text-ink-2">
                  {item.results}
                </p>
              </section>
            </Reveal>

            {item.tags.length > 0 ? (
              <Reveal className="mt-14">
                <ul aria-label="Technology stack" className="flex flex-wrap gap-2">
                  {item.tags.map((tag) => (
                    <li
                      key={tag}
                      className="rounded-full border border-line px-3 py-1 font-mono text-label text-ink-2"
                    >
                      {tag}
                    </li>
                  ))}
                </ul>
              </Reveal>
            ) : null}

            <Reveal className="mt-20 rounded-lg border border-line bg-paper-2 p-8 md:p-12">
              <h2 className="text-h2 font-extrabold tracking-[-0.03em]">
                Have a system like this to improve?
              </h2>
              <p className="mt-4 max-w-[54ch] text-body text-ink-2">
                Start with the problem, constraints, and outcome. We will map the
                safest next step.
              </p>
              <Button href="/contact" className="mt-7">
                Discuss Your Project
              </Button>
            </Reveal>

            <nav aria-label="Case study pagination" className="mt-20 grid gap-6 border-t border-line pt-10 md:grid-cols-2">
              {previous ? (
                <Link
                  href={previous.href}
                  className="group flex items-start gap-3 md:flex-row-reverse md:text-right"
                >
                  <ArrowLeft
                    className="mt-1 h-4 w-4 shrink-0 text-ink-2 transition-transform duration-200 group-hover:-translate-x-1"
                    aria-hidden="true"
                  />
                  <span>
                    <span className="block font-mono text-label uppercase tracking-[0.08em] text-ink-2">
                      Previous
                    </span>
                    <span className="mt-1 block font-semibold text-ink group-hover:text-green">
                      {previous.title}
                    </span>
                  </span>
                </Link>
              ) : (
                <span aria-hidden="true" />
              )}
              {next ? (
                <Link href={next.href} className="group flex items-start gap-3 md:text-right">
                  <ArrowRight
                    className="mt-1 h-4 w-4 shrink-0 text-ink-2 transition-transform duration-200 group-hover:translate-x-1"
                    aria-hidden="true"
                  />
                  <span>
                    <span className="block font-mono text-label uppercase tracking-[0.08em] text-ink-2 md:ml-auto">
                      Next
                    </span>
                    <span className="mt-1 block font-semibold text-ink group-hover:text-green">
                      {next.title}
                    </span>
                  </span>
                </Link>
              ) : (
                <span aria-hidden="true" />
              )}
            </nav>
          </Container>
        </article>
      </main>
      <SiteFooter />
    </>
  );
}
