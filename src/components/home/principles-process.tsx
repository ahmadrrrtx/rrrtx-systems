import { Container } from "@/components/site/container";
import { Kicker } from "@/components/site/kicker";
import { Reveal } from "@/components/site/reveal";
import { SectionHeading } from "@/components/site/section-heading";
import { PROCESS_STAGES as STAGES } from "@/lib/process-stages";

/** Homepage-only principles; the exclusions remain under the two doors. */
const PRINCIPLES = [
  {
    title: "Own everything",
    body: "You own the code, the domain, the data, and the decisions — not a rented black box.",
  },
  {
    title: "Smallest responsible build",
    body: "Start with the smallest useful system that is secure, maintainable, and ready to grow.",
  },
  {
    title: "Evidence over opinion",
    body: "Use real constraints, working prototypes, and measured results to guide the next decision.",
  },
  {
    title: "Ship, then measure",
    body: "Launch with a clear purpose, observe what happens, and improve from what we learn.",
  },
] as const;

/**
 * 5 · PRINCIPLES + PROCESS (plan §3 / M10): dense two-column grid with
 * staggered card reveals. The process rail folds the four stages of /process.
 */
export function PrinciplesProcess() {
  return (
    <section
      aria-label="Principles and process"
      className="border-b border-line py-24"
    >
      <Container>
        <Reveal>
          <Kicker className="mb-4">04 — PRINCIPLES &amp; PROCESS</Kicker>
          <SectionHeading className="max-w-[20ch]">
            From Problem to Production
          </SectionHeading>
        </Reveal>

        <div className="mt-12 grid gap-14 lg:grid-cols-[5fr_7fr] lg:gap-16">
          <div>
            <Reveal>
              <Kicker className="mb-6">Principles</Kicker>
            </Reveal>
            <ul className="flex flex-col gap-8">
              {PRINCIPLES.map((principle, index) => (
                <li key={principle.title} className="border-t border-line pt-6">
                  <Reveal delay={index * 0.07}>
                    <p className="font-mono text-label text-green">
                      {String(index + 1).padStart(2, "0")}
                    </p>
                    <h3 className="mt-2 text-h3 font-bold tracking-tight">
                      {principle.title}
                    </h3>
                    <p className="mt-2 max-w-[46ch] text-body text-ink-2">
                      {principle.body}
                    </p>
                  </Reveal>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <Reveal>
              <Kicker className="mb-6">Process</Kicker>
            </Reveal>
            <ol className="flex flex-col">
              {STAGES.map((stage, index) => (
                <li
                  key={stage.number}
                  className="border-t border-line py-6"
                >
                  <Reveal
                    delay={index * 0.07}
                    className="grid grid-cols-[auto_1fr] gap-x-6 gap-y-1"
                  >
                    <span className="font-mono text-label text-ink-2">
                      {stage.number}
                    </span>
                    <div>
                      <div className="flex flex-wrap items-baseline gap-x-3">
                        <h3 className="text-body font-bold text-ink">
                          {stage.title}
                        </h3>
                        <span className="font-mono text-label uppercase tracking-[0.08em] text-green">
                          {stage.subtitle}
                        </span>
                      </div>
                      <p className="mt-1 max-w-[54ch] text-small text-ink-2">
                        {stage.description}
                      </p>
                    </div>
                  </Reveal>
                </li>
              ))}
            </ol>
          </div>
        </div>
      </Container>
    </section>
  );
}
