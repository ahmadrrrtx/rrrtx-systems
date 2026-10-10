"use client";

/**
 * Client-side review & signing experience for Agreement Studio documents.
 * Fetches the document via the public endpoint (which records the view),
 * renders the exact issued document, and captures the electronic signature
 * with explicit intent (draw/type + sign button), consent (checkbox), and
 * attribution (name + server-recorded IP/UA/UTC time).
 */

import { useCallback, useEffect, useRef, useState, useSyncExternalStore } from "react";
import { AgreementDocument } from "@/components/AgreementDocument";
import { SIGNER_CONSENT_TEXT, isAgreementDocType, type AgreementPayload } from "@/lib/agreement-docs";
import { CONSENT_EVENT, getConsent } from "@/lib/consent";
import { Loader2, Printer, ShieldCheck, PenTool, CheckCircle2 } from "lucide-react";

/** Re-evaluates whenever the consent cookie changes (banner accept/reject). */
function subscribeConsent(callback: () => void) {
  window.addEventListener(CONSENT_EVENT, callback);
  return () => window.removeEventListener(CONSENT_EVENT, callback);
}

type PublicDoc = {
  documentNo: string;
  docType: string;
  status: string;
  payload: AgreementPayload;
  contentHash: string;
  signature: {
    signedName: string | null;
    signatureKind: string | null;
    signatureData: string | null;
    signedAt: string | null;
    signerIp?: string | null;
    signerUserAgent?: string | null;
  } | null;
};

const btn =
  "inline-flex items-center justify-center gap-2 rounded-md px-4 py-2.5 text-sm font-semibold transition-colors cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed";

