import { getWorkIndex } from "@/lib/work";

/**
 * Homepage "Selected work" cards (plan M7): a thin projection of the shared
 * typed accessor in `@/lib/work` — same locked labels, titles and facts the
 * `/work` index and case pages render. No DB, no duplicate copy.
 */
export type HomeWorkItem = {
  slug: string;
  label: string;
  title: string;
  facts: string;
  image: string;
  href: string;
};

export function getHomeWork(): HomeWorkItem[] {
  return getWorkIndex().map(({ slug, label, title, facts, image, href }) => ({
    slug,
    label,
    title,
    facts,
    image,
    href,
  }));
}
