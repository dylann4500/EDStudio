#!/usr/bin/env python3
"""Decal faces for the blocky cast: one atlas per layer per face style, plus a static detail sheet.

    ~/.cache/edstudio/sdxl/bin/python tools/make_faces.py          -> assets/faces/<style>_<layer>.png + faces.json

Each atlas is a row of 512 px cells (transparent PNG). The head shader (blender/blocky.py) maps one cell onto the front
of the head and picks the cell per frame with a keyed index, so brows, eyes, mouth and tears change independently:
blinks and mouth flaps ride on top of any expression. Black ink, white glints, CLEARLY blue tears (pale ones vanish).
The cell = the head's width (0.40 m adult); x right = the character's left; y down.
"""
import json
import math
import os

from PIL import Image, ImageDraw, ImageFilter

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT = os.path.join(ROOT, "assets", "faces")
S = 1024                    # drawn at 2x, saved at 512
INK = (28, 20, 24, 255)
GLINT = (255, 255, 255, 255)
TEAR = (52, 150, 245, 255)
TEAR_RIM = (22, 92, 196, 255)
MOUTH_IN = (110, 32, 38, 255)
TONGUE = (226, 104, 112, 255)
TEETH = (250, 248, 244, 255)

EYES = ["open", "wide", "happy", "closed", "half", "sad", "squint", "teary", "soft", "closed_sad", "look_up", "look_down"]
BROWS = ["neutral", "up", "sad", "angry", "smug", "soft", "worried", "flat"]
MOUTH = ["smile", "grin", "flat", "o", "open", "talk_e", "small", "frown", "wobble", "smirk", "laugh", "shout", "cry_open", "talk_o",
         "pout", "gasp"]
FX = ["none", "blush", "tear_well", "tear_a", "tear_b", "sweat", "drop_L", "blush_tear_a", "blush_tear_b"]

STYLES = {
    # eye centre x offset from the middle (fraction of the cell), eye centre y, eye half-width/height, brow gap above the eye,
    # brow length + thickness, lashes, mouth y + half-width
    "teddy":     dict(ex=0.175, ey=0.43, ew=0.050, eh=0.072, bg=0.085, bl=0.090, bt=0.030, lash=0, my=0.70, mw=0.105),
    "teddy_kid": dict(ex=0.180, ey=0.45, ew=0.060, eh=0.085, bg=0.090, bl=0.085, bt=0.028, lash=0, my=0.71, mw=0.100),
    "teddy_old": dict(ex=0.170, ey=0.44, ew=0.042, eh=0.058, bg=0.075, bl=0.095, bt=0.034, lash=0, my=0.71, mw=0.105, wrinkle=1),
    "rosie":     dict(ex=0.175, ey=0.44, ew=0.052, eh=0.076, bg=0.088, bl=0.085, bt=0.022, lash=1, my=0.70, mw=0.095),
    "rosie_kid": dict(ex=0.180, ey=0.46, ew=0.062, eh=0.088, bg=0.092, bl=0.080, bt=0.021, lash=1, my=0.71, mw=0.090),
    "rosie_old": dict(ex=0.170, ey=0.45, ew=0.045, eh=0.062, bg=0.078, bl=0.088, bt=0.022, lash=1, my=0.71, mw=0.095, wrinkle=1),
    "extra":     dict(ex=0.175, ey=0.44, ew=0.048, eh=0.068, bg=0.085, bl=0.085, bt=0.026, lash=0, my=0.70, mw=0.095),
    "baby":      dict(ex=0.190, ey=0.47, ew=0.070, eh=0.085, bg=0.095, bl=0.070, bt=0.020, lash=0, my=0.72, mw=0.085),
}
DETAIL = {"rosie": ["freckles"], "rosie_kid": ["freckles", "blush"], "rosie_old": ["freckles", "wrinkles"], "teddy_kid": ["blush"],
          "teddy_old": ["wrinkles"], "teddy": [], "extra": [], "baby": ["blush"]}


def P(x, y):
    return (x * S, y * S)


def ell(d, cx, cy, rx, ry, fill):
    d.ellipse((cx * S - rx * S, cy * S - ry * S, cx * S + rx * S, cy * S + ry * S), fill=fill)


def arc_pts(cx, cy, rx, ry, a0, a1, n=40):
    return [P(cx + rx * math.cos(math.radians(a0 + (a1 - a0) * k / n)), cy + ry * math.sin(math.radians(a0 + (a1 - a0) * k / n))) for k in range(n + 1)]


