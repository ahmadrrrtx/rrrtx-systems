import { Container } from "@/components/site/container";
import { Reveal } from "@/components/site/reveal";
import { StatCounter } from "@/components/motion/stat-counter";

/**
 * 6 · STAT COUNTERS (plan §3 / M6): the locked triple 15000+ · $7 · 4 with
 * labels taken verbatim from the locked proof strip (orders / agent in
 * production / shipped systems). "(brand-reported)" stays always visible;
 * figures never invented (plan §e.2).
 */
export function StatsSection() {
  return (
    <section
      aria-label="Stats"
      className="border-b border-line py-24"
    >
      <Container>
        <h2 className="sr-only">Stats</h2>
        <div className="grid gap-12 sm:grid-cols-3">
          <Reveal>
            <StatCounter
              value={15000}
              suffix="+"
              compact
              label="orders"
              caveat="(brand-reported)"
            />
          </Reveal>
          <Reveal delay={0.07}>
            <StatCounter
              value={7}
              prefix="$"
              suffix="/mo"
              label="agent in production"
            />
          </Reveal>
          <Reveal delay={0.14}>
            <StatCounter value={4} label="shipped systems" />
          </Reveal>
        </div>
      </Container>
    </section>
  );
}
