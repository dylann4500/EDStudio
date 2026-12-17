"""The blocky world kit: polished plastic parts, soft studs, low-poly trees, block houses, bookcases, snow.

Everything is our own design: rounded toy blocks with a soft clear coat, studs only where a toy would have them (base
plates, roofs, a few tops), warm practical lights. Shared by every set.

    import world as WD
    m = WD.P("wall", "#E9DCC4")                       # plastic (cached)
    WD.studs("yard", -5, 5, 2, 8, 0.0, m)             # a studded base plate area (one mesh)
    WD.tree("t1", (3, 4, 0), 3.2, snow=True)          # a low-poly tree (stacked bevelled blocks)
    WD.house("h1", (8, 2, 0), 4, 3, 3.2, "#C9705A", lit=True, snow=True)
    WD.bookcase("bc", (0, 2, 0), 2.4, 2.2, 0.32, yaw=0, seed=3)
    snow = WD.Snowfall("sn", center, size, n=400)     # blocky flakes; snow.at(T) every frame (2 sheets wrap)
"""
import math

import bmesh
import bpy
from mathutils import Matrix, Vector

import core as C
from anim import rnd


def P(name, color, rough=0.40, coat=0.10, bump=0.0, emit=0.0, emit_color=None, sheen=0.0):
    """Toy plastic, cached by name."""
    return C.mat(name, color, rough=rough, coat=coat, coat_rough=0.22, bump=bump, bump_scale=380.0, bump_dist=0.0003,
                 emit=emit, emit_color=emit_color, sheen=sheen)


def wood(name, color, rough=0.48):
    """Plastic printed with a faint wood grain (stretched noise bump)."""
    if name in C._MATS:
        return C._MATS[name]
    m = C.mat(name, color, rough=rough, coat=0.12, coat_rough=0.25)
    nt = m.node_tree
    b = nt.nodes["Principled BSDF"]
    tc = nt.nodes.new("ShaderNodeTexCoord")
    mp = nt.nodes.new("ShaderNodeMapping")
    mp.inputs["Scale"].default_value = (2.0, 2.0, 40.0)
    n = nt.nodes.new("ShaderNodeTexWave")
    n.wave_type = "BANDS"
    n.inputs["Scale"].default_value = 3.0
    n.inputs["Distortion"].default_value = 6.0
    n.inputs["Detail"].default_value = 2.0
    nt.links.new(tc.outputs["Object"], mp.inputs["Vector"])
    nt.links.new(mp.outputs["Vector"], n.inputs["Vector"])
    ramp = nt.nodes.new("ShaderNodeMix")
    ramp.data_type = "RGBA"
    ramp.blend_type = "MULTIPLY"
    ramp.inputs["A"].default_value = (*C.rgb(color), 1)
    ramp.inputs["B"].default_value = (0.82, 0.78, 0.74, 1)
    mr = nt.nodes.new("ShaderNodeMath")
    mr.operation = "MULTIPLY"
    mr.inputs[1].default_value = 0.35
    nt.links.new(n.outputs["Fac"], mr.inputs[0])
    nt.links.new(mr.outputs[0], ramp.inputs["Factor"])
    nt.links.new(ramp.outputs["Result"], b.inputs["Base Color"])
    bp = nt.nodes.new("ShaderNodeBump")
    bp.inputs["Strength"].default_value = 0.05
    bp.inputs["Distance"].default_value = 0.0004
    nt.links.new(n.outputs["Fac"], bp.inputs["Height"])
    nt.links.new(bp.outputs["Normal"], b.inputs["Normal"])
    return m


def snow_mat(name="snow"):
    return C.mat(name, "#F4F7FB", rough=0.55, coat=0.0, bump=0.08, bump_scale=60.0, bump_dist=0.004, sss=0.08)


def glow(name, color, strength=3.0):
    """A lit window / lamp shade: emission only (no light cast; add a real light where it matters)."""
    return C.mat(name, color, rough=0.6, emit=strength, emit_color=color)


def rb(name, size, loc, m, parent=None, bevel=0.02, rot=(0, 0, 0), seg=3):
    return C.box(name, size, loc=loc, material=m, bevel=bevel, parent=parent, rot=rot, seg=seg)


# ───────────────────────────── studs ─────────────────────────────

