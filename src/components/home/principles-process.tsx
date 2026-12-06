import { Container } from "@/components/site/container";
import { Kicker } from "@/components/site/kicker";
import { Reveal } from "@/components/site/reveal";
import { SectionHeading } from "@/components/site/section-heading";

/**
 * Locked principle statements — verbatim existing/locked copy only:
 * footer line (plan §e.2), "Full ownership, no templates." (metadata
 * description), and the don't-do list (plan §e.2).
 */
const PRINCIPLES = [
  {
    title: "Humans own the outcome",
    body: "We engineer with AI tools. Humans own the architecture, the review, and the outcome.",
  },
  {
    title: "Full ownership",
    body: "Full ownership, no templates.",
  },
  {
    title: "Don't do",
    body: "Template resells · logo-only projects · ad-spend management · crypto builds.",
  },
] as const;

/** Process stages — copy unchanged from the legacy ProcessStages strip. */
const STAGES = [
  {
    number: "01",
    title: "Discover",
    subtitle: "Audit & map",
    description:
      "Audit the current stack, conversion path, automation gaps, and delivery constraints before changing code.",
  },
  {
    number: "02",
    title: "Build",
    subtitle: "Architecture & code",
    description:
      "Engineer the smallest responsible solution around your business logic, data, and existing integrations.",
  },
  {
    number: "03",
    title: "Deploy",
    subtitle: "Ship & validate",
    description:
      "Release through controlled environments with testing, monitoring, documentation, and a clear rollback path.",
  },
  {
    number: "04",
    title: "Optimize",
    subtitle: "Measure & tune",
    description:
      "Measure conversion, reliability, performance, and lead quality, then improve what the evidence supports.",
  },
] as const;

/**
 * 5 · PRINCIPLES + PROCESS (plan §3 / M10): dense two-column grid with
 * staggered card reveals. Principles are locked/existing statements; the
 * process rail folds the four stages of /process.
 */
export function PrinciplesProcess() {
  return (
    <section
      aria-label="Principles and process"
      className="border-b border-line py-24"
    >
      <Container>
        <Reveal>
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
