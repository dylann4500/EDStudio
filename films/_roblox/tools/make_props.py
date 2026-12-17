"""Printed props for the blocky film (PIL): the picture-book pages, posters, labels.

    ~/.cache/edstudio/sdxl/bin/python tools/make_props.py      -> assets/props/*.png

All our own drawings: a toy-like night sky with green curtains of light, blocky pines, a snowy hill.
"""
import math
import os
import random
import sys

from PIL import Image, ImageDraw, ImageFilter, ImageFont

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT = os.path.join(ROOT, "assets", "props")
os.makedirs(OUT, exist_ok=True)
F_ROUND = "/System/Library/Fonts/Supplemental/Arial Rounded Bold.ttf"
F_HAND = "/System/Library/Fonts/Supplemental/Bradley Hand Bold.ttf"


def font(path, size):
    try:
        return ImageFont.truetype(path, size)
    except Exception:
        return ImageFont.load_default()


def aurora_picture(w=1024, h=1260, seed=4):
    """The book's photo: a deep blue night, stars, three green curtains with a pink fringe, blocky pines, a hill."""
    rnd = random.Random(seed)
    im = Image.new("RGB", (w, h))
    px = im.load()
    for y in range(h):
        u = y / h
        c = (int(14 + 30 * u), int(22 + 40 * u), int(64 + 60 * u))
        for x in range(w):
            px[x, y] = c
    d = ImageDraw.Draw(im)
    for k in range(260):
        x, y = rnd.randrange(w), rnd.randrange(int(h * 0.75))
        r = rnd.choice((1, 1, 1, 2, 2, 3))
        a = rnd.randint(150, 255)
        d.ellipse((x - r, y - r, x + r, y + r), fill=(a, a, min(255, a + 10)))
    # curtains: vertical streaks along a wavy base line, bright at the bottom edge, fading up
    glow = Image.new("RGB", (w, h), (0, 0, 0))
    g = glow.load()
    curtains = [(0.22, 0.40, 1.0, 0.0), (0.33, 0.30, 0.8, 1.7), (0.45, 0.22, 0.6, 3.1)]
    for base, amp_h, gain, ph in curtains:
        for x in range(w):
            yb = h * (base + 0.06 * math.sin(x / w * 6.3 + ph) + 0.025 * math.sin(x / w * 17 + ph * 2))
            top = yb - h * amp_h * (0.7 + 0.3 * math.sin(x / w * 9 + ph))
            streak = 0.6 + 0.4 * math.sin(x * 0.21 + ph) * math.sin(x * 0.047)
            for y in range(max(0, int(top)), min(h, int(yb) + 8)):
                t = min(1.0, max(0.0, (y - top) / max(1, yb - top)))
                v = gain * streak * (t ** 2.2) if y <= yb else gain * streak * max(0, 1 - (y - yb) / 8)
                r0, g0, b0 = g[x, y]
                pink = max(0.0, (t - 0.96) * 25) if y <= yb else 0.0
                g[x, y] = (min(255, r0 + int(255 * v * (0.25 + 0.75 * pink))), min(255, g0 + int(255 * v * (1 - 0.5 * pink))),
                           min(255, b0 + int(255 * v * 0.45)))
    glow = glow.filter(ImageFilter.GaussianBlur(5))
    import numpy as np
    im = Image.fromarray(np.clip(np.asarray(im, dtype=float) + np.asarray(glow, dtype=float), 0, 255).astype("uint8"))
    d = ImageDraw.Draw(im)
    # snowy hill + blocky pines in silhouette
    hill = [(0, h)] + [(x, int(h * (0.80 - 0.06 * math.sin(x / w * 3.1 + 0.4)))) for x in range(0, w + 1, 16)] + [(w, h)]
    d.polygon(hill, fill=(196, 214, 236))
    for k in range(14):
        x = rnd.randrange(w)
        base = int(h * (0.80 - 0.06 * math.sin(x / w * 3.1 + 0.4))) + 6
        s = rnd.randint(40, 90)
        for t in range(4):
            ww = int(s * (1.0 - 0.22 * t))
            y0 = base - int(s * 0.42 * (t + 1))
            d.rectangle((x - ww // 2, y0, x + ww // 2, y0 + int(s * 0.46)), fill=(18, 30, 44))
    # a tiny cabin with a lit window
    cx, cy = int(w * 0.72), int(h * 0.84)
    d.rectangle((cx - 40, cy - 34, cx + 40, cy + 10), fill=(40, 30, 34))
    d.polygon([(cx - 50, cy - 32), (cx, cy - 70), (cx + 50, cy - 32)], fill=(30, 24, 28))
    d.rectangle((cx - 12, cy - 22, cx + 8, cy - 4), fill=(255, 200, 110))
    return im


def page_border(im, color=(250, 244, 230), m=34):
    d = ImageDraw.Draw(im)
    w, h = im.size
    out = Image.new("RGB", (w + 2 * m, h + 2 * m), color)
    out.paste(im, (m, m))
    return out


def book_left():
    im = page_border(aurora_picture())
    im.save(os.path.join(OUT, "book_left.png"))


def book_right(w=1092, h=1328):
    im = Image.new("RGB", (w, h), (250, 244, 230))
    d = ImageDraw.Draw(im)
    f1, f2, f3 = font(F_ROUND, 92), font(F_ROUND, 150), font(F_ROUND, 40)
    d.text((w // 2, 190), "THE", font=f1, fill=(46, 42, 56), anchor="mm")
    d.text((w // 2, 330), "NORTHERN", font=f1, fill=(46, 42, 56), anchor="mm")
    d.text((w // 2, 500), "LIGHTS", font=f2, fill=(52, 150, 96), anchor="mm")
    for k in range(9):
        y = 660 + 62 * k
        x1 = w - 130 - (220 if k == 8 else (40 * (k % 3)))
        d.rounded_rectangle((130, y, x1, y + 22), radius=11, fill=(170, 162, 176))
    # a little star + dotted line at the bottom
    d.ellipse((w // 2 - 22, 1240 - 22, w // 2 + 22, 1240 + 22), fill=(232, 198, 106))
    im.save(os.path.join(OUT, "book_right.png"))


def book_cover(w=1024, h=1280):
    im = Image.new("RGB", (w, h), (52, 64, 104))
    d = ImageDraw.Draw(im)
    d.rounded_rectangle((60, 60, w - 60, h - 60), radius=40, outline=(232, 198, 106), width=14)
    d.text((w // 2, h // 2 - 80), "NORTHERN", font=font(F_ROUND, 110), fill=(250, 244, 230), anchor="mm")
    d.text((w // 2, h // 2 + 70), "LIGHTS", font=font(F_ROUND, 150), fill=(110, 230, 160), anchor="mm")
    im.save(os.path.join(OUT, "book_cover.png"))


def poster(name, title, sub, bg, fg, w=800, h=1100):
    im = Image.new("RGB", (w, h), bg)
    d = ImageDraw.Draw(im)
    d.rounded_rectangle((40, 40, w - 40, h - 40), radius=36, outline=fg, width=10)
    d.text((w // 2, h * 0.42), title, font=font(F_ROUND, 120), fill=fg, anchor="mm")
    d.text((w // 2, h * 0.62), sub, font=font(F_ROUND, 56), fill=fg, anchor="mm")
    im.save(os.path.join(OUT, name + ".png"))


def tape(name, word, w=900, h=300, seed=1, squiggles=True, ink=(46, 52, 66), hand=True):
    """A strip of masking tape with a word written on it in marker (SOMEDAY in a kid's hand, TEDDY in hers)."""
    rnd = random.Random(seed)
    im = Image.new("RGB", (w, h), (236, 218, 172))
    px = im.load()
    for y in range(h):
        for x in range(w):
            n = rnd.random() * 10 - 5
            c = px[x, y]
            px[x, y] = (int(c[0] + n), int(c[1] + n), int(c[2] + n * 0.7))
    d = ImageDraw.Draw(im)
    # torn ends
    for x0, sg in ((0, 1), (w - 1, -1)):
        for y in range(0, h, 6):
            r = rnd.randint(4, 22)
            d.rectangle((x0 if sg > 0 else x0 - r, y, x0 + r if sg > 0 else x0, y + 6), fill=(250, 248, 242))
    f = font(F_HAND, int(h * 0.62))
    d.text((w // 2, h // 2 + 6), word, font=f, fill=ink, anchor="mm")
    if squiggles:
        for k in range(3):
            y0 = h * (0.16 + 0.34 * k)
            pts = []
            for x in range(int(w * 0.08), int(w * 0.92), 6):
                pts.append((x, y0 + 8 * math.sin(x * 0.05 + k)))
            if k != 1:
                d.line(pts, fill=(64, 170, 96), width=7)
    im = im.filter(ImageFilter.GaussianBlur(0.6))
    im.save(os.path.join(OUT, name + ".png"))


def card(name, lines, w=900, h=600, bg=(250, 246, 236), fg=(60, 50, 44), border=(200, 70, 60), hand=True):
    """A hand-lettered cardboard sign (LEMONADE 25c, COFFEE)."""
    im = Image.new("RGB", (w, h), bg)
    d = ImageDraw.Draw(im)
    d.rounded_rectangle((18, 18, w - 18, h - 18), radius=28, outline=border, width=14)
    n = len(lines)
    for k, (txt, size) in enumerate(lines):
        d.text((w // 2, int(h * (k + 0.5) / n)), txt, font=font(F_HAND if hand else F_ROUND, size), fill=fg, anchor="mm")
    im.save(os.path.join(OUT, name + ".png"))


def paper_note(name, lines, w=800, h=1000, ink=(52, 58, 80), seed=3, lined=True, size=78, stamp=None, checks=False):
    """A paper with handwriting: the IOU, her list, her note."""
    rnd = random.Random(seed)
    im = Image.new("RGB", (w, h), (251, 248, 238))
    d = ImageDraw.Draw(im)
    if lined:
        for y in range(120, h, 70):
            d.line((30, y, w - 30, y), fill=(178, 204, 230), width=3)
        d.line((96, 0, 96, h), fill=(232, 150, 150), width=3)
    y = 110
    for txt in lines:
        d.text((120, y), txt, font=font(F_HAND, size), fill=ink, anchor="lm")
        if checks and "$" in txt:
            cx = w - 70
            d.line([(cx - 28, y), (cx - 8, y + 22), (cx + 30, y - 26)], fill=(52, 150, 84), width=10, joint="curve")
        y += int(size * 1.25)
    if stamp:
        f = font(F_ROUND, 150)
        lay = Image.new("RGBA", (w, h), (0, 0, 0, 0))
        dl = ImageDraw.Draw(lay)
        dl.text((w // 2, h // 2), stamp, font=f, fill=(200, 50, 50, 210), anchor="mm")
        dl.rounded_rectangle((w // 2 - 290, h // 2 - 110, w // 2 + 290, h // 2 + 110), radius=20, outline=(200, 50, 50, 210), width=12)
        lay = lay.rotate(14, resample=Image.BICUBIC)
        im.paste(lay, (0, 0), lay)
    im.save(os.path.join(OUT, name + ".png"))


def ticket(name, w=1000, h=420):
    """A paper ticket north with a green aurora band."""
    im = Image.new("RGB", (w, h), (247, 242, 228))
    d = ImageDraw.Draw(im)
    for x in range(w):
        u = x / w
        for y in range(0, int(h * 0.42)):
            v = y / (h * 0.42)
            g = int(150 + 80 * math.sin(u * 7 + v * 2) * (1 - v))
            d.point((x, y), fill=(20 + int(20 * v), max(40, g), 90 + int(40 * v)))
    d.text((40, h * 0.6), "NORTH", font=font(F_ROUND, 96), fill=(40, 52, 80), anchor="lm")
    d.text((40, h * 0.84), "ADMIT ONE  -  ROUND TRIP", font=font(F_ROUND, 40), fill=(90, 96, 110), anchor="lm")
    for y in range(0, h, 26):
        d.ellipse((w - 170, y + 6, w - 158, y + 18), fill=(210, 200, 180))
    d.text((w - 80, h * 0.62), "2", font=font(F_ROUND, 120), fill=(200, 70, 60), anchor="mm")
    im.save(os.path.join(OUT, name + ".png"))


def drawing(name="drawing", w=900, h=700, seed=6):
    """A kid's crayon drawing: a tiny house, two stick kids holding hands, green and red lights in the sky."""
    rnd = random.Random(seed)
    im = Image.new("RGB", (w, h), (252, 249, 240))
    d = ImageDraw.Draw(im)
    for band, col in ((0, (64, 190, 110)), (1, (90, 210, 130)), (2, (210, 70, 90))):
        pts = []
        for x in range(30, w - 30, 18):
            y = 120 + band * 60 + 40 * math.sin(x / 90 + band) + rnd.uniform(-6, 6)
            pts.append((x, y))
        d.line(pts, fill=col, width=26, joint="curve")
    d.line([(0, h - 150), (w, h - 140)], fill=(120, 190, 90), width=14)
    d.rectangle((560, 420, 760, 560), outline=(200, 80, 60), width=10)
    d.polygon([(540, 425), (660, 330), (780, 425)], outline=(200, 80, 60), width=10)
    for cx, col in ((260, (60, 150, 80)), (380, (230, 170, 50))):
        d.ellipse((cx - 30, 380, cx + 30, 440), outline=col, width=9)
        d.line([(cx, 440), (cx, 520)], fill=col, width=9)
        d.line([(cx, 520), (cx - 30, 580)], fill=col, width=9)
        d.line([(cx, 520), (cx + 30, 580)], fill=col, width=9)
        d.line([(cx - 40, 470), (cx + 40, 470)], fill=col, width=9)
    d.line([(300, 470), (340, 470)], fill=(200, 70, 60), width=12)
    d.text((60, h - 70), "ROSIE + TEDDY", font=font(F_HAND, 64), fill=(60, 80, 160), anchor="lm")
    im.save(os.path.join(OUT, name + ".png"))


def calendar(name, month, crossed, circle=None, sticker=False, w=800, h=1050):
    """A wall calendar page: a picture strip, the month, a grid of days; crossed days get a red X, one day a red circle."""
    im = Image.new("RGB", (w, h), (251, 248, 240))
    d = ImageDraw.Draw(im)
    for y in range(0, 300):
        u = y / 300
        d.line([(0, y), (w, y)], fill=(int(30 + 40 * u), int(60 + 120 * (1 - u)), int(90 + 60 * u)))
    for k in range(3):
        pts = [(x, 90 + k * 50 + 30 * math.sin(x / 70 + k)) for x in range(0, w, 16)]
        d.line(pts, fill=(80, 230, 140) if k < 2 else (230, 80, 100), width=18, joint="curve")
    d.text((w // 2, 360), month, font=font(F_ROUND, 84), fill=(50, 56, 80), anchor="mm")
    x0, y0, cw, chh = 40, 430, (w - 80) // 7, 110
    for k in range(35):
        r, c = divmod(k, 7)
        x, y = x0 + c * cw, y0 + r * chh
        d.rectangle((x, y, x + cw, y + chh), outline=(190, 186, 176), width=3)
        day = k - 2
        if 1 <= day <= 30:
            d.text((x + 12, y + 10), str(day), font=font(F_ROUND, 34), fill=(70, 76, 96))
            if day in crossed:
                d.line([(x + 14, y + 20), (x + cw - 14, y + chh - 14)], fill=(210, 60, 60), width=9)
                d.line([(x + cw - 14, y + 20), (x + 14, y + chh - 14)], fill=(210, 60, 60), width=9)
            if circle == day:
                d.ellipse((x + 4, y + 4, x + cw - 4, y + chh - 4), outline=(210, 50, 50), width=10)
                if sticker:
                    d.text((x + cw // 2, y + chh // 2 + 18), "N", font=font(F_HAND, 40), fill=(40, 160, 90), anchor="mm")
    im.save(os.path.join(OUT, name + ".png"))


def flag(name="flag"):
    """A blocky stars-and-stripes of our own drawing."""
    im = Image.new("RGB", (280, 180), (246, 239, 226))
    d = ImageDraw.Draw(im)
    for k in range(7):
        d.rectangle((0, k * 26, 280, k * 26 + 13), fill=(200, 56, 47))
    d.rectangle((0, 0, 120, 92), fill=(62, 94, 158))
    for r in range(4):
        for c in range(5):
            d.rectangle((10 + c * 22, 10 + r * 20, 16 + c * 22, 16 + r * 20), fill=(246, 239, 226))
    im.save(os.path.join(OUT, name + ".png"))


def ecg(name="ecg", w=720, h=520):
    """A bedside monitor screen: a green trace, a heart-rate number, two dim rows."""
    im = Image.new("RGB", (w, h), (10, 22, 20))
    d = ImageDraw.Draw(im)
    for y in range(0, h, 40):
        d.line((0, y, w, y), fill=(18, 40, 34), width=2)
    pts = []
    for x in range(0, w - 170, 3):
        u = (x % 170) / 170.0
        y = 0.0
        if 0.30 < u < 0.34:
            y = -14 * math.sin((u - 0.30) / 0.04 * math.pi)
        elif 0.40 < u < 0.43:
            y = 22
        elif 0.43 < u < 0.47:
            y = -120 + (u - 0.43) / 0.04 * 0
        elif 0.47 < u < 0.50:
            y = 34
        elif 0.60 < u < 0.70:
            y = -22 * math.sin((u - 0.60) / 0.10 * math.pi)
        pts.append((x + 10, 190 + y))
    d.line(pts, fill=(120, 255, 150), width=6)
    f = font("/System/Library/Fonts/Supplemental/Arial Rounded Bold.ttf", 120)
    d.text((w - 165, 120), "62", font=f, fill=(120, 255, 150))
    f2 = font("/System/Library/Fonts/Supplemental/Arial Rounded Bold.ttf", 54)
    d.text((24, 360), "SpO2  96", font=f2, fill=(110, 200, 255))
    d.text((24, 430), "BP  108/70", font=f2, fill=(240, 200, 110))
    im.save(os.path.join(OUT, name + ".png"))


if __name__ == "__main__":
    if "--only" in sys.argv:
        globals()[sys.argv[sys.argv.index("--only") + 1]]()
        sys.exit(0)
    book_left()
    book_right()
    book_cover()
    poster("poster_read", "READ!", "a book a week", (232, 115, 94), (255, 247, 232))
    poster("poster_space", "SPACE", "& the stars", (40, 56, 100), (255, 222, 140))
    tape("tape_someday", "SOMEDAY", seed=2)
    tape("tape_teddy", "TEDDY", seed=5, squiggles=False, ink=(150, 46, 52))
    card("card_lemonade", [("LEMONADE", 150), ("25c", 170)], border=(232, 196, 60))
    card("card_coffee", [("COFFEE", 150), ("hot  -  25c", 110)], bg=(38, 44, 40), fg=(244, 240, 228), border=(244, 240, 228), hand=False)
    paper_note("iou", ["I OWE SOMEDAY $1", "- TEDDY", "  age 8"], size=90)
    paper_note("iou_paid", ["I OWE SOMEDAY $1", "- TEDDY", "  age 8"], size=90, stamp="PAID")
    paper_note("her_list", ["What he took out:", "Dad's surgery  $1,940", "the roof  $2,860", "two cribs  $3,400", "the car  $2,600",
                            "the furnace  $2,900", "...", "put it all back. R"], size=60, ink=(150, 46, 52), seed=6, checks=True)
    paper_note("her_note", ["Teddy,", "you always emptied", "ours for me.", "This one's yours.", "Go see them.", "  - R"], size=72,
               ink=(150, 46, 52), seed=8, lined=False)
    ticket("ticket")
    flag()
    drawing()
    calendar("calendar", "MARCH", list(range(1, 22)), circle=29, sticker=True)
    calendar("calendar2", "APRIL", [], circle=None)
    print("props ->", OUT)