def studs(name, x0, x1, y0, y1, z, m, pitch=0.40, r=0.12, h=0.06, parent=None, skip=None):
    """A field of soft studs (one mesh) on the plane z, from x0..x1, y0..y1. skip(x, y) -> True leaves a stud out."""
    proto = bmesh.new()
    bmesh.ops.create_cone(proto, cap_ends=True, cap_tris=False, segments=18, radius1=r, radius2=r, depth=h)
    top = [e for f in proto.faces if len(f.verts) > 4 and f.normal.z > 0.5 for e in f.edges]
    bmesh.ops.bevel(proto, geom=top, offset=r * 0.35, segments=3, profile=0.5, affect="EDGES", clamp_overlap=True)
    proto.verts.index_update()
    pv = [v.co.copy() for v in proto.verts]
    pf = [[v.index for v in f.verts] for f in proto.faces]
    proto.free()
    bm = bmesh.new()
    nx, ny = int((x1 - x0) / pitch), int((y1 - y0) / pitch)
    for i in range(nx):
        for j in range(ny):
            x, y = x0 + (i + 0.5) * pitch, y0 + (j + 0.5) * pitch
            if skip and skip(x, y):
                continue
            off = Vector((x, y, z + h / 2))
            vs = [bm.verts.new(c + off) for c in pv]
            for f in pf:
                bm.faces.new([vs[k] for k in f])
    return C._finish(name, bm, m, (0, 0, 0), (0, 0, 0), parent, weighted=False)


def stud_row(name, pts, z, m, r=0.12, h=0.06, parent=None):
    """Studs at arbitrary (x, y) points."""
    objs = []
    for k, (x, y) in enumerate(pts):
        objs.append(C.cyl("%s%d" % (name, k), r, h, loc=(x, y, z + h / 2), material=m, bevel=r * 0.35, parent=parent, verts=18))
    return C.join(objs, name) if len(objs) > 1 else objs[0]


# ───────────────────────────── nature ─────────────────────────────

def tree(name, loc, h, kind="pine", snow=False, leaf="#3E7A4E", trunk="#7A5236", parent=None, seed=0):
    """A low-poly toy tree: a block trunk and stacked bevelled tiers (pine) or a cluster of rounded cubes (round)."""
    g = C.empty(name, loc=loc, parent=parent)
    g.rotation_euler = (0, 0, rnd(seed, 71) * 6.28)
    tm, lm = P("trunk_" + trunk, trunk, rough=0.6), P("leaf_" + leaf, leaf, rough=0.5)
    sm = snow_mat()
    rb(name + "_trunk", (0.16 * h / 3, 0.16 * h / 3, h * 0.35), (0, 0, h * 0.175), tm, g, bevel=0.02)
    if kind == "pine":
        tiers = 4
        for k in range(tiers):
            w = h * (0.52 - 0.11 * k)
            z = h * (0.28 + 0.17 * k)
            th = h * 0.20
            rb("%s_t%d" % (name, k), (w, w, th), (0, 0, z + th / 2), lm, g, bevel=min(0.06, th * 0.3), rot=(0, 0, math.radians(45 * (k % 2))))
            if snow:
                rb("%s_s%d" % (name, k), (w * 0.86, w * 0.86, th * 0.22), (0, 0, z + th + th * 0.06), sm, g, bevel=min(0.04, th * 0.1),
                   rot=(0, 0, math.radians(45 * (k % 2))))
        rb(name + "_tip", (h * 0.10, h * 0.10, h * 0.12), (0, 0, h * 0.97), sm if snow else lm, g, bevel=0.03)
    else:
        for k in range(5):
            a = 2 * math.pi * k / 5 + seed
            s = h * (0.34 + 0.08 * rnd(k, seed))
            rb("%s_b%d" % (name, k), (s, s, s * 0.9), (0.18 * h * math.cos(a), 0.18 * h * math.sin(a), h * (0.62 + 0.1 * rnd(k + 9, seed))), lm, g,
               bevel=s * 0.25, rot=(0, 0, a))
        s = h * 0.42
        rb(name + "_top", (s, s, s * 0.9), (0, 0, h * 0.86), lm, g, bevel=s * 0.25)
        if snow:
            rb(name + "_snow", (s * 0.9, s * 0.9, s * 0.18), (0, 0, h * 0.86 + s * 0.5), sm, g, bevel=s * 0.08)
    return g


def rock(name, loc, s, color="#9A9AA2", parent=None, seed=0):
    return rb(name, (s * (1 + 0.3 * rnd(seed, 3)), s, s * 0.6), loc, P("rock_" + color, color, rough=0.6), parent, bevel=s * 0.25,
              rot=(0, 0, rnd(seed, 5) * 3))


