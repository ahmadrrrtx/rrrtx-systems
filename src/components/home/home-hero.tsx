import { Button } from "@/components/site/button";
import { Container } from "@/components/site/container";
import { Kicker } from "@/components/site/kicker";
import { HeroStage, HeroEffects, Magnetic } from "@/components/home/hero-stage";

/**
 * Locked proof strip (HERO-PLAN §2, task exact) — mono 13px ink-2 with the
 * three green numbers, 1px line top border + 22px vertical padding.
 */
function ProofStrip() {
  return (
    <p
      className="border-t border-line py-[22px] font-mono text-[13px] leading-[1.6] text-ink-2"
      aria-label="Proof: 15K+ orders on a storefront we built brand-reported, $7 per month AI agent in production, 4 shipped systems source-linked"
    >
      <span className="text-green">15K+</span> orders on a storefront we built
      (brand-reported) · <span className="text-green">$7/mo</span> AI agent in
      production · <span className="text-green">4</span> shipped systems,
      source-linked
    </p>
  );
}

/**
 * 1 · HERO — "The Live System" (docs/HERO-PLAN.md, task §2).
 *
 * Asymmetric split ≥1024 (55% type / 45% stage), stage below text 768–1023
 * (320px, poster-only), poster 260px below text on mobile. Kicker row with
 * availability chip → three controlled H1 line-blocks (verbs carry
 * data-verb for the scene sync) → exact sub → CTA pair (magnetic primary)
 * → proof strip. Entrance is CSS-only (SSR-safe, LCP-safe); the scroll cue
 * and verb listener live in the client chrome. `.hero-scope` applies the
 * task's hexes to this subtree only (owner decision D1).
 */
export function HomeHero() {
  return (
    <section
      aria-label="Introduction"
      className="hero-scope relative overflow-hidden border-b border-line"
    >
      <Container className="relative flex min-h-[calc(100svh-4rem)] flex-col justify-center gap-10 py-20">
        <div className="grid gap-10 lg:grid-cols-[55fr_45fr] lg:items-center lg:gap-12">
          <div className="flex flex-col gap-7">
            {/* Kicker row: label left, availability chip right */}
            <div className="hero-fade hero-fade-1 flex flex-wrap items-center justify-between gap-3">
              <Kicker>ENGINEERING STUDIO · PUNJAB → WORLDWIDE</Kicker>
              <span className="inline-flex items-center gap-2 rounded-full border border-line bg-paper-2 px-3 py-1 font-mono text-[11px] uppercase tracking-[0.06em] text-ink-2">
                <span
                  className="chip-dot h-1.5 w-1.5 rounded-full bg-green"
                  aria-hidden="true"
                />
                Accepting engagements
              </span>
            </div>

            {/* H1: three controlled line-blocks, no orphans, verbs wired */}
            <h1 className="text-[clamp(44px,6vw,76px)] font-extrabold leading-[1.02] tracking-[-0.02em]">
              {/* Trailing {" "} keeps the concatenated text (screen readers,
                  toContainText) identical to the spoken headline. */}
              <span className="hero-line hero-line-1 block">Systems that{" "}</span>
              <span className="hero-line hero-line-2 block">
                <span data-verb="answer">answer</span>, <span data-verb="book">book</span>,{" "}
              </span>
              <span className="hero-line hero-line-3 block">
                and <span data-verb="sell">sell</span>.
              </span>
            </h1>

            <p className="hero-fade hero-fade-2 max-w-[60ch] text-[19px] leading-[1.65] text-ink-2">
              We build the websites, stores, and AI agents that run your
              business&apos;s front line — engineered from scratch, proven with
              shipped work, and owned by you. Every line of code.
            </p>

            <div className="hero-fade hero-fade-3 flex flex-wrap items-center gap-3">
              <Magnetic>
                <Button href="/contact">Start a project</Button>
              </Magnetic>
              <Button href="/work" variant="ghost" className="border-ink">
                See the work
              </Button>
            </div>

            <div className="hero-fade hero-fade-4">
              <ProofStrip />
            </div>
          </div>

          <HeroStage />
        </div>

        <HeroEffects />
      </Container>
    </section>
  );
}
