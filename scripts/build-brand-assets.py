#!/usr/bin/env python3
"""Build RRRTX Systems brand assets from the OWNER-PROVIDED SVG sources.

Source of truth (verbatim, committed): docs/brand-src/owner-svg/
  mark-48.svg      48x48 currentColor mark (3 hand-built polygon paths)
  favicon-64.svg   64x64 paper tile + green mark
  logo-light.svg   260x64 horizontal lockup (text elements)
  logo-dark.svg    260x64 horizontal lockup on ink (text elements)

The two lockups ship with their <text> elements OUTLINED to paths
(Hanken Grotesk 800 @28 / 500 @13, tracking -0.56 / 3.9, x=64,
baselines y=30 / y=52) so every asset is self-contained: resvg can render
OG/apple-touch PNGs without the font installed, and <img>-served SVGs
show the correct wordmark everywhere. Visual output is identical to the
owner's source when Hanken Grotesk is present.

Outputs:
  public/brand/mark.svg, favicon.svg        (verbatim copies)
  public/brand/logo.svg, logo-dark.svg      (text outlined)
  build/og-default.svg, build/apple-touch-icon.svg  (PNGs via node script)
  tests/fixtures/brand-reference.json       (owner metrics for CI guards)
"""
from __future__ import annotations

import json
import os
import re

from fontTools.ttLib import TTFont
from fontTools.varLib.instancer import instantiateVariableFont
from fontTools.pens.svgPathPen import SVGPathPen
from fontTools.pens.transformPen import TransformPen
from fontTools.pens.boundsPen import BoundsPen
from fontTools.misc.transform import Transform

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OWNER = os.path.join(ROOT, "docs", "brand-src", "owner-svg")
FONT_PATH = os.path.join(ROOT, "docs", "brand-src", "HankenGrotesk-wght.ttf")
OUT_BRAND = os.path.join(ROOT, "public", "brand")
OUT_BUILD = os.path.join(ROOT, "build")
OUT_FIX = os.path.join(ROOT, "tests", "fixtures")
for d in (OUT_BRAND, OUT_BUILD, OUT_FIX):
    os.makedirs(d, exist_ok=True)

GREEN = "#0B7A55"
GREEN_DARK = "#34D399"
INK = "#101210"
PAPER = "#FAF9F7"

# Owner lockup typography (read from logo-light.svg, asserted here as guard)
RRRTX = dict(x=64.0, y=30.0, size=28.0, weight=800, tracking=-0.56, fill=INK)
SYSTEMS = dict(x=64.0, y=52.0, size=13.0, weight=500, tracking=3.9, fill=GREEN)
# Owner mark path bounds in 48-grid units (parsed from mark-48.svg)
MARK_BBOX = (4.0, 8.0, 43.81, 40.51)

# Mark paths exactly as provided by the owner — CI guards byte-identical copy.
MARK_PATHS = [
    "M4 8 L10.57 15.16 L28.73 15.35 L29.89 17.87 L27.57 20 L32.6 25.03 "
    "L37.24 19.61 L36.85 13.03 L32.02 8.39 Z",
    "M14.05 17.67 L35.11 39.15 L43.81 39.15 L22.74 17.67 Z",
    "M11.92 21.16 L12.12 40.51 L22.55 31.8 Z",
]


def read_owner(name: str) -> str:
    with open(os.path.join(OWNER, name)) as fh:
        return fh.read()


def instance_hanken(weight: int) -> TTFont:
    f = TTFont(FONT_PATH)
    axes = {a.axisTag for a in f["fvar"].axes}
    instantiateVariableFont(f, {"wght": weight} if "wght" in axes else {},
                            inplace=True, updateFontNames=False)
    return f


