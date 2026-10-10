"use client";

/**
 * Shared renderer for Agreement & Invoice Studio documents — one component
 * for the admin preview, the public signing page and the printed/PDF copy,
 * so the client always signs exactly what was issued.
 */

import { useEffect, useState } from "react";
import Image from "next/image";
import {
  formatMoney,
  invoiceTotals,
  milestoneAmounts,
  type AgreementPayload,
} from "@/lib/agreement-docs";

export type DocumentSignature = {
  signedName: string | null;
  signatureKind: string | null;
  signatureData: string | null;
  signedAt: string | Date | null;
};

export type DocumentAudit = {
  contentHash: string;
  issuedAt?: string | Date | null;
  signerIp?: string | null;
  signerUserAgent?: string | null;
  consentVersion?: string | null;
};

function fmtDateTime(value: string | Date | null | undefined): string {
  if (!value) return "—";
  const d = typeof value === "string" ? new Date(value) : value;
  if (Number.isNaN(d.getTime())) return "—";
  return (
    new Intl.DateTimeFormat("en-GB", { dateStyle: "medium", timeStyle: "short", timeZone: "UTC" }).format(d) + " UTC"
  );
}

const scriptFont = "'Segoe Script','Brush Script MT','Lucida Handwriting',cursive";

/** Rendered timestamp — computed client-side after mount so SSR and
 *  hydration always agree (the same clock would otherwise differ by ms). */
function GeneratedAt() {
  const [stamp, setStamp] = useState<string>("—");
  useEffect(() => {
    const timer = window.setTimeout(() => setStamp(fmtDateTime(new Date())), 0);
    return () => window.clearTimeout(timer);
  }, []);
  return <>{stamp}</>;
}

function Paper({ children }: { children: React.ReactNode }) {
  return (
    <div className="doc-paper bg-white text-slate-900 rounded-lg shadow-xl overflow-hidden">
      <div className="p-6 sm:p-10 text-[13px] leading-relaxed">{children}</div>
    </div>
  );
}

function SectionTitle({ children }: { children: React.ReactNode }) {
  return <h3 className="text-[15px] font-bold text-slate-900 mt-6 mb-2">{children}</h3>;
}

function SigBox({ children }: { children: React.ReactNode }) {
  return <div className="border border-slate-300 rounded-lg p-4 min-h-[150px] flex flex-col justify-between">{children}</div>;
}

function TypedSig({ name }: { name: string }) {
  return <div className="text-3xl leading-tight break-words" style={{ fontFamily: scriptFont }}>{name}</div>;
}

export function AgreementDocument({
  payload,
  signature,
  audit,
}: {
  payload: AgreementPayload;
  signature: DocumentSignature | null;
  audit: DocumentAudit;
}) {
  if (payload.docType === "invoice") return <InvoicePaper payload={payload} audit={audit} />;
  return <AgreementPaper payload={payload} signature={signature} audit={audit} />;
}

function DocHead({ payload, title }: { payload: AgreementPayload; title: string }) {
  return (
    <div className="flex flex-col sm:flex-row items-start justify-between gap-4 border-b-2 border-slate-900 pb-4">
      <div className="flex items-center gap-3">
        <div className="relative w-14 h-14 shrink-0">
          <Image src="/assets/rrrtx-logo.png" alt="RRRTX SYSTEMS" fill sizes="56px" className="object-contain" />
        </div>
        <div>
          <div className="text-xl font-black tracking-tight">RRRTX SYSTEMS</div>
          <div className="text-[11px] font-bold uppercase tracking-[0.2em] text-cyan-700">{title}</div>
        </div>
      </div>
      <div className="text-[12px] leading-snug text-slate-700 sm:text-right">
        <div className="font-bold">{payload.coName}</div>
        <div>{payload.coAddr}</div>
        <div>{payload.coEmail} · {payload.coPhone}</div>
        {payload.coExtra ? <div>{payload.coExtra}</div> : null}
      </div>
    </div>
  );
}

