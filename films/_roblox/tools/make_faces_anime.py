#!/usr/bin/env python3
"""Anime-girl decal faces for Rosie (the owner, Dec 13: "make her look more like an anime girl like in the reference").

The reference = the girl in the studgang Roblox love story: big sparkly eyes with a gradient iris, a star glint, a thick
upper lash line with a flick at the outer corner, thin high brows, a tiny mouth, blush with little hatch strokes. No nose.

    ~/.cache/edstudio/sdxl/bin/python tools/make_faces_anime.py   -> assets/faces/rosie_anime{,_kid,_old}_<layer>.png

Same cells, same order and the same cell size as tools/make_faces.py (faces.json is untouched), so the head shader in
blender/blocky.py takes these atlases as a face style like any other. Brows, mouths and tears reuse make_faces.py with
anime proportions; the eyes and the blush are drawn here.
"""
import math
import os
import sys

from PIL import Image, ImageDraw, ImageFilter

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import make_faces as MF  # noqa: E402

S, OUT = MF.S, MF.OUT
LASH = (24, 16, 30, 255)
WHITE = (252, 250, 252, 255)

STYLES = {
    # ex/ey = eye centre, rx/ry = eye half-size, iris top/bottom colours, lash weight; brows/mouth/tears read ew/eh/bg/bl/bt/my/mw
    "rosie_anime":     dict(ex=0.168, ey=0.535, rx=0.074, ry=0.090, top=(44, 30, 96), bot=(150, 136, 232), lw=0.034, bg=0.100, bl=0.096,
                            bt=0.014, my=0.745, mw=0.052),
    "rosie_anime_kid": dict(ex=0.172, ey=0.545, rx=0.082, ry=0.098, top=(44, 30, 96), bot=(158, 144, 238), lw=0.032, bg=0.098, bl=0.090,
                            bt=0.014, my=0.755, mw=0.050),
    "rosie_anime_old": dict(ex=0.166, ey=0.540, rx=0.066, ry=0.076, top=(60, 46, 100), bot=(150, 140, 214), lw=0.027, bg=0.090, bl=0.098,
                            bt=0.015, my=0.750, mw=0.056, old=1),
}
for st in STYLES.values():          # the names make_faces.py's brows/mouths/tears expect
    st.update(ew=st["rx"] * 0.85, eh=st["ry"], lash=0)


def P(x, y):
    return (x * S, y * S)


def ellipse_mask(cx, cy, rx, ry):
    m = Image.new("L", (S, S), 0)
    ImageDraw.Draw(m).ellipse((cx * S - rx * S, cy * S - ry * S, cx * S + rx * S, cy * S + ry * S), fill=255)
    return m


def gradient(top, bot, y0, y1):
    """A full cell filled with a vertical colour gradient between rows y0..y1 (fractions)."""
    g = Image.new("RGBA", (1, S))
    for j in range(S):
        t = min(1.0, max(0.0, (j / S - y0) / max(1e-6, y1 - y0)))
        t = t * t * (3 - 2 * t)
        g.putpixel((0, j), tuple(int(a + (b - a) * t) for a, b in zip(top, bot)) + (255,))
    return g.resize((S, S))


