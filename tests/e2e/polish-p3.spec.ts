import { expect, test, type Page } from "@playwright/test";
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
/** Instant jump to a section by id — the page scrolls smoothly, so this is the
 *  only reliable way to land on a section without racing the scroll animation. */
async function jumpToSection(page: Page, id: string) {
  await page.evaluate((sectionId) => {
    const el = document.getElementById(sectionId);
    if (el) window.scrollTo({ top: el.getBoundingClientRect().top + window.scrollY - 120, behavior: "instant" });
  }, id);
  await page.waitForTimeout(400);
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

test("Desk typing plays once on entry, then leaves the reply visible on re-entry", async ({ page, isMobile }) => {
  test.skip(isMobile, "one-shot timing is checked once on desktop");
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/", { waitUntil: "load" });
  const art = page.locator(".desk-art");
  await expect(art).toHaveClass(/reveal-pending/, { timeout: 20_000 });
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
  await expect(art).toHaveClass(/reveal-pending/, { timeout: 20_000 });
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
  await expect(page.locator(".work-card .work-title").first()).toHaveText(
    "Janjua Sports — Full-Stack Ecommerce Platform",
  );
  await expect(page.getByText("03 — SELECTED WORK")).toHaveCount(0);
});

test("desktop shelf projects cards on an arc, with keyboard and drag control", async ({ page, isMobile }) => {
  test.skip(isMobile, "desktop shelf");
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/", { waitUntil: "load" });
  const shelf = page.locator("#work .work-shelf");
  const track = page.locator("#work .work-shelf-track");
  // Real cards only: the arc clones are a client-only enhancement.
  const cards = page.locator('#work .work-shelf-track > li:not([data-clone="true"])');
  // Document-level scroll: no locator actionability to wait on, which is what
  // a smoothly-scrolling page makes unreliable.
  await jumpToSection(page, "work");
  await expect(cards).toHaveCount(4);

  // Arriving starts a single self-advance pass; taking over with the arrows
  // stops it for good, which makes the rest of this test deterministic.
  const shelfPanel = page.locator("#work .work-shelf");
  await expect
    .poll(() => shelfPanel.getAttribute("data-auto"), { timeout: 20_000 })
    .toBe("true");
  // The stop control exists while the reel runs, and hovering reveals it.
  await expect(page.locator("#work .work-shelf-pause")).toHaveCount(1);
  await shelf.hover();
  await expect(page.locator("#work .work-shelf-pause")).toHaveCSS("opacity", "1");
  await page.locator("#work .work-shelf-pause").click();
  await expect.poll(() => shelfPanel.getAttribute("data-auto")).toBe("false");

  // Exactly one card is active, and it is the only one carrying a transform.
  await expect(page.locator('#work .work-shelf-track > li[data-active="true"]')).toHaveCount(1, {
    timeout: 20_000,
  });
  // The six arc clones are inert too; only the real cards are counted here.
  await expect(page.locator('#work .work-shelf-track > li[inert]:not([data-clone="true"])')).toHaveCount(3);

  // Depth: neighbours sit behind the presented card along Z, and their
  // rotation is mirrored on each side of the arc.
  const depth = await cards.evaluateAll((els) =>
    els.map((el) => {
      const m = new DOMMatrixReadOnly(getComputedStyle(el).transform);
      return {
        z: Math.round(m.m43),
        // m13 carries the Y-rotation of the projection.
        turn: Math.round((Math.atan2(-m.m13, m.m11) * 180) / Math.PI),
        active: el.dataset.active === "true",
      };
    }),
  );
  expect(depth).toHaveLength(4);
  const activeCard = depth.find((d) => d.active)!;
  expect(Math.abs(activeCard.z)).toBeLessThan(2);
  expect(Math.abs(activeCard.turn)).toBeLessThan(2);
  const pushed = depth.filter((d) => !d.active);
  expect(pushed.every((d) => d.z < -90)).toBe(true);
  const turns = pushed.map((d) => Math.sign(d.turn));
  expect(turns.some((t) => t < 0)).toBe(true);

  // The two arrows flank the deck and are never disabled: the reel loops.
  const arrows = page.locator("#work .work-shelf-arrow");
  await expect(arrows).toHaveCount(2);
  const [prevBox, nextBox, cardBox] = await Promise.all([
    page.locator("#work .work-shelf-arrow--prev").boundingBox(),
    page.locator("#work .work-shelf-arrow--next").boundingBox(),
    page.locator('#work .work-shelf-track > li[data-active="true"]').boundingBox(),
  ]);
  expect(prevBox!.x + prevBox!.width).toBeLessThan(cardBox!.x);
  expect(nextBox!.x).toBeGreaterThan(cardBox!.x + cardBox!.width);
  await expect(page.locator("#work .work-shelf-arrow:disabled")).toHaveCount(0);

  // Keyboard walks the shelf and the counter follows.
  const frame = page.locator("#work .work-shelf-frame");
  await frame.focus();
  await page.keyboard.press("ArrowRight");
  await expect(page.locator("#work .work-shelf-counter")).toHaveText("02 / 04");
  await page.keyboard.press("End");
  await expect(page.locator("#work .work-shelf-counter")).toHaveText("04 / 04");
  await expect(
    page.locator('#work .work-shelf-track > li[inert]:not([data-clone="true"])'),
  ).toHaveCount(3);
  // The reel has no ends: one more step wraps to the first card.
  await page.keyboard.press("ArrowRight");
  await expect(page.locator("#work .work-shelf-counter")).toHaveText("01 / 04");

  // Only the active card exposes a reachable link: no duplicate tab stops.
  const reachable = await page.locator("#work .work-shelf-track a").evaluateAll((as) =>
    as.filter((a) => (a as HTMLElement).offsetParent !== null && !a.closest("[inert]")).length,
  );
  expect(reachable).toBe(1);

  // A drag moves the shelf rather than the page.
  await page.keyboard.press("Home");
  await expect(page.locator("#work .work-shelf-counter")).toHaveText("01 / 04");
  const box = (await frame.boundingBox())!;
  await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
  await page.mouse.down();
  await page.mouse.move(box.x + box.width / 2 - 170, box.y + box.height / 2, { steps: 10 });
  await page.mouse.up();
  await expect(page.locator("#work .work-shelf-counter")).not.toHaveText("01 / 04");
});

test("shelf flattens under reduced motion: every card readable and reachable", async ({ page, isMobile }) => {
  test.skip(isMobile, "reduced motion shelf");
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/", { waitUntil: "load" });
  await jumpToSection(page, "work");
  // Poll the effect, not the first paint: the flag is set by an effect after
  // hydration, which a slow machine can delay by seconds.
  await expect
    .poll(() => page.locator("#work .work-shelf").getAttribute("data-flat"), { timeout: 30_000 })
    .toBe("true");

  const cards = page.locator("#work .work-shelf-track > li");
  await expect(cards).toHaveCount(4);
  // Nothing is unreachable and nothing is transformed.
  await expect
    .poll(() => page.locator("#work .work-shelf-track > li[inert]").count(), { timeout: 30_000 })
    .toBe(0);
  const transforms = await cards.evaluateAll((els) => els.map((el) => el.style.transform || ""));
  expect(transforms.every((t) => t === "" || t === "none")).toBe(true);
  const reachable = await page.locator("#work .work-shelf-track a").evaluateAll((as) =>
    as.filter((a) => (a as HTMLElement).offsetParent !== null).length,
  );
  expect(reachable).toBe(4);
  // With no reel running there is nothing to stop and nothing to step.
  await expect(page.locator("#work .work-shelf-arrow")).toHaveCount(0);
  await expect(page.locator("#work .work-shelf-pause")).toHaveCount(0);
});

test("shelf advances itself on arrival, then hands control to the reader", async ({ page, isMobile }) => {
  test.skip(isMobile, "one desktop pass");
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/", { waitUntil: "load" });
  const shelf = page.locator("#work .work-shelf");
  const counter = page.locator("#work .work-shelf-counter");

  await jumpToSection(page, "work");
  // It starts on its own, and says so.
  await expect.poll(() => shelf.getAttribute("data-auto"), { timeout: 20_000 }).toBe("true");
  await expect(counter).toHaveText("01 / 04");
  // A visible stop control exists while it moves (WCAG 2.2.2).
  await expect(page.locator("#work .work-shelf-pause")).toHaveCount(1);

  // It walks forward without being touched.
  await expect.poll(() => counter.innerText(), { timeout: 15_000 }).not.toBe("01 / 04");

  // It is a reel, not a pass: past the last card it comes back round.
  await expect.poll(() => counter.innerText(), { timeout: 25_000 }).toBe("01 / 04");
  await expect.poll(() => shelf.getAttribute("data-auto"), { timeout: 5_000 }).toBe("true");

  // The stop control is hover-revealed and ends the movement for good.
  await shelf.hover();
  await page.locator("#work .work-shelf-pause").click();
  await expect.poll(() => shelf.getAttribute("data-auto")).toBe("false");
  const settled = await counter.innerText();
  await page.waitForTimeout(5_500);
  await expect(counter).toHaveText(settled);
  // And the stop control is gone: nothing is moving any more.
  await expect(page.locator("#work .work-shelf-pause")).toHaveCount(0);
});

test("shelf renders a usable deck with client JavaScript disabled", async ({ browser, isMobile }) => {
  test.skip(isMobile, "checked once on desktop");
  const context = await browser.newContext({ javaScriptEnabled: false, viewport: { width: 1440, height: 900 } });
  const page = await context.newPage();
  await page.goto("/", { waitUntil: "load" });

  const cards = page.locator("#work .work-shelf-track > li");
  await expect(cards).toHaveCount(4);
  // Every card and its heading exists without a byte of client JS…
  await expect(page.locator("#work .work-shelf-track h3")).toHaveCount(4);
  await expect(page.locator("#work .work-shelf-track a").first()).toHaveAttribute(
    "href",
    /\/work\//,
  );
  // …and the deck is already composed, not four cards stacked at one spot.
  const positions = await cards.evaluateAll((els) =>
    els.map((el) => Math.round(new DOMMatrixReadOnly(getComputedStyle(el).transform).m41)),
  );
  expect(new Set(positions).size).toBeGreaterThan(1);
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(1440);
  await context.close();
});
test("mobile gallery scrolls by touch and keyboard without a pin or horizontal document overflow", async ({ page, isMobile }) => {
  test.skip(!isMobile, "actual touch input is supplied by the mobile project");
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/", { waitUntil: "load" });
  const section = page.locator("#work");
  const region = section.getByRole("group", { name: /Case studies/ });
  await expect(section).not.toHaveAttribute("data-work-pinned", "true");
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(390);
  // With client JS unavailable the deck is still composed by CSS and every
  // link works; the counter exists but is not claimed to be "01 / 04" because
  // nothing is driving the shelf.
  await expect(section.locator(".work-shelf-counter")).toHaveCount(1);
  const counter = section.locator(".work-shelf-counter");
  await jumpToSection(page, "work");
  const box = (await region.boundingBox())!;
  const cdp = await page.context().newCDPSession(page);
  const y = Math.min(700, Math.max(180, box.y + Math.min(200, box.height / 2)));
  await cdp.send("Input.dispatchTouchEvent", { type: "touchStart", touchPoints: [{ x: 315, y }] });
  for (let i = 1; i <= 8; i++) {
    await cdp.send("Input.dispatchTouchEvent", { type: "touchMove", touchPoints: [{ x: 315 - i * 25, y }] });
    await page.waitForTimeout(15);
  }
  await cdp.send("Input.dispatchTouchEvent", { type: "touchEnd", touchPoints: [] });
  await expect.poll(() => counter.innerText(), { timeout: 10_000 }).not.toBe("");
  const afterDrag = await counter.innerText();
  await region.focus();
  const before = await counter.innerText();
  await page.keyboard.press("ArrowRight");
  await expect.poll(() => counter.innerText(), { timeout: 10_000 }).not.toBe(before);
  expect(afterDrag).toMatch(/\d{2} \/ \d{2}/);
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
  const region = section.getByRole("group", { name: /Case studies/ });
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
