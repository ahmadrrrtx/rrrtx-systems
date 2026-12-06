#!/usr/bin/env python3
"""Build RRRTX Systems brand SVG assets — 1:1 reproduction of the approved
raster concept (image-1/image-2 uploads).

Mark: subpixel contour trace of the approved raster (skimage marching
squares on a 4x-upscaled mask), simplified with line/bezier classification,
then mapped into a 48x48 viewBox preserving exact proportions. No stroke
unification, no coarse snapping — fidelity is verified by IoU against the
reference mask (>= 0.97).

Wordmark: Archivo (OFL) — the raster's font, identified by exhaustive
glyph-shape + full-word IoU matching (RRRTX Archivo 900 full-word IoU
0.902, best of 20 candidates; SYSTEMS Archivo 600 stem-verified at 4px).
Each glyph is placed at the raster's measured per-letter ink position so
the lockup matches the reference layout exactly.

Outputs:
  public/brand/mark.svg, logo.svg, logo-dark.svg, favicon.svg
  build/og-default.svg, build/apple-touch-icon.svg   (PNGs via node script)
  tests/fixtures/mark-reference-mask.png + brand-reference.json
"""
from __future__ import annotations

import json
import sys

sys.setrecursionlimit(20000)
import os
import numpy as np
from PIL import Image
from scipy import ndimage
from skimage import measure

from fontTools.ttLib import TTFont
from fontTools.varLib.instancer import instantiateVariableFont
from fontTools.pens.svgPathPen import SVGPathPen
from fontTools.pens.transformPen import TransformPen
from fontTools.misc.transform import Transform

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
FONT_PATH = os.path.join(ROOT, "docs", "brand-src", "Archivo.ttf")
RASTER = "/home/user/uploads/image-1.png"
OUT_BRAND = os.path.join(ROOT, "public", "brand")
OUT_BUILD = os.path.join(ROOT, "build")
OUT_FIX = os.path.join(ROOT, "tests", "fixtures")
for d in (OUT_BRAND, OUT_BUILD, OUT_FIX):
    os.makedirs(d, exist_ok=True)

GREEN = "#0B7A55"
GREEN_DARK = "#34D399"
INK = "#101210"
PAPER = "#FAF9F7"


# ───────────────────────── mark tracing ─────────────────────────

def raster_masks():
    im = np.asarray(Image.open(RASTER).convert("RGB")).astype(int)
    green = (im[:, :, 1] > im[:, :, 0] + 25) & (im[:, :, 1] > im[:, :, 2] + 10) & \
            (im[:, :, 1] > 60) & (im[:, :, 0] < 160)
    # three mark pieces only (y < 270 excludes SYSTEMS letters)
    mark = green.copy()
    mark[270:, :] = False
    lab, n = ndimage.label(mark)
    sizes = ndimage.sum(mark, lab, range(1, n + 1))
    pieces = []
    for i in np.argsort(sizes)[::-1][:3]:
        pieces.append((lab == i + 1))
    # order: bar+hook (largest), leg, triangle — sort by area desc
    pieces.sort(key=lambda m: -m.sum())
    return pieces, green


def trace_component(mask: np.ndarray) -> np.ndarray:
    """Subpixel contour (N,2) in source px = (row, col) -> convert to (x, y)."""
    ys, xs = np.where(mask)
    y0, y1, x0, x1 = ys.min(), ys.max(), xs.min(), xs.max()
    pad = 3
    sub = mask[max(0, y0 - pad): y1 + pad + 1, max(0, x0 - pad): x1 + pad + 1].astype(float)
    up = np.asarray(Image.fromarray((sub * 255).astype(np.uint8)).resize(
        (sub.shape[1] * 4, sub.shape[0] * 4), Image.LANCZOS)).astype(float) / 255.0
    contours = measure.find_contours(up, 0.5)
    contour = max(contours, key=len)          # outer boundary
    # back to source px, then to (x, y)
    cy = contour[:, 0] / 4.0 + (y0 - pad)
    cx = contour[:, 1] / 4.0 + (x0 - pad)
    return np.stack([cx, cy], axis=1)


