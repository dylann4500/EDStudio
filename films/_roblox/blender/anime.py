"""Anime-girl Rosie (the owner, Dec 13): a smooth oval head, a long layered WOLF CUT and a slimmer, feminine figure, on the
blocky avatar. Teddy stays a classic block head with the bulky body (the reference's boy is one too).

    import anime as AN
    av = BK.Avatar(spec_with_hair_none_and_face_rosie_anime, "ry")
    AN.upgrade(av, hair="wolf", color="#2A2228", length=1.0)   # or hair="kid" (shorter wolf + a red clip), "bun" (old Rosie)

The owner on v1 (sculpted sheets): "her hair looks so bad… awkward, I want like a wolf cut sort of thing with long layered
hair, this layering looks so weird and blocky" and "as an adult she's kinda bulky… she should be slimmer / more feminine
than the guy". So:

- HAIR = ~90 thin pointed clumps (lens-section ribbons that taper to a point), all flowing from a crown whorl and a
  curtain-bang part, in four layers: an outer choppy shag over the crown (ends at the ears, flicked out), a middle layer
  (shoulder length at the sides, flicked out), a long back layer (past the shoulders, a V), curtain bangs that stay above
  the brows and frame the eyes, and face-framing locks (chin + collarbone). Every point is pushed out of her head and
  body (a BVH of the posed avatar in head space) so nothing clips at rest. A thin cap under them hides the scalp.
  The material: strand streaks along each clump (its UVs), darker roots, and a highlight band (an "angel ring").
- BODY (feminine()): the torso and everything on it (coat, scarf, toggles) is narrowed by height (an hourglass coat:
  shoulders 0.78, waist 0.62, hem 0.80 of the width), arms and legs are thinner and closer in. pose()/arm() are wrapped
  so the arm IK uses her narrower shoulders; hand targets outside the shoulder line (rest hands) are pulled in.

Everything is built in HEAD space (the head pivot: the face looks down +X, her left is +Y, z 0 = the neck), parented to
av.head, so it nods/turns/tilts with her and scales with the kid head. The face decals keep working: the head material
is the same, only the mesh under it changes (a taller soft oval).
"""
import math
import random

import bmesh
import bpy
from mathutils import Vector
from mathutils.bvhtree import BVHTree

import blocky as BK
import core as C

HD, HW, HH = BK.HD, BK.HW, BK.HH
A, B, CZ = HD / 2 * 0.96, HW / 2 * 0.88, HH / 2 * 1.16      # head half-sizes (taller and narrower than the block)
PWR = 2.5                                                    # superellipsoid exponent: 2 = a sphere, higher = boxier
DZ = CZ - HH / 2                                             # the oval's centre sits this far above the block's centre
ZC = HH / 2 + DZ                                             # head centre (head space)
HC = Vector((0.0, 0.0, ZC))
EYE_Z = (0.117, 0.187)                                       # where the eye decals sit (head space) ...
EYE_Y = 0.100                                                # ... and how far out they reach from the middle
BROW_Z = 0.240                                               # bangs over the middle of the face stop above this


def _sp(t, p):
    return math.copysign(abs(t) ** (2.0 / p), t)


def _smooth(t):
    t = min(1.0, max(0.0, t))
    return t * t * (3 - 2 * t)


def soft_shape(bm, a, b, c, p=PWR, chin=0.22, u=64, v=40):
    """Fill bm with an egg-shaped superellipsoid centred at the origin (the chin narrows: anime faces taper)."""
    bmesh.ops.create_uvsphere(bm, u_segments=u, v_segments=v, radius=1.0)
    for vt in bm.verts:
        x, y, z = vt.co
        X, Y, Z = _sp(x, p) * a, _sp(y, p) * b, _sp(z, p) * c
        if Z < 0:
            t = (-Z / c) ** 2
            Y *= 1.0 - chin * t
            X *= 1.0 - chin * 0.45 * t
        vt.co = (X, Y, Z)


def head(av):
    """Swap the block head mesh for the soft anime head (same object, same face material)."""
    o = av.head_mesh
    if o.get("anime_head"):
        return
    bm = bmesh.new()
    soft_shape(bm, A, B, CZ)
    bmesh.ops.translate(bm, vec=(0, 0, DZ), verts=bm.verts)
    old = o.data
    me = bpy.data.meshes.new(o.name + "_soft")
    bm.to_mesh(me)
    bm.free()
    for m in old.materials:
        me.materials.append(m)
    me.polygons.foreach_set("use_smooth", [True] * len(me.polygons))
    o.data = me
    for md in list(o.modifiers):
        o.modifiers.remove(md)
    o["anime_head"] = 1


# ───────────────────────────── head-space geometry ─────────────────────────────

def sdir(theta, phi):
    """Unit direction from the head centre: theta = azimuth from the face (+X) toward her left (+Y), phi = from the top."""
    return Vector((math.sin(phi) * math.cos(theta), math.sin(phi) * math.sin(theta), math.cos(phi)))


