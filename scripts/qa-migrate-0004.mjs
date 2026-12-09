/**
 * Owner-operated, QA-clone-only rehearsal of drizzle/0004_redesign_content.sql.
 * Place in the repository's scripts/ directory and follow TURSO-RUNBOOK.md.
 * This intentionally refuses file URLs and non-QA names except in --self-test.
 * No database URL, token, row content, or raw error is printed by this script.
 */
import { createClient } from '@libsql/client';
import { createHash } from 'node:crypto';
import { execFileSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { createInterface } from 'node:readline/promises';
import { stdin, stdout } from 'node:process';

const SQL_FILE = 'drizzle/0004_redesign_content.sql';
const SQL_SHA256 = '32d8f94f1ad3be038717615a639a4108e71e627c9446f7c45105a5e78c48ec92';
const hash = (value) => createHash('sha256').update(value).digest('hex');
const hashJson = (value) => hash(JSON.stringify(value, (_, item) => typeof item === 'bigint' ? item.toString() : item));
function fail(message) { throw new Error(message); }

function loadMigration() {
  const raw = readFileSync(SQL_FILE, 'utf8');
  if (hash(raw) !== SQL_SHA256) fail('The reviewed SQL file hash does not match. Stop and verify the exact file and line endings.');
  // The hash pins the exact reviewed SQL; this is not a general SQL parser.
  const stmts = raw.replace(/^\s*--.*$/gm, '').split(';').map(s => s.trim()).filter(Boolean);
  if (stmts.length !== 29) fail('Unexpected statement count; refusing to proceed.');
  const changes = stmts.slice(0, 27).map((sql) => {
    const m = /^UPDATE posts SET content = replace\(content, '([^']*)', '([^']*)'\)$/i.exec(sql);
    if (!m) fail('Unexpected posts statement; refusing to proceed.');
    return [m[1], m[2]];
  });
  if (!/^DELETE FROM site_settings WHERE key IN\s*\([\s\S]*\)$/i.test(stmts[27]) ||
      !/^DELETE FROM content_pages$/i.test(stmts[28])) fail('Unexpected delete statements; refusing to proceed.');
  const keys = [...stmts[27].matchAll(/'([^']+)'/g)].map(m => m[1]);
  return { stmts, changes, keys };
}

async function snapshot(db) {
  const schema = (await db.execute("SELECT type, name, tbl_name, sql FROM sqlite_schema WHERE name NOT LIKE 'sqlite_%' AND type IN ('table','index','view','trigger') ORDER BY type, name")).rows;
  const tableNames = new Set(schema.filter(r => r.type === 'table').map(r => r.name));
  for (const table of ['leads', 'posts', 'site_settings', 'content_pages']) {
    if (!tableNames.has(table)) fail(`Required table missing: ${table}. Do not run this migration.`);
  }
  // Unknown trigger or incoming FK behavior can cause side effects beyond 0004.
  if (schema.some(r => r.type === 'trigger')) fail('Database has triggers; stop for manual dependency review.');
  if (schema.some(r => r.type === 'table' && typeof r.sql === 'string' && /\breferences\s+[`"\[]?(posts|site_settings|content_pages)\b/i.test(r.sql))) {
    fail('A table may reference migrated content; stop for manual foreign-key review.');
  }
  const posts = (await db.execute('SELECT id, slug, title, status, tags, content FROM posts ORDER BY id')).rows
    .map(r => ({ id: r.id, slug: r.slug, title: r.title, status: r.status, tags: r.tags, content: r.content }));
  if (posts.some(row => typeof row.content !== 'string')) fail('Unexpected posts.content value; stop for review.');
  const settings = (await db.execute('SELECT key, value FROM site_settings ORDER BY key')).rows
    .map(r => ({ key: r.key, value: r.value }));
  const leads = (await db.execute('SELECT COUNT(*) AS n FROM leads')).rows[0].n;
  const pages = (await db.execute('SELECT COUNT(*) AS n FROM content_pages')).rows[0].n;
  return { schemaHash: hashJson(schema.map(r => [r.type, r.name, r.tbl_name, r.sql])), posts, settings, leads, pages };
}

function expectedAfter(before, { changes, keys }) {
  const posts = before.posts.map(row => ({
    ...row,
    content: changes.reduce((content, [from, to]) => content.split(from).join(to), row.content),
  }));
  const settings = before.settings.filter(row => !keys.includes(row.key));
  return { schemaHash: before.schemaHash, posts, settings, leads: before.leads, pages: 0 };
}

function sameSnapshot(a, b) { return hashJson(a) === hashJson(b); }
function printSummary(before, expected) {
  const changed = before.posts.reduce((n, row, i) => n + (row.content !== expected.posts[i].content ? 1 : 0), 0);
  console.log(`Posts: ${before.posts.length} total; ${changed} predicted to change.`);
  console.log(`Selected settings: ${before.settings.length - expected.settings.length} predicted for deletion.`);
  console.log(`Legal-page rows: ${before.pages} predicted for deletion. Leads: ${before.leads}.`);
}

function cli(...args) {
  try { return execFileSync('turso', args, { encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] }).trim(); }
  catch { fail('Turso CLI lookup failed. Check login, organization, database names and plan; no migration was requested.'); }
}
function canonicalUrl(raw) {
  let url;
  try { url = new URL(raw); } catch { fail('Unexpected database URL from Turso CLI.'); }
  if (!['libsql:', 'https:'].includes(url.protocol) || url.username || url.password || url.search || url.hash || (url.pathname !== '/' && url.pathname !== '')) {
    fail('Unexpected database URL format; refusing to connect.');
  }
  return url;
}

async function selfTest(migration) {
  const db = createClient({ url: 'file::memory:' });
  try {
    await db.batch([
      'CREATE TABLE leads (id INTEGER PRIMARY KEY)',
      'CREATE TABLE posts (id INTEGER PRIMARY KEY, slug TEXT, title TEXT, status TEXT, tags TEXT, content TEXT)',
      'CREATE TABLE site_settings (key TEXT PRIMARY KEY, value TEXT)',
      'CREATE TABLE content_pages (slug TEXT PRIMARY KEY)',
      "INSERT INTO leads VALUES (1)",
      "INSERT INTO posts VALUES (1,'synthetic','Test','published','Pakistan','/blog/old /services $500/month Building a business in Punjab?')",
      "INSERT INTO site_settings VALUES ('contact_email','old@example.invalid')",
      "INSERT INTO site_settings VALUES ('unrelated_key','keep')",
      "INSERT INTO content_pages VALUES ('privacy')",
    ], 'write');
    const before = await snapshot(db);
    let rejected = false;
    try { await db.batch([...migration.stmts, 'SELECT * FROM intentionally_missing_table'], 'write'); }
    catch { rejected = true; }
    if (!rejected || !sameSnapshot(before, await snapshot(db))) fail('Synthetic rollback test failed.');
    await db.batch(migration.stmts, 'write');
    if (!sameSnapshot(expectedAfter(before, migration), await snapshot(db))) fail('Synthetic migration verification failed.');
    console.log('Synthetic local test passed: statement parsing, atomic rollback, and expected changes.');
    console.log('This does not verify remote Turso behavior or your real backup/data.');
  } finally { db.close(); }
}

async function main() {
  const mode = process.argv[2] || '--check';
  if (!['--self-test', '--check', '--apply'].includes(mode) || process.argv.length > 3) fail('Use --self-test, --check or --apply.');
  const migration = loadMigration();
  if (mode === '--self-test') return selfTest(migration);

  const qaName = process.env.QA_DB_NAME?.trim() || '';
  const prodName = process.env.PROD_DB_NAME?.trim() || '';
  if (!/^rrrtx-release-qa(?:-[a-z0-9]+)*$/.test(qaName) || qaName.length > 32) fail('QA_DB_NAME must be rrrtx-release-qa or a hyphenated QA suffix (max 32 characters).');
  if (!/^[a-z0-9][a-z0-9-]{0,31}$/.test(prodName) || prodName === qaName) fail('Set a distinct, independently verified PROD_DB_NAME.');
  const qa = canonicalUrl(cli('db', 'show', qaName, '--url'));
  const prod = canonicalUrl(cli('db', 'show', prodName, '--url'));
  if (qa.host.toLowerCase() === prod.host.toLowerCase()) fail('QA and production resolve to the same database host; refusing to proceed.');
  console.log(`Target: QA clone ${qaName}. Production comparison: ${prodName}.`);
  console.log('The names must have been verified independently against the running production configuration.');
  if (mode === '--apply') {
    if (!stdin.isTTY || !stdout.isTTY) fail('Apply requires an interactive terminal.');
    const prompt = createInterface({ input: stdin, output: stdout });
    let confirmation;
    try { confirmation = await prompt.question(`Type exactly APPLY ${qaName} to alter this clone: `); }
    finally { prompt.close(); }
    if (confirmation !== `APPLY ${qaName}`) fail('Confirmation did not match; no migration was requested.');
  }
  // Created by the authenticated owner CLI for THIS database only. Tokens are
  // captured in memory, never printed, and automatically expire after a day.
  const args = ['db', 'tokens', 'create', qaName, '--expiration', '1d'];
  if (mode === '--check') args.push('--read-only');
  const token = cli(...args);
  if (!token || /\s/.test(token)) fail('Unexpected token output; stop and inspect CLI behavior privately.');
  const db = createClient({ url: qa.toString(), authToken: token });
  try {
    const before = await snapshot(db);
    const expected = expectedAfter(before, migration);
    printSummary(before, expected);
    if (mode === '--check') {
      console.log('Read-only check finished. No migration was applied.');
      return;
    }
    // @libsql/client.batch(..., 'write') is one implicit transaction: all or
    // nothing on statement failure. A network interruption can leave outcome
    // unknown, so the owner must inspect the clone before any retry.
    await db.batch(migration.stmts, 'write');
    const after = await snapshot(db);
    if (!sameSnapshot(expected, after)) fail('Migration committed but verification differed. Stop; inspect the QA clone and its backup.');
    console.log('QA migration committed and data/schema checks matched the expected result.');
    console.log('Still manually review affected posts, legal fallbacks and application behavior before any release.');
  } finally { db.close(); }
}

main().catch((error) => {
  // Deliberately omit raw driver errors: they can contain connection details.
  const known = new Set([
    'Synthetic rollback test failed.', 'Synthetic migration verification failed.',
    'Turso CLI lookup failed. Check login, organization, database names and plan; no migration was requested.',
  ]);
  const msg = error instanceof Error ? error.message : '';
  const safe = known.has(msg) || /^(The reviewed SQL|Unexpected statement|Unexpected posts statement|Unexpected delete statements|Required table missing:|Database has triggers;|A table may reference|Unexpected posts\.content|Use --self-test|QA_DB_NAME must|Set a distinct|Unexpected database URL|QA and production|Apply requires|Confirmation did not|Unexpected token output|Migration committed but)/.test(msg);
  console.error(safe ? `STOP: ${msg}` : 'STOP: an operation failed or its outcome is unknown. Inspect the QA clone privately before retrying; do not share credentials or raw logs.');
  process.exitCode = 1;
});
