"""Find lens positions that see a character's face: for one film moment, tries a ring of positions round the head and
prints the best ones (face toward the lens, a clear line of sight to the face and chest, the lens not inside a mesh).

    blender -b build/<set>/<set>.blend -P tools/camprobe.py -- D14@0.3 rs [--d 0.8,1.6] [--elev -10,30] [--n 10]

`face` = the head's +X . (direction to the lens): 1 = looking straight into it. Positions are world coordinates, ready
for a K.cam / SG.cam key aimed at the printed face point."""
import math
import sys

ROOT = __file__.rsplit("/tools/", 1)[0]
sys.path.insert(0, ROOT)
import timeline as tl  # noqa: E402
import bpy  # noqa: E402
from mathutils import Vector  # noqa: E402

a = sys.argv[sys.argv.index("--") + 1:]
mom, key = a[0], a[1]


def opt(name, default):
    return [float(x) for x in a[a.index(name) + 1].split(",")] if name in a else default


d0, d1 = opt("--d", [0.8, 1.6])
e0, e1 = opt("--elev", [-10.0, 30.0])
N = int(opt("--n", [10])[0])
sid, t = (mom.split("@") + [None])[:2]
n = tl.frames(sid)
i = n // 2 if t is None else max(0, min(n - 1, int(round(float(t) * tl.FPS))))
sc = bpy.context.scene
sc.frame_set(tl.bframe(sid, i))
dg = bpy.context.evaluated_depsgraph_get()
up = Vector((0, 0, 1))
if key.startswith("pt"):                                   # a prop: pt --pt x,y,z --face dx,dy,dz (the side we want to see)
    H = Vector(opt("--pt", [0, 0, 0]))
    hf = Vector(opt("--face", [0, 1, 0])).normalized()
    face_pt = H.copy()
else:
    head = bpy.data.objects[key + "_headm"]
    H = head.matrix_world.translation.copy()
    hf = (head.matrix_world.to_3x3() @ Vector((1, 0, 0))).normalized()
    face_pt = H + hf * 0.12


def clear(o, p):
    d = p - o
    L = d.length
    hit, loc, nrm, _, ob, _ = sc.ray_cast(dg, o, d.normalized(), distance=L)
    if not hit:
        return True
    return (loc - o).length > L - 0.2 or ob.name.startswith(key + "_head")


def inside(o):
    # inside a closed mesh = most axis rays leave through a back face (one back face alone can be a card: hair, a sheet)
    back = 0
    for v in (Vector((1, 0, 0)), Vector((-1, 0, 0)), Vector((0, 1, 0)), Vector((0, -1, 0)), Vector((0, 0, 1)), Vector((0, 0, -1))):
        hit, loc, nrm, _, ob, _ = sc.ray_cast(dg, o, v, distance=3.0)
        back += bool(hit and nrm.dot(v) > 0.05)
    return back >= 3


if "--at" in a:                                           # explain one position: what each ray hits
    o = Vector(opt("--at", [0, 0, 0]))
    for v in (Vector((1, 0, 0)), Vector((-1, 0, 0)), Vector((0, 1, 0)), Vector((0, -1, 0)), Vector((0, 0, 1)), Vector((0, 0, -1))):
        hit, loc, nrm, _, ob, _ = sc.ray_cast(dg, o, v, distance=3.0)
        print("PROBE axis %s -> %s %s" % (tuple(v), ob.name if hit else "-", "BACK" if hit and nrm.dot(v) > 0.05 else ""))
    for p in [face_pt, H + up * 0.12, H - up * 0.3, H + hf * 0.1 - up * 0.55]:
        d = p - o
        hit, loc, nrm, _, ob, _ = sc.ray_cast(dg, o, d.normalized(), distance=d.length)
        print("PROBE to (%.2f,%.2f,%.2f) L%.2f -> %s at %.2f" % (*p, d.length, ob.name if hit else "-", (loc - o).length if hit else 0))
    sys.exit(0)
yaw0 = math.atan2(hf.y, hf.x)
res = []
for az in range(-90, 91, 10):
    for el in range(int(e0), int(e1) + 1, 10):
        for k in range(int(round((d1 - d0) / 0.2)) + 1):
            d = d0 + 0.2 * k
            y = yaw0 + math.radians(az)
            dr = Vector((math.cos(y) * math.cos(math.radians(el)), math.sin(y) * math.cos(math.radians(el)), math.sin(math.radians(el))))
            o = face_pt + dr * d
            if inside(o):
                continue
            tg = [face_pt, H + up * 0.12, H - up * 0.3, H + hf * 0.1 - up * 0.55] if not key.startswith("pt") else \
                [face_pt, H + up * 0.08, H - up * 0.08, H + up.cross(hf) * 0.08]
            ok = sum(clear(o, p) for p in tg)
            if ok < 2 or not clear(o, face_pt):          # the face must be clear; the chest only scores
                continue
            fc = hf.dot((o - H).normalized())
            res.append((fc + 0.15 * ok - 0.004 * abs(el - 8), fc, ok, d, el, az, o))
res.sort(key=lambda r: -r[0])
tried = 19 * (int(e1 - e0) // 10 + 1) * (int(round((d1 - d0) / 0.2)) + 1)
print("PROBE %d of %d positions clear" % (len(res), tried))
print("PROBE %s %s face_pt(%.2f, %.2f, %.2f) head(%.2f, %.2f, %.2f) facing(%.2f, %.2f, %.2f)" % (mom, key, *face_pt, *H, *hf))
for r in res[:N]:
    print("PROBE  face%+.2f clear%d d%.1f el%+3d az%+4d  cam(%.2f, %.2f, %.2f)" % (r[1], r[2], r[3], r[4], r[5], *r[6]))
if not res:
    print("PROBE  nothing clear")
