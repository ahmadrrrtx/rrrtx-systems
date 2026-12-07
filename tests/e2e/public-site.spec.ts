import { test, expect } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";

/** The 16-URL public IA (plan §b) — legacy routes 301 via next.config.ts. */
const publicRoutes = [
  "/", "/about", "/systems", "/work", "/pricing", "/insights",
  "/insights/website-development-cost-pakistan",
  "/work/janjua-sports-ecommerce",
  "/audit", "/roi", "/contact", "/open-source",
  "/privacy", "/terms", "/cookies", "/refunds",
];

test("public routes retain unique canonicals, headings, and social metadata", async ({ page }) => {
  for (const route of publicRoutes) {
    const response = await page.goto(route, { waitUntil: "domcontentloaded" });
    expect(response?.status(), route).toBe(200);
    await expect(page.locator("h1").first(), route).toBeVisible();
    await expect(page.locator('link[rel="canonical"]'), route).toHaveAttribute(
      "href",
      `https://rrrtx-systems.com${route === "/" ? "" : route}`
    );
    await expect(page.locator('meta[property="og:image"]'), route).toHaveAttribute(
      "content",
      /^https:\/\/rrrtx-systems\.com\/(assets|brand\/|work\/.+\/opengraph-image$)/
    );
  }
});

test("static work slugs 404 for unknown cases (no soft-404)", async ({ page }) => {
  const missing = await page.goto("/work/definitely-not-a-case");
  expect(missing?.status()).toBe(404);
});

test("legacy dashboard cookie cannot authenticate", async ({ context, page }) => {
  await context.addCookies([{ name: "rrrtx_session", value: "authenticated", domain: "127.0.0.1", path: "/" }]);
  await page.goto("/dashboard");
  await expect(page).toHaveURL(/\/dashboard\/login/);
});

test("key public experiences have no serious accessibility violations", async ({ page }) => {
  for (const route of ["/", "/systems", "/contact", "/audit"]) {
    await page.goto(route, { waitUntil: "load" });
    await page.waitForTimeout(800); // let page-enter/word-swap animations settle before axe
    const results = await new AxeBuilder({ page }).analyze();
    const serious = results.violations.filter((violation) => ["serious", "critical"].includes(violation.impact || ""));
    expect(serious, `${route}: ${serious.map((item) => item.id).join(", ")}`).toEqual([]);
  }
});

test("authenticated dashboard surfaces have no serious accessibility violations", async ({ context, page, request }) => {
  const login = await request.post("/api/auth/login", {
    headers: { Origin: "https://rrrtx-systems.com" },
    data: { email: "admin@example.com", password: "e2e-password-12345" },
  });
  expect(login.status()).toBe(200);
  const match = login.headers()["set-cookie"]?.match(/rrrtx_session=([^;]+)/);
  expect(match?.[1]).toBeTruthy();
  await context.addCookies([{ name: "rrrtx_session", value: match![1], domain: "127.0.0.1", path: "/" }]);

  for (const route of ["/dashboard", "/dashboard/leads", "/dashboard/posts", "/dashboard/projects", "/dashboard/settings"]) {
    await page.goto(route, { waitUntil: "load" });
    await page.waitForTimeout(800);
    const results = await new AxeBuilder({ page }).analyze();
    const serious = results.violations.filter((violation) => ["serious", "critical"].includes(violation.impact || ""));
    expect(serious, `${route}: ${serious.map((item) => item.id).join(", ")}`).toEqual([]);
  }

  const editorRoutes = [
    ["/dashboard/posts", "Create Post"],
    ["/dashboard/projects", "Add Project"],
  ] as const;
  for (const [route, buttonName] of editorRoutes) {
    await page.goto(route, { waitUntil: "load" });
    await page.getByRole("button", { name: buttonName }).click();
    const results = await new AxeBuilder({ page }).analyze();
    const serious = results.violations.filter((violation) => ["serious", "critical"].includes(violation.impact || ""));
    expect(serious, `${route} editor: ${serious.map((item) => item.id).join(", ")}`).toEqual([]);
  }
});