# ───────────────────────────── buildings ─────────────────────────────

def house(name, loc, w, d, h, color, roof="#6E4B3E", lit=True, snow=False, yaw=0.0, parent=None, door="#8C3B32", seed=0, studs_on_roof=True):
    """A toy house facing +X: a block body, a gable roof of two slabs, windows (lit warm or dark), a door, a chimney."""
    g = C.empty(name, loc=loc, parent=parent)
    g.rotation_euler = (0, 0, yaw)
    body, rf = P("house_" + color, color, rough=0.5), P("roof_" + roof, roof, rough=0.45)
    trim = P("htrim", "#F3EBDD", rough=0.4)
    win = glow("hwin_lit", "#FFC873", 4.0) if lit else P("hwin_dark", "#2A3346", rough=0.15, coat=0.6)
    rb(name + "_body", (d, w, h), (0, 0, h / 2), body, g, bevel=0.05)
    rb(name + "_base", (d + 0.08, w + 0.08, 0.18), (0, 0, 0.09), P("hbase", "#8E8A86", rough=0.6), g, bevel=0.03)
    pitch = math.radians(34)
    half = d / 2 + 0.25
    slab = half / math.cos(pitch)
    for sg in (1, -1):
        r = rb("%s_roof%d" % (name, sg), (slab, w + 0.4, 0.14), (sg * half / 2, 0, h + math.tan(pitch) * half / 2), rf, g, bevel=0.04,
               rot=(0, sg * pitch, 0))
        if snow:
            rb("%s_rsnow%d" % (name, sg), (slab * 0.92, w + 0.3, 0.08), (sg * half / 2, 0, h + math.tan(pitch) * half / 2 + 0.1), snow_mat(), g,
               bevel=0.035, rot=(0, sg * pitch, 0))
    # gable ends
    tri = [(-d / 2, 0), (d / 2, 0), (0, math.tan(pitch) * d / 2)]
    for sg in (1, -1):
        C.prism("%s_gable%d" % (name, sg), tri, 0.1, loc=(0, sg * (w / 2 - 0.05), h), material=body, parent=g)
    # windows on the +X face: two rows if tall
    rows = 2 if h > 3.0 else 1
    cols = max(2, int(w / 1.3))
    for r_ in range(rows):
        for c in range(cols):
            y = -w / 2 + (c + 0.5) * w / cols
            z = h * (0.32 + 0.4 * r_) if rows == 2 else h * 0.5
            if rows == 1 or r_ == 1 or abs(y) > 0.6:
                rb("%s_w%d%d" % (name, r_, c), (0.06, 0.62, 0.72), (d / 2 + 0.01, y, z), win, g, bevel=0.02)
                rb("%s_wf%d%d" % (name, r_, c), (0.05, 0.74, 0.08), (d / 2 + 0.03, y, z - 0.4), trim, g, bevel=0.015)
    if rows == 2:
        rb(name + "_door", (0.06, 0.8, 1.5), (d / 2 + 0.01, 0, 0.93), P("door_" + door, door, rough=0.4), g, bevel=0.03)
        C.sphere(name + "_knob", 0.04, loc=(d / 2 + 0.06, 0.26, 0.9), material=C.metal("brass", "#C9A45C", 0.3), parent=g, u=12, v=8)
    rb(name + "_chim", (0.4, 0.4, 1.1), (-d * 0.2, w * 0.28, h + math.tan(pitch) * half * 0.6), P("chim", "#8E5A4A", rough=0.6), g, bevel=0.04)
    return g


# ───────────────────────────── furniture ─────────────────────────────

BOOK_COLS = ["#C8382F", "#4F7F9E", "#E8C66A", "#5E8C5A", "#B9A6D6", "#E8735E", "#3E4E6E", "#D9AE55", "#F3E6D3", "#7B5EA7", "#3FA7A0"]


