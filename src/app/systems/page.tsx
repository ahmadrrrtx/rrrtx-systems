import Link from "next/link";
import { SiteFooter } from "@/components/site/site-footer";
import { SiteHeaderDock } from "@/components/site/site-header-dock";
import { Button } from "@/components/site/button";
import { Card } from "@/components/site/card";
import { Container } from "@/components/site/container";
import { Kicker } from "@/components/site/kicker";
import { Reveal } from "@/components/site/reveal";
import { SystemsGallery } from "@/components/systems/systems-gallery";
import { SystemsReel } from "@/components/systems/systems-reel";
import { PixelHeadline } from "@/components/home/pixel-headline";
import { SYSTEMS } from "@/lib/systems-data";
import { SectionHeading } from "@/components/site/section-heading";
import { JsonLd } from "@/components/JsonLd";
import { PROCESS_STAGES } from "@/lib/process-stages";
import { faqs } from "@/lib/faq-content";
import { createMetadata } from "@/lib/seo";

export const metadata = createMetadata({
  title: "Systems",
  description:
    "Four systems, one standard: an AI front desk, commerce and web systems, AI agents and automation, and full-stack dashboards built around your business.",
  path: "/systems",
});

/**
 * /systems (plan §b route3, P4): "Four systems. One standard." — the four
 * systems as one expanding row (Front Desk, Commerce & Web Systems, AI Agents &
 * Automation, Full-Stack Systems), each linking to its own detail page, the
 * process strip folding /process, the FAQ folding /faq, and the locked don't-do
 * line. Typed/static only — no DB. Prices are deliberately absent: engagements
 * are quoted per scope.
 */
const FAQ_SCHEMA = {
  "@context": "https://schema.org",
  "@type": "FAQPage",
  mainEntity: faqs.map((faq) => ({
    "@type": "Question",
    name: faq.question,
    acceptedAnswer: { "@type": "Answer", text: faq.answer },
  })),
};

