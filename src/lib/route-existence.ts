/**
 * Fast existence check for the proxy.
 *
 * Confirms an Agreement share token exists *before* the response streams so
 * unknown tokens get a real404 instead of a soft-404 (Next.js commits the
 * status once streaming starts). Runs in-process on the proxy's Node runtime.
 *
 * Contract: returns `true` (exists), `false` (definitively absent) or `null`
 * (could not be determined — e.g. a database outage). Callers must treat
 * `null` as "let the request through" so availability is preserved.
 */

import { eq } from "drizzle-orm";
import { db } from "./db";
import { clientAgreements } from "./schema";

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
