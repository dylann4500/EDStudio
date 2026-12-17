"""Framing check without rendering: for each shot of a set, at 10/50/90 % of it, where each placed character's face
lands in the frame (x, y in 0..1, d = distance) and what the first thing a ray from the lens to that face hits is.

    /Applications/Blender.app/Contents/MacOS/Blender -b build/<set>/<set>.blend -P tools/framecheck.py -- <set> [shot,shot]
"""
import sys

import bpy
from bpy_extras.object_utils import world_to_camera_view
from mathutils import Vector

ROOT = __file__.rsplit("/tools/", 1)[0]
sys.path.insert(0, ROOT)
import timeline as tl  # noqa: E402

a = sys.argv[sys.argv.index("--") + 1:]
set_name = a[0]
only = a[1].split(",") if len(a) > 1 else None
sc = bpy.context.scene
cam = sc.camera
dg = None
heads = [o for o in bpy.data.objects if o.name.endswith("_headm")]
for sid in tl.shots_of(set_name):
    if only and sid not in only:
        continue
    out = []
    for frac in (0.1, 0.5, 0.9):
        i = int(tl.frames(sid) * frac)
        sc.frame_set(tl.bframe(sid, i))
        dg = bpy.context.evaluated_depsgraph_get()
        row = []
        for h in heads:
            p = h.matrix_world @ Vector((0.185, 0, -0.01))
            if p.z < -100:
                continue
            v = world_to_camera_view(sc, cam, p)
            if v.z <= 0 or not (-0.2 < v.x < 1.2 and -0.2 < v.y < 1.2):
                continue
            o = cam.matrix_world.translation
            d = (p - o)
            hit, loc, nrm, idx, ob, mx = sc.ray_cast(dg, o, d.normalized(), distance=d.length - 0.02)
            who = h.name.split("_")[0]
            blk = ""
            if hit and not ob.name.startswith(who + "_"):
                blk = " BLOCKED by %s" % ob.name
            row.append("%s(%.2f,%.2f d%.1f)%s" % (who, v.x, v.y, v.z, blk))
        out.append("  %.0f%%: %s" % (frac * 100, "  ".join(row) or "(no face in frame)"))
    print("%s\n%s" % (sid, "\n".join(out)))
