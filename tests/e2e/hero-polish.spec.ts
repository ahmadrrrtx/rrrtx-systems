import { expect, test } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";
import { readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";

test.use({ trace: "off" });

type SceneObject = {
  type: string;
  renderOrder: number;
  children: SceneObject[];
  scale: { x: number };
  rotation: { y: number };
  position: { x: number; y: number };
  geometry?: { type: string };
  material?: unknown;
};
type VerbEvent = { name: string; time: number };

declare global {
  interface Window {
    __polishVerbs: VerbEvent[];
    __heroTestScene?: SceneObject;
    __heroListeners?: Record<string, Set<EventListenerOrEventListenerObject>>;
  }
}

/** Expose the actual scene only in the browser test, without a production
 * diagnostic loop or a second renderer. */
function instrumentScene() {
  const dir = join(process.cwd(), ".next/static/chunks");
  const name = readdirSync(dir).find((file) => file.endsWith(".js") &&
    readFileSync(join(dir, file), "utf8").includes("Business Bay") &&
    readFileSync(join(dir, file), "utf8").includes("hero:motion-pause"));
  expect(name, "deferred scene chunk must exist").toBeTruthy();
  const source = readFileSync(join(dir, name!), "utf8");
  const start = source.indexOf("Business Bay");
  const tail = source.slice(start);
  const render = /([\w$]+)\.render\(([\w$]+),([\w$]+)\),([\w$]+)&&\(\4=!1/;
  const match = tail.match(render);
  expect(match, "first-frame render must be identifiable").toBeTruthy();
  const [, renderer, scene, camera, firstFrame] = match!;
  return {
    name: name!,
    source: source.slice(0, start) + tail.replace(render,
      `(window.__heroTestScene=${scene},${renderer}.render(${scene},${camera})),${firstFrame}&&(${firstFrame}=!1`),
  };
}

const recordVerbs = () => {
  window.__polishVerbs = [];
  window.addEventListener("hero:verb", (event) => {
    window.__polishVerbs.push({ name: (event as CustomEvent<string>).detail, time: performance.now() });
  });
};

test("raycast mark hover reacts and a debounced click turns it without undoing a manual pause", async ({ page, isMobile }) => {
  test.skip(isMobile, "the raw Three scene is intentionally gated to fine pointers");
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.addInitScript(recordVerbs);
  const chunk = instrumentScene();
  await page.route(`**/_next/static/chunks/${chunk.name}`, (route) =>
    route.fulfill({ status: 200, contentType: "application/javascript", body: chunk.source }));
  await page.goto("/", { waitUntil: "load" });
  const stage = page.locator("[data-hero-stage]");
  await expect(stage.locator(".hero-scene-layer")).toHaveClass(/is-live/, { timeout: 15_000 });
  await stage.getByRole("button", { name: "Pause hero animation" }).click();
  await expect(stage.getByRole("button", { name: "Resume hero animation" })).toHaveAttribute("aria-pressed", "true");

  const box = (await stage.boundingBox())!;
  let mark: { x: number; y: number } | undefined;
  for (const y of [0.25, 0.35, 0.45, 0.55, 0.65, 0.75]) {
    for (const x of [0.25, 0.35, 0.45, 0.55, 0.65]) {
      const point = { x: box.x + box.width * x, y: box.y + box.height * y };
      await page.mouse.move(point.x, point.y);
      if (await stage.evaluate((el) => el.style.cursor) === "pointer") { mark = point; break; }
    }
    if (mark) break;
  }
  expect(mark, "raycast should find the exposed R, not just the card planes").toBeTruthy();
  const sceneState = () => page.evaluate(() => {
    const root = window.__heroTestScene!.children.find((object) => object.type === "Group")!;
    const core = root.children.find((object) => object.children.some((child) => child.geometry?.type === "ExtrudeGeometry"))!;
    const mesh = core.children.find((child) => child.geometry?.type === "ExtrudeGeometry")!;
    const side = (mesh.material as Array<{ emissiveIntensity: number }>)[1];
    const orbit = root.children.find((object) => object.renderOrder === 21)!;
    return { scale: core.scale.x, emission: side.emissiveIntensity, rotation: core.rotation.y, orbit: [orbit.position.x, orbit.position.y] };
  });
  const before = await sceneState();
  expect(before.scale).toBeCloseTo(1.03, 3);
  expect(before.emission).toBeGreaterThan(0);
  await page.evaluate(() => { window.__polishVerbs = []; });
  await page.mouse.click(mark!.x, mark!.y);
  await expect(stage).toHaveAttribute("data-hero-activating", "true");
  // A second intentional activation within 1.2s must not queue another turn.
  await stage.getByRole("button", { name: "Animate the hero mark" }).focus();
  await page.keyboard.press("Enter");
  await page.waitForTimeout(500);
  const turning = await sceneState();
  expect(turning.rotation).toBeGreaterThan(before.rotation + 1.5);
  expect(turning.orbit).toEqual(before.orbit);
  await page.waitForTimeout(250);
  const events = await page.evaluate(() => window.__polishVerbs);
  expect(events.map((event) => event.name)).toEqual(["answer", "book", "sell"]);
  expect(events[1].time - events[0].time).toBeGreaterThanOrEqual(250);
  expect(events[2].time - events[1].time).toBeGreaterThanOrEqual(250);
  await expect(stage).toHaveAttribute("data-hero-motion-paused", "true");
  await expect(stage).not.toHaveAttribute("data-hero-activating", "true", { timeout: 2000 });

  // The card's own connector and headline verb respond to its raycast hover.
  await page.evaluate(() => { window.__polishVerbs = []; });
  await page.mouse.move(box.x + box.width * 0.05, box.y + box.height * 0.25);
  await expect.poll(() => page.evaluate(() => window.__polishVerbs.map((event) => event.name))).toContain("answer");
  const connectorColors = await page.evaluate(() => {
    const root = window.__heroTestScene!.children.find((object) => object.type === "Group")!;
    return root.children.filter((object) => object.geometry?.type === "TubeGeometry")
      .map((object) => (object.material as { color: { getHex: () => number } }).color.getHex());
  });
  expect(connectorColors[0]).toBe(0x0b7a55);
});

test("touch can activate the approved layered R while paused, without extra queued bursts", async ({ page, isMobile }) => {
  test.skip(!isMobile, "the lightweight layered path is for coarse/touch pointers");
  await page.setViewportSize({ width: 390, height: 844 });
  await page.addInitScript(recordVerbs);
  await page.goto("/", { waitUntil: "load" });
  const stage = page.locator("[data-hero-stage]");
  await expect(stage.locator("[data-hero-fallback-layers]")).toHaveCount(1, { timeout: 15_000 });
  await stage.scrollIntoViewIfNeeded();
  const pause = stage.getByRole("button", { name: "Pause hero animation" });
  await expect(pause).toHaveCSS("opacity", "1");
  await pause.tap();
  await expect(stage.getByRole("button", { name: "Resume hero animation" })).toHaveAttribute("aria-pressed", "true");
  await page.evaluate(() => { window.__polishVerbs = []; });
  const box = (await stage.boundingBox())!;
  const point = { x: box.x + box.width * 0.47, y: box.y + box.height * 0.53 };
  await page.touchscreen.tap(point.x, point.y);
  await page.touchscreen.tap(point.x, point.y);
  await expect(stage).toHaveAttribute("data-hero-activating", "true");
  await expect(stage.locator(".hero-fallback-base")).toHaveCSS("animation-name", "hero-mark-turn");
  await page.waitForTimeout(700);
  expect(await page.evaluate(() => window.__polishVerbs.map((event) => event.name))).toEqual(["answer", "book", "sell"]);
  await expect(stage).toHaveAttribute("data-hero-motion-paused", "true");
  await expect(stage).not.toHaveAttribute("data-hero-activating", "true", { timeout: 2000 });
});

test("a touch hold freezes the automatic poster loops and pointer-cancel releases only the hold", async ({ page, isMobile }) => {
  test.skip(!isMobile, "touch-hold behavior requires the coarse poster path");
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/", { waitUntil: "load" });
  const stage = page.locator("[data-hero-stage]");
  await expect(stage.locator("[data-hero-fallback-layers]")).toHaveCount(1, { timeout: 15_000 });
  await stage.scrollIntoViewIfNeeded();
  await stage.dispatchEvent("pointerdown", { pointerId: 17, pointerType: "touch", bubbles: true });
  await expect(stage).toHaveAttribute("data-hero-interaction-hold", "true");
  const card = stage.locator(".hero-fallback-left");
  const held = await card.evaluate((element) => getComputedStyle(element).transform);
  await page.waitForTimeout(400);
  expect(await card.evaluate((element) => getComputedStyle(element).transform)).toBe(held);
  await page.evaluate(() => window.dispatchEvent(new PointerEvent("pointercancel", { pointerId: 17, pointerType: "touch" })));
  await expect(stage).not.toHaveAttribute("data-hero-interaction-hold", "true");
  await expect.poll(() => card.evaluate((element) => getComputedStyle(element).transform)).not.toBe(held);
  await expect(stage.getByRole("button", { name: "Pause hero animation" })).toHaveAttribute("aria-pressed", "false");
});

test("a failed optional interaction chunk leaves a still, controllable poster", async ({ page, isMobile }) => {
  test.skip(!isMobile, "the layered poster provides the lightweight failure path");
  await page.setViewportSize({ width: 390, height: 844 });
  const dir = join(process.cwd(), ".next/static/chunks");
  const chunk = readdirSync(dir).find((file) => file.endsWith(".js") &&
    readFileSync(join(dir, file), "utf8").includes("heroAmbientReady"));
  expect(chunk, "the optional interaction chunk must exist").toBeTruthy();
  let blocked = 0;
  await page.route(`**/_next/static/chunks/${chunk}`, (route) => { blocked++; return route.abort(); });
  await page.goto("/", { waitUntil: "load" });
  const stage = page.locator("[data-hero-stage]");
  await expect(stage.locator("[data-hero-fallback-layers]")).toHaveCount(1, { timeout: 15_000 });
  await expect.poll(() => blocked).toBeGreaterThan(0);
  await expect(stage).not.toHaveAttribute("data-hero-ambient-ready", "true");
  const card = stage.locator(".hero-fallback-left");
  const still = await card.evaluate((element) => getComputedStyle(element).transform);
  await page.waitForTimeout(500);
  expect(await card.evaluate((element) => getComputedStyle(element).transform)).toBe(still);
  await stage.getByRole("button", { name: "Pause hero animation" }).click();
  await expect(stage.getByRole("button", { name: "Resume hero animation" })).toHaveAttribute("aria-pressed", "true");
});

for (const width of [390, 768, 810, 1024, 1440]) {
  test(`the hero has no horizontal page overflow at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 });
    await page.goto("/", { waitUntil: "load" });
    await expect(page.locator("[data-live-system-poster]")).toBeAttached();
    const size = await page.evaluate(() => ({ scroll: document.documentElement.scrollWidth, viewport: document.documentElement.clientWidth }));
    expect(size.scroll).toBeLessThanOrEqual(size.viewport);
  });
}

for (const fallback of ["reduced motion", "save data"] as const) {
  test(`${fallback} leaves the approved poster and outline static`, async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    if (fallback === "reduced motion") await page.emulateMedia({ reducedMotion: "reduce" });
    else await page.addInitScript(() => {
      Object.defineProperty(navigator, "connection", { value: { saveData: true }, configurable: true });
    });
    await page.goto("/", { waitUntil: "load" });
    const stage = page.locator("[data-hero-stage]");
    await expect(stage.locator("[data-live-system-poster]")).toBeVisible();
    await expect(stage.locator(".hero-ambient-dots")).toBeHidden();
    await expect(stage.locator("[data-hero-motion-toggle]")).toBeHidden();
    const outline = page.locator("[data-hero-outline]");
    const initial = await outline.evaluate((element) => getComputedStyle(element).transform);
    const box = (await stage.boundingBox())!;
    await page.mouse.move(box.x + 20, box.y + 20);
    await page.evaluate(() => window.scrollTo(0, 150));
    await page.waitForTimeout(500);
    expect(await outline.evaluate((element) => getComputedStyle(element).transform)).toBe(initial);
    await expect(stage.locator("canvas")).toHaveCount(0);
    await expect(stage.locator("[data-hero-fallback-layers]")).toHaveCount(0);
  });
}

test("changing save-data live restores a static poster and preserves the manual pause", async ({ page, isMobile }) => {
  await page.setViewportSize({ width: isMobile ? 390 : 1440, height: isMobile ? 844 : 900 });
  await page.addInitScript(() => {
    const connection = Object.assign(new EventTarget(), { saveData: false });
    Object.defineProperty(navigator, "connection", { value: connection, configurable: true });
  });
  await page.goto("/", { waitUntil: "load" });
  const stage = page.locator("[data-hero-stage]");
  if (isMobile) await expect(stage.locator("[data-hero-fallback-layers]")).toHaveCount(1, { timeout: 15_000 });
  else await expect(stage.locator(".hero-scene-layer")).toHaveClass(/is-live/, { timeout: 15_000 });
  await stage.getByRole("button", { name: "Pause hero animation" }).click();
  await page.evaluate(() => {
    const connection = (navigator as Navigator & { connection: EventTarget & { saveData: boolean } }).connection;
    connection.saveData = true;
    connection.dispatchEvent(new Event("change"));
  });
  await expect(stage).toHaveClass(/is-save-data/);
  await expect(stage.locator("[data-live-system-poster]")).toBeVisible();
  await expect(stage.locator("canvas")).toHaveCount(0);
  await expect(stage.locator("[data-hero-motion-toggle]")).toBeHidden();
  await page.evaluate(() => {
    const connection = (navigator as Navigator & { connection: EventTarget & { saveData: boolean } }).connection;
    connection.saveData = false;
    connection.dispatchEvent(new Event("change"));
  });
  if (isMobile) await expect(stage.locator("[data-hero-fallback-layers]")).toHaveCount(1, { timeout: 15_000 });
  else await expect(stage.locator(".hero-scene-layer")).toHaveClass(/is-live/, { timeout: 15_000 });
  await expect(stage.getByRole("button", { name: "Resume hero animation" })).toHaveAttribute("aria-pressed", "true");
});

test("route teardown cancels pending activation and releases hero listeners", async ({ page, isMobile }) => {
  await page.setViewportSize({ width: isMobile ? 390 : 1440, height: isMobile ? 844 : 900 });
  await page.addInitScript(() => {
    window.__polishVerbs = [];
    const add = window.addEventListener.bind(window);
    const remove = window.removeEventListener.bind(window);
    add("hero:verb", (event) => window.__polishVerbs.push({ name: (event as CustomEvent<string>).detail, time: performance.now() }));
    const tracked = new Set(["hero:request-activation", "hero:interaction-hold", "hero:activate", "hero:cancel-activation"]);
    window.__heroListeners = {};
    window.addEventListener = function (type: string, listener: EventListenerOrEventListenerObject | null, options?: boolean | AddEventListenerOptions) {
      if (!listener) return;
      if (tracked.has(type)) (window.__heroListeners![type] ??= new Set()).add(listener);
      return add(type, listener, options);
    } as typeof window.addEventListener;
    window.removeEventListener = function (type: string, listener: EventListenerOrEventListenerObject | null, options?: boolean | EventListenerOptions) {
      if (!listener) return;
      window.__heroListeners![type]?.delete(listener);
      return remove(type, listener, options);
    } as typeof window.removeEventListener;
  });
  await page.goto("/", { waitUntil: "load" });
  const stage = page.locator("[data-hero-stage]");
  if (isMobile) await expect(stage.locator("[data-hero-fallback-layers]")).toHaveCount(1, { timeout: 15_000 });
  else await expect(stage.locator(".hero-scene-layer")).toHaveClass(/is-live/, { timeout: 15_000 });
  const animate = stage.getByRole("button", { name: "Animate the hero mark" });
  await animate.focus();
  await page.evaluate(() => { window.__polishVerbs = []; });
  await page.keyboard.press("Enter");
  await expect(stage).toHaveAttribute("data-hero-activating", "true");
  await page.getByRole("link", { name: "See the work" }).click();
  await expect(page).toHaveURL(/\/work\/?$/);
  await expect(stage).toHaveCount(0);
  const atUnmount = await page.evaluate(() => window.__polishVerbs.length);
  await page.waitForTimeout(750);
  expect(await page.evaluate(() => window.__polishVerbs.length)).toBe(atUnmount);
  expect(await page.evaluate(() => Object.values(window.__heroListeners ?? {}).reduce((sum, listeners) => sum + listeners.size, 0))).toBe(0);
});

test("keyboard users can find and operate PAUSE and PLAY", async ({ page, isMobile }) => {
  await page.setViewportSize({ width: isMobile ? 390 : 1440, height: isMobile ? 844 : 900 });
  await page.goto("/", { waitUntil: "load" });
  const stage = page.locator("[data-hero-stage]");
  if (isMobile) await expect(stage.locator("[data-hero-fallback-layers]")).toHaveCount(1, { timeout: 15_000 });
  else await expect(stage.locator(".hero-scene-layer")).toHaveClass(/is-live/, { timeout: 15_000 });
  const button = stage.locator("[data-hero-motion-toggle]");
  let found = false;
  for (let i = 0; i < 30; i++) {
    await page.keyboard.press("Tab");
    if (await button.evaluate((element) => document.activeElement === element)) { found = true; break; }
  }
  expect(found, "the toggle must remain in the ordinary tab order").toBe(true);
  await expect(button).toHaveCSS("opacity", "1");
  await expect(button).toHaveCSS("outline-style", "solid");
  await page.keyboard.press("Space");
  await expect(button).toHaveAttribute("aria-pressed", "true");
  await expect(button).toHaveAccessibleName("Resume hero animation");
  await expect(button).toHaveText("PLAY");
  await page.keyboard.press("Space");
  await expect(button).toHaveAttribute("aria-pressed", "false");
  await expect(button).toHaveText("PAUSE");
});

test("the hero has zero axe violations in its interactive state", async ({ page, isMobile }) => {
  await page.setViewportSize({ width: isMobile ? 390 : 1440, height: isMobile ? 844 : 900 });
  await page.goto("/", { waitUntil: "load" });
  const stage = page.locator("[data-hero-stage]");
  if (isMobile) await expect(stage.locator("[data-hero-fallback-layers]")).toHaveCount(1, { timeout: 15_000 });
  else await expect(stage.locator(".hero-scene-layer")).toHaveClass(/is-live/, { timeout: 15_000 });
  await stage.getByRole("button", { name: "Pause hero animation" }).click();
  const results = await new AxeBuilder({ page }).include('section[aria-label="Introduction"]').analyze();
  expect(results.violations).toEqual([]);
});
