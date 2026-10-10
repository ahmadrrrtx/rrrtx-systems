// Agreement & Invoice Studio — admin: mark a document as sent and (when
// Resend is configured) email the signing link to the client. Always returns
// the link so the admin can deliver it via WhatsApp / any mail client.

import { NextResponse } from "next/server";
import { eq } from "drizzle-orm";
import { db } from "@/lib/db";
import { clientAgreements } from "@/lib/schema";
import { requireAuth } from "@/lib/auth-check";
import { enforceRateLimit, isValidEmail, readJsonBody } from "@/lib/request-security";
import { isAgreementDocType } from "@/lib/agreement-docs";

async function sendDocumentEmail(to: string, subject: string, text: string) {
  const apiKey = process.env.RESEND_API_KEY;
  const from = process.env.RESEND_FROM_EMAIL;
  if (!apiKey || !from) return { sent: false as const, reason: "not_configured" as const };
  try {
    const response = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: { Authorization: `Bearer ${apiKey}`, "Content-Type": "application/json" },
      body: JSON.stringify({ from, to: [to], subject, text }),
      cache: "no-store",
    });
    if (!response.ok) {
      console.error("Agreement email failed", response.status, await response.text());
      return { sent: false as const, reason: "provider_error" as const };
    }
    return { sent: true as const };
  } catch (error) {
    console.error("Agreement email failed", error);
    return { sent: false as const, reason: "network_error" as const };
  }
}

export async function POST(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const auth = await requireAuth(request);
  if (auth) return auth;
  const rateError = enforceRateLimit(request, "agreements-send", { limit: 30, windowMs: 60 * 1000 });
  if (rateError) return rateError;

  try {
    const { id } = await params;
    const docId = parseInt(id, 10);
    if (!Number.isInteger(docId)) return NextResponse.json({ error: "Invalid id" }, { status: 400 });

    const [doc] = await db.select().from(clientAgreements).where(eq(clientAgreements.id, docId)).limit(1);
    if (!doc) return NextResponse.json({ error: "Not found" }, { status: 404 });
    if (doc.status === "signed") {
      return NextResponse.json({ error: "This document is already signed." }, { status: 409 });
    }
    if (doc.status === "void") {
      return NextResponse.json({ error: "This document has been voided." }, { status: 409 });
    }

    const body = (await readJsonBody<{ email?: unknown }>(request, 4_000)) ?? {};
    const overrideEmail = typeof body.email === "string" ? body.email.trim().slice(0, 254) : "";
    const to = overrideEmail || doc.clientEmail || "";
    if (to && !isValidEmail(to)) {
      return NextResponse.json({ error: "Client email is not valid." }, { status: 400 });
    }

    // Absolute URL of the public signing page, derived from the request host.
    const forwardedHost = request.headers.get("x-forwarded-host");
    const host = forwardedHost || request.headers.get("host") || "";
    const proto = request.headers.get("x-forwarded-proto") || (host.startsWith("localhost") || host.startsWith("127.") ? "http" : "https");
    const link = host ? `${proto}://${host}/sign/${doc.shareToken}` : `/sign/${doc.shareToken}`;

    let emailResult: { sent: boolean; reason?: string } = { sent: false, reason: "no_recipient" };
    if (to && link.startsWith("http")) {
      const isAgreement = isAgreementDocType(doc.docType);
      const subject = isAgreement
        ? `${doc.documentNo} — your ${doc.docType === "agreement_detailed" ? "services agreement" : "service agreement"} from RRRTX SYSTEMS`
        : `${doc.documentNo} — invoice from RRRTX SYSTEMS`;
      const text = isAgreement
        ? [
            "Hello,",
            "",
            `Please review and electronically sign document ${doc.documentNo} from RRRTX SYSTEMS:`,
            "",
            link,
            "",
            "Open the link, review the agreement, and sign at the bottom — no account needed.",
            "The signed copy with the electronic-signature audit record is available for download immediately after signing.",
            "",
            "If you did not expect this document, please ignore this email.",
            "",
            "— RRRTX SYSTEMS",
          ].join("\n")
        : [
            "Hello,",
            "",
            `Your invoice ${doc.documentNo} from RRRTX SYSTEMS is ready:`,
            "",
            link,
            "",
            "— RRRTX SYSTEMS",
          ].join("\n");
      emailResult = await sendDocumentEmail(to, subject, text);
    }

    await db
      .update(clientAgreements)
      .set({ status: "sent", sentAt: new Date(), clientEmail: to || doc.clientEmail, updatedAt: new Date() })
      .where(eq(clientAgreements.id, docId));

    return NextResponse.json({
      success: true,
      link,
      email: emailResult.sent ? "sent" : emailResult.reason ?? "not_sent",
      to: to || null,
    });
  } catch (error) {
    console.error("Send agreement error:", error);
    return NextResponse.json({ error: "Failed to send document" }, { status: 500 });
  }
}