function MetaRow({ payload, extra }: { payload: AgreementPayload; extra: Array<[string, string]> }) {
  const cells: Array<[string, string]> = [["Document #", payload.docNo], ["Date", payload.docDate || "—"], ...extra];
  return (
    <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 py-3 border-b border-slate-300">
      {cells.map(([label, value]) => (
        <div key={label} className="text-[12px]">
          <div className="text-slate-500">{label}</div>
          <div className="font-bold break-words">{value || "—"}</div>
        </div>
      ))}
    </div>
  );
}

function Parties({ payload, clientLabel = "Client" }: { payload: AgreementPayload; clientLabel?: string }) {
  return (
    <div className="grid sm:grid-cols-2 gap-4 mt-4">
      <div className="border border-slate-200 rounded-lg p-3 bg-slate-50">
        <div className="text-[11px] font-bold uppercase tracking-wider text-slate-500">Service Provider</div>
        <p className="font-bold mt-1">RRRTX SYSTEMS</p>
        <p>{payload.coName}</p>
        <p>{payload.coAddr}</p>
        <p>{payload.coEmail}</p>
        <p>{payload.coPhone}</p>
      </div>
      <div className="border border-slate-200 rounded-lg p-3 bg-slate-50">
        <div className="text-[11px] font-bold uppercase tracking-wider text-slate-500">{clientLabel}</div>
        <p className="font-bold mt-1">{payload.clCompany || "[Client Company]"}</p>
        <p>{payload.clName || "[Client Name]"}</p>
        <p>{payload.clAddr}</p>
        <p>{payload.clEmail}</p>
        <p>{payload.clPhone}</p>
      </div>
    </div>
  );
}

