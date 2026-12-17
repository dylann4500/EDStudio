"""Fast camera check without the render lock: Workbench (solid, material colours) renders of film moments, tiled, plus
where every placed character's head is. Use it to frame shots; then check light with Cycles stills.

    blender -b build/<set>/<set>.blend -P tools/blockout.py -- <out.jpg> D14@0.3,D14@0.9,C04 [--w 270]
    then: ~/.cache/edstudio/sdxl/bin/python tools/blockout.py --tile <out.jpg>   (Blender's Python has no PIL)
A moment without @ takes the shot's middle."""
import os
import sys

ROOT = __file__.rsplit("/tools/", 1)[0]
sys.path.insert(0, ROOT)
import timeline as tl  # noqa: E402

if "--tile" in sys.argv:
    from PIL import Image, ImageDraw
    out = sys.argv[sys.argv.index("--tile") + 1]
    rows = [ln.split("\t") for ln in open(out + "_blk/list.txt").read().splitlines()]
    ims = [Image.open(p).convert("RGB") for _, p in rows]
    W, H = ims[0].size
    cols = min(6, len(ims))
    sheet = Image.new("RGB", (cols * W, ((len(ims) + cols - 1) // cols) * H), (20, 20, 24))
    for k, (im, (lab, _)) in enumerate(zip(ims, rows)):
        ImageDraw.Draw(im).text((5, 5), lab, fill=(255, 230, 0))
        sheet.paste(im, ((k % cols) * W, (k // cols) * H))
    sheet.save(out, quality=85)
    print(out)
    sys.exit(0)

import bpy  # noqa: E402
from mathutils import Vector  # noqa: E402

a = sys.argv[sys.argv.index("--") + 1:]
out, spec = a[0], a[1].split(",")
W = int(a[a.index("--w") + 1]) if "--w" in a else 270
sc = bpy.context.scene
sc.render.engine = "BLENDER_WORKBENCH"
sh = sc.display.shading
sh.light, sh.color_type = "STUDIO", "MATERIAL"
sh.show_shadows, sh.show_cavity = True, True
sc.render.resolution_x, sc.render.resolution_y, sc.render.resolution_percentage = W, int(W * 16 / 9), 100
sc.render.image_settings.file_format = "JPEG"
cam = sc.camera
if cam.data.dof:
    cam.data.dof.use_dof = False
heads = [o for o in bpy.data.objects if o.name.endswith("_headm")]
tmp = out + "_blk"
os.makedirs(tmp, exist_ok=True)
paths = []
for k, m in enumerate(spec):
    sid, t = (m.split("@") + [None])[:2]
    n = tl.frames(sid)
    i = n // 2 if t is None else max(0, min(n - 1, int(round(float(t) * tl.FPS))))
    sc.frame_set(tl.bframe(sid, i))
    sc.render.filepath = os.path.join(tmp, "%02d.jpg" % k)
    bpy.ops.render.render(write_still=True)
    paths.append((m if t else "%s@%.2f" % (sid, i / tl.FPS), sc.render.filepath))
    o = cam.matrix_world.translation
    fwd = cam.matrix_world.to_3x3() @ Vector((0, 0, -1))
    hs = []
    for h in heads:
        p = h.matrix_world.translation
        if abs(p.x) < 400 and abs(p.z) < 400:
            hf = (h.matrix_world.to_3x3() @ Vector((1, 0, 0))).normalized()
            fc = hf.dot((o - p).normalized())          # 1 = the face looks straight into the lens, < 0 = we see the back
            hs.append("%s(%.2f,%.2f,%.2f d%.2f face%+.1f)" % (h.name[:-6], p.x, p.y, p.z, (o - p).length, fc))
    print("BLK %-9s cam(%.2f,%.2f,%.2f) fwd(%.2f,%.2f,%.2f) lens %.0f  %s" % (paths[-1][0], o.x, o.y, o.z, fwd.x, fwd.y, fwd.z, cam.data.lens,
                                                                         " ".join(hs)), flush=True)
with open(os.path.join(tmp, "list.txt"), "w") as fh:
    fh.write("\n".join("%s\t%s" % lp for lp in paths))
print("BLK FRAMES", tmp)
