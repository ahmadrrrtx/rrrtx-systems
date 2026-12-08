import { Button } from "@/components/site/button";
import { Container } from "@/components/site/container";
import { Kicker } from "@/components/site/kicker";
import { LineMaskHeadline } from "@/components/motion/line-mask-headline";
import { SystemScene } from "@/components/home/system-scene";

/** Locked proof strip (plan §e.2) — verbatim, always visible. */
function ProofStrip() {
  return (
    <p
      className="font-mono text-small text-ink-2"
      aria-label="Proof: 15K+ orders brand-reported, $7 per month agent in production, 4 shipped systems"
    >
      15K+ orders (brand-reported) · $7/mo agent in production · 4 shipped
      systems
    </p>
  );
}

/**
 * 1 · HERO (plan §3 + P7 research, docs/RESEARCH-visual-2026-12.md §5):
 * editorial split — locked type stack left on empty paper, "System Core" 3D
 * scene full-bleed right (live WebGL with SVG blueprint poster fallback).
 * Line-mask reveal (M2), kicker + sub + CTAs after, mono proof strip.
 * Light hero, one dominant integrated visual, one primary CTA pair.
 */
export function HomeHero() {
  return (
    <section aria-label="Introduction" className="relative overflow-hidden border-b border-line">
      <SystemScene />
      <Container className="relative z-10 flex min-h-[calc(100svh-4rem)] flex-col justify-center gap-7 py-20">
        <div className="flex flex-col gap-7 lg:max-w-[54%]">
          <Kicker>Engineering studio</Kicker>
          <LineMaskHeadline
            as="h1"
            text="Systems that answer, book, and sell."
            className="max-w-[15ch] text-balance text-display font-extrabold leading-[1.03] tracking-tight"
          />
          <p className="max-w-[54ch] text-lead text-ink-2">
            RRRTX Systems builds custom websites and online stores, AI
            assistants, and workflow automations for businesses that want to
            sell more online and stop doing repetitive work by hand. Full
            ownership, no templates.
          </p>
          <div className="flex flex-wrap items-center gap-3">
            <Button href="/contact">Start a project</Button>
            <Button href="#work" variant="ghost">
              See selected work
            </Button>
          </div>
          <ProofStrip />
        </div>
      </Container>
    </section>
  );
}
