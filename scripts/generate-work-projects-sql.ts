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

const rows = catalogProjectRows();
// Match PROJECT_CATALOG_PUBLISHED_AT so DB rows and static rows report the
// same datePublished in the Article JSON-LD.
const now = Math.floor(PROJECT_CATALOG_PUBLISHED_AT.getTime() / 1000);

const statements = rows.map(
  (p) =>
    `INSERT INTO projects (slug, client_name, industry, title, challenge, solution, results, metrics, image_url, featured, sort_order, status, created_at)\nSELECT ${sqlStr(p.slug)}, ${sqlStr(p.clientName)}, ${sqlStr(p.industry)}, ${sqlStr(p.title)}, ${sqlStr(p.challenge)}, ${sqlStr(p.solution)}, ${sqlStr(p.results)}, ${sqlStr(p.metrics)}, ${sqlStr(p.imageUrl)}, ${sqlBool(p.featured)}, ${sqlInt(p.sortOrder)}, 'published', ${now}\nWHERE NOT EXISTS (SELECT 1 FROM projects WHERE slug = ${sqlStr(p.slug)});`
);

console.log(statements.join("\n\n"));
