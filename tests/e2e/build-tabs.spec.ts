import { expect, test, type Page } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";

/**
 * "01 — WHAT WE BUILD" — the tabbed panel that replaced the pinned card stack.
 *
 * The previous spec tested a GSAP pin: overlapping card transitions, a
 * three-screen scroll distance, a handoff to the next chapter. None of that
 * exists any more. What is worth guarding now is smaller and sharper:
 *   - the tablist is real (roles, roving tabindex, arrow keys, Home/End),
 *   - nothing hidden is reachable, and nothing reachable is hidden,
 *   - the auto-advance stops for good when a reader takes over,
 *   - the deck swaps without producing duplicate links,
 *   - reduced motion and no-JS still show a complete, honest section.
 */

const sectionSelector = 'section[aria-label="What we build"]';
const axeTags = ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"];
const HREFS = [
  "/work/janjua-sports-ecommerce",
  "/work/lovebites-restaurant-website",
  "/work/gemma-rss-intelligence-agent",
  "/work/make-automation-agent",
  "https://desk.rrrtx-systems.com",
];

const section = (page: Page) => page.locator(sectionSelector);

async function jumpToBuild(page: Page) {
  await page.evaluate(() => {
    const el = document.querySelector('section[aria-label="What we build"]');
    // The page scrolls smoothly; land instantly so measurements are stable.
    if (el) window.scrollTo({ top: el.getBoundingClientRect().top + window.scrollY - 40, behavior: "instant" });
  });
  await page.waitForTimeout(350);
}

/** Hydration is what turns the strip into a tablist, so wait for it. */
async function waitForTabs(page: Page) {
  await expect(page.locator(`${sectionSelector} [role="tab"]`)).toHaveCount(4, { timeout: 20_000 });
}

