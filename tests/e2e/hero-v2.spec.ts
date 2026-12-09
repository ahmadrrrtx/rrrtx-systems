import { expect, test } from "@playwright/test";

/**
 * Hero v2 QA gates (docs/CHAPTERS-PLAN.md §M):
 *  (a) split layout present at 768 & 810 — no stack,
 *  (b) mobile stage visible BEFORE the proof strip,
 *  (d) verb-sync pulse fires (`hero:verb` → [data-verb] sweep),
 *  (e) no CLS across the canvas swap.
 * (c)/(f)/(g)/(h) live in the capabilities/P3 suites.
 */

for (const width of [768, 810]) {
  test(`(a) split layout at ${width}px — stage sits right of the headline`, async ({
    page,
  }) => {
    await page.setViewportSize({ width, height: 1024 });
    await page.goto("/", { waitUntil: "load" });
    await page.waitForTimeout(1_300); // entrance settles (≤1.1s) before measuring
    const stage = await page.locator("[data-hero-stage]").boundingBox();
    const h1 = await page.locator("h1").boundingBox();
    expect(stage).not.toBeNull();
    expect(h1).not.toBeNull();
    // Stacked layouts keep the stage in the left column (x ≈ h1.x); the
    // split pushes it fully past the headline box.
    expect(stage!.x).toBeGreaterThanOrEqual(h1!.x + h1!.width);
    // And it must not be parked below the text block.
    expect(stage!.y).toBeLessThan(h1!.y + h1!.height + 480);
    // Owner review: the stage is lifted alongside the headline, not the proof.
    expect(Math.abs((stage!.y + stage!.height / 2) - (h1!.y + h1!.height / 2))).toBeLessThan(50);
  });
}

for (const width of [1024, 1440]) {
  test(`owner adjustment: R aligns beside the headline at ${width}px`, async ({ page, isMobile }) => {
    test.skip(isMobile, "desktop alignment runs in a desktop pointer context");
    await page.setViewportSize({ width, height: width === 1024 ? 768 : 900 });
    await page.goto("/", { waitUntil: "load" });
    await page.waitForTimeout(1_300);
    const stage = await page.locator("[data-hero-stage]").boundingBox();
    const h1 = await page.locator("h1").boundingBox();
    expect(stage).not.toBeNull();
    expect(h1).not.toBeNull();
    expect(Math.abs((stage!.y + stage!.height / 2) - (h1!.y + h1!.height / 2))).toBeLessThan(50);
  });
}

test("(b) mobile order: stage renders before the proof strip", async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/", { waitUntil: "load" });
  await page.waitForTimeout(1_300); // entrance settles before measuring order
  const stage = await page.locator("[data-hero-stage]").boundingBox();
  const proof = await page.getByLabel(/^Proof:/).boundingBox();
  expect(stage).not.toBeNull();
  expect(proof).not.toBeNull();
  expect(stage!.y).toBeLessThan(proof!.y);
});

test("(d) verb-sync: pulse arrival dispatches hero:verb and sweeps the word", async ({
  page,
}) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  // Record real scene events from page init; the first may occur before the
  // test can select the canvas, and slow devices can subsequently degrade.
  // A microtask checks the class after every synchronous event listener has
  // run, before the 400ms sweep clears it. No synthetic event is injected.
  await page.addInitScript(() => {
    const arrivals: Array<{ verb: string; hot: boolean; heroLcpSeen: boolean }> = [];
    let heroLcpSeen = false;
    new PerformanceObserver((list) => {
      for (const entry of list.getEntries()) {
        const el = (entry as PerformanceEntry & { element: Element | null }).element;
        if (el?.closest('section[aria-label="Introduction"]')) heroLcpSeen = true;
      }
    }).observe({ type: "largest-contentful-paint", buffered: true });
    (window as unknown as { __heroArrivals: typeof arrivals }).__heroArrivals = arrivals;
    window.addEventListener("hero:verb", (event) => {
      const verb = (event as CustomEvent<string>).detail;
      queueMicrotask(() => {
        const target = Array.from(document.querySelectorAll("[data-verb]"))
          .find((element) => element.getAttribute("data-verb") === verb);
        arrivals.push({
          verb,
          hot: target?.classList.contains("verb-hot") ?? false,
          heroLcpSeen,
        });
      });
    });
  });
  await page.goto("/", { waitUntil: "load" });

  // Poster-path contexts (touch/coarse, RM) close the scene gates by
  // design — the matrix assertion for those is "no scene", covered by the
  // fallback tests; verb-sync only applies where the scene may boot.
  const capable = await page.evaluate(
    () =>
      window.matchMedia("(min-width: 768px)").matches &&
      window.matchMedia("(pointer: fine)").matches &&
      !window.matchMedia("(prefers-reduced-motion: reduce)").matches,
  );
  test.skip(!capable, "scene gates closed in this context (poster path)");

  await page.waitForSelector("[data-hero-stage] canvas", { timeout: 15_000 });
  await page.waitForFunction(
    () => ((window as unknown as { __heroArrivals: unknown[] }).__heroArrivals ?? []).length > 0,
    undefined,
    { timeout: 10_000 },
  );
  const arrivals = await page.evaluate(
    () => (window as unknown as {
      __heroArrivals: Array<{ verb: string; hot: boolean; heroLcpSeen: boolean }>;
    }).__heroArrivals,
  );
  expect(["answer", "book", "sell"]).toContain(arrivals[0].verb);
  expect(arrivals[0].hot).toBe(true);
  expect(arrivals[0].heroLcpSeen).toBe(true);
});

