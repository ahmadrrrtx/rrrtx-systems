/**
 * Fast existence check for the proxy.
 *
 * Confirms Agreement share tokens and public Insight slugs *before* streaming.
 * This permits a real, readable 404 without committing a streaming fallback.
 * Runs in-process on the proxy's Node runtime.
 *
 * Contract: returns `true` (exists), `false` (definitively absent) or `null`
 * (could not be determined — e.g. a database outage). Callers must treat
 * `null` as "let the request through" so availability is preserved.
 */

import { eq } from "drizzle-orm";
import { db } from "./db";
import { clientAgreements, posts } from "./schema";
import { isPublishedDbPost, staticPostBySlug } from "./post-data";

export async function shareTokenExists(token: string): Promise<boolean | null> {
  try {
    const rows = await db
      .select({ id: clientAgreements.id })
      .from(clientAgreements)
      .where(eq(clientAgreements.shareToken, token))
      .limit(1);
    return rows.length > 0;
  } catch (error) {
    console.error("proxy shareTokenExists failed:", error);
    // Database unavailable: let the page's own notFound() handle it.
    return null;
  }
}

/** Use the same DB precedence as Insights before choosing a 404 rewrite. */
export async function insightPostExists(slug: string): Promise<boolean | null> {
  try {
    const rows = await db.select({ status: posts.status, publishedAt: posts.publishedAt })
      .from(posts).where(eq(posts.slug, slug)).limit(1);
    // Every DB row, including drafts and undated/future publications, takes
    // precedence over the static catalog for the same slug.
    return rows[0] ? isPublishedDbPost(rows[0]) : staticPostBySlug(slug) !== null;
  } catch (error) {
    console.error("proxy insightPostExists failed:", error);
    return null;
  }
}
