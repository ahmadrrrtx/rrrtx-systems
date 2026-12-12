import { test, expect } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";

/**
 * P2 motion gate (plan §e): new homepage structure + motion behavior +
 * accessibility + the LCP/CLS budget. The capabilities pin starts at tablet widths;
 * reduced motion must disable every non-essential animation.
 */

const AXE_TAGS = ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"];

const SECTION_LABELS = [
  "Introduction",
  "What we build",
  "Two doors",
  "Selected work",
  "Principles and process",
  "Stats",
  "Founder",
  "Insights",
  "Start a project",
];

test("home renders the locked hero and nine sections", async ({ page }) => {
  const response = await page.goto("/", { waitUntil: "load" });
  expect(response?.status()).toBe(200);
  await page.waitForTimeout(600);

  const h1 = page.locator("h1");
  await expect(h1).toContainText("Systems that answer");
  await expect(h1).toContainText("book, and sell");

  for (const label of SECTION_LABELS) {
    await expect(
      page.locator(`section[aria-label="${label}"]`),
      `section ${label}`,
    ).toHaveCount(1);
  }

  await expect(
    page.getByLabel(/^Proof:/),
  ).toBeVisible();
  await expect(page.getByText(/^\d{2} \/ 04$/).first()).toBeVisible();
});

test("home has zero axe violations", async ({ page }) => {
  await page.goto("/", { waitUntil: "load" });
  await page.waitForTimeout(800); // hydration + motion chunk settle

  const results = await new AxeBuilder({ page }).withTags(AXE_TAGS).analyze();
  expect(
    results.violations.map(
      (v) => `${v.id} [${v.impact}]: ${v.nodes.map((n) => n.html).join(" ~~ ")}`,
    ),
  ).toEqual([]);
});

test("desktop motion: CSS entrance lines land and the capabilities panel rotates", async ({
  page,
  isMobile,
}) => {
  test.skip(isMobile, "pin + entrance assertions are desktop-only");

  await page.goto("/", { waitUntil: "load" });

  await expect(page.locator("html")).toHaveClass(/motion-ready/);

  // Entrance (CSS-only, HERO-PLAN §4): three controlled line-blocks with
  // verb hooks — all visible once the 600ms/90ms-stagger reveal settles.
  await expect(page.locator(".hero-line")).toHaveCount(3);
  await expect(page.locator("[data-verb]")).toHaveCount(3);
  await page.waitForTimeout(1200);
  for (const line of await page.locator(".hero-line").all()) {
    await expect(line).toBeVisible();
  }
  await expect(page.locator("h1")).toContainText(
    "Systems that answer, book, and sell.",
  );

  // "What we build" is a tabbed panel now — it does not pin the page at all.
  // The homepage still carries one pin (the work chapter), and this section
  // must not add a second.
  await expect(page.locator('section[aria-label="What we build"] .pin-spacer')).toHaveCount(0);
  await expect(page.locator('section[aria-label="What we build"]')).not.toHaveAttribute(
    "data-capabilities-pinned",
    "true",
  );

  // Its counter starts at 01 / 04 and advances on its own clock — but only
  // while the chapter is on screen (that is the point of the sticky card).
  const build = page.locator('section[aria-label="What we build"]');
  const counter = build.locator(".bt-counter");
  // Hydration is what starts the clock; wait for it rather than assuming.
  await expect(build.locator(".build-panel")).toHaveAttribute("data-build-ready", "true", {
    timeout: 20_000,
  });
  await page.evaluate(() => {
    const el = document.querySelector('section[aria-label="What we build"]')!;
    window.scrollTo({ top: el.getBoundingClientRect().top + window.scrollY - 20, behavior: "instant" });
  });
  // The clock may already have advanced while earlier assertions ran, so the
  // contract is "it moves by itself", not "it is still on the first card".
  expect(await counter.innerText()).toMatch(/^0\d \/ 04$/);
  const seen = new Set<string>();
  await expect
    .poll(
      async () => {
        seen.add(await counter.innerText());
        return seen.size;
      },
      { timeout: 20_000 },
    )
    .toBeGreaterThan(1);
  await expect(build.locator(".bt-pause")).toHaveCount(1);
});

test("reduced motion: no pins, no hidden reveals, all capability cards visible", async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/", { waitUntil: "load" });
  await page.waitForTimeout(800);

  expect(await page.locator(".reveal-pending").count()).toBe(0);
  expect(await page.locator(".pin-spacer").count()).toBe(0);
  await expect(page.locator("html")).toHaveClass(/motion-fallback/);
  await expect(page.locator("h1")).toBeVisible();
  // Hero entrance neutralized under RM: line-blocks exist and show instantly.
  expect(await page.locator(".hero-line").count()).toBe(3);
  await expect(page.locator(".hero-line").first()).toBeVisible();

  // "What we build" is a tabbed panel: under reduced motion it must present one
  // complete, readable panel and never start its own rotation.
  const build = page.locator('section[aria-label="What we build"]');
  const panel = build.locator('.bt-pane[data-active="true"]');
  await expect(panel).toHaveCount(1);
  await expect(panel.locator(".bt-title")).toBeVisible();
  await expect(panel.locator(".bt-link")).toBeVisible();
  await expect(panel.locator(".bt-chips li")).toHaveCount(3);
  await expect(build.locator(".build-panel")).toHaveAttribute("data-build-ready", "false");

  const results = await new AxeBuilder({ page }).withTags(AXE_TAGS).analyze();
  expect(
    results.violations.map((v) => `${v.id} [${v.impact}]`),
  ).toEqual([]);
});

test("budget: LCP < 1s and CLS < 0.05 on the homepage", async ({ page }) => {
  await page.goto("/", { waitUntil: "load" });

  const metrics = await page.evaluate(
    () =>
      new Promise<{ lcp: number; cls: number }>((resolve) => {
        let lcp = 0;
        let cls = 0;
        try {
          new PerformanceObserver((list) => {
            const entries = list.getEntries();
            if (entries.length > 0) {
              // Keep the browser's actual final LCP candidate, including
              // headline updates; filtering elements would mask real LCP.
              lcp = entries[entries.length - 1].startTime;
            }
          }).observe({ type: "largest-contentful-paint", buffered: true });
          new PerformanceObserver((list) => {
            for (const entry of list.getEntries()) {
              const shift = entry as PerformanceEntry & {
                hadRecentInput?: boolean;
                value?: number;
              };
              if (!shift.hadRecentInput) cls += shift.value ?? 0;
            }
          }).observe({ type: "layout-shift", buffered: true });
        } catch {
          // observers unavailable — resolved values stay 0 and the >0 assert fails
        }
        setTimeout(() => resolve({ lcp, cls }), 3500);
      }),
  );

  expect(metrics.lcp).toBeGreaterThan(0);
  expect(metrics.lcp).toBeLessThan(1000);
  expect(metrics.cls).toBeLessThan(0.05);
});
