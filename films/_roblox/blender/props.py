"""Hero props for the blocky film: the jar (SOMEDAY / TEDDY), money, the IOU, tickets, the suitcase, band gear, signs, puffs.

    import props as PR
    j = PR.Jar("jar", label="someday")          # j.g root (origin = bottom centre), j.set(fill=0.6, lid=1.0, open=0.0)
    s = PR.suitcase("case")                     # origin = bottom centre, the handle on top
    p = PR.Puffs("breath", n=4, size=0.05)      # p.at(T, origin, dir, period) = soft white puffs that grow and fade (breath, steam)

All our own design: chunky toy proportions (a jar a kid can hug), soft bevels, plastic that catches the light.
"""
import math
import os

import bmesh
import bpy
from mathutils import Vector

import core as C
import world as WD
from anim import rnd

PROPS = os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), "assets", "props")
JAR_R, JAR_H = 0.088, 0.25          # the pickle jar: a kid can hug it, a grown-up holds it in one arm


def img(name):
    return os.path.join(PROPS, name + ".png")


def arc_band(name, r, h, arc_deg, material, parent=None, loc=(0, 0, 0), seg=24, a0_deg=0.0):
    """A strip wrapped round a cylinder (a label): centred on +X, UVs 0..1 left to right."""
    bm = bmesh.new()
    uv = bm.loops.layers.uv.new("UVMap")
    a0 = math.radians(a0_deg) - math.radians(arc_deg) / 2
    da = math.radians(arc_deg) / seg
    top, bot = [], []
    for k in range(seg + 1):
        a = a0 + k * da
        bot.append(bm.verts.new((r * math.cos(a), r * math.sin(a), -h / 2)))
        top.append(bm.verts.new((r * math.cos(a), r * math.sin(a), h / 2)))
    for k in range(seg):
        f = bm.faces.new((bot[k], bot[k + 1], top[k + 1], top[k]))
        for lp, (u, v) in zip(f.loops, ((k / seg, 0), ((k + 1) / seg, 0), ((k + 1) / seg, 1), (k / seg, 1))):
            lp[uv].uv = (u, v)          # was 1 - u: every label read mirrored ("YADEMOS") from the front
    return C._finish(name, bm, material, loc, (0, 0, 0), parent, weighted=False)


def coin_mat(kind):
    return C.metal("coin_" + kind, {"gold": "#D8B24A", "silver": "#C7CCD3", "copper": "#C07A4A"}[kind], 0.28)


def bill_mat():
    return WD.P("bill", "#8DBF7A", rough=0.6, coat=0.0)


