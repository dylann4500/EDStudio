"""Find shots whose lens is blocked: something close to the camera covering a large part of the frame (no render).

    Blender -b build/<set>/<set>.blend -P tools/lenscheck.py -- <set> [A01,B16] [--near 0.45] [--cover 0.3]

For each shot at 5 moments (5/25/50/75/95 %) it casts a 9x16 grid of rays through the camera's frame. A ray is
"blocked" when it hits a mesh closer than NEAR x the distance to the camera's focus point (or 1.5 m if there is
none). A moment whose blocked share is over COVER is printed with the objects doing the blocking, e.g.
    A01 50%  62% blocked: ltree3 (40%), house2_roof (22%)
"""
import os
import sys
from collections import Counter

import bpy
from mathutils import Vector

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
sys.path.insert(0, ROOT)
import timeline as tl  # noqa: E402

a = sys.argv[sys.argv.index("--") + 1:]
set_name = a[0]
only = set(a[1].split(",")) if len(a) > 1 and not a[1].startswith("--") else None


def opt(name, default):
    return float(a[a.index(name) + 1]) if name in a else default


NEAR, COVER = opt("--near", 0.7), opt("--cover", 0.3)
VERB = "--all" in a
sc = bpy.context.scene
cam = sc.camera
NX, NY = 9, 16
for sid in tl.shots_of(set_name):
    if only and sid not in only:
        continue
    fr = list(tl.cut(sid))
    for u in (0.05, 0.25, 0.5, 0.75, 0.95):
        f = tl.bframe(sid, fr[min(len(fr) - 1, int(u * len(fr)))])
        sc.frame_set(f)
        dg = bpy.context.evaluated_depsgraph_get()
        mw = cam.matrix_world
        o = mw.translation.copy()
        d = cam.data
        if d.dof.use_dof and d.dof.focus_object is None and d.dof.focus_distance > 0:
            ref = d.dof.focus_distance
        elif d.dof.focus_object is not None:
            ref = (d.dof.focus_object.matrix_world.translation - o).length
        else:
            ref = 1.5 / NEAR
        lim = max(0.12, NEAR * ref)
        vf = [mw @ v for v in d.view_frame(scene=sc)]     # tr, br, bl, tl (camera space corners at the frame)
        tr, br, bl, tlc = vf
        hits = Counter()
        nb = 0
        for i in range(NX):
            for j in range(NY):
                x, y = (i + 0.5) / NX, (j + 0.5) / NY
                p = bl.lerp(br, x).lerp(tlc.lerp(tr, x), y)
                dr = (p - o).normalized()
                ok, loc, nrm, idx, ob, _ = sc.ray_cast(dg, o, dr, distance=lim)
                if ok and nrm.z > 0.8 and loc.z < o.z - 0.3:     # floors, roads, lawns seen from above: not a blocker
                    ok = False
                if ok:
                    nb += 1
                    hits[ob.name] += 1
        share = nb / (NX * NY)
        if share > COVER or VERB:
            top = ", ".join("%s (%d%%)" % (n, 100 * c / (NX * NY)) for n, c in hits.most_common(3))
            print("%s %3d%%  %2d%% blocked within %.2f m: %s" % (sid, int(u * 100), int(share * 100), lim, top), flush=True)
print("LENSCHECK DONE", set_name)