def star(d, cx, cy, r, fill=WHITE):
    """A four-point sparkle."""
    pts = []
    for k in range(8):
        a = math.pi / 2 * (k // 2) + (math.pi / 4 if k % 2 else 0)
        rr = r if k % 2 == 0 else r * 0.32
        pts.append(P(cx + rr * math.cos(a - math.pi / 2), cy + rr * math.sin(a - math.pi / 2)))
    d.polygon(pts, fill=fill)


def curve(pts, n=24):
    """A quadratic Bezier through 3 points (fractions) -> pixel points."""
    (x0, y0), (x1, y1), (x2, y2) = pts
    out = []
    for k in range(n + 1):
        t = k / n
        out.append(P((1 - t) ** 2 * x0 + 2 * (1 - t) * t * x1 + t * t * x2, (1 - t) ** 2 * y0 + 2 * (1 - t) * t * y1 + t * t * y2))
    return out


def thick(d, pts, w0, w1, fill=LASH):
    """A tapering stroke: width w0 at the start to w1 at the end (fractions), round joints."""
    n = len(pts)
    for k in range(n - 1):
        w = w0 + (w1 - w0) * k / max(1, n - 2)
        d.line([pts[k], pts[k + 1]], fill=fill, width=max(1, int(w * S)))
        r = w * S / 2
        d.ellipse((pts[k][0] - r, pts[k][1] - r, pts[k][0] + r, pts[k][1] + r), fill=fill)
    r = w1 * S / 2
    d.ellipse((pts[-1][0] - r, pts[-1][1] - r, pts[-1][0] + r, pts[-1][1] + r), fill=fill)


def upper_lash(d, st, side, cx, cy, rx, ry, lid=None):
    """The thick upper lash line: along the top of the eye (or along a lid line), heavier toward the outer corner, with a
    wing flick and two small lashes. lid = (y_inner, y_outer) for a lowered/slanted lid."""
    lw = st["lw"]
    inner, outer = cx - side * rx * 1.02, cx + side * rx * 1.06
    if lid is None:
        pts = []
        for k in range(25):
            a = math.radians(168 - 156 * k / 24)          # inner -> over the top -> outer
            pts.append(P(cx + rx * 1.03 * math.cos(a) * (1 if side > 0 else -1), cy - ry * 0.97 * math.sin(a)))
        outer = pts[-1][0] / S
        end_y = pts[-1][1] / S
    else:
        yi, yo = lid
        mid = ((inner + outer) / 2, min(yi, yo) - ry * 0.10)
        pts = curve([(inner, yi), mid, (outer, yo)])
        end_y = yo
    thick(d, pts, lw * 0.5, lw * 1.2)
    # the wing: out and a little up from the outer corner
    ox = outer
    thick(d, [P(ox, end_y), P(ox + side * rx * 0.30, end_y - ry * 0.16), P(ox + side * rx * 0.46, end_y - ry * 0.30)], lw * 1.0, lw * 0.25)
    # two small lashes above the wing
    for j, (dx, dy) in enumerate(((0.020, -0.034), (0.030, -0.012))):
        bx, by = ox - side * rx * (0.18 - 0.14 * j), end_y - ry * (0.55 - 0.32 * j) if lid is None else end_y - ry * (0.10 - 0.06 * j)
        thick(d, [P(bx, by), P(bx + side * dx, by + dy)], lw * 0.45, lw * 0.15)


def lower_lash(d, st, side, cx, cy, rx, ry):
    pts = curve([(cx + side * rx * 0.35, cy + ry * 0.93), (cx + side * rx * 0.85, cy + ry * 0.78), (cx + side * rx * 1.02, cy + ry * 0.35)], 12)
    thick(d, pts, st["lw"] * 0.18, st["lw"] * 0.42)


def open_eye(im, st, side, kind):
    cx, cy, rx, ry = 0.5 + side * st["ex"], st["ey"], st["rx"], st["ry"]
    if kind == "wide":
        rx, ry, cy = rx * 1.06, ry * 1.14, cy - 0.006
    shift = {"look_up": -0.26, "look_down": 0.20}.get(kind, 0.0) * ry
    irx, iry = rx * (0.74 if kind == "wide" else 0.86), ry * (0.86 if kind == "wide" else 1.0)
    icx, icy = cx - side * rx * 0.03, cy + ry * 0.05 + shift
    eye = Image.new("RGBA", (S, S), (0, 0, 0, 0))
    ed = ImageDraw.Draw(eye)
    MF.ell(ed, cx, cy, rx, ry, WHITE)
    # the iris: a vertical gradient, a darker rim, a pupil, a pale crescent low down
    iris = gradient(st["top"], st["bot"], icy - iry, icy + iry * 0.9)
    imask = ellipse_mask(icx, icy, irx, iry)
    eye.paste(iris, (0, 0), imask)
    MF.ell(ed, icx, icy - iry * 0.05, irx * 0.40, iry * 0.46, (22, 14, 44, 255))
    cres = Image.new("RGBA", (S, S), (0, 0, 0, 0))
    MF.ell(ImageDraw.Draw(cres), icx, icy + iry * 0.48, irx * 0.62, iry * 0.30, tuple(min(255, c + 60) for c in st["bot"]) + (170,))
    cres = cres.filter(ImageFilter.GaussianBlur(6))
    eye.alpha_composite(Image.composite(cres, Image.new("RGBA", (S, S)), imask))
    rim = Image.new("RGBA", (S, S), (0, 0, 0, 0))
    ImageDraw.Draw(rim).ellipse((icx * S - irx * S, icy * S - iry * S, icx * S + irx * S, icy * S + iry * S), outline=(30, 20, 62, 255),
                                width=int(0.007 * S))
    eye.alpha_composite(rim)
    # glints: a star up on the outer side, a round one low on the inner side (+ extra wet ones when teary)
    ed = ImageDraw.Draw(eye)
    gx = icx + side * irx * 0.30
    star(ed, gx, icy - iry * 0.40, irx * (0.62 if kind == "teary" else 0.52))
    MF.ell(ed, icx - side * irx * 0.42, icy + iry * 0.40, irx * 0.15, irx * 0.15, WHITE)
    if kind == "teary":
        MF.ell(ed, icx + side * irx * 0.05, icy + iry * 0.22, irx * 0.11, irx * 0.11, WHITE)
        MF.ell(ed, icx - side * irx * 0.25, icy - iry * 0.30, irx * 0.09, irx * 0.09, WHITE)
        wet = Image.new("RGBA", (S, S), (0, 0, 0, 0))
        MF.ell(ImageDraw.Draw(wet), cx, cy + ry * 0.62, rx * 0.9, ry * 0.30, (170, 215, 255, 150))
        eye.alpha_composite(wet.filter(ImageFilter.GaussianBlur(5)))
    # lids: half / soft / sad cut the top of the eye off along a line
    lid = None
    if kind in ("half", "soft", "sad"):
        inner, outer = cx - side * rx * 1.02, cx + side * rx * 1.06
        if kind == "half":
            yi = yo = cy - ry * 0.02
        elif kind == "soft":
            yi, yo = cy - ry * 0.42, cy - ry * 0.36
        else:
            yi, yo = cy - ry * 0.62, cy - ry * 0.12
        lid = (yi, yo)
        x0, x1 = min(inner, outer) - 0.05, max(inner, outer) + 0.05
        y0 = yi if inner < outer else yo
        y1 = yo if inner < outer else yi
        cut = Image.new("L", (S, S), 0)
        ImageDraw.Draw(cut).polygon([P(x0, y0 - (y1 - y0) * 0.05 / max(1e-6, x1 - x0)), P(x1, y1), P(x1, 1.2), P(x0, 1.2)], fill=255)
        eye.putalpha(Image.composite(eye.getchannel("A"), Image.new("L", (S, S), 0), cut))
    im.alpha_composite(eye)
    d = ImageDraw.Draw(im)
    upper_lash(d, st, side, cx, cy, rx, ry, lid)
    lower_lash(d, st, side, cx, cy, rx, ry)


def shut_eye(im, st, side, kind):
    d = ImageDraw.Draw(im)
    cx, cy, rx, ry = 0.5 + side * st["ex"], st["ey"], st["rx"], st["ry"]
    lw = st["lw"]
    inner, outer = cx - side * rx * 1.0, cx + side * rx * 1.05
    if kind == "happy":                       # ^ ^ arcs, the lash flick on the outer end
        pts = curve([(inner, cy + ry * 0.25), (cx, cy - ry * 0.65), (outer, cy + ry * 0.25)])
        thick(d, pts, lw * 0.6, lw * 1.0)
        thick(d, [pts[-1], P(outer + side * rx * 0.22, cy + ry * 0.12)], lw * 0.8, lw * 0.25)
    elif kind == "closed":                    # a soft downward curve with lashes hanging off the outer half
        pts = curve([(inner, cy + ry * 0.05), (cx, cy + ry * 0.55), (outer, cy + ry * 0.05)])
        thick(d, pts, lw * 0.6, lw * 1.05)
        for j in range(3):
            k = 14 + 4 * j
            bx, by = pts[k][0] / S, pts[k][1] / S
            thick(d, [P(bx, by), P(bx + side * 0.012, by + 0.028)], lw * 0.4, lw * 0.15)
    elif kind == "closed_sad":                # squeezed shut, the inner end lifted
        pts = curve([(outer, cy + ry * 0.30), (cx, cy + ry * 0.18), (inner, cy - ry * 0.30)])
        thick(d, pts, lw * 1.0, lw * 0.6)
    elif kind == "squint":                    # > <
        tip = cx + side * rx * 0.55
        pts = [P(cx - side * rx * 0.85, cy - ry * 0.55), P(tip, cy), P(cx - side * rx * 0.85, cy + ry * 0.55)]
        thick(d, pts, lw * 0.9, lw * 0.9)


def eyes(st, kind):
    im = MF.cell()
    for side in (-1, 1):
        if kind in ("happy", "closed", "closed_sad", "squint"):
            shut_eye(im, st, side, kind)
        else:
            open_eye(im, st, side, kind)
    return im


def detail(st, kid=False):
    """Soft peach blush with three little hatch strokes on each cheek (the reference's blush); old: smile lines."""
    im = MF.cell()
    b = MF.cell()
    bd = ImageDraw.Draw(b)
    yb = st["ey"] + st["ry"] + 0.055
    for side in (-1, 1):
        cx = 0.5 + side * (st["ex"] + 0.025)
        MF.ell(bd, cx, yb, 0.058, 0.030, (240, 130, 120, 120 if kid else 95))
    im.alpha_composite(b.filter(ImageFilter.GaussianBlur(9)))
    d = ImageDraw.Draw(im)
    for side in (-1, 1):
        cx = 0.5 + side * (st["ex"] + 0.025)
        for j in (-1, 0, 1):
            x = cx + j * 0.018
            d.line([P(x - 0.007, yb + 0.016), P(x + 0.007, yb - 0.016)], fill=(196, 104, 92, 200), width=int(0.0055 * S))
    if st.get("old"):
        col = (120, 82, 70, 140)
        for side in (-1, 1):
            ox = 0.5 + side * (st["ex"] + st["rx"] + 0.035)
            for j in (-1, 0, 1):
                d.line([P(ox, st["ey"] + j * 0.02), P(ox + side * 0.03, st["ey"] + j * 0.028)], fill=col, width=int(0.007 * S))
            mx = 0.5 + side * (st["mw"] + 0.045)
            d.line(MF.arc_pts(mx - side * 0.035, st["my"] - 0.025, 0.035, 0.05, (-30 if side > 0 else 150), (30 if side > 0 else 210)),
                   fill=col, width=int(0.007 * S))
    return im


def main():
    os.makedirs(OUT, exist_ok=True)
    for name, st in STYLES.items():
        MF.save_row([eyes(st, k) for k in MF.EYES], os.path.join(OUT, "%s_eyes.png" % name))
        MF.save_row([MF.brows(st, k) for k in MF.BROWS], os.path.join(OUT, "%s_brows.png" % name))
        MF.save_row([MF.mouth(st, k) for k in MF.MOUTH], os.path.join(OUT, "%s_mouth.png" % name))
        MF.save_row([MF.fx(st, k) for k in MF.FX], os.path.join(OUT, "%s_fx.png" % name))
        MF.save_row([detail(st, kid=name.endswith("kid"))], os.path.join(OUT, "%s_detail.png" % name))
    # a proof: every eye of rosie_anime over a few brows/mouths, on her skin colour
    skin = (232, 200, 176)
    proof = Image.new("RGB", (512 * 6, 512 * 4), skin)
    st = STYLES["rosie_anime"]
    combos = [("open", "neutral", "smile"), ("wide", "up", "o"), ("happy", "soft", "grin"), ("closed", "soft", "small"),
              ("half", "flat", "flat"), ("sad", "sad", "frown"), ("squint", "angry", "shout"), ("teary", "worried", "wobble"),
              ("soft", "soft", "smile"), ("closed_sad", "sad", "cry_open"), ("look_up", "up", "small"), ("look_down", "neutral", "pout"),
              ("open", "smug", "smirk"), ("wide", "worried", "gasp"), ("happy", "up", "laugh"), ("teary", "sad", "smile")]
    for k, (e, b, m) in enumerate(combos[:24]):
        c = Image.new("RGBA", (S, S), skin + (255,))
        c.alpha_composite(detail(st))
        c.alpha_composite(eyes(st, e))
        c.alpha_composite(MF.brows(st, b))
        c.alpha_composite(MF.mouth(st, m))
        if e in ("teary", "closed_sad"):
            c.alpha_composite(MF.fx(st, "tear_a"))
        proof.paste(c.convert("RGB").resize((512, 512), Image.LANCZOS), (512 * (k % 6), 512 * (k // 6)))
    proof.save(os.path.join(OUT, "_proof_anime.jpg"), quality=88)
    print("ANIME FACES", OUT)


if __name__ == "__main__":
    main()
