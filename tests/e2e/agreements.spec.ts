import { test, expect } from "@playwright/test";

/**
 * Agreement & Invoice Studio — end-to-end lifecycle:
 * admin issues a services agreement → client opens the private signing link →
 * signs electronically → admin sees the signed record; signed docs are
 * immutable; unknown tokens 404.
 */

const agreementBody = {
  docType: "agreement_detailed",
  clName: "Jane Doe",
  clCompany: "Acme Inc.",
  clEmail: "jane@acme.test",
  projTitle: "Custom storefront build",
  projDesc: "Discovery & design\nStorefront development\nPayment integration",
  total: 10_000,
  depPct: 40,
  midPct: 30,
  finPct: 30,
  law: "Punjab, Pakistan",
};

test("agreement studio issues, signs, and locks a document", async ({ request, page }) => {
  const login = await request.post("/api/auth/login", {
    headers: { Origin: "https://rrrtx-systems.com" },
    data: { email: "admin@example.com", password: "e2e-password-12345" },
  });
  expect(login.status()).toBe(200);
  const cookie = login.headers()["set-cookie"]?.match(/rrrtx_session=([^;]+)/)?.[1];
  expect(cookie).toBeTruthy();
  const authHeaders = { "Content-Type": "application/json", Cookie: `rrrtx_session=${cookie}` };

  // 1) Create the agreement.
  const create = await request.post("/api/agreements", {
    headers: { ...authHeaders, Origin: "https://rrrtx-systems.com" },
    data: agreementBody,
  });
  expect(create.status()).toBe(201);
  const created = await create.json();
  expect(created.documentNo).toMatch(/^RRRTX-\d{4}-\d{4}$/);
  expect(created.shareToken).toMatch(/^[a-f0-9]{48}$/);

  // 2) Unknown tokens 404; the real signing page renders the document.
  const bad = await page.goto("/sign/" + "0".repeat(48));
  expect(bad?.status()).toBe(404);

  const signUrl = `/sign/${created.shareToken}`;
  await page.goto(signUrl, { waitUntil: "networkidle" });
  await expect(page.locator("#sign-print-area")).toContainText(created.documentNo);
  await expect(page.locator("#sign-print-area")).toContainText("Acme Inc.");
  await expect(page.getByRole("button", { name: /Sign & Finalize/i })).toBeVisible();

  // 3) Sign with a typed signature.
  await page.getByRole("tab", { name: "Type signature" }).click();
  await page.getByLabel("Typed signature").fill("Jane Doe");
  await page.getByLabel(/Your full name/i).fill("Jane Doe");
  await page
    .locator("label")
    .filter({ hasText: /I have read and agree to this document/i })
    .locator("input[type=checkbox]")
    .check();
  await page.getByRole("button", { name: /Sign & Finalize/i }).click();

  await expect(page.getByText(/You signed this document on/i)).toBeVisible({ timeout: 10_000 });
  await expect(page.locator("#sign-print-area")).toContainText("Signed & agreed electronically");
  await expect(page.locator("#sign-print-area")).toContainText("Jane Doe");
  // The audit record prints the tamper-evident document seal.
  await expect(page.locator("#sign-print-area")).toContainText("ELECTRONIC SIGNATURE AUDIT RECORD");

  // 4) Double-signing is rejected.
  const reSign = await request.post(`/api/agreements/public/${created.shareToken}`, {
    headers: { Origin: "https://rrrtx-systems.com" },
    data: { signedName: "Someone Else", signatureKind: "type", signatureData: "Someone Else", consented: true },
  });
  expect(reSign.status()).toBe(409);

  // 5) Signed documents are immutable for the admin.
  const edit = await request.patch(`/api/agreements/${created.id}`, {
    headers: { ...authHeaders, Origin: "https://rrrtx-systems.com" },
    data: { total: 1 },
  });
  expect(edit.status()).toBe(409);

  const remove = await request.delete(`/api/agreements/${created.id}`, {
    headers: { ...authHeaders, Origin: "https://rrrtx-systems.com" },
  });
  expect(remove.status()).toBe(409);

  // 6) Admin list shows the signed record.
  const list = await request.get("/api/agreements", { headers: { Cookie: `rrrtx_session=${cookie}` } });
  expect(list.status()).toBe(200);
  const rows = (await list.json()) as Array<{ documentNo: string; status: string; signedName: string | null }>;
  const row = rows.find((r) => r.documentNo === created.documentNo);
  expect(row?.status).toBe("signed");
  expect(row?.signedName).toBe("Jane Doe");

  // 7) Unauthenticated admin access is denied.
  const anon = await request.get("/api/agreements");
  expect(anon.status()).toBe(401);
});

test("invoices are issued without a signing panel", async ({ request, page }) => {
  const login = await request.post("/api/auth/login", {
    headers: { Origin: "https://rrrtx-systems.com" },
    data: { email: "admin@example.com", password: "e2e-password-12345" },
  });
  const cookie = login.headers()["set-cookie"]?.match(/rrrtx_session=([^;]+)/)?.[1];
  const authHeaders = { "Content-Type": "application/json", Cookie: `rrrtx_session=${cookie}` };

  const create = await request.post("/api/agreements", {
    headers: { ...authHeaders, Origin: "https://rrrtx-systems.com" },
    data: {
      docType: "invoice",
      clCompany: "Beta LLC",
      items: [{ desc: "Milestone 2 — storefront", qty: 1, rate: 3000 }],
      tax: 0,
      dueDate: "2026-12-01",
    },
  });
  expect(create.status()).toBe(201);
  const created = await create.json();

  await page.goto(`/sign/${created.shareToken}`, { waitUntil: "networkidle" });
  await expect(page.locator("#sign-print-area")).toContainText("Invoice");
  await expect(page.locator("#sign-print-area")).toContainText("Beta LLC");
  await expect(page.locator("#sign-print-area")).toContainText("$3,000");
  await expect(page.getByRole("button", { name: /Sign & Finalize/i })).toHaveCount(0);
});
