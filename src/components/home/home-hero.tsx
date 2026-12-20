import { Button } from "@/components/site/button";
import { Container } from "@/components/site/container";
import { Kicker } from "@/components/site/kicker";
import HeroLights from "@/components/home/hero-lights";
import { HeroEffects, Magnetic } from "@/components/home/hero-effects";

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
      className="hero-proof-strip flex flex-wrap items-baseline gap-x-6 gap-y-1 border-t border-line py-[22px] font-mono text-[13px] leading-[1.6] text-ink-2"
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
 * Concentric depth arcs around the central mark — ink base + slow-orbiting
 * neon signal arc. Decorative only. (Named DepthArcs by the approved
 * hero structure.)
 */
function DepthArcs() {
  return (
    <svg
      viewBox="0 0 480 480"
      fill="none"
      aria-hidden="true"
      focusable="false"
      className="hero-arcs pointer-events-none absolute -inset-[24%] h-[148%] w-[148%] text-ink"
    >
      <circle
        cx="240"
        cy="240"
        r="150"
        stroke="currentColor"
        strokeOpacity="0.06"
        strokeWidth="1.5"
        strokeDasharray="330 80"
        strokeDashoffset="60"
      />
      <circle
        cx="240"
        cy="240"
        r="196"
        stroke="currentColor"
        strokeOpacity="0.05"
        strokeWidth="1.5"
        strokeDasharray="430 110"
        strokeDashoffset="210"
      />
      <g className="hero-arcs-neon">
        <circle
          cx="240"
          cy="240"
          r="172"
          stroke="#00e07a"
          strokeOpacity="0.26"
          strokeWidth="1.5"
          strokeDasharray="150 930"
          strokeDashoffset="0"
          strokeLinecap="round"
        />
        <circle
          cx="240"
          cy="240"
          r="172"
          stroke="#00e07a"
          strokeOpacity="0.09"
          strokeWidth="6"
          strokeDasharray="150 930"
          strokeDashoffset="0"
          strokeLinecap="round"
        />
      </g>
      <circle
        cx="240"
        cy="240"
        r="112"
        stroke="#00e07a"
        strokeOpacity="0.12"
        strokeWidth="1"
        strokeDasharray="100 600"
        strokeDashoffset="300"
        strokeLinecap="round"
      />
    </svg>
  );
}

/**
 * The central mark — the original RRRTX R (public/brand/mark.svg, verbatim
 * silhouette) as the hero's visual anchor: a lit emerald edge behind, the
 * ink→emerald face on top, contact shadow below. The light system
 * converges into the calm eye behind it. (aria-hidden: the wordmark in the
 * header already names the brand.)
 */
function CenterMark() {
  return (
    <div className="hero-core" aria-hidden="true">
      <div className="hero-core-float">
        <svg viewBox="0 0 48 48" className="hero-core-mark" focusable="false">
          <defs>
            <linearGradient id="core-face" x1="0.08" y1="0" x2="0.78" y2="1">
              <stop offset="0" stopColor="#13a06c" />
              <stop offset="1" stopColor="#0a4d3a" />
            </linearGradient>
          </defs>
          {/* lit edge peeking out behind the top-left */}
          <g transform="translate(-1.5 -1.8)" fill="#2fe89b" opacity="0.9">
            <path d="M4 8 L10.57 15.16 L28.73 15.35 L29.89 17.87 L27.57 20 L32.6 25.03 L37.24 19.61 L36.85 13.03 L32.02 8.39 Z" />
            <path d="M14.05 17.67 L35.11 39.15 L43.81 39.15 L22.74 17.67 Z" />
            <path d="M11.92 21.16 L12.12 40.51 L22.55 31.8 Z" />
          </g>
          {/* the face */}
          <g fill="url(#core-face)">
            <path d="M4 8 L10.57 15.16 L28.73 15.35 L29.89 17.87 L27.57 20 L32.6 25.03 L37.24 19.61 L36.85 13.03 L32.02 8.39 Z" />
            <path d="M14.05 17.67 L35.11 39.15 L43.81 39.15 L22.74 17.67 Z" />
            <path d="M11.92 21.16 L12.12 40.51 L22.55 31.8 Z" />
          </g>
        </svg>
        <div className="hero-core-shadow" />
      </div>
      <div className="hero-signal-rings" aria-hidden="true"><i /><i /></div>
      <DepthArcs />
    </div>
  );
}

