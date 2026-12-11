import { expect, test, type Page } from "@playwright/test";
import { readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";
import AxeBuilder from "@axe-core/playwright";

const heroSelector = 'section[aria-label="Introduction"]';
const capabilitiesSelector = 'section[aria-label="What we build"]';
const axeTags = ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"];
const deskCopy = "The AI front desk for Gulf service businesses. Every WhatsApp answered in seconds, every job booked — in English, Arabic, Hindi and Urdu. Installed in 7 days. Owned by you, run by us.";
const customCopy = "Commerce platforms, business websites, and AI agents built around your logic — not a template with different colors. Real integrations, clean architecture, full ownership.";

async function chapterStart(page: Page) {
  return page.locator(capabilitiesSelector).evaluate((section) => {
    const spacer = section.parentElement?.classList.contains("pin-spacer") ? section.parentElement : section;
    return spacer.getBoundingClientRect().top + window.scrollY;
  });
}

/**
 * "What we build" is a tabbed panel now, not a pinned card stack. At every width
 * the chapter must present one panel and a tablist — and never pin the page.
 */
async function expectCapabilityMode(page: Page) {
  const section = page.locator(capabilitiesSelector);
  await expect(section).toHaveCount(1);
  await expect(section).not.toHaveAttribute("data-capabilities-pinned", "true");
  await expect(section.locator('[role="tab"]')).toHaveCount(4, { timeout: 20_000 });
  await expect(section.locator('.bt-pane[data-active="true"]')).toHaveCount(1);
  expect(await section.locator(".bt-stage").evaluate((el) => getComputedStyle(el).position)).not.toBe("fixed");
}

async function jump(page: Page, top: number) {
  await page.evaluate((y) => {
    document.documentElement.style.scrollBehavior = "auto";
    window.scrollTo({ top: y, behavior: "instant" });
  }, top);
  await page.waitForTimeout(280);
}

async function progressError(page: Page) {
  return page.evaluate(() => {
    const fill = document.querySelector<HTMLElement>(".scroll-progress-fill")!;
    const actual = new DOMMatrix(getComputedStyle(fill).transform).a;
    const max = document.documentElement.scrollHeight - window.innerHeight;
    const expected = max > 0 ? window.scrollY / max : 0;
    return Math.abs(actual - expected);
  });
}

function motionKernel() {
  const dir = join(process.cwd(), ".next/static/chunks");
  const name = readdirSync(dir).find((file) => file.endsWith(".js") && readFileSync(join(dir, file), "utf8").includes("Please gsap.registerPlugin(ScrollTrigger)"));
  expect(name, "lazy GSAP chunk must be identifiable").toBeTruthy();
  return name!;
}

for (const width of [390, 768, 810, 1024, 1440]) {
  test(`decision cards fit, retain content, and have one link each at ${width}px`, async ({ page, isMobile }) => {
    test.skip(isMobile, "responsive width matrix runs once");
    await page.setViewportSize({ width, height: width === 390 ? 844 : width < 1024 ? 1024 : width === 1024 ? 768 : 900 });
    await page.goto("/", { waitUntil: "load" });
    const section = page.getByRole("region", { name: "Two doors" });
    await expect(section.getByText("02 — TWO WAYS WE WORK")).toBeVisible();
    await expect(section.getByRole("heading", { level: 2 })).toHaveText("Two ways we work.");
    const cards = section.locator(".door-card");
    await expect(cards).toHaveCount(2);
    const desk = cards.nth(0);
    const custom = cards.nth(1);
    const deskLink = desk.locator(".door-card-link");
    const customLink = custom.locator(".door-card-link");
    await expect(deskLink).toHaveAccessibleName("RRRTX Desk Explore Desk");
    await expect(customLink).toHaveAccessibleName("Custom Systems Scope a build");
    await expect(deskLink).toHaveAttribute("href", "https://desk.rrrtx-systems.com");
    await expect(customLink).toHaveAttribute("href", "/contact");
    await expect(desk.locator(".door-description")).toHaveText(deskCopy);
    await expect(custom.locator(".door-description")).toHaveText(customCopy);
    await expect(desk.locator(".door-chips li")).toHaveText(["WhatsApp-native", "4 languages", "daily revenue digest"]);
    await expect(custom.locator(".door-chips li")).toHaveText(["Next.js + Turso", "real integrations", "source owned"]);
    await expect(section.getByRole("link", { name: /Not sure\? Start with a free audit/ })).toHaveAttribute("href", "/audit");
    await expect(section.locator(".doors-bottom p")).toHaveText("What we don't do: template resells · logo-only projects · ad-spend management · crypto builds.");
    for (const card of await cards.all()) {
      expect(await card.locator("a, button, input, select, textarea").count()).toBe(1);
      expect(await card.locator(".door-card-link").count()).toBe(1);
      expect(await card.locator(".door-visual").evaluate((element) => element.getBoundingClientRect().height)).toBe(200);
      // The actual title link stretches its click target over the whole card.
      // Check hit-testing instead of only the visible title's bounding box.
      await card.scrollIntoViewIfNeeded();
      expect(await card.evaluate((element) => {
        const rect = element.getBoundingClientRect();
        const link = element.querySelector(".door-card-link");
        // Inset points avoid the unrelated fixed assistant launcher, which
        // can sit over the bottom-right corner of a card in the viewport.
        const points = [[0.1, 0.1], [0.9, 0.1], [0.5, 0.5], [0.1, 0.85], [0.85, 0.85]];
        return points.every(([x, y]) => document.elementFromPoint(rect.left + rect.width * x, rect.top + rect.height * y) === link);
      })).toBe(true);
    }
    const a = (await desk.boundingBox())!;
    const b = (await custom.boundingBox())!;
    if (width < 768) expect(b.y).toBeGreaterThan(a.y + a.height);
    else {
      expect(Math.abs(a.y - b.y)).toBeLessThan(1);
      expect(b.x).toBeGreaterThan(a.x + a.width);
      expect(Math.abs(a.height - b.height)).toBeLessThan(1);
    }
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(width);
  });
}

test("door cards are keyboard-operable links; custom and audit reach their routes", async ({ page }) => {
  await page.goto("/", { waitUntil: "load" });
  const cards = page.locator("#doors a.door-card-link");
  // Wait for the streamed chapter rather than focusing its hidden SSR copy.
  await expect(cards.first()).toBeVisible();
  await cards.first().scrollIntoViewIfNeeded();
  await cards.first().focus();
  await expect(cards.first()).toBeFocused();
  await page.keyboard.press("Tab");
  await expect(cards.nth(1)).toBeFocused();
  const outline = await cards.nth(1).evaluate((element) => {
    const card = element.closest(".door-card")!;
    return { style: getComputedStyle(card).outlineStyle, width: getComputedStyle(card).outlineWidth };
  });
  expect(outline.style).not.toBe("none");
  expect(parseFloat(outline.width)).toBeGreaterThanOrEqual(2);
  await page.keyboard.press("Enter");
  await expect(page).toHaveURL(/\/contact$/);
  await expect(page.locator("[data-scroll-progress]")).toHaveCount(1);
  await jump(page, await page.evaluate(() => (document.documentElement.scrollHeight - innerHeight) * 0.5));
  await expect.poll(() => progressError(page)).toBeLessThan(0.025);
  await page.goto("/", { waitUntil: "load" });
  await page.locator('#doors a[href="/audit"]').click();
  await expect(page).toHaveURL(/\/audit$/);
});

test("the external Desk card navigates to the specified host", async ({ page }) => {
  await page.route("https://desk.rrrtx-systems.com/**", (route) => route.fulfill({ status: 200, contentType: "text/html", body: "<title>Desk link target</title>" }));
  await page.goto("/", { waitUntil: "load" });
  await page.locator('#doors a[href="https://desk.rrrtx-systems.com"]').click();
  await expect(page).toHaveURL(/^https:\/\/desk\.rrrtx-systems\.com\/?$/);
});

test("decision-card hover is a small lift and visual-band parallax", async ({ page, isMobile }) => {
  test.skip(isMobile, "hover needs a fine pointer");
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/", { waitUntil: "load" });
  const card = page.locator("#doors .door-card").first();
  await card.hover();
  await page.waitForTimeout(350);
  const motion = await card.evaluate((element) => ({
    cardY: new DOMMatrix(getComputedStyle(element).transform).m42,
    artY: new DOMMatrix(getComputedStyle(element.querySelector(".door-art")!).transform).m42,
    arrowX: new DOMMatrix(getComputedStyle(element.querySelector(".door-action > span")!).transform).m41,
    border: getComputedStyle(element).borderTopColor,
  }));
  expect(motion.cardY).toBeCloseTo(-4, 0);
  expect(motion.artY).toBeCloseTo(-4, 0);
  expect(motion.arrowX).toBeCloseTo(4, 0);
  expect(motion.border).toBe("rgb(16, 18, 16)");
});

test("decision cards have no WCAG A/AA axe violations", async ({ page }) => {
  await page.goto("/", { waitUntil: "load" });
  await page.locator("#doors").scrollIntoViewIfNeeded();
  const results = await new AxeBuilder({ page }).include("#doors").withTags(axeTags).analyze();
  expect(results.violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.html).join(" | ")}`)).toEqual([]);
});

for (const width of [390, 768, 810, 1024, 1440]) {
  test(`hero-to-capabilities card handoff stays opaque and reverses at ${width}px`, async ({ page, isMobile }) => {
    test.skip(isMobile, "responsive width matrix runs once");
    const height = width === 390 ? 844 : width < 1024 ? 1024 : width === 1024 ? 768 : 900;
    await page.setViewportSize({ width, height });
    await page.goto("/", { waitUntil: "load" });
    const hero = page.locator(heroSelector);
    const section = page.locator(capabilitiesSelector);
    await expect(hero).toHaveAttribute("data-hero-card", "ready");
    await expectCapabilityMode(page);
    await page.waitForTimeout(1_100); // approved CSS entrance completes
    const start = await chapterStart(page);
    const samples = [];
    for (const fraction of [0.75, 0.5, 0.25]) {
      await jump(page, start - height * fraction);
      samples.push(await page.evaluate(({ heroSelector, capabilitiesSelector }) => {
        const hero = document.querySelector<HTMLElement>(heroSelector)!;
        const cap = document.querySelector<HTMLElement>(capabilitiesSelector)!;
        return { heroTop: hero.getBoundingClientRect().top, capTop: cap.getBoundingClientRect().top, opacity: getComputedStyle(hero.querySelector(".hero-inner")!).opacity, transform: getComputedStyle(hero.querySelector(".hero-inner")!).transform };
      }, { heroSelector, capabilitiesSelector }));
    }
    for (const sample of samples) {
      expect(sample.opacity).toBe("1");
      expect(sample.transform).toBe("none");
      expect(Math.abs(sample.heroTop - samples[0].heroTop)).toBeLessThan(2);
    }
    expect(samples[0].capTop).toBeGreaterThan(samples[1].capTop);
    expect(samples[1].capTop).toBeGreaterThan(samples[2].capTop);
    // The chapter is a single screen tall now (it used to be a three-screen
    // pin), so "covered" is true only while the chapter fills the viewport.
    // Land just past its top edge rather than a fifth of a screen in.
    await jump(page, start + 8);
    await expect(hero).toHaveAttribute("data-hero-covered", "true");
    await jump(page, start - height * 0.5);
    await expect(hero).toHaveAttribute("data-hero-covered", "false");
    expect(Math.abs((await section.boundingBox())!.y - samples[1].capTop)).toBeLessThan(2);
    await expect(hero.locator("[data-live-system-poster]")).toHaveCount(1);
    await expect(hero.locator(".poster-card")).toHaveCount(0);
  });
}

test("a real touch swipe moves the next chapter over the opaque hero", async ({ page, isMobile }) => {
  test.skip(!isMobile, "touch input comes from the mobile profile");
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/", { waitUntil: "load" });
  const hero = page.locator(heroSelector);
  const next = page.locator(capabilitiesSelector);
  await expect(hero).toHaveAttribute("data-hero-card", "ready");
  await jump(page, (await chapterStart(page)) - 650);
  const before = (await next.boundingBox())!.y;
  const cdp = await page.context().newCDPSession(page);
  await cdp.send("Input.dispatchTouchEvent", { type: "touchStart", touchPoints: [{ x: 200, y: 680 }] });
  for (let i = 1; i <= 8; i += 1) {
    await cdp.send("Input.dispatchTouchEvent", { type: "touchMove", touchPoints: [{ x: 200, y: 680 - i * 35 }] });
    await page.waitForTimeout(20);
  }
  await cdp.send("Input.dispatchTouchEvent", { type: "touchEnd", touchPoints: [] });
  await expect.poll(async () => (await next.boundingBox())!.y, { timeout: 5_000 }).toBeLessThan(before - 50);
  expect(await hero.locator(".hero-inner").evaluate((el) => getComputedStyle(el).opacity)).toBe("1");
});

test("hero loading and the chapter handoff stay below the CLS budget", async ({ page }) => {
  await page.addInitScript(() => {
    (window as unknown as { __chapterCls: number }).__chapterCls = 0;
    new PerformanceObserver((list) => {
      for (const entry of list.getEntries()) {
        const shift = entry as PerformanceEntry & { value?: number; hadRecentInput?: boolean };
        if (!shift.hadRecentInput) (window as unknown as { __chapterCls: number }).__chapterCls += shift.value ?? 0;
      }
    }).observe({ type: "layout-shift", buffered: true });
  });
  await page.goto("/", { waitUntil: "load" });
  await expect(page.locator(heroSelector)).toHaveAttribute("data-hero-card", "ready");
  await expectCapabilityMode(page);
  await page.waitForTimeout(2_500);
  const start = await chapterStart(page);
  const height = page.viewportSize()!.height;
  await jump(page, start - height * 0.5);
  await jump(page, start + 100);
  await jump(page, start - height * 0.5);
  await page.waitForTimeout(500);
  expect(await page.evaluate(() => (window as unknown as { __chapterCls: number }).__chapterCls)).toBeLessThan(0.05);
});

test("scrolling the complete page in both directions remains under the CLS budget", async ({ page }) => {
  await page.addInitScript(() => {
    (window as unknown as { __fullScrollCls: number }).__fullScrollCls = 0;
    new PerformanceObserver((list) => {
      for (const entry of list.getEntries()) {
        const shift = entry as PerformanceEntry & { value?: number; hadRecentInput?: boolean };
        if (!shift.hadRecentInput) (window as unknown as { __fullScrollCls: number }).__fullScrollCls += shift.value ?? 0;
      }
    }).observe({ type: "layout-shift", buffered: true });
  });
  await page.goto("/", { waitUntil: "load" });
  await expect(page.locator(heroSelector)).toBeVisible();
  await expectCapabilityMode(page);
  await page.waitForTimeout(2_500);
  await page.evaluate(async () => {
    document.documentElement.style.scrollBehavior = "auto";
    const max = document.documentElement.scrollHeight - window.innerHeight;
    for (let y = 0; y < max; y += 90) {
      window.scrollTo({ top: y, behavior: "instant" });
      await new Promise((resolve) => setTimeout(resolve, 20));
    }
    for (let y = max; y >= 0; y -= 90) {
      window.scrollTo({ top: y, behavior: "instant" });
      await new Promise((resolve) => setTimeout(resolve, 20));
    }
  });
  await page.waitForTimeout(500);
  expect(await page.evaluate(() => (window as unknown as { __fullScrollCls: number }).__fullScrollCls)).toBeLessThan(0.05);
});

for (const width of [390, 1440]) {
  test(`a covered hero link is revealed when keyboard-focused at ${width}px`, async ({ page, isMobile }) => {
    test.skip(isMobile, "keyboard matrix runs once");
    const height = width === 390 ? 844 : 900;
    await page.setViewportSize({ width, height });
    await page.goto("/", { waitUntil: "load" });
    // This scenario needs the hydrated sticky card; scrolling before hydration
    // intentionally leaves the hero in ordinary flow (tested separately).
    await expect(page.locator(heroSelector)).toHaveAttribute("data-hero-card", "ready");
    await expectCapabilityMode(page);
    // The chapter is one screen tall, so land just past its top edge: far
    // enough for the chapter to cover the hero, not so far that it has scrolled
    // past. (It was a three-screen pin when this scenario was written.)
    await jump(page, (await chapterStart(page)) + 8);
    await expect(page.locator(heroSelector)).toHaveAttribute("data-hero-covered", "true");
    const link = page.locator(`${heroSelector} a[href="/contact"]`);
    await link.focus();
    await expect(link).toBeFocused();
    await expect.poll(() => link.evaluate((element) => {
      const r = element.getBoundingClientRect();
      const top = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2);
      return r.top >= 0 && r.bottom <= window.innerHeight && (top === element || element.contains(top));
    }), { timeout: 5_000 }).toBe(true);
  });
}

test("late motion opt-in never pulls a scrolled hero into view", async ({ page, isMobile }) => {
  test.skip(isMobile, "media flip runs once");
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/", { waitUntil: "load" });
  const hero = page.locator(heroSelector);
  // The streamed server HTML may initially contain an offscreen hidden copy.
  // Wait for the real chapter before measuring its document position.
  await expect(hero).toBeVisible();
  await expect(page.locator(capabilitiesSelector)).toBeVisible();
  const start = await chapterStart(page);
  expect(start).toBeGreaterThan(500);
  await jump(page, start + 300);
  expect(await page.evaluate(() => window.scrollY)).toBeGreaterThan(start);
  const before = (await hero.boundingBox())!.y;
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.waitForTimeout(500);
  await expect(hero).not.toHaveAttribute("data-hero-card", "ready");
  expect(Math.abs((await hero.boundingBox())!.y - before)).toBeLessThan(2);
  await jump(page, 0);
  await expect(hero).toHaveAttribute("data-hero-card", "ready");
});

for (const width of [390, 1440]) {
  test(`reduced motion keeps static cards and working progress at ${width}px`, async ({ page, isMobile }) => {
    test.skip(isMobile, "reduced-motion width matrix runs once");
    await page.setViewportSize({ width, height: width === 390 ? 844 : 900 });
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto("/", { waitUntil: "load" });
    await expect(page.locator(heroSelector)).not.toHaveAttribute("data-hero-card", "ready");
    expect(await page.locator(heroSelector).evaluate((el) => getComputedStyle(el).position)).not.toBe("sticky");
    await expect(page.locator(".pin-spacer")).toHaveCount(0);
    await expect(page.locator("#doors .door-card")).toHaveCount(2);
    await page.locator("#doors .door-card").first().hover();
    expect(await page.locator("#doors .door-card").first().evaluate((el) => getComputedStyle(el).transform)).toBe("none");
    await jump(page, await page.evaluate(() => (document.documentElement.scrollHeight - innerHeight) * 0.55));
    await expect.poll(() => progressError(page)).toBeLessThan(0.025);
    expect(await page.locator(".scroll-progress-track").evaluate((el) => getComputedStyle(el).transitionDuration)).toBe("0s");
  });
}

test("global progress tracks the page and stays glued to the pinned header", async ({ page }) => {
  await page.goto("/", { waitUntil: "load" });
  await page.waitForTimeout(1_300);
  const bar = page.locator("[data-scroll-progress]");
  const header = page.locator("[data-site-header]");
  await expect(bar).toHaveCount(1);
  expect(await bar.evaluate((el) => el.getBoundingClientRect().height)).toBe(2);
  await expect.poll(() => progressError(page)).toBeLessThan(0.02);
  const edgeGap = async () =>
    Math.abs((await bar.boundingBox())!.y - ((await header.boundingBox())!.y + (await header.boundingBox())!.height));
  await expect.poll(edgeGap).toBeLessThan(2);

  // Scrolling down must keep the nav pinned — it never slides out of view.
  await jump(page, await page.evaluate(() => (document.documentElement.scrollHeight - innerHeight) * 0.55));
  await expect.poll(() => progressError(page)).toBeLessThan(0.02);
  expect((await header.boundingBox())!.y).toBeLessThanOrEqual(0.5);
  await expect.poll(edgeGap).toBeLessThan(2);

  await jump(page, await page.evaluate(() => Math.max(0, window.scrollY - 500)));
  expect((await header.boundingBox())!.y).toBeLessThanOrEqual(0.5);
  await expect.poll(edgeGap).toBeLessThan(2);
  await jump(page, await page.evaluate(() => document.documentElement.scrollHeight));
  await expect.poll(() => progressError(page)).toBeLessThan(0.02);
  expect(await page.locator(".scroll-progress-fill").evaluate((el) => new DOMMatrix(getComputedStyle(el).transform).a)).toBeGreaterThan(0.98);
});

for (const reduced of [false, true]) {
  test(`progress follows the expanded mobile menu${reduced ? " under reduced motion" : ""}`, async ({ page, isMobile }) => {
    test.skip(!isMobile, "the mobile profile covers the navigation menu");
    await page.setViewportSize({ width: 390, height: 844 });
    if (reduced) await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto("/", { waitUntil: "load" });
    const header = page.locator("[data-site-header]");
    const bar = page.locator("[data-scroll-progress]");
    const menu = page.locator('button[aria-controls="mobile-nav"]');
    const edgeDifference = async () => Math.abs((await bar.boundingBox())!.y - (await header.boundingBox())!.y - (await header.boundingBox())!.height);
    await expect.poll(edgeDifference).toBeLessThan(2);
    await menu.click();
    await expect(menu).toHaveAttribute("aria-expanded", "true");
    expect((await header.boundingBox())!.height).toBeGreaterThan(200);
    await expect.poll(edgeDifference).toBeLessThan(2);
    await menu.click();
    await expect(menu).toHaveAttribute("aria-expanded", "false");
    await expect.poll(edgeDifference).toBeLessThan(2);
  });
}

test("native progress survives a blocked motion chunk", async ({ page, isMobile }) => {
  test.skip(isMobile, "blocked chunk fallback runs once");
  let blocked = 0;
  await page.route(`**/_next/static/chunks/${motionKernel()}`, async (route) => { blocked += 1; await route.abort(); });
  await page.goto("/", { waitUntil: "load" });
  await expect.poll(() => blocked, { timeout: 10_000 }).toBeGreaterThan(0);
  await jump(page, await page.evaluate(() => (document.documentElement.scrollHeight - innerHeight) * 0.6));
  await expect.poll(() => progressError(page)).toBeLessThan(0.02);
});