class Jar:
    """The pickle jar. Origin = bottom centre. set(fill 0..1, lid 0..1 on, open 0..1 lid off and aside, glow)."""

    def __init__(self, name, label="someday", parent=None, seed=1, contents=True):
        self.name = name
        self.g = C.empty(name, parent=parent)
        glass = C.mat("jarglass", "#FFFFFF", rough=0.03, trans=1.0, ior=1.45, coat=0.0, spec=0.6)
        # body: a lathe with rounded shoulders and a neck
        R, H = JAR_R, JAR_H
        prof = [(0.0, 0.0), (R * 0.86, 0.0), (R * 0.97, 0.006), (R, 0.02), (R, H * 0.80), (R * 0.97, H * 0.86), (R * 0.88, H * 0.9),
                (R * 0.84, H * 0.92), (R * 0.84, H), (R * 0.80, H), (R * 0.80, H * 0.93), (R * 0.93, H * 0.86), (R * 0.95, H * 0.80),
                (R * 0.95, 0.03), (R * 0.82, 0.012), (0.0, 0.012)]
        self.body = C.lathe(name + "_body", prof, material=glass, parent=self.g, seg=48)
        self.body.visible_shadow = True
        # lid: gold, ribbed
        self.lid = C.empty(name + "_lid", parent=self.g)
        self.lid.location = (0, 0, H)
        gold = C.metal("jarlid", "#D6A93C", 0.3)
        C.cyl(name + "_lidtop", R * 0.9, 0.035, loc=(0, 0, 0.0175 + 0.004), material=gold, parent=self.lid, verts=40, bevel=0.008)
        for k in range(28):
            a = 2 * math.pi * k / 28
            WD.rb("%s_rib%d" % (name, k), (0.006, 0.01, 0.026), (R * 0.9 * math.cos(a), R * 0.9 * math.sin(a), 0.018), gold, self.lid,
                  bevel=0.002, rot=(0, 0, a))
        # the masking tape label
        tape = C.image_mat("tape_" + label, img("tape_" + label), rough=0.75)
        self.label = arc_band(name + "_label", R + 0.0015, 0.07, 118, tape, parent=self.g, loc=(0, 0, H * 0.55))
        # contents: coins + folded bills, built full, squashed by fill (origin at the floor of the jar)
        self.fillg = C.empty(name + "_fill", parent=self.g)
        self.fillg.location = (0, 0, 0.012)
        if contents:
            self._contents(seed)
        self.set(fill=0.0)

    def _contents(self, seed):
        R, H = JAR_R * 0.9, JAR_H * 0.78
        bmc = {k: bmesh.new() for k in ("gold", "silver", "copper", "bill")}
        n = 260
        for i in range(n):
            z = (i + 0.5) / n * H
            rr = R * math.sqrt(rnd(i, seed + 1)) * 0.92
            a = rnd(i, seed + 2) * 6.283
            x, y = rr * math.cos(a), rr * math.sin(a)
            kind = ("gold", "silver", "silver", "copper", "bill", "bill")[int(rnd(i, seed + 3) * 6)]
            bm = bmc[kind]
            if kind == "bill":
                res = bmesh.ops.create_cube(bm, size=1.0)
                s = Vector((0.07, 0.035, 0.006))
            else:
                res = bmesh.ops.create_cone(bm, cap_ends=True, cap_tris=False, segments=14, radius1=1.0, radius2=1.0, depth=1.0)
                r_ = 0.011 + 0.005 * rnd(i, seed + 4)
                s = Vector((r_, r_, 0.0035))
            tilt = (rnd(i, seed + 5) - 0.5) * 1.2
            from mathutils import Matrix
            M = Matrix.Translation((x, y, z)) @ Matrix.Rotation(a, 4, "Z") @ Matrix.Rotation(tilt, 4, "X") @ Matrix.Diagonal((*s, 1))
            for v in res["verts"]:
                v.co = M @ v.co
        for k, bm in bmc.items():
            m = bill_mat() if k == "bill" else coin_mat(k)
            C._finish("%s_c_%s" % (self.name, k), bm, m, (0, 0, 0), (0, 0, 0), self.fillg, smooth=(k != "bill"), weighted=False)

    def set(self, fill=None, lid=1.0, open_=0.0):
        if fill is not None:
            f = max(0.0, min(1.0, fill))
            self.fillg.scale = (1.0, 1.0, max(0.002, f))
            self.fillg.location = (0, 0, 0.012 if f > 0.003 else -5.0)
        if open_ > 0:
            # 0..0.5: unscrew (two turns' worth of twist, a lift of 1 cm); 0.5..1: lifted off and set down beside the jar
            a = min(1.0, open_ / 0.5)
            v = max(0.0, min(1.0, (open_ - 0.5) / 0.5))
            v = v * v * (3 - 2 * v)
            self.lid.location = (0.0, -0.21 * v, JAR_H + 0.01 * a + 0.1 * math.sin(math.pi * v) - JAR_H * v)
            self.lid.rotation_euler = (0, 0, -2.6 * a)
        else:
            self.lid.location = (0, 0, JAR_H)
            self.lid.rotation_euler = (0, 0, 0)

    def parts(self):
        return [self.g, self.lid, self.fillg]


