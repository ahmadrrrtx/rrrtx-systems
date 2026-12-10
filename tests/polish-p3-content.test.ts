import { beforeAll, afterAll, afterEach, describe, expect, it, vi } from "vitest";
import { sql, eq } from "drizzle-orm";
import { posts } from "../src/lib/schema";
import { getPublicPosts, getPostBySlug } from "../src/lib/queries";
import { db } from "../src/lib/db";
import { postCatalog, supplementalPostRows } from "../src/lib/post-data";
import { isLocalEditorialPreview } from "../src/lib/polish-insight-posts";
import { insightPostExists } from "../src/lib/route-existence";


// The authored previews are opt-in; all DB fixtures remain in memory.
const previewEnv = vi.hoisted(() => {
  const previous = process.env.RRRTX_LOCAL_EDITORIAL_PREVIEW;
  process.env.RRRTX_LOCAL_EDITORIAL_PREVIEW = "1";
  return { previous };
});

// A private in-memory SQLite instance: never reads or writes a deployed DB.
vi.mock("../src/lib/db", async () => {
  const { createClient } = await import("@libsql/client");
  const { drizzle } = await import("drizzle-orm/libsql");
  return { db: drizzle(createClient({ url: "file::memory:" })) };
});

const makeSlug = "make-google-sheets-http-gmail-automation";
const gemmaSlug = "self-hosted-rss-digest-gemma-ollama";

beforeAll(async () => {
  await db.run(sql`CREATE TABLE posts (
    id INTEGER PRIMARY KEY AUTOINCREMENT, slug TEXT NOT NULL UNIQUE,
    title TEXT NOT NULL, excerpt TEXT, content TEXT NOT NULL, cover_image_url TEXT,
    tags TEXT, meta_title TEXT, meta_description TEXT, status TEXT,
    published_at INTEGER, created_at INTEGER, updated_at INTEGER
  )`);
});

afterEach(async () => {
  vi.restoreAllMocks();
  await db.delete(posts);
});

afterAll(() => {
  if (previewEnv.previous === undefined) delete process.env.RRRTX_LOCAL_EDITORIAL_PREVIEW;
  else process.env.RRRTX_LOCAL_EDITORIAL_PREVIEW = previewEnv.previous;
});