def bookcase(name, loc, w, h, depth, yaw=0.0, seed=0, shelves=5, color="#8E5E3E", parent=None, gap=None):
    """A bookcase facing +X (yaw turns it) packed with rounded book blocks (one mesh, many colours)."""
    g = C.empty(name, loc=loc, parent=parent)
    g.rotation_euler = (0, 0, yaw)
    wm = wood(name + "_wood", color)
    rb(name + "_back", (0.03, w, h), (-depth / 2 + 0.015, 0, h / 2), wm, g, bevel=0.008)
    for sy in (-1, 1):
        rb("%s_side%d" % (name, sy), (depth, 0.05, h), (0, sy * (w / 2 - 0.025), h / 2), wm, g, bevel=0.012)
    rb(name + "_crown", (depth + 0.06, w + 0.06, 0.06), (0.01, 0, h + 0.03), wm, g, bevel=0.015)
    mats = [P("book_%s" % c, c, rough=0.5, coat=0.15) for c in BOOK_COLS]
    bm = bmesh.new()
    fmats = []
    for s in range(shelves + 1):
        z = 0.06 + s * (h - 0.1) / shelves
        rb("%s_sh%d" % (name, s), (depth, w - 0.06, 0.03), (0, 0, z), wm, g, bevel=0.008)
        if s == shelves:
            break
        y = -w / 2 + 0.06
        j = 0
        while y < w / 2 - 0.09:
            bw = 0.035 + 0.035 * rnd(j, seed + s * 13)
            bh = ((h - 0.1) / shelves - 0.07) * (0.6 + 0.32 * rnd(j + 50, seed + s))
            bd = depth * (0.62 + 0.25 * rnd(j + 90, seed + s))
            lean = 0.0 if rnd(j + 7, seed + s) > 0.09 else 0.22
            if gap and gap[0] == s and gap[1] <= y <= gap[2]:
                y += bw + 0.003
                j += 1
                continue
            res = bmesh.ops.create_cube(bm, size=1.0)
            vs = res["verts"]
            R = Matrix.Rotation(lean, 3, "X")
            for v in vs:
                v.co = R @ Vector((v.co.x * bd, v.co.y * bw, v.co.z * bh)) + Vector((-depth / 2 + 0.03 + bd / 2, y + bw / 2, z + 0.015 + bh / 2))
            fmats.append((set(vs), int(rnd(j + 130, seed + s) * len(BOOK_COLS)) % len(BOOK_COLS)))
            y += bw + 0.003
            j += 1
    bmesh.ops.bevel(bm, geom=bm.edges[:], offset=0.006, segments=2, profile=0.5, affect="EDGES", clamp_overlap=True)
    bm.verts.ensure_lookup_table()
    # material per book: find which book each face's first vertex came from (bevel keeps positions close)
    centers = []
    for vs, mi in fmats:
        c = sum((v.co for v in vs if v.is_valid), Vector()) / max(1, len([v for v in vs if v.is_valid]))
        centers.append((c, mi))
    from mathutils import kdtree
    kd = kdtree.KDTree(len(centers))
    for k, (c, mi) in enumerate(centers):
        kd.insert(c, k)
    kd.balance()
    for f in bm.faces:
        _, k, _ = kd.find(f.calc_center_median())
        f.material_index = centers[k][1]
    me = bpy.data.meshes.new(name + "_books")
    bm.normal_update()
    bm.to_mesh(me)
    bm.free()
    me.polygons.foreach_set("use_smooth", [True] * len(me.polygons))
    for m in mats:
        me.materials.append(m)
    o = bpy.data.objects.new(name + "_books", me)
    C._link(o, g)
    return g


def chair(name, loc, seat, yaw=0.0, color="#B07A4E", parent=None, back=True, w=0.34):
    """A blocky wooden chair; the sitter faces +X at yaw 0 (back at -X)."""
    g = C.empty(name, loc=loc, parent=parent)
    g.rotation_euler = (0, 0, yaw)
    m = wood(name + "_m", color)
    rb(name + "_seat", (w, w, 0.045), (0, 0, seat - 0.022), m, g, bevel=0.012)
    for sx in (1, -1):
        for sy in (1, -1):
            rb("%s_leg%d%d" % (name, sx, sy), (0.04, 0.04, seat - 0.045), (sx * (w / 2 - 0.03), sy * (w / 2 - 0.03), (seat - 0.045) / 2), m, g, bevel=0.01)
    if back:
        for sy in (1, -1):
            rb("%s_post%d" % (name, sy), (0.04, 0.04, 0.42), (-(w / 2 - 0.02), sy * (w / 2 - 0.03), seat + 0.21), m, g, bevel=0.01)
        rb(name + "_rail", (0.04, w, 0.10), (-(w / 2 - 0.02), 0, seat + 0.36), m, g, bevel=0.012)
    return g


