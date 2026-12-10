import { test, expect } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";

const CASES: { slug: string; title: string; label: string }[] = [
  {
    slug: "janjua-sports-ecommerce",
    title: "Janjua Sports — Full-Stack Ecommerce Platform",
    label: "Client work",
  },
  {
    slug: "lovebites-restaurant-website",
    title: "Love Bites — A Brand-First Restaurant Website",
    label: "Concept demo",
  },
  {
    slug: "gemma-rss-intelligence-agent",
    title: "Gemma 4 RSS Intelligence Agent",
    label: "Open source",
  },
  {
    slug: "make-automation-agent",
    title: "Make.com Automation Agent — Forms → API → Gmail",
    label: "Client work",
  },
];

test.describe("Work page", () => {
  test("renders the heading, meta row, grid and closing index", async ({ page }) => {
    const response = await page.goto("/work", { waitUntil: "load" });
    expect(response?.status()).toBe(200);
    await page.waitForTimeout(800);
    await expect(page.getByRole("heading", { level: 1 })).toContainText(
      "Portfolio & Case Studies",
    );
    await expect(page.getByRole("heading", { name: "Selected work" })).toBeVisible();
    await expect(page.getByRole("heading", { name: "Index" })).toBeVisible();
    // one card per case study, each linking to its case page
    await expect(page.locator(".work-card")).toHaveCount(CASES.length);
    for (const item of CASES) {
      await expect(
        page.locator(`.work-card a[href="/work/${item.slug}"]`),
        item.slug,
      ).toHaveCount(1);
    }
  });

  test("every card carries three prints and the real stack tags", async ({ page }) => {
    await page.goto("/work", { waitUntil: "load" });
    await page.waitForTimeout(800);
    const card = page.locator(".work-card").first();
    await expect(card.locator(".work-shot")).toHaveCount(3);
    await expect(card.locator(".work-shot-front img")).toHaveAttribute(
      "src",
      /\/assets\/work-.+\.webp$/,
    );
    await expect(card.locator(".work-tag").first()).toBeVisible();
    // the label lives in the ink caption strip, not on the screenshot
    await expect(card.locator(".work-cap-label")).toHaveText(CASES[0].label);
  });

  test("index rows expose the live evidence link separately from the case study", async ({
    page,
  }) => {
    await page.goto("/work", { waitUntil: "load" });
    await page.waitForTimeout(800);
    const row = page.locator(".work-row").first();
    const live = row.locator(".work-row-live");
    await expect(live).toHaveAttribute("href", /^https:\/\//);
    await expect(live).toHaveAttribute("target", "_blank");
    // and the case study link is still its own target
    await expect(row.locator(".work-row-hit")).toHaveAttribute(
      "href",
      `/work/${CASES[0].slug}`,
    );
  });

  test("reduced motion keeps everything visible and unstacked", async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto("/work", { waitUntil: "load" });
    await page.waitForTimeout(400);
    expect(await page.locator(".pin-spacer").count()).toBe(0);
    await expect(page.locator(".work-card").first()).toBeVisible();
    const front = page.locator(".work-card").first().locator(".work-shot-front");
    await expect(front).toHaveCSS("transform", "none");
  });

  test("has no axe violations", async ({ page }, testInfo) => {
    await page.goto("/work", { waitUntil: "load" });
    await page.waitForTimeout(1000);
    const results = await new AxeBuilder({ page }).analyze();
    testInfo.attach("axe.json", {
      body: JSON.stringify(results.violations, null, 2),
      contentType: "application/json",
    });
    expect(
      results.violations.map((v) => `${v.id}:${v.nodes.length}`),
    ).toEqual([]);
  });
});

test.describe("Case studies", () => {
  for (const item of CASES) {
    test(`${item.slug}: locked title, label, and body sections`, async ({ page }) => {
      const response = await page.goto(`/work/${item.slug}`, { waitUntil: "load" });
      expect(response?.status()).toBe(200);
      await page.waitForTimeout(800);
      await expect(page.getByRole("heading", { level: 1 })).toHaveText(item.title);
      await expect(page.getByRole("heading", { level: 2, name: "The challenge" })).toBeVisible();
      await expect(page.getByRole("heading", { level: 2, name: "The system" })).toBeVisible();
      await expect(page.getByRole("heading", { level: 2, name: "The result" })).toBeVisible();
      await expect(page.getByText(item.label, { exact: true }).first()).toBeVisible();
      await expect(page.locator('link[rel="canonical"]')).toHaveAttribute(
        "href",
        `https://rrrtx-systems.com/work/${item.slug}`,
      );
      await expect(page.locator('meta[property="og:image"]')).toHaveAttribute(
        "content",
        `https://rrrtx-systems.com/work/${item.slug}/opengraph-image`,
      );
      // evidence figure + external evidence link
      await expect(page.locator("figure img").first()).toBeVisible();
    });

    test(`${item.slug}: og image route returns a png`, async ({ request }) => {
      const response = await request.get(`/work/${item.slug}/opengraph-image`);
      expect(response.status()).toBe(200);
      expect(response.headers()["content-type"]).toContain("image/png");
      const body = await response.body();
      expect(body.byteLength).toBeGreaterThan(5000);
    });
  }

  test("every case page has no axe violations", async ({ page }, testInfo) => {
    for (const item of CASES) {
      await page.goto(`/work/${item.slug}`, { waitUntil: "load" });
      await page.waitForTimeout(1000);
      const results = await new AxeBuilder({ page })
        .withTags(["wcag2a", "wcag2aa"])
        .analyze();
      testInfo.attach(`axe-${item.slug}.json`, {
        body: JSON.stringify(results.violations, null, 2),
        contentType: "application/json",
      });
      expect(
        results.violations.map((v) => `${v.id}:${v.nodes.length}`),
        item.slug,
      ).toEqual([]);
    }
  });

  test("unknown case slugs 404", async ({ page }) => {
    const response = await page.goto("/work/not-a-case", { waitUntil: "load" });
    expect(response?.status()).toBe(404);
  });
});