def _ray(d, a=A, b=B, c=CZ, p=PWR):
    return (abs(d.x / a) ** p + abs(d.y / b) ** p + abs(d.z / c) ** p) ** (-1.0 / p)


def scalp(d, pad=0.0):
    """The point on the head along direction d (from the head centre), pad metres further out."""
    d = Vector(d).normalized()
    return HC + d * (_ray(d) + pad)


def face_x(y, z):
    """The front (+X) of the head at (y, z)."""
    dz = abs((z - ZC) / CZ) ** PWR
    dy = abs(y / B) ** PWR
    return A * max(0.0, 1.0 - dz - dy) ** (1.0 / PWR)


def slerp(a, b, t):
    a, b = Vector(a).normalized(), Vector(b).normalized()
    om = math.acos(max(-1.0, min(1.0, a.dot(b))))
    if om < 1e-5:
        return a.copy()
    s = math.sin(om)
    return (a * (math.sin((1 - t) * om) / s) + b * (math.sin(t * om) / s)).normalized()


def _catmull(pts, n=6):
    P = [Vector(p) for p in pts]
    P = [P[0] * 2 - P[1]] + P + [P[-1] * 2 - P[-2]]
    out = []
    for i in range(1, len(P) - 2):
        p0, p1, p2, p3 = P[i - 1], P[i], P[i + 1], P[i + 2]
        for k in range(n):
            t = k / n
            out.append(0.5 * ((2 * p1) + (-p0 + p2) * t + (2 * p0 - 5 * p1 + 4 * p2 - p3) * t * t + (-p0 + 3 * p1 - 3 * p2 + p3) * t ** 3))
    out.append(P[-2])
    return out


def _resample(pts, n):
    L = [0.0]
    for a, b in zip(pts, pts[1:]):
        L.append(L[-1] + (b - a).length)
    tot = L[-1]
    out, j = [], 0
    for i in range(n + 1):
        s = tot * i / n
        while j < len(L) - 2 and L[j + 1] < s:
            j += 1
        seg = L[j + 1] - L[j]
        f = 0.0 if seg < 1e-9 else (s - L[j]) / seg
        out.append(pts[j].lerp(pts[j + 1], f))
    return out


def _out(p):
    """Outward direction at p: radial from the head centre above it, horizontal from the body axis below it."""
    q = Vector((0.0, 0.0, min(p.z, ZC)))
    v = p - q
    return v.normalized() if v.length > 1e-6 else Vector((1.0, 0.0, 0.0))


class Body:
    """The posed avatar (head + body, no hair) in head space, to push hair out of. One BVH per part (parts overlap)."""

    def __init__(self, av, skip=()):
        bpy.context.view_layer.update()
        Hinv = av.head.matrix_world.inverted()
        dg = bpy.context.evaluated_depsgraph_get()
        self.parts = []
        for o in av.parts():
            if o.type != "MESH" or o in skip or o.name.endswith(("_ahair", "_acap")):
                continue
            oe = o.evaluated_get(dg)
            me = oe.to_mesh()
            M = Hinv @ o.matrix_world
            vs = [M @ v.co for v in me.vertices]
            ps = [list(p.vertices) for p in me.polygons]
            oe.to_mesh_clear()
            if not ps:
                continue
            c = sum(vs, Vector()) / len(vs)
            r = max((v - c).length for v in vs)
            self.parts.append((BVHTree.FromPolygons(vs, ps), c, r, o == av.head_mesh))

    def push(self, p, margin, head_margin):
        for bvh, c, r, is_head in self.parts:
            m = head_margin if is_head else margin
            if (p - c).length > r + m + 0.01:
                continue
            loc, nrm, _i, _d = bvh.find_nearest(p)
            if loc is None:
                continue
            d = (p - loc).dot(nrm)
            if d < m:
                p = p + nrm * (m - d)
        return p


# ───────────────────────────── hair material ─────────────────────────────

