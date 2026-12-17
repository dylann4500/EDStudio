#!/usr/bin/env python3
"""Calm the camera in chosen shots, after the sets are built (the owner, Dec 16: "very slightly decrease camera movements,
some parts a tad bit dense with camera movement where it can be nice to just have more static... do it tastefully").

    python3 tools/calm.py [set,set]        apply calm.json to the built sets (all sets that have a listed shot)

calm.json = {"SHOT": [k, "mid"|"end"|"start"], ...}. For every baked frame of the shot, the camera is pulled toward
its pose at the anchor frame (the middle, the last or the first frame the edit shows): position and lens by k
(1 = unchanged, 0 = locked at the anchor), rotation by a slerp of k, and the focus kept on the same point in the
world. So every framing the calmer shot shows was already in the approved preview, a push-in becomes a shorter push
that lands on the same final framing ("end"), and the handheld drift shrinks with it. Tracking shots (the camera
follows something that moves) and the gag whips are left out of calm.json on purpose.

The tool never compounds: the first run keeps the built file as build/<set>/<set>.precalm.blend and every run starts
from that copy; a rebuild (tools/film.py build) is noticed by its new file time and becomes the new starting copy.
The SSH farm does not upload the .precalm.blend files (tools/farm_ssh.py excludes them); `film.py push` sends the
whole build folder, copy included (harmless). Find the busy shots first: tools/cammotion.py.
"""
import json
import os
import shutil
import subprocess
import sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
sys.path.insert(0, ROOT)
import timeline as tl  # noqa: E402

BLENDER = os.environ.get("BLENDER", "/Applications/Blender.app/Contents/MacOS/Blender")


def load_calm():
    return json.load(open(os.path.join(ROOT, "calm.json")))


def outer():
    calm = load_calm()
    want = sys.argv[1].split(",") if len(sys.argv) > 1 else list(tl.SETS)
    for s in want:
        mine = [sid for sid in tl.shots_of(s) if sid in calm]
        if not mine:
            continue
        d = os.path.join(ROOT, "build", s)
        blend, pre, stamp = os.path.join(d, s + ".blend"), os.path.join(d, s + ".precalm.blend"), os.path.join(d, "calm.stamp")
        fresh = not os.path.exists(pre) or not os.path.exists(stamp) or open(stamp).read().strip() != str(os.stat(blend).st_mtime_ns)
        if fresh:
            shutil.copy2(blend, pre)
        r = subprocess.run([BLENDER, "-b", pre, "-P", os.path.abspath(__file__), "--", "--inner", s, blend],
                           capture_output=True, text=True)
        out = [ln for ln in r.stdout.splitlines() if ln.startswith(("CALM", "ERR"))]
        print("\n".join(out))
        if r.returncode or not any(ln.startswith("CALM saved") for ln in out):
            print(r.stdout[-2000:], r.stderr[-2000:])
            sys.exit("calm failed on %s" % s)
        open(stamp, "w").write(str(os.stat(blend).st_mtime_ns))
        for b1 in (blend + "1",):                     # the .blend1 Blender leaves next to a save: not needed
            if os.path.exists(b1) and os.path.getmtime(b1) > os.path.getmtime(pre):
                os.remove(b1)


def inner(set_name, out_path):
    import bpy
    from bpy_extras import anim_utils
    from mathutils import Vector

    calm = load_calm()
    sc = bpy.context.scene
    cam = sc.camera
    assert cam.parent is None and not cam.constraints, "the camera must be free (no parent, no constraints)"

    def bag(idb):
        ad = idb.animation_data
        return anim_utils.action_get_channelbag_for_slot(ad.action, ad.action_slot)

    ob_bag, cd_bag = bag(cam), bag(cam.data)

    def curve(cb, path, idx=0):
        for fc in cb.fcurves:
            if fc.data_path == path and fc.array_index == idx:
                return fc
        return None

    for sid in tl.shots_of(set_name):
        if sid not in calm:
            continue
        k, anchor = float(calm[sid][0]), calm[sid][1]
        n, cut = tl.frames(sid), tl.cut(sid)
        ia = {"mid": cut[len(cut) // 2], "end": cut[-1], "start": cut[0]}[anchor]
        fr = [tl.bframe(sid, i) for i in range(-1, n + 1)]
        rec = {}
        for f in fr:
            sc.frame_set(f)
            m = cam.matrix_world.copy()
            fwd = -(m.to_3x3() @ Vector((0, 0, 1))).normalized()
            fd = cam.data.dof.focus_distance
            rec[f] = (m.translation.copy(), m.to_quaternion(), cam.data.lens, fd, m.translation + fwd * fd, cam.rotation_euler.copy())
        pa, qa, la, _, _, _ = rec[tl.bframe(sid, ia)]
        new = {}
        prev_e = None
        for f in fr:
            p, q, lens, fd, fp, e0 = rec[f]
            p2 = pa + (p - pa) * k
            q2 = qa.slerp(q, k)
            e2 = q2.to_euler("XYZ", prev_e if prev_e is not None else e0)
            prev_e = e2
            l2 = la * (lens / la) ** k
            fwd2 = -(q2.to_matrix() @ Vector((0, 0, 1))).normalized()
            fd2 = max(0.05, (fp - p2).dot(fwd2))
            new[f] = (p2, e2, l2, fd2)
        # write: every channel gets one LINEAR key per baked frame of this shot (the old keys in the block go)
        lo, hi = fr[0], fr[-1]
        chans = [(ob_bag, "location", i, lambda v, i=i: v[0][i]) for i in range(3)] + \
                [(ob_bag, "rotation_euler", i, lambda v, i=i: v[1][i]) for i in range(3)] + \
                [(cd_bag, "lens", 0, lambda v: v[2]), (cd_bag, "dof.focus_distance", 0, lambda v: v[3])]
        for cb, path, idx, get in chans:
            fc = curve(cb, path, idx)
            if fc is None:
                print("ERR %s: no curve for %s[%d] (a channel that never moves: not supported)" % (sid, path, idx))
                sys.exit(1)
            for kp in reversed(list(fc.keyframe_points)):
                if lo - 0.01 <= kp.co.x <= hi + 0.01:
                    fc.keyframe_points.remove(kp, fast=True)
            for f in fr:
                kp = fc.keyframe_points.insert(f, float(get(new[f])), options={"FAST"})
                kp.interpolation = "LINEAR"
            fc.update()
        # check: the anchor frame is unchanged, the motion is k times smaller
        sc.frame_set(tl.bframe(sid, ia))
        da = (cam.matrix_world.translation - pa).length
        sc.frame_set(tl.bframe(sid, cut[0]))
        d0 = (cam.matrix_world.translation - new[tl.bframe(sid, cut[0])][0]).length
        print("CALM %s k=%.2f anchor=%s (frame %d): anchor moved %.4f m, first-frame error %.4f m" % (sid, k, anchor, ia, da, d0))
    sc["calm"] = json.dumps({s: calm[s] for s in tl.shots_of(set_name) if s in calm})
    bpy.ops.wm.save_as_mainfile(filepath=out_path, compress=True)
    print("CALM saved %s" % out_path)


if "--inner" in sys.argv:
    a = sys.argv[sys.argv.index("--inner") + 1:]
    inner(a[0], a[1])
else:
    outer()