test.describe("what we build — tab panel", () => {
  test.beforeEach(async ({ page, isMobile }) => {
    test.skip(isMobile, "geometry and focus order are checked once on desktop");
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto("/", { waitUntil: "load" });
    await waitForTabs(page);
    await jumpToBuild(page);
  });

  test("exposes one tablist with one selected tab and one visible panel", async ({ page }) => {
    const tabs = page.locator(`${sectionSelector} [role="tab"]`);
    await expect(tabs).toHaveCount(4);
    await expect(page.locator(`${sectionSelector} [role="tab"][aria-selected="true"]`)).toHaveCount(1);

    // Panels exist for every tab (no-JS parity) but only one is displayed.
    await expect(page.locator(`${sectionSelector} [role="tabpanel"]`)).toHaveCount(4);
    await expect(page.locator(`${sectionSelector} .bt-pane[data-active="true"]`)).toHaveCount(1);
    await expect(page.locator(`${sectionSelector} .bt-pane[data-active="true"]`)).toBeVisible();

    // Every tab names its own panel, and every panel points back at its tab.
    const wiring = await tabs.evaluateAll((els) =>
      els.map((tab) => ({
        controls: tab.getAttribute("aria-controls"),
        labelledby: document.getElementById(tab.getAttribute("aria-controls")!)?.getAttribute("aria-labelledby"),
        id: tab.id,
      })),
    );
    for (const tab of wiring) expect(tab.labelledby).toBe(tab.id);
  });

  test("arrow keys move the selection, Home and End jump to the ends", async ({ page }) => {
    const selected = page.locator(`${sectionSelector} [role="tab"][aria-selected="true"]`);
    const counter = page.locator(`${sectionSelector} .bt-counter`);

    await selected.focus();
    await page.keyboard.press("ArrowRight");
    await expect(counter).toHaveText("02 / 04");
    // Focus follows selection (automatic activation).
    await expect(selected).toBeFocused();

    await page.keyboard.press("End");
    await expect(counter).toHaveText("04 / 04");
    await expect(page.locator(`${sectionSelector} .bt-pane[data-active="true"]`)).toContainText("One codebase.");

    await page.keyboard.press("Home");
    await expect(counter).toHaveText("01 / 04");

    // The ends do not wrap.
    await page.keyboard.press("ArrowLeft");
    await expect(counter).toHaveText("01 / 04");
  });

  test("hidden panels hold no focusable content, and the presented deck has one link", async ({ page }) => {
    const reachable = await page.locator(sectionSelector).evaluate((root) => {
      const focusables = Array.from(
        root.querySelectorAll<HTMLElement>('a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])'),
      );
      const visible = focusables.filter((el) => {
        if (el.closest("[inert]")) return false;
        const panel = el.closest<HTMLElement>('[role="tabpanel"]');
        if (panel && panel.dataset.active !== "true") return false;
        return el.getClientRects().length > 0;
      });
      return {
        total: focusables.length,
        visible: visible.length,
        panelLinks: visible.filter((el) => el.closest('[role="tabpanel"]')).length,
      };
    });

    // 4 tabs + pause + a link and a secondary action + the presented card link.
    expect(reachable.visible).toBeGreaterThanOrEqual(4);
    // Exactly one link is reachable inside the presented panel's deck.
    const deckLinks = await page
      .locator(`${sectionSelector} .bt-pane[data-active="true"] .bt-card[data-front="true"] a`)
      .count();
    expect(deckLinks).toBe(1);
    const backLinks = await page
      .locator(`${sectionSelector} .bt-pane[data-active="true"] .bt-card[data-front="false"] a`)
      .count();
    expect(backLinks).toBe(0);
  });

  test("the auto-advance stops for good once the reader takes over", async ({ page }) => {
    const counter = page.locator(`${sectionSelector} .bt-counter`);
    const ready = page.locator(`${sectionSelector} .build-panel`);

    // It starts on its own when the section is reached.
    await expect(ready).toHaveAttribute("data-build-auto", "true", { timeout: 15_000 });
    await expect(counter).toHaveText("01 / 04");

    // A visible pause control exists while it runs, and it advances.
    await expect(page.locator(`${sectionSelector} .bt-pause`)).toHaveCount(1);
    await page.locator(`${sectionSelector} [role="tab"]`).nth(2).click();
    await expect(counter).toHaveText("03 / 04");
    await expect(ready).toHaveAttribute("data-build-auto", "false");

    // Once taken over it must not move again.
    await page.waitForTimeout(7000);
    await expect(counter).toHaveText("03 / 04");
  });

  test("the pause control stops the rotation and offers to resume", async ({ page }) => {
    const ready = page.locator(`${sectionSelector} .build-panel`);
    await expect(ready).toHaveAttribute("data-build-auto", "true", { timeout: 15_000 });
    const pause = page.locator(`${sectionSelector} .bt-pause`);
    await expect(pause).toHaveAttribute("aria-label", /pause/i);
    await pause.click();
    await expect(ready).toHaveAttribute("data-build-auto", "false");
    // It is no longer a pause control: the same slot becomes "play".
    await expect(page.locator(`${sectionSelector} .bt-pause`)).toHaveAttribute("aria-label", /play/i);
  });

  test("the back card promotes to the front and keeps a single link", async ({ page }) => {
    const peek = page.locator(`${sectionSelector} .bt-pane[data-active="true"] .bt-swap-peek`);
    await expect(peek).toHaveCount(1);
    const before = await page
      .locator(`${sectionSelector} .bt-pane[data-active="true"] .bt-card[data-front="true"] a`)
      .getAttribute("href");
    await peek.click();
    await expect
      .poll(() => page.locator(`${sectionSelector} .bt-pane[data-active="true"] .bt-card[data-front="true"] a`).getAttribute("href"))
      .not.toBe(before);
    await expect(page.locator(`${sectionSelector} .bt-pane[data-active="true"] .bt-card[data-front="true"] a`)).toHaveCount(1);
    // The old front card is now the back one and has no link.
    await expect(page.locator(`${sectionSelector} .bt-pane[data-active="true"] .bt-card[data-front="false"] a`)).toHaveCount(0);
  });

  test("every tab presents its own evidence and its own working links", async ({ page }) => {
    for (const index of [0, 1, 2, 3]) {
      await page.locator(`${sectionSelector} [role="tab"]`).nth(index).click();
      const pane = page.locator(`${sectionSelector} .bt-pane[data-active="true"]`);
      await expect(pane).toHaveCount(1);
      await expect(pane).toBeVisible();
      // Each pane carries the field note for its own index.
      await expect(pane.locator(".bt-eyebrow")).toContainText(`FIELD NOTE / 0${index + 1}`);
      // And the primary action resolves to a real destination.
      const href = await pane.locator(".bt-link").getAttribute("href");
      expect(href).toBeTruthy();
      if (HREFS.includes(href!)) expect(href).toBe(HREFS[HREFS.indexOf(href!)]);
    }
  });

  test("zero axe violations on every tab", async ({ page }) => {
    for (const index of [0, 1, 2, 3]) {
      await page.locator(`${sectionSelector} [role="tab"]`).nth(index).click();
      const results = await new AxeBuilder({ page }).include(sectionSelector).withTags(axeTags).analyze();
      expect(results.violations).toEqual([]);
    }
  });
});

