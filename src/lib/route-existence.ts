/**
 * Fast existence checks for the proxy.
 *
 * Why this file exists
 * --------------------
 * Next.js streams responses, and once streaming starts the HTTP status code is
 * already committed. A `notFound()` thrown inside a page therefore renders the
 * 404 UI with a `200 OK`, which crawlers can treat as a soft 404 (see the
 * "Status Codes" section of the App Router `loading.js` reference). The
 * documented remedy is to confirm the resource exists *before* the response is
 * streamed — in the proxy — and rewrite missing slugs to a not-found route.
 *
 * The previous implementation did that by issuing an outbound `fetch()` back to
 * the deployment for every request, which cost a second HTTP hop, a second
 * serverless invocation and a duplicate database query. The proxy has run on
 * the Node.js runtime by default since Next.js 16, so the existence check can
 * run in-process against the same database client the rest of the app uses.
 *
 * Contract: these return `true` (exists), `false` (definitively absent) or
 * `null` (could not be determined). Callers must treat `null` as "allow the
 * request through" so that a database outage degrades to the previous
 * streaming behaviour instead of taking the route offline.
 */

import { eq } from "drizzle-orm";
import { db } from "./db";
import { clientAgreements, posts, projects, partnerDocuments, services } from "./schema";
import { serviceData } from "./service-data";
import { projectCatalog } from "./project-data";
import { postCatalog } from "./post-data";

export async function serviceSlugExists(slug: string): Promise<boolean | null> {
  try {
    // A database row is authoritative even for statically authored services:
    // an admin-deactivated service must receive a real 404 here, otherwise the
    // page's own notFound() would stream inside a 200 (soft 404).
    const rows = await db
      .select({ id: services.id, isActive: services.isActive })
      .from(services)
      .where(eq(services.slug, slug))
      .limit(1);
    if (rows.length > 0) return rows[0].isActive;
    // No row: statically authored services still own real routes.
    return Boolean(serviceData[slug]);
  } catch (error) {
    console.error("proxy serviceSlugExists failed:", error);
    // Database unavailable: allow statically authored services through so an
    // outage cannot take canonical routes offline.
    return serviceData[slug] ? true : null;
  }
}

export async function documentIdExists(documentId: string): Promise<boolean | null> {
  try {
    const rows = await db
      .select({ id: partnerDocuments.id })
      .from(partnerDocuments)
      .where(eq(partnerDocuments.documentId, documentId))
      .limit(1);
    return rows.length > 0;
  } catch (error) {
    console.error("proxy documentIdExists failed:", error);
    return null;
  }
}

export async function projectSlugExists(slug: string): Promise<boolean | null> {
  try {
    // Any-status lookup: a database row is authoritative even for statically
    // authored case studies (a draft row must 404, mirroring services).
    const rows = await db
      .select({ id: projects.id, status: projects.status })
      .from(projects)
      .where(eq(projects.slug, slug))
      .limit(1);
    if (rows.length > 0) return rows[0].status === "published";
    // No row: statically authored case studies still own real routes.
    return Boolean(projectCatalog[slug]);
  } catch (error) {
    console.error("proxy projectSlugExists failed:", error);
    return projectCatalog[slug] ? true : null;
  }
}

export async function postSlugExists(slug: string): Promise<boolean | null> {
  try {
    const rows = await db
      .select({ id: posts.id, status: posts.status, publishedAt: posts.publishedAt })
      .from(posts)
      .where(eq(posts.slug, slug))
      .limit(1);
    if (rows.length > 0) {
      return rows[0].status === "published" && rows[0].publishedAt !== null && rows[0].publishedAt <= new Date();
    }
    // No row: statically authored posts still own real routes.
    return Boolean(postCatalog[slug]);
  } catch (error) {
    console.error("proxy postSlugExists failed:", error);
    return postCatalog[slug] ? true : null;
  }
}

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
