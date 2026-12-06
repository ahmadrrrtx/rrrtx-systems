#!/usr/bin/env python3
"""Build RRRTX Systems brand SVG assets.

- Mark: hand-built paths on a 48x48 grid (geometry traced from the approved
  raster concept, stroke widths unified, coordinates snapped to 0.5).
- Wordmark: set in Hanken Grotesk (OFL) — instantiated at 800 (RRRTX, -2%
  tracking) and 500 (SYSTEMS, +30% tracking) — outlined to paths so the SVGs
  are self-contained (no font dependency, no raster artifacts).
- Colors follow the locked tokens: green #0B7A55 / ink #101210 on light,
  green-dark #34D399 / paper #FAF9F7 on dark.

Outputs (source of truth for tests):
  public/brand/mark.svg
  public/brand/logo.svg
  public/brand/logo-dark.svg
  public/brand/favicon.svg
  build/og-default.svg          (rendered to PNG by scripts/render-brand-pngs.mjs)
  build/apple-touch-icon.svg    (rendered to PNG by scripts/render-brand-pngs.mjs)
"""
from __future__ import annotations

import json
import os
from fontTools.ttLib import TTFont
from fontTools.varLib.instancer import instantiateVariableFont
from fontTools.pens.svgPathPen import SVGPathPen
from fontTools.pens.transformPen import TransformPen
from fontTools.misc.transform import Transform

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
FONT_PATH = os.path.join(ROOT, "docs", "brand-src", "HankenGrotesk-wght.ttf")
OUT_BRAND = os.path.join(ROOT, "public", "brand")
OUT_BUILD = os.path.join(ROOT, "build")
os.makedirs(OUT_BRAND, exist_ok=True)
os.makedirs(OUT_BUILD, exist_ok=True)

# ── Locked tokens ──────────────────────────────────────────────
GREEN = "#0B7A55"
GREEN_DARK = "#34D399"
INK = "#101210"
PAPER = "#FAF9F7"
CAP = 697  # Hanken Grotesk OS/2 sCapHeight @ upem 1000

# ── The mark: three pieces, unified 8-unit strokes, snapped to 0.5 ──
# Coordinates designed on a 48x48 grid. Source raster measurements were
# mapped at s=3/14 then harmonized: bar thickness 8, diagonal leg
# perpendicular width ~7.8 (horizontal run 11 at 45deg), rounded hook cap.
MARK_PATHS = [
    # Bar + hook: top edge -> outer arc (r8) -> tongue down -> rounded tip
    # (r4) -> inner edge up -> bar bottom -> 45deg flag cut on the left.
    "M2 6 L29.5 6 A8 8 0 0 1 37.5 14 L37.5 20.5 A4 4 0 0 1 29.5 20.5 "
    "L29.5 14 L10 14 L2 6 Z",
    # Diagonal leg: 11-unit horizontal band at 45deg, horizontal caps.
    "M12 17 L23 17 L46.5 40.5 L35.5 40.5 Z",
    # Triangle: vertical back, 45deg hypotenuse, point to the right.
    "M10 20.5 L21.5 32.5 L10 42 Z",
]

# Grid -> raster-source units: src = grid*4.64 + (117.72, 57.16)
MARK_TO_SRC = "translate(117.72 57.16) scale(4.64)"


def instance(weight: int) -> TTFont:
    f = TTFont(FONT_PATH)
    instantiateVariableFont(f, {"wght": weight}, inplace=True, updateFontNames=False)
    return f


def glyph_path(font: TTFont, name: str, x: float, baseline: float, scale: float) -> str:
    glyphset = font.getGlyphSet()
    pen = SVGPathPen(glyphset)
    tpen = TransformPen(pen, Transform(scale, 0, 0, -scale, x, baseline))
    glyphset[name].draw(tpen)
    return pen.getCommands()


