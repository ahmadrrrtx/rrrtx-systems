import { catalogProjectRows } from "@/lib/project-data";

/**
 * Homepage "Selected work" cards (plan M7): restructured from the typed
 * `project-data.ts` catalog only — labels are the four locked plan labels,
 * titles/facts are the catalog's own text. No invented copy, no DB needed.
 */
export type HomeWorkItem = {
  slug: string;
  label: string;
  title: string;
  facts: string;
  image: string;
  href: string;
};

/** Locked labels (plan §e.2), keyed by catalog slug — all four slugs are labeled. */
const LABELS: Record<string, string> = {
  "janjua-sports-ecommerce": "Client work",
  "lovebites-restaurant-website": "Concept demo",
  "gemma-rss-intelligence-agent": "Open source",
  "make-automation-agent": "Public demo",
};

export function getHomeWork(): HomeWorkItem[] {
  return catalogProjectRows()
    .slice()
    .sort((a, b) => (a.sortOrder ?? 0) - (b.sortOrder ?? 0))
    .map((project) => ({
      slug: project.slug,
      label: LABELS[project.slug] ?? "Case study",
      title: project.title,
      facts: project.metrics ?? project.clientName ?? "",
      image: project.imageUrl ?? "",
      href: `/work/${project.slug}`,
    }));
}