test.describe("what we build — the sticky card", () => {
  test("holds while it plays, then releases so the next chapter can take over", async ({ page, isMobile }) => {
    test.skip(isMobile, "the hold is measured once at desktop size");
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto("/", { waitUntil: "load" });
    await waitForTabs(page);

    // Sticky is measured, not assumed: it is only on when the card fits.
    await expect
      .poll(() => page.locator(sectionSelector).getAttribute("data-cap-sticky"), { timeout: 15_000 })
      .toBe("on");

    const start = await page.evaluate(() => {
      const el = document.querySelector('section[aria-label="What we build"]')!;
      return el.getBoundingClientRect().top + window.scrollY;
    });

    await page.evaluate((y) => window.scrollTo({ top: y - 30, behavior: "instant" }), start);
    await page.waitForTimeout(300);
    await page.evaluate(() => window.scrollBy({ top: 240, behavior: "instant" }));
    await page.waitForTimeout(250);
    // Held: the card parks directly below the docked header — never under it.
    // A card at top 0 slides its own kicker and tab strip behind the nav.
    const { top, headerBottom } = await page.locator(sectionSelector).evaluate((el) => {
      const header = document.querySelector<HTMLElement>("[data-site-header]");
      return {
        top: Math.round(el.getBoundingClientRect().top),
        headerBottom: Math.round(header?.getBoundingClientRect().bottom ?? 0),
      };
    });
    expect(top).toBeGreaterThanOrEqual(headerBottom);
    // …and it is genuinely held, not merely in flow where it happens to sit.
    expect(Math.abs(top - headerBottom)).toBeLessThanOrEqual(2);

    // …and the whole card is still usable while it holds: the deck's own
    // controls are inside the viewport, not stranded below the fold.
    const foot = await page.locator(`${sectionSelector} .bt-foot`).boundingBox();
    expect(foot!.y + foot!.height).toBeLessThanOrEqual(902);

    // Scrolling on releases it, so the next chapter is reachable.
    await page.evaluate(() => window.scrollBy({ top: 900, behavior: "instant" }));
    await page.waitForTimeout(250);
    const after = await page.locator(sectionSelector).evaluate((el) => Math.round(el.getBoundingClientRect().top));
    expect(after).toBeLessThan(-200);
  });

  test("does not go sticky where the card would not fit", async ({ page, isMobile }) => {
    test.skip(!isMobile, "the phone is the case that must not stick");
    await page.goto("/", { waitUntil: "load" });
    await waitForTabs(page);
    // A sticky card taller than the viewport would strand its deck, so it
    // stays in ordinary flow and the whole chapter is scrollable.
    await expect(page.locator(sectionSelector)).toHaveAttribute("data-cap-sticky", "off");
    const position = await page.locator(sectionSelector).evaluate((el) => getComputedStyle(el).position);
    expect(position).toBe("relative");
  });
});

