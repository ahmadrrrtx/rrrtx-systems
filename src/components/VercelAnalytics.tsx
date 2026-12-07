"use client";

import { usePathname } from "next/navigation";
import { Analytics } from "@vercel/analytics/next";
import { isPrivateSurface } from "@/lib/consent";

/**
 * Vercel Web Analytics loader.
 *
 * Cookieless and aggregate — owner decision (plan §flags, 2026-12-06): runs
 * unconditionally (no consent gate; the GA loader was removed with the cookie
 * banner). Still skipped on private dashboard surfaces, where page URLs can
 * contain record identifiers.
 */
export function VercelAnalytics() {
  const pathname = usePathname();

  if (isPrivateSurface(pathname)) return null;

  return <Analytics />;
}
