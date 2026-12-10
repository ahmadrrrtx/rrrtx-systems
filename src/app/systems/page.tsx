import Link from "next/link";
import { SiteFooter } from "@/components/site/site-footer";
import { SiteHeaderDock } from "@/components/site/site-header-dock";
import { Button } from "@/components/site/button";
import { Card } from "@/components/site/card";
import { Container } from "@/components/site/container";
import { Kicker } from "@/components/site/kicker";
import { Reveal } from "@/components/site/reveal";
import { SectionHeading } from "@/components/site/section-heading";
import { JsonLd } from "@/components/JsonLd";
import { PROCESS_STAGES } from "@/lib/process-stages";
import { faqs } from "@/lib/faq-content";
import { createMetadata } from "@/lib/seo";

export const metadata = createMetadata({
  title: "Systems",
  description:
    "Three ways we help: sell online with a custom website or store, automate repetitive work with AI and integrations, or improve the site you already have.",
  path: "/systems",
});

/**
 * /systems (plan §b route3, P4): "Three systems. One standard." — the three
 * system cards (Front Desk → desk subdomain, Commerce & Web Systems, AI
 * Agents & Automation), the process strip folding /process, the FAQ folding
 * /faq, and the locked don't-do line. Typed/static only — no DB.
 */
const SYSTEMS = [
  {
    number: "01",
    name: "Front Desk",
    fact: "desk.rrrtx-systems.com",
    description: "",
    includes: [] as string[],
    price: "Pricing on the Desk site",
    priceHref: "https://desk.rrrtx-systems.com",
    proof: null as { href: string; label: string } | null,
    cta: { href: "https://desk.rrrtx-systems.com", label: "Visit desk.rrrtx-systems.com" },
  },
  {
    number: "02",
    name: "Commerce & Web Systems",
    fact: "Custom ecommerce platforms",
    description:
      "Built-from-scratch online stores with real cart logic, payment flows, inventory management, and conversion architecture.",
    includes: [
      "Custom frontend & backend",
      "Database schema & API design",
      "Payment & integration setup",
      "QA, testing & launch support",
    ],
    price: "From $2,500",
    priceHref: "/pricing",
    proof: {
      href: "/work/janjua-sports-ecommerce",
      label: "Janjua Sports case study",
    },
    cta: { href: "/contact", label: "Discuss Your Project" },
  },
  {
    number: "03",
    name: "AI Agents & Automation",
    fact: "Python · Make.com · n8n",
    description:
      "AI systems that monitor, classify, summarize, and act on real business data — with guardrails, monitoring, and infrastructure you control.",
    includes: [
      "AI agent or automation logic",
      "Make.com, n8n, webhooks, and API integrations engineered as one monitored pipeline",
      "Retries, alerts, and documentation",
      "Monitoring & alerting",
    ],
    price: "From $2,500",
    priceHref: "/pricing",
    proof: {
      href: "/work/make-automation-agent",
      label: "Make.com Automation Agent case study",
    },
    cta: { href: "/contact", label: "Discuss Your Project" },
  },
] as const;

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
        <section className="border-b border-line pt-32 pb-24">
          <Container>
            <Reveal>
              <Kicker>Systems</Kicker>
              <h1 className="mt-4 max-w-[16ch] text-display font-extrabold tracking-[-0.04em]">
                Three systems. One standard.
              </h1>
              <p className="mt-5 max-w-[64ch] text-lead text-ink-2">
                Sell online with a custom website or store, automate repetitive
                work with AI and integrations, or improve the site you already
                have. Each engagement is scoped to your actual problem — no
                package padding.
              </p>
            </Reveal>
          </Container>
        </section>

        <section id="systems" aria-label="The three systems" className="border-b border-line py-24">
          <Container>
            <div className="grid gap-6 lg:grid-cols-3">
              {SYSTEMS.map((system, index) => (
                <Reveal key={system.name} delay={index * 0.08}>
                  <Card className="flex h-full flex-col p-8">
                    <span className="font-mono text-label text-ink-2">
                      {system.number}
                    </span>
                    <h2 className="mt-3 text-h3 font-bold tracking-tight">
                      {system.name}
                    </h2>
                    <p className="mt-1 font-mono text-small text-green">
                      {system.fact}
                    </p>
                    {system.description ? (
                      <p className="mt-4 text-body text-ink-2">
                        {system.description}
                      </p>
                    ) : null}
                    {system.includes.length > 0 ? (
                      <div className="mt-6">
                        <p className="font-mono text-label uppercase tracking-[0.08em] text-ink-2">
                          Includes
                        </p>
                        <ul className="mt-3 flex flex-col gap-2">
                          {system.includes.map((item) => (
                            <li
                              key={item}
                              className="flex items-start gap-2 text-small text-ink"
                            >
                              <span aria-hidden="true" className="mt-1.5 h-1 w-1 shrink-0 rounded-full bg-green" />
                              {item}
                            </li>
                          ))}
                        </ul>
                      </div>
                    ) : null}
                    <p className="mt-6 font-mono text-small text-ink-2">
                      {system.priceHref.startsWith("http") ? (
                        <a
                          href={system.priceHref}
                          target="_blank"
                          rel="noreferrer"
                          className="border-b border-line hover:border-green hover:text-green"
                        >
                          {system.price}
                        </a>
                      ) : (
                        <Link
                          href={system.priceHref}
                          className="border-b border-line hover:border-green hover:text-green"
                        >
                          {system.price}
                        </Link>
                      )}
                    </p>
                    {system.proof ? (
                      <p className="mt-3 text-small text-ink-2">
                        <span className="font-mono text-label uppercase tracking-[0.08em] text-ink-2">
                          Proof —{" "}
                        </span>
                        <Link
                          href={system.proof.href}
                          className="border-b border-line text-ink hover:border-green hover:text-green"
                        >
                          {system.proof.label}
                        </Link>
                      </p>
                    ) : null}
                    <div className="mt-auto pt-8">
                      <Button
                        href={system.cta.href}
                        variant={index === 0 ? "primary" : "ghost"}
                        className="w-full sm:w-auto"
                      >
                        {system.cta.label}
                      </Button>
                    </div>
                  </Card>
                </Reveal>
              ))}
            </div>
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
