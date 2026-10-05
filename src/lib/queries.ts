import { cache } from "react";
import { db } from "./db";
import { services, projects, pricingTiers, testimonials, teamMembers, contentPages, posts, siteSettings, resources } from "./schema";
import { eq, and, asc, desc } from "drizzle-orm";
import { serviceData, type ServiceCatalogEntry } from "./service-data";
import { catalogProjectRows, supplementalProjectRows } from "./project-data";
import { catalogPostRows, supplementalPostRows, postCatalog } from "./post-data";

/**
 * Safe, server-side data fetchers for the PUBLIC site.
 *
 * Every function is wrapped in try/catch and returns an empty array on error.
 * This guarantees the public site (and the production build) never crashes if a
 * table is missing, the DB is briefly unreachable, or migrations are pending.
 *
 * Callers should fall back to their existing hardcoded defaults when these
 * return an empty array, so the design never regresses.
 */

export type DbService = typeof services.$inferSelect;
export type DbProject = typeof projects.$inferSelect;
export type DbPricingTier = typeof pricingTiers.$inferSelect;
export type DbTestimonial = typeof testimonials.$inferSelect;
export type DbTeamMember = typeof teamMembers.$inferSelect;

/**
 * Rows for statically authored services that have no database row yet.
 *
 * Every slug in `serviceData` owns a real, statically generated route
 * (`/services/<slug>`), appears in navigation, and is listed in the sitemap.
 * When the CMS has not caught up with the catalog (for example a service
 * introduced by an upgrade, before its dashboard row was created), the public
 * listings must still show it — otherwise navigation, sitemap, and search
 * point at pages the service index silently omits. A database row always
 * wins once it exists (including its `isActive` deactivation state).
 */
function supplementalServiceRows(existingSlugs: Set<string>): DbService[] {
  return Object.entries(serviceData)
    .filter(([slug]) => !existingSlugs.has(slug))
    .map(([slug, entry], index) => catalogRow(slug, entry, index));
}

function catalogRow(slug: string, entry: ServiceCatalogEntry, index: number): DbService {
  return {
    id: -1 - index,
    slug,
    title: entry.title,
    shortDescription: entry.headline,
    fullDescription: entry.description,
    iconName: entry.iconName,
    isPrimary: entry.isPrimary,
    isAddon: false,
    sortOrder: entry.sortOrder,
    isActive: true,
    // Invalid on purpose: consumers fall back to their static lastmod date
    // for catalog rows (see toDateString in the sitemap).
    createdAt: new Date(NaN),
  };
}

export async function getPublicServices(opts?: { primaryOnly?: boolean }): Promise<DbService[]> {
  let allRows: DbService[] = [];
  try {
    allRows = await db
      .select()
      .from(services)
      .orderBy(asc(services.sortOrder));
  } catch (error) {
    console.error("getPublicServices error:", error);
    // Database unavailable: degrade to the full static catalog instead of an
    // empty list, so public listings keep their content during an outage.
    const fallbackRows = Object.entries(serviceData).map(([slug, entry], index) => catalogRow(slug, entry, index));
    return opts?.primaryOnly ? fallbackRows.filter((s) => s.isPrimary) : fallbackRows;
  }
  const rows = allRows.filter((row) => row.isActive);
  // A slug with ANY database row (active or deactivated) is CMS-managed: the
  // row wins, and a deactivated service must stay hidden instead of being
  // resurrected by the static catalog.
  const dbSlugs = new Set(allRows.map((row) => row.slug));
  const merged = [...rows, ...supplementalServiceRows(dbSlugs)];
  return opts?.primaryOnly ? merged.filter((s) => s.isPrimary) : merged;
}

export async function getServiceBySlug(slug: string): Promise<DbService | null> {
  try {
    const rows = await db
      .select()
      .from(services)
      .where(eq(services.slug, slug))
      .limit(1);
    return rows[0] || null;
  } catch (error) {
    console.error("getServiceBySlug error:", error);
    return null;
  }
}

export async function getSettings<T extends Record<string, unknown>>(
  defaults: T
): Promise<T> {
  try {
    const rows = await db.select().from(siteSettings);
    const result: Record<string, unknown> = { ...defaults };
    for (const row of rows) {
      if (row.value === null) continue;
      try {
        const parsed: unknown = JSON.parse(row.value);
        // A JSON "null" value must never override a sane default.
        if (parsed === null) continue;
        result[row.key] = parsed;
      } catch {
        result[row.key] = row.value;
      }
    }
    return result as T;
  } catch (error) {
    console.error("getSettings error:", error);
    return defaults;
  }
}

export async function getPublicProjects(opts?: { featuredOnly?: boolean }): Promise<DbProject[]> {
  // Same merge model as services: database rows are authoritative, statically
  // authored case studies supplement any slugs the database does not cover,
  // and a database outage falls back to the static catalog.
  let merged: DbProject[];
  try {
    const allRows = await db.select().from(projects).orderBy(asc(projects.sortOrder));
    const existingSlugs = new Set(allRows.map((row) => row.slug));
    merged = [...allRows.filter((row) => row.status === "published"), ...supplementalProjectRows(existingSlugs)];
  } catch (error) {
    console.error("getPublicProjects error:", error);
    merged = catalogProjectRows();
  }
  return opts?.featuredOnly ? merged.filter((p) => p.featured) : merged;
}

