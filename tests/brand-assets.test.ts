import { describe, expect, it } from "vitest";
import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { Resvg } from "@resvg/resvg-js";
import { PNG } from "pngjs";

/**
 * Brand asset tests (Phase 1 gate).
 *
 * Source of truth: docs/brand-src/owner-svg/ (owner-provided SVGs).
 * Deliverables under public/brand/ are the production logo set:
 *   mark.svg (48x48, currentColor, verbatim owner copy),
 *   logo.svg / logo-dark.svg (260x64 lockups, Hanken text outlined to paths),
 *   favicon.svg (64x64 verbatim), apple-touch-icon.png (180),
 *   og-default.png (1200x630).
 *
 * Gates required by the brief:
 *   - legible at 16px
 *   - one-color black
 *   - one-color reverse on ink
 *   - no raster artifacts (the approved raster concept is never shipped)
 *   - owner mark geometry byte-identical; wordmark positions guarded
 */

const root = process.cwd();
const brandDir = join(root, "public", "brand");
const read = (name: string) => readFileSync(join(brandDir, name), "utf8");
const readPng = (name: string) => PNG.sync.read(readFileSync(join(brandDir, name)));

const FILES = [
  "mark.svg",
  "logo.svg",
  "logo-dark.svg",
  "favicon.svg",
  "apple-touch-icon.png",
  "og-default.png",
];

type Rgba = { width: number; height: number; data: Uint8Array };

function render(svg: string, width: number, background?: string): Rgba {
  const resvg = new Resvg(svg, {
    fitTo: { mode: "width", value: width },
    ...(background ? { background } : {}),
  });
  const img = resvg.render();
  return { width: img.width, height: img.height, data: img.pixels };
}

function count(img: Rgba, predicate: (r: number, g: number, b: number, a: number) => boolean) {
  let n = 0;
  const d = img.data;
  for (let i = 0; i < d.length; i += 4) {
    if (predicate(d[i], d[i + 1], d[i + 2], d[i + 3])) n++;
  }
  return n;
}

const isGreen = (r: number, g: number, b: number, a: number) =>
  a > 128 && g > r + 20 && g > b + 10 && g > 60 && r < 170;
const isGreenDark = (r: number, g: number, b: number, a: number) =>
  a > 128 && g > 150 && g > r + 40 && b > 80 && b < g;
const isInk = (r: number, g: number, b: number, a: number) =>
  a > 128 && r < 70 && g < 70 && b < 70;
const isPaper = (r: number, g: number, b: number, a: number) =>
  a > 128 && r > 240 && g > 238 && b > 230;
const isTransparent = (_r: number, _g: number, _b: number, a: number) => a < 40;

describe("brand assets — deliverables exist", () => {
  it.each(FILES)("%s is present and non-empty", (file) => {
    const path = join(brandDir, file);
    expect(existsSync(path), path).toBe(true);
    expect(readFileSync(path).length).toBeGreaterThan(200);
  });

  it("build scripts are kept for reproducibility", () => {
    expect(existsSync(join(root, "scripts/build-brand-assets.py"))).toBe(true);
    expect(existsSync(join(root, "scripts/render-brand-pngs.mjs"))).toBe(true);
    expect(existsSync(join(root, "docs/brand-src/HankenGrotesk-wght.ttf"))).toBe(true);
  });
});

