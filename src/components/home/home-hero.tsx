import { Button } from "@/components/site/button";
import { Container } from "@/components/site/container";
import { Kicker } from "@/components/site/kicker";
import HeroLightsGL from "@/components/home/hero-lights-gl";
import { HeroEffects, Magnetic } from "@/components/home/hero-effects";
import HeroExit from "@/components/home/hero-exit";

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
 * The network scaffold — fine dotted paths and small nodes behind the
 * light field: the technical geometry that holds the composition
 * together. Static, decorative.
 */
function HeroNetwork() {
  return (
    <svg
      viewBox="0 0 1200 720"
      fill="none"
      aria-hidden="true"
      focusable="false"
      className="hero-network pointer-events-none absolute inset-0 h-full w-full"
    >
      <g stroke="#101210" strokeOpacity="0.16" strokeWidth="1" strokeDasharray="1 7">
        <path d="M60 132 L300 132 L382 214" />
        <path d="M1140 132 L900 132 L818 214" />
        <path d="M60 588 L300 588 L382 506" />
        <path d="M1140 588 L900 588 L818 506" />
        <path d="M264 300 L264 420" />
        <path d="M936 300 L936 420" />
        {/* full-field rails — the living scaffold spans the whole hero */}
        <path d="M60 214 H1140" />
        <path d="M60 506 H1140" />
      </g>
      <g fill="#101210" fillOpacity="0.2" className="net-nodes">
        <rect x="297" y="129" width="6" height="6" />
        <rect x="897" y="129" width="6" height="6" />
        <rect x="297" y="585" width="6" height="6" />
        <rect x="897" y="585" width="6" height="6" />
        <rect x="177" y="211" width="6" height="6" />
        <rect x="1017" y="503" width="6" height="6" />
      </g>
      <g stroke="#00a862" strokeOpacity="0.35" strokeWidth="1.2">
        <path d="M378 214 h10" strokeLinecap="round" />
        <path d="M812 214 h10" strokeLinecap="round" />
        <path d="M378 506 h10" strokeLinecap="round" />
        <path d="M812 506 h10" strokeLinecap="round" />
      </g>
      {/* live energy: small sparks gliding along the scaffold */}
      <g className="net-dots">
        <circle r="2.6" fill="#00b368" fillOpacity="0.85">
          <animateMotion dur="14s" repeatCount="indefinite" path="M60 132 L300 132 L382 214" />
        </circle>
        <circle r="2.6" fill="#00b368" fillOpacity="0.85">
          <animateMotion dur="16s" begin="-6s" repeatCount="indefinite" path="M1140 132 L900 132 L818 214" />
        </circle>
        <circle r="2.2" fill="#00c271" fillOpacity="0.7">
          <animateMotion dur="18s" begin="-3s" repeatCount="indefinite" path="M60 588 L300 588 L382 506" />
        </circle>
        <circle r="2.2" fill="#00c271" fillOpacity="0.7">
          <animateMotion dur="15s" begin="-10s" repeatCount="indefinite" path="M1140 588 L900 588 L818 506" />
        </circle>
        <circle r="2" fill="#00b368" fillOpacity="0.6">
          <animateMotion dur="11s" begin="-4s" repeatCount="indefinite" path="M264 300 L264 420" />
        </circle>
        <circle r="2" fill="#00b368" fillOpacity="0.6">
          <animateMotion dur="12s" begin="-8s" repeatCount="indefinite" path="M936 300 L936 420" />
        </circle>
        <circle r="2.4" fill="#00b368" fillOpacity="0.7">
          <animateMotion dur="17s" begin="-5s" repeatCount="indefinite" path="M60 214 H1140" />
        </circle>
        <circle r="2.4" fill="#00c271" fillOpacity="0.6">
          <animateMotion dur="13s" begin="-9s" repeatCount="indefinite" path="M1140 506 H60" />
        </circle>
      </g>
    </svg>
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
 * ink→emerald face on top, a glassy sheen across the facets, contact
 * shadow below. The light field converges into the calm eye behind it.
 * (aria-hidden: the wordmark in the header already names the brand.)
 */
function CenterMark() {
  return (
    <div className="hero-core" aria-hidden="true">
      <div className="hero-core-float">
        <svg viewBox="0 0 48 48" className="hero-core-mark" focusable="false">
          <defs>
            <linearGradient id="core-face" x1="0.08" y1="0" x2="0.78" y2="1">
              <stop offset="0" stopColor="#0f8f60" />
              <stop offset="0.55" stopColor="#0a5238" />
              <stop offset="1" stopColor="#052a1e" />
            </linearGradient>
            <linearGradient id="core-sheen" x1="0.05" y1="0" x2="0.55" y2="0.9">
              <stop offset="0" stopColor="#eafff5" stopOpacity="0.5" />
              <stop offset="0.42" stopColor="#eafff5" stopOpacity="0.1" />
              <stop offset="1" stopColor="#eafff5" stopOpacity="0" />
            </linearGradient>
            <mask id="core-mask">
              <g fill="#fff">
                <path d="M4 8 L10.57 15.16 L28.73 15.35 L29.89 17.87 L27.57 20 L32.6 25.03 L37.24 19.61 L36.85 13.03 L32.02 8.39 Z" />
                <path d="M14.05 17.67 L35.11 39.15 L43.81 39.15 L22.74 17.67 Z" />
                <path d="M11.92 21.16 L12.12 40.51 L22.55 31.8 Z" />
              </g>
            </mask>
          </defs>
          {/* dark depth edge — the shadow side */}
          <g transform="translate(1.1 1.5)" fill="#04231a" opacity="0.55">
            <path d="M4 8 L10.57 15.16 L28.73 15.35 L29.89 17.87 L27.57 20 L32.6 25.03 L37.24 19.61 L36.85 13.03 L32.02 8.39 Z" />
            <path d="M14.05 17.67 L35.11 39.15 L43.81 39.15 L22.74 17.67 Z" />
            <path d="M11.92 21.16 L12.12 40.51 L22.55 31.8 Z" />
          </g>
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
          {/* glassy sheen across the facets — slides toward the cursor */}
          <rect className="hero-core-sheen" x="0" y="0" width="48" height="48" fill="url(#core-sheen)" mask="url(#core-mask)" />
        </svg>
        <div className="hero-core-shadow" />
      </div>
      <div className="hero-signal-rings" aria-hidden="true"><i /><i /></div>
      <DepthArcs />
    </div>
  );
}

/**
 * 1 · HERO v4 — "The Living Light Field".
 *
 * The original R anchors the centre of a living emerald light field
 * (HeroLightsGL): silk ribbons with hot white-green cores converge into a
 * calm eye around it, a vertical filament runs top to bottom through the
 * mark, and the network scaffold holds the composition. The copy panel's
 * zone is kept clear of the glow (the shader retreats behind it); the
 * chip + CTA pair anchor the opposite side; the locked proof strip holds
 * the baseline. On scroll everything compresses into one filament that
 * travels down and powers the next chapter.
 *
 * Mobile (<768): copy panel first, then CTAs, then the mark+light field
 * in the open band above the proof strip (DOM order = reading order).
 */
export function HomeHero() {
  return (
    <div className="hero-tilt-frame">
      <div className="hero-lift-shadow" aria-hidden="true" />
      <HeroExit />
    <section
      aria-label="Introduction"
      className="hero-scope relative overflow-hidden border-b border-line"
    >
      <div className="hero-dotgrid" aria-hidden="true" />
      <HeroLightsGL />
      <HeroNetwork />
      {/* the filament's crown — rides the mark's centre */}
      <div className="hero-filament-crown" aria-hidden="true" />
      <CenterMark />
      <Container className="relative z-10 flex min-h-[calc(100svh-1.5rem)] flex-col pt-24 pb-10">
        <div className="hero-layout flex flex-1 flex-col gap-10 md:grid md:grid-cols-2 md:grid-rows-[auto_1fr_auto] md:gap-x-8">
          {/* Copy card — bottom-right rail, compact; the mark owns the
              centre stage. Line-breaks and words are locked verbatim. */}
          <div className="hero-copy-panel hero-fade hero-fade-1 md:col-start-2 md:row-start-3 md:self-end md:ml-auto">
            <div className="hero-fade hero-fade-1 flex flex-wrap items-center justify-between gap-3">
              <Kicker>ENGINEERING STUDIO · PUNJAB → WORLDWIDE</Kicker>
            </div>

            {/* H1: three controlled line-blocks, no orphans, verbs wired.
                The words answer in step with the light pulses (hero:verb). */}
            <h1 className="hero-headline text-[clamp(40px,4.1vw,56px)] font-extrabold leading-[1.04] tracking-[-0.025em]">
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

            <p className="hero-sub hero-fade hero-fade-2 max-w-[50ch] text-[16px] leading-[1.6] text-ink-2">
              We build the websites, stores, and AI agents that run your
              business&apos;s front line — engineered from scratch, proven with
              shipped work, and owned by you. Every line of code.
            </p>
          </div>

          {/* CTA pair — bottom-left rail, opposite the card */}
          <div className="hero-cta-col hero-fade hero-fade-3 md:col-start-1 md:row-start-3 md:self-end">
            <span className="inline-flex items-center gap-2 rounded-full border border-line bg-paper-2 px-3 py-1 font-mono text-[11px] uppercase tracking-[0.06em] text-ink-2">
              <span
                className="chip-dot h-1.5 w-1.5 rounded-full bg-green"
                aria-hidden="true"
              />
              Accepting engagements
            </span>
            <div className="mt-5 flex flex-wrap items-center gap-3">
              <Magnetic>
                <Button href="/contact">
                  Start a project
                  <svg viewBox="0 0 16 16" className="ml-1.5 h-3.5 w-3.5" fill="none" aria-hidden="true">
                    <path d="M2.5 8h10M9 4.5 12.5 8 9 11.5" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                </Button>
              </Magnetic>
              <Button href="/work" variant="ghost" className="border-ink">
                See the work
                <svg viewBox="0 0 16 16" className="ml-1.5 h-3 w-3" fill="currentColor" aria-hidden="true">
                  <path d="M5 3.5v9l7-4.5-7-4.5Z" />
                </svg>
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
    </div>
  );
}