export async function getPublicProjectBySlug(slug: string): Promise<DbProject | null> {
  try {
    // Any-status lookup: a draft row suppresses the statically authored case
    // study (unpublishing from the dashboard must produce a real 404), while
    // no row at all falls through to the static catalog.
    const rows = await db
      .select()
      .from(projects)
      .where(eq(projects.slug, slug))
      .limit(1);
    if (rows[0]) return rows[0].status === "published" ? rows[0] : null;
    const catalogRow = catalogProjectRows().find((row) => row.slug === slug);
    return catalogRow || null;
  } catch (error) {
    console.error("getPublicProjectBySlug error:", error);
    return catalogProjectRows().find((row) => row.slug === slug) || null;
  }
}

export async function getPublicPricing(): Promise<DbPricingTier[]> {
  try {
    return await db
      .select()
      .from(pricingTiers)
      .where(eq(pricingTiers.isActive, true))
      .orderBy(asc(pricingTiers.sortOrder));
  } catch (error) {
    console.error("getPublicPricing error:", error);
    return [];
  }
}

export async function getFeaturedTestimonials(): Promise<DbTestimonial[]> {
  try {
    return await db
      .select()
      .from(testimonials)
      .where(and(eq(testimonials.isActive, true), eq(testimonials.featured, true)))
      .orderBy(asc(testimonials.sortOrder));
  } catch (error) {
    console.error("getFeaturedTestimonials error:", error);
    return [];
  }
}

export async function getPublicTestimonials(): Promise<DbTestimonial[]> {
  try {
    return await db
      .select()
      .from(testimonials)
      .where(eq(testimonials.isActive, true))
      .orderBy(asc(testimonials.sortOrder));
  } catch (error) {
    console.error("getPublicTestimonials error:", error);
    return [];
  }
}

export type DbContentPage = typeof contentPages.$inferSelect;

export async function getContentPage(slug: string): Promise<DbContentPage | null> {
  try {
    const rows = await db
      .select()
      .from(contentPages)
      .where(eq(contentPages.slug, slug))
      .limit(1);
    return rows[0] || null;
  } catch (error) {
    console.error("getContentPage error:", error);
    return null;
  }
}

export async function getPublicTeam(): Promise<DbTeamMember[]> {
  try {
    return await db
      .select()
      .from(teamMembers)
      .where(eq(teamMembers.isActive, true))
      .orderBy(asc(teamMembers.sortOrder));
  } catch (error) {
    console.error("getPublicTeam error:", error);
    return [];
  }
}

export type DbPost = typeof posts.$inferSelect;

export async function getPublicPosts(): Promise<DbPost[]> {
  // Same merge model as services and projects: database rows win, statically
  // authored posts supplement missing slugs, a database outage falls back to
  // the static catalog.
  try {
    const allRows = await db.select().from(posts).orderBy(desc(posts.publishedAt));
    const now = new Date();
    const published = allRows.filter((row) => row.status === "published" && row.publishedAt && row.publishedAt <= now);
    const existingSlugs = new Set(allRows.map((row) => row.slug));
    return [...published, ...supplementalPostRows(existingSlugs)].sort(
      (a, b) => (b.publishedAt?.getTime() ?? 0) - (a.publishedAt?.getTime() ?? 0)
    );
  } catch (error) {
    console.error("getPublicPosts error:", error);
    return catalogPostRows();
  }
}

export const getPostBySlug = cache(async function getPostBySlug(slug: string): Promise<DbPost | null> {
  try {
    // Any-status lookup: a draft row suppresses the statically authored post
    // (unpublishing from the dashboard must produce a real 404), while no row
    // at all falls through to the static catalog.
    const rows = await db
      .select()
      .from(posts)
      .where(eq(posts.slug, slug))
      .limit(1);
    if (rows[0]) {
      if (rows[0].status !== "published" || !rows[0].publishedAt || rows[0].publishedAt > new Date()) return null;
      return rows[0];
    }
    return postCatalog[slug] || null;
  } catch (error) {
    console.error("getPostBySlug error:", error);
    return postCatalog[slug] || null;
  }
});

export async function getSetting<T>(key: string, defaultValue: T): Promise<T> {
  try {
    const rows = await db
      .select()
      .from(siteSettings)
      .where(eq(siteSettings.key, key))
      .limit(1);
    if (rows[0] && rows[0].value !== null) {
      try {
        return JSON.parse(rows[0].value) as T;
      } catch {
        return rows[0].value as unknown as T;
      }
    }
    return defaultValue;
  } catch (error) {
    console.error(`getSetting error for key ${key}:`, error);
    return defaultValue;
  }
}

export type DbResource = typeof resources.$inferSelect;

export async function getPublicResources(): Promise<DbResource[]> {
  try {
    return await db
      .select()
      .from(resources)
      .where(eq(resources.isActive, true))
      .orderBy(asc(resources.sortOrder));
  } catch (error) {
    console.error("getPublicResources error:", error);
    return [];
  }
}