def suitcase(name, color="#8A5A3C", parent=None):
    """A boxy brown suitcase: origin bottom centre, long side along X, the handle on top."""
    g = C.empty(name, parent=parent)
    m = WD.P("case_" + color, color, rough=0.45, coat=0.25)
    WD.rb(name + "_body", (0.56, 0.2, 0.42), (0, 0, 0.21), m, g, bevel=0.04)
    trim = WD.P("casetrim", "#4A3426", rough=0.5)
    for sx in (-1, 1):
        WD.rb("%s_strap%d" % (name, sx), (0.04, 0.21, 0.43), (sx * 0.15, 0, 0.215), trim, g, bevel=0.01)
    gold = C.metal("casebrass", "#C9A45C", 0.3)
    for sx in (-1, 1):
        WD.rb("%s_lat%d" % (name, sx), (0.05, 0.03, 0.03), (sx * 0.15, 0.1, 0.36), gold, g, bevel=0.008)
    C.tube(name + "_handle", [(-0.07, 0, 0.42), (-0.06, 0, 0.47), (0.06, 0, 0.47), (0.07, 0, 0.42)], 0.012, material=trim, parent=g)
    return g


def band_hat(name, parent, color="#C8382F", plume="#F6EFE2", s=1.0):
    """A tall marching-band shako: parent it to a head (sits on top)."""
    g = C.empty(name, parent=parent)
    C.cyl(name + "_body", 0.15 * s, 0.26 * s, loc=(0, 0, 0.13 * s), material=WD.P("shako_" + color, color, rough=0.4), parent=g, verts=24, bevel=0.02)
    C.cyl(name + "_brim", 0.17 * s, 0.025 * s, loc=(0.06 * s, 0, 0.01), material=C.gloss_black(), parent=g, verts=24, bevel=0.008)
    C.cyl(name + "_band", 0.152 * s, 0.035 * s, loc=(0, 0, 0.05 * s), material=C.metal("shakogold", "#D6A93C", 0.3), parent=g, verts=24)
    C.sphere(name + "_plume", 0.06 * s, loc=(0, 0, 0.31 * s), material=WD.P("plume_" + plume, plume, rough=0.6), parent=g, scale=(1, 1, 1.6), u=16, v=10)
    return g


def drum(name, parent=None, color="#F6EFE2"):
    g = C.empty(name, parent=parent)
    C.cyl(name + "_shell", 0.2, 0.22, material=WD.P("drum_" + color, color, rough=0.35, coat=0.4), parent=g, verts=32, bevel=0.02)
    for z in (-0.11, 0.11):
        C.cyl("%s_rim%.0f" % (name, z * 100), 0.205, 0.025, loc=(0, 0, z), material=WD.P("drumrim", "#C8382F", rough=0.4), parent=g, verts=32, bevel=0.008)
    for k in range(8):
        a = 2 * math.pi * k / 8
        C.tube("%s_cord%d" % (name, k), [(0.2 * math.cos(a), 0.2 * math.sin(a), -0.1), (0.2 * math.cos(a + 0.4), 0.2 * math.sin(a + 0.4), 0.1)], 0.004,
               material=C.metal("shakogold", "#D6A93C", 0.3), parent=g)
    return g


def trumpet(name, parent=None):
    g = C.empty(name, parent=parent)
    brass = C.metal("brass_hi", "#E0B84E", 0.2)
    C.cyl(name + "_pipe", 0.012, 0.36, loc=(0.18, 0, 0), material=brass, parent=g, rot=(0, math.radians(90), 0), verts=12)
    C.cyl(name + "_bell", 0.012, 0.12, loc=(0.4, 0, 0), material=brass, parent=g, rot=(0, math.radians(90), 0), verts=24, r2=0.06)
    WD.rb(name + "_valves", (0.07, 0.035, 0.06), (0.15, 0, 0.03), brass, g, bevel=0.01)
    return g