function AgreementPaper({
  payload,
  signature,
  audit,
}: {
  payload: AgreementPayload;
  signature: DocumentSignature | null;
  audit: DocumentAudit;
}) {
  const detailed = payload.docType === "agreement_detailed";
  const { dep, mid, fin } = milestoneAmounts(payload);
  const deliverables = payload.projDesc.split(/\r?\n/).map((l) => l.trim()).filter(Boolean);
  const signed = Boolean(signature?.signedAt && signature.signedName);

  return (
    <Paper>
      <DocHead payload={payload} title={detailed ? "Services Agreement" : "Service Agreement"} />
      <MetaRow payload={payload} extra={[["Service", payload.svc], ["Project", payload.projTitle || "—"]]} />
      <Parties payload={payload} />

      <p className="mt-4">
        This Agreement is made between <b>RRRTX SYSTEMS (&ldquo;Service Provider&rdquo;)</b> and{" "}
        <b>{payload.clCompany || "[Client]"} (&ldquo;Client&rdquo;)</b> on {payload.docDate || "the date above"}. By
        signing below, both parties accept these terms.
      </p>

      <SectionTitle>1. Services &amp; Scope</SectionTitle>
      <p>
        The Service Provider will provide <b>{payload.svc}</b> services for <b>{payload.projTitle || "[Project]"}</b>:
      </p>
      {deliverables.length ? (
        <ul className="list-disc pl-5 space-y-0.5">
          {deliverables.map((line, i) => (
            <li key={i}>{line}</li>
          ))}
        </ul>
      ) : (
        <p className="text-slate-400">[deliverables]</p>
      )}
      {payload.projOut ? (
        <p className="mt-2">
          <b>Out of scope:</b> {payload.projOut}. Anything not listed above requires a written change order at extra cost.
        </p>
      ) : null}
      {payload.projTime ? (
        <p className="mt-2">
          <b>Timeline:</b> {payload.projTime} from deposit. Client-side delays extend the timeline by the same number of
          days.
        </p>
      ) : null}

      <SectionTitle>2. Fees &amp; Payment</SectionTitle>
      <table className="w-full border-collapse text-[12.5px]">
        <tbody>
          {[
            [`Deposit (${payload.depPct}%)`, "Before work begins — non-refundable", dep],
            [`Mid milestone (${payload.midPct}%)`, "On milestone approval", mid],
            [`Final (${payload.finPct}%)`, "On launch / before handover", fin],
          ].map(([label, trigger, amount]) => (
            <tr key={String(label)} className="border-b border-slate-200">
              <td className="py-1.5 pr-2 font-semibold">{label}</td>
              <td className="py-1.5 pr-2 text-slate-600">{trigger}</td>
              <td className="py-1.5 text-right font-semibold whitespace-nowrap">{formatMoney(payload.cur, Number(amount))}</td>
            </tr>
          ))}
          <tr className="border-b-2 border-slate-400">
            <td className="py-1.5 font-bold">Total</td>
            <td />
            <td className="py-1.5 text-right font-bold whitespace-nowrap">{formatMoney(payload.cur, payload.total)}</td>
          </tr>
        </tbody>
      </table>
      <p className="mt-2">
        Invoices are due within 7 days. Overdue amounts accrue <b>{payload.late}%/month</b>. Work pauses after 7 days
        overdue until the account is settled.
      </p>

      <SectionTitle>3. Revisions</SectionTitle>
      <p>
        Includes <b>{payload.revs}</b> revision round(s) per design phase. Additional rounds are billable as change
        orders.
      </p>

      <SectionTitle>4. Intellectual Property</SectionTitle>
      <p>
        Custom deliverables created for the Client transfer to the Client <b>only upon full final payment</b>. Until
        then, all rights remain with the Service Provider. Pre-existing tools, libraries and frameworks remain the
        Provider&rsquo;s property, licensed to the Client as used in the deliverables. The Provider may showcase the
        delivered work in its portfolio and case studies.
      </p>

      <SectionTitle>5. Warranty</SectionTitle>
      <p>
        Defects that do not match the agreed scope are fixed free of charge for <b>{payload.warr} days</b> after launch.
        New features, content changes and third-party service failures are excluded.
      </p>

      {detailed ? (
        <>
          <SectionTitle>6. Change Orders</SectionTitle>
          <p>
            Out-of-scope work is documented in writing (work, cost, timeline impact) and approved by both parties before
            it starts.
          </p>

          <SectionTitle>7. Confidentiality</SectionTitle>
          <p>
            Each party keeps the other&rsquo;s non-public information confidential during and for 2 years after this
            agreement.
          </p>

          <SectionTitle>8. Termination &amp; Kill Fee</SectionTitle>
          <p>
            Either party may terminate with 14 days&rsquo; written notice. If the Client cancels: before work starts,
            only the deposit is due; after milestone 1, 100% of M1 plus 25% of the remaining balance; after milestone
            2, 100% of M1–M2 plus 50% of the remaining balance; after completion, 100% of the total. Completed paid work
            is handed over within 7 days of settlement.
          </p>

          <SectionTitle>9. Independent Contractor &amp; Liability</SectionTitle>
          <p>
            The Provider performs services as an independent contractor. Total liability is limited to fees actually
            paid under this agreement. Neither party is liable for indirect or consequential damages; obligations are
            excused during force majeure events.
          </p>

          <SectionTitle>10. Electronic Execution &amp; Consent</SectionTitle>
          <p>
            The parties agree to execute this agreement electronically. Each electronic signature is attributed to the
            named signer, recorded with a timestamp, IP address and device information, and applied with the
            signer&rsquo;s consent to transact electronically under applicable electronic-transactions law (including
            Pakistan&rsquo;s Electronic Transactions Ordinance 2002 and, where applicable, the U.S. ESIGN Act / UETA).
            Copies of the executed document and its electronic-signature audit record are retained by both parties.
          </p>

          <SectionTitle>11. Governing Law &amp; Entire Agreement</SectionTitle>
          <p>
            Governed by the laws of <b>{payload.law}</b>; disputes are resolved by good-faith negotiation first, then
            arbitration or the courts there. This document is the entire agreement between the parties; amendments must
            be written and signed.
          </p>
        </>
      ) : (
        <>
          <SectionTitle>6. Electronic Execution &amp; Consent</SectionTitle>
          <p>
            The parties agree to execute this agreement electronically, with the same legal effect as handwritten
            signatures under applicable electronic-transactions law (including Pakistan&rsquo;s Electronic Transactions
            Ordinance 2002 and, where applicable, the U.S. ESIGN Act / UETA). Each signature is recorded with a
            timestamp, IP address and device information.
          </p>

          <SectionTitle>7. Cancellation &amp; General</SectionTitle>
          <p>
            If the Client cancels after work begins, the deposit is retained and completed work is billed pro-rata. The
            Provider works as an independent contractor; liability is limited to fees paid. Governed by the laws of{" "}
            <b>{payload.law}</b>. This is the entire agreement between the parties.
          </p>
        </>
      )}

      <div className="grid sm:grid-cols-2 gap-4 mt-8">
        <SigBox>
          <TypedSig name={payload.coName.split("—").pop()?.trim() || "RRRTX SYSTEMS"} />
          <div className="text-[11px] text-slate-600 leading-snug">
            <div className="font-bold text-slate-800">RRRTX SYSTEMS — Service Provider</div>
            <div>Name: {payload.coName}</div>
            <div>Date: {payload.docDate || "—"}</div>
            <div className="text-green-700 font-semibold">✔ Issued &amp; agreed by RRRTX</div>
          </div>
        </SigBox>
        <SigBox>
          {signed && signature ? (
            <>
              {signature.signatureKind === "draw" && signature.signatureData ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={signature.signatureData} alt="Client signature" className="max-h-16 object-contain" />
              ) : (
                <TypedSig name={signature.signatureData || signature.signedName || ""} />
              )}
              <div className="text-[11px] text-slate-600 leading-snug">
                <div className="font-bold text-slate-800">Client</div>
                <div>Name: {signature.signedName}</div>
                <div>Date: {fmtDateTime(signature.signedAt)}</div>
                <div className="text-green-700 font-semibold">✔ Signed &amp; agreed electronically</div>
              </div>
            </>
          ) : (
            <div className="text-[11px] text-slate-500 leading-snug self-end w-full">
              <div className="font-bold text-slate-800">Client</div>
              <div>Name: {payload.clName || "______________________"}</div>
              <div>Date: __________</div>
              <div>Awaiting client signature</div>
            </div>
          )}
        </SigBox>
      </div>

      <AuditRecord
        payload={payload}
        audit={audit}
        signed={signed}
        signature={signature}
      />

      <div className="text-center text-[11px] text-slate-400 mt-6 pt-3 border-t border-slate-200">
        RRRTX SYSTEMS · {payload.coEmail} · {payload.coExtra} — Custom Ecommerce &amp; AI Systems Built to Convert
      </div>
    </Paper>
  );
}

