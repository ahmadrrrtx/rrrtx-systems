import { expect, test, type Page } from "@playwright/test";
import { readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";
import AxeBuilder from "@axe-core/playwright";

const titles = [
  "A COD-first storefront behind 15,000+ orders for a Sialkot sports brand",
  "A restaurant site with zero checkout buttons — and a complete brand system",
  "A $7/month intelligence agent that reads 25+ feeds so developers don't have to",
  "Forms to inbox in 90 seconds — a 3-module automation with the blueprint published",
];
const axeTags = ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"];

async function jump(page: Page, y: number) {
  await page.evaluate((top) => window.scrollTo({ top, behavior: "instant" }), y);
  await page.waitForTimeout(250);
}
async function workGeometry(page: Page) {
  return page.locator("#work").evaluate((section) => {
    const spacer = section.parentElement!;
    return {
      top: spacer.getBoundingClientRect().top + window.scrollY,
      span: spacer.getBoundingClientRect().height - section.getBoundingClientRect().height,
      height: section.getBoundingClientRect().height,
      isSpacer: spacer.classList.contains("pin-spacer"),
    };
  });
}
async function progressError(page: Page) {
  return page.evaluate(() => {
    const bar = document.querySelector<HTMLElement>(".scroll-progress-fill")!;
    const max = document.documentElement.scrollHeight - innerHeight;
    return Math.abs(new DOMMatrix(getComputedStyle(bar).transform).a - (max > 0 ? scrollY / max : 0));
  });
}

function optionalWorkChunk() {
  const dir = join(process.cwd(), ".next/static/chunks");
  const name = readdirSync(dir).find((file) => file.endsWith(".js") && readFileSync(join(dir, file), "utf8").includes("selected-work-gallery"));
  expect(name, "identify the deferred work enhancement").toBeTruthy();
  return name!;
}

test("Desk typing plays once on entry, then leaves the reply visible on re-entry", async ({ page, isMobile }) => {
  test.skip(isMobile, "one-shot timing is checked once on desktop");
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/", { waitUntil: "load" });
  const art = page.locator(".desk-art");
  await expect(art).toHaveClass(/reveal-pending/);
  await page.evaluate(() => {
    const node = document.querySelector(".desk-art")!;
    (window as unknown as { starts: string[]; ended: number[] }).starts = [];
    (window as unknown as { starts: string[]; ended: number[] }).ended = [];
    node.addEventListener("animationstart", (event) => {
      (window as unknown as { starts: string[] }).starts.push((event as AnimationEvent).animationName);
    });
    node.addEventListener("animationend", (event) => {
      const animation = event as AnimationEvent;
      if (animation.animationName === "desk-typing-window") (window as unknown as { ended: number[] }).ended.push(animation.elapsedTime);
    });
  });
  const top = await art.evaluate((el) => el.getBoundingClientRect().top + scrollY);
  await jump(page, top - 200);
  const dots = art.locator(".desk-typing");
  const reply = art.locator(".desk-reply");
  await expect.poll(() => dots.evaluate((el) => getComputedStyle(el).display)).toBe("flex");
  expect(await reply.evaluate((el) => getComputedStyle(el).visibility)).toBe("hidden");
  await expect.poll(() => reply.evaluate((el) => getComputedStyle(el).visibility), { timeout: 6000 }).toBe("visible");
  expect(await page.evaluate(() => (window as unknown as { ended: number[] }).ended)).toEqual([1.2]);
  expect(await dots.evaluate((el) => getComputedStyle(el).visibility)).toBe("hidden");
  const initial = await page.evaluate(() => (window as unknown as { starts: string[] }).starts.filter((x) => x === "desk-typing-window").length);
  expect(initial).toBe(1);
  await jump(page, 0);
  await jump(page, top - 200);
  await page.waitForTimeout(500);
  expect(await page.evaluate(() => (window as unknown as { starts: string[] }).starts.filter((x) => x === "desk-typing-window").length)).toBe(1);
});

test("reducing motion mid-typing finishes it and does not restart it", async ({ page, isMobile }) => {
  test.skip(isMobile, "preference flip is checked once on desktop");
  await page.goto("/", { waitUntil: "load" });
  const art = page.locator(".desk-art");
  await expect(art).toHaveClass(/reveal-pending/);
  const top = await art.evaluate((el) => el.getBoundingClientRect().top + scrollY);
  await jump(page, top - 200);
  await expect.poll(() => art.locator(".desk-typing").evaluate((el) => getComputedStyle(el).display)).toBe("flex");
  await page.emulateMedia({ reducedMotion: "reduce" });
  await expect(art).toHaveClass(/desk-once-done/);
  expect(await art.locator(".desk-reply").evaluate((el) => getComputedStyle(el).visibility)).toBe("visible");
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.waitForTimeout(250);
  expect(await art.locator(".desk-typing").evaluate((el) => getComputedStyle(el).display)).toBe("none");
  expect(await art.locator(".desk-reply").evaluate((el) => getComputedStyle(el).visibility)).toBe("visible");
});

test("no-JS homepage should expose the final content, not the streaming skeleton", async ({ browser, baseURL, isMobile }) => {
  // Assert real visibility, not just presence in a hidden streamed segment.
  const context = await browser.newContext({
    baseURL, javaScriptEnabled: false, isMobile, hasTouch: isMobile,
    viewport: isMobile ? { width: 390, height: 844 } : { width: 1440, height: 900 },
  });
  try {
    const noJs = await context.newPage();
    await noJs.goto("/", { waitUntil: "load" });
    await expect(noJs.locator(".desk-reply")).toBeVisible({ timeout: 2500 });
    await expect(noJs.locator('section[aria-label="Stats"]')).toBeVisible();
    await expect(noJs.locator('section[aria-label="Stats"] [aria-hidden="true"]')).toHaveText(["15K+", "$7/mo", "4"]);
  } finally {
    await context.close();
  }
});

test("reduced motion shows the final reply and real stat figures instantly", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/", { waitUntil: "load" });
  await expect(page.locator(".desk-reply")).toBeVisible();
  const stats = page.locator('section[aria-label="Stats"]');
  await expect(stats.locator('[aria-hidden="true"]')).toHaveText(["15K+", "$7/mo", "4"]);
  await expect(stats).toContainText("15,000+");
  await expect(stats).toContainText("$7 per month");
  await expect(stats).toContainText("(brand-reported)");
  await page.waitForTimeout(600);
  await expect(stats.locator('[aria-hidden="true"]')).toHaveText(["15K+", "$7/mo", "4"]);
});

