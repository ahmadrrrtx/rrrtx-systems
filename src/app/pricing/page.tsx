import type { Metadata } from "next";
import Link from "next/link";
import { Check } from "lucide-react";
import { SiteFooter } from "@/components/site/site-footer";
import { SiteHeaderDock } from "@/components/site/site-header-dock";
import { Button } from "@/components/site/button";
import { Card } from "@/components/site/card";
import { Container } from "@/components/site/container";
import { Kicker } from "@/components/site/kicker";
import { Reveal } from "@/components/site/reveal";
import { SectionHeading } from "@/components/site/section-heading";
import { JsonLd } from "@/components/JsonLd";
import { createMetadata } from "@/lib/seo";

export const metadata: Metadata = createMetadata({
  title: "Engagement Models & Pricing",
  description:
    "Explore RRRTX Systems discovery, project, and ongoing growth engagements. Final scope and pricing are confirmed after requirements review.",
  path: "/pricing",
});

const faqSchema = {
  "@context": "https://schema.org",
  "@type": "FAQPage",
  mainEntity: [
    { "@type": "Question", name: "Why no fixed price list?", acceptedAnswer: { "@type": "Answer", text: "Every project has different scope, integrations, and complexity. The published ranges reflect comparable work, and an exact quote follows discovery." } },
    { "@type": "Question", name: "How long does a typical build take?", acceptedAnswer: { "@type": "Answer", text: "Discovery commonly takes one to two weeks. A full ecommerce or AI system is planned and delivered in milestones according to its validated scope." } },
    { "@type": "Question", name: "Do I own the code?", acceptedAnswer: { "@type": "Answer", text: "Yes. The agreed source code, database, assets, and deployment configuration are handed over according to the project agreement, without unnecessary vendor lock-in." } },
  ],
};

/**
 * Pricing (plan §e.2 locked): Discovery $250 fixed (credited toward build) ·
 * Custom builds $2,500–8,000 · Care & growth $300+/mo · Desk pricing on its
 * subdomain. Feature lists and FAQ copy are restructured from the legacy
 * page only — the superseded legacy ranges are gone.
 */
const TIERS = [
  {
    name: "Discovery & Strategy",
    range: "$250",
    rangeNote: "Credited toward your build",
    description: "Best when you need clarity before building.",
    features: [
      "Full stack & conversion audit",
      "Competitive & UX analysis",
      "Technical architecture plan",
      "AI automation opportunity map",
      "Roadmap & budget estimate",
    ],
    cta: "Discuss Your Project",
    popular: false,
  },
  {
    name: "Custom Builds",
    range: "$2,500 – $8,000",
    rangeNote: "Scoped per system",
    description: "Best for one-time ecommerce or AI system builds.",
    features: [
      "Custom codebase from scratch",
      "Database & API architecture",
      "Payment & integration setup",
      "AI agent or automation logic",
      "QA, testing & launch support",
      "30-day post-launch optimization",
    ],
    cta: "Start Your Project",
    popular: true,
  },
  {
    name: "Care & Growth",
    range: "$300+ / month",
    rangeNote: "Ongoing engagement",
    description: "Best for ongoing optimization and expansion.",
    features: [
      "Monthly CRO & A/B testing",
      "Feature additions & updates",
      "AI model tuning & retraining",
      "Performance monitoring & alerts",
      "Priority support & fast turnaround",
      "Quarterly growth strategy reviews",
    ],
    cta: "Discuss a Retainer",
    popular: false,
  },
] as const;

const FAQS = [
  {
    q: "Why no fixed price list?",
    a: "Every project has different scope, integrations, and complexity. These ranges reflect what we've shipped for similar clients. We provide exact quotes after the discovery phase.",
  },
  {
    q: "How long does a typical build take?",
    a: "Discovery takes 1-2 weeks. A full ecommerce or AI system build typically ships in 6-10 weeks. We set realistic timelines upfront and ship in milestones.",
  },
  {
    q: "What tech stack do you use?",
    a: "Next.js for frontend, Turso for database, Python for AI/automation, Vercel or Cloud Run for deployment. We choose tools based on your needs, not trends.",
  },
  {
    q: "Do I own the code?",
    a: "Yes. 100%. Source code, database, assets, and deployment config. You can hand it to another developer or continue with us. No lock-in.",
  },
] as const;