def stroke(d, pts, w):
    """A thick round-capped ink stroke through points (fractions of the cell)."""
    w = int(w * S)
    d.line(pts, fill=INK, width=w, joint="curve")
    for p in (pts[0], pts[-1]):
        d.ellipse((p[0] - w / 2, p[1] - w / 2, p[0] + w / 2, p[1] + w / 2), fill=INK)


def mask_poly(size, poly):
    m = Image.new("L", size, 0)
    ImageDraw.Draw(m).polygon(poly, fill=255)
    return m


def cell():
    return Image.new("RGBA", (S, S), (0, 0, 0, 0))


def save_row(cells, path):
    row = Image.new("RGBA", (512 * len(cells), 512), (0, 0, 0, 0))
    for k, c in enumerate(cells):
        row.paste(c.resize((512, 512), Image.LANCZOS), (512 * k, 0))
    row.save(path)


# ─────────────────────────────── eyes ───────────────────────────────

def one_eye(im, st, side, kind):
    """side = -1 (viewer's left = the character's right) or +1."""
    d = ImageDraw.Draw(im)
    cx, cy, rx, ry = 0.5 + side * st["ex"], st["ey"], st["ew"], st["eh"]
    lw = st["bt"] * 0.9
    glint = True
    if kind in ("open", "teary", "look_up", "look_down"):
        dy = {"look_up": -0.012, "look_down": 0.014}.get(kind, 0.0)
        ell(d, cx, cy + dy, rx, ry, INK)
    elif kind == "wide":
        ell(d, cx, cy - 0.006, rx * 1.28, ry * 1.25, INK)
    elif kind in ("half", "sad", "soft"):
        # an eye with a lid: the oval clipped by the lid line (sad: the lid drops toward the outer corner)
        e = cell()
        ell(ImageDraw.Draw(e), cx, cy, rx, ry, INK)
        if kind == "half":
            lid = [(-1, cy - ry * 0.05), (1, cy - ry * 0.05)]
        elif kind == "soft":
            lid = [(-1, cy + ry * 0.12), (1, cy + ry * 0.12)]
        else:
            inner, outer = cy - ry * 0.55, cy + ry * 0.05            # inner corner high, outer low
            lid = [(0.5, inner), (0.5 + side * 0.5, outer + (outer - inner) * 1.2)]
        (x0, y0), (x1, y1) = lid
        poly = [P(x0, y0), P(x1, y1), P(x1, 1.2), P(x0, 1.2)] if x1 > x0 else [P(x1, y1), P(x0, y0), P(x0, 1.2), P(x1, 1.2)]
        m = mask_poly((S, S), poly)
        im.paste(e, (0, 0), Image.composite(e, Image.new("RGBA", (S, S)), m).getchannel("A"))
        # the lid line itself
        if kind == "half" or kind == "soft":
            yy = y0
            stroke(d, [P(cx - rx * 1.15, yy), P(cx + rx * 1.15, yy)], lw * 0.8)
        else:
            t0 = cx - side * rx * 1.1
            t1 = cx + side * rx * 1.15
            f = lambda x: y0 + (y1 - y0) * (x - x0) / (x1 - x0)
            stroke(d, [P(t0, f(t0)), P(t1, f(t1))], lw * 0.8)
        glint = kind != "half"
    elif kind == "happy":
        stroke(d, arc_pts(cx, cy + ry * 0.35, rx * 1.05, ry * 0.85, 200, 340), lw)
        glint = False
    elif kind == "closed":
        stroke(d, arc_pts(cx, cy - ry * 0.25, rx * 1.05, ry * 0.45, 20, 160), lw)
        glint = False
    elif kind == "closed_sad":
        # squeezed shut, the inner end lifted (crying)
        pts = [P(cx + side * rx * 1.1, cy + ry * 0.25), P(cx, cy + ry * 0.05), P(cx - side * rx * 1.05, cy - ry * 0.35)]
        stroke(d, pts, lw)
        glint = False
    elif kind == "squint":
        pts = [P(cx - side * rx * 1.1, cy - ry * 0.55), P(cx + side * rx * 0.75, cy), P(cx - side * rx * 1.1, cy + ry * 0.55)]
        stroke(d, pts, lw)
        glint = False
    if glint:
        big = 0.36 if kind != "teary" else 0.48
        gy = cy + {"look_up": -0.012, "look_down": 0.014}.get(kind, 0.0)
        if kind == "wide":
            ell(d, cx + rx * 0.38, gy - ry * 0.42, rx * 0.30, rx * 0.30, GLINT)
        elif kind in ("sad", "soft"):
            ell(d, cx + rx * 0.35, gy + ry * 0.35, rx * 0.28, rx * 0.28, GLINT)
        else:
            ell(d, cx + rx * 0.35, gy - ry * 0.38, rx * big, rx * big, GLINT)
            ell(d, cx - rx * 0.35, gy + ry * 0.45, rx * 0.16, rx * 0.16, GLINT)
        if kind == "teary":
            ell(d, cx - rx * 0.30, gy + ry * 0.05, rx * 0.22, rx * 0.22, GLINT)
            # a wet blue line along the bottom of the eye
            d.line(arc_pts(cx, cy + ry * 0.05, rx * 1.05, ry * 1.0, 25, 155), fill=TEAR, width=int(0.016 * S))
    if st["lash"] and kind in ("open", "wide", "teary", "half", "sad", "soft", "look_up", "look_down"):
        k = 1.25 if kind == "wide" else 1.0
        ox = cx + side * rx * 0.95 * k
        top = cy - ry * (0.75 if kind not in ("half", "soft") else 0.05) * k
        for j, (dx, dy) in enumerate(((0.030, -0.018), (0.034, 0.004))):
            stroke(d, [P(ox, top + j * 0.016), P(ox + side * dx, top + j * 0.016 + dy)], st["bt"] * 0.55)