function AuditRecord({
  payload,
  audit,
  signed,
  signature,
}: {
  payload: AgreementPayload;
  audit: DocumentAudit;
  signed: boolean;
  signature: DocumentSignature | null;
}) {
  return (
    <div className="mt-6 rounded-lg border border-slate-300 bg-slate-50 p-3 text-[10.5px] leading-relaxed text-slate-600">
      <div className="font-bold text-slate-800">ELECTRONIC SIGNATURE AUDIT RECORD — Document {payload.docNo}</div>
      <p className="mt-1">
        Executed electronically. Each party confirmed (a) intent to sign, (b) consent to transact electronically, and
        (c) agreement to the terms, per applicable electronic-transactions laws.
      </p>
      <div className="mt-1">
        • Issued by RRRTX: {payload.coName} — {audit.issuedAt ? fmtDateTime(audit.issuedAt) : payload.docDate}
      </div>
      <div>
        • Client:{" "}
        {signed && signature
          ? `${signature.signedName} — consented & signed · ${fmtDateTime(signature.signedAt)}`
          : "not yet signed"}
      </div>
      {signed && audit.signerIp ? <div>• Signer IP: {audit.signerIp}</div> : null}
      {signed && audit.signerUserAgent ? <div className="break-all">• Signer device: {audit.signerUserAgent.slice(0, 160)}</div> : null}
      <div className="break-all mt-1">
        • Document seal (SHA-256): <span className="font-mono">{audit.contentHash}</span>
      </div>
      <div>• Record generated <GeneratedAt /> · Retain for at least 6 years.</div>
    </div>
  );
}