export default function PricingPage() {
  return (
    <>
      <JsonLd id="schema-pricing-faq" data={faqSchema} />
      <SiteHeaderDock />
      <main id="main">
        <section className="border-b border-line pt-32 pb-24">
          <Container>
            <Reveal>
              <Kicker>Pricing</Kicker>
              <h1 className="mt-4 max-w-[18ch] text-display font-extrabold tracking-[-0.04em]">
                Transparent Pricing.{" "}
                <span className="text-green">No Surprises.</span>
              </h1>
              <p className="mt-5 max-w-[58ch] text-lead text-ink-2">
                Real starting ranges based on what we&rsquo;ve shipped. Exact
                quotes come after discovery.
              </p>
            </Reveal>
          </Container>
        </section>

        <section aria-label="Engagement tiers" className="border-b border-line py-24">
          <Container>
            <div className="grid gap-6 md:grid-cols-3">
              {TIERS.map((tier, index) => (
                <Reveal key={tier.name} delay={index * 0.08}>
                  <Card
                    className={
                      tier.popular
                        ? "relative flex h-full flex-col border-green p-8"
                        : "flex h-full flex-col p-8"
                    }
                  >
                    {tier.popular ? (
                      <span className="absolute -top-3 left-8 rounded-full bg-green px-3 py-0.5 font-mono text-label text-paper">
                        Most Popular
                      </span>
                    ) : null}
                    <h2 className="text-h3 font-bold tracking-tight">
                      {tier.name}
                    </h2>
                    <p className="mt-1 text-small text-ink-2">
                      {tier.description}
                    </p>
                    <p className="mt-6 text-h2 font-extrabold tracking-tight">
                      {tier.range}
                    </p>
                    <p className="font-mono text-label text-green">
                      {tier.rangeNote}
                    </p>
                    <ul className="mt-6 flex flex-1 flex-col gap-3">
                      {tier.features.map((feature) => (
                        <li
                          key={feature}
                          className="flex items-start gap-2.5 text-small text-ink"
                        >
                          <Check
                            className="mt-0.5 h-4 w-4 shrink-0 text-green"
                            aria-hidden="true"
                          />
                          {feature}
                        </li>
                      ))}
                    </ul>
                    <div className="mt-8">
                      <Button
                        href="/contact"
                        variant={tier.popular ? "primary" : "ghost"}
                        className="w-full"
                      >
                        {tier.cta}
                      </Button>
                    </div>
                  </Card>
                </Reveal>
              ))}
            </div>

            <Reveal className="mt-14">
              <div className="flex flex-col gap-4 rounded-lg border border-line bg-paper-2 px-8 py-6 md:flex-row md:items-center md:justify-between">
                <div>
                  <h2 className="text-body font-bold text-ink">RRRTX Desk</h2>
                  <p className="mt-1 text-small text-ink-2">
                    Desk pricing lives on its own subdomain — separate from the
                    studio engagements above.
                  </p>
                </div>
                <a
                  href="https://desk.rrrtx-systems.com"
                  target="_blank"
                  rel="noreferrer"
                  className="font-mono text-small text-green underline-offset-4 hover:underline"
                >
                  See Desk pricing → desk.rrrtx-systems.com
                </a>
              </div>
            </Reveal>
          </Container>
        </section>

        <section aria-label="Common questions" className="border-b border-line py-24">
          <Container>
            <Reveal>
              <Kicker className="mb-3">FAQ</Kicker>
              <SectionHeading>Common Questions</SectionHeading>
            </Reveal>
            <div className="mt-10 grid max-w-[80ch] gap-4">
              {FAQS.map((faq, index) => (
                <Reveal key={faq.q} delay={index * 0.05}>
                  <div className="rounded-lg border border-line bg-paper-2 p-5">
                    <h3 className="text-body font-semibold text-ink">
                      {faq.q}
                    </h3>
                    <p className="mt-2 text-small leading-6 text-ink-2">
                      {faq.a}
                    </p>
                  </div>
                </Reveal>
              ))}
            </div>
            <Reveal className="mt-12">
              <p className="text-small text-ink-2">
                Ready to scope it?{" "}
                <Link
                  href="/contact"
                  className="border-b border-line text-ink hover:border-green hover:text-green"
                >
                  Discuss Your Project
                </Link>
              </p>
            </Reveal>
          </Container>
        </section>
      </main>
      <SiteFooter />
    </>
  );
}
