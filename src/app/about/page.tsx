import type { Metadata } from "next";
import Link from "next/link";
import { SiteFooter } from "@/components/site/site-footer";
import { SiteHeaderDock } from "@/components/site/site-header-dock";
import { Button } from "@/components/site/button";
import { Card } from "@/components/site/card";
import { Container } from "@/components/site/container";
import { Kicker } from "@/components/site/kicker";
import { Reveal } from "@/components/site/reveal";
import { SectionHeading } from "@/components/site/section-heading";
import { createMetadata } from "@/lib/seo";

export const metadata: Metadata = createMetadata({
  title: "About Our Engineering-First Product Studio",
  description:
    "Learn how RRRTX Systems designs and engineers custom ecommerce platforms and AI automations with clear ownership and measurable outcomes.",
  path: "/about",
});

const VALUES = [
  {
    title: "Engineering-First",
    description:
      "We write clean, maintainable code. Every system is built to be understood, extended, and owned by you.",
  },
  {
    title: "Conversion-Obsessed",
    description:
      "Design is measurable. If it doesn't improve revenue, leads, or efficiency, we don't ship it.",
  },
  {
    title: "Global by Default",
    description:
      "Edge-deployed, fast everywhere, and async-friendly. We work with clients across time zones without friction.",
  },
  {
    title: "You Own Everything",
    description:
      "Source code, database, assets, and deployment. No vendor lock-in. No hidden dependencies. Full transparency.",
  },
] as const;

/**
 * The ~12 tools actually used (plan P4) — every entry appears in the legacy
 * stack inventory or the locked FAQ core-stack answer; the long-tail legacy
 * inventory is deliberately cut to these twelve.
 */
const ENGINEERING_TOOLS = [
  { name: "Next.js", category: "Framework" },
  { name: "React", category: "Library" },
  { name: "TypeScript", category: "Language" },
  { name: "Tailwind", category: "Styling" },
  { name: "Turso", category: "Database" },
  { name: "Drizzle", category: "ORM" },
  { name: "Python", category: "AI & Scripts" },
  { name: "Vercel", category: "Hosting" },
  { name: "Cloudflare", category: "CDN" },
  { name: "GitHub", category: "Version Control" },
  { name: "Stripe", category: "Payments" },
  { name: "Make.com", category: "Automation" },
] as const;

export default function AboutPage() {
  return (
    <>
      <SiteHeaderDock />
      <main id="main">
        <section className="border-b border-line pt-32 pb-24">
          <Container>
            <Reveal>
              <Kicker>About</Kicker>
              <h1 className="mt-4 max-w-[18ch] text-display font-extrabold tracking-[-0.04em]">
                We Build Systems.{" "}
                <span className="text-green">Not Just Websites.</span>
              </h1>
              <div className="mt-8 max-w-[64ch] space-y-5 text-lead text-ink-2">
                <p>
                  RRRTX SYSTEMS is a product engineering studio focused on one
                  thing: building digital commerce and AI automation systems
                  that actually convert.
                </p>
                <p>
                  We don&rsquo;t use templates. We don&rsquo;t resell Shopify
                  themes. We architect custom platforms from the ground up —
                  using Next.js, modern databases like Turso, and edge
                  deployment on Vercel or Cloud Run.
                </p>
                <p>
                  Our AI agents are built with Python, local LLMs, and real
                  business logic — not bolted-on chatbots that frustrate your
                  users. We engineer intelligence into your workflow, not
                  marketing fluff into your pitch deck.
                </p>
                <p>
                  Whether you need a high-converting ecommerce store, an
                  autonomous lead system, or a full digital rebuild, we ship
                  production-grade systems that you own completely.
                </p>
              </div>
            </Reveal>

            <div className="mt-16 grid gap-6 sm:grid-cols-2">
              {VALUES.map((value, index) => (
                <Reveal key={value.title} delay={index * 0.07}>
                  <Card className="h-full p-7">
                    <span className="font-mono text-label text-ink-2">
                      {String(index + 1).padStart(2, "0")}
                    </span>
                    <h2 className="mt-3 text-h3 font-bold tracking-tight">
                      {value.title}
                    </h2>
                    <p className="mt-2 text-body text-ink-2">
                      {value.description}
                    </p>
                  </Card>
                </Reveal>
              ))}
            </div>
          </Container>
        </section>

        <section className="border-b border-line py-24">
          <Container>
            <Reveal className="rounded-lg border border-line bg-paper-2 p-8 md:p-12">
              <Kicker className="mb-4">
                How we reduce delivery risk
              </Kicker>
              <h2 className="max-w-[24ch] text-h2 font-extrabold tracking-[-0.03em]">
                Understand the problem before prescribing the build.
              </h2>
              <p className="mt-4 max-w-[64ch] text-body text-ink-2">
                Every engagement starts with the existing system, business
                constraints, integrations, and measurable outcome. We preserve
                working routes, data, content, and operations wherever an
                incremental change is safer than replacement.
              </p>
              <div className="mt-7 flex flex-wrap gap-3">
                <Button href="/systems#process" variant="ghost">
                  Explore our process
                </Button>
                <Button href="/work">View production work</Button>
              </div>
            </Reveal>
          </Container>
        </section>

        <section
          id="engineering"
          aria-label="Engineering"
          className="bg-ink py-24 text-paper"
        >
          <Container>
            <Reveal>
              <Kicker className="text-green-soft">Engineering</Kicker>
              <SectionHeading className="mt-4 max-w-[26ch] text-paper">
                Our Stack — Every Layer Selected, Never Default
              </SectionHeading>
              <p className="mt-4 max-w-[62ch] text-body text-paper/70">
                The complete RRRTX Systems stack: frameworks, languages, data
                layers, infrastructure and AI tooling — selected per system,
                owned end to end.
              </p>
            </Reveal>
            <ul className="mt-12 grid grid-cols-2 gap-x-8 gap-y-6 sm:grid-cols-3 lg:grid-cols-4">
              {ENGINEERING_TOOLS.map((tool, index) => (
                <li key={tool.name} className="border-t border-white/15 pt-4">
                  <Reveal delay={index * 0.04}>
                    <p className="text-body font-bold text-paper">{tool.name}</p>
                    <p className="mt-1 font-mono text-label text-green-soft">
                      {tool.category}
                    </p>
                  </Reveal>
                </li>
              ))}
            </ul>
            <Reveal className="mt-14">
              <p className="text-small text-paper/60">
                Curious how it fits together?{" "}
                <Link
                  href="/systems"
                  className="text-green-soft underline-offset-4 hover:underline"
                >
                  See the three systems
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