function InvoicePaper({ payload, audit }: { payload: AgreementPayload; audit: DocumentAudit }) {
  const { subtotal, taxAmount, total } = invoiceTotals(payload);
  return (
    <Paper>
      <DocHead payload={payload} title="Invoice" />
      <MetaRow
        payload={payload}
        extra={[["Due date", payload.dueDate || "—"], ...(payload.invNote ? ([[ "Milestone", payload.invNote ]] as Array<[string, string]>) : ([[ "Type", "Invoice" ]] as Array<[string, string]>))]}
      />
      <Parties payload={payload} clientLabel="Bill To" />

      <table className="w-full border-collapse text-[12.5px] mt-4">
        <thead>
          <tr className="border-b-2 border-slate-800 text-left">
            <th className="py-1.5">Description</th>
            <th className="py-1.5 text-center">Qty</th>
            <th className="py-1.5 text-right">Rate</th>
            <th className="py-1.5 text-right">Amount</th>
          </tr>
        </thead>
        <tbody>
          {payload.items.length ? (
            payload.items.map((it, i) => (
              <tr key={i} className="border-b border-slate-200">
                <td className="py-1.5 pr-2">{it.desc || "[item]"}</td>
                <td className="py-1.5 text-center">{it.qty}</td>
                <td className="py-1.5 text-right whitespace-nowrap">{formatMoney(payload.cur, it.rate)}</td>
                <td className="py-1.5 text-right whitespace-nowrap font-semibold">{formatMoney(payload.cur, it.qty * it.rate)}</td>
              </tr>
            ))
          ) : (
            <tr className="border-b border-slate-200">
              <td colSpan={4} className="py-3 text-slate-400">No line items.</td>
            </tr>
          )}
        </tbody>
      </table>

      <div className="flex justify-end mt-3">
        <table className="text-[12.5px]">
          <tbody>
            <tr>
              <td className="pr-6 py-0.5 text-slate-600">Subtotal</td>
              <td className="text-right font-semibold whitespace-nowrap">{formatMoney(payload.cur, subtotal)}</td>
            </tr>
            <tr>
              <td className="pr-6 py-0.5 text-slate-600">Tax ({payload.tax}%)</td>
              <td className="text-right font-semibold whitespace-nowrap">{formatMoney(payload.cur, taxAmount)}</td>
            </tr>
            <tr className="border-t-2 border-slate-800">
              <td className="pr-6 py-1 font-bold">Total Due</td>
              <td className="text-right font-bold whitespace-nowrap">{formatMoney(payload.cur, total)}</td>
            </tr>
          </tbody>
        </table>
      </div>

      {payload.payInfo ? (
        <>
          <SectionTitle>Payment Details</SectionTitle>
          <p className="whitespace-pre-line">{payload.payInfo}</p>
        </>
      ) : null}

      <p className="mt-4">
        Payment is due within 7 days of the invoice date unless stated otherwise. Overdue amounts accrue{" "}
        {payload.late}%/month. Thank you for your business.
      </p>

      <div className="mt-4 rounded-lg border border-slate-300 bg-slate-50 p-3 text-[10.5px] text-slate-600">
        <div className="font-bold text-slate-800">DOCUMENT RECORD — Invoice {payload.docNo}</div>
        <div className="break-all mt-1">
          • Document seal (SHA-256): <span className="font-mono">{audit.contentHash}</span>
        </div>
        <div>• Issued {payload.docDate || "—"} · Record generated <GeneratedAt /></div>
      </div>

      <div className="text-center text-[11px] text-slate-400 mt-6 pt-3 border-t border-slate-200">
        RRRTX SYSTEMS · {payload.coEmail} · {payload.coExtra}
      </div>
    </Paper>
  );
}
