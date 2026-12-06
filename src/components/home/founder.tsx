import { Container } from "@/components/site/container";
import { Kicker } from "@/components/site/kicker";
import { LinkUnderline } from "@/components/site/link-underline";
import { Reveal } from "@/components/site/reveal";
import { SectionHeading } from "@/components/site/section-heading";

/**
 * 7 · FOUNDER (plan §3 / M7–M10 dense grid): locked facts only —
 * Muhammad Ahmad, 18, Punjab PK → XR, "Based in Punjab, serving worldwide."
 * Typographic section; no portrait (no approved photography exists).
 */
export function FounderSection() {
  return (
    <section aria-label="Founder" className="border-b border-line py-24">
      <Container>
        <div className="grid gap-12 lg:grid-cols-[5fr_7fr] lg:gap-16">
          <div>
            <Reveal>
              <Kicker className="mb-3">Founder</Kicker>
              <SectionHeading>Muhammad Ahmad</SectionHeading>
            </Reveal>
          </div>

          <div className="flex flex-col gap-8">
            <Reveal>
              <p className="max-w-[46ch] text-lead text-ink-2">
                Based in Punjab, serving worldwide.
              </p>
            </Reveal>

            <Reveal delay={0.07}>
              <dl className="grid grid-cols-2 gap-px overflow-hidden rounded-md border border-line bg-line sm:grid-cols-3">
                <div className="flex flex-col gap-1 bg-paper p-6">
                  <dt className="font-mono text-label uppercase tracking-[0.08em] text-ink-2">
                    Age
                  </dt>
                  <dd className="font-mono text-h3 font-medium text-ink">18</dd>
                </div>
                <div className="flex flex-col gap-1 bg-paper p-6">
                  <dt className="font-mono text-label uppercase tracking-[0.08em] text-ink-2">
                    Based
                  </dt>
                  <dd className="font-mono text-h3 font-medium text-ink">
                    Punjab, PK
                  </dd>
                </div>
                <div className="flex flex-col gap-1 bg-paper p-6">
                  <dt className="font-mono text-label uppercase tracking-[0.08em] text-ink-2">
                    On GitHub
                  </dt>
                  <dd className="font-mono text-h3 font-medium text-ink">
                    <LinkUnderline
                      href="https://github.com/ahmadrrrtx/xr"
                      className="decoration-2"
                    >
                      XR
                    </LinkUnderline>
                  </dd>
                </div>
              </dl>
            </Reveal>
          </div>
        </div>
      </Container>
    </section>
  );
}
