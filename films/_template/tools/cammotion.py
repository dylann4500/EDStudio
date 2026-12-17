#!/usr/bin/env python3
"""How much the CAMERA moves on screen, per shot, from the built sets (no render, a few seconds a set).

    python3 tools/cammotion.py [set,set]        every set in timeline.SETS by default

Prints one row per shot in film order: tot = how far the picture slides, in frame widths a second (turning + travel
relative to the focus distance + zoom), and peak = its fastest frame. Then the busiest 6-second windows of the film.
Use it before tools/calm.py: calm the shots that make a window dense, and leave the tracking shots, the gag whips and
the big opening/ending moves alone. On "The Someday Jar" the median shot was 0.34 and the busy stretches 1.1-1.5.
"""
import json
import math
import os
import subprocess
import sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
BLENDER = os.environ.get("BLENDER", "/Applications/Blender.app/Contents/MacOS/Blender")


def inner(set_name):
    import bpy
    from mathutils import Vector
    sys.path.insert(0, ROOT)
    import timeline as tl
    sc = bpy.context.scene
    cam = sc.camera
    fps = tl.FPS

    def state(f):
        sc.frame_set(f)
        return cam.matrix_world.copy(), cam.data.lens, max(0.05, cam.data.dof.focus_distance)

    for sid in tl.shots_of(set_name):
        idx = tl.cut(sid)
        S = [state(tl.bframe(sid, i)) for i in idx]
        tot = []
        for (m0, l0, d0), (m1, l1, d1) in zip(S, S[1:]):
            f0 = -(m0.to_3x3() @ Vector((0, 0, 1)))
            f1 = -(m1.to_3x3() @ Vector((0, 0, 1)))
            fov = 2 * math.atan(36 / 2 / l0) * 9 / 16          # the narrow side of a vertical frame (fine for a ranking)
            turn = f0.angle(f1) if f0.length and f1.length else 0.0
            travel = (m1.translation - m0.translation).length / d0
            tot.append((turn + travel) * fps / fov + abs(math.log(l1 / l0)) * fps)
        n = max(1, len(tot))
        print("CAM " + json.dumps(dict(sid=sid, set=set_name, t0=round(tl.cut_start(sid) / fps, 2),
                                       dur=round(len(idx) / fps, 2), tot=round(sum(tot) / n, 3),
                                       peak=round(max(tot) if tot else 0.0, 3))), flush=True)


def main():
    sys.path.insert(0, ROOT)
    import timeline as tl
    sets = sys.argv[1].split(",") if len(sys.argv) > 1 else list(tl.SETS)
    rows = []
    for s in sets:
        blend = os.path.join(ROOT, "build", s, s + ".blend")
        if not os.path.exists(blend):
            print("not built: %s (python3 tools/film.py build %s)" % (s, s))
            continue
        out = subprocess.run([BLENDER, "-b", blend, "-P", os.path.abspath(__file__), "--", "--inner", s],
                             capture_output=True, text=True).stdout
        rows += [json.loads(l[4:]) for l in out.splitlines() if l.startswith("CAM ")]
    rows.sort(key=lambda r: r["t0"])
    print("%-6s %-10s %7s %5s %6s %6s" % ("shot", "set", "start", "secs", "tot", "peak"))
    for r in rows:
        print("%-6s %-10s %7.1f %5.1f %6.2f %6.2f" % (r["sid"], r["set"], r["t0"], r["dur"], r["tot"], r["peak"]))
    if rows:
        tots = sorted(r["tot"] for r in rows)
        end = max(r["t0"] + r["dur"] for r in rows)
        win = []
        for a in range(0, int(end) - 5):
            w = sum(r["tot"] * max(0.0, min(a + 6, r["t0"] + r["dur"]) - max(a, r["t0"])) for r in rows) / 6.0
            win.append((w, a))
        print("\nmedian shot %.2f, 90th percentile %.2f" % (tots[len(tots) // 2], tots[int(len(tots) * 0.9)]))
        print("busiest 6-second windows: " + ", ".join("%d-%d s %.2f" % (a, a + 6, w) for w, a in sorted(win, reverse=True)[:6]))


if __name__ == "__main__":
    if "--inner" in sys.argv:
        inner(sys.argv[sys.argv.index("--inner") + 1])
    else:
        main()
