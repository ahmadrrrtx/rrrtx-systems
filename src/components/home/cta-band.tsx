import { Button } from "@/components/site/button";
import { Container } from "@/components/site/container";
import { Kicker } from "@/components/site/kicker";
import { SectionHeading } from "@/components/site/section-heading";

/**
 * 9 · CTA BAND (plan §3, dark before footer): locked positioning title +
 * existing "Full ownership, no templates." line, primary CTA. Kicker uses
 * green-soft on ink (green fails AA on the dark surface).
 */
export function CTABand() {
  return (
    <section
      aria-label="Start a project"
      className="bg-ink text-paper"
    >
      <Container className="flex flex-col items-center gap-6 py-24 text-center">
        <Kicker className="text-green-soft">Start a project</Kicker>
        <SectionHeading className="max-w-[18ch]">
          An engineering studio, not agency.
        </SectionHeading>
        <p className="text-lead text-paper/80">Full ownership, no templates.</p>
        <div className="flex flex-wrap items-center justify-center gap-3">
          <Button href="/contact">Start a project</Button>
          <Button href="#work" variant="on-ink">
            See selected work
          </Button>
        </div>
      </Container>
    </section>
  );
}
