import { expect, test, type Page } from "@playwright/test";
import { readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";
import AxeBuilder from "@axe-core/playwright";

const sectionSelector = 'section[aria-label="What we build"]';
const axeTags = ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"];
const names = ["Storefronts", "Websites", "AI agents", "Automations", "Dashboards"];
const hrefs = [
  "/work/janjua-sports-ecommerce",
  "/work/lovebites-restaurant-website",
  "/work/gemma-rss-intelligence-agent",
  "/work/make-automation-agent",
  "https://desk.rrrtx-systems.com",
];

function motionKernel() {
  const chunkDir = join(process.cwd(), ".next/static/chunks");
  const name = readdirSync(chunkDir).find((file) =>
    file.endsWith(".js") && readFileSync(join(chunkDir, file), "utf8").includes("Please gsap.registerPlugin(ScrollTrigger)"),
  );
  expect(name, "the lazily loaded GSAP kernel must be identifiable").toBeTruthy();
  return name!;
}

async function pinGeometry(page: Page) {
  return page.locator(sectionSelector).evaluate((section) => {
    const spacer = section.parentElement!;
    const handoff = section.closest<HTMLElement>("[data-capabilities-handoff]")!;
    const doors = handoff.nextElementSibling!;
    return {
      // The wrapper becomes sticky after the pin, so its current top is not
      // its natural document position. The following section stays in flow.
      start: doors.getBoundingClientRect().top + window.scrollY - handoff.offsetHeight,
      distance: window.innerHeight * 3,
      sectionHeight: section.getBoundingClientRect().height,
      spacerHeight: spacer.getBoundingClientRect().height,
    };
  });
}

async function scrollPin(page: Page, progress: number) {
  const { start, distance } = await pinGeometry(page);
  await page.evaluate((y) => {
    document.documentElement.style.scrollBehavior = "auto";
    window.scrollTo(0, y);
  }, start + distance * progress);
}

for (const width of [768, 810, 1024, 1440]) {
  test(`incoming-card stack is reversible and fits at ${width}px`, async ({ page, isMobile }) => {
    test.skip(isMobile, "split-width matrix runs in a desktop pointer context");
    const height = width < 1024 ? 1024 : width === 1024 ? 768 : 900;
    await page.setViewportSize({ width, height });
    await page.goto("/", { waitUntil: "load" });
    const section = page.locator(sectionSelector);
    await expect(section).toHaveAttribute("data-capabilities-pinned", "true", { timeout: 15_000 });
    await expect(section.locator("xpath=..")).toHaveClass(/pin-spacer/);
    const geometry = await pinGeometry(page);
    expect(geometry.sectionHeight).toBeGreaterThanOrEqual(height);
    expect(geometry.spacerHeight - geometry.sectionHeight).toBeCloseTo(height * 3, 0);
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(width);

    await scrollPin(page, 0.1);
    const counter = section.locator("[data-cap-counter]");
    const cards = section.locator("[data-cap-card]");
    await expect(counter).toHaveText("01 / 05");
    const firstTransform = await cards.nth(0).evaluate((card) => card.style.transform);
    const atFirst = await section.boundingBox();
    const activeBox = await cards.nth(0).boundingBox();
    expect(atFirst).not.toBeNull();
    expect(Math.abs(atFirst!.y)).toBeLessThan(3);
    expect(activeBox!.y).toBeGreaterThanOrEqual(0);
    expect(activeBox!.y + activeBox!.height).toBeLessThanOrEqual(height + 2);

    // The first stays in place while the next opaque card slides over it.
    // Sample both sides of the midpoint and verify real reversible travel.
    await scrollPin(page, 0.125);
    await expect.poll(() => cards.nth(1).evaluate((card) => new DOMMatrix(getComputedStyle(card).transform).m42)).toBeLessThan(activeBox!.height * 0.8);
    const earlyY = await cards.nth(1).evaluate((card) => new DOMMatrix(getComputedStyle(card).transform).m42);
    expect(earlyY).toBeGreaterThan(0);
    expect(await cards.nth(0).evaluate((card) => card.style.transform)).toBe(firstTransform);
    expect(await cards.nth(1).evaluate((card) => Number(card.style.zIndex))).toBeGreaterThan(await cards.nth(0).evaluate((card) => Number(card.style.zIndex)));
    await expect(counter).toHaveText("01 / 05");
    await scrollPin(page, 0.145);
    await expect.poll(() => cards.nth(1).evaluate((card) => new DOMMatrix(getComputedStyle(card).transform).m42)).toBeLessThan(earlyY);
    await expect(counter).toHaveText("02 / 05");
    await scrollPin(page, 0.3);
    await expect(counter).toHaveText("02 / 05");
    await expect(cards.nth(0)).toHaveAttribute("aria-hidden", "true");
    await expect(cards.nth(1)).not.toHaveAttribute("aria-hidden", "true");
    expect(await cards.nth(0).evaluate((card) => (card as HTMLElement).inert)).toBe(true);
    expect(await cards.nth(1).evaluate((card) => (card as HTMLElement).inert)).toBe(false);
    await scrollPin(page, 0.1);
    await expect(counter).toHaveText("01 / 05");
    expect(Math.abs((await section.boundingBox())!.y)).toBeLessThan(3);
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(width);
  });
}

for (const [width, height] of [[768, 500], [1440, 450], [768, 701], [1024, 701]] as const) {
  test(`short landscape viewport keeps controls and proof link visible at ${width}×${height}`, async ({ page, isMobile }) => {
    test.skip(isMobile, "short landscape matrix runs once");
    await page.setViewportSize({ width, height });
    await page.goto("/", { waitUntil: "load" });
    const section = page.locator(sectionSelector);
    await expect(section).toHaveAttribute("data-capabilities-pinned", "true", { timeout: 15_000 });
    await scrollPin(page, 0.1);
    const cards = section.locator("[data-cap-card]");
    const next = section.getByRole("button", { name: "Next capability" });
    for (let index = 0; index < names.length; index += 1) {
      const link = cards.nth(index).locator("a");
      // The counter updates at the swipe midpoint, before the incoming card
      // has completed its travel. Check the settled, interactive state.
      await expect.poll(async () => {
        const box = await link.boundingBox();
        return box ? box.y + box.height : Infinity;
      }, { timeout: 8_000 }).toBeLessThanOrEqual(height + 2);
      for (const target of [link, next]) {
        const box = await target.boundingBox();
        expect(box, names[index]).not.toBeNull();
        expect(box!.y, names[index]).toBeGreaterThanOrEqual(0);
        expect(box!.y + box!.height, names[index]).toBeLessThanOrEqual(height + 2);
      }
      if (index < names.length - 1) {
        await next.click();
        await expect(section.locator("[data-cap-counter]")).toHaveText(`${String(index + 2).padStart(2, "0")} / 05`, { timeout: 8_000 });
      }
    }
  });
}

test("desktop buttons and rail drive the pin and announce the selected evidence", async ({ page, isMobile }) => {
  test.skip(isMobile, "desktop control test");
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/", { waitUntil: "load" });
  const section = page.locator(sectionSelector);
  await expect(section).toHaveAttribute("data-capabilities-pinned", "true", { timeout: 15_000 });
  const nav = section.getByRole("navigation", { name: "Choose a capability" });
  const counter = section.locator("[data-cap-counter]");

  await nav.getByRole("button", { name: "AI agents" }).focus();
  await page.keyboard.press("Enter");
  await expect(counter).toHaveText("03 / 05", { timeout: 8_000 });
  await expect(section.locator("[data-cap-live]")).toHaveText("AI agents, 03 of 05");
  await expect(nav.getByRole("button", { name: "AI agents" })).toHaveAttribute("aria-current", "step");
  await expect(section.locator("[data-cap-card]").nth(2).getByRole("link", { name: "View the case study" })).toHaveAttribute("href", hrefs[2]);
  await section.getByRole("button", { name: "Go to Dashboards" }).click();
  await expect(counter).toHaveText("05 / 05", { timeout: 8_000 });
  await expect(section.getByRole("button", { name: "Next capability" })).toBeDisabled();
  await section.getByRole("button", { name: "Previous capability" }).click();
  await expect(counter).toHaveText("04 / 05", { timeout: 8_000 });
});

test("mobile scroll stack follows controls and supports keyboard navigation", async ({ page, isMobile }) => {
  test.skip(isMobile, "mobile geometry tested in a stable desktop context");
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/", { waitUntil: "load" });
  const section = page.locator(sectionSelector);
  const deck = section.locator("[data-cap-deck]");
  const counter = section.locator("[data-cap-counter]");
  await expect(section).toHaveAttribute("data-capabilities-pinned", "true", { timeout: 15_000 });
  expect(await deck.evaluate((element) => getComputedStyle(element).scrollSnapType)).toBe("none");
  await section.getByRole("button", { name: "Dashboards", exact: true }).click();
  await expect(counter).toHaveText("05 / 05", { timeout: 8_000 });
  await expect(section.locator("[data-cap-live]")).toHaveText("Dashboards, 05 of 05");
  await deck.focus();
  await page.keyboard.press("ArrowLeft");
  await expect(counter).toHaveText("04 / 05", { timeout: 8_000 });
  const cards = section.locator("[data-cap-card]");
  for (let i = 0; i < names.length; i += 1) {
    expect(await cards.nth(i).evaluate((card) => (card as HTMLElement).inert)).toBe(i !== 3);
    await expect(cards.nth(i).locator("a")).toHaveAttribute("href", hrefs[i]);
    await expect(cards.nth(i).locator("img")).toHaveCount(0);
  }
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(390);
});

test("a real vertical touch swipe advances the scroll-driven cards", async ({ page, isMobile }) => {
  test.skip(!isMobile, "the mobile Chromium profile supplies touch input");
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/", { waitUntil: "load" });
  const section = page.locator(sectionSelector);
  await expect(section).toHaveAttribute("data-capabilities-pinned", "true", { timeout: 15_000 });
  await scrollPin(page, 0.06);
  const before = await page.evaluate(() => window.scrollY);
  const cdp = await page.context().newCDPSession(page);
  await cdp.send("Input.dispatchTouchEvent", { type: "touchStart", touchPoints: [{ x: 110, y: 690 }] });
  for (let i = 1; i <= 8; i += 1) {
    await cdp.send("Input.dispatchTouchEvent", { type: "touchMove", touchPoints: [{ x: 110, y: 690 - 370 * i / 8 }] });
    await page.waitForTimeout(20);
  }
  await cdp.send("Input.dispatchTouchEvent", { type: "touchEnd", touchPoints: [] });
  await expect.poll(() => page.evaluate(() => window.scrollY), { timeout: 5_000 }).toBeGreaterThan(before + 150);
  await expect(section.locator("[data-cap-counter]")).not.toHaveText("01 / 05", { timeout: 5_000 });
});

for (const [width, height] of [[320, 640], [320, 700], [375, 667], [390, 844]] as const) {
  test(`all five proof links and the assistant are tappable at ${width}×${height}`, async ({ page, isMobile }) => {
    test.skip(!isMobile, "real taps require the mobile Chromium profile");
    test.setTimeout(60_000);
    await page.setViewportSize({ width, height });
    // Check the external destination without relying on its live availability.
    await page.route("https://desk.rrrtx-systems.com/**", (route) =>
      route.fulfill({ status: 200, contentType: "text/plain", body: "Desk destination captured for link verification." }));

    for (let index = 0; index < names.length; index += 1) {
      await page.goto("/", { waitUntil: "load" });
      const section = page.locator(sectionSelector);
      await expect(section).toHaveAttribute("data-capabilities-pinned", "true", { timeout: 15_000 });
      await scrollPin(page, (index + 0.25) / 5);
      await expect(section.locator("[data-cap-counter]")).toHaveText(`${String(index + 1).padStart(2, "0")} / 05`);

      if (index === 0) {
        await page.getByRole("button", { name: "Ask RRRTX — Open RRRTX assistant" }).tap();
        const close = page.getByRole("button", { name: "Close RRRTX assistant" });
        await expect(close).toBeVisible();
        await close.tap();
      }

      const link = section.locator("[data-cap-card]").nth(index).locator("a");
      await expect.poll(() => link.evaluate((element) => {
        const box = element.getBoundingClientRect();
        const hit = document.elementFromPoint(box.left + box.width / 2, box.top + box.height / 2);
        return hit === element || element.contains(hit);
      }), { message: `${names[index]} link must be unobstructed`, timeout: 5_000 }).toBe(true);
      const box = (await link.boundingBox())!;
      const destination = new URL(hrefs[index], page.url()).href;
      await page.touchscreen.tap(box.x + box.width / 2, box.y + box.height / 2);
      await expect(page).toHaveURL(destination, { timeout: 10_000 });
    }
  });
}

for (const [width, height] of [[320, 640], [320, 700], [360, 740], [375, 667], [375, 812], [390, 844]] as const) {
  test(`mobile stack keeps each proof link visible at ${width}×${height}`, async ({ page, isMobile }) => {
    test.skip(isMobile, "mobile size matrix runs in one profile");
    await page.setViewportSize({ width, height });
    await page.goto("/", { waitUntil: "load" });
    const section = page.locator(sectionSelector);
    await expect(section).toHaveAttribute("data-capabilities-pinned", "true", { timeout: 15_000 });
    for (let index = 0; index < names.length; index += 1) {
      await scrollPin(page, (index + 0.25) / 5);
      await expect(section.locator("[data-cap-counter]")).toHaveText(`${String(index + 1).padStart(2, "0")} / 05`);
      const link = section.locator("[data-cap-card]").nth(index).locator("a");
      const geometry = await link.evaluate((element) => {
        const r = element.getBoundingClientRect();
        const deck = element.closest("[data-cap-deck]")!.getBoundingClientRect();
        const hit = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2);
        return { top: r.top, bottom: r.bottom, deckBottom: deck.bottom, hittable: hit === element || element.contains(hit) };
      });
      expect(geometry.top, names[index]).toBeGreaterThanOrEqual(0);
      expect(geometry.bottom, names[index]).toBeLessThanOrEqual(Math.min(height, geometry.deckBottom) + 2);
      expect(geometry.hittable, names[index]).toBe(true);
    }
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(width);
  });
}