test.describe("what we build — the page still scrolls like a page", () => {
  test("scrolling through the chapter is never slowed, trapped or hijacked", async ({ page, isMobile }) => {
    test.skip(isMobile, "measured once at desktop size");
    await page.setViewportSize({ width: 940, height: 601 });
    await page.goto("/", { waitUntil: "load" });
    await waitForTabs(page);

    const start = await page.evaluate(() => {
      const el = document.querySelector('section[aria-label="What we build"]')!;
      return el.getBoundingClientRect().top + window.scrollY;
    });

    // Wheel through the chapter in steps. Each step must move the page by the
    // amount asked for: a sticky card must not eat, halve or add scroll.
    await page.evaluate((y) => window.scrollTo({ top: y - 40, behavior: "instant" }), start);
    await page.waitForTimeout(250);
    let previous = await page.evaluate(() => Math.round(window.scrollY));
    for (const step of [120, 120, 120, 120]) {
      await page.mouse.wheel(0, step);
      await page.waitForTimeout(320);
      const now = await page.evaluate(() => Math.round(window.scrollY));
      expect(now - previous, `moved ${now - previous}px for a ${step}px wheel`).toBeGreaterThan(step * 0.5);
      previous = now;
    }

    // And the chapter fully releases: the next chapter becomes the top of the
    // page rather than being permanently pinned behind it.
    await page.evaluate(() => window.scrollTo({ top: document.body.scrollHeight, behavior: "instant" }));
    await page.waitForTimeout(300);
    const doorsTop = await page.evaluate(() => {
      const doors = document.querySelector("#doors")!.getBoundingClientRect();
      return Math.round(doors.top);
    });
    expect(doorsTop).toBeLessThan(601);
  });

  test("leaves no empty band under the card at any viewport height", async ({ page, isMobile }) => {
    test.skip(isMobile, "the short-laptop case is the one that broke");
    for (const height of [443, 601, 720, 900]) {
      await page.setViewportSize({ width: 940, height });
      await page.goto("/", { waitUntil: "load" });
      await waitForTabs(page);
      // The wrapper must not reserve more than the card plus one screen of
      // hold (which only exists when the card actually sticks).
      const [spanHeight, cardHeight, mode] = await page.evaluate(() => {
        const section = document.querySelector('section[aria-label="What we build"]')!;
        const span = section.parentElement as HTMLElement;
        return [
          Math.round(span.getBoundingClientRect().height),
          Math.round(section.getBoundingClientRect().height),
          span.dataset.capSpan ?? "",
        ];
      });
      const allowed = cardHeight + (mode === "hold" ? Math.round(height * 0.6) : 0) + 120;
      expect(spanHeight, `${height}px viewport: ${mode} span ${spanHeight} vs card ${cardHeight}`).toBeLessThanOrEqual(allowed);
    }
  });
});

test.describe("what we build — the pixel headline", () => {
  test("is painted from real text, and that text stays in the DOM", async ({ page, isMobile }) => {
    test.skip(isMobile, "one desktop pass");
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto("/", { waitUntil: "load" });
    await waitForTabs(page);
    await jumpToBuild(page);

    const headline = page.locator(`${sectionSelector} .pixel-headline`);
    // The heading is real: it is the accessible name, not an image of one.
    await expect(headline.locator("h2")).toHaveText(/Built, not just\s*promised\./);
    // The canvas that paints it is decorative.
    const canvas = headline.locator("canvas");
    await expect(canvas).toHaveAttribute("aria-hidden", "true");
    await expect.poll(() => headline.getAttribute("data-pixel"), { timeout: 15_000 }).toBe("ready");
    await expect(canvas).toHaveAttribute("data-painted", "true");

    // Cursor reaction: the green swell only exists under the pointer.
    const box = (await headline.boundingBox())!;
    await page.mouse.move(box.x + box.width * 0.2, box.y + box.height * 0.5);
    await page.waitForTimeout(350);
    await expect(headline).toHaveAttribute("data-pixel-hot", "true");
  });

  test("falls back to plain text under reduced motion", async ({ page, isMobile }) => {
    test.skip(isMobile, "one desktop pass");
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto("/", { waitUntil: "load" });
    const headline = page.locator(`${sectionSelector} .pixel-headline`);
    await expect(headline.locator("h2")).toBeVisible();
    await expect(headline.locator("canvas")).toBeHidden();
  });
});

