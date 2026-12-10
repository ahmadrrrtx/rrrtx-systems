import { expect, test } from "@playwright/test";
import { readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";

/** In the test browser only, expose the scene passed to the existing renderer.
 * This lets us check the actual animated objects without adding production
 * per-frame diagnostics or changing the scene's performance characteristics. */
function instrumentedSceneChunk() {
  const dir = join(process.cwd(), ".next/static/chunks");
  const name = readdirSync(dir).find((file) => {
    if (!file.endsWith(".js")) return false;
    const source = readFileSync(join(dir, file), "utf8");
    return source.includes("Business Bay") && source.includes("hero:motion-pause");
  });
  expect(name, "deferred live scene chunk must exist").toBeTruthy();
  const source = readFileSync(join(dir, name!), "utf8");
  const start = source.indexOf("Business Bay");
  const prefix = source.slice(0, start);
  const tail = source.slice(start);
  const render = /([\w$]+)\.render\(([\w$]+),([\w$]+)\),([\w$]+)&&\(\4=!1/;
  const match = tail.match(render);
  expect(match, "the live scene's first-frame render must be identifiable").toBeTruthy();
  const [, renderer, scene, camera, firstFrame] = match!;
  const patched = tail.replace(render, `(window.__heroTestScene=${scene},${renderer}.render(${scene},${camera})),${firstFrame}&&(${firstFrame}=!1`);
  return { name: name!, source: prefix + patched };
}

type SceneObject = {
  type: string;
  renderOrder: number;
  position: { x: number; y: number; z: number };
  children: SceneObject[];
  geometry?: { type: string };
  material?: { map?: { image?: { width?: number } } };
};

// Trace screencasting itself can trigger the scene's real slow-GPU fallback
// in software Chromium. Verify animation without that measurement overhead;
// representative-device performance remains a separate release gate.
test.use({ trace: "off" });
test("the live R follows the pointer while its cards float and dot orbits; pause freezes all three", async ({ page, isMobile }) => {
  test.skip(isMobile, "the WebGL scene is intentionally gated to a fine pointer");
  await page.setViewportSize({ width: 1440, height: 900 });
  const chunk = instrumentedSceneChunk();
  await page.route(`**/_next/static/chunks/${chunk.name}`, (route) =>
    route.fulfill({ status: 200, contentType: "application/javascript", body: chunk.source }));
  await page.goto("/", { waitUntil: "load" });
  const stage = page.locator("[data-hero-stage]");
  await expect(stage.locator(".hero-scene-layer")).toHaveClass(/is-live/, { timeout: 15_000 });
  await page.waitForFunction(() => Boolean((window as unknown as { __heroTestScene?: SceneObject }).__heroTestScene));

  const snapshot = () => page.evaluate(() => {
    const scene = (window as unknown as { __heroTestScene: SceneObject }).__heroTestScene;
    const root = scene.children.find((object) => object.type === "Group")!;
    const core = root.children.find((object) => object.children.some((child) => child.geometry?.type === "ExtrudeGeometry"))!;
    const orbit = root.children.find((object) => object.renderOrder === 21)!;
    const cards = root.children.filter((object) => object.material?.map?.image?.width === 512);
    return { coreX: core.position.x, coreY: core.position.y, orbit: [orbit.position.x, orbit.position.y], cards: cards.map((card) => card.position.y) };
  });

  const before = await snapshot();
  expect(before.cards).toHaveLength(3);
  // Software WebGL can produce fewer frames in a fixed 450ms window. Keep
  // the original movement thresholds, but wait for actual frame progress.
  await expect.poll(async () => {
    const after = await snapshot();
    return Math.hypot(after.orbit[0] - before.orbit[0], after.orbit[1] - before.orbit[1]);
  }, { timeout: 8_000 }).toBeGreaterThan(0.05);
  for (let i = 0; i < 3; i += 1) {
    await expect.poll(async () => Math.abs((await snapshot()).cards[i] - before.cards[i]), { timeout: 8_000 }).toBeGreaterThan(0.0001);
  }

  const box = (await stage.boundingBox())!;
  await page.mouse.move(box.x + box.width * 0.2, box.y + box.height * 0.5);
  await page.waitForTimeout(200);
  const left = await snapshot();
  await page.mouse.move(box.x + box.width * 0.8, box.y + box.height * 0.5);
  await page.waitForTimeout(200);
  const right = await snapshot();
  expect(right.coreX).toBeGreaterThan(left.coreX + 0.04);
  await expect(stage).toHaveAttribute("data-hero-interaction-hold", "true");
  const hovering = await snapshot();
  await page.waitForTimeout(250);
  const held = await snapshot();
  expect(held.orbit).toEqual(hovering.orbit);
  expect(held.cards).toEqual(hovering.cards);

  const pause = stage.getByRole("button", { name: "Pause hero animation" });
  await expect(pause).toHaveAttribute("aria-pressed", "false");
  await pause.click();
  await expect(stage).toHaveAttribute("data-hero-motion-paused", "true");
  await expect(stage.getByRole("button", { name: "Resume hero animation" })).toHaveAttribute("aria-pressed", "true");
  await page.mouse.move(0, 0); // leaving a temporary hold must not undo a manual pause
  await page.evaluate(() => {
    const stage = document.querySelector<HTMLElement>("[data-hero-stage]")!;
    stage.dispatchEvent(new PointerEvent("pointerdown", { pointerId: 72, pointerType: "touch", bubbles: true }));
    window.dispatchEvent(new PointerEvent("pointercancel", { pointerId: 72, pointerType: "touch" }));
    Object.defineProperty(document, "hidden", { configurable: true, value: true });
    document.dispatchEvent(new Event("visibilitychange"));
    window.dispatchEvent(new CustomEvent("hero:covered", { detail: true }));
    Reflect.deleteProperty(document, "hidden");
    document.dispatchEvent(new Event("visibilitychange"));
    window.dispatchEvent(new CustomEvent("hero:covered", { detail: false }));
  });
  await expect(stage).toHaveAttribute("data-hero-motion-paused", "true");
  await page.waitForTimeout(100);
  const paused = await snapshot();
  await page.waitForTimeout(250);
  await expect(stage.locator("canvas")).toHaveCount(1);
  expect(await snapshot()).toEqual(paused);
  await page.emulateMedia({ reducedMotion: "reduce" });
  await expect(stage.locator("[data-hero-motion-toggle]")).toBeHidden();
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await expect(stage.getByRole("button", { name: "Resume hero animation" })).toHaveAttribute("aria-pressed", "true");
  await page.waitForTimeout(150);
  expect((await snapshot()).orbit).toEqual(paused.orbit);
  await stage.getByRole("button", { name: "Resume hero animation" }).click();
  await expect(stage).not.toHaveAttribute("data-hero-motion-paused", "true");
  await expect(stage.getByRole("button", { name: "Pause hero animation" })).toHaveAttribute("aria-pressed", "false");
  // Hover itself is a separate temporary hold, so leave before expecting auto motion.
  await page.mouse.move(0, 0);
  await expect.poll(async () => (await snapshot()).orbit[0]).not.toBe(paused.orbit[0]);
  await expect(stage.locator("canvas")).toHaveCount(1);

  // Changing the OS preference after boot must also show the still and stop
  // the live scene, rather than leaving the inline poster opacity at zero.
  await page.emulateMedia({ reducedMotion: "reduce" });
  await expect(stage.locator(".hero-scene-layer")).toBeHidden();
  await expect(stage.locator("[data-live-system-poster]")).toBeVisible();
  await expect(stage.locator("[data-hero-motion-toggle]")).toBeHidden();
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await expect(stage.locator(".hero-scene-layer")).toBeVisible();
});

test("mobile uses the new scene layers, floats all three cards and honors pause and reduced motion", async ({ page, isMobile }) => {
  test.skip(!isMobile, "the mobile profile supplies a coarse pointer");
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/", { waitUntil: "load" });
  const stage = page.locator("[data-hero-stage]");
  await expect(stage.locator("[data-hero-fallback-layers]")).toHaveCount(1, { timeout: 15_000 });
  await stage.scrollIntoViewIfNeeded();
  const layers = stage.locator(".hero-fallback-left, .hero-fallback-right-top, .hero-fallback-right-bottom, .hero-fallback-orbit-dot");
  await expect(layers).toHaveCount(4);
  const transforms = () => layers.evaluateAll((nodes) => nodes.map((node) => getComputedStyle(node).transform));
  const first = await transforms();
  await page.waitForTimeout(650);
  const next = await transforms();
  for (let i = 0; i < first.length; i += 1) expect(next[i]).not.toBe(first[i]);
  const pause = stage.getByRole("button", { name: "Pause hero animation" });
  await pause.click();
  await expect(stage).toHaveAttribute("data-hero-motion-paused", "true");
  const still = await transforms();
  await page.waitForTimeout(500);
  expect(await transforms()).toEqual(still);
  await stage.getByRole("button", { name: "Resume hero animation" }).click();
  await expect.poll(transforms).not.toEqual(still);
  await page.emulateMedia({ reducedMotion: "reduce" });
  await expect(stage.locator("[data-hero-fallback-layers]")).toBeHidden();
  await expect(stage.locator("[data-live-system-poster]")).toBeVisible();
  await expect(stage.locator("[data-hero-motion-toggle]")).toBeHidden();
});

for (const [width, height] of [[320, 640], [375, 667], [390, 844]] as const) {
  test(`hero pause and the assistant are directly tappable at ${width}×${height}`, async ({ page, isMobile }) => {
    test.skip(!isMobile, "the mobile profile supplies a real touch target");
    await page.setViewportSize({ width, height });
    await page.goto("/", { waitUntil: "load" });
    const stage = page.locator("[data-hero-stage]");
    await expect(stage.locator("[data-hero-fallback-layers]")).toHaveCount(1, { timeout: 15_000 });
    const pause = stage.getByRole("button", { name: "Pause hero animation" });
    const assistant = page.getByRole("button", { name: "Ask RRRTX — Open RRRTX assistant" });
    await expect(pause).toBeVisible();
    await expect(assistant).toBeVisible();
    // Stop exactly when the stage first fits at the bottom of the viewport,
    // where the fixed assistant previously covered the pause button.
    await page.evaluate((h) => {
      const bottom = document.querySelector("[data-hero-stage]")!.getBoundingClientRect().bottom;
      window.scrollTo({ top: window.scrollY + bottom - h + 1, behavior: "instant" });
    }, height);
    const point = await pause.evaluate((button) => {
      const box = button.getBoundingClientRect();
      const x = box.x + box.width / 2;
      const y = box.y + box.height / 2;
      const hit = document.elementFromPoint(x, y);
      return { x, y, unobstructed: hit === button || button.contains(hit) };
    });
    expect(point.unobstructed).toBe(true);
    await page.touchscreen.tap(point.x, point.y);
    await expect(stage).toHaveAttribute("data-hero-motion-paused", "true");
    const mark = stage.getByRole("button", { name: "Animate the hero mark" });
    await stage.getByRole("button", { name: "Resume hero animation" }).focus();
    await page.keyboard.press("Shift+Tab");
    await expect(mark).toBeFocused();
    const markUnobstructed = await mark.evaluate((button) => {
      const box = button.getBoundingClientRect();
      const hit = document.elementFromPoint(box.x + box.width / 2, box.y + box.height / 2);
      return hit === button || button.contains(hit);
    });
    expect(markUnobstructed).toBe(true);
    await assistant.tap();
    await expect(page.getByRole("button", { name: "Close RRRTX assistant" })).toBeVisible();
  });
}

test("motion can opt back in after an initial reduced-motion preference", async ({ page, isMobile }) => {
  await page.setViewportSize({ width: isMobile ? 390 : 1440, height: isMobile ? 844 : 900 });
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/", { waitUntil: "load" });
  const stage = page.locator("[data-hero-stage]");
  await expect(stage.locator("[data-live-system-poster]")).toBeVisible();
  await expect(stage.locator("[data-hero-motion-toggle]")).toBeHidden();
  await page.emulateMedia({ reducedMotion: "no-preference" });
  if (isMobile) await expect(stage.locator("[data-hero-fallback-layers]")).toHaveCount(1, { timeout: 15_000 });
  else await expect(stage.locator("canvas")).toHaveCount(1, { timeout: 15_000 });
  await expect(stage.locator("[data-hero-motion-toggle]")).toBeVisible();
});

test("a failed mobile layer request leaves the complete new-R still in place", async ({ page, isMobile }) => {
  test.skip(!isMobile, "the coarse-pointer path uses the lightweight layers");
  await page.setViewportSize({ width: 390, height: 844 });
  let blocked = 0;
  await page.route("**/assets/hero-scene-layers/right-top.webp", (route) => { blocked += 1; return route.abort(); });
  await page.goto("/", { waitUntil: "load" });
  await expect.poll(() => blocked, { timeout: 15_000 }).toBeGreaterThan(0);
  await expect(page.locator("[data-hero-fallback-layers]")).toHaveCount(0);
  await expect(page.locator("[data-live-system-poster]")).toBeVisible();
});
