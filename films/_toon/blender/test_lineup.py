"""Look-dev: the four main characters in a soft studio (not part of the film).
    blender -b -P blender/test_lineup.py -- <out.png> [pct] [samples] [close]"""
import math
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import bpy  # noqa: E402
from mathutils import Vector  # noqa: E402

import core as C  # noqa: E402
import toon as T  # noqa: E402

a = sys.argv[sys.argv.index("--") + 1:] if "--" in sys.argv else []
out = a[0] if a else "/tmp/lineup.png"
pct = int(a[1]) if len(a) > 1 else 50
samples = int(a[2]) if len(a) > 2 else 48
close = len(a) > 3 and a[3] == "close"

sc = C.reset("lineup")
C.setup_render(sc, samples=samples)
sc.render.resolution_percentage = pct
sc.render.image_settings.file_format = "PNG"
sc.render.use_motion_blur = False
C.world_color(sc, "#E9DDF0", 0.35)
floor = C.box("floor", (12, 12, 0.1), loc=(0, 0, -0.05), material=T.matte("floorm", "#CDBFE0", rough=0.8))
wall = C.box("wall", (0.1, 12, 6), loc=(-1.6, 0, 3), material=T.matte("wallm", "#E8C9D6", rough=0.9))
C.area("key", 420, 2.2, (2.6, 2.4, 3.2), (0, 0, 0.8), color=C.kelvin(4300))
C.area("fill", 140, 3.0, (3.2, -3.0, 1.6), (0, 0, 0.8), color=C.kelvin(7500))
C.area("rim", 260, 1.2, (-1.2, -1.8, 2.4), (0, 0, 1.0), color=C.kelvin(5200))

cast = [("milo_young", "my", -0.66), ("june_young", "jy", -0.22), ("milo_old", "mo", 0.22), ("june_old", "jo", 0.66)]
chars = {}
cam = C.new_cam(sc)
if close:
    C.cam_set(cam, (1.25, 0.10, 1.12), (0, 0.10, 1.08), lens=50, fstop=2.8, focus=(0, 0.0, 1.1))
else:
    C.cam_set(cam, (4.3, 0, 0.95), (0, 0, 0.70), lens=50, fstop=5.6, focus=(0, 0, 0.8))
for key, nm, y in cast:
    ch = T.Char(T.SPECS[key], nm)
    chars[nm] = ch
looks = {
    "my": dict(eyes={}, mouth={"smile": 1.0}, brows={"up": 0.3}, head=(0.15, 0.05, 0.08), hand_R=(0.16, -0.20, 0.62)),
    "jy": dict(eyes={"happy": 1.0}, mouth={"grin": 1.0}, brows={"up": 0.4}, head=(-0.1, 0.0, -0.12)),
    "mo": dict(eyes={"half": 0.35}, mouth={"smile": 0.7}, brows={"sad": 0.3}, head=(0.1, 0.08, 0.0)),
    "jo": dict(eyes={"wide": 0.6}, mouth={"o": 1.0}, brows={"up": 0.6}, head=(-0.15, 0.0, 0.05), blush=1),
}
bpy.context.view_layer.update()
for key, nm, y in cast:
    if close and nm not in ("mo", "jo"):
        chars[nm].pose({"pos": (0, 0, ), "z": -50})
        continue
    yy = y if not close else (-0.20 if nm == "mo" else 0.20)
    P = dict(pos=(0.0, yy), yaw=0.0, breath=0.2)
    P.update(looks[nm])
    if close:
        P["yaw"] = 0.35 if nm == "mo" else -0.35
    chars[nm].pose(P, cam)
bpy.context.view_layer.update()
dev = C.pick_device(sc)
print("DEVICE", dev)
sc.render.filepath = out
bpy.ops.render.render(write_still=True)
print("WROTE", out)
