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
import { StackGrid } from "@/components/site/stack-grid";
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
  { name: "Next.js", category: "Framework", note: "Routing, rendering and the build — one codebase from page to API." },
  { name: "React", category: "Library", note: "The interface layer; server-first, interactive only where it earns it." },
  { name: "TypeScript", category: "Language", note: "Types at the boundaries, so a bad shape fails the build, not the customer." },
  { name: "Tailwind", category: "Styling", note: "Design tokens in one place; no orphaned stylesheet to inherit later." },
  { name: "Turso", category: "Database", note: "SQLite at the edge — real SQL, low latency, no cluster to babysit." },
  { name: "Drizzle", category: "ORM", note: "Typed queries that read like the schema, and migrations you can review." },
  { name: "Python", category: "AI & Scripts", note: "The language the models, scrapers and scheduled agents actually speak." },
  { name: "Vercel", category: "Hosting", note: "Preview per commit, instant rollback, and a deploy that is one push." },
  { name: "Cloudflare", category: "CDN", note: "DNS, caching and the edge rules in front of everything we ship." },
  { name: "GitHub", category: "Version Control", note: "History, review and CI — the source is yours from the first commit." },
  { name: "Stripe", category: "Payments", note: "Subscriptions and one-off charges with webhooks we actually handle." },
  { name: "Make.com", category: "Automation", note: "Visual scenarios for the workflows that change weekly, not yearly." },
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
          /* The stack is its own band: ink, with a machined edge at the top and a
             green hairline at the foot, so it reads as a distinct plate sitting
             between the page above and the footer below rather than as the
             footer's first paragraph. */
          className="stack-band bg-ink py-24 text-paper"
        >
          <Container>
            <Reveal>
              <div className="flex flex-wrap items-end justify-between gap-x-12 gap-y-5">
                <div>
                  <Kicker className="text-green-soft">Engineering</Kicker>
                  <SectionHeading className="mt-4 max-w-[26ch] text-paper">
                    Our Stack — Every Layer Selected, Never Default
                  </SectionHeading>
                </div>
                <p className="max-w-[42ch] text-small text-paper/60">
                  {ENGINEERING_TOOLS.length} tools, chosen per layer. Point at any
                  of them to see what it is doing in a build.
                </p>
              </div>
              <p className="mt-5 max-w-[62ch] text-body text-paper/70">
                The complete RRRTX Systems stack: frameworks, languages, data
                layers, infrastructure and AI tooling — selected per system,
                owned end to end.
              </p>
            </Reveal>

            <Reveal className="mt-10">
              <StackGrid tools={ENGINEERING_TOOLS} />
            </Reveal>

            <Reveal className="mt-12">
              <div className="flex flex-wrap items-center justify-between gap-4 border-t border-white/10 pt-6">
                <p className="text-small text-paper/60">
                  Curious how it fits together?{" "}
                  <Link
                    href="/systems"
                    className="text-green-soft underline-offset-4 hover:underline"
                  >
                    See the four systems
                  </Link>
                </p>
                <p className="font-mono text-label uppercase tracking-[0.08em] text-paper/40">
                  Selected · not default
                </p>
              </div>
            </Reveal>
          </Container>
        </section>
      </main>
      <SiteFooter />
    </>
  );
}