test("(e) no layout shift across the canvas swap", async ({ page, isMobile }) => {
  test.skip(isMobile, "the coarse-pointer poster path has no canvas swap");
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.addInitScript(() => {
    (window as unknown as { __heroCls: number }).__heroCls = 0;
    new PerformanceObserver((list) => {
      for (const entry of list.getEntries()) {
        const shift = entry as PerformanceEntry & {
          value: number;
          hadRecentInput: boolean;
        };
        if (!shift.hadRecentInput) {
          (window as unknown as { __heroCls: number }).__heroCls += shift.value;
        }
      }
    }).observe({ type: "layout-shift", buffered: true });
  });

  await page.goto("/", { waitUntil: "load" });
  const stage = page.locator("[data-hero-stage]");
  await stage.locator("canvas").waitFor({ timeout: 15_000 });
  await expect(stage.locator(".hero-scene-layer")).toHaveClass(/is-live/, { timeout: 10_000 });
  // Cover the complete 400ms opacity crossfade after the real scene is live.
  await page.waitForTimeout(600);
  const cls = await page.evaluate(() => (window as unknown as { __heroCls: number }).__heroCls);
  expect(cls).toBeLessThan(0.05);
});

for (const fallback of ["reduced motion", "save data"] as const) {
  test(`(fallback) ${fallback} keeps a static poster without particles or WebGL`, async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    if (fallback === "reduced motion") {
      await page.emulateMedia({ reducedMotion: "reduce" });
    } else {
      await page.addInitScript(() => {
        Object.defineProperty(navigator, "connection", {
          value: { saveData: true },
          configurable: true,
        });
      });
    }
    await page.goto("/", { waitUntil: "load" });
    const stage = page.locator("[data-hero-stage]");
    if (fallback === "save data") await expect(stage).toHaveClass(/is-save-data/);
    await expect(stage.locator(".hero-poster")).toBeVisible();
    await expect(stage.locator(".hero-ambient-dots")).toBeHidden();
    const poster = stage.locator("[data-live-system-poster]");
    await expect(poster).toBeVisible();
    expect(await poster.evaluate((image) => (image as HTMLImageElement).naturalWidth)).toBeGreaterThan(0);
    expect(await poster.evaluate((image) => getComputedStyle(image).animationName)).toBe("none");
    await expect(stage.locator(".poster-card")).toHaveCount(0);
    // Past the paint/idle boot window, the poster path still has no canvas.
    await page.waitForTimeout(3500);
    await expect(stage.locator("canvas")).toHaveCount(0);
  });
}

test("(fallback) unavailable WebGL keeps the poster visible", async ({ page, isMobile }) => {
  test.skip(isMobile, "a coarse pointer deliberately does not try WebGL");
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.addInitScript(() => {
    const original = HTMLCanvasElement.prototype.getContext;
    (window as unknown as { __blockedWebGL: number }).__blockedWebGL = 0;
    Object.defineProperty(HTMLCanvasElement.prototype, "getContext", {
      configurable: true,
      value: function (this: HTMLCanvasElement, kind: string, ...args: unknown[]) {
        if (kind === "webgl" || kind === "webgl2" || kind === "experimental-webgl") {
          (window as unknown as { __blockedWebGL: number }).__blockedWebGL += 1;
          return null;
        }
        return Reflect.apply(original, this, [kind, ...args]);
      },
    });
  });
  await page.goto("/", { waitUntil: "load" });
  await page.waitForFunction(
    () => (window as unknown as { __blockedWebGL: number }).__blockedWebGL > 0,
    undefined,
    { timeout: 15_000 },
  );
  const stage = page.locator("[data-hero-stage]");
  await expect(stage.locator("canvas")).toHaveCount(0);
  await expect.poll(() => stage.locator(".hero-poster").evaluate(
    (element) => getComputedStyle(element).opacity,
  )).toBe("1");
});

test("(fallback) WebGL context loss restores the poster", async ({ page, isMobile }) => {
  test.skip(isMobile, "a coarse pointer deliberately does not start WebGL");
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/", { waitUntil: "load" });
  const stage = page.locator("[data-hero-stage]");
  const canvas = stage.locator("canvas");
  await canvas.waitFor({ timeout: 15_000 });
  await canvas.dispatchEvent("webglcontextlost", { cancelable: true });
  await expect(canvas).toHaveCount(0);
  await expect.poll(() => stage.locator(".hero-poster").evaluate(
    (element) => getComputedStyle(element).opacity,
  )).toBe("1");
});
