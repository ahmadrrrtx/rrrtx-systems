import { NextResponse } from "next/server";
import { getPublicPosts } from "@/lib/queries";
import { getWorkSlugs } from "@/lib/work";
import { getSystemSlugs } from "@/lib/systems-data";
import { SITE_URL } from "@/lib/site-config";

export const dynamic = "force-dynamic";

const STATIC_LAST_MODIFIED = "2026-12-06";

function toDateString(value: unknown, fallback = STATIC_LAST_MODIFIED): string {
  if (!value) return fallback;
  const date = value instanceof Date ? value : new Date(value as string | number);
  return Number.isNaN(date.getTime()) ? fallback : date.toISOString().split("T")[0];
}

function escapeXml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}

function renderSitemap(entries: Array<{ url: string; lastmod: string }>) {
  return `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${entries
    .map(
      (entry) => `  <url>
    <loc>${escapeXml(entry.url)}</loc>
    <lastmod>${entry.lastmod}</lastmod>
  </url>`,
    )
    .join("\n")}
</urlset>`;
}

/**
 * P6 sitemap — only the new IA (plan §b): the14 named destinations plus the
 * typed case-study family and the DB-owned insight slugs. Old URLs301 away and
 * must never appear here.
 */
export async function GET() {
  const baseUrl = SITE_URL.replace(/\/$/, "");
  const staticPaths = [
    "/",
    "/work",
    "/systems",
    "/pricing",
    "/about",
    "/insights",
    "/audit",
    "/roi",
    "/open-source",
    "/contact",
    "/privacy",
    "/terms",
    "/cookies",
    "/refunds",
  ];

  const staticPages = staticPaths.map((path) => ({
    url: `${baseUrl}${path === "/" ? "" : path}`,
    lastmod: STATIC_LAST_MODIFIED,
  }));

  const [workSlugs, posts] = await Promise.all([getWorkSlugs(), getPublicPosts()]);
  const systemSlugs = getSystemSlugs();

  const entries = [
    ...staticPages,
    ...workSlugs.map((slug) => ({
      url: `${baseUrl}/work/${slug}`,
      lastmod: STATIC_LAST_MODIFIED,
    })),
    ...systemSlugs.map((slug) => ({
      url: `${baseUrl}/systems/${slug}`,
      lastmod: STATIC_LAST_MODIFIED,
    })),
    ...posts.map((post) => ({
      url: `${baseUrl}/insights/${post.slug}`,
      lastmod: toDateString(post.updatedAt || post.publishedAt || post.createdAt),
    })),
  ];

  const uniqueEntries = Array.from(
    new Map(entries.map((entry) => [entry.url, entry])).values(),
  );
  return new NextResponse(renderSitemap(uniqueEntries), {
    headers: {
      "Content-Type": "application/xml; charset=utf-8",
      "Cache-Control": "public, max-age=0, s-maxage=3600, stale-while-revalidate=86400",
    },
  });
}
