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

test.describe("Systems", () => {
  test("renders the locked heading, three cards, process, FAQ, and don't-do", async ({ page }) => {
    const response = await page.goto("/systems", { waitUntil: "load" });
    expect(response?.status()).toBe(200);
    await page.waitForTimeout(800);
    await expect(page.getByRole("heading", { level: 1 })).toHaveText(
      "Three systems. One standard.",
    );
    await expect(page.getByRole("heading", { level: 2, name: "Front Desk" })).toBeVisible();
    await expect(page.getByRole("heading", { level: 2, name: "Commerce & Web Systems" })).toBeVisible();
    await expect(page.getByRole("heading", { level: 2, name: "AI Agents & Automation" })).toBeVisible();
    await expect(page.locator("#process")).toBeVisible();
    await expect(page.locator("#faq")).toBeVisible();
    await expect(
      page.getByText("Template resells · logo-only projects · ad-spend management · crypto builds."),
    ).toBeVisible();
    await expect(page.locator('link[rel="canonical"]')).toHaveAttribute(
      "href",
      "https://rrrtx-systems.com/systems",
    );
  });

  test("process strip folds the four stages", async ({ page }) => {
    await page.goto("/systems", { waitUntil: "load" });
    await page.waitForTimeout(600);
    for (const stage of ["Discover", "Build", "Deploy", "Optimize"]) {
      await expect(page.locator("#process").getByRole("heading", { name: stage })).toBeVisible();
    }
  });

  test("has no axe violations", async ({ page }, testInfo) => {
    await page.goto("/systems", { waitUntil: "load" });
    await page.waitForTimeout(1000);
    await expectAxeClean(page, "systems");
    testInfo.attach("axe-systems.json", {
      body: JSON.stringify([], null, 2),
      contentType: "application/json",
    });
  });
});

test.describe("Pricing", () => {
  test("shows only the locked ranges", async ({ page }) => {
    const response = await page.goto("/pricing", { waitUntil: "load" });
    expect(response?.status()).toBe(200);
    await page.waitForTimeout(800);
    await expect(page.getByRole("heading", { level: 1 })).toContainText("Transparent Pricing");
    const body = (await page.locator("main").innerText()).replace(/\s+/g, " ");
    expect(body).toContain("$250");
    expect(body).toContain("$2,500 – $8,000");
    expect(body).toContain("$300+ / month");
    expect(body).toContain("desk.rrrtx-systems.com");
    expect(body).not.toContain("$500 – $10,000");
    expect(body).not.toContain("$50,000");
    expect(body).not.toContain("50k");
  });

  test("has no axe violations", async ({ page }) => {
    await page.goto("/pricing", { waitUntil: "load" });
    await page.waitForTimeout(1000);
    await expectAxeClean(page, "pricing");
  });
});

test.describe("About", () => {
  test("renders intro, values, and the dark engineering section", async ({ page }) => {
    const response = await page.goto("/about", { waitUntil: "load" });
    expect(response?.status()).toBe(200);
    await page.waitForTimeout(800);
    await expect(page.getByRole("heading", { level: 1 })).toContainText("We Build Systems.");
    await expect(page.locator("#engineering")).toBeVisible();
    await expect(page.getByRole("heading", { name: "Engineering-First" })).toBeVisible();
    await expect(page.getByRole("heading", { name: "You Own Everything" })).toBeVisible();
    await expect(page.getByText("Turso", { exact: true }).first()).toBeVisible();
    // exactly twelve tools — no legacy long-tail (scoped: substring "rust"
    // also matches "frustrate" elsewhere on the page)
    await expect(page.locator("#engineering li")).toHaveCount(12);
    await expect(page.locator("#engineering").getByText(/rust/i)).toHaveCount(0);
  });

  test("has no axe violations", async ({ page }) => {
    await page.goto("/about", { waitUntil: "load" });
    await page.waitForTimeout(1000);
    await expectAxeClean(page, "about");
  });
});

test.describe("Custom 404", () => {
  test("unknown routes render the branded not-found page", async ({ page }) => {
    const response = await page.goto("/definitely-not-a-route", { waitUntil: "load" });
    expect(response?.status()).toBe(404);
    await expect(page.getByRole("heading", { level: 1 })).toHaveText(
      "This route has not shipped.",
    );
    await expect(page.getByRole("link", { name: /Return home/ })).toBeVisible();
    await expect(page.getByRole("link", { name: "See the work" })).toBeVisible();
    // The halftone band is decorative: a server-rendered SVG, then a canvas.
    await expect(page.locator(".halftone-band")).toHaveCount(1);
    await expect(page.locator(".halftone-canvas")).toHaveAttribute("data-painted", "true");
    await expectAxeClean(page, "not-found");
  });
});
