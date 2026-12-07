import { cache } from "react";
import { db } from "./db";
import { projects, pricingTiers, contentPages, posts, siteSettings } from "./schema";
import { eq, asc, desc } from "drizzle-orm";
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

export type DbProject = typeof projects.$inferSelect;
export type DbPricingTier = typeof pricingTiers.$inferSelect;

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
