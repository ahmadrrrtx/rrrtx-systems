import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { SESSION_COOKIE, verifySessionToken } from "@/lib/session";
import { insightPostExists, shareTokenExists } from "@/lib/route-existence";

/**
 * Proxied dynamic routes (trimmed in P6 — plan §b):
 *
 * - `/dashboard/*` stays admin-only.
 * - `/sign/:token` (Agreement & Invoice Studio) is private and gets a real
 *   404 before streaming begins when the token does not exist.
 * - `/insights/:slug` checks DB publication precedence and the static catalog
 *   before streaming. A definitive miss uses the same readable 404 rewrite.
 * - Other legacy existence checks (/services, /blog, /locations, /verify,
 *   partner portal) remain removed: those URLs redirect before this proxy,
 *   and `/work/[slug]` uses `dynamicParams = false` for real 404s.
 *
 * A `null` result means "could not determine" — for example during a database
 * outage — and is treated as "let the request through" so availability is
 * preserved.
 */

const REWRITE_TARGET = "/__rrrtx_not_found__";

function notFound(request: NextRequest) {
  return NextResponse.rewrite(new URL(REWRITE_TARGET, request.url), {
    status: 404,
    headers: { "X-Robots-Tag": "noindex, nofollow, noarchive" },
  });
}

function segmentAfter(pathname: string, prefix: string): string {
  return pathname.slice(prefix.length).split("/")[0] || "";
}

function privateResponse(): NextResponse {
  const response = NextResponse.next();
  response.headers.set("X-Robots-Tag", "noindex, nofollow, noarchive");
  response.headers.set("Cache-Control", "private, no-store");
  return response;
}

async function checkSignToken(request: NextRequest): Promise<NextResponse | null> {
  const pathname = request.nextUrl.pathname;
  if (!pathname.startsWith("/sign/")) return null;
  const token = segmentAfter(pathname, "/sign/");
  // Signing links are hex tokens; reject other shapes before the DB.
  if (!/^[a-f0-9]{16,64}$/.test(token)) return notFound(request);
  if (pathname !== `/sign/${token}`) return null;
  if ((await shareTokenExists(token)) === false) return notFound(request);
  // Private signing links must stay out of caches and indexes.
  return privateResponse();
}

export async function proxy(request: NextRequest) {
  const pathname = request.nextUrl.pathname;

  // ── Admin dashboard ─────────────────────────────────────────────────────
  if (pathname.startsWith("/dashboard")) {
    const isLogin = pathname === "/dashboard/login";
    const session = await verifySessionToken(request.cookies.get(SESSION_COOKIE)?.value);
    if (!isLogin && (!session || session.role !== "admin")) {
      const loginUrl = new URL("/dashboard/login", request.url);
      loginUrl.searchParams.set("next", pathname);
      return NextResponse.redirect(loginUrl);
    }
    if (isLogin && session?.role === "admin") {
      return NextResponse.redirect(new URL("/dashboard", request.url));
    }
    return privateResponse();
  }

  // ── Insights: reject definitively missing/draft/future rows before SSR. ──
  if (pathname.startsWith("/insights/")) {
    // Keep non-navigation methods on the existing route path.
    if (request.method !== "GET" && request.method !== "HEAD") return NextResponse.next();
    let slug: string;
    try {
      // Next's dynamic segment value is URI-encoded after route matching.
      // Mirror that representation so escaped or non-ASCII DB slugs are not
      // falsely classified as missing by the precheck.
      slug = encodeURIComponent(decodeURIComponent(segmentAfter(pathname, "/insights/")));
    } catch {
      return NextResponse.next();
    }
    if (slug && (await insightPostExists(slug)) === false) return notFound(request);
    return NextResponse.next();
  }

  // ── Private signing links ───────────────────────────────────────────────
  return (await checkSignToken(request)) ?? NextResponse.next();
}

export const config = {
  matcher: ["/dashboard/:path*", "/sign/:token", "/insights/:slug"],
};
