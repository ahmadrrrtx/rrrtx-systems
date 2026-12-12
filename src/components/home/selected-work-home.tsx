import { Container } from "@/components/site/container";
import { Kicker } from "@/components/site/kicker";
import { SectionHeading } from "@/components/site/section-heading";
import { WorkCard } from "./work-card";
import { WorkShelf } from "./work-shelf";
import "./work-shelf.css";
import type { HomeWorkItem } from "./work-items";

/**
 * 4 · SELECTED WORK — a 3D parallax shelf of matted prints.
 *
 * Server-rendered: every card is real markup and links are real anchors, so
 * the section reads and navigates with JavaScript off. `WorkShelf` only adds
 * the projection, tilt, drag and keyboard behaviour on top.
 */
export function HomeSelectedWork({ items }: { items: HomeWorkItem[] }) {
  return (
    <section
      id="work"
      aria-label="Selected work"
      /* Round 12: the whole chapter is a matte ink field — heading, deck and
         rail on the same ink, so it reads as one dark section rather than a
         dark panel dropped on paper. */
      className="on-ink relative border-b border-line py-16"
    >
      <Container>
        <div className="flex flex-wrap items-end justify-between gap-6">
          <div>
            {/* green-soft on ink: the brand green fails AA on a dark surface. */}
            <Kicker className="mb-3 text-green-soft">03 — SELECTED WORK</Kicker>
            <SectionHeading>Selected work</SectionHeading>
          </div>
          <p className="max-w-[34ch] text-small text-paper/70">
            Four builds, one standard: real systems, shipped and measured.
          </p>
        </div>
      </Container>

      <Container>
        <WorkShelf count={items.length}>
          {/* WorkShelf owns the <li> — one list item per card, never nested. */}
          {items.map((item) => (
            <WorkCard key={item.slug} item={item} />
          ))}
        </WorkShelf>
      </Container>
    </section>
  );
}
