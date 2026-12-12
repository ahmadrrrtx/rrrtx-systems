import type { Metadata } from "next";
import { createMetadata } from "@/lib/seo";
import { getPublicPosts } from "@/lib/queries";
import { SiteFooter } from "@/components/site/site-footer";
import { SiteHeaderDock } from "@/components/site/site-header-dock";
import { CTABand } from "@/components/home/cta-band";
import { FounderSection } from "@/components/home/founder";
import { HomeHero } from "@/components/home/home-hero";
import { InsightsTeaser, type InsightCard } from "@/components/home/insights-teaser";
import { PrinciplesProcess } from "@/components/home/principles-process";
import { BuildStage } from "@/components/home/build-stage";
import { HomeSelectedWork as SelectedWork } from "@/components/home/selected-work-home";
import { StatsSection } from "@/components/home/stats";
import { TwoDoors } from "@/components/home/two-doors";
import { getHomepageOutcomeWork } from "@/components/home/work-items";

export const revalidate = 300;

export const metadata: Metadata = {
  ...createMetadata({
    title: "Custom Websites, Ecommerce & AI Automations",
    description:
      "RRRTX Systems builds custom websites and online stores, AI assistants, and workflow automations for businesses that want to sell more online and stop doing repetitive work by hand. Full ownership, no templates.",
    path: "/",
  }),
  title: { absolute: "Custom Websites, Ecommerce & AI Automations | RRRTX SYSTEMS" },
};

/** posts.tags ships as comma list or JSON array — normalize for the teaser. */
function parseTags(raw: string | null): string[] {
  if (!raw) return [];
  const value = raw.trim();
  if (!value) return [];
  if (value.startsWith("[")) {
    try {
      const parsed: unknown = JSON.parse(value);
      if (Array.isArray(parsed)) return parsed.map(String).filter(Boolean);
    } catch {
      // not JSON — fall through to the comma-separated path
    }
  }
  return value
    .split(",")
    .map((tag) => tag.trim())
    .filter(Boolean);
}

/**
 * Homepage (plan §3, locked order): Hero → Capabilities → Two doors →
 * Selected work → Principles+Process → Stats → Founder → Insights → CTA band.
 * Typed-first: work comes from `project-data.ts`, insights from `posts`
 * (static catalog supplements an empty DB). The approved live scene and
 * motion kernel are code-split, with complete server-rendered fallbacks.
 */
export default async function HomePage() {
  const posts = await getPublicPosts();
  const work = getHomepageOutcomeWork();
  const insights: InsightCard[] = posts.slice(0, 4).map((post) => ({
    slug: post.slug,
    title: post.title,
    excerpt: post.excerpt ?? "",
    tags: parseTags(post.tags),
    date:
      post.publishedAt && !Number.isNaN(post.publishedAt.getTime())
        ? post.publishedAt.toISOString()
        : null,
  }));

  return (
    <>
      <SiteHeaderDock />
      <main id="main">
        <div className="home-opening">
          <HomeHero />
          <div className="capabilities-handoff" data-capabilities-handoff data-capabilities-span>
            <BuildStage />
          </div>
          <TwoDoors />
        </div>
        <SelectedWork items={work} />
        <PrinciplesProcess />
        <StatsSection />
        <FounderSection />
        <InsightsTeaser posts={insights} />
        <CTABand />
      </main>
      <SiteFooter />
    </>
  );
}
