/**
 * Initialize a genuinely empty database, not an existing deployment.
 *
 * TURSO_DATABASE_URL and TURSO_AUTH_TOKEN must be supplied privately in the
 * environment. The local-file exception is solely for disposable verification.
 * The baseline is generated from src/lib/schema.ts; the catalog contains only
 * repo-authored posts and projects, not customer data.
 *
 * node scripts/init-fresh-db.mjs --confirm-empty
 */
import { createClient } from "@libsql/client";
import { readFile } from "node:fs/promises";

const flags = new Set(process.argv.slice(2));
const url = process.env.TURSO_DATABASE_URL;
const authToken = process.env.TURSO_AUTH_TOKEN;
const isLocal = url?.startsWith("file:") && flags.has("--allow-local");
if (!flags.has("--confirm-empty") || !url || (!isLocal && (!/^libsql:\/\/|^https:\/\//.test(url) || !authToken))) {
  console.error("Refusing: explicitly confirm an empty database and provide remote credentials (or --allow-local for a disposable file).");
  process.exit(1);
}

const client = createClient({ url, ...(authToken ? { authToken } : {}) });
try {
  const existing = await client.execute("SELECT name FROM sqlite_master WHERE type IN ('table','view','trigger') AND name NOT LIKE 'sqlite_%' LIMIT 1");
  if (existing.rows.length) throw new Error("Database is not empty; initialization was not attempted.");

  const files = ["../drizzle/fresh/0000_schema.sql", "../drizzle/fresh/0001_catalog.sql"];
  const sql = (await Promise.all(files.map((file) => readFile(new URL(file, import.meta.url), "utf8"))))
    .flatMap((text) => text.split("--> statement-breakpoint").map((statement) => statement.trim()).filter(Boolean));
  // CREATE statements have no IF NOT EXISTS. Any concurrent object conflict
  // makes the batch fail and roll back instead of modifying an existing DB.
  await client.batch(sql, "write");
  const checks = await client.batch([
    "SELECT COUNT(*) AS count FROM sqlite_master WHERE type='table' AND name NOT LIKE 'sqlite_%'",
    "SELECT COUNT(*) AS count FROM posts WHERE status='published'",
    "SELECT COUNT(*) AS count FROM projects WHERE status='published'",
    "SELECT COUNT(*) AS count FROM leads",
    "SELECT COUNT(*) AS count FROM users",
  ], "read");
  const counts = checks.map((result) => Number(result.rows[0].count));
  if (counts.join(",") !== "27,1,4,0,0") throw new Error("Post-initialization verification did not match the catalog snapshot.");
  console.log("Fresh database initialized: 27 tables, 1 published post, 4 published projects, no leads or users.");
} catch (error) {
  // Avoid emitting connection details or credentials in CLI/build logs.
  if (error instanceof Error && /^(Database is not empty|Post-initialization verification)/.test(error.message)) console.error(error.message);
  else console.error("Fresh database initialization failed:", error?.code || error?.name || "unknown error");
  process.exitCode = 1;
} finally {
  client.close();
}
