import type { Metadata } from "next";
import { createMetadata } from "@/lib/seo";
import { SiteHeader } from "@/components/site/site-header";
import { SiteFooter } from "@/components/site/site-footer";
import { Container } from "@/components/site/container";
import { Button } from "@/components/site/button";
import { Kicker } from "@/components/site/kicker";
import { SectionHeading } from "@/components/site/section-heading";
import { Card } from "@/components/site/card";
import { LinkUnderline } from "@/components/site/link-underline";
import { Reveal } from "@/components/site/reveal";
import { Logo } from "@/components/site/logo";

export const metadata: Metadata = createMetadata({
    title: "Brand preview",
    description:
      "Internal preview of the brand foundation: tokens, type, primitives, and owner-provided logo assets.",
    path: "/preview",
    noIndex: true,
  });

const COLORS = [
  { name: "paper", hex: "#FAF9F7", className: "bg-paper border border-line" },
  { name: "paper-2", hex: "#F2F1ED", className: "bg-paper-2 border border-line" },
  { name: "ink", hex: "#101210", className: "bg-ink" },
  { name: "ink-2", hex: "#1B1E1B", className: "bg-ink-2" },
  { name: "line", hex: "#E4E3DF", className: "bg-line" },
  { name: "green", hex: "#0B7A55", className: "bg-green" },
  { name: "green-soft", hex: "#E2F0EA", className: "bg-green-soft border border-line" },
  { name: "green-dark", hex: "#34D399", className: "bg-green-dark" },
];

const TYPE_ROWS = [
  { label: "display · 800", cls: "text-display", sample: "Systems that answer" },
  { label: "h1 · 800", cls: "text-h1", sample: "Built to convert" },
  { label: "h2 · 700", cls: "text-h2", sample: "Selected work" },
  { label: "h3 · 700", cls: "text-h3", sample: "Front Desk" },
  { label: "lead · 400", cls: "text-lead", sample: "Supporting copy at lead size, 1.6 line-height." },
  { label: "body · 400", cls: "text-body", sample: "Body copy at 17px with comfortable reading rhythm." },
  { label: "label · mono 500", cls: "font-mono text-label uppercase tracking-[0.08em]", sample: "Kicker label" },
];