def hair_mat(name, color, ring=0.42):
    """Sleek toy hair: strand streaks along every clump (its UVs: u across, v root -> tip), darker roots, a soft sheen,
    a glossy coat and a highlight band round the head (the anime 'angel ring')."""
    m = C.mat(name, color, rough=0.34, coat=0.3, coat_rough=0.14, sheen=0.25)
    nt = m.node_tree
    N, L = nt.nodes, nt.links
    b = N["Principled BSDF"]

    def mnode(op, a, bb=None, clamp=False):
        n = N.new("ShaderNodeMath")
        n.operation = op
        n.use_clamp = clamp
        for k, v in enumerate((a, bb)):
            if v is None:
                continue
            if isinstance(v, (int, float)):
                n.inputs[k].default_value = v
            else:
                L.new(v, n.inputs[k])
        return n.outputs[0]

    uv = N.new("ShaderNodeUVMap")
    sep = N.new("ShaderNodeSeparateXYZ")
    L.new(uv.outputs["UV"], sep.inputs[0])
    tc = N.new("ShaderNodeTexCoord")
    so = N.new("ShaderNodeSeparateXYZ")
    L.new(tc.outputs["Object"], so.inputs[0])
    # strands: noise stretched along the clump
    cv = N.new("ShaderNodeCombineXYZ")
    L.new(mnode("MULTIPLY", sep.outputs["X"], 26.0), cv.inputs["X"])
    L.new(mnode("MULTIPLY", sep.outputs["Y"], 1.6), cv.inputs["Y"])
    nz = N.new("ShaderNodeTexNoise")
    nz.inputs["Scale"].default_value = 1.0
    nz.inputs["Detail"].default_value = 3.0
    L.new(cv.outputs[0], nz.inputs["Vector"])
    streak = mnode("ADD", mnode("MULTIPLY", nz.outputs["Fac"], 0.42), 0.79)             # 0.79 .. 1.21
    root = mnode("ADD", mnode("MULTIPLY", mnode("MINIMUM", mnode("DIVIDE", sep.outputs["Y"], 0.3), 1.0), 0.26), 0.74)
    # the angel ring: a band at the height of the upper head, broken up by the strands
    band = mnode("SUBTRACT", 1.0, mnode("MINIMUM", mnode("DIVIDE", mnode("ABSOLUTE", mnode("SUBTRACT", so.outputs["Z"], 0.335)), 0.03), 1.0))
    band = mnode("MULTIPLY", mnode("MULTIPLY", band, band), mnode("SUBTRACT", nz.outputs["Fac"], 0.25, clamp=True))
    shade = mnode("MULTIPLY", mnode("MULTIPLY", streak, root), mnode("ADD", mnode("MULTIPLY", band, ring * 2.2), 1.0))
    cmb = N.new("ShaderNodeCombineColor")
    for k in ("Red", "Green", "Blue"):
        L.new(shade, cmb.inputs[k])
    mix = N.new("ShaderNodeMix")
    mix.data_type = "RGBA"
    mix.blend_type = "MULTIPLY"
    mix.inputs["Factor"].default_value = 1.0
    mix.inputs["A"].default_value = (*C.rgb(color), 1)
    L.new(cmb.outputs["Color"], mix.inputs["B"])
    L.new(mix.outputs["Result"], b.inputs["Base Color"])
    bp = N.new("ShaderNodeBump")
    bp.inputs["Strength"].default_value = 0.12
    bp.inputs["Distance"].default_value = 0.0004
    L.new(nz.outputs["Fac"], bp.inputs["Height"])
    L.new(bp.outputs["Normal"], b.inputs["Normal"])
    m["hair_rgb"] = list(C.rgb(color))
    return m


# ───────────────────────────── clumps ─────────────────────────────

def _tag(fam, cl):
    cl.fam = fam
    return cl


class Clump:
    def __init__(self, guides, w, t, flick=0.0, lift=0.0, twist=0.0, tip=0.8, n=34, scalp_n=0, fan=None, hold=0.55):
        self.guides, self.w, self.t, self.flick, self.lift, self.twist, self.tip, self.n = guides, w, t, flick, lift, twist, tip, n
        self.hold = hold                # full width until this far along, then it tapers to a point
        self.scalp_n = scalp_n          # how many guides lie on the scalp (kept there: the head pushes them out a little)
        self.fan = fan                  # a fixed width direction (bangs fan across the forehead), else from the surface


def shape(cl, body, rounds=4):
    """Guides -> an even polyline, pushed out of the head and body, smoothed, with the tip flicked outward."""
    pts = _resample(_catmull(cl.guides, 8), cl.n)
    n = len(pts) - 1
    # the flick: the end swings outward, then the very tip turns back down and in (a tip that kept going out read as
    # a horn from low angles: film shot B19); lift < 0 curls the end down
    if cl.flick or cl.lift:
        for i in range(n + 1):
            s = i / n
            k = _smooth((s - 0.48) / 0.34) * (1.0 - 0.55 * _smooth((s - 0.84) / 0.16))
            kz = _smooth((s - 0.7) / 0.3) ** 2
            if k > 0 or kz > 0:
                o = _out(pts[i])
                o.z = 0.0
                if o.length > 1e-6:
                    o.normalize()
                pts[i] = pts[i] + o * (cl.flick * k) + Vector((0, 0, cl.lift * kz))
    for _ in range(rounds):
        for i in range(1, n + 1):
            th = cl.t * max(0.0, 1 - i / n) ** 0.5 * 0.5
            pts[i] = body.push(pts[i], 0.012 + th, 0.004 + th)
        for i in range(1, n):
            pts[i] = pts[i].lerp((pts[i - 1] + pts[i + 1]) * 0.5, 0.35)
    for i in range(1, n + 1):
        th = cl.t * max(0.0, 1 - i / n) ** 0.5 * 0.5
        pts[i] = body.push(pts[i], 0.012 + th, 0.004 + th)
    return pts


