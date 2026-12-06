import { Button } from "@/components/site/button";
import { Card } from "@/components/site/card";
import { Container } from "@/components/site/container";
import { Kicker } from "@/components/site/kicker";
import { Reveal } from "@/components/site/reveal";
import { SectionHeading } from "@/components/site/section-heading";

/**
 * 3 · TWO DOORS (plan §3): RRRTX Desk (desk subdomain) · Custom Systems
 * (worldwide). Copy is the locked positioning line only — no invented
 * descriptors (plan line: "Two doors: RRRTX Desk · Custom Systems").
 */
const DOORS = [
  {
    name: "RRRTX Desk",
    fact: "desk.rrrtx-systems.com",
    cta: "Visit desk.rrrtx-systems.com",
    href: "https://desk.rrrtx-systems.com",
  },
  {
    name: "Custom Systems",
    fact: "Worldwide",
    cta: "See systems",
    href: "/systems",
  },
] as const;

export function TwoDoors() {
  return (
    <section id="doors" aria-label="Two doors" className="border-b border-line py-24">
      <Container>
        <Reveal>
          <Kicker className="mb-3">Two doors</Kicker>
          <SectionHeading className="max-w-[24ch]">
            RRRTX Systems — an engineering studio.
          </SectionHeading>
        </Reveal>

        <div className="mt-12 grid gap-6 md:grid-cols-2">
          {DOORS.map((door, index) => (
            <Reveal key={door.name} delay={index * 0.08}>
              <Card className="flex h-full flex-col gap-6 p-8">
                <span className="font-mono text-label text-ink-2">
                  {String(index + 1).padStart(2, "0")}
                </span>
                <h3 className="text-h2 font-bold tracking-tight">{door.name}</h3>
                <p className="font-mono text-small text-ink-2">{door.fact}</p>
                <div className="mt-auto">
                  <Button
                    href={door.href}
                    variant="ghost"
                    className="w-full sm:w-auto"
                  >
                    {door.cta}
                  </Button>
                </div>
              </Card>
            </Reveal>
          ))}
        </div>
      </Container>
    </section>
  );
}
