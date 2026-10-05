/**
 * One-off generator: emits WORK_PROJECTS.sql from src/lib/project-data.ts so
 * the SQL insert values are guaranteed to match the statically authored case
 * studies exactly (escaping included). Not part of the build.
 *
 * Run: npx tsx scripts/generate-work-projects-sql.ts > /home/user/WORK_PROJECTS.sql
 */
import { catalogProjectRows, PROJECT_CATALOG_PUBLISHED_AT } from "../src/lib/project-data";

const sqlStr = (value: string | null | undefined): string => {
  if (value === null || value === undefined) return "NULL";
  return `'${value.replace(/'/g, "''")}'`;
};

const sqlBool = (value: boolean | null | undefined): string =>
  value === null || value === undefined ? "NULL" : value ? "1" : "0";

const sqlInt = (value: number | null | undefined): string =>
  value === null || value === undefined ? "NULL" : String(value);

/**
 * Slugs whose case-study copy was corrected after the first release of
 * WORK_PROJECTS.sql, mapped to the exact `client_name` the first release
 * inserted. The correction UPDATEs only touch rows that still carry the
 * outdated copy, so hand-edited dashboard rows and current rows are left
 * alone, and the statements are no-ops on fresh databases.
 */
const LEGACY_ROWS: Record<string, string> = {
  "lovebites-restaurant-website": "Love Bites Pizza Co. — Chiniot · Sargodha · Faisalabad",
  "make-automation-agent": "RRRTX Labs + Client Engagements",
};

const rows = catalogProjectRows();
// Match PROJECT_CATALOG_PUBLISHED_AT so DB rows and static rows report the
// same datePublished in the Article JSON-LD.
const now = Math.floor(PROJECT_CATALOG_PUBLISHED_AT.getTime() / 1000);

const updates = Object.entries(LEGACY_ROWS).map(([slug, legacyClient]) => {
  const row = rows.find((r) => r.slug === slug);
  if (!row) throw new Error(`LEGACY_ROWS references unknown slug: ${slug}`);
  const sets = [
    `client_name = ${sqlStr(row.clientName)}`,
    `industry = ${sqlStr(row.industry)}`,
    `title = ${sqlStr(row.title)}`,
    `challenge = ${sqlStr(row.challenge)}`,
    `solution = ${sqlStr(row.solution)}`,
    `results = ${sqlStr(row.results)}`,
    `metrics = ${sqlStr(row.metrics)}`,
    `image_url = ${sqlStr(row.imageUrl)}`,
    `featured = ${sqlBool(row.featured)}`,
    `sort_order = ${sqlInt(row.sortOrder)}`,
    `status = 'published'`,
    `created_at = ${now}`,
  ].join(", ");
  return `UPDATE projects SET ${sets}\nWHERE slug = ${sqlStr(slug)} AND client_name = ${sqlStr(legacyClient)};`;
});

const inserts = rows.map(
  (p) =>
    `INSERT INTO projects (slug, client_name, industry, title, challenge, solution, results, metrics, image_url, featured, sort_order, status, created_at)\nSELECT ${sqlStr(p.slug)}, ${sqlStr(p.clientName)}, ${sqlStr(p.industry)}, ${sqlStr(p.title)}, ${sqlStr(p.challenge)}, ${sqlStr(p.solution)}, ${sqlStr(p.results)}, ${sqlStr(p.metrics)}, ${sqlStr(p.imageUrl)}, ${sqlBool(p.featured)}, ${sqlInt(p.sortOrder)}, 'published', ${now}\nWHERE NOT EXISTS (SELECT 1 FROM projects WHERE slug = ${sqlStr(p.slug)});`
);

console.log(updates.concat(inserts).join("\n\n"));