def layout(font: TTFont, text: str, tracking_em: float, scale: float, baseline: float,
           center_x: float) -> tuple[str, float, float]:
    """Return (path_d, start_x, total_width) with em tracking between glyphs."""
    cmap = font.getBestCmap()
    hmtx = font["hmtx"]
    names = [cmap[ord(c)] for c in text]
    advs = [hmtx[n][0] * scale for n in names]
    # Font size in px: cap height = CAP/upem of the em size.
    em_px = scale * 1000.0
    track_px = tracking_em * em_px
    total = sum(advs) + track_px * (len(names) - 1)
    x = center_x - total / 2.0
    parts = []
    for i, n in enumerate(names):
        parts.append(glyph_path(font, n, x, baseline, scale))
        x += advs[i]
        if i < len(names) - 1:
            x += track_px
    return " ".join(parts), center_x - total / 2.0, total


def svg_doc(w: float, h: float, body: str, extra: str = "") -> str:
    return (
        f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {w:g} {h:g}" '
        f'width="{w:g}" height="{h:g}" fill="none"{extra}>\n{body}\n</svg>\n'
    )


def mark_group(fill: str, transform: str | None = None) -> str:
    inner = "".join(f'<path d="{d}" fill="{fill}"/>' for d in MARK_PATHS)
    if transform:
        return f'<g transform="{transform}">{inner}</g>'
    return inner


