// Agreement & Invoice Studio — admin: fetch one / update draft / void / delete.

import { NextResponse } from "next/server";
import { eq } from "drizzle-orm";
import { db } from "@/lib/db";
import { clientAgreements } from "@/lib/schema";
import { requireAuth } from "@/lib/auth-check";
import { enforceRateLimit, isValidEmail, readJsonBody } from "@/lib/request-security";
import {
  AGREEMENT_STATUSES,
  canonicalizePayload,
  hashAgreementPayload,
  type AgreementStatus,
  type AgreementPayload,
} from "@/lib/agreement-docs";

export async function GET(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const auth = await requireAuth(request);
  if (auth) return auth;

  try {
    const { id } = await params;
    const docId = parseInt(id, 10);
    if (!Number.isInteger(docId)) return NextResponse.json({ error: "Invalid id" }, { status: 400 });
    const [row] = await db.select().from(clientAgreements).where(eq(clientAgreements.id, docId)).limit(1);
    if (!row) return NextResponse.json({ error: "Not found" }, { status: 404 });
    return NextResponse.json(row, { headers: { "Cache-Control": "no-store" } });
  } catch (error) {
    console.error("Fetch agreement error:", error);
    return NextResponse.json({ error: "Failed to fetch document" }, { status: 500 });
  }
}

export async function PATCH(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const auth = await requireAuth(request);
  if (auth) return auth;
  const rateError = enforceRateLimit(request, "agreements-update", { limit: 90, windowMs: 60 * 1000 });
  if (rateError) return rateError;

  try {
    const { id } = await params;
    const docId = parseInt(id, 10);
    if (!Number.isInteger(docId)) return NextResponse.json({ error: "Invalid id" }, { status: 400 });

    const [existing] = await db.select().from(clientAgreements).where(eq(clientAgreements.id, docId)).limit(1);
    if (!existing) return NextResponse.json({ error: "Not found" }, { status: 404 });
    // Signed documents are legal records — the payload is immutable after signing.
    if (existing.status === "signed") {
      return NextResponse.json({ error: "Signed documents cannot be edited." }, { status: 409 });
    }

    const body = await readJsonBody<Record<string, unknown>>(request, 40_000);
    if (!body) return NextResponse.json({ error: "Invalid request" }, { status: 400 });

    const updates: Partial<typeof clientAgreements.$inferInsert> = { updatedAt: new Date() };

    if (body.status !== undefined) {
      const status = String(body.status);
      if (!AGREEMENT_STATUSES.includes(status as AgreementStatus)) {
        return NextResponse.json({ error: "Invalid status" }, { status: 400 });
      }
      if (status === "signed") {
        return NextResponse.json({ error: "Only the client can sign a document." }, { status: 400 });
      }
      updates.status = status;
    }

    const payloadFields = [
      "docType", "docNo", "docDate", "coName", "coEmail", "coPhone", "coAddr", "coExtra",
      "clName", "clCompany", "clEmail", "clPhone", "clAddr", "svc", "projTitle", "projDesc",
      "projOut", "projTime", "cur", "total", "depPct", "midPct", "finPct", "revs", "warr",
      "late", "law", "items", "tax", "invNote", "payInfo", "dueDate",
    ];
    if (payloadFields.some((field) => body[field] !== undefined)) {
      const merged = canonicalizePayload({
        ...(JSON.parse(existing.payload) as AgreementPayload),
        ...(body as Partial<AgreementPayload>),
      });
      const payload = canonicalizePayload(merged);
      if (payload.clEmail && !isValidEmail(payload.clEmail)) {
        return NextResponse.json({ error: "Client email is not valid." }, { status: 400 });
      }
      updates.payload = JSON.stringify(payload);
      updates.contentHash = hashAgreementPayload(payload);
      updates.docType = payload.docType;
      updates.clientEmail = payload.clEmail || null;
      // Editing a sent document re-issues it under the same number: revert to
      // draft so the client link shows the new terms and must be re-signed.
      if (existing.status === "sent" && !body.status) updates.status = "draft";
    }

    const [updated] = await db
      .update(clientAgreements)
      .set(updates)
      .where(eq(clientAgreements.id, docId))
      .returning();
    return NextResponse.json(updated);
  } catch (error) {
    console.error("Update agreement error:", error);
    return NextResponse.json({ error: "Failed to update document" }, { status: 500 });
  }
}

export async function DELETE(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const auth = await requireAuth(request);
  if (auth) return auth;

  try {
    const { id } = await params;
    const docId = parseInt(id, 10);
    if (!Number.isInteger(docId)) return NextResponse.json({ error: "Invalid id" }, { status: 400 });

    const [existing] = await db.select().from(clientAgreements).where(eq(clientAgreements.id, docId)).limit(1);
    if (!existing) return NextResponse.json({ error: "Not found" }, { status: 404 });
    // Signed documents are retained legal records — void them instead.
    if (existing.status === "signed") {
      return NextResponse.json(
        { error: "Signed documents cannot be deleted. Void it instead to keep the audit record." },
        { status: 409 }
      );
    }

    await db.delete(clientAgreements).where(eq(clientAgreements.id, docId));
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Delete agreement error:", error);
    return NextResponse.json({ error: "Failed to delete document" }, { status: 500 });
  }
}
