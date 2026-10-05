/**
 * Synchronize the `services` table with the canonical service catalog.
 *
 * WHY THIS EXISTS
 * ---------------
 * The RRRTX 2.0 upgrade redefined the service catalog in code (new services,
 * new titles, new homepage "primary" set) but existing databases — including
 * production — still hold the pre-2.0 seed rows. The public pages supplement
 * missing catalog rows in code (see `getPublicServices` in src/lib/queries.ts),
 * so the site renders correctly either way; running this script makes the
 * database itself consistent so the dashboard manages the same catalog the
 * site presents (correct titles, icons, primary flags, and sort order).
 *
 * WHAT IT DOES (idempotent, never destructive)
 * ---------------------------------------------
 * - Inserts rows for canonical services that have no database row.
 * - Refreshes `icon_name`, `is_primary`, and `sort_order` to the catalog
 *   values (structural fields that drive navigation/layout consistency).
 * - Refreshes `title` ONLY when the current value still equals the known
 *   legacy seed value, i.e. it was never edited in the dashboard — this is
 *   what repairs the navigation↔page title mismatch. Dashboard-edited
 *   titles and all other editorial copy are always preserved.
 * - Never deletes rows, never touches `full_description` on existing rows,
 *   never reactivates a service an admin deactivated (`is_active` is only
 *   set on insert).
 *
 * USAGE
 * -----
 *   TURSO_DATABASE_URL="libsql://…" TURSO_AUTH_TOKEN="…" \
 *     npx tsx scripts/sync-service-catalog.ts [--dry-run]
 *
 * Run against production once, after taking the usual Turso backup.
 */

import { db } from "../src/lib/db";
import { services } from "../src/lib/schema";
import { eq } from "drizzle-orm";
import { legacySeedTitles, serviceData } from "../src/lib/service-data";

const dryRun = process.argv.includes("--dry-run");

function describe(value: unknown): string {
  if (value === null || value === undefined) return "(none)";
  const text = String(value);
  return text.length > 60 ? `${text.slice(0, 57)}…` : text;
}

/** Fields to write for an existing row, or null when nothing should change. */
function plannedUpdates(row: typeof services.$inferSelect): Record<string, unknown> | null {
  const entry = serviceData[row.slug];
  if (!entry) return null;

  const updates: Record<string, unknown> = {};
  // Structural fields always sync — they keep navigation, homepage layout,
  // and listing order consistent with the catalog.
  if (row.iconName !== entry.iconName) updates.iconName = entry.iconName;
  if (row.isPrimary !== entry.isPrimary) updates.isPrimary = entry.isPrimary;
  if (row.sortOrder !== entry.sortOrder) updates.sortOrder = entry.sortOrder;

  // Editorial fields sync only when the row still holds untouched legacy
  // seed copy. Anything edited through the dashboard is preserved.
  if (legacySeedTitles[row.slug] !== undefined && row.title === legacySeedTitles[row.slug] && row.title !== entry.title) {
    updates.title = entry.title;
  }
  return Object.keys(updates).length > 0 ? updates : null;
}

async function main() {
  console.log(dryRun ? "Dry run — no changes will be written.\n" : "Syncing service catalog…\n");

  const existing = await db.select().from(services);
  const bySlug = new Map(existing.map((row) => [row.slug, row]));
  const inserts: string[] = [];
  const updates: Array<{ slug: string; changes: Record<string, unknown> }> = [];

  for (const slug of Object.keys(serviceData)) {
    const row = bySlug.get(slug);
    if (!row) {
      inserts.push(slug);
      continue;
    }
    const changes = plannedUpdates(row);
    if (changes) updates.push({ slug, changes });
  }

  if (inserts.length === 0 && updates.length === 0) {
    console.log("Service catalog is already in sync. Nothing to do.");
    return;
  }

  for (const slug of inserts) {
    const entry = serviceData[slug];
    console.log(`INSERT   ${slug}`);
    console.log(`         title:         ${entry.title}`);
    console.log(`         icon_name:     ${entry.iconName}`);
    console.log(`         is_primary:    ${entry.isPrimary}`);
    console.log(`         sort_order:    ${entry.sortOrder}`);
    console.log(`         short_desc:    ${describe(entry.headline)}`);
  }
  for (const { slug, changes } of updates) {
    const row = bySlug.get(slug)!;
    console.log(`UPDATE   ${slug}`);
    for (const [field, value] of Object.entries(changes)) {
      const current = field === "iconName" ? row.iconName : field === "isPrimary" ? row.isPrimary : field === "sortOrder" ? row.sortOrder : field === "title" ? row.title : field === "shortDescription" ? row.shortDescription : "(n/a)";
      console.log(`         ${field.padEnd(14)} ${describe(current)}  →  ${describe(value)}`);
    }
  }

  if (dryRun) {
    console.log(`\nDry run complete: ${inserts.length} insert(s), ${updates.length} update(s). Re-run without --dry-run to apply.`);
    return;
  }

  for (const slug of inserts) {
    const entry = serviceData[slug];
    await db.insert(services).values({
      slug,
      title: entry.title,
      shortDescription: entry.headline,
      fullDescription: null,
      iconName: entry.iconName,
      isPrimary: entry.isPrimary,
      sortOrder: entry.sortOrder,
      isActive: true,
    });
  }
  for (const { slug, changes } of updates) {
    await db.update(services).set(changes).where(eq(services.slug, slug));
  }

  const after = await db.select().from(services);
  console.log(`\nSync complete. Services in database: ${after.length}.`);
  after
    .sort((a, b) => (a.sortOrder ?? 0) - (b.sortOrder ?? 0))
    .forEach((row) => console.log(`  ${String(row.sortOrder ?? 0).padStart(2)}. ${row.slug.padEnd(34)} ${row.title}${row.isPrimary ? "" : "  (not primary)"}${row.isActive ? "" : "  (inactive)"}`));
}

main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error("Service catalog sync failed:", error);
    process.exit(1);
  });
