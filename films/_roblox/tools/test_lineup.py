"""The kit's look test (run inside Blender): a small studio with the example cast (anime Rosie at three ages, her
hair in dark and pastel pink, and blocky Teddy for scale), rendered as a few stills. Without --render it only
builds (a quick error check). Make the face and prop images first (tools/make_faces.py, make_faces_anime.py).

    blender -b -P tools/test_lineup.py -- --out stills/lineup [--render] [--samples 64] [--pct 100] [--only a,b,c,d,e]

a/b = young Rosie (dark / pink hair), c = the lineup (kid, young x2, old, Teddy), d = the back (hair coverage),
e = a crying close-up. Replace the cast with your own (blocky.SPECS) and keep this as your look-dev scene.
"""
import math
import os
import sys

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(HERE)
for p in (os.path.join(ROOT, "blender"), ROOT):
    if p not in sys.path:
        sys.path.insert(0, p)

import bpy  # noqa: E402
from mathutils import Vector  # noqa: E402

import anime as AN  # noqa: E402
import blocky as BK  # noqa: E402
import core as C  # noqa: E402

argv = sys.argv[sys.argv.index("--") + 1:] if "--" in sys.argv else []


def opt(n, d):
    return argv[argv.index(n) + 1] if n in argv else d


OUT = os.path.join(ROOT, opt("--out", "stills/lineup"))
os.makedirs(OUT, exist_ok=True)
PINK = "#F4B9C8"
DARK = "#2A2228"

sc = C.reset("anime")
C.setup_render(sc, samples=int(opt("--samples", "64")))
sc.render.use_motion_blur = False
sc.render.use_persistent_data = False      # node values changed between stills must reach Cycles
sc.render.resolution_percentage = int(opt("--pct", "100"))

# studio: a warm floor, a soft curved backdrop, a cool world
floor = C.mat("floor", "#E7D8C3", rough=0.6)
C.box("floor", (30, 30, 0.1), (0, 0, -0.05), floor)
C.box("wall", (0.1, 30, 12), (-3.2, 0, 6), C.mat("wall", "#EBDDCB", rough=0.7))
C.world_color(sc, "#C8D2E6", 0.55)
C.area("key", 420, 2.4, (3.0, 2.4, 3.2), (0, 0, 1.3), color=C.kelvin(3900))
C.area("fill", 140, 3.0, (2.8, -2.8, 1.6), (0, 0, 1.2), color=C.kelvin(6200))
C.area("rim", 320, 2.0, (-2.4, 1.4, 3.0), (0, 0, 1.4), color=C.kelvin(5200))
cam = C.new_cam(sc)


def rosie(spec_key, name, hair, color, face, length=1.0, clip=None, x=0.0, y=0.0, yaw=0.0):
    s = dict(BK.SPECS[spec_key])
    s.update(hair="none", face=face)
    av = BK.Avatar(s, name)
    AN.upgrade(av, hair=hair, color=color, length=length, clip=clip)
    av.pose({"x": x, "y": y, "yaw": yaw}, face={"brows": "neutral", "eyes": "open", "mouth": "smile", "fx": "none"})
    return av


def place(av, x, y, yaw=0.0, turn=0.0, face=None, extra=None):
    p = {"x": x, "y": y, "yaw": yaw, "turn": turn}
    p.update(extra or {})
    av.pose(p, face=face)


cast = {
    "ry": rosie("rosie_young", "ry", "long", DARK, "rosie_anime"),
    "rp": rosie("rosie_young", "rp", "long", PINK, "rosie_anime"),
    "rk": rosie("rosie_kid", "rk", "kid", DARK, "rosie_anime_kid", length=0.75),
    "ro": rosie("rosie_old", "ro", "bun", "#C7C2CA", "rosie_anime_old"),
    "ty": BK.Avatar(BK.SPECS["teddy_young"], "ty"),
}
PARK = (0, 0, -50)


def park_all():
    for av in cast.values():
        av.pose({"x": 0, "y": 0, "z": -50})


def shot(name, setup, cam_pos, cam_tgt, lens, res=(1080, 1920), fstop=2.8):
    park_all()
    setup()
    sc.render.resolution_x, sc.render.resolution_y = res
    C.cam_set(cam, cam_pos, cam_tgt, lens=lens, fstop=fstop, focus=Vector(cam_tgt))
    bpy.context.view_layer.update()
    sc.render.filepath = os.path.join(OUT, name + ".jpg")
    if "--render" in argv:
        bpy.ops.render.render(write_still=True)
        print("FRAME", name, flush=True)


SMILE = {"brows": "neutral", "eyes": "open", "mouth": "smile", "fx": "none"}
HAPPY = {"brows": "up", "eyes": "happy", "mouth": "grin", "fx": "blush"}
WIDE = {"brows": "up", "eyes": "wide", "mouth": "o", "fx": "none"}
SOFT = {"brows": "soft", "eyes": "soft", "mouth": "small", "fx": "none"}
SMUG = {"brows": "smug", "eyes": "half", "mouth": "smirk", "fx": "none"}
TEARY = {"brows": "sad", "eyes": "teary", "mouth": "wobble", "fx": "tear_a"}


def a():   # young Rosie, dark hair, 3/4 portrait
    place(cast["ry"], 0, 0, yaw=0, turn=14, face=SMILE)


def b():   # young Rosie, pink hair, same portrait
    place(cast["rp"], 0, 0, yaw=0, turn=14, face=HAPPY)


def c():   # the lineup: kid, young dark, young pink, old, Teddy
    place(cast["rk"], 0.2, 2.2, yaw=-8, face=WIDE)
    place(cast["ry"], 0, 1.05, yaw=-4, face=SMUG)
    place(cast["rp"], 0, -0.05, yaw=0, face=SMILE)
    place(cast["ro"], 0, -1.15, yaw=4, face=SOFT)
    place(cast["ty"], 0.1, -2.3, yaw=8, face={"brows": "neutral", "eyes": "happy", "mouth": "smile", "fx": "blush"})


def d():   # back three-quarter (hair coverage check)
    place(cast["ry"], 0, 0.6, yaw=0, turn=0, face=SMILE)
    place(cast["rk"], 0, -0.6, yaw=0, turn=0, face=SMILE)


def e():   # crying close-up
    place(cast["ry"], 0, 0, yaw=0, turn=8, face=TEARY, extra={"nod": 6})


ANG = math.radians(24)
only = opt("--only", "a,b,c,d,e").split(",")
jobs = {
    "a": ("A_rosie_dark", a, (1.75 * math.cos(ANG), 1.75 * math.sin(ANG), 1.42), (0, 0, 1.38), 55),
    "b": ("B_rosie_pink", b, (1.75 * math.cos(ANG), 1.75 * math.sin(ANG), 1.42), (0, 0, 1.38), 55),
    "e": ("E_rosie_cry", e, (1.05, 0.25, 1.48), (0, 0, 1.47), 60),
}
for k in only:
    if k in jobs:
        nm, fn, cp, ct, lens = jobs[k]
        shot(nm, fn, cp, ct, lens)
    elif k == "c":
        shot("C_lineup", c, (6.2, 0, 1.25), (0, 0, 0.95), 35, res=(1920, 1080), fstop=8)
    elif k == "d":
        shot("D_back", d, (-2.6, 1.9, 1.7), (0, 0, 1.3), 40, res=(1080, 1920), fstop=6)
# a .blend to inspect
bpy.ops.wm.save_as_mainfile(filepath=os.path.join(OUT, "lineup.blend"))
print("SAVED", OUT, flush=True)
