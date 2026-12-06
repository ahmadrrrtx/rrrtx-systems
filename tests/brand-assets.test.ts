import { describe, expect, it } from "vitest";
import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { Resvg } from "@resvg/resvg-js";
import { PNG } from "pngjs";

/**
 * Brand asset tests (Phase 1 gate).
 *
 * Deliverables under public/brand/ are the production logo set:
 *   mark.svg (48x48, currentColor), logo.svg / logo-dark.svg (lockups),
 *   favicon.svg, apple-touch-icon.png (180), og-default.png (1200x630).
 *
 * Gates required by the brief:
 *   - legible at 16px
 *   - one-color black
 *   - one-color reverse on ink
 *   - no raster artifacts (the approved raster concept is never shipped)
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
    expect(paper).toBeGreaterThan(1500); // RRRTX + SYSTEMS set in paper/green-dark
    expect(greenDark).toBeGreaterThan(1500); // mark visible on ink
    expect(count(img, isInk)).toBeGreaterThan(2000); // ink background present
  });

  it("light lockup shows green mark + ink wordmark on paper", () => {
    const img = render(read("logo.svg"), 240, "#FAF9F7");
    expect(count(img, isGreen)).toBeGreaterThan(1500);
    expect(count(img, isInk)).toBeGreaterThan(1500);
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

describe("brand assets — fidelity to the approved reference (100% same-to-same)", () => {
  const ref = JSON.parse(
    readFileSync(join(root, "tests", "fixtures", "brand-reference.json"), "utf8"),
  ) as {
    lockup_viewBox: [number, number];
    lockup_origin: [number, number];
    rrrtx: { ink_left: number[]; ink_top: number; ink_bottom: number };
    systems: { ink_left: number[]; ink_top: number; ink_bottom: number };
  };

  /** Alpha mask of rendered SVG ink. */
  function inkMask(img: Rgba): boolean[] {
    const m = new Array<boolean>(img.width * img.height);
    for (let i = 0, p = 0; p < m.length; p++, i += 4) m[p] = img.data[i + 3] > 127;
    return m;
  }

  function bbox(mask: boolean[], w: number) {
    let x0 = 1e9, y0 = 1e9, x1 = -1, y1 = -1;
    for (let y = 0; y < Math.floor(mask.length / w); y++) {
      for (let x = 0; x < w; x++) {
        if (mask[y * w + x]) {
          if (x < x0) x0 = x;
          if (x > x1) x1 = x;
          if (y < y0) y0 = y;
          if (y > y1) y1 = y;
        }
      }
    }
    return { x0, y0, x1, y1 };
  }

  /** Box-downsample a mask crop to (tw, th), threshold at 50%. */
  function downsample(mask: boolean[], w: number, h: number, tw: number, th: number) {
    const out = new Array<boolean>(tw * th).fill(false);
    for (let ty = 0; ty < th; ty++) {
      for (let tx = 0; tx < tw; tx++) {
        const ys = Math.floor((ty * h) / th), ye = Math.max(ys + 1, Math.floor(((ty + 1) * h) / th));
        const xs = Math.floor((tx * w) / tw), xe = Math.max(xs + 1, Math.floor(((tx + 1) * w) / tw));
        let sum = 0, n = 0;
        for (let y = ys; y < ye; y++) for (let x = xs; x < xe; x++) { sum += mask[y * w + x] ? 1 : 0; n++; }
        out[ty * tw + tx] = n > 0 && sum / n >= 0.5;
      }
    }
    return out;
  }

  it("mark silhouette IoU vs reference mask >= 0.97", () => {
    const fixture = PNG.sync.read(
      readFileSync(join(root, "tests", "fixtures", "mark-reference-mask.png")),
    );
    const refMask = new Array<boolean>(fixture.width * fixture.height);
    for (let i = 0, p = 0; p < refMask.length; p++, i += 4) refMask[p] = fixture.data[i] > 127;

    // render mark at 10x for precision, crop to ink bbox, downsample to fixture dims
    const svg = read("mark.svg").replace(/currentColor/g, "#000000");
    const img = render(svg, 480);
    const mask = inkMask(img);
    const bb = bbox(mask, img.width);
    const cw = bb.x1 - bb.x0 + 1, ch = bb.y1 - bb.y0 + 1;
    const crop = new Array<boolean>(cw * ch);
    for (let y = 0; y < ch; y++) for (let x = 0; x < cw; x++) crop[y * cw + x] = mask[(bb.y0 + y) * img.width + bb.x0 + x];
    const scaled = downsample(crop, cw, ch, fixture.width, fixture.height);

    let inter = 0, union = 0;
    for (let p = 0; p < scaled.length; p++) {
      if (scaled[p] || refMask[p]) union++;
      if (scaled[p] && refMask[p]) inter++;
    }
    const iou = inter / union;
    expect(iou).toBeGreaterThanOrEqual(0.97);
  });

  it("lockup ink boxes land on the reference letter positions (±1.5px)", () => {
    const [vw, vh] = ref.lockup_viewBox;
    const [ox, oy] = ref.lockup_origin;
    const img = render(read("logo.svg"), vw, "#FFFFFF");
    expect(img.width).toBe(vw);
    expect(img.height).toBe(vh);

    // black RRRTX box
    const black = new Array<boolean>(vw * vh);
    for (let y = 0; y < vh; y++) {
      for (let x = 0; x < vw; x++) {
        const i = (y * vw + x) * 4;
        black[y * vw + x] = img.data[i + 3] > 127 && img.data[i] < 70 && img.data[i + 1] < 70 && img.data[i + 2] < 70;
      }
    }
    const bb = bbox(black, vw);
    const exp = {
      x0: ref.rrrtx.ink_left[0] - ox,
      x1: Math.max(...ref.rrrtx.ink_left) + 53 - ox, // widest glyph (X) ≈ 53px at cap 48
      y0: ref.rrrtx.ink_top - oy,
      y1: ref.rrrtx.ink_bottom - oy,
    };
    expect(Math.abs(bb.x0 - exp.x0)).toBeLessThanOrEqual(1.5);
    expect(Math.abs(bb.y0 - exp.y0)).toBeLessThanOrEqual(1.5);
    expect(Math.abs(bb.y1 - exp.y1)).toBeLessThanOrEqual(1.5);
    expect(Math.abs(bb.x1 - exp.x1)).toBeLessThanOrEqual(3); // glyph width varies by font match

    // green box = mark ∪ SYSTEMS
    const green = new Array<boolean>(vw * vh);
    for (let y = 0; y < vh; y++) {
      for (let x = 0; x < vw; x++) {
        const i = (y * vw + x) * 4;
        green[y * vw + x] = img.data[i + 3] > 127 && img.data[i + 1] > img.data[i] + 20 && img.data[i + 1] > 60;
      }
    }
    const gb = bbox(green, vw);
    expect(Math.abs(gb.x0 - (Math.min(ref.systems.ink_left[0], 126.83) - ox))).toBeLessThanOrEqual(1.5);
    expect(Math.abs(gb.y0 - (84.88 - oy))).toBeLessThanOrEqual(1.5); // mark top
    expect(Math.abs(gb.y1 - (ref.systems.ink_bottom - oy))).toBeLessThanOrEqual(1.5);
    expect(Math.abs(gb.x1 - (Math.max(352.8, 333.95) - ox))).toBeLessThanOrEqual(3);
  });
});
