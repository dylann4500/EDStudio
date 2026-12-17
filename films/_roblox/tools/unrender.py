#!/usr/bin/env python3
"""Delete the rendered frames of some shots so the next render pass redoes them.
    python3 tools/unrender.py <tag> <set> A01,B16,F15"""
import os
import sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
sys.path.insert(0, ROOT)
import timeline as tl  # noqa: E402

tag, s, shots = sys.argv[1], sys.argv[2], sys.argv[3].split(",")
n = 0
for sid in shots:
    for i in tl.cut(sid):
        p = os.path.join(ROOT, "frames", tag, s, "%06d.jpg" % tl.bframe(sid, i))
        if os.path.exists(p):
            os.remove(p)
            n += 1
print("removed", n, "frames of", ",".join(shots))