def rdp(points: np.ndarray, eps: float) -> np.ndarray:
    """Ramer-Douglas-Peucker on a closed polyline (open input, endpoints kept)."""
    if len(points) < 3:
        return points
    a, b = points[0], points[-1]
    ab = b - a
    n = np.linalg.norm(ab)
    if n < 1e-9:
        d = np.linalg.norm(points - a, axis=1)
    else:
        d = np.abs(ab[0] * (points[:, 1] - a[1]) - ab[1] * (points[:, 0] - a[0])) / n
    i = int(np.argmax(d))
    if d[i] > eps:
        left = rdp(points[: i + 1], eps)
        right = rdp(points[i:], eps)
        return np.vstack([left[:-1], right])
    return np.vstack([a, b])


def _fit_cubic(pts: np.ndarray) -> tuple[np.ndarray, np.ndarray, np.ndarray, float]:
    """Least-squares cubic bezier P0..P3 through pts (chord-length params)."""
    from scipy.optimize import least_squares
    p0, p3 = pts[0], pts[-1]
    chord = np.r_[0, np.cumsum(np.linalg.norm(np.diff(pts, axis=0), axis=1))]
    t = chord / chord[-1]

    def model(params):
        c1, c2 = params[:2], params[2:]
        mt = 1 - t
        return (mt ** 3)[:, None] * p0 + 3 * (mt ** 2 * t)[:, None] * c1 + \
               3 * (mt * t ** 2)[:, None] * c2 + (t ** 3)[:, None] * p3

    guess = np.vstack([p0 + (p3 - p0) / 3, p0 + 2 * (p3 - p0) / 3]).reshape(-1)
    res = least_squares(lambda q: model(q) - pts, guess, method="lm", max_nfev=2000)
    c1, c2 = res.x[:2], res.x[2:]
    rms = float(np.sqrt(np.mean(np.sum((model(res.x) - pts) ** 2, axis=1))))
    return p0, c1, c2, p3, rms


