import { notFound } from "next/navigation";
import { eq } from "drizzle-orm";
import type { Metadata } from "next";
import { db } from "@/lib/db";
import { clientAgreements } from "@/lib/schema";
import { SignClient } from "./SignClient";

export const dynamic = "force-dynamic";

// Signing links are private (unguessable token) — keep them out of search.
export const metadata: Metadata = {
  robots: { index: false, follow: false },
  title: "Review & sign | RRRTX SYSTEMS",
};

export default async function SignPage({ params }: { params: Promise<{ token: string }> }) {
  const { token } = await params;
  if (!/^[a-f0-9]{16,64}$/.test(token)) notFound();

  const [row] = await db
    .select({ id: clientAgreements.id })
    .from(clientAgreements)
    .where(eq(clientAgreements.shareToken, token))
    .limit(1);
  if (!row) notFound();

  return <SignClient token={token} />;
}