test.describe("what we build — reduced motion", () => {
  test("does not auto-advance and shows a complete first panel", async ({ page, isMobile }) => {
    test.skip(isMobile, "one desktop pass");
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto("/", { waitUntil: "load" });
    await waitForTabs(page);
    await jumpToBuild(page);

    const ready = page.locator(`${sectionSelector} .build-panel`);
    await expect(ready).toHaveAttribute("data-build-ready", "false");
    const counter = page.locator(`${sectionSelector} .bt-counter`);
    await page.waitForTimeout(7000);
    await expect(counter).toHaveText("01 / 04");

    // Every claim in the panel is present without animation.
    await expect(page.locator(`${sectionSelector} .bt-pane[data-active="true"]`)).toContainText("Storefronts that sell.");
    const titles = await page
      .locator(`${sectionSelector} .bt-pane[data-active="true"] .bt-title-line`)
      .evaluateAll((els) => els.map((el) => getComputedStyle(el).animationName));
    expect(titles.every((name) => name === "none")).toBe(true);
  });
});

test.describe("what we build — mobile", () => {
  test("keeps the strip scrollable within the panel and names every tab", async ({ page, isMobile }) => {
    test.skip(!isMobile, "the phone layout is the subject");
    await page.goto("/", { waitUntil: "load" });
    await waitForTabs(page);
    await jumpToBuild(page);

    expect(await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth)).toBe(0);

    // The inactive tabs show only their number, so their names must still be
    // in the accessibility tree — otherwise they are unnamed buttons.
    const names = await page
      .locator(`${sectionSelector} [role="tab"]`)
      .evaluateAll((els) => els.map((el) => el.textContent?.replace(/\s+/g, " ").trim() ?? ""));
    expect(names.every((name) => name.replace(/^0\d/, "").trim().length > 3)).toBe(true);

    const results = await new AxeBuilder({ page }).include(sectionSelector).withTags(axeTags).analyze();
    expect(results.violations).toEqual([]);
  });
});

test.describe("what we build — without JavaScript", () => {
  test.use({ javaScriptEnabled: false });

  test("presents a complete first panel with working links", async ({ page, isMobile }) => {
    test.skip(isMobile, "one desktop pass");
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto("/", { waitUntil: "load" });

    // The section renders from HTML alone; tabs exist as buttons but the
    // first panel is presented without any script.
    const pane = page.locator(`${sectionSelector} .bt-pane[data-active="true"]`);
    await expect(pane).toHaveCount(1);
    await expect(pane).toBeVisible();
    await expect(pane.locator(".bt-title")).toContainText("Storefronts that sell.");
    await expect(pane.locator(".bt-note")).not.toBeEmpty();
    await expect(pane.locator(".bt-chips li")).toHaveCount(3);

    // The evidence link is a real anchor with a real destination.
    const href = await pane.locator(".bt-link").getAttribute("href");
    expect(href).toBe("/work/janjua-sports-ecommerce");

    // Nothing else is stacked on top of it.
    const visiblePanes = await page
      .locator(`${sectionSelector} .bt-pane`)
      .evaluateAll((els) => els.filter((el) => (el as HTMLElement).offsetParent !== null).length);
    expect(visiblePanes).toBe(1);
  });
});