export default function PreviewPage() {
  return (
    <>
      <SiteHeader />
      <main id="main-content">
        {/* Hero */}
        <section className="border-b border-line py-20 md:py-28">
          <Container>
            <Kicker>Brand foundation · preview</Kicker>
            <SectionHeading as="h1" size="display" className="mt-5 max-w-3xl">
              Systems that answer, book, and sell.
            </SectionHeading>
            <p className="mt-6 max-w-2xl text-lead text-ink/70">
              15K+ orders (brand-reported) · $7/mo agent in production · 4 shipped
              systems
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Button href="/contact">Start a project</Button>
              <Button href="/work" variant="ghost">
                See the work
              </Button>
            </div>
          </Container>
        </section>

        {/* Buttons */}
        <section className="border-b border-line py-16">
          <Container>
            <Kicker>Components · button</Kicker>
            <div className="mt-6 flex flex-wrap items-center gap-4">
              <Button>Primary</Button>
              <Button variant="ghost">Ghost</Button>
              <div className="on-ink rounded-md p-3">
                <Button variant="on-ink">On ink</Button>
              </div>
              <Button size="sm">Small</Button>
              <Button disabled>Disabled</Button>
            </div>
          </Container>
        </section>

        {/* Type scale */}
        <section className="border-b border-line py-16">
          <Container>
            <Kicker>Type · Hanken Grotesk + JetBrains Mono</Kicker>
            <div className="mt-8 space-y-8">
              {TYPE_ROWS.map((row) => (
                <div key={row.label} className="grid gap-2 md:grid-cols-[180px_1fr] md:items-baseline">
                  <span className="font-mono text-label uppercase tracking-[0.08em] text-ink/60">
                    {row.label}
                  </span>
                  <p className={row.cls}>{row.sample}</p>
                </div>
              ))}
            </div>
          </Container>
        </section>

        {/* Color tokens */}
        <section className="border-b border-line py-16">
          <Container>
            <Kicker>Color tokens</Kicker>
            <ul className="mt-8 grid grid-cols-2 gap-4 sm:grid-cols-4">
              {COLORS.map((c) => (
                <li key={c.name}>
                  <div className={`h-20 rounded-md ${c.className}`} />
                  <p className="mt-2 font-mono text-label uppercase tracking-[0.08em]">
                    {c.name}
                  </p>
                  <p className="font-mono text-label text-ink/60">{c.hex}</p>
                </li>
              ))}
            </ul>
          </Container>
        </section>

        {/* Cards + links */}
        <section className="border-b border-line py-16">
          <Container>
            <Kicker>Components · card + link</Kicker>
            <div className="mt-8 grid gap-6 md:grid-cols-3">
              <Card>
                <h3 className="text-h3">Card title</h3>
                <p className="mt-3 text-body text-ink/70">
                  Flat card: 1px line border, 8px radius, hover border → ink.
                </p>
                <LinkUnderline href="/systems" className="mt-4 inline-block">
                  Underlined link
                </LinkUnderline>
              </Card>
              <Card>
                <h3 className="text-h3">Card title</h3>
                <p className="mt-3 text-body text-ink/70">
                  Body copy sits at text-body with a 1.65 line-height for reading
                  rhythm.
                </p>
                <LinkUnderline href="/work" className="mt-4 inline-block">
                  Another link
                </LinkUnderline>
              </Card>
              <Card>
                <h3 className="text-h3">Card title</h3>
                <p className="mt-3 text-body text-ink/70">
                  Cards stay flat — no gradients, no glass, no glow.
                </p>
                <LinkUnderline href="/pricing" className="mt-4 inline-block">
                  Third link
                </LinkUnderline>
              </Card>
            </div>
          </Container>
        </section>

        {/* Reveal */}
        <section className="border-b border-line py-16">
          <Container>
            <Kicker>Components · reveal (reduced-motion safe)</Kicker>
            <div className="mt-8 grid gap-6 md:grid-cols-3">
              {["First block fades up on scroll.", "Second block fades up on scroll.", "Third block fades up on scroll."].map(
                (text) => (
                  <Reveal key={text}>
                    <div className="rounded-md border border-line bg-paper-2 p-6 text-body">
                      {text}
                    </div>
                  </Reveal>
                ),
              )}
            </div>
          </Container>
        </section>

        {/* Assets */}
        <section className="border-b border-line py-16">
          <Container>
            <Kicker>Owner-provided assets</Kicker>
            <div className="mt-8 flex flex-wrap items-end gap-10">
              <div>
                <Logo />
                <p className="mt-3 font-mono text-label uppercase tracking-[0.08em] text-ink/60">
                  logo.svg
                </p>
              </div>
              <div className="on-ink rounded-md p-5">
                <Logo variant="dark" />
              </div>
              <div>
                <Logo variant="mark" className="h-16 w-16" />
                <p className="mt-3 font-mono text-label uppercase tracking-[0.08em] text-ink/60">
                  favicon tile
                </p>
              </div>
              <div>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src="/brand/apple-touch-icon.png"
                  alt="Apple touch icon"
                  width={80}
                  height={80}
                  className="h-20 w-20 rounded-[18%]"
                />
                <p className="mt-3 font-mono text-label uppercase tracking-[0.08em] text-ink/60">
                  apple-touch
                </p>
              </div>
            </div>
          </Container>
        </section>

        {/* Dark band */}
        <section className="on-ink py-20">
          <Container>
            <Kicker className="text-green-dark">
              Dark ink section
            </Kicker>
            <SectionHeading className="mt-5 max-w-2xl text-paper">
              We engineer with AI tools. Humans own the architecture, the review,
              and the outcome.
            </SectionHeading>
            <div className="mt-8 flex flex-wrap gap-3">
              <Button variant="on-ink" href="/contact">
                Start a project
              </Button>
              <Button variant="ghost" href="/pricing" className="border-line-ink text-paper hover:border-paper">
                See pricing
              </Button>
            </div>
          </Container>
        </section>
      </main>
      <SiteFooter />
    </>
  );
}
