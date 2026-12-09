"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { DashboardLayout } from "@/components/DashboardLayout";
import { AgreementDocument } from "@/components/AgreementDocument";
import {
  AGREEMENT_CURRENCIES,
  AGREEMENT_SERVICES,
  agreementDefaults,
  formatMoney,
  isAgreementDocType,
  invoiceTotals,
  type AgreementPayload,
} from "@/lib/agreement-docs";
import {
  PenLine, Plus, Trash2, Save, Link2, Copy, ExternalLink, Printer, Send, Eye,
  Ban, RefreshCw, CheckCircle2, FileText, Loader2,
} from "lucide-react";

type DocRow = {
  id: number;
  documentNo: string;
  docType: string;
  status: string;
  clientEmail: string | null;
  sentAt: string | null;
  viewedAt: string | null;
  viewCount: number;
  signedName: string | null;
  signedAt: string | null;
  createdAt: string;
};

type LoadedDoc = DocRow & {
  shareToken: string;
  payload: string;
  contentHash: string;
  signedName: string | null;
  signatureKind: string | null;
  signatureData: string | null;
  signedAt: string | null;
  signerIp: string | null;
  signerUserAgent: string | null;
  signerConsent: string | null;
  createdAt: string;
};

const inputCls =
  "w-full rounded-md border border-slate-700/70 bg-slate-950/70 px-2.5 py-1.5 text-[13px] text-slate-100 placeholder:text-slate-400 focus:outline-none focus:border-cyan-500/70";
const labelCls = "block text-[11px] font-semibold uppercase tracking-wide text-slate-400 mb-1";
const btn =
  "inline-flex items-center justify-center gap-1.5 rounded-md px-3 py-2 text-[12.5px] font-semibold transition-colors cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed";

function Field({ label, hint, children }: { label: string; hint?: string; children: React.ReactNode }) {
  return (
    <div>
      <label className={labelCls}>{label}</label>
      {children}
      {hint ? <p className="mt-1 text-[11px] leading-snug text-slate-400">{hint}</p> : null}
    </div>
  );
}

function statusPill(status: string) {
  const map: Record<string, string> = {
    draft: "bg-slate-700/50 text-slate-300",
    sent: "bg-amber-500/15 text-amber-300 border border-amber-500/30",
    signed: "bg-emerald-500/15 text-emerald-300 border border-emerald-500/30",
    void: "bg-rose-500/15 text-rose-300 border border-rose-500/30",
  };
  return map[status] || map.draft;
}

