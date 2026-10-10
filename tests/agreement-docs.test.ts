import { describe, expect, it } from "vitest";
import {
  canonicalizePayload,
  formatDocumentNo,
  hashAgreementPayload,
  invoiceTotals,
  milestoneAmounts,
  agreementDefaults,
} from "../src/lib/agreement-docs";

const basePayload = () => ({
  ...agreementDefaults(),
  docNo: "RRRTX-2026-0001",
  clName: "Jane Doe",
  clCompany: "Acme Inc.",
  projTitle: "Custom storefront",
  total: 10_000,
  depPct: 40,
  midPct: 30,
  finPct: 30,
});

describe("canonicalizePayload", () => {
  it("is idempotent — re-canonicalizing a canonical payload does not change the hash", () => {
    const once = canonicalizePayload(basePayload());
    const twice = canonicalizePayload(once);
    expect(hashAgreementPayload(once)).toBe(hashAgreementPayload(twice));
  });

  it("is key-order independent — same data in any order hashes identically", () => {
    const a = canonicalizePayload(basePayload());
    const reversed = Object.fromEntries(Object.entries(basePayload()).reverse());
    const b = canonicalizePayload(reversed);
    expect(hashAgreementPayload(a)).toBe(hashAgreementPayload(b));
  });

  it("changes the hash when any content changes (tamper evidence)", () => {
    const original = canonicalizePayload(basePayload());
    const tampered = canonicalizePayload({ ...basePayload(), total: 9_999 });
    expect(hashAgreementPayload(original)).not.toBe(hashAgreementPayload(tampered));
  });

  it("rejects unknown doc types and falls back to a safe default", () => {
    const hostile = { ...basePayload(), docType: "gift_deed" } as unknown as Parameters<typeof canonicalizePayload>[0];
    expect(canonicalizePayload(hostile).docType).toBe("agreement_detailed");
  });

  it("clamps long strings and caps item count", () => {
    const noisy = canonicalizePayload({
      ...basePayload(),
      projTitle: "x".repeat(500),
      items: Array.from({ length: 60 }, (_, i) => ({ desc: `item ${i}`, qty: 1, rate: 5 })),
    });
    expect(noisy.projTitle.length).toBe(200);
    expect(noisy.items.length).toBe(40);
  });
});

describe("document numbering and milestones", () => {
  it("formats sequential document numbers", () => {
    expect(formatDocumentNo(2026, 7)).toBe("RRRTX-2026-0007");
    expect(formatDocumentNo(2026, 1042)).toBe("RRRTX-2026-1042");
  });

  it("computes milestone amounts and absorbs rounding in the final milestone", () => {
    const p = canonicalizePayload({ ...basePayload(), total: 9_999, depPct: 33.33, midPct: 33.33, finPct: 33.34 });
    const m = milestoneAmounts(p);
    expect(m.dep + m.mid + m.fin).toBe(9_999);
  });

  it("computes invoice totals with tax", () => {
    const p = canonicalizePayload({
      docType: "invoice",
      items: [
        { desc: "Deposit", qty: 1, rate: 400 },
        { desc: "Hours", qty: 10, rate: 50 },
      ],
      tax: 5,
    });
    expect(invoiceTotals(p).subtotal).toBe(900);
    expect(invoiceTotals(p).taxAmount).toBe(45);
    expect(invoiceTotals(p).total).toBe(945);
  });
});
