import { expect, test, type Page } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";

async function expectVisibleLabelNamesMatch(page: Page) {
  // This experimental axe rule is not part of the WCAG tag-filtered runs or
  // Lighthouse's accessibility score. Run it explicitly; do not exclude any
  // of the controls that it previously reported.
  const results = await new AxeBuilder({ page })
    .withRules(["label-content-name-mismatch"])
    .analyze();
  expect(results.violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.html).join(" | ")}`)).toEqual([]);
  // Confirm the previously failing controls were actually evaluated, rather
  // than accidentally hidden, excluded, or skipped by the rule.
  const passedNodes = results.passes.find((rule) => rule.id === "label-content-name-mismatch")?.nodes ?? [];
  expect(passedNodes.filter((node) => node.html.includes("door-card-link"))).toHaveLength(2);
  // axe truncates long attribute values in node.html on real pages. The
  // mounted widget's stable aria-controls identifies the evaluated toggle
  // even when its full accessible name is shortened in the report.
  expect(passedNodes.some((node) => /Ask RRRTX|aria-controls="rrrtx-guide-panel"/.test(node.html))).toBe(true);
}

for (const motion of ["reduce", "no-preference"] as const) {
  test(`visible labels and accessible names agree before and after assistant activation (${motion})`, async ({ page }) => {
    await page.emulateMedia({ reducedMotion: motion });
    await page.goto("/", { waitUntil: "load" });
    const desk = page.getByRole("link", { name: "RRRTX Desk Explore Desk" });
    const custom = page.getByRole("link", { name: "Custom Systems Scope a build" });
    await expect(desk).toBeVisible();
    await expect(custom).toBeVisible();
    await expect(desk).toHaveAccessibleDescription(/The AI front desk.*WhatsApp-native.*4 languages.*daily revenue digest/);
    await expect(custom).toHaveAccessibleDescription(/Commerce platforms.*Next\.js \+ Turso.*real integrations.*source owned/);
    const launcher = page.getByRole("button", { name: "Ask RRRTX — Open RRRTX assistant" });
    await expect(launcher).toBeVisible();
    await expectVisibleLabelNamesMatch(page);

    await launcher.click();
    const close = page.locator('button[aria-controls="rrrtx-guide-panel"]');
    await expect(close).toHaveAccessibleName("Close RRRTX assistant");
    await expect(close).toHaveText("Close");
    await expectVisibleLabelNamesMatch(page);
    await close.click();
    await expect(close).toHaveAccessibleName("Ask RRRTX — Open RRRTX assistant");
    await expect(close).toHaveText("Ask RRRTX");
    await expectVisibleLabelNamesMatch(page);
  });
}
