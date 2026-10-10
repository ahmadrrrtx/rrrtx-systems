// Agreement & Invoice Studio — public signing endpoint (no auth; the share
// token is an unguessable 48-hex-char secret delivered to the client).
//
// GET  : returns the document for review and records a view.
// POST : records the client's electronic signature with a full audit trail
//        (intent, consent version, attribution via name/IP/UA/UTC time, and
//        integrity via the content hash re-verification).

import { NextResponse } from "next/server";
import { eq, sql } from "drizzle-orm";
import { db } from "@/lib/db";
import { clientAgreements } from "@/lib/schema";
import {
  cleanText,
  clientAddress,
  enforceRateLimit,
  readJsonBody,
  validateRequestOrigin,
} from "@/lib/request-security";
import {
  SIGNER_CONSENT_VERSION,
  canonicalizePayload,
  hashAgreementPayload,
  isAgreementDocType,
  type AgreementPayload,
} from "@/lib/agreement-docs";

export async function GET(request: Request, { params }: { params: Promise<{ token: string }> }) {
  const rateError = enforceRateLimit(request, "agreements-view", { limit: 120, windowMs: 10 * 60 * 1000 });
  if (rateError) return rateError;

  try {
    const { token } = await params;
    const [row] = await db
      .select()
      .from(clientAgreements)
      .where(eq(clientAgreements.shareToken, token))
      .limit(1);
    if (!row) return NextResponse.json({ error: "Not found" }, { status: 404 });

    await db
      .update(clientAgreements)
      .set({ viewedAt: new Date(), viewCount: sql`${clientAgreements.viewCount} + 1` })
      .where(eq(clientAgreements.id, row.id));

    return NextResponse.json(
      {
        documentNo: row.documentNo,
        docType: row.docType,
        status: row.status,
        payload: JSON.parse(row.payload) as AgreementPayload,
        contentHash: row.contentHash,
        clientEmail: row.clientEmail,
        sentAt: row.sentAt,
        signature: row.signedAt
          ? {
              signedName: row.signedName,
              signatureKind: row.signatureKind,
              signatureData: row.signatureData,
              signerConsent: row.signerConsent,
              signedAt: row.signedAt,
              signerIp: row.signerIp,
              signerUserAgent: row.signerUserAgent,
            }
          : null,
      },
      { headers: { "Cache-Control": "no-store" } }
    );
  } catch (error) {
    console.error("View agreement error:", error);
    return NextResponse.json({ error: "Failed to load document" }, { status: 500 });
  }
}

export async function POST(request: Request, { params }: { params: Promise<{ token: string }> }) {
  const originError = validateRequestOrigin(request);
  if (originError) return originError;
  const rateError = enforceRateLimit(request, "agreements-sign", { limit: 10, windowMs: 60 * 60 * 1000 });
  if (rateError) return rateError;

  try {
    const { token } = await params;
    // Drawn signatures are PNG data URLs; allow a generous but bounded size.
    const body = await readJsonBody<Record<string, unknown>>(request, 400_000);
    if (!body) return NextResponse.json({ error: "Invalid request" }, { status: 400 });

    const [row] = await db
      .select()
      .from(clientAgreements)
      .where(eq(clientAgreements.shareToken, token))
      .limit(1);
    if (!row) return NextResponse.json({ error: "Not found" }, { status: 404 });
    if (row.status === "signed") {
      return NextResponse.json({ error: "This document has already been signed." }, { status: 409 });
    }
    if (row.status === "void") {
      return NextResponse.json({ error: "This document is no longer active." }, { status: 409 });
    }
    if (!isAgreementDocType(row.docType)) {
      return NextResponse.json({ error: "Only agreements can be signed." }, { status: 400 });
    }

    const signedName = cleanText(body.signedName, 120);
    const signatureKind = body.signatureKind === "draw" || body.signatureKind === "type" ? body.signatureKind : "";
    const signatureData = typeof body.signatureData === "string" ? body.signatureData : "";
    const consented = body.consented === true;

    if (signedName.length < 2) {
      return NextResponse.json({ error: "Please enter your full legal name." }, { status: 400 });
    }
    if (!consented) {
      return NextResponse.json({ error: "You must confirm that you have read and agree to the document." }, { status: 400 });
    }
    if (signatureKind === "draw") {
      if (!signatureData.startsWith("data:image/png;base64,") || signatureData.length < 100 || signatureData.length > 350_000) {
        return NextResponse.json({ error: "Please draw your signature in the box." }, { status: 400 });
      }
    } else if (signatureKind === "type") {
      if (signatureData.trim().length < 2 || signatureData.length > 120) {
        return NextResponse.json({ error: "Please type your signature." }, { status: 400 });
      }
    } else {
      return NextResponse.json({ error: "Choose a signature method." }, { status: 400 });
    }

    // Integrity check: the payload the client saw must hash to the recorded
    // content hash of the issued document.
    const payload = canonicalizePayload(JSON.parse(row.payload) as AgreementPayload);
    if (hashAgreementPayload(payload) !== row.contentHash) {
      return NextResponse.json({ error: "Document integrity check failed. Please reload the page." }, { status: 409 });
    }
    if (typeof body.documentHash === "string" && body.documentHash !== row.contentHash) {
      return NextResponse.json({ error: "The document changed while you were signing. Please reload and review it again." }, { status: 409 });
    }

    const signedAt = new Date();
    await db
      .update(clientAgreements)
      .set({
        status: "signed",
        signedName,
        signatureKind,
        signatureData: signatureKind === "draw" ? signatureData : signatureData.trim(),
        signerConsent: SIGNER_CONSENT_VERSION,
        signedAt,
        signerIp: clientAddress(request) || null,
        signerUserAgent: request.headers.get("user-agent")?.slice(0, 500) || null,
        updatedAt: signedAt,
      })
      .where(eq(clientAgreements.id, row.id));

    return NextResponse.json({
      success: true,
      signedAt: signedAt.toISOString(),
      documentNo: row.documentNo,
    });
  } catch (error) {
    console.error("Sign agreement error:", error);
    return NextResponse.json({ error: "Failed to record signature" }, { status: 500 });
  }
}