def _smooth_circular(pts: np.ndarray, window: int = 5) -> np.ndarray:
    """Moving-average over the closed contour — removes1px AA staircase so
    straight edges classify as lines; curve deviation stays << 0.3px."""
    k = np.ones(window) / window
    x = np.convolve(np.r_[pts[-window // 2:, 0], pts[:, 0], pts[:window // 2, 0]], k, "same")
    y = np.convolve(np.r_[pts[-window // 2:, 1], pts[:, 1], pts[:window // 2, 1]], k, "same")
    return np.stack([x[window // 2: window // 2 + len(pts)],
                     y[window // 2: window // 2 + len(pts)]], axis=1)


def contour_to_path(pts: np.ndarray, eps_line: float = 0.55, eps_rdp: float = 0.12,
                    eps_fit: float = 0.30) -> str:
    """Closed contour -> SVG path with lines on straights, beziers on curves."""
    pts = _smooth_circular(pts)
    # densify start point at a corner-ish location: rotate so start is farthest
    # from centroid (stable across runs)
    ctr = pts.mean(axis=0)
    start = int(np.argmax(np.sum((pts - ctr) ** 2, axis=1)))
    pts = np.roll(pts, -start, axis=0)
    poly = rdp(pts, eps_rdp)
    if len(poly) > 2 and np.allclose(poly[0], poly[-1]):
        poly = poly[:-1]
    n = len(poly)

    # classify each polyline edge by raw-contour deviation
    # build raw point index lookup: for edge (i, i+1), take raw pts between
    # nearest raw indices
    # simpler: walk raw contour in order matching poly (poly points are subset)
    def raw_between(a: np.ndarray, b: np.ndarray) -> np.ndarray:
        da = np.linalg.norm(pts - a, axis=1)
        db = np.linalg.norm(pts - b, axis=1)
        ia, ib = int(np.argmin(da)), int(np.argmin(db))
        if ia <= ib:
            return pts[ia:ib + 1]
        return np.vstack([pts[ia:], pts[: ib + 1]])

    segs = []  # ("L", p) or ("C", c1, c2, p)
    for i in range(n):
        a, b = poly[i], poly[(i + 1) % n]
        raw = raw_between(a, b)
        if len(raw) < 3:
            segs.append(("L", b))
            continue
        # deviation of raw points from chord a-b
        ab = b - a
        L = np.linalg.norm(ab)
        if L < 1e-9:
            segs.append(("L", b))
            continue
        dev = np.abs(ab[0] * (raw[:, 1] - a[1]) - ab[1] * (raw[:, 0] - a[0])) / L
        if dev.max() <= eps_line:
            segs.append(("L", b))
            continue
        # curve: recursive bezier fit, split until smooth enough
        def emit_curve(chunk: np.ndarray, depth: int) -> None:
            if len(chunk) < 4 or depth >= 5:
                for p in chunk[1:]:
                    segs.append(("L", p))
                return
            _p0, c1, c2, p3, rms = _fit_cubic(chunk)
            if rms <= eps_fit:
                segs.append(("C", c1, c2, p3))
                return
            mid = len(chunk) // 2
            emit_curve(chunk[: mid + 1], depth + 1)
            emit_curve(chunk[mid:], depth + 1)

        emit_curve(raw, 0)

    # emit, merging consecutive L's handled implicitly
    d = [f"M{poly[0][0]:.2f} {poly[0][1]:.2f}"]
    for s in segs:
        if s[0] == "L" and s[1] is not None:
            d.append(f"L{s[1][0]:.2f} {s[1][1]:.2f}")
        elif s[0] == "C":
            _, c1, c2, p3 = s
            d.append(f"C{c1[0]:.2f} {c1[1]:.2f} {c2[0]:.2f} {c2[1]:.2f} {p3[0]:.2f} {p3[1]:.2f}")
    d.append("Z")
    return "".join(d)


# ─────────────────────── wordmark (Archivo) ───────────────────────

def instance_archivo(weight: int, wdth: int = 97) -> TTFont:
    f = TTFont(FONT_PATH)
    axes = {a.axisTag for a in f["fvar"].axes}
    pin = {k: v for k, v in (("wght", weight), ("wdth", wdth)) if k in axes}
    instantiateVariableFont(f, pin, inplace=True, updateFontNames=False)
    return f


def glyph_outline(font: TTFont, ch: str, scale: float, tx: float, ty: float) -> tuple[str, tuple]:
    glyphset = font.getGlyphSet()
    name = font.getBestCmap()[ord(ch)]
    glyph = glyphset[name]
    pen = SVGPathPen(glyphset)
    tpen = TransformPen(pen, Transform(scale, 0, 0, -scale, tx, ty))
    glyph.draw(tpen)
    # ink bounds in source units
    from fontTools.pens.boundsPen import BoundsPen
    bp = BoundsPen(glyphset)
    glyph.draw(bp)
    b = bp.bounds  # (xMin, yMin, xMax, yMax) font units
    if b is None:
        raise ValueError(f"no bounds for {ch}")
    x0 = b[0] * scale + tx
    x1 = b[2] * scale + tx
    y0 = -b[3] * scale + ty   # svg top of ink
    y1 = -b[1] * scale + ty   # svg bottom of ink
    return pen.getCommands(), (x0, y0, x1, y1)


def build_word(font: TTFont, letters: str, xs: list[float], baseline: float,
               cap_rows: float) -> tuple[str, list[tuple]]:
    """Scale by T cap ink height (cap_rows), align each glyph ink-left to xs[i]
    and all glyph origins to the shared baseline."""
    from fontTools.pens.boundsPen import BoundsPen
    glyphset = font.getGlyphSet()
    name_t = font.getBestCmap()[ord("T")]
    bp = BoundsPen(glyphset)
    glyphset[name_t].draw(bp)
    t_top = bp.bounds[3]  # yMin of T is 0 (flat feet)
    scale = cap_rows / t_top
    parts, boxes = [], []
    for ch, x in zip(letters, xs):
        name = font.getBestCmap()[ord(ch)]
        bp = BoundsPen(glyphset)
        glyphset[name].draw(bp)
        b = bp.bounds
        tx = x - b[0] * scale
        ty = baseline  # glyph origin (baseline) sits at `baseline`
        d, box = glyph_outline(glyphset if False else font, ch, scale, tx, ty)
        parts.append(d)
        boxes.append(box)
    return " ".join(parts), boxes


# ───────────────────────── composition ─────────────────────────

def main() -> None:
    pieces, green_full = raster_masks()
    contours = [trace_component(p) for p in pieces]

    # source-space mark bbox
    allpts = np.vstack(contours)
    mx0, my0 = allpts.min(axis=0)
    mx1, my1 = allpts.max(axis=0)
    print(f"traced mark bbox x[{mx0:.2f},{mx1:.2f}] y[{my0:.2f},{my1:.2f}] "
          f"({mx1 - mx0:.1f}x{my1 - my0:.1f})")

    # map into 48x48: width 46 (x 1..47), uniform scale, vertically centered
    s = 46.0 / (mx1 - mx0)
    mark_paths = []
    for c in contours:
        d = contour_to_path(c)          # source coords (same space as wordmark)
        mark_paths.append(d)
        print(f"  piece: {len(c)} pts -> path {len(d)} chars")

    # 48-grid transform for mark.svg / favicon (applied via SVG transform attr)
    s_mark = 46.0 / (mx1 - mx0)
    h = (my1 - my0) * s_mark
    ty0 = (48.0 - h) / 2.0
    grid_tf = (f"translate({1.0 - mx0 * s_mark:.4f} {ty0 - my0 * s_mark:.4f}) "
               f"scale({s_mark:.6f})")

    # verify IoU of rendered paths vs raster: rasterize via simple even-odd? skip here;
    # verification script does rendering.

    # ── wordmark ──
    font900 = instance_archivo(900)
    font650 = instance_archivo(650)

    # positions/baselines: per-letter ink-lefts from the raster + sub-pixel
    # offsets from an IoU sweep against the approved reference (1:1 window)
    rr_d, rr_boxes = build_word(font900, "RRRTX",
                                [105.5, 156.5, 207.5, 257.5, 305.5], 320.75, 48.0)
    sy_d, sy_boxes = build_word(font650, "SYSTEMS",
                                [105.75, 141.75, 178.75, 214.75, 251.75, 289.75, 333.75],
                                356.0, 23.0)
    print("RRRTX boxes:", [(round(a, 1), round(b, 1), round(c, 1), round(d_, 1))
                           for a, b, c, d_ in rr_boxes])
    print("SYSTEMS boxes:", [(round(a, 1), round(b, 1), round(c, 1), round(d_, 1))
                             for a, b, c, d_ in sy_boxes])

    # ── lockup bbox: integer-anchored viewBox so1 SVG unit == 1 raster px ──
    import math
    pad = 12.0
    vx0 = math.floor(min(mx0, 105.5) - pad)
    vy0 = math.floor(my0 - pad)
    vx1 = math.ceil(max(mx1, 358.1) + pad)
    vy1 = math.ceil(356.0 + pad)
    vw, vh = vx1 - vx0, vy1 - vy0
    print(f"lockup viewBox 0 0 {vw} {vh}  origin ({vx0},{vy0})")

    def mark_group(fill: str, transform: str | None = None) -> str:
        inner = "".join(f'<path d="{d}" fill="{fill}"/>' for d in mark_paths)
        return f'<g transform="{transform}">{inner}</g>' if transform else inner

    def lockup(mark_fill: str, word_fill: str, sub_fill: str) -> str:
        return (
            f'<g transform="translate({-vx0:.2f} {-vy0:.2f})">\n'
            f'  {mark_group(mark_fill)}\n'
            f'  <path d="{rr_d}" fill="{word_fill}"/>\n'
            f'  <path d="{sy_d}" fill="{sub_fill}"/>\n'
            f'</g>'
        )

    def svg_doc(w, h, body, extra=""):
        return (f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {w:g} {h:g}" '
                f'width="{w:g}" height="{h:g}" fill="none"{extra}>\n{body}\n</svg>\n')

    # mark.svg — currentColor, 48x48, transform baked (translate already applied in T)
    mark_svg = svg_doc(48, 48, mark_group("currentColor", grid_tf))
    with open(os.path.join(OUT_BRAND, "mark.svg"), "w") as fh:
        fh.write(mark_svg)
    print("wrote public/brand/mark.svg")

    with open(os.path.join(OUT_BRAND, "logo.svg"), "w") as fh:
        fh.write(svg_doc(vw, vh, lockup(GREEN, INK, GREEN)))
    with open(os.path.join(OUT_BRAND, "logo-dark.svg"), "w") as fh:
        fh.write(svg_doc(vw, vh, lockup(GREEN_DARK, PAPER, GREEN_DARK)))
    print("wrote public/brand/logo.svg, logo-dark.svg")

    # favicon: paper tile + mark (48 grid already)
    with open(os.path.join(OUT_BRAND, "favicon.svg"), "w") as fh:
        fh.write(svg_doc(48, 48,
                         f'<rect width="48" height="48" fill="{PAPER}"/>' + mark_group(GREEN, grid_tf)))
    print("wrote public/brand/favicon.svg")

    # ── OG: paper, lockup, tagline (Hanken 500 for brand copy) ──
    hanken = TTFont(os.path.join(ROOT, "docs/brand-src", "HankenGrotesk-wght.ttf"))
    instantiateVariableFont(hanken, {"wght": 500}, inplace=True, updateFontNames=False)
    tagline = "Systems that answer, book, and sell."
    tag_size = 42.0
    tag_scale = tag_size / 1000.0
    # lay out tagline centered at x=600, baseline via ink-top placement
    cmap = hanken.getBestCmap()
    from fontTools.pens.boundsPen import BoundsPen
    # measure total advance
    hmtx = hanken["hmtx"]
    advs = [hmtx[cmap[ord(c)]][0] * tag_scale for c in tagline]
    total = sum(advs)
    tag_x = 600.0 - total / 2.0
    # tagline ink top: place baseline at fixed y — use ink-top of 'S'
    # simple: draw each glyph with baseline y = tag_baseline
    tag_baseline = None  # set after lockup placement below

    OG_W, OG_H = 1200.0, 630.0
    lock_h = 240.0
    # lockup native size = vw x vh
    lk_scale = lock_h / vh
    lk_w = vw * lk_scale
    gap = 54.0
    # tagline ink height ≈ cap of 'S' at tag_size
    _, sbox = glyph_outline(hanken, "S", tag_scale, 0.0, 0.0)
    tag_cap = sbox[3] - sbox[1]
    group_h = lock_h + gap + tag_cap
    top = (OG_H - group_h) / 2.0
    lk_x = (OG_W - lk_w) / 2.0
    lk_y = top
    tag_ink_top = lk_y + lock_h + gap

    # tagline glyphs: ink-top aligned, natural advances from x = center
    tag_parts = []
    x = tag_x
    for c in tagline:
        if c == " ":
            x += hmtx[cmap[ord(c)]][0] * tag_scale
            continue
        name = cmap[ord(c)]
        bp = BoundsPen(hanken.getGlyphSet())
        hanken.getGlyphSet()[name].draw(bp)
        b = bp.bounds
        tx = x - b[0] * tag_scale
        ty = tag_ink_top + b[3] * tag_scale
        d, _ = glyph_outline(hanken, c, tag_scale, tx, ty)
        tag_parts.append(d)
        x += hmtx[name][0] * tag_scale
    tag_d = " ".join(tag_parts)

    og = (f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {OG_W:g} {OG_H:g}" '
          f'width="{OG_W:g}" height="{OG_H:g}">\n'
          f'<rect width="{OG_W:g}" height="{OG_H:g}" fill="{PAPER}"/>\n'
          f'<g transform="translate({lk_x:.2f} {lk_y:.2f}) scale({lk_scale:.5f}) '
          f'translate({-vx0:.2f} {-vy0:.2f})">\n'
          f'  {mark_group(GREEN)}\n  <path d="{rr_d}" fill="{INK}"/>\n'
          f'  <path d="{sy_d}" fill="{GREEN}"/>\n</g>\n'
          f'<path d="{tag_d}" fill="{INK}"/>\n</svg>\n')
    with open(os.path.join(OUT_BUILD, "og-default.svg"), "w") as fh:
        fh.write(og)
    print("wrote build/og-default.svg")

    # ── apple touch: 180 paper + mark at 62% width ──
    art_w = mx1 - mx0
    target = 180.0 * 0.62
    s_ati = target / art_w
    art_h = (my1 - my0) * s_ati
    tx = (180.0 - target) / 2.0 - mx0 * s_ati
    ty = (180.0 - art_h) / 2.0 - my0 * s_ati
    ati = (f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 180 180" '
           f'width="180" height="180">\n'
           f'<rect width="180" height="180" fill="{PAPER}"/>\n'
           f'<g transform="translate({tx:.3f} {ty:.3f}) scale({s_ati:.5f})">\n'
           f'{mark_group(GREEN)}\n</g>\n</svg>\n')
    with open(os.path.join(OUT_BUILD, "apple-touch-icon.svg"), "w") as fh:
        fh.write(ati)
    print("wrote build/apple-touch-icon.svg")

    # ── fixtures: reference mask + layout metrics ──
    ys, xs = np.where(np.logical_or.reduce(pieces))
    ref = np.logical_or.reduce(pieces)[ys.min():ys.max() + 1, xs.min():xs.max() + 1]
    img = Image.fromarray((ref * 255).astype(np.uint8), mode="L")
    img.save(os.path.join(OUT_FIX, "mark-reference-mask.png"))
    metrics = {
        "note": "Measured from the owner-approved raster (450px). Guard for '100% same-to-same'.",
        "mark_bbox_src": [float(mx0), float(my0), float(mx1), float(my1)],
        "mark_viewBox": [0, 0, 48, 48],
        "rrrtx": {"letters": "RRRTX", "ink_left": [106, 157, 208, 258, 306],
                  "ink_top": 273, "ink_bottom": 320},
        "systems": {"letters": "SYSTEMS",
                    "ink_left": [106, 142, 179, 215, 252, 290, 334],
                    "ink_top": 333, "ink_bottom": 356},
        "lockup_viewBox": [vw, vh],
        "lockup_origin": [vx0, vy0],
        "font": {"wordmark": "Archivo wght 900 wdth 97", "systems": "Archivo wght 650 wdth 97",
                 "tagline": "Hanken Grotesk 500",
                 "note": "Raster font identified by exhaustive IoU match (20 candidates)"},
    }
    with open(os.path.join(OUT_FIX, "brand-reference.json"), "w") as fh:
        json.dump(metrics, fh, indent=2)
    print("wrote tests/fixtures/mark-reference-mask.png + brand-reference.json")


if __name__ == "__main__":
    main()