def ribbon(bm, uvl, pts, cl, nk=8):
    """A flat lens-section strand along pts that tapers to a point (u around, v root -> tip)."""
    n = len(pts) - 1
    T = [(pts[min(i + 1, n)] - pts[max(i - 1, 0)]).normalized() for i in range(n + 1)]
    rings = []
    for i in range(n):
        s = i / n
        p = pts[i]
        if cl.fan is not None:
            W = Vector(cl.fan) - T[i] * Vector(cl.fan).dot(T[i])
            W = W.normalized() if W.length > 1e-6 else T[i].orthogonal().normalized()
            Nn = W.cross(T[i]).normalized()
            if Nn.dot(_out(p)) < 0:
                Nn = -Nn
        else:
            No = _out(p)
            W = T[i].cross(No)
            W = W.normalized() if W.length > 1e-6 else T[i].orthogonal().normalized()
            Nn = W.cross(T[i]).normalized()
        a = cl.twist * s
        Wr = W * math.cos(a) + Nn * math.sin(a)
        Nr = Nn * math.cos(a) - W * math.sin(a)
        k = 1.0 if s < cl.hold else ((1.0 - s) / (1.0 - cl.hold)) ** cl.tip
        w = cl.w * k * (0.72 + 0.28 * _smooth(s / 0.14)) * (1.0 + 0.08 * math.sin(math.pi * min(1.0, s * 1.6)))
        t = cl.t * (1.0 - s) ** 0.55 + 0.0012
        ring = []
        for k in range(nk):
            al = 2 * math.pi * k / nk
            ring.append(bm.verts.new(p + Wr * (math.cos(al) * w * 0.5) + Nr * (math.sin(al) * t * 0.5)))
        rings.append(ring)
    tipv = bm.verts.new(pts[n])
    faces = []
    for i in range(n - 1):
        a, b = rings[i], rings[i + 1]
        for k in range(nk):
            k2 = (k + 1) % nk
            f = bm.faces.new((a[k], a[k2], b[k2], b[k]))
            faces.append((f, [(k / nk, i / n), ((k + 1) / nk, i / n), ((k + 1) / nk, (i + 1) / n), (k / nk, (i + 1) / n)]))
    last = rings[-1]
    for k in range(nk):
        k2 = (k + 1) % nk
        f = bm.faces.new((last[k], last[k2], tipv))
        faces.append((f, [(k / nk, (n - 1) / n), ((k + 1) / nk, (n - 1) / n), ((k + 0.5) / nk, 1.0)]))
    f = bm.faces.new(list(reversed(rings[0])))
    faces.append((f, [(0.5, 0.0)] * nk))
    for f, uvs in faces:
        for lp, uv in zip(f.loops, uvs):
            lp[uvl].uv = uv
    return [f for f, _ in faces]


DEBUG_COLORS = False      # dev: colour each family of clumps (tools/anime_dev.py --fam)
FAM_COLORS = {"long": "#3060FF", "wisp": "#30C0FF", "mid": "#30C040", "shag": "#FF3030", "bang": "#FFC020", "frame": "#C040FF"}