describe("P3 authored Insights and DB precedence", () => {
  it("has real substantive articles, metadata, sources, privacy and preview date caveats", () => {
    for (const slug of [makeSlug, gemmaSlug]) {
      const row = postCatalog[slug];
      expect(row).toBeDefined();
      expect(row.content.length).toBeGreaterThan(3500);
      expect(row.content.match(/^## /gm)?.length).toBeGreaterThanOrEqual(4);
      expect(row.metaTitle!.length).toBeGreaterThan(20);
      expect(row.metaDescription!.length).toBeGreaterThan(90);
      expect(row.content).toContain("Local editorial preview");
      expect(row.content).toContain("has not yet been published to production");
      expect(row.publishedAt).toBeNull();
      expect(isLocalEditorialPreview(row)).toBe(true);
      expect(row.createdAt?.toISOString()).toBe("2026-12-06T00:00:00.000Z");
    }
    expect(postCatalog[makeSlug].content).toContain("polling trigger");
    expect(postCatalog[makeSlug].content).toContain("not evidence of a 90-second guarantee");
    expect(postCatalog[makeSlug].content).not.toMatch(/instagram\.com|drive\.google\.com|hooks\.slack\.com/i);
    expect(postCatalog[gemmaSlug].content).toContain("8,192-token context");
    expect(postCatalog[gemmaSlug].content).toContain("not an independent price quote");
    expect(supplementalPostRows(new Set([makeSlug])).some((p) => p.slug === makeSlug)).toBe(false);
  });

  it("supplements missing slugs, but a published, draft, or future DB row wins", async () => {
    expect((await getPublicPosts()).map((p) => p.slug)).toEqual(expect.arrayContaining([makeSlug, gemmaSlug]));
    expect((await getPostBySlug(makeSlug))?.title).toBe(postCatalog[makeSlug].title);
    expect(await insightPostExists(makeSlug)).toBe(true);
    expect(await insightPostExists("missing-post-test")).toBe(false);
    await db.insert(posts).values({
      // Even a DB row using the preview's negative ID must remain authoritative.
      id: postCatalog[makeSlug].id,
      slug: makeSlug, title: "Database article", content: "DB-owned content", status: "published",
      publishedAt: new Date("2026-01-01T00:00:00Z"),
    });
    let list = await getPublicPosts();
    expect(list.filter((p) => p.slug === makeSlug)).toHaveLength(1);
    expect(list.find((p) => p.slug === makeSlug)?.title).toBe("Database article");
    expect(isLocalEditorialPreview(list.find((p) => p.slug === makeSlug)!)).toBe(false);
    expect(isLocalEditorialPreview({ ...postCatalog[makeSlug], id: 1 })).toBe(false);
    expect((await getPostBySlug(makeSlug))?.title).toBe("Database article");
    expect(await insightPostExists(makeSlug)).toBe(true);

    await db.update(posts).set({ status: "draft" }).where(eq(posts.slug, makeSlug));
    list = await getPublicPosts();
    expect(list.some((p) => p.slug === makeSlug)).toBe(false);
    expect(await getPostBySlug(makeSlug)).toBeNull();
    expect(await insightPostExists(makeSlug)).toBe(false);
    expect(list.some((p) => p.slug === gemmaSlug)).toBe(true);

    await db.update(posts).set({ status: "published", publishedAt: new Date("2099-01-01T00:00:00Z") }).where(eq(posts.slug, makeSlug));
    expect((await getPublicPosts()).some((p) => p.slug === makeSlug)).toBe(false);
    expect(await getPostBySlug(makeSlug)).toBeNull();
    expect(await insightPostExists(makeSlug)).toBe(false);

    // A published DB row without a real date is not public either and must
    // continue to suppress the same-slug static preview.
    await db.update(posts).set({ publishedAt: null }).where(eq(posts.slug, makeSlug));
    expect((await getPublicPosts()).some((p) => p.slug === makeSlug)).toBe(false);
    expect(await getPostBySlug(makeSlug)).toBeNull();
    expect(await insightPostExists(makeSlug)).toBe(false);
  });

  it("does not mistake inherited object properties for static slugs", async () => {
    for (const slug of ["constructor", "toString", "__proto__"]) {
      expect(await getPostBySlug(slug)).toBeNull();
      expect(await insightPostExists(slug)).toBe(false);
    }
    // A genuinely published DB row using one of those slugs still wins.
    await db.insert(posts).values({
      slug: "constructor", title: "Real DB article", content: "DB-owned content",
      status: "published", publishedAt: new Date("2026-01-01T00:00:00Z"),
    });
    expect((await getPostBySlug("constructor"))?.title).toBe("Real DB article");
    expect(await insightPostExists("constructor")).toBe(true);
  });

  it("excludes the preview drafts from the default public catalog", async () => {
    vi.stubEnv("RRRTX_LOCAL_EDITORIAL_PREVIEW", "");
    try {
      vi.resetModules();
      const defaultCatalog = await import("../src/lib/post-data");
      expect(defaultCatalog.postCatalog[makeSlug]).toBeUndefined();
      expect(defaultCatalog.postCatalog[gemmaSlug]).toBeUndefined();
      expect(defaultCatalog.catalogPostRows().map((row) => row.slug)).toContain("website-development-cost-pakistan");
    } finally {
      vi.unstubAllEnvs();
    }
  });

  it("falls back to the catalog if the DB is unavailable", async () => {
    vi.spyOn(console, "error").mockImplementation(() => {});
    vi.spyOn(db, "select").mockImplementation(() => { throw new Error("test outage"); });
    expect((await getPublicPosts()).map((p) => p.slug)).toEqual(expect.arrayContaining([makeSlug, gemmaSlug]));
    expect((await getPostBySlug(gemmaSlug))?.slug).toBe(gemmaSlug);
    expect(await getPostBySlug("constructor")).toBeNull();
    // The proxy must not invent a definitive 404 during an outage.
    expect(await insightPostExists("missing-post-test")).toBeNull();
    expect(await insightPostExists(gemmaSlug)).toBeNull();
  });
});
