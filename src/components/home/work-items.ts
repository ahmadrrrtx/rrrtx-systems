import { getWorkIndex } from "@/lib/work";

/**
 * Homepage "Selected work" cards (plan M7): a thin projection of the shared
 * typed accessor in `@/lib/work`. Labels, facts, images and links remain
 * shared; only the requested outcome headlines are homepage presentation.
 */
export type HomeWorkItem = {
  slug: string;
  label: string;
  title: string;
  facts: string;
  image: string;
  href: string;
  reviewCaveat?: string;
};

const HOME_OUTCOMES: Record<string, string> = {
  "janjua-sports-ecommerce": "A COD-first storefront behind 15,000+ orders for a Sialkot sports brand",
  "lovebites-restaurant-website": "A restaurant site with zero checkout buttons — and a complete brand system",
  "gemma-rss-intelligence-agent": "A $7/month intelligence agent that reads 25+ feeds so developers don't have to",
  "make-automation-agent": "Forms to inbox in 90 seconds — a 3-module automation with the blueprint published",
};

/** The shared projection remains unchanged for the existing /work route. */
export function getHomeWork(): HomeWorkItem[] {
  return getWorkIndex().map(({ slug, label, title, facts, image, href }) => ({
    slug, label, title, facts, image, href,
  }));
}

/** Requested outcome headlines and review caveat apply to the homepage only. */
export function getHomepageOutcomeWork(): HomeWorkItem[] {
  return getHomeWork().map((item) => ({
    ...item,
    title: HOME_OUTCOMES[item.slug] ?? item.title,
    ...(item.slug === "make-automation-agent" ? { reviewCaveat: "90-second timing is awaiting verification." } : {}),
  }));
}