/**
 * 1 · HERO v3 — "The Light System".
 *
 * The original R sits at the centre of the hero as the visual anchor; two
 * mirrored emerald ribbon systems (HeroLights) enter from the edges and
 * converge into a calm eye around it. The copy lives in a translucent
 * panel on the right; the availability chip and CTA pair anchor the left;
 * the locked proof strip holds the baseline. On scroll the ribbons
 * compress into one filament that travels down and powers the next
 * chapter. `.hero-scope` = task hexes, hero subtree only (D1).
 *
 * Mobile (<768): copy panel first, then CTAs, then the mark+lights in the
 * open band above the proof strip (DOM order = reading order).
 */
export function HomeHero() {
  return (
    <section
      aria-label="Introduction"
      className="hero-scope relative overflow-hidden border-b border-line"
    >
      <div className="hero-dotgrid" aria-hidden="true" />
      <HeroLights />
      <CenterMark />
      <Container className="relative z-10 flex min-h-[calc(100svh-4rem)] flex-col pt-24 pb-10">
        <div className="hero-layout flex flex-1 flex-col gap-10 md:grid md:grid-cols-[minmax(240px,0.9fr)_minmax(0,1.1fr)] md:items-center md:gap-x-8 lg:grid-cols-[minmax(300px,0.95fr)_minmax(0,1.05fr)] lg:gap-x-16">
          {/* Copy panel — right on desktop, first in reading order */}
          <div className="hero-copy-panel hero-fade hero-fade-1 md:col-start-2 md:row-start-1">
            <div className="hero-fade hero-fade-1 flex flex-wrap items-center justify-between gap-3">
              <Kicker>ENGINEERING STUDIO · PUNJAB → WORLDWIDE</Kicker>
            </div>

            {/* H1: three controlled line-blocks, no orphans, verbs wired.
                The words answer in step with the light pulses (hero:verb). */}
            <h1 className="hero-headline text-[clamp(42px,4.6vw,64px)] font-extrabold leading-[1.04] tracking-[-0.025em]">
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

            <p className="hero-fade hero-fade-2 max-w-[52ch] text-[17px] leading-[1.6] text-ink-2">
              We build the websites, stores, and AI agents that run your
              business&apos;s front line — engineered from scratch, proven with
              shipped work, and owned by you. Every line of code.
            </p>
          </div>

          {/* CTA column — left on desktop, supporting chip above the pair */}
          <div className="hero-cta-col hero-fade hero-fade-3 md:col-start-1 md:row-start-1">
            <span className="inline-flex items-center gap-2 rounded-full border border-line bg-paper-2 px-3 py-1 font-mono text-[11px] uppercase tracking-[0.06em] text-ink-2">
              <span
                className="chip-dot h-1.5 w-1.5 rounded-full bg-green"
                aria-hidden="true"
              />
              Accepting engagements
            </span>
            <div className="mt-5 flex flex-wrap items-center gap-3">
              <Magnetic>
                <Button href="/contact">Start a project</Button>
              </Magnetic>
              <Button href="/work" variant="ghost" className="border-ink">
                See the work
              </Button>
            </div>
          </div>
        </div>

        {/* Proof: the hero's architectural baseline */}
        <div className="hero-base hero-fade hero-fade-4">
          <ProofStrip />
        </div>

        <HeroEffects />
      </Container>
    </section>
  );
}