def _build(name, clumps, H, hm, body):
    bm = bmesh.new()
    uvl = bm.loops.layers.uv.new("UVMap")
    fams = list(FAM_COLORS)
    fam_layer = bm.faces.layers.int.new("fam")
    for cl in clumps:
        pts = shape(cl, body)
        fs = ribbon(bm, uvl, pts, cl)
        if DEBUG_COLORS:
            for f in fs:
                f[fam_layer] = fams.index(getattr(cl, "fam", "long"))
        # outward normals: the ring order depends on the frame's handedness
        c = sum((v.co for f in fs for v in f.verts), Vector()) / max(1, sum(len(f.verts) for f in fs))
        f0 = fs[len(fs) // 3]
        f0.normal_update()
        if f0.normal.dot(f0.calc_center_median() - _closest_on(pts, f0.calc_center_median())) < 0:
            bmesh.ops.reverse_faces(bm, faces=fs)
        del c
    o = C._finish(name, bm, hm, (0, 0, 0), (0, 0, 0), H, weighted=False, sharp_deg=75.0)
    if DEBUG_COLORS:
        o.data.materials.clear()
        for f in fams:
            o.data.materials.append(C.mat("fam_" + f, FAM_COLORS[f], rough=0.5))
        vals = [0] * len(o.data.polygons)
        o.data.attributes["fam"].data.foreach_get("value", vals)
        o.data.polygons.foreach_set("material_index", vals)
    return o


def _closest_on(pts, p):
    best, bd = pts[0], 1e9
    for q in pts:
        d = (q - p).length
        if d < bd:
            best, bd = q, d
    return best


def cap(name, parent, mat, grow=0.007, front_z=0.322, temple_z=0.135, nape_z=0.06):
    """The scalp under the clumps: the head grown a little, cut along a hairline (forehead, temples, nape)."""
    bm = bmesh.new()
    soft_shape(bm, A + grow, B + grow, CZ + grow, chin=0.22)
    bmesh.ops.translate(bm, vec=(0, 0, DZ + HH / 2), verts=bm.verts)
    kill = []
    for vt in bm.verts:
        x, y, z = vt.co
        th = abs(math.atan2(y, x))
        if th < math.radians(62):
            zl = front_z + 0.012 * (th / math.radians(62)) ** 2
        elif th < math.radians(100):
            k = _smooth((th - math.radians(62)) / math.radians(38))
            zl = front_z + 0.012 + (temple_z - front_z - 0.012) * k
        else:
            k = _smooth((th - math.radians(100)) / math.radians(40))
            zl = temple_z + (nape_z - temple_z) * k
        if z < zl:
            kill.append(vt)
    bmesh.ops.delete(bm, geom=kill, context="VERTS")
    o = C._finish(name, bm, mat, (0, 0, 0), (0, 0, 0), parent, weighted=False)
    so = o.modifiers.new("solid", "SOLIDIFY")
    so.thickness = 0.006
    so.offset = -1.0
    return o


# ───────────────────────────── the wolf cut ─────────────────────────────

CROWN = sdir(math.pi, 0.28)          # the whorl, a little behind the top
PART_Y = 0.016                       # the curtain bangs part a hair to her left


def _scalp_run(d0, d1, pad0, pad1, n=6, bulge=0.0):
    """Guides along the scalp from direction d0 to d1 (a great circle), the pad growing (volume) with a bulge mid-way."""
    out = []
    for i in range(n + 1):
        u = i / n
        out.append(scalp(slerp(d0, d1, u), pad0 + (pad1 - pad0) * u + bulge * math.sin(math.pi * u)))
    return out


def _hang(P, z_end, spread=0.0, n=4, out_k=None):
    """Guides hanging from P straight down to z_end, easing outward by `spread` (the body push-out does the rest)."""
    o = Vector((P.x, P.y, 0.0))
    o = o.normalized() if o.length > 1e-6 else Vector((-1.0, 0.0, 0.0))
    if out_k is not None:
        o = Vector(out_k).normalized()
    g = []
    for i in range(1, n + 1):
        u = i / n
        z = P.z + (z_end - P.z) * u
        g.append(Vector((P.x, P.y, z)) + o * (spread * _smooth(u) + 0.012 * math.sin(math.pi * u)))
    return g


def wolf(av, H, hm, body, length=1.0, seed=7, scale_w=1.0):
    """Long layered wolf cut. length scales every hanging length (1 = adult: the back to mid-back, 0.6 = a kid's)."""
    rng = random.Random(seed)
    R = lambda a, b: rng.uniform(a, b)  # noqa: E731
    cl = []
    L = length
    FL = 0.55 + 0.45 * min(1.0, L)          # flicks shrink with the length (the kid's are smaller)

    # 1. the long back layer (under everything): a soft V past the shoulders
    nb = 15
    for i in range(nb):
        sg = (i / (nb - 1)) * 2 - 1                                  # -1 (her right) .. 1 (her left)
        th = math.pi - sg * math.radians(64)
        d0 = slerp(CROWN, sdir(th, 1.0), 0.18)
        g = _scalp_run(d0, sdir(th, math.radians(118)), 0.004, 0.009, n=6)
        z_end = -0.34 * L + 0.11 * abs(sg) ** 1.3 * L - R(0.0, 0.07) * L
        g += _hang(g[-1], z_end, spread=0.03 + 0.02 * abs(sg), n=4)
        cl.append(_tag("long", Clump(g, (0.105 + R(-0.01, 0.01)) * scale_w, 0.015, flick=0.018 + R(0, 0.012), lift=0.0,
                        twist=R(-0.3, 0.3), tip=0.9, n=40, hold=0.66)))

    for i in range(7):                                                 # wispy longer ends between the big clumps
        sg = (i / 6) * 2 - 1
        th = math.pi - sg * math.radians(48) + R(-0.04, 0.04)
        d0 = slerp(CROWN, sdir(th, 1.0), 0.2)
        g = _scalp_run(d0, sdir(th, math.radians(120)), 0.003, 0.007, n=6)
        g += _hang(g[-1], (-0.38 + 0.1 * abs(sg) - R(0.0, 0.05)) * L, spread=0.035, n=4)
        cl.append(_tag("wisp", Clump(g, 0.05 * scale_w, 0.01, flick=0.02, twist=R(-0.3, 0.3), tip=1.1, n=40, hold=0.5)))

    # 2. the middle layer: shoulder length at the sides (flicked out), past the nape at the back
    nm = 20
    for i in range(nm):
        side = 1 if i % 2 == 0 else -1
        k = (i // 2) / (nm // 2 - 1)                                  # 0 = by the face .. 1 = the back
        th = side * (math.radians(74) + k * math.radians(104))
        d0 = slerp(CROWN, sdir(th, 0.9), 0.12 + 0.08 * (1 - k))
        back = abs(th) > math.radians(128)
        phi_r = math.radians(104 if not back else 116)
        g = _scalp_run(d0, sdir(th, phi_r), 0.011, 0.018, n=6, bulge=0.008)
        if back:
            z_end = (-0.10 - R(0.0, 0.05)) * L
            g += _hang(g[-1], z_end, spread=0.04, n=3)
        else:
            z_end = 0.03 + R(0.0, 0.06) + (1 - L) * 0.02
            g += _hang(g[-1], z_end, spread=0.025, n=2)
        cl.append(_tag("mid", Clump(g, (0.092 + R(-0.01, 0.01)) * scale_w, 0.015, flick=(0.016 + R(0, 0.018)) * FL, lift=-0.012,
                        twist=R(-0.4, 0.4), tip=0.85, n=34, hold=0.58)))

    # 3. the outer shag over the crown: short choppy layers that end round the ears, flicked out = the wolf-cut volume
    ns = 24
    for i in range(ns):
        side = 1 if i % 2 == 0 else -1
        k = (i // 2) / (ns // 2 - 1)
        th = side * (math.radians(66) + k * math.radians(114)) + R(-0.05, 0.05)
        d0 = slerp(CROWN, sdir(th, 0.7), 0.05 + R(0, 0.06))
        phi_e = math.radians(R(80, 104) if abs(th) < math.radians(120) else R(88, 112))
        g = _scalp_run(d0, sdir(th, phi_e), 0.02, 0.016, n=6, bulge=0.016)
        cl.append(_tag("shag", Clump(g, (0.082 + R(-0.01, 0.01)) * scale_w, 0.014, flick=(0.010 + R(0, 0.014)) * FL, lift=-0.014,
                        twist=R(-0.4, 0.4), tip=0.8, n=26, hold=0.5)))

    # 4. curtain bangs: parted a hair left of the middle, each side sweeping out and down like a curtain: short by the
    #    part (above the brows), longer outward, framing the eyes (tips outside the eye decals), to the cheekbones
    for side in (1, -1):
        for j, (dy0, yt, zt, w) in enumerate(((0.006, 0.070, 0.292, 0.054), (0.024, 0.112, 0.255, 0.064),
                                              (0.048, 0.146, 0.200, 0.068), (0.076, 0.168, 0.140, 0.064))):
            y0 = PART_Y + side * dy0
            yt = side * yt + (PART_Y * 0.5 if side > 0 else 0.0)
            zh = 0.338 - 0.006 * j
            r0 = scalp(Vector((0.06, PART_Y + side * 0.01, 0.21)), 0.013)
            h = Vector((face_x(y0, zh) + 0.02, y0, zh))
            my = y0 + (yt - y0) * 0.78
            mz = zh - (zh - zt) * 0.28
            m = Vector((face_x(my, mz) + 0.022, my, mz))
            tip = Vector((face_x(yt, zt) + 0.014, yt, zt))
            cl.append(_tag("bang", Clump([r0, h, m, tip], w * scale_w, 0.012, twist=R(-0.15, 0.15), tip=0.9, n=28, hold=0.45)))
    # 5. face-framing locks: from the part over the temples, down past the cheeks; one to the chin, one to the collarbone.
    #    Below the chin they run down in FRONT of the chest, inside her shoulder line (in head space: the kid's body is
    #    smaller next to her head): a lock that landed on top of the kid's shoulder got pushed out sideways and read as a
    #    horn from below (film shot B19)
    ks = av.body_s / av.head_s
    arm_in = (getattr(av, "_shy", BK.SH_Y) - BK.ARM_T * (ARM_K if getattr(av, "_feminine", False) else 1.0) / 2) * ks
    y_in = min(0.226, arm_in - 0.05)
    x_fr = (BK.TD / 2 * (FIG_X if getattr(av, "_feminine", False) else 1.0) + 0.03) * ks + 0.045
    for side in (1, -1):
        for j, (zend, w) in enumerate(((0.068, 0.06), (-0.13 * L, 0.066))):      # the chin lock ends ABOVE the scarf
            yh = side * (0.142 + 0.012 * j)
            r0 = scalp(Vector((0.05, PART_Y + side * 0.05, 0.2)), 0.014)
            t1 = Vector((face_x(yh * 0.92, 0.30) + 0.02, yh * 0.95, 0.30))
            t2 = Vector((0.118 - 0.012 * j, side * (0.192 + 0.008 * j), 0.19))
            t3 = Vector((0.112 - 0.01 * j, side * min(0.205 + 0.01 * j, y_in + 0.012), 0.10))
            if j == 0:
                g = [r0, t1, t2, t3, Vector((0.125, side * min(0.208, y_in + 0.01), zend))]
            else:
                g = [r0, t1, t2, t3, Vector((x_fr - 0.05, side * min(0.222, y_in), 0.0)), Vector((x_fr, side * y_in, zend))]
            cl.append(_tag("frame", Clump(g, w * 1.2 * scale_w, 0.013, flick=0.012 * j, twist=R(-0.2, 0.2), tip=0.8, n=36,
                                          hold=0.6 if j == 0 else 0.42)))
    return cl


def _bun(av, H, hm, body, seed=11):
    """Old Rosie: everything swept back from a soft hairline into a coiled bun, two loose wisps at the temples."""
    rng = random.Random(seed)
    cl = []
    bun_c = HC + Vector((-0.215, 0.0, 0.07))
    bun_d = (bun_c - HC).normalized()
    for i in range(26):
        th = math.radians(-172 + i * (344 / 25))
        if abs(th) < math.radians(64):
            phi0 = math.radians(52 + 14 * (abs(th) / math.radians(64)) ** 2)
        else:
            phi0 = math.radians(66 + 38 * _smooth((abs(th) - math.radians(64)) / math.radians(80)))
        d0 = sdir(th, phi0)
        g = _scalp_run(d0, bun_d, 0.006, 0.02, n=7, bulge=0.006)
        cl.append(Clump(g, 0.07 + rng.uniform(-0.01, 0.01), 0.012, twist=rng.uniform(-0.3, 0.3), tip=0.6, n=30))
    # the coil: three turns spiralling in round the bun's axis
    ax = bun_d
    u = ax.orthogonal().normalized()
    v = ax.cross(u).normalized()
    for j in range(3):
        g = []
        for k in range(15):
            a = j * 2.1 + k * 0.42
            r = 0.078 - 0.0035 * k - 0.008 * j
            g.append(bun_c + (u * math.cos(a) + v * math.sin(a)) * r + ax * (0.012 * j - 0.01 + 0.002 * k))
        cl.append(Clump(g, 0.06, 0.03, tip=0.7, n=40))
    for side in (1, -1):
        r0 = scalp(sdir(side * math.radians(40), math.radians(58)), 0.01)
        g = [r0, Vector((face_x(side * 0.15, 0.26) + 0.02, side * 0.16, 0.26)), Vector((0.13, side * 0.19, 0.17)),
             Vector((0.135, side * 0.18, 0.11))]
        cl.append(Clump(g, 0.035, 0.009, flick=-0.01, tip=0.9, n=22))
    o = None
    bm = bmesh.new()
    soft_shape(bm, 0.07, 0.08, 0.07, p=2.2, chin=0.0, u=32, v=20)
    o = C._finish(av.name + "_abuncore", bm, hm, tuple(bun_c), (0, math.radians(-20), 0), H, weighted=False)
    return cl, o


def upgrade(av, hair="wolf", color="#2A2228", length=1.0, clip=None, slim=True):
    """Turn a blocky Avatar into the anime girl: the soft head, a feminine body, then a hairstyle. Build it with hair='none'.
    hair: 'wolf' (adult; 'long' = the same), 'kid' (a shorter wolf + a red clip), 'bun' (old Rosie)."""
    head(av)
    if slim:
        feminine(av)
    n, H = av.name, av.head
    av.pose({})
    body = Body(av)
    hm = hair_mat(n + "_ahairm", color)
    capm = hair_mat(n + "_acapm", "#%02X%02X%02X" % tuple(int(255 * min(1.0, c * 0.8) ** (1 / 2.2)) for c in C.rgb(color)), ring=0.0)
    parts = []
    if hair == "bun":
        parts.append(cap(n + "_acap", H, capm, front_z=0.306, temple_z=0.125))
        cl, core = _bun(av, H, hm, body)
        parts.append(core)
    else:
        parts.append(cap(n + "_acap", H, capm))
        kid = hair == "kid"
        cl = wolf(av, H, hm, body, length=(length if not kid else min(length, 0.62)), seed=7)
    parts.append(_build(n + "_ahair", cl, H, hm, body))
    if hair == "kid" or clip:
        cm = BK.plastic(n + "_clip", clip or BK.RED, rough=0.35)
        p = scalp(sdir(math.radians(54), math.radians(52)), 0.05)
        g = C.empty(n + "_clipg", tuple(p), H)
        g.rotation_euler = (math.radians(-35), math.radians(-30), math.radians(30))
        for sg in (1, -1):
            parts.append(C.sphere("%s_clipb%d" % (n, sg), 0.028, loc=(0, sg * 0.026, 0), material=cm, parent=g, scale=(0.5, 1.2, 0.85), u=20, v=12))
        parts.append(C.sphere(n + "_clipk", 0.014, loc=(0.004, 0, 0), material=cm, parent=g, u=16, v=10))
    av.hair_parts = parts
    return parts


# ───────────────────────────── the feminine figure ─────────────────────────────

FIG_Y = [(0.00, 0.80), (0.10, 0.75), (0.22, 0.66), (0.33, 0.62), (0.44, 0.69), (0.53, 0.75), (0.62, 0.78), (0.70, 0.78)]
FIG_X = 0.90          # depth
ARM_K = 0.74          # arm thickness 0.27 -> 0.20
LEG_K = 0.80          # leg thickness 0.30 -> 0.24
HIP_Y2 = 0.124        # legs closer together


def _tab(z, tab):
    if z <= tab[0][0]:
        return tab[0][1]
    for (z0, v0), (z1, v1) in zip(tab, tab[1:]):
        if z <= z1:
            return v0 + (v1 - v0) * _smooth((z - z0) / (z1 - z0))
    return tab[-1][1]


def _deform(o, fn):
    """Move every vertex of o through fn(point in o's parent space) (the mesh is made single-user first)."""
    if o.data.users > 1:
        o.data = o.data.copy()
    M = o.matrix_local.copy()
    Mi = M.inverted()
    for v in o.data.vertices:
        v.co = Mi @ fn(M @ v.co)
    o.data.update()


def _slice(o, levels):
    """Add horizontal edge loops to a mesh at these parent-space heights (so a box can curve in at the waist)."""
    bm = bmesh.new()
    bm.from_mesh(o.data)
    Mi = o.matrix_local.inverted()
    for z in levels:
        co = Mi @ Vector((0, 0, z))
        no = (Mi.to_3x3() @ Vector((0, 0, 1))).normalized()
        bmesh.ops.bisect_plane(bm, geom=bm.verts[:] + bm.edges[:] + bm.faces[:], plane_co=co, plane_no=no)
    bm.to_mesh(o.data)
    bm.free()


def feminine(av):
    """A slimmer, feminine figure: the torso (and the coat, scarf and everything else on it) narrows into an hourglass,
    the arms and legs get thinner, the arms sit closer in. Idempotent."""
    if getattr(av, "_feminine", False):
        return
    av._feminine = True
    T = av.torso
    on_torso = [o for o in bpy.data.objects if o.parent == T and o.type == "MESH"]
    _slice(av.torso_mesh, [0.08 * k for k in range(1, 8)])
    for o in on_torso:
        _deform(o, lambda p: Vector((p.x * FIG_X, p.y * _tab(p.z, FIG_Y), p.z)))
    top_w = BK.TW / 2 * _tab(BK.TH, FIG_Y)
    shy = top_w + BK.ARM_T * ARM_K / 2 + 0.006
    av._shy = shy
    for side, sg in (("L", 1), ("R", -1)):
        sh, el = av.sh[side], av.el[side]
        sh.location.y = sg * shy
        for par in (sh, el):
            for o in [o for o in bpy.data.objects if o.parent == par and o.type == "MESH"]:
                if o.name.startswith(av.name + "_elj"):
                    _deform(o, lambda p: p * ARM_K)
                else:
                    _deform(o, lambda p: Vector((p.x * ARM_K, p.y * ARM_K, p.z)))
        th, kn = av.th[side], av.kn[side]
        th.location.y = sg * HIP_Y2
        for par in (th, kn):
            for o in [o for o in bpy.data.objects if o.parent == par and o.type == "MESH"]:
                if o.name.startswith(av.name + "_knj"):
                    _deform(o, lambda p: p * LEG_K)
                elif "_shoe" in o.name or "_sole" in o.name:
                    _deform(o, lambda p: Vector((p.x * 0.9, p.y * LEG_K, p.z)))
                else:
                    _deform(o, lambda p: Vector((p.x * LEG_K, p.y * LEG_K, p.z)))
    _wrap(av, shy)


def _wrap(av, shy):
    """pose()/arm() with her shoulders: the IK reads blocky.SH_Y, so swap it in for the call; hand targets beyond her
    shoulder line (rest hands written for the wide body) are pulled in."""
    pose0, arm0 = av.pose, av.arm

    def pull(tgt, sg):
        if tgt is None:
            return None
        t = list(tgt)
        if sg * t[1] > shy:
            t[1] = sg * (shy + (sg * t[1] - shy) * 0.35)
        return tuple(t)

    def with_shoulders(fn, *a):
        old = BK.SH_Y
        BK.SH_Y = shy
        try:
            return fn(*a)
        finally:
            BK.SH_Y = old

    def pose(p, face=None):                     # pose() calls self.arm(): the wrapped arm below pulls the targets in
        return with_shoulders(pose0, p, face)

    def arm(side, target, pole=None):
        return with_shoulders(arm0, side, pull(target, 1 if side == "L" else -1), pole)

    av.pose, av.arm = pose, arm
