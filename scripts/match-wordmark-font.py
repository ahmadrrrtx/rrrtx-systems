#!/usr/bin/env python3
"""Fast wordmark font ID: per-glyph shape IoU (bbox-normalized) + width-ratio
fit against the approved raster."""
from __future__ import annotations

import os
import glob
import numpy as np
from PIL import Image, ImageDraw, ImageFont
from fontTools.ttLib import TTFont
from fontTools.varLib.instancer import instantiateVariableFont

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
CAND = os.path.join(ROOT, "docs/brand-src", "candidates")

im = np.asarray(Image.open("/home/user/uploads/image-1.png").convert("RGB")).astype(int)

def comps(mask, y0, y1):
    from scipy import ndimage
    m = np.zeros_like(mask)
    m[y0:y1] = mask[y0:y1]
    lab, n = ndimage.label(m)
    sizes = ndimage.sum(m, lab, range(1, n + 1))
    out = []
    for i in np.argsort(sizes)[::-1]:
        if sizes[i] < 30:
            break
        ys, xs = np.where(lab == i + 1)
        out.append((int(xs.min()), m[ys.min():ys.max()+1, xs.min():xs.max()+1].astype(bool)))
    return out  # sorted by x? not yet

black = (im[:, :, 0] < 110) & (im[:, :, 1] < 110) & (im[:, :, 2] < 110)
green = (im[:, :, 1] > im[:, :, 0] + 25) & (im[:, :, 1] > im[:, :, 2] + 10) & (im[:, :, 1] > 60) & (im[:, :, 0] < 160)

rr = sorted(comps(black, 270, 325), key=lambda t: t[0])           # R R R T X
sy = sorted(comps(green, 330, 360), key=lambda t: t[0])            # S Y S T E M S
rr_masks = [m for _, m in rr]
sys_masks = [m for _, m in sy]
rr_letters = "RRRTX"
sys_letters = "SYSTEMS"
rr_caps = [m.shape[0] for m in rr_masks]
sys_caps = [m.shape[0] for m in sys_masks]
rr_widths = [m.shape[1] for m in rr_masks]
sys_widths = [m.shape[1] for m in sys_masks]
print("raster RR caps", rr_caps, "widths", rr_widths)
print("raster SY caps", sys_caps, "widths", sys_widths)

def glyph_mask(font: ImageFont.FreeTypeFont, ch: str) -> np.ndarray | None:
    img = Image.new("L", (400, 400), 0)
    d = ImageDraw.Draw(img)
    d.text((50, 300), ch, font=font, fill=255, anchor="ls")
    a = np.asarray(img) > 110
    if not a.any():
        return None
    ys, xs = np.where(a)
    return a[ys.min():ys.max()+1, xs.min():xs.max()+1]

def shape_iou(a: np.ndarray, b: np.ndarray, box: int = 64) -> float:
    from PIL import Image as I
    A = np.asarray(I.fromarray((a * 255).astype(np.uint8)).resize((box, box), I.LANCZOS)) > 110
    B = np.asarray(I.fromarray((b * 255).astype(np.uint8)).resize((box, box), I.LANCZOS)) > 110
    return (A & B).sum() / (A | B).sum()

def load_at(path: str, weight: int | None, cap: int) -> ImageFont.FreeTypeFont | None:
    p = path
    if weight is not None:
        try:
            f = TTFont(path)
            if "fvar" in f:
                axes = {a.axisTag for a in f["fvar"].axes}
                pin = {k: v for k, v in (("wght", weight), ("opsz", 32)) if k in axes}
                if pin:
                    instantiateVariableFont(f, pin, inplace=True, updateFontNames=False)
                    p = "/tmp/_inst_%d.ttf" % weight
                    f.save(p)
        except Exception:
            p = path
    try:
        probe = ImageFont.truetype(p, 100)
        bb = probe.getbbox("H")
        cap100 = bb[3] - bb[1]
        size = max(8, int(round(100 * cap / cap100)))
        return ImageFont.truetype(p, size)
    except Exception:
        return None

fonts = sorted(glob.glob(os.path.join(CAND, "*.ttf")))
fonts += [
    os.path.join(ROOT, "docs/brand-src/HankenGrotesk-wght.ttf"),
    os.path.join(ROOT, "public/fonts/DejaVuSans-Bold.ttf"),
]

def evaluate(fp, letters, raster_masks, raster_widths, raster_caps, weights):
    name = os.path.basename(fp)
    results = []
    for w in weights:
        # RRRTX letters use one cap height (47.5 avg)
        cap = int(round(np.mean(raster_caps)))
        font = load_at(fp, w, cap)
        if font is None:
            continue
        # per-glyph
        ious = []
        wr = []
        glyphs = {}
        ok = True
        uniq = sorted(set(letters))
        for ch in uniq:
            m = glyph_mask(font, ch)
            if m is None:
                ok = False
                break
            glyphs[ch] = m
        if not ok:
            continue
        for ch, rm, rw in zip(letters, raster_masks, raster_widths):
            gm = glyphs[ch]
            ious.append(shape_iou(rm, gm))
            wr.append((gm.shape[1] / rw))  # font/raster width ratio at same cap
        mean_iou = float(np.mean(ious))
        # width ratio should be ~1.0; penalize deviation in log space
        width_pen = float(np.mean([abs(np.log(r)) for r in wr]))
        score = mean_iou - 0.5 * width_pen
        results.append((score, mean_iou, width_pen, w, name))
    return results

print("\n=== RRRTX ===")
allr = []
for fp in fonts:
    allr += evaluate(fp, rr_letters, rr_masks, rr_widths, rr_caps, [800, 900, 700])
for s, iou, wp, w, name in sorted(allr, reverse=True)[:12]:
    print(f"  score {s:.4f} | shapeIoU {iou:.4f} | widthPen {wp:.4f} | wght {w} | {name}")

print("\n=== SYSTEMS ===")
allr2 = []
for fp in fonts:
    allr2 += evaluate(fp, sys_letters, sys_masks, sys_widths, sys_caps, [500, 600, 400])
for s, iou, wp, w, name in sorted(allr2, reverse=True)[:12]:
    print(f"  score {s:.4f} | shapeIoU {iou:.4f} | widthPen {wp:.4f} | wght {w} | {name}")