test("home-only outcome titles, caveats, principles and real article routes", async ({ page }) => {
  await page.goto("/", { waitUntil: "load" });
  await expect(page.locator("#work article h3")).toHaveText(titles);
  await expect(page.locator("#work article").nth(0)).toContainText("(brand-reported)");
  await expect(page.locator("#work article").nth(3)).toContainText("90-second timing is awaiting verification.");
  await expect(page.locator('section[aria-label="Principles and process"] ul h3')).toHaveText([
    "Own everything", "Smallest responsible build", "Evidence over opinion", "Ship, then measure",
  ]);
  await expect(page.locator('#doors .doors-bottom p')).toHaveText("What we don't do: template resells · logo-only projects · ad-spend management · crypto builds.");
  for (const label of ["03 — SELECTED WORK", "04 — PRINCIPLES & PROCESS", "05 — INSIGHTS"]) await expect(page.getByText(label)).toHaveCount(1);
  for (const slug of ["make-google-sheets-http-gmail-automation", "self-hosted-rss-digest-gemma-ollama"]) {
    await expect(page.locator(`section[aria-label="Insights"] a[href="/insights/${slug}"]`)).toHaveCount(1);
    const response = await page.goto(`/insights/${slug}`, { waitUntil: "load" });
    expect(response?.status()).toBe(200);
    await expect(page.locator("article h1")).toBeVisible();
    await expect(page.locator("article header time")).toHaveAttribute("datetime", "2026-12-10T00:00:00.000Z");
    await expect(page.locator("article")).toContainText("Published 10 December 2026");
    expect(await page.locator('link[rel="canonical"]').getAttribute("href")).toContain(`/insights/${slug}`);
    await page.goto("/", { waitUntil: "load" });
  }
  await page.goto("/work", { waitUntil: "load" });
  await expect(page.locator("#work article h3").first()).toHaveText("Janjua Sports — Full-Stack Ecommerce Platform");
  await expect(page.getByText("03 — SELECTED WORK")).toHaveCount(0);
});

