#!/usr/bin/env python3
"""Contact sheets of rendered frames: each shot at 10 / 50 / 90 % of its length, labelled, one sheet per set.

    ~/.cache/edstudio/sdxl/bin/python tools/sheet.py <tag> [--sets town,north] [--shots A01,B05] [--out DIR] [--w 150]

Reads frames/<tag>/<set>/<blender frame>.jpg (the nearest rendered frame to each moment) and writes
<out>/<tag>_<set>_<n>.jpg (default out = stills/sheets), 8 shots a row, ~40 shots a sheet.
"""
import os
import sys

from PIL import Image, ImageDraw, ImageFont

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
sys.path.insert(0, ROOT)
import timeline as tl  # noqa: E402


def opt(name, default=None):
    return sys.argv[sys.argv.index(name) + 1] if name in sys.argv else default


def nearest(d, f):
    for k in range(0, 40):
        for g in (f - k, f + k):
            p = os.path.join(d, "%06d.jpg" % g)
            if os.path.exists(p):
                return p
    return None


def main():
    tag = sys.argv[1]
    sets = opt("--sets")
    sets = sets.split(",") if sets else list(tl.SETS)
    shots = opt("--shots")
    shots = set(shots.split(",")) if shots else None
    out = opt("--out", os.path.join(ROOT, "stills", "sheets"))
    W = int(opt("--w", "150"))
    H = int(W * 16 / 9)
    os.makedirs(out, exist_ok=True)
    try:
        font = ImageFont.truetype("/System/Library/Fonts/Helvetica.ttc", 16)
    except Exception:
        font = ImageFont.load_default()
    for s in sets:
        d = os.path.join(ROOT, "frames", tag, s)
        if not os.path.isdir(d):
            continue
        sids = [sid for sid in tl.shots_of(s) if not shots or sid in shots]
        per_row, rows_per_sheet = 8, 5
        cell_w, cell_h = 3 * W + 8, H + 22
        for n in range(0, len(sids), per_row * rows_per_sheet):
            part = sids[n:n + per_row * rows_per_sheet]
            rows = (len(part) + per_row - 1) // per_row
            sheet = Image.new("RGB", (per_row * (cell_w + 10), rows * (cell_h + 10)), (24, 24, 28))
            dr = ImageDraw.Draw(sheet)
            for k, sid in enumerate(part):
                fr = list(tl.cut(sid))
                x0 = (k % per_row) * (cell_w + 10)
                y0 = (k // per_row) * (cell_h + 10)
                dr.text((x0 + 2, y0 + 2), "%s  %.1fs" % (sid, len(fr) / tl.FPS), fill=(255, 220, 120), font=font)
                for j, u in enumerate((0.1, 0.5, 0.9)):
                    p = nearest(d, tl.bframe(sid, fr[min(len(fr) - 1, int(u * len(fr)))]))
                    if p:
                        im = Image.open(p).convert("RGB").resize((W, H))
                        sheet.paste(im, (x0 + j * (W + 4), y0 + 22))
            path = os.path.join(out, "%s_%s_%d.jpg" % (tag, s, n // (per_row * rows_per_sheet)))
            sheet.save(path, quality=82)
            print(path)


if __name__ == "__main__":
    main()
