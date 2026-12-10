/*
 * Run after a production build: P3_EXPECT_PREVIEW=1 node tests/integration/insights-proxy.mjs
 * For a default build with no editorial flag: P3_EXPECT_PREVIEW=0 node ...
 * This script forces its own disposable local SQLite DB and removes it on exit.
 * It never connects to or changes a deployed database.
 */
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import http from "node:http";
import assert from "node:assert/strict";

const expectPreview = process.env.P3_EXPECT_PREVIEW === "1";
const temp = fs.mkdtempSync(path.join(fs.existsSync("/dev/shm") ? "/dev/shm" : os.tmpdir(), "rrrtx-insights-proxy-"));
const dbFile = path.join(temp, "test.db");
process.env.TURSO_DATABASE_URL = `file:${dbFile}`;
delete process.env.TURSO_AUTH_TOKEN;
delete process.env.ADMIN_EMAIL;
delete process.env.ADMIN_PASSWORD;
delete process.env.ADMIN_SESSION_SECRET;
if (expectPreview) process.env.RRRTX_LOCAL_EDITORIAL_PREVIEW = "1";
else delete process.env.RRRTX_LOCAL_EDITORIAL_PREVIEW;
process.env.NODE_ENV = "production";

const { createClient } = await import("@libsql/client");
const { default: next } = await import("next");
const { chromium, devices } = await import("playwright");
const slug = "make-google-sheets-http-gmail-automation";
const pathFor = (value) => `/insights/${encodeURIComponent(value)}`;

