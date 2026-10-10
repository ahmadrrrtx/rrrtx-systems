// Agreement & Invoice Studio — admin: list documents / create a new document.

import { NextResponse } from "next/server";
import { desc, like } from "drizzle-orm";
import { db } from "@/lib/db";
import { clientAgreements } from "@/lib/schema";
import { requireAuth } from "@/lib/auth-check";
import { cleanText, enforceRateLimit, isValidEmail, readJsonBody } from "@/lib/request-security";
import {
  canonicalizePayload,
  formatDocumentNo,
  hashAgreementPayload,
  newShareToken,
  type AgreementPayload,
} from "@/lib/agreement-docs";

export async function GET(request: Request) {
  const auth = await requireAuth(request);
  if (auth) return auth;

  try {
    const rows = await db
      .select({
        id: clientAgreements.id,
        documentNo: clientAgreements.documentNo,
        docType: clientAgreements.docType,
        status: clientAgreements.status,
        clientEmail: clientAgreements.clientEmail,
        sentAt: clientAgreements.sentAt,
        viewedAt: clientAgreements.viewedAt,
        viewCount: clientAgreements.viewCount,
        signedName: clientAgreements.signedName,
        signedAt: clientAgreements.signedAt,
        createdAt: clientAgreements.createdAt,
      })
      .from(clientAgreements)
      .orderBy(desc(clientAgreements.createdAt))
      .limit(500);
    return NextResponse.json(rows, { headers: { "Cache-Control": "no-store" } });
  } catch (error) {
    console.error("List agreements error:", error);
    return NextResponse.json({ error: "Failed to list documents" }, { status: 500 });
  }
}

export async function POST(request: Request) {
  const auth = await requireAuth(request);
  if (auth) return auth;
  const rateError = enforceRateLimit(request, "agreements-create", { limit: 60, windowMs: 60 * 1000 });
  if (rateError) return rateError;

  try {
    const body = await readJsonBody<Record<string, unknown>>(request, 40_000);
    if (!body) return NextResponse.json({ error: "Invalid request" }, { status: 400 });

    const payload = canonicalizePayload(body as Partial<AgreementPayload>);
    if (payload.docType !== "invoice") {
      if (!payload.clName || !payload.projTitle) {
        return NextResponse.json(
          { error: "Client name and project title are required for agreements." },
          { status: 400 }
        );
      }
      if (!(payload.total > 0)) {
        return NextResponse.json({ error: "Total project price must be greater than zero." }, { status: 400 });
      }
    } else if (!payload.items.some((it) => it.desc)) {
      return NextResponse.json({ error: "Add at least one invoice line item." }, { status: 400 });
    }
    if (payload.clEmail && !isValidEmail(payload.clEmail)) {
      return NextResponse.json({ error: "Client email is not valid." }, { status: 400 });
    }

    const year = new Date().getFullYear();
    const existing = await db
      .select({ documentNo: clientAgreements.documentNo })
      .from(clientAgreements)
      .where(like(clientAgreements.documentNo, `RRRTX-${year}-%`));

    let seq = existing.length + 1;
    const taken = new Set(existing.map((row) => row.documentNo));
    let documentNo = formatDocumentNo(year, seq);
    while (taken.has(documentNo) && seq < existing.length + 100) {
      seq += 1;
      documentNo = formatDocumentNo(year, seq);
    }
    if (taken.has(documentNo)) documentNo = `${formatDocumentNo(year, seq)}-${Date.now() % 1000}`;

    payload.docNo = cleanText(body.docNo, 40) || documentNo;
    const contentHash = hashAgreementPayload(payload);

    const [created] = await db
      .insert(clientAgreements)
      .values({
        documentNo: payload.docNo,
        docType: payload.docType,
        status: "draft",
        shareToken: newShareToken(),
        payload: JSON.stringify(payload),
        contentHash,
        clientEmail: payload.clEmail || null,
      })
      .returning({ id: clientAgreements.id, documentNo: clientAgreements.documentNo, shareToken: clientAgreements.shareToken });

    return NextResponse.json({ success: true, id: created.id, documentNo: created.documentNo, shareToken: created.shareToken }, { status: 201 });
  } catch (error) {
    console.error("Create agreement error:", error);
    return NextResponse.json({ error: "Failed to create document" }, { status: 500 });
  }
}