def main() -> None:
    f800 = instance(800)
    f500 = instance(500)

    # ── Wordmark metrics (raster source units) ──
    scale_rrrtx = 47.0 / CAP          # cap height 47, baseline y=320
    scale_sys = 23.0 / CAP            # cap height 23, baseline y=356
    rrrtx_d, rrrtx_x0, rrrtx_w = layout(f800, "RRRTX", -0.02, scale_rrrtx, 320.0, 230.0)
    sys_d, sys_x0, sys_w = layout(f500, "SYSTEMS", 0.30, scale_sys, 356.0, 230.0)

    # ── Mark in source units: grid(2..46.5, 6..42) -> src ──
    mark_x0 = 2 * 4.64 + 117.72          # 126.99 ~ 127 (approved left edge)
    mark_x1 = 46.5 * 4.64 + 117.72       # 333.48
    mark_y0 = 6 * 4.64 + 57.16           # 85.0
    mark_y1 = 42 * 4.64 + 57.16          # 252.04

    # ── Lockup bbox (all caps, no descenders) ──
    bx0 = min(mark_x0, rrrtx_x0, sys_x0)
    bx1 = max(mark_x1, rrrtx_x0 + rrrtx_w, sys_x0 + sys_w)
    by0, by1 = mark_y0, 356.0
    pad = 12.0
    vx0, vy0 = bx0 - pad, by0 - pad
    vw, vh = (bx1 - bx0) + 2 * pad, (by1 - by0) + 2 * pad
    ox, oy = vx0, vy0  # content is drawn in source coords; group translates by -o

    print(f"RRRTX  x0={rrrtx_x0:.1f} w={rrrtx_w:.1f} (raster was 106 / 249)")
    print(f"SYSTEMS x0={sys_x0:.1f} w={sys_w:.1f} (raster was 106 / 244)")
    print(f"mark   x[{mark_x0:.1f},{mark_x1:.1f}] y[{mark_y0:.1f},{mark_y1:.1f}]")
    print(f"lockup viewBox 0 0 {vw:.1f} {vh:.1f}")

    mark_light = mark_group(GREEN, MARK_TO_SRC)
    mark_dark = mark_group(GREEN_DARK, MARK_TO_SRC)

    def lockup(mark: str, word: str, sub: str) -> str:
        return (
            f'<g transform="translate({-ox:.2f} {-oy:.2f})">\n'
            f'  {mark}\n'
            f'  <path d="{rrrtx_d}" fill="{word}"/>\n'
            f'  <path d="{sys_d}" fill="{sub}"/>\n'
            f'</g>'
        )

    docs = {
        "mark.svg": svg_doc(48, 48, mark_group("currentColor")),
        "logo.svg": svg_doc(vw, vh, lockup(mark_light, INK, GREEN)),
        "logo-dark.svg": svg_doc(vw, vh, lockup(mark_dark, PAPER, GREEN_DARK)),
        "favicon.svg": svg_doc(
            48, 48,
            f'<rect width="48" height="48" fill="{PAPER}"/>' + mark_group(GREEN),
        ),
    }
    for name, content in docs.items():
        with open(os.path.join(OUT_BRAND, name), "w") as fh:
            fh.write(content)
        print(f"wrote public/brand/{name}")

    # ── OG image source: 1200x630, paper bg, lockup + tagline ──
    OG_W, OG_H = 1200.0, 630.0
    lock_h_px = 240.0
    lock_scale = lock_h_px / vh
    lock_w_px = vw * lock_scale
    tagline = "Systems that answer, book, and sell."
    tag_size = 42.0
    tag_scale = tag_size / 1000.0  # upem 1000 -> px
    # measure tagline width
    _, _, tag_w = layout(f500, tagline, 0.0, tag_scale, 0.0, 0.0)
    gap = 54.0
    group_h = lock_h_px + gap + tag_size * (CAP / 1000.0)
    top = (OG_H - group_h) / 2.0
    lock_x = (OG_W - lock_w_px) / 2.0
    lock_y = top
    tag_baseline = lock_y + lock_h_px + gap + tag_size * (CAP / 1000.0)
    tag_x = (OG_W - tag_w) / 2.0
    tag_d, _, _ = layout(f500, tagline, 0.0, tag_scale, tag_baseline, 600.0)

    og = (
        f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {OG_W:g} {OG_H:g}" '
        f'width="{OG_W:g}" height="{OG_H:g}">\n'
        f'<rect width="{OG_W:g}" height="{OG_H:g}" fill="{PAPER}"/>\n'
        f'<g transform="translate({lock_x:.2f} {lock_y:.2f}) scale({lock_scale:.5f}) '
        f'translate({-ox:.2f} {-oy:.2f})">\n'
        f'  {mark_light}\n  <path d="{rrrtx_d}" fill="{INK}"/>\n'
        f'  <path d="{sys_d}" fill="{GREEN}"/>\n</g>\n'
        f'<path d="{tag_d}" fill="{INK}"/>\n</svg>\n'
    )
    with open(os.path.join(OUT_BUILD, "og-default.svg"), "w") as fh:
        fh.write(og)
    print(f"wrote build/og-default.svg (lock {lock_w_px:.0f}x{lock_h_px:.0f}, tag w={tag_w:.0f})")

    # ── Apple touch icon source: 180x180, paper bg, centered mark ──
    TS = 180.0
    art_w, art_h = 44.5, 36.0  # mark art extents in 48-grid units
    target_w = TS * 0.62
    s = target_w / art_w
    tx = (TS - art_w * s) / 2.0 - 2.0 * s   # grid x starts at 2
    ty = (TS - art_h * s) / 2.0 - 6.0 * s   # grid y starts at 6
    ati = (
        f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {TS:g} {TS:g}" '
        f'width="{TS:g}" height="{TS:g}">\n'
        f'<rect width="{TS:g}" height="{TS:g}" fill="{PAPER}"/>\n'
        f'<g transform="translate({tx:.3f} {ty:.3f}) scale({s:.5f})">\n'
        f'{mark_group(GREEN)}\n</g>\n</svg>\n'
    )
    with open(os.path.join(OUT_BUILD, "apple-touch-icon.svg"), "w") as fh:
        fh.write(ati)
    print("wrote build/apple-touch-icon.svg")

    metrics = {
        "rrrtx": {"x0": rrrtx_x0, "w": rrrtx_w},
        "systems": {"x0": sys_x0, "w": sys_w},
        "lockup_viewBox": [vw, vh],
        "mark_src_bbox": [mark_x0, mark_y0, mark_x1, mark_y1],
    }
    with open(os.path.join(OUT_BUILD, "brand-metrics.json"), "w") as fh:
        json.dump(metrics, fh, indent=2)


if __name__ == "__main__":
    main()
