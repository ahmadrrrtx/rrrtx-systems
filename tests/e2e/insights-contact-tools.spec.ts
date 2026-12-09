import { test, expect } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";

async function expectAxeClean(page: import("@playwright/test").Page, label: string) {
  const results = await new AxeBuilder({ page })
    .withTags(["wcag2a", "wcag2aa"])
    .analyze();
  expect(
    results.violations.map((v) => `${v.id}:${v.nodes.length}`),
    label,
  ).toEqual([]);
}

const POST_SLUG = "website-development-cost-pakistan";
const POST_TITLE =
  "Website Development Cost in Pakistan (2026): What You Should Actually Pay";

test.describe("Insights", () => {
  test("index renders the locked heading, articles, and Pakistan tag", async ({ page }) => {
    const response = await page.goto("/insights", { waitUntil: "load" });
    expect(response?.status()).toBe(200);
    await page.waitForTimeout(800);
    await expect(page.getByRole("heading", { level: 1 })).toContainText(
      "Systems & Insights.",
    );
    await expect(
      page.locator(`a[href="/insights/${POST_SLUG}"]`).first(),
    ).toBeVisible();
    await expect(
      page.getByRole("link", { name: "Pakistan", exact: true }),
    ).toBeVisible();
    await expect(page.getByRole("navigation", { name: "Article categories" })).toBeVisible();
    await expect(page.locator('link[rel="canonical"]')).toHaveAttribute(
      "href",
      "https://rrrtx-systems.com/insights",
    );
  });

  test("post page renders markdown, TOC, and locked prices only", async ({ page }) => {
    const response = await page.goto(`/insights/${POST_SLUG}`, {
      waitUntil: "load",
    });
    expect(response?.status()).toBe(200);
    await page.waitForTimeout(800);
    await expect(page.getByRole("heading", { level: 1 })).toHaveText(POST_TITLE);
    await expect(page.getByRole("list", { name: "Tags" })).toBeVisible();
    const body = (await page.locator("main").innerText()).replace(/\s+/g, " ");
    expect(body).toContain("$2,500–$8,000");
    expect(body).toContain("$250");
    expect(body).not.toContain("$500 – $10,000");
    expect(body).not.toContain("$100 – $300");
    // markdown headings became real headings
    const h2Count = await page.locator("main h2").count();
    expect(h2Count).toBeGreaterThan(2);
    await expect(page.getByRole("link", { name: /Back to insights/ })).toBeVisible();
  });

  test("index and post have no axe violations", async ({ page }) => {
    await page.goto("/insights", { waitUntil: "load" });
    await page.waitForTimeout(1000);
    await expectAxeClean(page, "insights-index");
    await page.goto(`/insights/${POST_SLUG}`, { waitUntil: "load" });
    await page.waitForTimeout(1000);
    await expectAxeClean(page, "insights-post");
  });
});

test.describe("Contact", () => {
  test("leads with WhatsApp +92, email ghost, reply line, and locked fields", async ({ page }) => {
    const response = await page.goto("/contact", { waitUntil: "load" });
    expect(response?.status()).toBe(200);
    await page.waitForTimeout(800);
    await expect(page.getByRole("heading", { level: 1 })).toContainText(
      "Let's Build Something That Converts.",
    );
    await expect(page.getByText("Reply within 24 hours, Mon–Sat.")).toBeVisible();
    const wa = page.locator('a[href*="wa.me/923137781543"]').first();
    await expect(wa).toBeVisible();
    await expect(wa).toContainText("+92 313 778 1543");
    await expect(page.locator('main a[href="mailto:hello@rrrtx-systems.com"]')).toBeVisible();
    for (const id of [
      "contact-name",
      "contact-email",
      "contact-service",
      "contact-budget",
      "contact-message",
    ]) {
      await expect(page.locator(`#${id}`), id).toBeVisible();
    }
    await expect(page.getByRole("button", { name: /Send Message/ })).toBeVisible();
  });

  test("WhatsApp remains in the footer and the assistant is the single floating action", async ({ page }) => {
    await page.goto("/systems", { waitUntil: "load" });
    const footerWhatsApp = page.locator("footer").getByRole("link", {
      name: "+92 313 778 1543",
    });
    await expect(footerWhatsApp).toBeVisible();
    await expect(footerWhatsApp).toHaveAttribute("href", /wa\.me\/923137781543/);
    await expect(page.getByRole("button", { name: "Ask RRRTX — Open RRRTX assistant" })).toHaveCount(1);
    await expect(page.getByRole("link", { name: /Chat on WhatsApp/ })).toHaveCount(0);
  });

  test("has no axe violations", async ({ page }) => {
    await page.goto("/contact", { waitUntil: "load" });
    await page.waitForTimeout(1000);
    await expectAxeClean(page, "contact");
  });
});

test.describe("Audit + ROI", () => {
  test("audit renders the locked heading and form", async ({ page }) => {
    const response = await page.goto("/audit", { waitUntil: "load" });
    expect(response?.status()).toBe(200);
    await page.waitForTimeout(800);
    await expect(page.getByRole("heading", { level: 1 })).toContainText(
      "Free Systems & Conversion Audit.",
    );
    await expect(page.locator("#audit-url")).toBeVisible();
    await expect(page.getByRole("button", { name: /Request my audit/ })).toBeVisible();
    await expectAxeClean(page, "audit");
  });

  test("roi renders the calculator and runs a calculation", async ({ page }) => {
    const response = await page.goto("/roi", { waitUntil: "load" });
    expect(response?.status()).toBe(200);
    await page.waitForTimeout(800);
    await expect(page.getByRole("heading", { level: 1 })).toContainText(
      "Business ROI & Automation Calculator.",
    );
    await expect(page.locator("#roi-leads")).toBeVisible();
    await page.getByRole("button", { name: /Calculate ROI Impact/ }).click();
    await expect(
      page.getByText("Total Projected Impact"),
    ).toBeVisible({ timeout: 10_000 });
    await expectAxeClean(page, "roi");
  });
});

test.describe("Open source", () => {
  test("lists Gemma + XR with license badges and no legal memo", async ({ page }) => {
    const response = await page.goto("/open-source", { waitUntil: "load" });
    expect(response?.status()).toBe(200);
    await page.waitForTimeout(800);
    await expect(page.getByRole("heading", { level: 1 })).toContainText(
      "Systems you can inspect, run, and extend.",
    );
    await expect(
      page.locator('a[href="https://github.com/ahmadrrrtx/Gemma-4-RSS-Intelligence-Monitor"]'),
    ).toBeVisible();
    await expect(
      page.locator('a[href="https://github.com/ahmadrrrtx/xr"]'),
    ).toBeVisible();
    await expect(page.getByText("Apache-2.0").first()).toBeVisible();
    await expect(page.getByText("MIT", { exact: true }).first()).toBeVisible();
    await expect(page.getByText("About the website repository")).toHaveCount(0);
    await expectAxeClean(page, "open-source");
  });
});

test.describe("Legal pages", () => {
  for (const route of ["/privacy", "/terms", "/cookies", "/refunds"]) {
    test(`${route} renders reskinned with a clean axe run`, async ({ page }) => {
      const response = await page.goto(route, { waitUntil: "load" });
      expect(response?.status()).toBe(200);
      await page.waitForTimeout(900);
      await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
      await expect(page.locator(".legal-content")).toBeVisible();
      await expectAxeClean(page, route);
    });
  }
});