describe("brand assets — no raster artifacts", () => {
  const svgs = ["mark.svg", "logo.svg", "logo-dark.svg", "favicon.svg"];

  it.each(svgs)("%s contains no embedded raster, text element, or watermark", (file) => {
    const svg = read(file);
    expect(svg).not.toMatch(/<image[\s>]/i);
    expect(svg).not.toMatch(/base64/i);
    expect(svg).not.toMatch(/xlink:href/i);
    expect(svg).not.toMatch(/\.(png|jpe?g|webp|gif)/i);
    expect(svg).not.toMatch(/<text[\s>]/i); // wordmark is outlined from the font, never traced
    expect(svg).not.toMatch(/qwen|watermark/i);
    expect(svg).toMatch(/<svg[^>]+viewBox="/);
  });

  it("mark.svg is a 48x48 currentColor mark with exactly three paths", () => {
    const svg = read("mark.svg");
    expect(svg).toContain('viewBox="0 0 48 48"');
    const paths = svg.match(/<path\b/g) ?? [];
    expect(paths).toHaveLength(3);
    expect(svg).toContain('fill="currentColor"');
    expect(svg).not.toMatch(/#[0-9a-fA-F]{3,8}/); // no hardcoded color in the mark
  });

  it("lockups carry the locked colorways only", () => {
    const light = read("logo.svg");
    expect(light).toContain("#0B7A55"); // green mark + SYSTEMS
    expect(light).toContain("#101210"); // ink RRRTX
    expect(light).not.toContain("#34D399");
    expect(light).not.toContain("#FAF9F7");

    const dark = read("logo-dark.svg");
    expect(dark).toContain("#34D399"); // green-dark on ink sections
    expect(dark).toContain("#FAF9F7");
    expect(dark).not.toContain("#0B7A55");
    expect(dark).not.toContain("#101210");

    const fav = read("favicon.svg");
    expect(fav).toContain("#FAF9F7"); // opaque paper tile keeps the mark legible on any tab bar
    expect(fav).toContain("#0B7A55");
  });
});

describe("brand assets — legible at 16px", () => {
  const green16 = () =>
    render(read("mark.svg").replace(/currentColor/g, "#0B7A55"), 16, "#FAF9F7");

  it("mark renders with real ink coverage at 16x16", () => {
    const img = green16();
    expect(img.width).toBe(16);
    expect(img.height).toBe(16);
    const green = count(img, isGreen);
    const coverage = green / (16 * 16);
    expect(green).toBeGreaterThan(20); // not blank
    expect(coverage).toBeGreaterThan(0.1); // not a dot
    expect(coverage).toBeLessThan(0.6); // not a blob — white channels survive
  });

  it("mark keeps its margins at 16px (all four corners stay background)", () => {
    const img = green16();
    const at = (x: number, y: number) => {
      const i = (y * 16 + x) * 4;
      return [img.data[i], img.data[i + 1], img.data[i + 2], img.data[i + 3]] as const;
    };
    for (const [x, y] of [
      [0, 0],
      [15, 0],
      [0, 15],
      [15, 15],
    ]) {
      const [r, g, b, a] = at(x, y);
      expect(isGreen(r, g, b, a), `corner ${x},${y} should not be inked`).toBe(false);
      expect(a, `corner ${x},${y} should be painted background`).toBeGreaterThan(200);
    }
  });

  it("favicon renders the same silhouette at 16px", () => {
    const img = render(read("favicon.svg"), 16);
    const green = count(img, isGreen);
    expect(green).toBeGreaterThan(20);
    expect(count(img, isTransparent)).toBe(0); // opaque tile
  });
});

describe("brand assets — one-color variants", () => {
  it("one-color black mark stays legible", () => {
    const black = read("mark.svg").replace(/currentColor/g, "#000000");
    const img = render(black, 16, "#FFFFFF");
    const ink = count(img, isInk);
    const coverage = ink / (16 * 16);
    expect(ink).toBeGreaterThan(20);
    expect(coverage).toBeGreaterThan(0.1);
    expect(coverage).toBeLessThan(0.6);
  });

  it("one-color reverse on ink: logo-dark shows paper wordmark + green-dark mark", () => {
    const img = render(read("logo-dark.svg"), 240, "#101210");
    const paper = count(img, isPaper);
    const greenDark = count(img, isGreenDark);
    expect(paper).toBeGreaterThan(300); // RRRTX set in paper (horizontal lockup @240)
    expect(greenDark).toBeGreaterThan(300); // mark + SYSTEMS visible on ink
    expect(count(img, isInk)).toBeGreaterThan(8000); // ink background present
  });

  it("light lockup shows green mark + ink wordmark on paper", () => {
    const img = render(read("logo.svg"), 240, "#FAF9F7");
    expect(count(img, isGreen)).toBeGreaterThan(350); // mark + SYSTEMS
    expect(count(img, isInk)).toBeGreaterThan(300); // RRRTX
  });
});

describe("brand assets — raster deliverables", () => {
  it("og-default.png is 1200x630 paper with lockup + tagline", () => {
    const png = readPng("og-default.png");
    expect(png.width).toBe(1200);
    expect(png.height).toBe(630);
    const img = { width: png.width, height: png.height, data: png.data };
    // Paper background dominates (opaque, no transparency in OG).
    expect(count(img, isTransparent)).toBe(0);
    expect(count(img, isPaper) / (1200 * 630)).toBeGreaterThan(0.8);
    expect(count(img, isGreen)).toBeGreaterThan(800); // mark + SYSTEMS
    expect(count(img, isInk)).toBeGreaterThan(800); // RRRTX + tagline
    // Tagline sits in the lower band, below the lockup.
    let tagInk = 0;
    const d = png.data;
    for (let y = 420; y < 630; y++) {
      for (let x = 0; x < 1200; x++) {
        const i = (y * 1200 + x) * 4;
        if (d[i] < 70 && d[i + 1] < 70 && d[i + 2] < 70 && d[i + 3] > 128) tagInk++;
      }
    }
    expect(tagInk).toBeGreaterThan(300);
  });

  it("apple-touch-icon.png is 180x180, fully opaque, paper tile + green mark", () => {
    const png = readPng("apple-touch-icon.png");
    expect(png.width).toBe(180);
    expect(png.height).toBe(180);
    const img = { width: png.width, height: png.height, data: png.data };
    expect(count(img, isTransparent)).toBe(0);
    expect(count(img, isPaper) / (180 * 180)).toBeGreaterThan(0.8);
    expect(count(img, isGreen)).toBeGreaterThan(400);
  });
});

describe("brand assets — owner-provided SVGs (source of truth)", () => {
  const OWNER_DIR = join(root, "docs", "brand-src", "owner-svg");
  const ownerPaths = (name: string) =>
    [...readFileSync(join(OWNER_DIR, name), "utf8").matchAll(/<path d="([^"]+)"/g)].map((m) => m[1]);

  it("mark.svg is byte-identical geometry to the owner source", () => {
    const prod = [...read("mark.svg").matchAll(/<path d="([^"]+)"/g)].map((m) => m[1]);
    expect(prod).toEqual(ownerPaths("mark-48.svg"));
    expect(prod).toHaveLength(3);
  });

  it("lockups embed the owner's mark paths unchanged", () => {
    const mark = ownerPaths("mark-48.svg");
    for (const file of ["logo.svg", "logo-dark.svg", "favicon.svg"]) {
      const paths = [...read(file).matchAll(/<path d="([^"]+)"/g)].map((m) => m[1]);
      for (const d of mark) expect(paths, file).toContain(d);
    }
  });

  it("lockups are 260x64 with the wordmark at the owner's measured positions (±1.5px)", () => {
    for (const file of ["logo.svg", "logo-dark.svg"]) {
      expect(read(file)).toContain('viewBox="0 0 260 64"');
      expect(read(file)).toContain("<title>RRRTX Systems</title>");
      expect(read(file)).toContain('role="img"');
    }
    const img = render(read("logo.svg"), 260, "#FFFFFF");
    expect(img.width).toBe(260);
    expect(img.height).toBe(64);

    const black: boolean[] = new Array(260 * 64);
    const green: boolean[] = new Array(260 * 64);
    for (let y = 0; y < 64; y++) {
      for (let x = 0; x < 260; x++) {
        const i = (y * 260 + x) * 4;
        const r = img.data[i], g = img.data[i + 1], b = img.data[i + 2], a = img.data[i + 3];
        black[y * 260 + x] = a > 127 && r < 70 && g < 70 && b < 70;
        green[y * 260 + x] = a > 127 && g > r + 20 && g > 60 && r < 170;
      }
    }
    const box = (m: boolean[]) => {
      let x0 = 1e9, y0 = 1e9, x1 = -1, y1 = -1;
      for (let y = 0; y < 64; y++) for (let x = 0; x < 260; x++) if (m[y * 260 + x]) {
        if (x < x0) x0 = x; if (x > x1) x1 = x;
        if (y < y0) y0 = y; if (y > y1) y1 = y;
      }
      return [x0, y0, x1, y1];
    };
    // Owner layout: RRRTX x=64 baseline=30 size=28; SYSTEMS x=64 baseline=52;
    // mark bbox 4..43.81 / 8..40.51 translated by (8,8) → 12..51.81 / 16..48.51.
    const bb = box(black);
    expect(Math.abs(bb[0] - 66)).toBeLessThanOrEqual(1.5); // R left sidebearing off x=64
    expect(Math.abs(bb[1] - 11)).toBeLessThanOrEqual(1.5); // cap top ≈ 30 − 28×0.697
    expect(Math.abs(bb[3] - 29)).toBeLessThanOrEqual(1.5); // baseline 30
    expect(bb[2]).toBeGreaterThanOrEqual(140);
    expect(bb[2]).toBeLessThanOrEqual(152);
    const gb = box(green);
    expect(Math.abs(gb[0] - 12)).toBeLessThanOrEqual(1.5); // mark left
    expect(Math.abs(gb[1] - 16)).toBeLessThanOrEqual(1.5); // mark top
    expect(Math.abs(gb[3] - 51)).toBeLessThanOrEqual(1.5); // SYSTEMS baseline 52
    expect(gb[2]).toBeGreaterThanOrEqual(135);
    expect(gb[2]).toBeLessThanOrEqual(147);
  });

  it("mark silhouette stays on the approved-raster lineage (IoU >= 0.93)", () => {
    const fixture = PNG.sync.read(
      readFileSync(join(root, "tests", "fixtures", "mark-reference-mask.png")),
    );
    const refMask = new Array<boolean>(fixture.width * fixture.height);
    for (let i = 0, p = 0; p < refMask.length; p++, i += 4) refMask[p] = fixture.data[i] > 127;

    const svg = read("mark.svg").replace(/currentColor/g, "#000000");
    const img = render(svg, 480);
    const mask: boolean[] = new Array(img.width * img.height);
    for (let i = 0, p = 0; p < mask.length; p++, i += 4) mask[p] = img.data[i + 3] > 127;

    let x0 = 1e9, y0 = 1e9, x1 = -1, y1 = -1;
    for (let y = 0; y < img.height; y++) for (let x = 0; x < img.width; x++) if (mask[y * img.width + x]) {
      if (x < x0) x0 = x; if (x > x1) x1 = x;
      if (y < y0) y0 = y; if (y > y1) y1 = y;
    }
    const cw = x1 - x0 + 1, ch = y1 - y0 + 1;
    const crop = new Array<boolean>(cw * ch);
    for (let y = 0; y < ch; y++) for (let x = 0; x < cw; x++) crop[y * cw + x] = mask[(y0 + y) * img.width + x0 + x];

    // box-downsample to fixture dims
    const tw = fixture.width, th = fixture.height;
    const scaled = new Array<boolean>(tw * th).fill(false);
    for (let ty = 0; ty < th; ty++) for (let tx = 0; tx < tw; tx++) {
      const ys = Math.floor((ty * ch) / th), ye = Math.max(ys + 1, Math.floor(((ty + 1) * ch) / th));
      const xs = Math.floor((tx * cw) / tw), xe = Math.max(xs + 1, Math.floor(((tx + 1) * cw) / tw));
      let sum = 0, n = 0;
      for (let y = ys; y < ye; y++) for (let x = xs; x < xe; x++) { sum += crop[y * cw + x] ? 1 : 0; n++; }
      scaled[ty * tw + tx] = n > 0 && sum / n >= 0.5;
    }
    let inter = 0, union = 0;
    for (let p = 0; p < scaled.length; p++) {
      if (scaled[p] || refMask[p]) union++;
      if (scaled[p] && refMask[p]) inter++;
    }
    expect(inter / union).toBeGreaterThanOrEqual(0.93);
  });
});