export function SignClient({ token }: { token: string }) {
  const [doc, setDoc] = useState<PublicDoc | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [sigMode, setSigMode] = useState<"draw" | "type">("draw");
  const [padDirty, setPadDirty] = useState(false);
  const [typedName, setTypedName] = useState("");
  const [signerName, setSignerName] = useState("");
  const [consented, setConsented] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const padDirtyRef = useRef(false);

  // While the cookie banner is up it covers the bottom of the viewport (208px
  // on mobile / 160px on desktop, full width) — the Sign button lives at the
  // very bottom of this page. Pad the page bottom so the button can sit above
  // the banner; once consent is decided the spacer collapses.
  const bannerUp = useSyncExternalStore(
    subscribeConsent,
    () => getConsent() === null,
    () => false
  );

  const loadDoc = useCallback(async () => {
    try {
      const res = await fetch(`/api/agreements/public/${token}`, { cache: "no-store" });
      if (!res.ok) {
        setError(res.status === 404 ? "This document link is not valid." : "Failed to load the document. Please refresh.");
        return;
      }
      const data: PublicDoc = await res.json();
      setDoc(data);
      setSignerName((n) => n || data.payload.clName || "");
    } catch {
      setError("Failed to load the document. Please refresh.");
    }
  }, [token]);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      void loadDoc();
    }, 0);
    return () => window.clearTimeout(timer);
  }, [loadDoc]);

  // Signature pad — pointer events with device-pixel-ratio scaling.
  useEffect(() => {
    if (!doc || doc.signature || !isAgreementDocType(doc.docType) || sigMode !== "draw") return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const dpr = window.devicePixelRatio || 1;
    const rect = canvas.getBoundingClientRect();
    canvas.width = Math.max(1, Math.round(rect.width * dpr));
    canvas.height = Math.max(1, Math.round(rect.height * dpr));
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.lineWidth = 2.4;
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    ctx.strokeStyle = "#0f172a";

    let drawing = false;
    let last: { x: number; y: number } | null = null;
    const point = (e: PointerEvent) => {
      const r = canvas.getBoundingClientRect();
      return { x: e.clientX - r.left, y: e.clientY - r.top };
    };
    const down = (e: PointerEvent) => {
      drawing = true;
      last = point(e);
      canvas.setPointerCapture(e.pointerId);
      e.preventDefault();
    };
    const move = (e: PointerEvent) => {
      if (!drawing || !last) return;
      const p = point(e);
      ctx.beginPath();
      ctx.moveTo(last.x, last.y);
      ctx.lineTo(p.x, p.y);
      ctx.stroke();
      last = p;
      if (!padDirtyRef.current) {
        padDirtyRef.current = true;
        setPadDirty(true);
      }
      e.preventDefault();
    };
    const stop = (e: PointerEvent) => {
      drawing = false;
      try {
        canvas.releasePointerCapture(e.pointerId);
      } catch {
        /* pointer already released */
      }
    };
    canvas.addEventListener("pointerdown", down);
    canvas.addEventListener("pointermove", move);
    canvas.addEventListener("pointerup", stop);
    canvas.addEventListener("pointercancel", stop);
    return () => {
      canvas.removeEventListener("pointerdown", down);
      canvas.removeEventListener("pointermove", move);
      canvas.removeEventListener("pointerup", stop);
      canvas.removeEventListener("pointercancel", stop);
    };
  }, [doc, sigMode]);

  function clearPad() {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext("2d");
    if (canvas && ctx) ctx.clearRect(0, 0, canvas.width, canvas.height);
    padDirtyRef.current = false;
    setPadDirty(false);
  }

  function switchMode(mode: "draw" | "type") {
    setSigMode(mode);
    padDirtyRef.current = false;
    setPadDirty(false);
  }

  const hasSignature = sigMode === "draw" ? padDirty : typedName.trim().length > 1;

  async function submitSignature() {
    if (!doc) return;
    setFormError(null);
    if (!consented) {
      setFormError("Please tick the agreement box to continue.");
      return;
    }
    if (!hasSignature) {
      setFormError("Please draw or type your signature.");
      return;
    }
    if (signerName.trim().length < 2) {
      setFormError("Please enter your full name for the record.");
      return;
    }
    setSubmitting(true);
    try {
      const canvas = canvasRef.current;
      const res = await fetch(`/api/agreements/public/${token}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          signedName: signerName.trim(),
          signatureKind: sigMode,
          signatureData: sigMode === "draw" ? canvas?.toDataURL("image/png") : typedName.trim(),
          consented: true,
          documentHash: doc.contentHash,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Signing failed");
      await loadDoc();
    } catch (err) {
      setFormError(err instanceof Error ? err.message : "Signing failed");
    } finally {
      setSubmitting(false);
    }
  }

  if (error) {
    return (
      <main className="min-h-dvh bg-slate-950 text-slate-200 flex items-center justify-center p-6">
        <div className="text-center">
          <p className="text-lg font-semibold text-white mb-2">Document not available</p>
          <p className="text-sm text-slate-400">{error}</p>
        </div>
      </main>
    );
  }

  if (!doc) {
    return (
      <main className="min-h-dvh bg-slate-950 text-slate-200 flex items-center justify-center p-6">
        <p className="flex items-center gap-2 text-sm text-slate-400"><Loader2 className="w-4 h-4 animate-spin" /> Loading document…</p>
      </main>
    );
  }

  const signed = Boolean(doc.signature?.signedAt && doc.signature.signedName);
  const signable = isAgreementDocType(doc.docType);

  return (
    <main className="min-h-dvh bg-slate-950 text-slate-200">
      <style
        dangerouslySetInnerHTML={{
          __html: `@media print { body * { visibility: hidden !important; } #sign-print-area, #sign-print-area * { visibility: visible !important; } #sign-print-area { position: absolute; left: 0; top: 0; width: 100%; } }`,
        }}
      />
      <header className="border-b border-slate-800/60 bg-slate-900/60">
        <div className="max-w-4xl mx-auto px-4 py-3 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2 text-sm font-bold tracking-wide">
            <ShieldCheck className="w-4 h-4 text-cyan-400" aria-hidden="true" />
            RRRTX SYSTEMS · <span className="text-slate-400 font-medium">{signed ? "Signed document" : "Review & sign"}</span>
          </div>
          <span className="text-[12px] px-2 py-1 rounded-full bg-slate-800 text-slate-300 font-mono">{doc.documentNo}</span>
        </div>
      </header>

      <div className="max-w-4xl mx-auto px-4 py-6 space-y-5 print:hidden">
        {doc.status === "void" ? (
          <div className="rounded-lg border border-rose-500/40 bg-rose-500/10 px-4 py-3 text-sm text-rose-300">
            This document is no longer active. Please contact RRRTX SYSTEMS if you were expecting to sign it.
          </div>
        ) : signed ? (
          <div className="rounded-lg border border-emerald-500/40 bg-emerald-500/10 px-4 py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <p className="text-sm text-emerald-300 flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4" aria-hidden="true" />
              You signed this document on <b>{new Date(doc.signature!.signedAt!).toLocaleString()}</b>. Your signature and the audit record are saved.
            </p>
            <button onClick={() => window.print()} className={`${btn} bg-emerald-500 text-slate-950`}>
              <Printer className="w-4 h-4" aria-hidden="true" /> Download signed copy (PDF)
            </button>
          </div>
        ) : signable ? (
          <div className="rounded-lg border border-cyan-500/30 bg-cyan-500/5 px-4 py-3 text-sm text-slate-300">
            Please review the full document below, then sign at the bottom of this page. Nothing is signed until you press <b>Sign&nbsp;&amp;&nbsp;Finalize</b>.
          </div>
        ) : (
          <div className="rounded-lg border border-slate-700 bg-slate-900/60 px-4 py-3 text-sm text-slate-300 flex items-center justify-between gap-3 flex-wrap">
            <span>Invoice from RRRTX SYSTEMS — no signature required.</span>
            <button onClick={() => window.print()} className={`${btn} bg-cyan-500 text-slate-950`}>
              <Printer className="w-4 h-4" aria-hidden="true" /> Print / Save as PDF
            </button>
          </div>
        )}
      </div>

      <div id="sign-print-area" className="max-w-4xl mx-auto px-4 pb-8">
        <AgreementDocument
          payload={doc.payload}
          signature={doc.signature}
          audit={{
            contentHash: doc.contentHash,
            signerIp: doc.signature?.signerIp,
            signerUserAgent: doc.signature?.signerUserAgent,
          }}
        />
      </div>

      {signable && !signed && doc.status !== "void" ? (
        <>
        <section className={"max-w-4xl mx-auto px-4 print:hidden" + (bannerUp ? " pb-[14.5rem] sm:pb-64" : " pb-16")} aria-label="Sign this document">
          <div className="rounded-xl border border-slate-800 bg-slate-900/60 p-5 space-y-4">
            <h2 className="text-base font-bold text-white flex items-center gap-2">
              <PenTool className="w-4 h-4 text-cyan-400" aria-hidden="true" /> Sign this document
            </h2>
            <p className="text-[13px] text-slate-400">
              Choose a method, tick the agreement box, and submit. Your signature, the date &amp; time, and your device
              information are recorded in the document&rsquo;s audit record.
            </p>

            <div className="flex gap-2" role="tablist" aria-label="Signature method">
              <button
                role="tab"
                aria-selected={sigMode === "draw"}
                onClick={() => switchMode("draw")}
                className={`${btn} flex-1 ${sigMode === "draw" ? "bg-gradient-to-r from-blue-600 to-purple-600 text-white" : "border border-slate-700 bg-slate-800/60 text-slate-300"}`}
              >
                Draw signature
              </button>
              <button
                role="tab"
                aria-selected={sigMode === "type"}
                onClick={() => switchMode("type")}
                className={`${btn} flex-1 ${sigMode === "type" ? "bg-gradient-to-r from-blue-600 to-purple-600 text-white" : "border border-slate-700 bg-slate-800/60 text-slate-300"}`}
              >
                Type signature
              </button>
            </div>

            {sigMode === "draw" ? (
              <div>
                <canvas
                  ref={canvasRef}
                  className="w-full h-36 rounded-lg bg-white border border-slate-300 touch-none"
                  aria-label="Signature drawing pad"
                />
                <div className="flex items-center gap-3 mt-2">
                  <button type="button" onClick={clearPad} className={`${btn} border border-slate-700 bg-slate-800/60 text-slate-300 px-3 py-1.5 text-xs`}>
                    Clear
                  </button>
                  <span className="text-[11.5px] text-slate-500">Use your mouse or finger to draw inside the box.</span>
                </div>
              </div>
            ) : (
              <div>
                <input
                  value={typedName}
                  onChange={(e) => setTypedName(e.target.value)}
                  placeholder="Type your full name"
                  className="w-full rounded-md border border-slate-700 bg-slate-950/70 px-3 py-2.5 text-sm text-slate-100 placeholder:text-slate-500 focus:outline-none focus:border-cyan-500/70"
                  aria-label="Typed signature"
                />
                <p className="mt-2 text-[13px] text-slate-400">
                  Preview:{" "}
                  <b className="text-2xl text-slate-100" style={{ fontFamily: "'Segoe Script','Brush Script MT','Lucida Handwriting',cursive" }}>
                    {typedName || "\u00a0"}
                  </b>
                </p>
              </div>
            )}

            <label className="flex gap-2.5 items-start text-[13px] text-slate-300 cursor-pointer">
              <input
                type="checkbox"
                checked={consented}
                onChange={(e) => setConsented(e.target.checked)}
                className="mt-0.5 w-4 h-4 accent-cyan-500"
              />
              <span>{SIGNER_CONSENT_TEXT}</span>
            </label>

            <label className="block">
              <span className="block text-[11px] font-semibold uppercase tracking-wide text-slate-400 mb-1">Your full name (for the record)</span>
              <input
                value={signerName}
                onChange={(e) => setSignerName(e.target.value)}
                placeholder="Full legal name"
                className="w-full rounded-md border border-slate-700 bg-slate-950/70 px-3 py-2.5 text-sm text-slate-100 placeholder:text-slate-500 focus:outline-none focus:border-cyan-500/70"
              />
            </label>

            {formError ? (
              <p role="alert" className="text-[13px] text-rose-300 bg-rose-500/10 border border-rose-500/30 rounded-md px-3 py-2">
                {formError}
              </p>
            ) : null}

            <button
              onClick={submitSignature}
              disabled={submitting || !consented || !hasSignature || signerName.trim().length < 2}
              className={`${btn} w-full bg-emerald-500 text-slate-950 text-base`}
            >
              {submitting ? <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" /> : null}
              Sign &amp; Finalize
            </button>
          </div>
        </section>
        </>
      ) : null}
    </main>
  );
}