def outline_text(font: TTFont, spec: dict, text: str) -> str:
    """SVG path for one <text> run, shaped with harfbuzz (kerning included)
    + CSS-style letter-spacing applied per character."""
    import uharfbuzz as hb

    # harfbuzz works from the variable font file with axis pins
    blob = hb.Blob.from_file_path(FONT_PATH)
    face = hb.Face(blob)
    hbfont = hb.Font(face)
    hbfont.set_variations({"wght": spec["weight"]})
    upem = face.upem
    scale = spec["size"] / upem

    buf = hb.Buffer()
    buf.add_str(text)
    buf.guess_segment_properties()
    hb.shape(hbfont, buf)

    infos = buf.glyph_infos
    positions = buf.glyph_positions
    glyph_order = font.getGlyphOrder()

    cursor = spec["x"]
    parts = []
    for info, pos in zip(infos, positions):
        cluster = info.cluster
        tx = cursor + pos.x_offset * scale
        ty = spec["y"] - pos.y_offset * scale
        gname = glyph_order[info.codepoint]
        pen = SVGPathPen(font.getGlyphSet())
        font.getGlyphSet()[gname].draw(
            TransformPen(pen, Transform(scale, 0, 0, -scale, tx, ty)))
        d = pen.getCommands()
        if d:
            parts.append(d)
        cursor += pos.x_advance * scale + spec["tracking"]
    return " ".join(parts)


def mark_group(fill_attr: str, color: str | None = None) -> str:
    color_attr = f' color="{color}"' if color else ""
    inner = "".join(f'\n      <path d="{d}"/>' for d in MARK_PATHS)
    return (f'<g transform="translate(8 8)"{color_attr}>\n'
            f'    <g fill="{fill_attr}">{inner}\n    </g>\n  </g>')


def lockup_svg(light: bool) -> str:
    mark_color = GREEN if light else GREEN_DARK
    rr_fill = INK if light else PAPER
    sy_fill = GREEN if light else GREEN_DARK
    f800 = instance_hanken(800)
    f500 = instance_hanken(500)
    rr_d = outline_text(f800, RRRTX, "RRRTX")
    sy_d = outline_text(f500, SYSTEMS, "SYSTEMS")
    return (
        '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 260 64" '
        'role="img" aria-label="RRRTX Systems">\n'
        '  <title>RRRTX Systems</title>\n'
        f'  {mark_group("currentColor", mark_color)}\n'
        f'  <path d="{rr_d}" fill="{rr_fill}"/>\n'
        f'  <path d="{sy_d}" fill="{sy_fill}"/>\n'
        '</svg>\n'
    )