def shades(name, parent, color="#1E1E24"):
    """Kid's sunglasses on a block head's face (parent = the head; the face is +X)."""
    g = C.empty(name, parent=parent)
    m = WD.P("shades_" + color, color, rough=0.15, coat=0.8)
    for sy in (-1, 1):
        WD.rb("%s_l%d" % (name, sy), (0.02, 0.11, 0.07), (0, sy * 0.08, 0), m, g, bevel=0.015)
    WD.rb(name + "_br", (0.02, 0.06, 0.02), (0, 0, 0.02), m, g, bevel=0.006)
    return g


def popsicle(name, parent=None, color="#E8735E"):
    g = C.empty(name, parent=parent)
    WD.rb(name + "_stick", (0.012, 0.03, 0.12), (0, 0, 0.0), WD.wood("stick", "#E4C79A"), g, bevel=0.005)
    WD.rb(name + "_ice", (0.04, 0.07, 0.12), (0, 0, 0.1), WD.P("pop_" + color, color, rough=0.25, coat=0.6), g, bevel=0.02)
    drip = C.sphere(name + "_drip", 0.012, loc=(0, 0.02, 0.035), material=WD.P("pop_" + color, color), parent=g, scale=(1, 1, 1.5), u=10, v=8)
    return g, drip


def little_flag(name, parent=None):
    g = C.empty(name, parent=parent)
    C.cyl(name + "_stick", 0.005, 0.32, loc=(0, 0, 0.16), material=WD.wood("stick", "#E4C79A"), parent=g, verts=8)
    import townkit as TK
    m = TK.G.flag_mat if hasattr(TK.G, "flag_mat") else WD.P("flagred", "#C8382F")
    f = C.plane(name + "_cloth", 0.16, 0.1, loc=(0.08, 0, 0.27), material=m, rot=(math.radians(90), 0, 0), parent=g)
    return g, f


def balloon(name, parent=None, color="#D9443A"):
    g = C.empty(name, parent=parent)
    C.sphere(name + "_ball", 0.16, loc=(0, 0, 0.9), material=WD.P("balloon_" + color, color, rough=0.2, coat=0.9), parent=g, scale=(1, 1, 1.2), u=24, v=16)
    C.tube(name + "_str", [(0, 0, 0.0), (0.02, 0, 0.3), (-0.02, 0, 0.6), (0, 0, 0.72)], 0.003, material=WD.P("str", "#F2EEE6"), parent=g)
    return g


def coin(name, parent=None, kind="silver", r=0.016):
    return C.cyl(name, r, 0.005, material=coin_mat(kind), parent=parent, verts=20, bevel=0.0015, rot=(math.radians(90), 0, 0))


def bill(name, parent=None):
    return WD.rb(name, (0.12, 0.055, 0.004), (0, 0, 0), bill_mat(), parent, bevel=0.0015)


def paper(name, pic, w, h, parent=None, loc=(0, 0, 0), rot=(0, 0, 0)):
    """A sheet with a picture on its top face (the IOU, the list, the note, a ticket)."""
    return C.plane(name, w, h, loc=loc, material=C.image_mat("paper_" + pic, img(pic), rough=0.7), rot=rot, parent=parent)


def card_sign(name, pic, w, h, parent=None, loc=(0, 0, 0), rot=(0, 0, 0)):
    """A printed card standing up (faces -Y before rot)."""
    g = C.empty(name, loc=loc, parent=parent)
    g.rotation_euler = rot
    C.plane(name + "_face", w, h, loc=(0, -0.006, 0), material=C.image_mat("card_" + pic, img(pic), rough=0.6), rot=(math.radians(90), 0, 0), parent=g)
    WD.rb(name + "_back", (w + 0.02, 0.01, h + 0.02), (0, 0, 0), WD.P("cardboard", "#C9A46E", rough=0.7), g, bevel=0.003)
    return g


