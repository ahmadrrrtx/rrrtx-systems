/**
 * Agreement & Invoice Studio — shared document model.
 *
 * A document is a typed payload (AgreementPayload) snapshotted as JSON in the
 * client_agreements table. The same payload drives the admin preview, the
 * public signing page and the printed/exported copy, so what the client signs
 * is byte-for-byte what the admin issued.
 *
 * Legal design (electronic-signature requirements):
 *  - Intent: the signer draws or types their signature and presses "Sign".
 *  - Consent: an explicit consent checkbox whose text version is recorded.
 *  - Attribution: full name + share link delivered to the client's email +
 *    IP address + user agent + UTC timestamp captured at signing.
 *  - Integrity: SHA-256 of the canonical payload at issue time; the signing
 *    endpoint re-verifies it and the hash is printed on the document.
 */

import { createHash, randomBytes } from "crypto";

export const AGREEMENT_DOC_TYPES = ["agreement_simple", "agreement_detailed", "invoice"] as const;
export type AgreementDocType = (typeof AGREEMENT_DOC_TYPES)[number];

export const AGREEMENT_STATUSES = ["draft", "sent", "signed", "void"] as const;
export type AgreementStatus = (typeof AGREEMENT_STATUSES)[number];

/** Version tag of the consent text shown to signers — bump when text changes. */
export const SIGNER_CONSENT_VERSION = "eto-2002-esign-ueta-1";

export const SIGNER_CONSENT_TEXT =
  "I have read and agree to this document, and I consent to signing it electronically. " +
  "I understand this electronic signature has the same legal effect as a handwritten signature " +
  "under applicable electronic-transactions laws (including Pakistan's Electronic Transactions " +
  "Ordinance 2002 and, where applicable, the U.S. ESIGN Act / UETA).";

export type InvoiceItem = { desc: string; qty: number; rate: number };

export type AgreementPayload = {
  docType: AgreementDocType;
  docNo: string;
  docDate: string;
  // Provider (RRRTX)
  coName: string;
  coEmail: string;
  coPhone: string;
  coAddr: string;
  coExtra: string;
  // Client
  clName: string;
  clCompany: string;
  clEmail: string;
  clPhone: string;
  clAddr: string;
  // Project
  svc: string;
  projTitle: string;
  projDesc: string;
  projOut: string;
  projTime: string;
  // Agreement terms
  cur: string;
  total: number;
  depPct: number;
  midPct: number;
  finPct: number;
  revs: string;
  warr: string;
  late: string;
  law: string;
  // Invoice fields
  items: InvoiceItem[];
  tax: number;
  invNote: string;
  payInfo: string;
  dueDate: string;
};

export const AGREEMENT_CURRENCIES = ["$", "£", "€", "Rs"] as const;
export const AGREEMENT_SERVICES = [
  "Custom Ecommerce",
  "AI Automations & Agents",
  "Lead Generation Systems",
  "Website Rebuild & Conversion",
  "Chatbots & AI Assistants",
  "SEO & AEO",
  "Maintenance / Retainer",
  "Other",
] as const;

export function agreementDefaults(): AgreementPayload {
  return {
    docType: "agreement_detailed",
    docNo: "",
    docDate: new Date().toISOString().slice(0, 10),
    coName: "RRRTX SYSTEMS",
    coEmail: "contact@rrrtx-systems.com",
    coPhone: "+92 313 778 1543",
    coAddr: "Haider Town, Chiniot, Punjab, Pakistan",
    coExtra: "https://rrrtx-systems.com",
    clName: "",
    clCompany: "",
    clEmail: "",
    clPhone: "",
    clAddr: "",
    svc: "Custom Ecommerce",
    projTitle: "",
    projDesc: "",
    projOut: "",
    projTime: "",
    cur: "$",
    total: 0,
    depPct: 40,
    midPct: 30,
    finPct: 30,
    revs: "2",
    warr: "30",
    late: "1.5",
    law: "Punjab, Pakistan",
    items: [{ desc: "Project deposit — 40%", qty: 1, rate: 0 }],
    tax: 0,
    invNote: "",
    payInfo: "",
    dueDate: "",
  };
}