for (const width of [390, 1440]) {
  test(`reduced motion exposes a complete static stack at ${width}px`, async ({ page, isMobile }) => {
    test.skip(isMobile, "reduced-motion width matrix runs once");
    await page.setViewportSize({ width, height: width === 390 ? 844 : 900 });
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto("/", { waitUntil: "load" });
    const section = page.locator(sectionSelector);
    const cards = section.locator("[data-cap-card]");
    await expect(cards).toHaveCount(5);
    await expect(section).not.toHaveAttribute("data-capabilities-pinned", "true");
    await expect(section.locator(".capabilities-nav")).toBeHidden();
    let lastY = -1;
    for (let i = 0; i < names.length; i += 1) {
      const card = cards.nth(i);
      await expect(card).toBeVisible();
      await expect(card.locator("h3")).toHaveText(names[i]);
      await expect(card.locator("a")).toHaveAttribute("href", hrefs[i]);
      expect(await card.evaluate((element) => (element as HTMLElement).inert)).toBe(false);
      expect(await card.evaluate((element) => getComputedStyle(element).transform)).toBe("none");
      const box = await card.boundingBox();
      expect(box!.y).toBeGreaterThan(lastY);
      lastY = box!.y;
    }
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(width);
    const results = await new AxeBuilder({ page }).include(sectionSelector).withTags(axeTags).analyze();
    expect(results.violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.html).join(" | ")}`)).toEqual([]);
  });
}

for (const [width, height] of [[390, 844], [768, 1024], [1440, 900]] as const) {
  test(`the completed stack hands off to an opaque next card and reverses at ${width}px`, async ({ page, isMobile }) => {
    test.skip(isMobile, "handoff width matrix runs once");
    await page.setViewportSize({ width, height });
    await page.goto("/", { waitUntil: "load" });
    const section = page.locator(sectionSelector);
    await expect(section).toHaveAttribute("data-capabilities-pinned", "true", { timeout: 15_000 });
    const { start, distance } = await pinGeometry(page);
    for (const fraction of [0.15, 0.5, 0.85, 0.5, 0.15]) {
      await page.evaluate((y) => window.scrollTo({ top: y, behavior: "instant" }), start + distance + height * fraction);
      await expect(section.locator("[data-cap-counter]")).toHaveText("05 / 05");
      await expect.poll(() => page.locator("#doors").evaluate((el) => el.getBoundingClientRect().top)).toBeCloseTo(height * (1 - fraction), -1);
      const sample = await page.evaluate(({ selector }) => {
        const section = document.querySelector<HTMLElement>(selector)!;
        const doors = document.querySelector<HTMLElement>("#doors")!;
        const y = doors.getBoundingClientRect().top + 30;
        const hit = document.elementFromPoint(window.innerWidth / 2, y);
        return { sectionTop: section.getBoundingClientRect().top, color: getComputedStyle(doors).backgroundColor, hitDoor: Boolean(hit?.closest("#doors")) };
      }, { selector: sectionSelector });
      expect(Math.abs(sample.sectionTop)).toBeLessThan(3);
      expect(sample.color).toBe("rgb(250, 249, 247)");
      expect(sample.hitDoor).toBe(true);
    }
    await scrollPin(page, 0.9);
    await expect(section.locator("[data-cap-counter]")).toHaveText("05 / 05");
    await expect.poll(() => page.locator("#doors").evaluate((el) => el.getBoundingClientRect().top)).toBeGreaterThan(height);
  });
}

test("focused proof links are revealed during a swipe or after the next chapter covers them", async ({ page, isMobile }) => {
  test.skip(isMobile, "keyboard focus runs in a desktop pointer context");
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/", { waitUntil: "load" });
  const section = page.locator(sectionSelector);
  await expect(section).toHaveAttribute("data-capabilities-pinned", "true", { timeout: 15_000 });
  const revealed = async (index: number) => {
    const link = section.locator("[data-cap-card]").nth(index).locator("a");
    await link.evaluate((element: HTMLElement) => element.focus({ preventScroll: true }));
    await expect(link).toBeFocused();
    await expect.poll(() => link.evaluate((element) => {
      const r = element.getBoundingClientRect();
      const hit = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2);
      return r.top >= 0 && r.bottom <= window.innerHeight && (hit === element || element.contains(hit));
    }), { timeout: 5_000 }).toBe(true);
  };
  await scrollPin(page, 0.145);
  await expect(section.locator("[data-cap-counter]")).toHaveText("02 / 05");
  await revealed(1);
  await page.evaluate(() => (document.activeElement as HTMLElement | null)?.blur());
  const { start, distance } = await pinGeometry(page);
  await page.evaluate((y) => window.scrollTo({ top: y, behavior: "instant" }), start + distance + 600);
  await expect(section.locator("[data-cap-counter]")).toHaveText("05 / 05");
  await revealed(4);
});

test("media changes tear down and restore the pin without hiding evidence", async ({ page, isMobile }) => {
  test.skip(isMobile, "responsive media flip runs once");
  await page.setViewportSize({ width: 1024, height: 768 });
  await page.goto("/", { waitUntil: "load" });
  const section = page.locator(sectionSelector);
  await expect(section).toHaveAttribute("data-capabilities-pinned", "true", { timeout: 15_000 });
  await scrollPin(page, 0.7);
  await expect(section.locator("[data-cap-counter]")).toHaveText("04 / 05");
  await page.emulateMedia({ reducedMotion: "reduce" });
  await expect(section).not.toHaveAttribute("data-capabilities-pinned", "true");
  await expect(section.locator("xpath=..")).not.toHaveClass(/pin-spacer/);
  for (const card of await section.locator("[data-cap-card]").all()) {
    await expect(card).toBeVisible();
    expect(await card.evaluate((element) => (element as HTMLElement).inert)).toBe(false);
  }
  await page.emulateMedia({ reducedMotion: "no-preference" });
  // Re-arm only after the static list is out of view, so it cannot jump.
  await page.evaluate(() => window.scrollTo({ top: 0, behavior: "instant" }));
  await expect(section).toHaveAttribute("data-capabilities-pinned", "true", { timeout: 10_000 });
  await page.setViewportSize({ width: 390, height: 844 });
  await expect(section).toHaveAttribute("data-capabilities-pinned", "true", { timeout: 10_000 });
  await page.setViewportSize({ width: 375, height: 600 });
  await expect(section).not.toHaveAttribute("data-capabilities-pinned", "true");
  await expect(section.locator("xpath=..")).not.toHaveClass(/pin-spacer/);
  await page.setViewportSize({ width: 810, height: 1024 });
  await expect(section).toHaveAttribute("data-capabilities-pinned", "true", { timeout: 10_000 });
});

test("very short viewports and oversized card text retain the ordinary complete list", async ({ page, isMobile }) => {
  test.skip(isMobile, "overflow fallback runs once");
  await page.setViewportSize({ width: 375, height: 600 });
  await page.goto("/", { waitUntil: "load" });
  const section = page.locator(sectionSelector);
  await page.waitForTimeout(2_000);
  await expect(section).not.toHaveAttribute("data-capabilities-pinned", "true");
  await expect(section.locator("[data-cap-card]")).toHaveCount(5);
  for (const card of await section.locator("[data-cap-card]").all()) {
    await expect(card).toBeVisible();
    expect(await card.evaluate((element) => (element as HTMLElement).inert)).toBe(false);
  }

  await page.setViewportSize({ width: 768, height: 500 });
  await page.addInitScript(() => {
    document.addEventListener("DOMContentLoaded", () => {
      const style = document.createElement("style");
      style.textContent = '.cap-card-link { font-size: 60px !important; line-height: 1.8 !important; }';
      document.head.append(style);
    });
  });
  await page.goto("/", { waitUntil: "load" });
  await page.waitForTimeout(2_500);
  await expect(section).not.toHaveAttribute("data-capabilities-pinned", "true");
  for (const card of await section.locator("[data-cap-card]").all()) {
    await expect(card).toBeVisible();
    expect(await card.evaluate((element) => (element as HTMLElement).inert)).toBe(false);
  }
});

test("a failed motion chunk leaves the full evidence list accessible", async ({ page, isMobile }) => {
  test.skip(isMobile, "the desktop enhancement failure runs once");
  await page.setViewportSize({ width: 1440, height: 900 });
  const kernel = motionKernel();
  let blocked = 0;
  await page.route(`**/_next/static/chunks/${kernel}`, async (route) => {
    blocked += 1;
    await route.abort();
  });
  await page.goto("/", { waitUntil: "load" });
  await expect.poll(() => blocked, { timeout: 10_000 }).toBeGreaterThan(0);
  const section = page.locator(sectionSelector);
  const cards = section.locator("[data-cap-card]");
  await expect(section).not.toHaveAttribute("data-capabilities-pinned", "true");
  await expect(cards).toHaveCount(5);
  for (let i = 0; i < names.length; i += 1) {
    await expect(cards.nth(i)).toBeVisible();
    await expect(cards.nth(i).locator("a")).toHaveAttribute("href", hrefs[i]);
    expect(await cards.nth(i).evaluate((card) => (card as HTMLElement).inert)).toBe(false);
  }
});

test("slow motion loading never collapses cards while they are in view", async ({ page, isMobile }) => {
  test.skip(isMobile, "the delayed desktop enhancement runs once");
  await page.setViewportSize({ width: 1440, height: 900 });
  const kernel = motionKernel();
  let delivered = false;
  await page.route(`**/_next/static/chunks/${kernel}`, async (route) => {
    await new Promise((resolve) => setTimeout(resolve, 2_500));
    await route.continue();
    delivered = true;
  });
  await page.goto("/", { waitUntil: "domcontentloaded" });
  const section = page.locator(sectionSelector);
  await expect(section).toBeVisible();
  await section.evaluate((element) => {
    document.documentElement.style.scrollBehavior = "auto";
    window.scrollTo(0, element.getBoundingClientRect().top + window.scrollY + 200);
  });
  const first = section.locator("[data-cap-card]").first();
  const before = (await first.boundingBox())!.y;
  await expect.poll(() => delivered, { timeout: 12_000 }).toBe(true);
  await page.waitForTimeout(500); // allow the delayed module to execute
  await expect(section).not.toHaveAttribute("data-capabilities-pinned", "true");
  await expect(first).toBeVisible();
  expect(Math.abs((await first.boundingBox())!.y - before)).toBeLessThan(5);
  await page.evaluate(() => window.scrollTo({ top: 0, behavior: "instant" }));
  await expect(section).toHaveAttribute("data-capabilities-pinned", "true", { timeout: 10_000 });
});

test("a capability pin is cleaned up on navigation", async ({ page, isMobile }) => {
  test.skip(isMobile, "the desktop route lifecycle runs once");
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/", { waitUntil: "load" });
  const section = page.locator(sectionSelector);
  await expect(section).toHaveAttribute("data-capabilities-pinned", "true", { timeout: 15_000 });
  await scrollPin(page, 0.1);
  await section.locator("[data-cap-card]").first().getByRole("link", { name: "View the case study" }).click();
  await expect(page).toHaveURL(/\/work\/janjua-sports-ecommerce/);
  await expect(page.locator(sectionSelector)).toHaveCount(0);
  await expect(page.locator(".pin-spacer")).toHaveCount(0);
});

test("capability controls and every active card have zero axe violations", async ({ page, isMobile }) => {
  const width = isMobile ? 390 : 1440;
  const height = isMobile ? 844 : 900;
  await page.setViewportSize({ width, height });
  await page.goto("/", { waitUntil: "load" });
  const section = page.locator(sectionSelector);
  await expect(section).toHaveAttribute("data-capabilities-pinned", "true", { timeout: 15_000 });
  for (let index = 0; index < names.length; index += 1) {
    await scrollPin(page, (index + 0.25) / 5);
    await expect(section.locator("[data-cap-counter]")).toHaveText(`${String(index + 1).padStart(2, "0")} / 05`);
    const results = await new AxeBuilder({ page }).include(sectionSelector).withTags(axeTags).analyze();
    expect(results.violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.html).join(" | ")}`), names[index]).toEqual([]);
  }
});
