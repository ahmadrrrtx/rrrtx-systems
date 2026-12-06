import { test, expect } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";

/**
 * P1 foundation gate: axe on the brand primitives preview (/preview).
 * Full-site a11y coverage (every new route + reduced motion) lands in P6
 * via tests/e2e/a11y.spec.ts; this spec guards the primitives layer.
 */

const AXE_TAGS = ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"];

test("primitives preview has zero axe violations", async ({ page }) => {
  const response = await page.goto("/preview", { waitUntil: "load" });
  expect(response?.status()).toBe(200);
  await page.waitForTimeout(500); // hydration + font settle

  const results = await new AxeBuilder({ page }).withTags(AXE_TAGS).analyze();
  expect(
    results.violations.map(
      (v) => `${v.id} [${v.impact}]: ${v.nodes.map((n) => n.html).join(" ~~ ")}`,
    ),
  ).toEqual([]);
});

test("primitives preview is noindexed", async ({ page }) => {
  await page.goto("/preview");
  await expect(page.locator('meta[name="robots"]')).toHaveAttribute(
    "content",
    /noindex/,
  );
});

test.describe("reduced motion", () => {
  test("reveal never hides content; axe stays clean", async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto("/preview", { waitUntil: "load" });
    await page.waitForTimeout(500); // hydration settle

    // Reveal must not mark elements pending under reduced motion
    expect(await page.locator(".reveal-pending").count()).toBe(0);

    const results = await new AxeBuilder({ page }).withTags(AXE_TAGS).analyze();
    expect(
      results.violations.map(
        (v) => `${v.id} [${v.impact}]: ${v.nodes.map((n) => n.html).join(" ~~ ")}`,
      ),
    ).toEqual([]);
  });
});