/** Builds a canonical payload with a fixed key order — the hash input. */
export function canonicalizePayload(input: Partial<AgreementPayload>): AgreementPayload {
  const d = agreementDefaults();
  const str = (v: unknown, fallback: string, max: number) =>
    typeof v === "string" ? v.trim().slice(0, max) : fallback;
  const num = (v: unknown, fallback: number) => {
    const n = typeof v === "number" ? v : Number(v);
    return Number.isFinite(n) ? n : fallback;
  };
  const docType = AGREEMENT_DOC_TYPES.includes(input.docType as AgreementDocType)
    ? (input.docType as AgreementDocType)
    : d.docType;
  const items = Array.isArray(input.items)
    ? input.items.slice(0, 40).map((it) => ({
        desc: str((it as InvoiceItem).desc, "", 200),
        qty: num((it as InvoiceItem).qty, 1),
        rate: num((it as InvoiceItem).rate, 0),
      }))
    : d.items;
  return {
    docType,
    docNo: str(input.docNo, "", 40),
    docDate: str(input.docDate, d.docDate, 10),
    coName: str(input.coName, d.coName, 120),
    coEmail: str(input.coEmail, d.coEmail, 254),
    coPhone: str(input.coPhone, d.coPhone, 60),
    coAddr: str(input.coAddr, d.coAddr, 300),
    coExtra: str(input.coExtra, d.coExtra, 200),
    clName: str(input.clName, "", 120),
    clCompany: str(input.clCompany, "", 160),
    clEmail: str(input.clEmail, "", 254),
    clPhone: str(input.clPhone, "", 60),
    clAddr: str(input.clAddr, "", 300),
    svc: str(input.svc, d.svc, 120),
    projTitle: str(input.projTitle, "", 200),
    projDesc: str(input.projDesc, "", 6000),
    projOut: str(input.projOut, "", 1000),
    projTime: str(input.projTime, "", 200),
    cur: (AGREEMENT_CURRENCIES as readonly string[]).includes(input.cur as string)
      ? (input.cur as string)
      : d.cur,
    total: Math.round(num(input.total, 0) * 100) / 100,
    depPct: num(input.depPct, 0),
    midPct: num(input.midPct, 0),
    finPct: num(input.finPct, 0),
    revs: str(input.revs, d.revs, 20),
    warr: str(input.warr, d.warr, 20),
    late: str(input.late, d.late, 20),
    law: str(input.law, d.law, 120),
    items,
    tax: num(input.tax, 0),
    invNote: str(input.invNote, "", 300),
    payInfo: str(input.payInfo, "", 1500),
    dueDate: str(input.dueDate, "", 10),
  };
}

/** SHA-256 of the canonical payload — the tamper-evident document seal. */
export function hashAgreementPayload(payload: AgreementPayload): string {
  return createHash("sha256").update(JSON.stringify(payload)).digest("hex");
}

export function newShareToken(): string {
  return randomBytes(24).toString("hex");
}

export function formatDocumentNo(year: number, seq: number): string {
  return `RRRTX-${year}-${String(seq).padStart(4, "0")}`;
}

/** Milestone amounts derived from the payload (agreements). */
export function milestoneAmounts(payload: AgreementPayload) {
  const total = payload.total;
  const dep = Math.round((total * payload.depPct) / 100);
  const mid = Math.round((total * payload.midPct) / 100);
  const fin = Math.round((total * payload.finPct) / 100);
  // Prefer explicit percentages; if they don't add up, the final milestone absorbs the remainder.
  const sum = dep + mid + fin;
  const finFinal = sum === total ? fin : total - dep - mid;
  return { dep, mid, fin: finFinal };
}

/** Invoice totals (invoices). */
export function invoiceTotals(payload: AgreementPayload) {
  const subtotal = payload.items.reduce((sum, it) => sum + it.qty * it.rate, 0);
  const taxAmount = Math.round(subtotal * (payload.tax / 100) * 100) / 100;
  return { subtotal, taxAmount, total: Math.round((subtotal + taxAmount) * 100) / 100 };
}

export function formatMoney(cur: string, amount: number): string {
  return `${cur}${Number(amount || 0).toLocaleString("en-US", {
    minimumFractionDigits: 0,
    maximumFractionDigits: 2,
  })}`;
}

export function isAgreementDocType(docType: string): boolean {
  return docType === "agreement_simple" || docType === "agreement_detailed";
}
