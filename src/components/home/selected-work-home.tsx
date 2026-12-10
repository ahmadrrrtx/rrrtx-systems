import { SelectedWorkExperience } from "./selected-work-experience";
import { WorkCard } from "./work-card";
import type { HomeWorkItem } from "./work-items";

/** Homepage-only gallery: server-rendered cards within its own motion shell. */
export function HomeSelectedWork({ items }: { items: HomeWorkItem[] }) {
  return (
    <SelectedWorkExperience count={items.length}>
      {items.map((item) => <WorkCard key={item.slug} item={item} />)}
    </SelectedWorkExperience>
  );
}
