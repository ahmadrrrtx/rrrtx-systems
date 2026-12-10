import type { Metadata } from "next";
import Link from "next/link";
import { Scale, Server, Bot, Cpu, ExternalLink } from "lucide-react";
import { SiteFooter } from "@/components/site/site-footer";
import { SiteHeaderDock } from "@/components/site/site-header-dock";
import { Card } from "@/components/site/card";
import { Container } from "@/components/site/container";
import { Kicker } from "@/components/site/kicker";
import { Reveal } from "@/components/site/reveal";
import { JsonLd } from "@/components/JsonLd";
import { createMetadata } from "@/lib/seo";

export const metadata: Metadata = createMetadata({
  title: "Open Source Engineering",
  description:
    "Explore open-source systems and implementation notes published by RRRTX Systems, including the Gemma RSS Intelligence Monitor.",
  path: "/open-source",
});

const PROJECTS = [
  {
    icon: Bot,
    kicker: "Python · Local LLM · RSS",
    name: "Gemma RSS Intelligence Monitor",
    description:
      "A self-hosted workflow that collects RSS items, classifies signal versus noise, and sends structured digests to Slack. The repository includes installation guidance and is published under Apache License 2.0.",
    repo: "https://github.com/ahmadrrrtx/Gemma-4-RSS-Intelligence-Monitor",
    license: "Apache-2.0",
    facts: [
      { label: "License", value: "Apache-2.0", icon: Scale },
      { label: "Operation", value: "Self-hosted", icon: Server },
      { label: "Source", value: "Public repository", icon: Bot },
    ] as const,
    guide: {
      href: "/insights/operational-workflow-automation",
      label: "Read the workflow guide",
    },
  },
  {
    icon: Cpu,
    kicker: "BYOK · Local-first · Spend-capped",
    name: "XR — Secure Self-Hosted AI Agent",
    description:
      "XR — the secure, self-hosted AI agent. BYOK · local-first · spend-capped · tamper-evident. Built by RRRTX for people who want agent capability without handing over their keys or their data.",
    repo: "https://github.com/ahmadrrrtx/xr",
    license: "MIT",
    facts: [
      { label: "License", value: "MIT", icon: Scale },
      { label: "Operation", value: "Self-hosted", icon: Server },
      { label: "Source", value: "Public repository", icon: Cpu },
    ] as const,
    guide: null,
  },
] as const;

const SCHEMA = {
  "@context": "https://schema.org",
  "@type": "CollectionPage",
  name: "RRRTX Systems open source",
  url: "https://rrrtx-systems.com/open-source",
};

/**
 * OpenSourcePage (plan P5 / route9): Gemma + XR with repo links and license
 * badges. The legacy "website repository" legal-memo paragraph is deleted.
 */
export default function OpenSourcePage() {
  return (
    <>
      <JsonLd id="schema-open-source" data={SCHEMA} />
      <SiteHeaderDock />
      <main id="main">
        <section className="border-b border-line pt-32 pb-24">
          <Container>
            <Reveal>
              <Kicker>Open engineering</Kicker>
              <h1 className="mt-4 max-w-[20ch] text-display font-extrabold tracking-[-0.04em]">
                Systems you can inspect, run, and extend.
              </h1>
              <p className="mt-5 max-w-[64ch] text-lead text-ink-2">
                We publish selected engineering work when the code, licensing,
                and documentation are ready for responsible reuse. Production
                client systems remain private unless a client explicitly
                approves publication.
              </p>
            </Reveal>

            <div className="mt-14 grid gap-6 lg:grid-cols-2">
              {PROJECTS.map((project, index) => (
                <Reveal key={project.name} delay={index * 0.08}>
                  <Card className="flex h-full flex-col p-8">
                    <div className="flex items-center gap-3">
                      <span className="flex h-11 w-11 items-center justify-center rounded-md border border-line bg-paper">
                        <project.icon
                          className="h-5 w-5 text-green"
                          aria-hidden="true"
                        />
                      </span>
                      <div>
                        <p className="font-mono text-label uppercase tracking-[0.08em] text-green">
                          {project.kicker}
                        </p>
                        <h2 className="text-h3 font-bold tracking-tight">
                          {project.name}
                        </h2>
                      </div>
                    </div>
                    <p className="mt-5 text-body text-ink-2">
                      {project.description}
                    </p>

                    <dl className="mt-6 grid grid-cols-3 gap-3">
                      {project.facts.map((fact) => (
                        <div
                          key={fact.label}
                          className="rounded-md border border-line bg-paper p-3"
                        >
                          <dt className="flex items-center gap-1.5 font-mono text-label text-ink-2">
                            <fact.icon
                              className="h-3.5 w-3.5"
                              aria-hidden="true"
                            />
                            {fact.label}
                          </dt>
                          <dd className="mt-1 text-small font-semibold text-ink">
                            {fact.value}
                          </dd>
                        </div>
                      ))}
                    </dl>

                    <div className="mt-auto flex flex-wrap gap-3 pt-7">
                      <a
                        href={project.repo}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-2 rounded-md bg-ink px-5 py-3 text-small font-semibold text-paper transition-transform duration-200 hover:-translate-y-0.5"
                      >
                        View repository
                        <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                      </a>
                      {project.guide ? (
                        <Link
                          href={project.guide.href}
                          className="inline-flex items-center gap-2 rounded-md border border-line px-5 py-3 text-small font-semibold text-ink transition-colors duration-200 hover:border-ink"
                        >
                          {project.guide.label}
                        </Link>
                      ) : null}
                    </div>
                  </Card>
                </Reveal>
              ))}
            </div>

            <Reveal className="mt-14">
              <p className="max-w-[70ch] text-small leading-6 text-ink-2">
                Prefer a guided tour?{" "}
                <Link
                  href="/insights"
                  className="border-b border-line text-ink hover:border-green hover:text-green"
                >
                  Read the engineering insights
                </Link>{" "}
                — practical notes from the same systems.
              </p>
            </Reveal>
          </Container>
        </section>
      </main>
      <SiteFooter />
    </>
  );
}