def table(name, loc, w, d, h, yaw=0.0, color="#A87650", parent=None, apron=True):
    """A table, top w (along Y) x d (along X)."""
    g = C.empty(name, loc=loc, parent=parent)
    g.rotation_euler = (0, 0, yaw)
    m = wood(name + "_m", color)
    rb(name + "_top", (d, w, 0.05), (0, 0, h - 0.025), m, g, bevel=0.015)
    if apron:
        rb(name + "_apron", (d - 0.1, w - 0.1, 0.07), (0, 0, h - 0.085), m, g, bevel=0.01)
    for sx in (1, -1):
        for sy in (1, -1):
            rb("%s_leg%d%d" % (name, sx, sy), (0.07, 0.07, h - 0.05), (sx * (d / 2 - 0.07), sy * (w / 2 - 0.07), (h - 0.05) / 2), m, g, bevel=0.015)
    return g


def pendant(name, loc, drop, color="#2F7A55", power=25.0, kelvin=2700, parent=None):
    """A hanging lamp: a cord, a blocky shade, a warm bulb (a real light under the shade)."""
    g = C.empty(name, loc=loc, parent=parent)
    C.cyl(name + "_cord", 0.008, drop, loc=(0, 0, -drop / 2), material=P("cord", "#2A2626"), parent=g, verts=8)
    sh = C.lathe(name + "_shade", [(0.02, 0.0), (0.05, -0.02), (0.20, -0.16), (0.22, -0.19), (0.0, -0.19)], loc=(0, 0, -drop), material=P(name + "_sm", color, rough=0.3, coat=0.4),
                 parent=g, seg=32)
    C.sphere(name + "_bulb", 0.05, loc=(0, 0, -drop - 0.15), material=glow("bulb", "#FFE2B0", 12.0), parent=g, u=16, v=8)
    lt = C.point(name + "_l", power, (0, 0, -drop - 0.17), color=C.kelvin(kelvin), radius=0.06, parent=g)
    return g, lt


# ───────────────────────────── snow ─────────────────────────────

class Snowfall:
    """Blocky flakes falling in a box (two stacked copies of one sheet, so the fall wraps without a pop).
    center = (x, y, z bottom), size = (sx, sy, sz). Call at(T) every frame (moves 2 objects)."""

    def __init__(self, name, center, size, n=300, flake=0.025, speed=0.55, seed=1, parent=None, emit=0.0):
        self.c, self.s, self.speed = Vector(center), Vector(size), speed
        m = C.mat(name + "_m", "#FFFFFF", rough=0.5, emit=emit, emit_color="#FFFFFF") if emit else snow_mat(name + "_m")
        self.sheets = []
        for k in range(2):
            bm = bmesh.new()
            for i in range(n):
                f = flake * (0.6 + 0.8 * rnd(i, seed + 3))
                res = bmesh.ops.create_cube(bm, size=f)
                R = Matrix.Rotation(rnd(i, seed + 4) * 3, 3, Vector((rnd(i, seed + 5), rnd(i, seed + 6), 1)).normalized())
                p = Vector(((rnd(i, seed) - 0.5) * self.s.x, (rnd(i, seed + 1) - 0.5) * self.s.y, rnd(i, seed + 2) * self.s.z))
                for v in res["verts"]:
                    v.co = R @ v.co + p
            o = C._finish("%s_%d" % (name, k), bm, m, tuple(self.c), (0, 0, 0), parent, smooth=False, weighted=False)
            o.visible_shadow = False
            self.sheets.append(o)

    def objects(self):
        return self.sheets

    def at(self, T):
        off = (T * self.speed) % self.s.z
        for k, o in enumerate(self.sheets):
            o.location = (self.c.x + 0.08 * math.sin(T * 0.7 + k), self.c.y + 0.06 * math.sin(T * 0.5 + 2 * k), self.c.z - off + k * self.s.z)


# ───────────────────────────── sky ─────────────────────────────