export default function AgreementsPage() {
  const [form, setForm] = useState<AgreementPayload>(() => agreementDefaults());
  const [docs, setDocs] = useState<DocRow[]>([]);
  const [loadingList, setLoadingList] = useState(true);
  const [busy, setBusy] = useState<string | null>(null);
  const [notice, setNotice] = useState<{ kind: "ok" | "err"; text: string } | null>(null);
  const [current, setCurrent] = useState<LoadedDoc | null>(null);
  const [shareLink, setShareLink] = useState<string | null>(null);
  const [emailInfo, setEmailInfo] = useState<string | null>(null);
  const [overrideEmail, setOverrideEmail] = useState("");
  const [showList, setShowList] = useState(true);
  const printArea = "agreement-print-area";

  const set = useCallback(<K extends keyof AgreementPayload>(key: K, value: AgreementPayload[K]) => {
    setForm((f) => ({ ...f, [key]: value }));
  }, []);

  const flash = useCallback((kind: "ok" | "err", text: string) => {
    setNotice({ kind, text });
    window.setTimeout(() => setNotice(null), 5000);
  }, []);

  const loadList = useCallback(async () => {
    setLoadingList(true);
    try {
      const res = await fetch("/api/agreements", { cache: "no-store" });
      if (res.ok) setDocs(await res.json());
    } finally {
      setLoadingList(false);
    }
  }, []);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      void loadList();
    }, 0);
    return () => window.clearTimeout(timer);
  }, [loadList]);

  const isInvoice = form.docType === "invoice";
  const invTotals = useMemo(() => invoiceTotals(form), [form]);

  async function saveDoc() {
    setBusy("save");
    try {
      if (current) {
        const res = await fetch(`/api/agreements/${current.id}`, {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(form),
        });
        const data = await res.json();
        if (!res.ok) throw new Error(data.error || "Save failed");
        setCurrent({ ...current, payload: data.payload, contentHash: data.contentHash, docType: data.docType, status: data.status });
        const reissued = data.status === "draft" && current.status === "sent";
        flash("ok", reissued ? `Saved ${data.documentNo} — document re-issued as draft; send the link to the client again.` : `Saved ${data.documentNo}`);
      } else {
        const res = await fetch("/api/agreements", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(form),
        });
        const data = await res.json();
        if (!res.ok) throw new Error(data.error || "Create failed");
        const full = await fetch(`/api/agreements/${data.id}`, { cache: "no-store" }).then((r) => r.json());
        setCurrent(full);
        setForm((f) => ({ ...f, docNo: data.documentNo }));
        flash("ok", `Created ${data.documentNo}`);
      }
      setShareLink(null);
      setEmailInfo(null);
      await loadList();
    } catch (err) {
      flash("err", err instanceof Error ? err.message : "Save failed");
    } finally {
      setBusy(null);
    }
  }

  async function sendDoc() {
    if (!current) return;
    setBusy("send");
    try {
      const res = await fetch(`/api/agreements/${current.id}/send`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: overrideEmail || undefined }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Send failed");
      setShareLink(data.link);
      setEmailInfo(
        data.email === "sent"
          ? `Emailed to ${data.to}`
          : data.email === "not_configured"
            ? "Email service not configured (RESEND_API_KEY) — copy the link and send it via WhatsApp or email below."
            : `Email could not be sent (${data.email}) — copy the link instead.`
      );
      flash("ok", `Document ${current.documentNo} is live for the client.`);
      await loadList();
    } catch (err) {
      flash("err", err instanceof Error ? err.message : "Send failed");
    } finally {
      setBusy(null);
    }
  }

  async function loadDoc(id: number) {
    setBusy("load");
    try {
      const res = await fetch(`/api/agreements/${id}`, { cache: "no-store" });
      if (!res.ok) throw new Error("Failed to open document");
      const data: LoadedDoc = await res.json();
      if (data.status === "signed") {
        setCurrent(data);
        setForm(JSON.parse(data.payload));
        setShareLink(`${window.location.origin}/sign/${data.shareToken}`);
        setEmailInfo(null);
        setOverrideEmail("");
        return;
      }
      setCurrent(data);
      setForm(JSON.parse(data.payload));
      setShareLink(`${window.location.origin}/sign/${data.shareToken}`);
      setEmailInfo(null);
      setOverrideEmail("");
    } catch (err) {
      flash("err", err instanceof Error ? err.message : "Failed to open document");
    } finally {
      setBusy(null);
    }
  }

  async function voidDoc() {
    if (!current || !window.confirm(`Void ${current.documentNo}? The client link will stop accepting signatures.`)) return;
    setBusy("void");
    try {
      const res = await fetch(`/api/agreements/${current.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: "void" }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to void");
      setCurrent({ ...current, status: "void" });
      flash("ok", "Document voided.");
      await loadList();
    } catch (err) {
      flash("err", err instanceof Error ? err.message : "Failed to void");
    } finally {
      setBusy(null);
    }
  }

  async function deleteDoc() {
    if (!current || !window.confirm(`Delete ${current.documentNo}? This cannot be undone.`)) return;
    setBusy("delete");
    try {
      const res = await fetch(`/api/agreements/${current.id}`, { method: "DELETE" });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to delete");
      newDoc();
      flash("ok", "Document deleted.");
      await loadList();
    } catch (err) {
      flash("err", err instanceof Error ? err.message : "Failed to delete");
    } finally {
      setBusy(null);
    }
  }

  function newDoc() {
    setCurrent(null);
    setForm((f) => ({ ...agreementDefaults(), coName: f.coName, coEmail: f.coEmail, coPhone: f.coPhone, coAddr: f.coAddr, coExtra: f.coExtra, cur: f.cur, law: f.law }));
    setShareLink(null);
    setEmailInfo(null);
    setOverrideEmail("");
  }

  function copyLink() {
    if (!shareLink) return;
    navigator.clipboard?.writeText(shareLink).then(
      () => flash("ok", "Link copied to clipboard."),
      () => flash("err", "Copy failed — select the link and copy manually.")
    );
  }

  const mailto = useMemo(() => {
    if (!shareLink || !current) return null;
    const isAgr = isAgreementDocType(current.docType);
    const subject = encodeURIComponent(`${current.documentNo} — ${isAgr ? "your services agreement from" : "invoice from"} RRRTX SYSTEMS`);
    const body = encodeURIComponent(
      `Hello,\n\nPlease review and sign document ${current.documentNo} from RRRTX SYSTEMS:\n\n${shareLink}\n\nOpen the link, review the document, and sign at the bottom — no account needed.\n\n— RRRTX SYSTEMS`
    );
    return `mailto:${encodeURIComponent(overrideEmail || form.clEmail || "")}?subject=${subject}&body=${body}`;
  }, [shareLink, current, form.clEmail, overrideEmail]);

  const previewSignature =
    current && current.signedAt
      ? { signedName: current.signedName, signatureKind: current.signatureKind, signatureData: current.signatureData, signedAt: current.signedAt }
      : null;

  return (
    <DashboardLayout>
      <style
        dangerouslySetInnerHTML={{
          __html: `@media print { body * { visibility: hidden !important; } #${printArea}, #${printArea} * { visibility: visible !important; } #${printArea} { position: absolute; left: 0; top: 0; width: 100%; } }`,
        }}
      />
      <div className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-white mb-1">Agreement &amp; Invoice Studio</h1>
            <p className="text-sm text-slate-400">
              Build agreements and invoices, send a secure signing link, and receive client e-signatures with a full audit record.
            </p>
          </div>
          <div className="flex gap-2">
            <button onClick={newDoc} className={`${btn} border border-slate-700 bg-slate-800/60 text-slate-200`}>
              <Plus className="w-4 h-4" /> New document
            </button>
            <button onClick={() => setShowList((s) => !s)} className={`${btn} border border-slate-700 bg-slate-800/60 text-slate-200`}>
              <FileText className="w-4 h-4" /> {showList ? "Hide" : "Show"} documents
            </button>
          </div>
        </div>

        {notice ? (
          <div
            role="status"
            className={`rounded-lg px-4 py-2.5 text-[13px] font-medium ${
              notice.kind === "ok" ? "bg-emerald-500/10 text-emerald-300 border border-emerald-500/30" : "bg-rose-500/10 text-rose-300 border border-rose-500/30"
            }`}
          >
            {notice.text}
          </div>
        ) : null}

        {showList ? (
          <div className="rounded-xl border border-slate-800/50 bg-slate-950/40 overflow-hidden">
            {loadingList ? (
              <div className="p-6 text-sm text-slate-400 flex items-center gap-2"><Loader2 className="w-4 h-4 animate-spin" /> Loading documents…</div>
            ) : docs.length === 0 ? (
              <div className="p-10 text-center">
                <PenLine className="w-8 h-8 text-slate-600 mx-auto mb-3" />
                <p className="text-sm text-slate-400">No documents yet — fill the form to create your first agreement or invoice.</p>
              </div>
            ) : (
              <div className="divide-y divide-slate-800/50">
                {docs.map((d) => (
                  <div key={d.id} className="p-4 sm:p-5">
                    <div className="flex flex-col sm:flex-row sm:items-center gap-2 sm:gap-4">
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 flex-wrap">
                          <span className="font-bold text-white text-sm font-mono">{d.documentNo}</span>
                          <span className={`px-2 py-0.5 rounded-full text-[11px] font-bold uppercase tracking-wide ${statusPill(d.status)}`}>{d.status}</span>
                          <span className="text-[11px] text-slate-400">{d.docType.replace("_", " ")}</span>
                        </div>
                        <p className="text-[12.5px] text-slate-400 mt-1 truncate">
                          {d.clientEmail || "no client email"} · {d.signedName ? `signed by ${d.signedName}` : d.viewCount > 0 ? `viewed ${d.viewCount}×` : "not viewed yet"}
                        </p>
                      </div>
                      <button onClick={() => void loadDoc(d.id)} className={`${btn} border border-cyan-500/40 bg-cyan-500/10 text-cyan-300`}>
                        {d.status === "signed" ? <Eye className="w-4 h-4" /> : <PenLine className="w-4 h-4" />} Open
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        ) : null}

        <div className="grid gap-6 xl:grid-cols-[430px_minmax(0,1fr)] items-start">
          {/* ------------------------- FORM ------------------------- */}
          <div className="space-y-4">
            <div className="rounded-xl border border-slate-800/50 bg-slate-900/40 p-4 space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="text-sm font-bold text-white">{current ? `Editing ${current.documentNo}` : "New document"}</h2>
                {current ? <span className={`px-2 py-0.5 rounded-full text-[11px] font-bold uppercase ${statusPill(current.status)}`}>{current.status}</span> : null}
              </div>

              <div className="grid grid-cols-2 gap-3">
                <Field label="Document type">
                  <select className={inputCls} value={form.docType} onChange={(e) => set("docType", e.target.value as AgreementPayload["docType"])}>
                    <option value="agreement_detailed">Service Agreement — Detailed</option>
                    <option value="agreement_simple">Service Agreement — Simple</option>
                    <option value="invoice">Invoice</option>
                  </select>
                </Field>
                <Field label="Document #" hint="Leave empty to auto-assign">
                  <input className={inputCls} value={form.docNo} onChange={(e) => set("docNo", e.target.value)} placeholder="auto" />
                </Field>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <Field label="Date">
                  <input type="date" className={inputCls} value={form.docDate} onChange={(e) => set("docDate", e.target.value)} />
                </Field>
                {isInvoice ? (
                  <Field label="Due date">
                    <input type="date" className={inputCls} value={form.dueDate} onChange={(e) => set("dueDate", e.target.value)} />
                  </Field>
                ) : (
                  <Field label="Service">
                    <select className={inputCls} value={form.svc} onChange={(e) => set("svc", e.target.value)}>
                      {AGREEMENT_SERVICES.map((s) => (
                        <option key={s} value={s}>{s}</option>
                      ))}
                    </select>
                  </Field>
                )}
              </div>

              <div className="border-t border-slate-800/60 pt-3 space-y-3">
                <div className="text-[11px] font-bold uppercase tracking-wider text-cyan-400">Your company (RRRTX)</div>
                <div className="grid grid-cols-2 gap-3">
                  <Field label="Name"><input className={inputCls} value={form.coName} onChange={(e) => set("coName", e.target.value)} /></Field>
                  <Field label="Email"><input className={inputCls} value={form.coEmail} onChange={(e) => set("coEmail", e.target.value)} /></Field>
                  <Field label="Phone"><input className={inputCls} value={form.coPhone} onChange={(e) => set("coPhone", e.target.value)} /></Field>
                  <Field label="Website / extra line"><input className={inputCls} value={form.coExtra} onChange={(e) => set("coExtra", e.target.value)} /></Field>
                </div>
                <Field label="Address"><input className={inputCls} value={form.coAddr} onChange={(e) => set("coAddr", e.target.value)} /></Field>
              </div>

              <div className="border-t border-slate-800/60 pt-3 space-y-3">
                <div className="text-[11px] font-bold uppercase tracking-wider text-cyan-400">Client</div>
                <div className="grid grid-cols-2 gap-3">
                  <Field label="Contact name"><input className={inputCls} value={form.clName} onChange={(e) => set("clName", e.target.value)} placeholder="Jane Doe" /></Field>
                  <Field label="Company"><input className={inputCls} value={form.clCompany} onChange={(e) => set("clCompany", e.target.value)} placeholder="Acme Inc." /></Field>
                  <Field label="Email"><input className={inputCls} value={form.clEmail} onChange={(e) => set("clEmail", e.target.value)} placeholder="jane@acme.com" /></Field>
                  <Field label="Phone"><input className={inputCls} value={form.clPhone} onChange={(e) => set("clPhone", e.target.value)} /></Field>
                </div>
                <Field label="Address"><input className={inputCls} value={form.clAddr} onChange={(e) => set("clAddr", e.target.value)} /></Field>
              </div>

              {!isInvoice ? (
                <div className="border-t border-slate-800/60 pt-3 space-y-3">
                  <div className="text-[11px] font-bold uppercase tracking-wider text-cyan-400">Project / Service</div>
                  <Field label="Project title"><input className={inputCls} value={form.projTitle} onChange={(e) => set("projTitle", e.target.value)} placeholder="Custom ecommerce storefront" /></Field>
                  <Field label="Deliverables" hint="One per line — becomes the scope bullet list">
                    <textarea className={`${inputCls} min-h-20`} value={form.projDesc} onChange={(e) => set("projDesc", e.target.value)} />
                  </Field>
                  <Field label="Out of scope" hint="Keeps scope creep out">
                    <input className={inputCls} value={form.projOut} onChange={(e) => set("projOut", e.target.value)} />
                  </Field>
                  <Field label="Timeline" hint="e.g. 8–10 weeks">
                    <input className={inputCls} value={form.projTime} onChange={(e) => set("projTime", e.target.value)} />
                  </Field>
                </div>
              ) : null}

              {!isInvoice ? (
                <div className="border-t border-slate-800/60 pt-3 space-y-3">
                  <div className="text-[11px] font-bold uppercase tracking-wider text-cyan-400">Pricing &amp; terms</div>
                  <div className="grid grid-cols-2 gap-3">
                    <Field label="Currency">
                      <select className={inputCls} value={form.cur} onChange={(e) => set("cur", e.target.value)}>
                        {AGREEMENT_CURRENCIES.map((c) => <option key={c} value={c}>{c}</option>)}
                      </select>
                    </Field>
                    <Field label="Total price">
                      <input type="number" min={0} step="0.01" className={inputCls} value={form.total === 0 ? "" : form.total} onChange={(e) => set("total", Number(e.target.value) || 0)} />
                    </Field>
                  </div>
                  <div className="grid grid-cols-3 gap-3">
                    <Field label="Deposit %"><input type="number" min={0} max={100} className={inputCls} value={form.depPct} onChange={(e) => set("depPct", Number(e.target.value) || 0)} /></Field>
                    <Field label="Mid %"><input type="number" min={0} max={100} className={inputCls} value={form.midPct} onChange={(e) => set("midPct", Number(e.target.value) || 0)} /></Field>
                    <Field label="Final %"><input type="number" min={0} max={100} className={inputCls} value={form.finPct} onChange={(e) => set("finPct", Number(e.target.value) || 0)} /></Field>
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    <Field label="Revision rounds"><input className={inputCls} value={form.revs} onChange={(e) => set("revs", e.target.value)} /></Field>
                    <Field label="Warranty (days)"><input className={inputCls} value={form.warr} onChange={(e) => set("warr", e.target.value)} /></Field>
                    <Field label="Late fee %/month"><input className={inputCls} value={form.late} onChange={(e) => set("late", e.target.value)} /></Field>
                    <Field label="Governing law"><input className={inputCls} value={form.law} onChange={(e) => set("law", e.target.value)} /></Field>
                  </div>
                </div>
              ) : (
                <div className="border-t border-slate-800/60 pt-3 space-y-3">
                  <div className="text-[11px] font-bold uppercase tracking-wider text-cyan-400">Invoice items</div>
                  <div className="grid grid-cols-3 gap-2">
                    <Field label="Currency">
                      <select className={inputCls} value={form.cur} onChange={(e) => set("cur", e.target.value)}>
                        {AGREEMENT_CURRENCIES.map((c) => <option key={c} value={c}>{c}</option>)}
                      </select>
                    </Field>
                    <Field label="Tax %"><input type="number" min={0} step="0.01" className={inputCls} value={form.tax} onChange={(e) => set("tax", Number(e.target.value) || 0)} /></Field>
                    <Field label="Milestone / note"><input className={inputCls} value={form.invNote} onChange={(e) => set("invNote", e.target.value)} /></Field>
                  </div>
                  <div className="space-y-2">
                    {form.items.map((it, i) => (
                      <div key={i} className="grid grid-cols-[minmax(0,1fr)_64px_90px_32px] gap-2 items-center">
                        <input className={inputCls} placeholder="Description" value={it.desc} onChange={(e) => set("items", form.items.map((x, j) => (j === i ? { ...x, desc: e.target.value } : x)))} />
                        <input type="number" className={inputCls} placeholder="Qty" value={it.qty} onChange={(e) => set("items", form.items.map((x, j) => (j === i ? { ...x, qty: Number(e.target.value) || 0 } : x)))} />
                        <input type="number" className={inputCls} placeholder="Rate" value={it.rate} onChange={(e) => set("items", form.items.map((x, j) => (j === i ? { ...x, rate: Number(e.target.value) || 0 } : x)))} />
                        <button aria-label={`Remove item ${i + 1}`} onClick={() => set("items", form.items.filter((_, j) => j !== i))} className="p-1.5 text-slate-400 hover:text-rose-400 cursor-pointer">
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    ))}
                    <button onClick={() => set("items", [...form.items, { desc: "", qty: 1, rate: 0 }])} className={`${btn} border border-slate-700 bg-slate-800/60 text-slate-200 w-full`}>
                      <Plus className="w-4 h-4" /> Add line item
                    </button>
                    <div className="text-right text-sm font-semibold text-cyan-300">
                      Total: {formatMoney(form.cur, invTotals.total)} <span className="text-slate-400 font-normal">(subtotal {formatMoney(form.cur, invTotals.subtotal)} + tax {formatMoney(form.cur, invTotals.taxAmount)})</span>
                    </div>
                  </div>
                  <Field label="Payment details" hint="Bank / Wise / JazzCash details printed on the invoice">
                    <textarea className={`${inputCls} min-h-20`} value={form.payInfo} onChange={(e) => set("payInfo", e.target.value)} />
                  </Field>
                </div>
              )}

              <div className="flex gap-2 pt-2">
                <button onClick={saveDoc} disabled={busy !== null || current?.status === "signed"} className={`${btn} flex-1 bg-gradient-to-r from-blue-600 to-purple-600 text-white`}>
                  {busy === "save" ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
                  {current ? "Save changes" : "Create document"}
                </button>
                {current && current.status !== "signed" && current.status !== "void" ? (
                  <button onClick={deleteDoc} disabled={busy !== null} className={`${btn} border border-rose-500/40 text-rose-300`} aria-label="Delete document">
                    <Trash2 className="w-4 h-4" />
                  </button>
                ) : null}
              </div>
              {current?.status === "signed" ? (
                <p className="text-[12px] text-emerald-300 flex items-center gap-1.5">
                  <CheckCircle2 className="w-4 h-4" /> Signed document — read-only legal record.
                </p>
              ) : null}
            </div>

            {/* ------------------------- SEND ------------------------- */}
            {current && current.status !== "void" && current.status !== "signed" ? (
              <div className="rounded-xl border border-cyan-500/20 bg-cyan-500/5 p-4 space-y-3">
                <div className="text-[11px] font-bold uppercase tracking-wider text-cyan-400">Send to client</div>
                <div className="flex gap-2">
                  <input
                    className={inputCls}
                    placeholder={form.clEmail || "client email (optional override)"}
                    value={overrideEmail}
                    onChange={(e) => setOverrideEmail(e.target.value)}
                    aria-label="Client email override"
                  />
                  <button onClick={sendDoc} disabled={busy !== null} className={`${btn} bg-cyan-500 text-slate-950 whitespace-nowrap`}>
                    {busy === "send" ? <Loader2 className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" />} Get link &amp; send
                  </button>
                </div>
                {shareLink ? (
                  <div className="space-y-2">
                    <div className="flex gap-2">
                      <input readOnly className={`${inputCls} font-mono text-[11px]`} value={shareLink} onFocus={(e) => e.target.select()} aria-label="Client signing link" />
                      <button onClick={copyLink} className={`${btn} border border-slate-700 bg-slate-800/60 text-slate-200`} aria-label="Copy link"><Copy className="w-4 h-4" /></button>
                    </div>
                    {emailInfo ? <p className="text-[12px] text-slate-400">{emailInfo}</p> : null}
                    <div className="flex flex-wrap gap-2">
                      <a href={mailto || "#"} className={`${btn} border border-slate-700 bg-slate-800/60 text-slate-200`}>
                        <ExternalLink className="w-4 h-4" /> Open email draft
                      </a>
                      <a href={shareLink} target="_blank" rel="noreferrer" className={`${btn} border border-slate-700 bg-slate-800/60 text-slate-200`}>
                        <Eye className="w-4 h-4" /> Preview as client
                      </a>
                    </div>
                  </div>
                ) : (
                  <p className="text-[12px] text-slate-400 leading-snug">
                    Generates a private signing link (unguessable token). If the email service is configured, the link is also emailed to the client directly.
                  </p>
                )}
              </div>
            ) : null}

            {current && (current.status === "sent" || current.status === "signed") ? (
              <div className="rounded-xl border border-slate-800/50 bg-slate-900/40 p-4 space-y-2 text-[12.5px] text-slate-400">
                <div className="flex items-center gap-2 text-slate-300 font-semibold"><Link2 className="w-4 h-4" /> Client activity</div>
                {current.shareToken ? (
                  <div className="flex gap-2">
                    <input readOnly className={`${inputCls} font-mono text-[11px]`} value={`${typeof window !== "undefined" ? window.location.origin : ""}/sign/${current.shareToken}`} onFocus={(e) => e.target.select()} aria-label="Client document link" />
                    <a href={`/sign/${current.shareToken}`} target="_blank" rel="noreferrer" className={`${btn} border border-slate-700 bg-slate-800/60 text-slate-200`} aria-label="Open client view"><ExternalLink className="w-4 h-4" /></a>
                  </div>
                ) : null}
                <div>Views: <b className="text-slate-200">{current.viewCount ?? docs.find((d) => d.id === current.id)?.viewCount ?? 0}</b></div>
                {current.signedAt ? <div>Signed by <b className="text-emerald-300">{current.signedName}</b> on {new Date(current.signedAt).toLocaleString()}</div> : null}
                {current.status === "sent" && current.viewCount === 0 ? <div className="text-slate-400">Not opened yet.</div> : null}
                {current.status === "sent" ? (
                  <div className="flex gap-2 pt-1">
                    <button onClick={sendDoc} disabled={busy !== null} className={`${btn} border border-slate-700 bg-slate-800/60 text-slate-200`}>
                      <RefreshCw className="w-4 h-4" /> Re-send
                    </button>
                    <button onClick={voidDoc} disabled={busy !== null} className={`${btn} border border-rose-500/40 text-rose-300`}>
                      <Ban className="w-4 h-4" /> Void
                    </button>
                  </div>
                ) : null}
              </div>
            ) : null}
          </div>

          {/* ------------------------- PREVIEW ------------------------- */}
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-bold text-white">Live preview</h2>
              <button onClick={() => window.print()} className={`${btn} border border-slate-700 bg-slate-800/60 text-slate-200`}>
                <Printer className="w-4 h-4" /> Print / Save as PDF
              </button>
            </div>
            <div id={printArea} className="bg-slate-200/5 rounded-lg">
              <AgreementDocument
                payload={form}
                signature={previewSignature}
                audit={{
                  contentHash: current?.contentHash || "— not issued yet —",
                  issuedAt: current?.createdAt,
                  signerIp: current?.signerIp,
                  signerUserAgent: current?.signerUserAgent,
                  consentVersion: current?.signerConsent,
                }}
              />
            </div>
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
}
