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
    <section id="work" aria-label="Selected work" className="relative border-b border-line">
      <Container>
        <div className="flex flex-wrap items-end justify-between gap-6">
          <div>
            <Kicker className="mb-3">03 — SELECTED WORK</Kicker>
            <SectionHeading>Selected work</SectionHeading>
          </div>
          <p className="max-w-[34ch] text-small text-ink-2">
            Four builds, one standard: real systems, shipped and measured.
          </p>
        </div>
      </Container>

      <Container>
        <WorkShelf count={items.length}>
          {items.map((item) => (
            <li key={item.slug}>
              <WorkCard item={item} />
            </li>
          ))}
        </WorkShelf>
      </Container>
    </section>
  );
}