test("desktop pin has real spacer continuity, reversible scrub, progress and focused links", async ({ page, isMobile }) => {
  test.skip(isMobile, "desktop pin");
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/", { waitUntil: "load" });
  const work = page.locator("#work");
  await expect(work).toHaveAttribute("data-work-pinned", "true", { timeout: 15_000 });
  const g = await workGeometry(page);
  expect(g.isSpacer).toBe(true);
  expect(g.span).toBeGreaterThan(500);
  const values: number[] = [];
  for (const fraction of [0.15, 0.5, 0.85, 0.5, 0.15]) {
    await jump(page, g.top + fraction * g.span);
    values.push(await work.locator('[role="region"] > div').evaluate((el) => new DOMMatrix(getComputedStyle(el).transform).m41));
    expect(Math.abs((await work.boundingBox())!.y)).toBeLessThan(3);
    await expect.poll(() => progressError(page)).toBeLessThan(0.025);
    const seam = await work.evaluate((section) => {
      const spacer = section.parentElement!;
      return Math.abs(spacer.getBoundingClientRect().bottom - spacer.nextElementSibling!.getBoundingClientRect().top);
    });
    expect(seam).toBeLessThan(2);
  }
  expect(values[1]).toBeLessThan(values[0] - 100);
  expect(values[2]).toBeLessThan(values[1] - 100);
  expect(Math.abs(values[3] - values[1])).toBeLessThan(5);
  expect(Math.abs(values[4] - values[0])).toBeLessThan(5);
  await jump(page, g.top + g.span + 150);
  expect((await work.boundingBox())!.y).toBeLessThan(-100);
  await jump(page, g.top - 150);
  expect((await work.boundingBox())!.y).toBeGreaterThan(100);

  const last = work.locator("article a").last();
  await last.focus();
  await expect.poll(() => last.evaluate((el) => {
    const r = el.getBoundingClientRect();
    const top = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2);
    return r.left >= 0 && r.right <= innerWidth && r.top >= 0 && r.bottom <= innerHeight && (top === el || el.contains(top));
  }), { timeout: 4000 }).toBe(true);
  await last.press("Enter");
  await expect(page).toHaveURL(/\/work\/make-automation-agent$/);
  await expect(page.locator("#work")).toHaveCount(0);
  await expect(page.locator(".pin-spacer")).toHaveCount(0);
});