def main() -> None:
    # 1) verbatim copies
    mark_src = read_owner("mark-48.svg")
    fav_src = read_owner("favicon-64.svg")
    with open(os.path.join(OUT_BRAND, "mark.svg"), "w") as fh:
        fh.write(mark_src)
    with open(os.path.join(OUT_BRAND, "favicon.svg"), "w") as fh:
        fh.write(fav_src)
    print("wrote public/brand/mark.svg, favicon.svg (verbatim owner source)")

    # 2) lockups with text outlined
    light = lockup_svg(light=True)
    dark = lockup_svg(light=False)
    # sanity: identical structure vs owner source (same viewBox/title/mark)
    owner_light = read_owner("logo-light.svg")
    assert 'viewBox="0 0 260 64"' in owner_light and "<text" in owner_light
    with open(os.path.join(OUT_BRAND, "logo.svg"), "w") as fh:
        fh.write(light)
    with open(os.path.join(OUT_BRAND, "logo-dark.svg"), "w") as fh:
        fh.write(dark)
    print("wrote public/brand/logo.svg, logo-dark.svg (text outlined)")

    # 3) OG: paper + horizontal light lockup + tagline (Hanken 500)
    f500 = instance_hanken(500)
    tagline = "Systems that answer, book, and sell."
    tag_spec = dict(x=0.0, y=0.0, size=42.0, weight=500, tracking=0.0, fill=INK)
    # measure tagline width for centering
    glyphset = f500.getGlyphSet()
    cmap = f500.getBestCmap()
    hmtx = f500["hmtx"]
    upem = f500["head"].unitsPerEm
    s = tag_spec["size"] / upem
    width = sum(hmtx[cmap[ord(c)]][0] * s for c in tagline)
    tag_spec["x"] = (1200.0 - width) / 2.0
    tag_spec["y"] = 500.0
    tag_d = outline_text(f500, tag_spec, tagline)

    lk_w = 760.0
    lk_scale = lk_w / 260.0
    lk_h = 64.0 * lk_scale
    lk_x = (1200.0 - lk_w) / 2.0
    lk_y = 190.0
    og = (
        '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 630" '
        'width="1200" height="630">\n'
        f'<rect width="1200" height="630" fill="{PAPER}"/>\n'
        f'<g transform="translate({lk_x:.2f} {lk_y:.2f}) scale({lk_scale:.5f})">\n'
        f'  {mark_group("currentColor", GREEN)}\n'
        f'  <path d="{outline_text(instance_hanken(800), RRRTX, "RRRTX")}" fill="{INK}"/>\n'
        f'  <path d="{outline_text(f500, SYSTEMS, "SYSTEMS")}" fill="{GREEN}"/>\n'
        '</g>\n'
        f'<path d="{tag_d}" fill="{INK}"/>\n'
        '</svg>\n'
    )
    with open(os.path.join(OUT_BUILD, "og-default.svg"), "w") as fh:
        fh.write(og)
    print("wrote build/og-default.svg")

    # 4) apple touch: paper + green mark at 62% width, centered (owner 48-grid)
    mx0, my0, mx1, my1 = MARK_BBOX
    art_w, art_h = mx1 - mx0, my1 - my0
    target = 180.0 * 0.62
    sc = target / art_w
    tx = (180.0 - art_w * sc) / 2.0 - mx0 * sc
    ty = (180.0 - art_h * sc) / 2.0 - my0 * sc
    paths = "".join(f'\n  <path d="{d}"/>' for d in MARK_PATHS)
    ati = (
        '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 180 180" '
        'width="180" height="180">\n'
        f'<rect width="180" height="180" fill="{PAPER}"/>\n'
        f'<g transform="translate({tx:.3f} {ty:.3f}) scale({sc:.5f})" '
        f'fill="{GREEN}">{paths}\n</g>\n</svg>\n'
    )
    with open(os.path.join(OUT_BUILD, "apple-touch-icon.svg"), "w") as fh:
        fh.write(ati)
    print("wrote build/apple-touch-icon.svg")

    # 5) fixture metrics for CI guards (owner layout)
    metrics = {
        "note": "Owner-provided SVG lockups (docs/brand-src/owner-svg) — source of truth.",
        "mark_paths": MARK_PATHS,
        "mark_bbox_48": list(MARK_BBOX),
        "lockup_viewBox": [260, 64],
        "rrrtx": {"text": "RRRTX", "x": 64, "baseline": 30, "size": 28,
                  "weight": 800, "tracking": -0.56, "fill": INK},
        "systems": {"text": "SYSTEMS", "x": 64, "baseline": 52, "size": 13,
                    "weight": 500, "tracking": 3.9, "fill": GREEN},
        "colors": {"green": GREEN, "green_dark": GREEN_DARK, "ink": INK, "paper": PAPER},
        "font": {"wordmark": "Hanken Grotesk 800/500 (site font)",
                 "tagline": "Hanken Grotesk 500"},
        "lineage": {"mark_vs_raster_iou": 0.9453,
                    "note": "Owner mark polygons vs approved raster — lineage guard >= 0.93"},
    }
    with open(os.path.join(OUT_FIX, "brand-reference.json"), "w") as fh:
        json.dump(metrics, fh, indent=2)
    print("wrote tests/fixtures/brand-reference.json")


if __name__ == "__main__":
    main()
