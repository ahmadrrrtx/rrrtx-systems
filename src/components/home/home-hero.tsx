import Image from "next/image";
import { Button } from "@/components/site/button";
import { Container } from "@/components/site/container";
import { Kicker } from "@/components/site/kicker";
import { LineMaskHeadline } from "@/components/motion/line-mask-headline";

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
 * 1 · HERO (plan §3 + P7 research, docs/RESEARCH-visual-2026-12.md):
 * editorial split — locked type stack left, framed system-topology figure
 * right (generated abstract, brand tokens only). Line-mask reveal (M2),
 * kicker + sub + CTAs after, mono proof strip. Light hero, one visual,
 * one primary CTA pair — the research-aligned pattern for this brand.
 */
export function HomeHero() {
  return (
    <section aria-label="Introduction" className="border-b border-line">
      <Container className="flex min-h-[calc(100svh-4rem)] flex-col justify-center py-16 sm:py-20">
        <div className="grid items-center gap-10 lg:grid-cols-[1.1fr_0.9fr] lg:gap-14">
          <div className="flex flex-col gap-7">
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

          <figure className="relative m-0">
            <div className="overflow-hidden rounded-lg border border-line bg-paper-2">
              <Image
                src="/assets/home/hero-system.webp"
                alt="Abstract topology: three channels converge into one system, then branch into three outcomes."
                width={1536}
                height={1024}
                priority
                sizes="(max-width: 1024px) calc(100vw - 2.5rem), 44vw"
                className="h-auto w-full"
              />
            </div>
            <figcaption className="mt-3 flex items-center gap-3 font-mono text-label uppercase tracking-[0.08em] text-ink-2">
              <span className="text-green">Fig. 01</span>
              <span aria-hidden="true" className="h-px flex-1 bg-line" />
              <span>answer · book · sell</span>
            </figcaption>
          </figure>
        </div>
      </Container>
    </section>
  );
}