test("gallery remeasures after image and viewport changes; anchor uses the live position", async ({ page, isMobile }) => {
  test.skip(isMobile, "desktop pin refresh");
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/", { waitUntil: "load" });
  await expect(page.locator("#work")).toHaveAttribute("data-work-pinned", "true", { timeout: 15_000 });
  const old = await workGeometry(page);
  expect(await page.evaluate(() => document.fonts.status)).toBe("loaded");
  await page.evaluate(() => {
    const doors = document.querySelector<HTMLElement>("#doors")!;
    doors.style.paddingBottom = `${parseFloat(getComputedStyle(doors).paddingBottom) + 120}px`;
    document.querySelector("#work img")!.dispatchEvent(new Event("load"));
  });
  await expect.poll(async () => (await workGeometry(page)).top - old.top).toBeGreaterThan(110);
  await page.waitForTimeout(350);
  const shifted = await workGeometry(page);
  await jump(page, shifted.top + shifted.span * 0.5);
  const x = await page.locator('#work [role="region"] > div').evaluate((el) => new DOMMatrix(getComputedStyle(el).transform).m41);
  expect(Math.abs(x + shifted.span * 0.5)).toBeLessThan(12);
  await page.setViewportSize({ width: 1280, height: 850 });
  await page.waitForTimeout(700);
  const resized = await workGeometry(page);
  expect(resized.span).toBeGreaterThan(shifted.span + 100);
  await jump(page, resized.top + resized.span * 0.5);
  expect(Math.abs((await page.locator("#work").boundingBox())!.y)).toBeLessThan(3);
  await expect.poll(() => progressError(page)).toBeLessThan(0.025);

  await page.getByRole("link", { name: "See selected work" }).click();
  await expect(page).toHaveURL(/#work$/);
  await expect.poll(async () => Math.abs((await page.locator("#work").boundingBox())!.y), { timeout: 6000 }).toBeLessThan(4);
  await expect(page.locator("#work")).toBeFocused();
});

test("short desktop and failed enhancement retain a usable native carousel", async ({ page, isMobile }) => {
  test.skip(isMobile, "desktop fallback");
  await page.setViewportSize({ width: 1024, height: 700 });
  await page.goto("/", { waitUntil: "load" });
  const section = page.locator("#work");
  await expect(section).not.toHaveAttribute("data-work-pinned", "true");
  const region = section.getByRole("region", { name: /Case study gallery/ });
  expect(await region.evaluate((el) => getComputedStyle(el).overflowX)).toBe("auto");
  await region.focus();
  await page.keyboard.press("ArrowRight");
  await expect.poll(() => region.evaluate((el) => el.scrollLeft)).toBeGreaterThan(50);

  await page.setViewportSize({ width: 1440, height: 900 });
  await page.route(`**/_next/static/chunks/${optionalWorkChunk()}`, (route) => route.abort());
  await page.reload({ waitUntil: "load" });
  await page.waitForTimeout(1800);
  await expect(section).not.toHaveAttribute("data-work-pinned", "true");
  expect(await region.evaluate((el) => getComputedStyle(el).overflowX)).toBe("auto");
  await region.focus();
  await page.keyboard.press("ArrowRight");
  await expect.poll(() => region.evaluate((el) => el.scrollLeft)).toBeGreaterThan(50);
});

test("mobile gallery scrolls by touch and keyboard without a pin or horizontal document overflow", async ({ page, isMobile }) => {
  test.skip(!isMobile, "actual touch input is supplied by the mobile project");
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/", { waitUntil: "load" });
  const section = page.locator("#work");
  const region = section.getByRole("region", { name: /Case study gallery/ });
  await expect(section).not.toHaveAttribute("data-work-pinned", "true");
  expect(await region.evaluate((el) => getComputedStyle(el).scrollSnapType)).toMatch(/^x/);
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(390);
  await region.scrollIntoViewIfNeeded();
  const box = (await region.boundingBox())!;
  const cdp = await page.context().newCDPSession(page);
  const y = Math.min(700, Math.max(180, box.y + Math.min(200, box.height / 2)));
  await cdp.send("Input.dispatchTouchEvent", { type: "touchStart", touchPoints: [{ x: 315, y }] });
  for (let i = 1; i <= 8; i++) {
    await cdp.send("Input.dispatchTouchEvent", { type: "touchMove", touchPoints: [{ x: 315 - i * 25, y }] });
    await page.waitForTimeout(15);
  }
  await cdp.send("Input.dispatchTouchEvent", { type: "touchEnd", touchPoints: [] });
  await expect.poll(() => region.evaluate((el) => el.scrollLeft), { timeout: 4000 }).toBeGreaterThan(80);
  await region.focus();
  const before = await region.evaluate((el) => el.scrollLeft);
  await page.keyboard.press("ArrowRight");
  await expect.poll(() => region.evaluate((el) => el.scrollLeft), { timeout: 4000 }).toBeGreaterThan(before + 50);
  expect((await new AxeBuilder({ page }).include("#work").withTags(axeTags).analyze()).violations).toEqual([]);
});

test("text zoom releases the pin instead of clipping gallery content", async ({ page, isMobile }) => {
  test.skip(isMobile, "desktop zoom fallback");
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/", { waitUntil: "load" });
  const section = page.locator("#work");
  await expect(section).toHaveAttribute("data-work-pinned", "true", { timeout: 15_000 });
  const last = section.locator("article a").last();
  await last.focus();
  await expect(last).toBeFocused();
  await page.addStyleTag({ content: "html { font-size: 200% !important; }" });
  await expect(section).not.toHaveAttribute("data-work-pinned", "true", { timeout: 5000 });
  const region = section.getByRole("region", { name: /Case study gallery/ });
  expect(await region.evaluate((el) => getComputedStyle(el).overflowX)).toBe("auto");
  await expect(last).toBeFocused();
  await last.focus();
  await expect.poll(() => last.evaluate((el) => {
    const r = el.getBoundingClientRect();
    return r.width > 0 && r.left >= 0 && r.right <= innerWidth && r.top >= 0 && r.bottom <= innerHeight;
  })).toBe(true);
});

test("switching to reduced motion completes an in-progress stat", async ({ page, isMobile }) => {
  test.skip(isMobile, "preference flip is checked once");
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/", { waitUntil: "load" });
  const stats = page.locator('section[aria-label="Stats"]');
  await page.waitForTimeout(1200); // hydrate the one-shot observer before entering
  const top = await stats.evaluate((el) => el.getBoundingClientRect().top + scrollY);
  await page.evaluate((y) => window.scrollTo({ top: y - 200, behavior: "instant" }), top);
  const first = stats.locator('[aria-hidden="true"]').first();
  await expect.poll(() => first.textContent(), { intervals: [25, 50, 100], timeout: 5000 }).not.toBe("15K+");
  await page.emulateMedia({ reducedMotion: "reduce" });
  await expect(first).toHaveText("15K+");
  await expect(stats).toContainText("(brand-reported)");
});


test("published Insights articles carry real dates, covers and indexable metadata", async ({ page }) => {
  const slugs = ["make-google-sheets-http-gmail-automation", "self-hosted-rss-digest-gemma-ollama"];
  for (const slug of slugs) {
    await page.goto(`/insights/${slug}`, { waitUntil: "load" });
    const article = await page.locator(`script#schema-article-${slug}`).evaluate((el) => {
      const graph = JSON.parse(el.textContent || "{}")["@graph"] as Record<string, unknown>[];
      return graph.find((entry) => entry["@type"] === "BlogPosting") as
        | { datePublished?: string; dateModified?: string; image?: string[] }
        | undefined;
    });
    expect(article?.datePublished).toBe("2026-12-10T00:00:00.000Z");
    expect(article?.dateModified).toBeTruthy();
    expect(String(article?.image?.[0])).toMatch(new RegExp(`/assets/insights/[a-z0-9-]+\\.webp$`));
    await expect(page.locator("article header").getByText("Editorial preview", { exact: true })).toHaveCount(0);
    await expect(page.locator("article header time")).toHaveAttribute("datetime", "2026-12-10T00:00:00.000Z");
    const cover = page.locator(`article img[alt]`).first();
    // next/image serves local covers through the optimizer, so match either form.
    await expect(cover).toHaveAttribute("src", /(%2Fassets%2Finsights%2F|\/assets\/insights\/)[a-z0-9-]+\.webp/);
    const robots = await page.locator('meta[name="robots"]').evaluateAll((nodes) => nodes.map((node) => node.getAttribute("content") || ""));
    expect(robots.some((value) => /noindex/i.test(value))).toBe(false);
  }

  const sitemap = await page.request.get("/sitemap.xml");
  expect(sitemap.status()).toBe(200);
  const xml = await sitemap.text();
  for (const slug of slugs) expect(xml).toContain(slug);
  expect(xml).toContain("website-development-cost-pakistan");

  await page.goto("/insights", { waitUntil: "load" });
  for (const slug of slugs) {
    const card = page.locator("article").filter({ has: page.locator(`a[href="/insights/${slug}"]`) });
    await expect(card).toContainText("10 Dec 2026");
    await expect(card.locator("img")).toHaveCount(1);
  }
  const collection = await page.locator("#schema-insights-collection").evaluate((el) => JSON.parse(el.textContent || "{}"));
  for (const slug of slugs) expect(JSON.stringify(collection)).toContain(slug);

  await page.goto(`/insights/${slugs[0]}`, { waitUntil: "load" });
  for (const slug of slugs.filter((value) => value !== slugs[0])) {
    await expect(page.locator(`main a[href="/insights/${slug}"]`)).toContainText("10 Dec 2026");
  }
});

test("missing Insights articles return a real 404 and noindex", async ({ page }) => {
  const response = await page.goto("/insights/missing-p3-preview-probe", { waitUntil: "load" });
  expect(response?.status()).toBe(404);
  expect(response?.headers()["x-robots-tag"]).toContain("noindex");
  await expect(page.locator("main h1").first()).toBeVisible();
  const robots = await page.locator('meta[name="robots"]').evaluateAll((nodes) => nodes.map((node) => node.getAttribute("content") || ""));
  expect(robots.some((value) => /noindex/i.test(value))).toBe(true);
});