def sky_world(sc, hor="#F2B48A", zen="#3A4E86", vis=1.0, amb=0.6):
    """A gradient sky in the world shader: horizon -> zenith colour by height, seen at `vis` strength by the camera and
    lighting the scene at `amb`. Returns the node tree; key 'nodes["hor"].outputs[0].default_value' (and zen, vis, amb)."""
    w = bpy.data.worlds.new("sky")
    w.use_nodes = True
    sc.world = w
    nt = w.node_tree
    for n in list(nt.nodes):
        nt.nodes.remove(n)
    out = nt.nodes.new("ShaderNodeOutputWorld")
    tc = nt.nodes.new("ShaderNodeTexCoord")
    sep = nt.nodes.new("ShaderNodeSeparateXYZ")
    mr = nt.nodes.new("ShaderNodeMapRange")
    mr.inputs["From Min"].default_value = -0.02
    mr.inputs["From Max"].default_value = 0.55
    mr.clamp = True
    pw = nt.nodes.new("ShaderNodeMath")
    pw.operation = "POWER"
    pw.inputs[1].default_value = 0.7
    mix = nt.nodes.new("ShaderNodeMix")
    mix.data_type = "RGBA"
    h = nt.nodes.new("ShaderNodeRGB")
    h.name = "hor"
    h.outputs[0].default_value = (*C.rgb(hor), 1)
    z = nt.nodes.new("ShaderNodeRGB")
    z.name = "zen"
    z.outputs[0].default_value = (*C.rgb(zen), 1)
    bg1 = nt.nodes.new("ShaderNodeBackground")
    bg2 = nt.nodes.new("ShaderNodeBackground")
    v = nt.nodes.new("ShaderNodeValue")
    v.name = "vis"
    v.outputs[0].default_value = vis
    a = nt.nodes.new("ShaderNodeValue")
    a.name = "amb"
    a.outputs[0].default_value = amb
    lp = nt.nodes.new("ShaderNodeLightPath")
    ms = nt.nodes.new("ShaderNodeMixShader")
    L = nt.links.new
    L(tc.outputs["Generated"], sep.inputs[0])
    L(sep.outputs["Z"], mr.inputs["Value"])
    L(mr.outputs["Result"], pw.inputs[0])
    L(pw.outputs[0], mix.inputs["Factor"])
    L(h.outputs[0], mix.inputs["A"])
    L(z.outputs[0], mix.inputs["B"])
    L(mix.outputs["Result"], bg1.inputs["Color"])
    L(mix.outputs["Result"], bg2.inputs["Color"])
    L(v.outputs[0], bg1.inputs["Strength"])
    L(a.outputs[0], bg2.inputs["Strength"])
    L(lp.outputs["Is Camera Ray"], ms.inputs["Fac"])
    L(bg2.outputs[0], ms.inputs[1])
    L(bg1.outputs[0], ms.inputs[2])
    L(ms.outputs[0], out.inputs["Surface"])
    return nt


def sky_keys(B, nt):
    for nm in ("hor", "zen", "vis", "amb"):
        B.prop(nt, 'nodes["%s"].outputs[0].default_value' % nm)


def sky_set(nt, hor, zen, vis, amb):
    nt.nodes["hor"].outputs[0].default_value = (*C.rgb(hor), 1)
    nt.nodes["zen"].outputs[0].default_value = (*C.rgb(zen), 1)
    nt.nodes["vis"].outputs[0].default_value = vis
    nt.nodes["amb"].outputs[0].default_value = amb


def clouds(name, n=26, radius=150, z0=38, z1=70, seed=5, parent=None):
    """Blocky white clouds high over the world (one group of bevelled box clusters)."""
    g = C.empty(name, parent=parent)
    m = P("cloud", "#FFFFFF", rough=0.8, coat=0.0)
    for k in range(n):
        a = 6.283 * rnd(k, seed)
        r = radius * (0.35 + 0.65 * rnd(k, seed + 1))
        cx, cy, cz = r * math.cos(a), r * math.sin(a), z0 + (z1 - z0) * rnd(k, seed + 2)
        s = 6 + 8 * rnd(k, seed + 3)
        for j in range(4):
            dx, dy = (rnd(k * 7 + j, seed + 4) - 0.5) * s * 1.6, (rnd(k * 7 + j, seed + 5) - 0.5) * s * 0.8
            ss = s * (0.6 + 0.5 * rnd(k * 7 + j, seed + 6))
            o = rb("%s%d_%d" % (name, k, j), (ss * 1.4, ss, ss * 0.55), (cx + dx, cy + dy, cz + (j % 2) * ss * 0.2), m, g, bevel=ss * 0.18)
            o.visible_shadow = False
    return g


def adopt(o, parent):
    """Re-parent o keeping where it is in the world."""
    bpy.context.view_layer.update()
    mw = o.matrix_world.copy()
    o.parent = parent
    o.matrix_parent_inverse = parent.matrix_world.inverted() if parent is not None else o.matrix_parent_inverse
    o.matrix_world = mw