(async () => {
  const db = createClient({ url: `file:${dbFile}` });
  let server, app, browser;
  try {
    await db.execute(`CREATE TABLE posts (
      id INTEGER PRIMARY KEY AUTOINCREMENT, slug TEXT NOT NULL UNIQUE,
      title TEXT NOT NULL, excerpt TEXT, content TEXT NOT NULL, cover_image_url TEXT,
      tags TEXT, meta_title TEXT, meta_description TEXT, status TEXT,
      published_at INTEGER, created_at INTEGER, updated_at INTEGER
    )`);
    // Next's internal rewrite must know the actual port, not the placeholder 0.
    const port = 3224;
    app = next({ dev: false, dir: process.cwd(), hostname: "127.0.0.1", port });
    await app.prepare();
    server = http.createServer(app.getRequestHandler());
    await new Promise((resolve, reject) => server.listen(port, "127.0.0.1", resolve).on("error", reject));
    const base = `http://127.0.0.1:${port}`;
    browser = await chromium.launch({ headless: true });
    const context = await browser.newContext({ javaScriptEnabled: false, viewport: { width: 1440, height: 900 } });
    const page = await context.newPage();

    async function visit(itemSlug) {
      const response = await page.goto(base + pathFor(itemSlug), { waitUntil: "load" });
      const heading = page.locator("main h1").first();
      const robots = await page.locator('meta[name="robots"]').evaluateAll((nodes) => nodes.map((node) => node.getAttribute("content")));
      return {
        status: response.status(), headers: response.headers(),
        headingVisible: await heading.isVisible(), heading: await heading.textContent({ timeout: 1000 }).catch(() => null),
        robots, html: await page.content(),
      };
    }
    async function sitemap() {
      const response = await fetch(base + "/sitemap.xml");
      assert.equal(response.status, 200);
      return response.text();
    }
    function assertReadable404(row) {
      assert.equal(row.status, 404);
      assert.equal(row.headingVisible, true);
      assert.match(row.headers["x-robots-tag"] || "", /noindex/i);
      assert.match(row.headers["cache-control"] || "", /no-store/i);
    }

    let row = await visit(slug);
    assert.equal(row.status, expectPreview ? 200 : 404);
    assert.equal(row.headingVisible, true);
    if (expectPreview) {
      assert(row.robots.some((value) => /noindex/i.test(value)));
      assert(!row.html.includes('"datePublished"'));
    } else assertReadable404(row);
    assert(!(await sitemap()).includes(slug));
    console.log("static fallback", JSON.stringify({ preview: expectPreview, status: row.status, visible: row.headingVisible }));

    // Deliberately collide with the static preview's negative ID. A published
    // DB row must still own its date, metadata, page and sitemap entry.
    const past = 1767225600;
    await db.execute({
      sql: `INSERT INTO posts (id,slug,title,content,status,published_at,created_at,updated_at) VALUES (?,?,?,?,?,?,?,?)`,
      args: [-2002, slug, "Temporary DB-owned article", "Safe disposable test content.", "published", past, past, past],
    });
    row = await visit(slug);
    assert.equal(row.status, 200);
    assert.equal(row.headingVisible, true);
    assert.equal(row.heading, "Temporary DB-owned article");
    assert(!row.robots.some((value) => /noindex/i.test(value)));
    assert(row.html.includes('"datePublished":"2026-01-01T00:00:00.000Z"'));
    assert((await sitemap()).includes(slug));
    console.log("published DB row with colliding ID", JSON.stringify({ status: row.status, heading: row.heading, inSitemap: true }));

    for (const [label, status, publishedAt] of [
      ["draft", "draft", past], ["future", "published", 4070908800], ["undated", "published", null],
    ]) {
      await db.execute({ sql: "UPDATE posts SET status=?, published_at=? WHERE slug=?", args: [status, publishedAt, slug] });
      row = await visit(slug);
      assertReadable404(row);
      assert(!(await sitemap()).includes(slug));
      const head = await fetch(base + pathFor(slug), { method: "HEAD" });
      assert.equal(head.status, 404);
      assert.match(head.headers.get("x-robots-tag") || "", /noindex/i);
      console.log(`${label} DB row`, JSON.stringify({ status: row.status, visible: row.headingVisible, head: head.status }));
    }

    await db.execute({ sql: "DELETE FROM posts WHERE slug=?", args: [slug] });
    row = await visit(slug);
    assert.equal(row.status, expectPreview ? 200 : 404);
    assert.equal(row.headingVisible, true);
    for (const reserved of ["constructor", "toString", "__proto__"]) assertReadable404(await visit(reserved));
    await db.execute({
      sql: "INSERT INTO posts (slug,title,content,status,published_at,created_at,updated_at) VALUES (?,?,?,?,?,?,?)",
      args: ["constructor", "Published reserved-name article", "Safe local test.", "published", past, past, past],
    });
    row = await visit("constructor");
    assert.equal(row.status, 200);
    assert.equal(row.heading, "Published reserved-name article");
    console.log("reserved-name DB row", JSON.stringify({ status: row.status, heading: row.heading }));
    const unicodeSlug = "café-precedence-check";
    await db.execute({
      sql: "INSERT INTO posts (slug,title,content,status,published_at,created_at,updated_at) VALUES (?,?,?,?,?,?,?)",
      // Next supplies the URI-encoded value to this dynamic page.
      args: [encodeURIComponent(unicodeSlug), "Published unicode article", "Safe local test.", "published", past, past, past],
    });
    row = await visit(unicodeSlug);
    assert.equal(row.status, 200);
    assert.equal(row.heading, "Published unicode article");
    console.log("encoded DB slug", JSON.stringify({ status: row.status, heading: row.heading }));
    for (const input of ["space check", "slash/check"]) {
      await db.execute({
        sql: "INSERT INTO posts (slug,title,content,status,published_at,created_at,updated_at) VALUES (?,?,?,?,?,?,?)",
        args: [encodeURIComponent(input), `Encoded ${input}`, "Safe local test.", "published", past, past, past],
      });
      const encoded = await visit(input);
      assert.equal(encoded.status, 200);
      assert.equal(encoded.heading, `Encoded ${input}`);
    }
    console.log("encoded space and slash slugs", JSON.stringify({ status: 200 }));
    await db.execute({
      sql: "INSERT INTO posts (slug,title,content,status,published_at,created_at,updated_at) VALUES (?,?,?,?,?,?,?)",
      args: ["hello-world", "Unreserved escape article", "Safe local test.", "published", past, past, past],
    });
    const escaped = await page.goto(base + "/insights/%68ello%2Dworld", { waitUntil: "load" });
    assert.equal(escaped.status(), 200);
    assert.equal(await page.locator("main h1").first().textContent(), "Unreserved escape article");
    console.log("unreserved escaped URL", JSON.stringify({ status: escaped.status() }));
    await context.close();

    // Keep a stale Next Link on the index while its disposable DB row becomes a
    // draft, then exercise client navigation and the 404 recovery link.
    const clientSlug = "temporary-client-navigation-check";
    await db.execute({
      sql: "INSERT INTO posts (slug,title,content,status,published_at,created_at,updated_at) VALUES (?,?,?,?,?,?,?)",
      args: [clientSlug, "Temporary client navigation check", "Safe local test.", "published", past, past, past],
    });
    for (const [profile, options] of [
      ["desktop", { ...devices["Desktop Chrome"], viewport: { width: 1440, height: 900 } }],
      ["mobile", { ...devices["Pixel 5"], viewport: { width: 390, height: 844 } }],
    ]) {
      await db.execute({ sql: "UPDATE posts SET status='published' WHERE slug=?", args: [clientSlug] });
      const client = await browser.newContext(options);
      const p = await client.newPage();
      let allowArticle = false;
      await p.route("**/*", (route) => {
        const request = route.request();
        const url = new URL(request.url());
        if (url.origin !== base) return route.abort();
        if (url.pathname === pathFor(clientSlug) && !allowArticle && (request.headers().rsc || url.searchParams.has("_rsc"))) return route.abort();
        return route.continue();
      });
      await p.goto(base + "/insights", { waitUntil: "load" });
      const link = p.locator(`h2 a[href="${pathFor(clientSlug)}"]`);
      await link.waitFor({ state: "visible" });
      await link.scrollIntoViewIfNeeded();
      await db.execute({ sql: "UPDATE posts SET status='draft' WHERE slug=?", args: [clientSlug] });
      allowArticle = true;
      await link.click();
      await p.waitForURL(`**${pathFor(clientSlug)}`, { timeout: 10000 });
      await p.getByRole("heading", { name: "This route has not shipped." }).waitFor({ state: "visible", timeout: 10000 });
      await p.getByRole("link", { name: "Return home" }).click();
      await p.waitForURL(base + "/", { timeout: 10000 });
      await p.locator("main h1").first().waitFor({ state: "visible", timeout: 10000 });
      console.log(`${profile} client transition after published-to-draft change`, JSON.stringify({ notFoundVisible: true, returnHomeWorks: true }));
      await client.close();
    }

    // Simulate an outage on the isolated DB, after all ordinary route checks.
    // The proxy deliberately lets an indeterminate request through: static
    // fallbacks still work, but an unknown slug may reach Next's blank 404.
    await db.execute("DROP TABLE posts");
    const noDb = await browser.newContext({ javaScriptEnabled: false });
    const outagePage = await noDb.newPage();
    let response = await outagePage.goto(base + pathFor("website-development-cost-pakistan"), { waitUntil: "load" });
    assert.equal(response.status(), 200);
    assert.equal(await outagePage.locator("main h1").first().isVisible(), true);
    response = await outagePage.goto(base + pathFor("outage-unknown-post"), { waitUntil: "load" });
    const outageVisible = await outagePage.locator("main h1").first().isVisible();
    assert.equal(response.status(), 404);
    console.log("simulated database outage", JSON.stringify({ staticFallbackVisible: true, unknownStatus: response.status(), unknown404Visible: outageVisible }));
    await noDb.close();
  } finally {
    if (browser) await browser.close();
    if (server) await new Promise((resolve) => server.close(resolve));
    if (app) await app.close();
    db.close();
    fs.rmSync(temp, { recursive: true, force: true });
    console.log("Disposable database removed:", !fs.existsSync(temp));
  }
})().catch((error) => { console.error(error); process.exitCode = 1; });
