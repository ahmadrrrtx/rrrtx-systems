import {
  catalogProjectRows,
  getProjectMeta,
  PROJECT_CATALOG_PUBLISHED_AT,
} from "./project-data";

/**
 * Typed authority for all public work surfaces (plan §0.3 / P3): the
 * `projects` table is never read by `/work*` — public pages render from
 * `project-data.ts` only, so DB rows can never reintroduce old titles or
 * palette-era copy. Locked labels (plan §e.2) live here as the single source.
 */
export const WORK_LABELS: Record<string, string> = {
  "janjua-sports-ecommerce": "Client work",
  "lovebites-restaurant-website": "Concept demo",
  "gemma-rss-intelligence-agent": "Open source",
  "make-automation-agent": "Client work", // owner correction 2026-12-06: built for a client
};

export type WorkLink = { href: string; label: string };

export type WorkSummary = {
  slug: string;
  /** Two portrait detail crops that stack behind the card hero. */
  detailShots: [string, string];
  /** Live evidence link for the index row (never invented — from project-data). */
  primaryLink?: WorkLink;
  label: string;
  title: string;
  clientName: string;
  industry: string;
  excerpt: string;
  facts: string;
  image: string;
  tags: string[];
  href: string;
  featured: boolean;
};

export type WorkCase = WorkSummary & {
  challenge: string;
  solution: string;
  results: string;
  links: WorkLink[];
  publishedAt: Date;
};

function toSummary(project: ReturnType<typeof catalogProjectRows>[number]): WorkSummary {
  const meta = getProjectMeta(project.slug);
  return {
    slug: project.slug,
    // Falls back to the project's own hero twice rather than borrowing another
    // project's screenshot: the same image, cropped twice, is still honest.
    detailShots: meta?.detailShots ?? [
      project.imageUrl ?? "",
      project.imageUrl ?? "",
    ],
    primaryLink: meta?.primaryLink,
    label: WORK_LABELS[project.slug] ?? "Case study",
    title: project.title,
    clientName: project.clientName ?? "",
    industry: project.industry ?? "",
    excerpt: meta?.excerpt ?? "",
    facts: project.metrics ?? "",
    image: project.imageUrl ?? "",
    tags: meta?.tags ?? [],
    href: `/work/${project.slug}`,
    featured: project.featured ?? false,
  };
}

/** The four case studies in catalog order (sortOrder ascending). */
export function getWorkIndex(): WorkSummary[] {
  return catalogProjectRows()
    .slice()
    .sort((a, b) => (a.sortOrder ?? 0) - (b.sortOrder ?? 0))
    .map(toSummary);
}

export function getWorkSlugs(): string[] {
  return getWorkIndex().map((item) => item.slug);
}

/** Full case record for one slug; null when the slug is not in the catalog. */
export function getWorkCase(slug: string): WorkCase | null {
  const project = catalogProjectRows().find((row) => row.slug === slug);
  if (!project) return null;
  const meta = getProjectMeta(slug);
  return {
    ...toSummary(project),
    challenge: project.challenge ?? "",
    solution: project.solution ?? "",
    results: project.results ?? "",
    links: meta?.links ?? [],
    publishedAt: project.createdAt ?? PROJECT_CATALOG_PUBLISHED_AT,
  };
}
