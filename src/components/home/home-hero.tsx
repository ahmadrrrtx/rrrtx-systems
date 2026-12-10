import { Button } from "@/components/site/button";
import { Container } from "@/components/site/container";
import { Kicker } from "@/components/site/kicker";
import { HeroStage, HeroEffects, Magnetic } from "@/components/home/hero-stage";
import { LiveSystemPoster } from "@/components/home/live-system-poster";

/**
 * Locked proof strip (task §F) — three balanced stat blocks: each stat is
 * one flex unit (green number + label together), wrap happens between
 * stats only; at ≥1024 the stat line holds unbroken (lg:whitespace-nowrap),
 * below that it wraps inside its own block to avoid overflow at 390px.
 * Mono 13px, 1px top line, 22px vertical padding.
 */
function ProofStrip() {
  return (
    <p
      className="flex flex-wrap items-baseline gap-x-6 gap-y-1 border-t border-line py-[22px] font-mono text-[13px] leading-[1.6] text-ink-2"
      aria-label="Proof: 15K+ orders on a storefront we built brand-reported, $7 per month AI agent in production, 4 shipped systems source-linked"
    >
      <span className="min-w-0 lg:whitespace-nowrap">
        <span className="text-green">15K+</span> orders on a storefront we built
        (brand-reported)
      </span>
      <span className="min-w-0 lg:whitespace-nowrap">
        {" · "}
        <span className="text-green">$7/mo</span> AI agent in production
      </span>
      <span className="min-w-0 lg:whitespace-nowrap">
        {" · "}
        <span className="text-green">4</span> shipped systems, source-linked
      </span>
    </p>
  );
}

/**
 * Two concentric depth arcs behind the stage — ink @3%, static, decorative.
 * viewBox matches the poster's 4:3 so the arcs track the stage box.
 */
function DepthArcs() {
  return (
    <svg
      viewBox="0 0 640 480"
      fill="none"
      aria-hidden="true"
      focusable="false"
      className="pointer-events-none absolute -inset-[6%] h-[112%] w-[112%] text-ink"
    >
      <circle
        cx="320"
        cy="240"
        r="196"
        stroke="currentColor"
        strokeOpacity="0.03"
        strokeWidth="1.5"
        strokeDasharray="430 90"
        strokeDashoffset="60"
      />
      <circle
        cx="320"
        cy="240"
        r="262"
        stroke="currentColor"
        strokeOpacity="0.03"
        strokeWidth="1.5"
        strokeDasharray="560 140"
        strokeDashoffset="210"
      />
    </svg>
  );
}

/**
 * 1 · HERO v2 — "The Live System" (docs/CHAPTERS-PLAN.md §C).
 *
 * Grid: ≥768 the exact 55/45 split (text+proof left, stage right, stage
 * lifted alongside the headline); <768 a single column in task order — kicker → H1 →
 * sub → CTAs → STAGE → proof — with a 48px rhythm and no dead gaps.
 * Top-anchored at 96px max so the nav→kicker void stays gone; the SCROLL
 * cue keeps the tail. Ambient: dot grid (section-wide) + depth arcs
 * (behind stage). Entrance stays CSS-only; the card transition and verb
 * sync live in the client chrome. `.hero-scope` = task hexes, hero subtree only (D1).
 */
export function HomeHero() {
  return (
    <section
      aria-label="Introduction"
      className="hero-scope relative overflow-hidden border-b border-line"
    >
      <div className="hero-dotgrid" aria-hidden="true" />
      <Container className="relative z-10 flex min-h-[calc(100svh-4rem)] flex-col justify-start pt-24 pb-28">
        <div className="hero-inner grid gap-12 md:grid-cols-[55fr_45fr] md:gap-x-12 md:gap-y-8">
          {/* Text block: kicker → H1 → sub → CTAs (order top on mobile) */}
          <div className="flex flex-col gap-12 md:col-start-1 md:row-start-1 md:gap-7">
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
            <h1 className="text-[clamp(44px,5.28vw,76px)] font-extrabold leading-[1.02] tracking-[-0.02em]">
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
          </div>

          {/* Stage cell: depth arcs behind. Owner review: lift the R to sit
              alongside the headline instead of centering against the proof.
              DOM order (text → stage → proof) keeps the mobile order. */}
          <div className="relative md:col-start-2 md:row-span-2 md:row-start-1 md:mt-8 md:self-start lg:mt-0">
            <DepthArcs />
            {/* The same approved mark, outlined only. The stage composes its
                bounded pointer and scroll offsets after the critical paint. */}
            <svg className="hero-outline-mark" data-hero-outline viewBox="0 0 48 48" fill="none" aria-hidden="true" focusable="false">
              <path d="M4 8 L10.57 15.16 L28.73 15.35 L29.89 17.87 L27.57 20 L32.6 25.03 L37.24 19.61 L36.85 13.03 L32.02 8.39 Z M14.05 17.67 L35.11 39.15 L43.81 39.15 L22.74 17.67 Z M11.92 21.16 L12.12 40.51 L22.55 31.8 Z" stroke="currentColor" strokeWidth=".12" />
            </svg>
            <HeroStage poster={<LiveSystemPoster />} />
          </div>

          {/* Proof: after the stage on mobile, bottom of the left column ≥768 */}
          <div className="hero-fade hero-fade-4 md:col-start-1 md:row-start-2">
            <ProofStrip />
          </div>
        </div>

        <HeroEffects />
      </Container>
    </section>
  );
}