export default function SystemsPage() {
  return (
    <>
      <JsonLd id="schema-systems-faq" data={FAQ_SCHEMA} />
      <SiteHeaderDock />
      <main id="main">
        <section className="border-b border-line pt-32 pb-20">
          <Container>
            {/* items-start, not items-end: a global .reveal rule sets
                align-items, and the reel is deliberately taller than the copy —
                the pair should hang from the kicker, not climb to meet it. */}
            <div className="grid items-start gap-x-12 gap-y-10 lg:grid-cols-[minmax(0,1fr)_minmax(20rem,25rem)]">
              <Reveal>
                <Kicker>Systems</Kicker>
                {/* The headline is drawn as neon pixels that part under the
                    cursor — the same object as the home page chapter, sized and
                    coloured for a page title. The real h1 stays in the DOM for
                    search, readers and no-JS. */}
                <div className="mt-4">
                  <PixelHeadline
                    as="h1"
                    neon
                    lines={["Four systems.", "One standard."]}
                    label="Four systems. One standard."
                  />
                </div>
                <p className="mt-5 max-w-[64ch] text-lead text-ink-2">
                  Sell online with a custom website or store, automate repetitive
                  work with AI and integrations, or improve the site you already
                  have. Each engagement is scoped to your actual problem — no
                  package padding.
                </p>
              </Reveal>

              {/* The space beside the headline, put to work: a small reel of the
                  four systems, drawn from the same diagrams as the cards. */}
              <Reveal delay={0.08} className="w-full">
                <SystemsReel systems={SYSTEMS} />
              </Reveal>
            </div>
          </Container>
        </section>

        <section id="systems" aria-label="The four systems" className="border-b border-line py-24">
          <Container>
            <Reveal>
              <div className="mb-9 flex flex-wrap items-end justify-between gap-x-10 gap-y-3">
                <p className="max-w-[52ch] text-body text-ink-2">
                  Point at a system to open it. Each one is scoped to your actual
                  problem — no package padding, no price list to pad.
                </p>
                <p className="font-mono text-label uppercase tracking-[0.08em] text-ink-2">
                  Quoted per scope
                </p>
              </div>
            </Reveal>
            <Reveal delay={0.06}>
              <SystemsGallery systems={SYSTEMS} />
            </Reveal>
          </Container>
        </section>

        <section
          id="process"
          aria-label="Process"
          className="border-b border-line py-24"
        >
          <Container>
            <Reveal>
              <Kicker className="mb-3">Process</Kicker>
              <SectionHeading className="max-w-[24ch]">
                From Problem to Production
              </SectionHeading>
            </Reveal>
            <ol className="mt-12 grid gap-x-10 gap-y-8 md:grid-cols-2 lg:grid-cols-4">
              {PROCESS_STAGES.map((stage, index) => (
                <li key={stage.number} className="border-t border-line pt-6">
                  <Reveal delay={index * 0.06}>
                    <span className="font-mono text-label text-ink-2">
                      {stage.number}
                    </span>
                    <h3 className="mt-2 text-body font-bold text-ink">
                      {stage.title}
                    </h3>
                    <p className="font-mono text-label text-green">
                      {stage.subtitle}
                    </p>
                    <p className="mt-2 text-small text-ink-2">
                      {stage.description}
                    </p>
                  </Reveal>
                </li>
              ))}
            </ol>
          </Container>
        </section>

        <section id="faq" aria-label="Frequently asked questions" className="border-b border-line py-24">
          <Container>
            <div className="grid gap-12 lg:grid-cols-[7fr_5fr]">
              <div>
                <Reveal>
                  <Kicker className="mb-3">Common questions</Kicker>
                  <SectionHeading className="max-w-[22ch]">
                    Answers before you commit.
                  </SectionHeading>
                  <p className="mt-4 max-w-[58ch] text-body text-ink-2">
                    Clear expectations reduce project risk. These answers cover
                    how RRRTX Systems scopes, builds, and hands over production
                    systems.
                  </p>
                </Reveal>
                <div className="mt-10 flex flex-col gap-3">
                  {faqs.map((faq, index) => (
                    <Reveal key={faq.question} delay={index * 0.04}>
                      <details className="group rounded-lg border border-line bg-paper-2 px-5 py-4">
                        <summary className="cursor-pointer list-none text-body font-semibold text-ink marker:hidden">
                          {faq.question}
                          <span
                            className="float-right ml-4 text-ink-2 transition-transform duration-200 group-open:rotate-45"
                            aria-hidden="true"
                          >
                            +
                          </span>
                        </summary>
                        <p className="mt-3 max-w-[70ch] text-small leading-6 text-ink-2">
                          {faq.answer}
                        </p>
                      </details>
                    </Reveal>
                  ))}
                </div>
              </div>
              <Reveal className="lg:sticky lg:top-28 lg:self-start">
                <Card className="p-8">
                  <h3 className="text-h3 font-bold tracking-tight">
                    Still evaluating the right next step?
                  </h3>
                  <p className="mt-3 text-body text-ink-2">
                    Share the constraint and desired outcome. We will help
                    determine whether an audit, discovery phase, or build is
                    appropriate.
                  </p>
                  <Button href="/contact" className="mt-6">
                    Discuss Your Project
                  </Button>
                </Card>
              </Reveal>
            </div>
          </Container>
        </section>

        <section aria-label="Out of scope" className="border-b border-line py-20">
          <Container>
            <Reveal className="flex flex-col gap-6 md:flex-row md:items-baseline md:justify-between">
              <div>
                <h2 className="text-h2 font-extrabold tracking-[-0.03em]">
                  Don&rsquo;t do
                </h2>
                <p className="mt-3 max-w-[54ch] text-body text-ink-2">
                  Template resells · logo-only projects · ad-spend management ·
                  crypto builds.
                </p>
              </div>
              <Button href="/contact" variant="ghost">
                Discuss Your Project
              </Button>
            </Reveal>
          </Container>
        </section>
      </main>
      <SiteFooter />
    </>
  );
}