def eyes(st, kind):
    im = cell()
    for side in (-1, 1):
        one_eye(im, st, side, kind)
    return im


# ─────────────────────────────── brows ───────────────────────────────

def brows(st, kind):
    im = cell()
    d = ImageDraw.Draw(im)
    for side in (-1, 1):
        cx = 0.5 + side * st["ex"]
        y = st["ey"] - st["eh"] - st["bg"] + 0.03
        L = st["bl"]
        inner, outer = cx - side * L * 0.55, cx + side * L * 0.5
        yi = yo = y
        arch = 0.012
        if kind == "up":
            yi = yo = y - 0.035
            arch = 0.02
        elif kind == "sad":
            yi, yo, arch = y - 0.03, y + 0.012, -0.004
        elif kind == "angry":
            yi, yo, arch = y + 0.028, y - 0.018, 0.0
        elif kind == "smug":
            if side == 1:
                yi, yo, arch = y - 0.04, y - 0.03, 0.02
            else:
                yi, yo, arch = y + 0.012, y + 0.008, 0.004
        elif kind == "soft":
            yi, yo, arch = y - 0.018, y - 0.004, 0.006
        elif kind == "worried":
            yi, yo, arch = y - 0.05, y - 0.008, 0.0
        elif kind == "flat":
            yi = yo = y + 0.004
            arch = 0.0
        mid = ((inner + outer) / 2, (yi + yo) / 2 - arch)
        pts = [P(inner, yi), P(mid[0], mid[1]), P(outer, yo)]
        # a curve through three points
        curve = []
        for k in range(21):
            t = k / 20
            x = (1 - t) ** 2 * pts[0][0] + 2 * (1 - t) * t * pts[1][0] + t * t * pts[2][0]
            yy = (1 - t) ** 2 * pts[0][1] + 2 * (1 - t) * t * pts[1][1] + t * t * pts[2][1]
            curve.append((x, yy))
        stroke(d, curve, st["bt"])
    return im


# ─────────────────────────────── mouths ───────────────────────────────