def lemonade_stand(name, parent=None, loc=(0, 0, 0), yaw=0.0):
    """A kid's lemonade stand: a crate table, the hand-lettered sign on its front (faces +X), a pitcher and cups."""
    g = C.empty(name, loc=loc, parent=parent)
    g.rotation_euler = (0, 0, yaw)
    w = WD.wood("standw", "#C99A62")
    WD.rb(name + "_top", (0.55, 1.1, 0.05), (0, 0, 0.72), w, g, bevel=0.012)
    for sx in (-1, 1):
        for sy in (-1, 1):
            WD.rb("%s_leg%d%d" % (name, sx, sy), (0.05, 0.05, 0.72), (sx * 0.22, sy * 0.5, 0.36), w, g, bevel=0.01)
    card_sign(name + "_sign", "card_lemonade", 0.75, 0.5, g, loc=(0.29, 0, 0.45), rot=(0, 0, math.radians(90)))
    jug = C.lathe(name + "_jug", [(0, 0), (0.07, 0), (0.075, 0.02), (0.075, 0.18), (0.06, 0.22), (0.05, 0.22), (0.0, 0.22)],
                  material=C.mat("lemon", "#F4E27A", rough=0.1, trans=0.6, ior=1.33), parent=g, seg=24)
    jug.location = (0.0, -0.3, 0.745)
    cups = []
    for k in range(4):
        c = C.cyl("%s_cup%d" % (name, k), 0.03, 0.08, loc=(0.08, 0.05 + 0.1 * k, 0.785), material=WD.P("cup", "#F6EFE2", rough=0.4), parent=g, verts=16,
                  r2=0.025)
        cups.append(c)
    return g, cups


def moving_box(name, parent=None, s=(0.45, 0.35, 0.35), seed=0):
    g = C.empty(name, parent=parent)
    WD.rb(name + "_b", s, (0, 0, s[2] / 2), WD.P("cardboard", "#C9A46E", rough=0.7), g, bevel=0.012)
    WD.rb(name + "_t", (s[0] + 0.004, 0.06, s[2] + 0.004), (0, 0, s[2] / 2), WD.P("packtape", "#B88C55", rough=0.4), g, bevel=0.004)
    return g


class Puffs:
    """Soft white puffs (breath clouds, steam): n blobs that grow, drift and shrink away on a loop.
    at(T, origin, drift, period, size) places them; hide() parks them."""

    def __init__(self, name, n=4, size=0.06, color="#FFFFFF", alpha=0.55, parent=None, seed=3):
        m = C.mat("puff_" + name, color, rough=0.9, alpha=alpha)
        self.g = C.empty(name, parent=parent)
        self.blobs = []
        for k in range(n):
            o = C.sphere("%s_%d" % (name, k), 1.0, material=m, parent=self.g, u=14, v=8)
            o.visible_shadow = False
            self.blobs.append(o)
        self.n, self.size, self.seed = n, size, seed

    def items(self):
        return [self.g] + self.blobs

    def at(self, T, origin, drift, period=1.4, size=None, on=1.0):
        size = size or self.size
        o, d = Vector(origin), Vector(drift)
        self.g.location = (0, 0, 0)
        for k, b in enumerate(self.blobs):
            ph = ((T / period) + k / self.n) % 1.0
            grow = math.sin(math.pi * ph) ** 0.7
            jit = Vector(((rnd(k, self.seed) - 0.5) * 0.4, (rnd(k, self.seed + 1) - 0.5) * 0.4, (rnd(k, self.seed + 2) - 0.5) * 0.2)) * size * 4
            b.location = o + d * ph + jit * ph
            r = max(1e-4, size * (0.5 + 1.6 * ph) * grow * on)
            b.scale = (r, r, r * 0.8)

    def hide(self):
        self.g.location = C.PARK
