import { test, expect } from "@playwright/test";

// The shared loading boundary previously left completed server HTML hidden in
// a React streaming segment when JavaScript was disabled. Exercise the public
// routes affected by that boundary, not merely their DOM presence.
test.describe("public rendering without JavaScript", () => {
  test.use({ javaScriptEnabled: false });

  test("public routes serve visible page headings", async ({ page }) => {
    const routes = [
      "/", "/about", "/systems", "/work", "/pricing", "/insights",
      "/insights/website-development-cost-pakistan",
      "/work/janjua-sports-ecommerce", "/audit", "/roi", "/contact",
      "/open-source", "/privacy", "/terms", "/cookies", "/refunds",
    ];
    for (const route of routes) {
      const response = await page.goto(route, { waitUntil: "load" });
      expect(response?.status(), route).toBe(200);
      await expect(page.locator("main h1").first(), route).toBeVisible();
    }
  });

  test("published Insights articles render their real content, date and cover without JavaScript", async ({ page }) => {
    for (const slug of ["make-google-sheets-http-gmail-automation", "self-hosted-rss-digest-gemma-ollama"]) {
      const response = await page.goto(`/insights/${slug}`, { waitUntil: "load" });
      expect(response?.status(), slug).toBe(200);
      await expect(page.locator("article header h1"), slug).toBeVisible();
      await expect(page.locator("article header time"), slug).toHaveAttribute("datetime", "2026-12-10T00:00:00.000Z");
      await expect(page.locator('article img[alt]').first(), slug).toBeVisible();
      await expect(page.locator('head meta[name="robots"]'), slug).not.toHaveAttribute("content", /noindex/i);
      const schema = await page.locator(`#schema-article-${slug}`).evaluate((node) => JSON.parse(node.textContent || "{}"));
      const article = schema["@graph"].find((entry: Record<string, unknown>) => entry["@type"] === "BlogPosting");
      expect(article?.datePublished, slug).toBe("2026-12-10T00:00:00.000Z");
    }
  });

  test("unknown public routes deliver real HTTP 404s", async ({ page }) => {
    for (const route of [
      "/missing-shared-nojs-check", "/work/missing-shared-nojs-check",
      "/insights/missing-shared-nojs-check", "/insights/constructor", "/insights/__proto__",
    ]) {
      const response = await page.goto(route, { waitUntil: "load" });
      expect(response?.status(), route).toBe(404);
      await expect(page.locator("main h1").first(), route).toBeVisible();
      await expect(page.getByRole("link", { name: "Return home" }), route).toBeVisible();
      if (route.startsWith("/insights/")) {
        expect(response?.headers()["x-robots-tag"], route).toContain("noindex");
        const head = await page.request.head(route);
        expect(head.status(), route).toBe(404);
        expect(head.headers()["x-robots-tag"], route).toContain("noindex");
      }
    }
  });
});