def mouth(st, kind):
    im = cell()
    d = ImageDraw.Draw(im)
    cx, cy, w = 0.5, st["my"], st["mw"]
    lw = st["bt"] * 0.85

    def filled(poly_fn, interior=MOUTH_IN, tongue=True, teeth=False):
        m = cell()
        md = ImageDraw.Draw(m)
        pts = poly_fn()
        md.polygon(pts, fill=interior)
        if tongue:
            ys = [p[1] for p in pts]
            ell(md, cx, max(ys) / S - 0.010, w * 0.45, 0.026, TONGUE)
        if teeth:
            ys = [p[1] for p in pts]
            top = min(ys)
            md.rectangle((cx * S - w * 0.85 * S, top, cx * S + w * 0.85 * S, top + 0.022 * S), fill=TEETH)
        mask = mask_poly((S, S), pts)
        im.paste(m, (0, 0), mask)
        d.line(pts + [pts[0]], fill=INK, width=int(lw * 0.7 * S), joint="curve")

    if kind == "smile":
        stroke(d, arc_pts(cx, cy - 0.035, w, 0.05, 25, 155), lw)
    elif kind == "small":
        stroke(d, arc_pts(cx, cy - 0.02, w * 0.5, 0.025, 25, 155), lw)
    elif kind == "flat":
        stroke(d, [P(cx - w * 0.6, cy), P(cx + w * 0.6, cy)], lw)
    elif kind == "frown":
        stroke(d, arc_pts(cx, cy + 0.04, w * 0.75, 0.04, 205, 335), lw)
    elif kind == "pout":
        stroke(d, arc_pts(cx, cy + 0.02, w * 0.35, 0.02, 200, 340), lw)
    elif kind == "smirk":
        stroke(d, [P(cx - w * 0.55, cy + 0.006), P(cx + w * 0.15, cy + 0.004), P(cx + w * 0.62, cy - 0.03)], lw)
    elif kind == "wobble":
        pts = [P(cx - w * 0.7 + w * 1.4 * k / 24, cy + 0.012 * math.sin(k / 24 * math.pi * 4) + 0.015 * (abs(k - 12) / 12) ** 2) for k in range(25)]
        stroke(d, pts, lw)
    elif kind == "o":
        filled(lambda: arc_pts(cx, cy, w * 0.32, 0.04, 0, 360), tongue=False)
    elif kind == "gasp":
        filled(lambda: arc_pts(cx, cy + 0.005, w * 0.42, 0.06, 0, 360), tongue=True)
    elif kind == "talk_o":
        filled(lambda: arc_pts(cx, cy, w * 0.26, 0.032, 0, 360), tongue=False)
    elif kind == "open":
        filled(lambda: arc_pts(cx, cy - 0.012, w * 0.55, 0.05, 0, 180))
    elif kind == "talk_e":
        filled(lambda: arc_pts(cx, cy - 0.008, w * 0.75, 0.03, 0, 180), tongue=False, teeth=True)
    elif kind == "grin":
        filled(lambda: arc_pts(cx, cy - 0.03, w * 1.0, 0.07, 0, 180), tongue=True, teeth=True)
    elif kind == "laugh":
        filled(lambda: arc_pts(cx, cy - 0.035, w * 0.95, 0.10, 0, 180), tongue=True, teeth=True)
    elif kind == "shout":
        filled(lambda: [P(cx - w * 0.75, cy - 0.04), P(cx + w * 0.75, cy - 0.04), P(cx + w * 0.5, cy + 0.06), P(cx - w * 0.5, cy + 0.06)],
               tongue=True, teeth=True)
    elif kind == "cry_open":
        filled(lambda: arc_pts(cx, cy + 0.05, w * 0.75, 0.085, 195, 345) + [P(cx + w * 0.55, cy + 0.06), P(cx - w * 0.55, cy + 0.06)],
               tongue=True)
    return im


# ─────────────────────────────── tears, blush, sweat ───────────────────────────────

def tear_stream(d, st, side, phase):
    cx, cy, rx, ry = 0.5 + side * st["ex"], st["ey"], st["ew"], st["eh"]
    x = cx + side * rx * 0.25
    y0 = cy + ry * 0.75
    w = 0.026
    pts = []
    for k in range(17):
        t = k / 16
        pts.append(P(x + side * 0.012 * math.sin(t * 3.0 + phase), y0 + t * 0.30))
    d.line(pts, fill=TEAR_RIM, width=int((w + 0.010) * S), joint="curve")
    d.line(pts, fill=TEAR, width=int(w * S), joint="curve")
    # highlight
    hl = [(p[0] - side * 0.004 * S, p[1]) for p in pts[2:12]]
    d.line(hl, fill=(200, 236, 255, 255), width=int(0.006 * S), joint="curve")
    # a drop at the end
    ex, ey = pts[-1][0] / S, pts[-1][1] / S + 0.012 + 0.012 * ((phase * 0.7) % 1)
    ell(d, ex, ey, 0.022, 0.026, TEAR_RIM)
    ell(d, ex, ey, 0.017, 0.021, TEAR)
    ell(d, ex - 0.006, ey - 0.007, 0.005, 0.006, (220, 244, 255, 255))


def tear_well(d, st, side):
    cx, cy, rx, ry = 0.5 + side * st["ex"], st["ey"], st["ew"], st["eh"]
    d.line(arc_pts(cx, cy + ry * 0.55, rx * 1.15, ry * 0.45, 20, 160), fill=TEAR_RIM, width=int(0.02 * S))
    d.line(arc_pts(cx, cy + ry * 0.55, rx * 1.15, ry * 0.45, 20, 160), fill=TEAR, width=int(0.013 * S))
    ex, ey = cx + side * rx * 0.6, cy + ry * 1.05
    ell(d, ex, ey, 0.014, 0.018, TEAR_RIM)
    ell(d, ex, ey, 0.010, 0.014, TEAR)


def blush(im, st, k=1.0):
    b = cell()
    bd = ImageDraw.Draw(b)
    for side in (-1, 1):
        cx = 0.5 + side * (st["ex"] + 0.04)
        ell(bd, cx, st["ey"] + st["eh"] + 0.065, 0.06, 0.032, (240, 110, 120, int(150 * k)))
    b = b.filter(ImageFilter.GaussianBlur(10))
    im.alpha_composite(b)


def fx(st, kind):
    im = cell()
    d = ImageDraw.Draw(im)
    if kind.startswith("blush"):
        blush(im, st)
    if kind == "tear_well":
        for s in (-1, 1):
            tear_well(d, st, s)
    if kind.endswith("tear_a"):
        for s in (-1, 1):
            tear_stream(d, st, s, 0.0)
    if kind.endswith("tear_b"):
        for s in (-1, 1):
            tear_stream(d, st, s, 1.6)
    if kind == "drop_L":
        tear_well(d, st, 1)
        tear_stream(d, st, 1, 0.8)
    if kind == "sweat":
        x, y = 0.5 + st["ex"] + 0.12, st["ey"] - 0.14
        d.polygon([P(x, y - 0.05), P(x - 0.025, y + 0.005), P(x + 0.025, y + 0.005)], fill=TEAR_RIM)
        ell(d, x, y + 0.012, 0.026, 0.026, TEAR_RIM)
        ell(d, x, y + 0.012, 0.020, 0.020, TEAR)
        d.polygon([P(x, y - 0.04), P(x - 0.019, y + 0.006), P(x + 0.019, y + 0.006)], fill=TEAR)
    return im


def detail(st, items):
    im = cell()
    d = ImageDraw.Draw(im)
    if "blush" in items:
        blush(im, st, 0.55)
    if "freckles" in items:
        dots = [(-0.06, 0.03), (-0.035, 0.045), (-0.085, 0.05), (-0.05, 0.065), (0.06, 0.03), (0.035, 0.045), (0.085, 0.05),
                (0.05, 0.065), (-0.012, 0.035), (0.014, 0.04)]
        for dx, dy in dots:
            ell(d, 0.5 + dx, st["ey"] + st["eh"] + dy, 0.0085, 0.0085, (150, 88, 60, 210))
    if "wrinkles" in items:
        col = (120, 82, 70, 150)
        for side in (-1, 1):
            cx = 0.5 + side * (st["ex"] + st["ew"] + 0.03)
            for j in (-1, 0, 1):
                d.line([P(cx, st["ey"] + j * 0.022), P(cx + side * 0.035, st["ey"] + j * 0.03)], fill=col, width=int(0.008 * S))
            mx = 0.5 + side * (st["mw"] + 0.035)
            d.line(arc_pts(mx - side * 0.04, st["my"] - 0.03, 0.04, 0.06, (-30 if side > 0 else 150), (30 if side > 0 else 210)), fill=col,
                   width=int(0.008 * S))
        d.line([P(0.43, st["ey"] - st["eh"] - st["bg"] - 0.03), P(0.57, st["ey"] - st["eh"] - st["bg"] - 0.03)], fill=col, width=int(0.007 * S))
    return im


def main():
    os.makedirs(OUT, exist_ok=True)
    for name, st in STYLES.items():
        save_row([eyes(st, k) for k in EYES], os.path.join(OUT, "%s_eyes.png" % name))
        save_row([brows(st, k) for k in BROWS], os.path.join(OUT, "%s_brows.png" % name))
        save_row([mouth(st, k) for k in MOUTH], os.path.join(OUT, "%s_mouth.png" % name))
        save_row([fx(st, k) for k in FX], os.path.join(OUT, "%s_fx.png" % name))
        save_row([detail(st, DETAIL.get(name, []))], os.path.join(OUT, "%s_detail.png" % name))
    json.dump({"eyes": EYES, "brows": BROWS, "mouth": MOUTH, "fx": FX, "styles": list(STYLES)}, open(os.path.join(OUT, "faces.json"), "w"), indent=1)
    # a proof sheet: every cell of the teddy + rosie atlases on a skin colour
    proof = Image.new("RGB", (512 * 8, 512 * 10), (230, 200, 180))
    r = 0
    for name in ("teddy", "rosie_kid"):
        for layer in ("eyes", "brows", "mouth", "fx"):
            row = Image.open(os.path.join(OUT, "%s_%s.png" % (name, layer)))
            for k in range(min(8, row.width // 512)):
                proof.paste(row.crop((512 * k, 0, 512 * k + 512, 512)), (512 * k, 512 * r), row.crop((512 * k, 0, 512 * k + 512, 512)))
            r += 1
    proof.resize((1024, 1280)).save(os.path.join(OUT, "_proof.jpg"), quality=88)
    print("FACES", OUT)


if __name__ == "__main__":
    main()
