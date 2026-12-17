"""The toon cast kit for the animated love-story reels (docs/LOVE-STORY.md; first built for "Good Morning, June"). The look: big matte sphere heads with
a thin dark outline, flat ink faces, soft fabric bodies with bendy sleeves, mitten hands; soft light, shallow focus.

    import toon as T
    milo = T.Char(T.SPECS["milo_old"], name="milo")      # builds every part under one root
    milo.register(B)                                     # the Baker records its movers and its face/outline values
    milo.pose(P, cam)                                    # place it for one frame (P = a pose dict, see Char.pose)

Conventions (core.py): metres, Z up, a character faces +X at yaw 0, its left hand is on +Y.
Faces are drawn in FACE COORDINATES (u, v) in radians on the head sphere: u to the viewer's right (= the character's
left, +Y), v up; (0, 0) is the point straight ahead at the head's equator. Every feature is a thin curved mesh lying
on the sphere, made of `cols` columns from its INNER end (-1, toward the nose) to its OUTER end (+1), each column
running from the feature's bottom edge to its top edge, so one topology morphs between expressions with shape keys
(eyes: wide, half, closed, happy, sad, squint; brows: up, sad, angry; mouth: smile, flat, o, open, frown, grin).
Feature objects have their origin at the head's centre, so rotating one slides it over the sphere (gaze, brow lift).

Outlines are "shells": a copy of each part pushed out along its normals with a material that is transparent where it
faces the camera and dark where it faces away, so only the rim beyond the silhouette shows. Shells are seen by the
camera only (no shadows, no bounce light). Their thickness is set every frame from the camera distance, so the line
is the same width on screen in a close-up and a wide (LINE_PX at 1080 x 1920).
"""
import math

import bmesh
import bpy
from mathutils import Matrix, Quaternion, Vector

import core as C
from anim import clamp, lerp, smooth

INK = "#2A2232"          # eyes, brows, mouth (the reference's dark plum-navy, never pure black)
LINE = "#1A141F"         # the outline
LINE_PX = 2.6            # outline width on screen, in pixels of a 1080 x 1920 frame
EYE_U, EYE_V = 0.330, -0.045   # eye centres on the face (rad)
EPS = 0.0016             # how far a face feature floats above the head, as a fraction of the head radius


# ───────────────────────────── materials ─────────────────────────────

def matte(name, color, rough=0.62, sheen=0.0, sss=0.0, coat=0.0):
    return C.mat(name, color, rough=rough, sheen=sheen, sss=sss, coat=coat, spec=0.35)


def fabric(name, color, sheen=0.35):
    return C.mat(name, color, rough=0.78, sheen=sheen, spec=0.25)


def ink_mat(name="ink", color=INK):
    return C.mat(name, color, rough=0.45, spec=0.25)


def glint_mat():
    return C.mat("glint", "#FFFFFF", rough=0.3, emit=2.2)


def line_mat():
    name = "toon_line"
    if name in C._MATS:
        return C._MATS[name]
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    nt = m.node_tree
    nt.nodes.clear()
    out = nt.nodes.new("ShaderNodeOutputMaterial")
    geo = nt.nodes.new("ShaderNodeNewGeometry")
    em = nt.nodes.new("ShaderNodeEmission")
    em.inputs["Color"].default_value = (*C.rgb(LINE), 1)
    em.inputs["Strength"].default_value = 1.0
    tr = nt.nodes.new("ShaderNodeBsdfTransparent")
    mix = nt.nodes.new("ShaderNodeMixShader")
    nt.links.new(geo.outputs["Backfacing"], mix.inputs["Fac"])
    nt.links.new(tr.outputs[0], mix.inputs[1])          # facing the camera: see through
    nt.links.new(em.outputs[0], mix.inputs[2])          # facing away (the far inside of the shell): the line
    nt.links.new(mix.outputs[0], out.inputs["Surface"])
    C._MATS[name] = m
    return m


def soft_disc_mat(name, color, strength=1.0, alpha=0.55):
    """A blush/glow disc: colour fading to clear toward the edge (UV radius)."""
    if name in C._MATS:
        return C._MATS[name]
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    nt = m.node_tree
    nt.nodes.clear()
    out = nt.nodes.new("ShaderNodeOutputMaterial")
    tc = nt.nodes.new("ShaderNodeTexCoord")
    sep = nt.nodes.new("ShaderNodeSeparateXYZ")
    nt.links.new(tc.outputs["UV"], sep.inputs[0])
    # radius from the UV centre (0.5, 0.5)
    mx = nt.nodes.new("ShaderNodeMath"); mx.operation = "SUBTRACT"; mx.inputs[1].default_value = 0.5
    my = nt.nodes.new("ShaderNodeMath"); my.operation = "SUBTRACT"; my.inputs[1].default_value = 0.5
    nt.links.new(sep.outputs[0], mx.inputs[0]); nt.links.new(sep.outputs[1], my.inputs[0])
    vx = nt.nodes.new("ShaderNodeCombineXYZ")
    nt.links.new(mx.outputs[0], vx.inputs[0]); nt.links.new(my.outputs[0], vx.inputs[1])
    ln = nt.nodes.new("ShaderNodeVectorMath"); ln.operation = "LENGTH"
    nt.links.new(vx.outputs[0], ln.inputs[0])
    ramp = nt.nodes.new("ShaderNodeValToRGB")
    ramp.color_ramp.elements[0].position = 0.0
    ramp.color_ramp.elements[0].color = (alpha, alpha, alpha, 1)
    ramp.color_ramp.elements[1].position = 0.5
    ramp.color_ramp.elements[1].color = (0, 0, 0, 1)
    ramp.color_ramp.interpolation = "EASE"
    nt.links.new(ln.outputs["Value"], ramp.inputs[0])
    em = nt.nodes.new("ShaderNodeBsdfDiffuse")
    em.inputs["Color"].default_value = (*C.rgb(color), 1)
    tr = nt.nodes.new("ShaderNodeBsdfTransparent")
    mix = nt.nodes.new("ShaderNodeMixShader")
    nt.links.new(ramp.outputs["Color"], mix.inputs["Fac"])
    nt.links.new(tr.outputs[0], mix.inputs[1])
    nt.links.new(em.outputs[0], mix.inputs[2])
    nt.links.new(mix.outputs[0], out.inputs["Surface"])
    C._MATS[name] = m
    return m


def camera_only(o):
    for a in ("visible_shadow", "visible_diffuse", "visible_glossy", "visible_transmission", "visible_volume_scatter"):
        setattr(o, a, False)


def no_shadow(o):
    o.visible_shadow = False


def vee_neck(m, shirt):
    """Paint a V of shirt on a cardigan's material (in the torso's own coordinates: +X is the front)."""
    nt = m.node_tree
    b = nt.nodes["Principled BSDF"]
    base = tuple(b.inputs["Base Color"].default_value)
    tc = nt.nodes.new("ShaderNodeTexCoord")
    sep = nt.nodes.new("ShaderNodeSeparateXYZ")
    nt.links.new(tc.outputs["Object"], sep.inputs[0])
    ay = nt.nodes.new("ShaderNodeMath"); ay.operation = "ABSOLUTE"
    nt.links.new(sep.outputs[1], ay.inputs[0])
    zz = nt.nodes.new("ShaderNodeMath"); zz.operation = "MULTIPLY_ADD"; zz.inputs[1].default_value = 0.40; zz.inputs[2].default_value = -0.40 * 0.215
    nt.links.new(sep.outputs[2], zz.inputs[0])                     # half-width of the V at this height: 0.40 * (z - 0.215)
    lt = nt.nodes.new("ShaderNodeMath"); lt.operation = "LESS_THAN"
    nt.links.new(ay.outputs[0], lt.inputs[0]); nt.links.new(zz.outputs[0], lt.inputs[1])
    fr = nt.nodes.new("ShaderNodeMath"); fr.operation = "GREATER_THAN"; fr.inputs[1].default_value = 0.02
    nt.links.new(sep.outputs[0], fr.inputs[0])
    both = nt.nodes.new("ShaderNodeMath"); both.operation = "MULTIPLY"
    nt.links.new(lt.outputs[0], both.inputs[0]); nt.links.new(fr.outputs[0], both.inputs[1])
    mix = nt.nodes.new("ShaderNodeMix"); mix.data_type = "RGBA"
    mix.name = "vee"
    mix.inputs["A"].default_value = base
    mix.inputs["B"].default_value = (*C.rgb(shirt), 1)
    nt.links.new(both.outputs[0], mix.inputs["Factor"])
    nt.links.new(mix.outputs["Result"], b.inputs["Base Color"])


def top_color(m, col):
    """Recolour a top's material. After vee_neck() the Principled Base Color is fed by the V mix, so setting it does
    nothing (June's kitchen-years cardigan stayed the old colour): set the mix's A input instead."""
    rgba = (*C.rgb(col), 1) if isinstance(col, str) else tuple(col)
    v = m.node_tree.nodes.get("vee")
    if v is not None:
        v.inputs["A"].default_value = rgba
    else:
        m.node_tree.nodes["Principled BSDF"].inputs["Base Color"].default_value = rgba


# ───────────────────────────── outline shells ─────────────────────────────

def shell(o, subsurf=0):
    """A camera-only outline shell for mesh object o (shares its mesh; pushed out by a Displace modifier). It copies
    o's Solidify and Subdivision modifiers first, so the line follows the same smoothed surface."""
    h = bpy.data.objects.new(o.name + "_line", o.data)
    C._link(h, o)
    h.matrix_parent_inverse = Matrix.Identity(4)
    for m in o.modifiers:
        if m.type == "SOLIDIFY":
            s = h.modifiers.new(m.name, "SOLIDIFY")
            s.thickness, s.offset, s.use_even_offset, s.use_rim = m.thickness, m.offset, m.use_even_offset, m.use_rim
        elif m.type == "SUBSURF":
            s = h.modifiers.new(m.name, "SUBSURF")
            s.levels, s.render_levels = m.levels, m.render_levels
    if subsurf and not any(m.type == "SUBSURF" for m in h.modifiers):
        s = h.modifiers.new("sub", "SUBSURF")
        s.levels = s.render_levels = subsurf
    d = h.modifiers.new("push", "DISPLACE")
    d.direction = "NORMAL"
    d.mid_level = 0.0
    d.strength = 0.002
    for slot in h.material_slots:
        slot.link = "OBJECT"
        slot.material = line_mat()
    if not h.material_slots:
        h.data.materials.append(None)
        h.material_slots[0].link = "OBJECT"
        h.material_slots[0].material = line_mat()
    camera_only(h)
    return h


def line_width(dist, lens):
    """World thickness of a LINE_PX outline at this distance (vertical frame: 36 mm spans the 1920 px height)."""
    return LINE_PX * dist * 36.0 / (max(lens, 1.0) * 1920.0)


# ───────────────────────────── face features ─────────────────────────────

def on_sphere(u, v, r):
    cv = math.cos(v)
    return Vector((r * cv * math.cos(u), r * cv * math.sin(u), r * math.sin(v)))


def _stroke(center, top, bot, cols, rows):
    """Grid of (u, v) points: cols columns from x = -1 to 1; row 0 = bottom edge, row `rows` = top edge.
    center(x) -> (lu, lv) local; top(x), bot(x) = offsets along the centre line's normal (bot is negative)."""
    g = []
    for i in range(cols):
        x = -1 + 2 * i / (cols - 1)
        h = 1e-3
        a, b = center(max(-1, x - h)), center(min(1, x + h))
        tx, ty = b[0] - a[0], b[1] - a[1]
        L = math.hypot(tx, ty) or 1.0
        nx, ny = -ty / L, tx / L
        cx, cy = center(x)
        t, bo = top(x), bot(x)
        col = []
        for j in range(rows + 1):
            d = lerp(bo, t, j / rows)
            col.append((cx + nx * d, cy + ny * d))
        g.append(col)
    return g


def _env(x, p=0.5):
    return max(0.0, 1 - x * x) ** p


class Feature:
    """One face feature: a grid mesh on the head sphere with shape keys. side = +1 (viewer's right), -1, or 0 (centre)."""

    def __init__(self, name, head, R, uc, vc, side, shapes, material, cols=28, rows=4, lift=EPS):
        self.name, self.R, self.side = name, R, side
        self.cols, self.rows = cols, rows
        r = R * (1 + lift)

        def grid3(shape):
            c, t, b = shape
            g = _stroke(c, t, b, cols, rows)
            s = side if side else 1
            return [[on_sphere(uc + s * lu, vc + lv, r) for (lu, lv) in col] for col in g]

        names = list(shapes.keys())
        base = grid3(shapes[names[0]])
        bm = bmesh.new()
        vs = [[bm.verts.new(p) for p in col] for col in base]
        for i in range(cols - 1):
            for j in range(rows):
                f = bm.faces.new((vs[i][j], vs[i + 1][j], vs[i + 1][j + 1], vs[i][j + 1]))
        bm.normal_update()
        # faces point outward (away from the head's centre)
        for f in bm.faces:
            if f.normal.dot(f.calc_center_median()) < 0:
                f.normal_flip()
        me = bpy.data.meshes.new(name)
        bm.to_mesh(me)
        bm.free()
        me.polygons.foreach_set("use_smooth", [True] * len(me.polygons))
        o = bpy.data.objects.new(name, me)
        C._link(o, head)
        me.materials.append(material)
        no_shadow(o)
        o.shape_key_add(name="Basis", from_mix=False)
        self.keys = {}
        for nm in names[1:]:
            kb = o.shape_key_add(name=nm, from_mix=False)
            g = grid3(shapes[nm])
            k = 0
            for col in g:
                for p in col:
                    kb.data[k].co = p
                    k += 1
            self.keys[nm] = kb
        self.obj = o

    def set(self, weights):
        tot = sum(max(0.0, w) for w in weights.values())
        sc = 1.0 / tot if tot > 1.0 else 1.0
        for nm, kb in self.keys.items():
            kb.value = clamp(weights.get(nm, 0.0) * sc, 0.0, 1.0)


# The shapes: (centre line, top offset, bottom offset), in radians on the sphere, x from inner (-1) to outer (+1).
def eye_shapes(a=0.082, b=0.148):
    oval = lambda k=1.0: (lambda x: (a * k * x, 0.0), lambda x: b * k * _env(x), lambda x: -b * k * _env(x))
    arc = lambda bend, w=0.021, dy=0.0: (lambda x: (a * 1.08 * x, dy + bend * (1 - x * x)), lambda x: w * _env(x, 0.35),
                                         lambda x: -w * _env(x, 0.35))
    return {
        "open": oval(),
        "wide": (lambda x: (a * 1.13 * x, 0.004), lambda x: b * 1.16 * _env(x), lambda x: -b * 1.12 * _env(x)),
        "half": (lambda x: (a * 1.12 * x, 0.0), lambda x: 0.020 * _env(x, 0.2) + 0.008, lambda x: -b * 0.86 * _env(x)),
        "closed": arc(-0.028, dy=-0.016),                          # a soft line curving down (blink, sleep, peace)
        "happy": arc(0.055, dy=-0.030),                            # an arch: laughing eyes
        "sad": (lambda x: (a * x, 0.0), lambda x: min(b * _env(x), b * (0.62 - 0.42 * x)), lambda x: -b * 0.9 * _env(x)),
        "squint": (lambda x: (a * 1.05 * x, -0.008), lambda x: b * 0.42 * _env(x), lambda x: -b * 0.55 * _env(x)),
        "tiny": (lambda x: (a * 0.55 * x, 0.008), lambda x: b * 0.34 * _env(x), lambda x: -b * 0.34 * _env(x)),   # round pinpricks
        "pop": (lambda x: (a * 1.30 * x, 0.010), lambda x: b * 1.34 * _env(x), lambda x: -b * 1.26 * _env(x)),   # a cartoon take
        "angry": (lambda x: (a * x, -0.004), lambda x: min(b * _env(x), b * (0.62 + 0.42 * x)), lambda x: -b * 0.88 * _env(x)),
    }


def brow_shapes(L=0.090, w=0.027):
    th = lambda x: w * (0.78 + 0.22 * (-x)) * _env(x, 0.32)
    mk = lambda arch, tilt, dy: (lambda x: (L * x, dy + arch * (1 - x * x) - tilt * x), th, lambda x: -th(x))
    return {
        "neutral": mk(0.020, 0.0, 0.0),
        "up": mk(0.036, 0.0, 0.050),
        "sad": mk(0.004, 0.042, 0.014),           # inner end up (the tilt sign was reversed: K07's "sad" rendered angry)
        "angry": mk(0.006, -0.045, -0.014),       # inner end down
        "worried": mk(0.010, 0.060, 0.042),       # both up, inner ends highest: fear, pleading, heartbreak
        "furrow": mk(0.002, -0.028, -0.030),      # pulled down and together: confusion, concentration, holding back tears
        "arch": mk(0.055, 0.0, 0.034),            # a high arch (use on ONE side for a sceptical or teasing look)
    }


def mouth_shapes():
    # Dec 13: every open shape about 1.4-1.8x bigger than the first cut (the user: "the faces are too static"; at phone
    # size the old laugh and gasp were dots). Lines (smile, frown, smirk) are longer and curve more. Then the takes again
    # (o, gasp, scream, laugh ~1.4x): on Milo's big head in a close-up the "You knew?!" scream was still 9 % of the face.
    st = lambda w: (lambda x: w * _env(x, 0.4), lambda x: -w * _env(x, 0.4))
    return {
        "smile": (lambda x: (0.080 * x, 0.040 * x * x - 0.016), *st(0.0125)),
        "flat": (lambda x: (0.042 * x, 0.0), *st(0.0095)),
        "o": (lambda x: (0.046 * x, 0.0), lambda x: 0.062 * _env(x), lambda x: -0.070 * _env(x)),
        "open": (lambda x: (0.060 * x, 0.012 * x * x), lambda x: 0.012 * _env(x, 0.3), lambda x: -0.072 * _env(x)),
        "frown": (lambda x: (0.060 * x, -0.030 * x * x + 0.010), *st(0.0105)),
        "grin": (lambda x: (0.084 * x, 0.038 * x * x - 0.014), lambda x: 0.008 * _env(x, 0.3), lambda x: -0.068 * _env(x)),
        "wobble": (lambda x: (0.060 * x, -0.020 * x * x + 0.005 + 0.006 * math.sin(9 * x)), *st(0.011)),
        "scream": (lambda x: (0.135 * x, 0.022 * x * x), lambda x: 0.055 * _env(x, 0.4), lambda x: -0.300 * _env(x)),
        "gasp": (lambda x: (0.086 * x, 0.0), lambda x: 0.118 * _env(x), lambda x: -0.160 * _env(x)),
        "laugh": (lambda x: (0.140 * x, 0.060 * x * x - 0.020), lambda x: 0.010 * _env(x, 0.3), lambda x: -0.205 * _env(x)),
        "smirk": (lambda x: (0.070 * x, 0.022 * x * x + 0.024 * x - 0.010), *st(0.0115)),      # the viewer's-right corner up
        "smirk_l": (lambda x: (0.070 * x, 0.022 * x * x - 0.024 * x - 0.010), *st(0.0115)),    # the viewer's-left corner up
        "pout": (lambda x: (0.020 * x, -0.004), lambda x: 0.017 * _env(x), lambda x: -0.020 * _env(x)),
    }


def glint(name, head, R, uc, vc, r=0.029):
    """The white highlight in an eye: a small disc (its 'hide' key shrinks it to a point)."""
    sh = {"on": (lambda x: (r * x, 0.0), lambda x: r * _env(x), lambda x: -r * _env(x)),
          "hide": (lambda x: (0.0004 * x, 0.0), lambda x: 0.0003, lambda x: -0.0003)}
    return Feature(name, head, R, uc, vc, 0, sh, glint_mat(), cols=10, rows=2, lift=EPS * 2.2)


def disc(name, head, R, uc, vc, r, material, lift=EPS * 1.4, n=24):
    """A flat round patch on the head (blush, freckle) with UVs 0..1 across it."""
    bm = bmesh.new()
    uv = bm.loops.layers.uv.new()
    ctr = bm.verts.new(on_sphere(uc, vc, R * (1 + lift)))
    ring = [bm.verts.new(on_sphere(uc + r * math.cos(2 * math.pi * k / n), vc + r * math.sin(2 * math.pi * k / n), R * (1 + lift)))
            for k in range(n)]
    for k in range(n):
        f = bm.faces.new((ctr, ring[k], ring[(k + 1) % n]))
        for lp in f.loops:
            if lp.vert is ctr:
                lp[uv].uv = (0.5, 0.5)
            else:
                kk = ring.index(lp.vert)
                lp[uv].uv = (0.5 + 0.5 * math.cos(2 * math.pi * kk / n), 0.5 + 0.5 * math.sin(2 * math.pi * kk / n))
        if f.normal.dot(f.calc_center_median()) < 0:
            f.normal_flip()
    me = bpy.data.meshes.new(name)
    bm.to_mesh(me)
    bm.free()
    o = bpy.data.objects.new(name, me)
    C._link(o, head)
    me.materials.append(material)
    camera_only(o)
    return o


# ───────────────────────────── meshes ─────────────────────────────

def loft(name, rings, material, parent=None, M=40, exp=2.4, cap_top=True, cap_bot=True):
    """A superellipse loft along Z: rings = [(z, half_width_y, half_depth_x, x_offset), ...] bottom to top."""
    bm = bmesh.new()
    loops = []
    for z, hw, hd, xo in rings:
        lp = []
        for k in range(M):
            a = 2 * math.pi * k / M
            c, s = math.cos(a), math.sin(a)
            x = xo + hd * math.copysign(abs(c) ** (2 / exp), c)
            y = hw * math.copysign(abs(s) ** (2 / exp), s)
            lp.append(bm.verts.new((x, y, z)))
        loops.append(lp)
    for a, b in zip(loops, loops[1:]):
        for k in range(M):
            bm.faces.new((a[k], a[(k + 1) % M], b[(k + 1) % M], b[k]))
    if cap_bot:
        bm.faces.new(list(reversed(loops[0])))
    if cap_top:
        bm.faces.new(loops[-1])
    bm.normal_update()
    o = C._finish(name, bm, material, (0, 0, 0), (0, 0, 0), parent, weighted=False, sharp_deg=180)
    s = o.modifiers.new("sub", "SUBSURF")
    s.levels, s.render_levels = 1, 2
    return o


def uvsphere(name, r, material, parent=None, scale=(1, 1, 1), loc=(0, 0, 0), u=96, v=48):
    return C.sphere(name, r, loc=loc, material=material, parent=parent, scale=scale, u=u, v=v)


def metaball_mesh(name, elems, material, parent=None, res=0.008, thresh=0.6, subsurf=1):
    """Soft blobby shapes (hair) from metaball elements [(co, radius, (sx, sy, sz), negative)], frozen to a mesh."""
    mb = bpy.data.metaballs.new(name + "_mb")
    mb.resolution = res
    mb.render_resolution = res
    mb.threshold = thresh
    for co, rad, sz, neg in elems:
        e = mb.elements.new()
        e.type = "ELLIPSOID"
        e.co = co
        e.radius = rad
        e.size_x, e.size_y, e.size_z = sz
        e.use_negative = neg
    tmp = bpy.data.objects.new(name + "_tmp", mb)
    bpy.context.scene.collection.objects.link(tmp)
    bpy.context.view_layer.update()
    dg = bpy.context.evaluated_depsgraph_get()
    me = bpy.data.meshes.new_from_object(tmp.evaluated_get(dg))
    bpy.data.objects.remove(tmp)
    bpy.data.metaballs.remove(mb)
    me.name = name
    me.polygons.foreach_set("use_smooth", [True] * len(me.polygons))
    o = bpy.data.objects.new(name, me)
    C._link(o, parent)
    me.materials.append(material)
    if subsurf:
        s = o.modifiers.new("sub", "SUBSURF")
        s.levels, s.render_levels = 0, subsurf
    return o


def tube(name, pts, r, material, parent=None, res=8):
    """A static tube along points (a drawstring, a glasses arm)."""
    return C.tube(name, pts, r, material=material, parent=parent, res=res)


def hair_shell(name, R, mask, rad, material, parent, thick=0.012, nu=128, nv=72):
    """A sculpted hair shell on a head of radius R: a sphere grid in face coordinates (u, v) whose radius is
    rad(u, v) * R, keeping only the faces where mask(u, v) is true, given thickness by Solidify (inward) and rounded
    by subdivision. u = 0 is the face, u = +-pi the back of the head."""
    bm = bmesh.new()
    vs = {}
    for j in range(nv + 1):
        v = -math.pi / 2 + math.pi * j / nv
        for i in range(nu):
            u = -math.pi + 2 * math.pi * i / nu
            vs[i, j] = (u, v)
    keep = {}
    for j in range(nv):
        for i in range(nu):
            u = -math.pi + 2 * math.pi * (i + 0.5) / nu
            v = -math.pi / 2 + math.pi * (j + 0.5) / nv
            if mask(u, v):
                keep[i, j] = True
    verts = {}

    def V(i, j):
        k = (i % nu, j)
        if k not in verts:
            u, v = vs[k]
            verts[k] = bm.verts.new(on_sphere(u, v, R * rad(u, v)))
        return verts[k]
    for (i, j) in keep:
        bm.faces.new((V(i, j), V(i + 1, j), V(i + 1, j + 1), V(i, j + 1)))
    bmesh.ops.remove_doubles(bm, verts=bm.verts, dist=1e-7)
    bm.normal_update()
    for f in bm.faces:
        if f.normal.dot(f.calc_center_median()) < 0:
            f.normal_flip()
    me = bpy.data.meshes.new(name)
    bm.to_mesh(me)
    bm.free()
    me.polygons.foreach_set("use_smooth", [True] * len(me.polygons))
    o = bpy.data.objects.new(name, me)
    C._link(o, parent)
    me.materials.append(material)
    so = o.modifiers.new("thick", "SOLIDIFY")
    so.thickness, so.offset, so.use_even_offset, so.use_rim = thick, -1.0, True, True
    sb = o.modifiers.new("sub", "SUBSURF")
    sb.levels, sb.render_levels = 1, 2
    return o


def blob(co, half, neg=False, th=0.6):
    """A metaball element whose SURFACE (alone) has these half-extents (m): measured, a ball's surface sits at 0.575 of
    its radius at threshold 0.6."""
    k = {0.6: 0.575, 0.55: 0.591, 0.5: 0.608}[th]
    m = max(half)
    return (co, m / k, tuple(h / m for h in half), neg)


def sstep(a, b, x):
    t = clamp((x - a) / (b - a))
    return t * t * (3 - 2 * t)


# ───────────────────────────── bendy limbs ─────────────────────────────

class Limb:
    """A sleeve or trouser leg: a NURBS tube through 5 control points, each hooked to an empty the pose moves.
    radii = (root, mid, end) tube radius; a second, fatter copy with the line material is its outline."""

    def __init__(self, name, parent, radii, material, line=True):
        self.name = name
        self.empties = [C.empty("%s_p%d" % (name, i), loc=(0, 0, -0.1 * i), parent=parent) for i in range(5)]
        self.r = radii
        self.obj = self._curve(name, parent, material, 0.0)
        self.line = self._curve(name + "_line", parent, line_mat(), 0.002) if line else None
        if self.line:
            camera_only(self.line)

    def _curve(self, name, parent, material, extra):
        cu = bpy.data.curves.new(name, "CURVE")
        cu.dimensions = "3D"
        cu.resolution_u = 14
        cu.render_resolution_u = 20
        cu.bevel_depth = 1.0
        cu.bevel_resolution = 6
        cu.use_fill_caps = True
        sp = cu.splines.new("NURBS")
        sp.points.add(4)
        r0, r1, r2 = self.r
        rad = [r0, lerp(r0, r1, 0.5), r1, lerp(r1, r2, 0.5), r2]
        for i, e in enumerate(self.empties):
            sp.points[i].co = (*e.location, 1.0)
            sp.points[i].radius = rad[i] + extra
        sp.order_u = 3
        sp.use_endpoint_u = True
        sp.use_smooth = True
        o = bpy.data.objects.new(name, cu)
        C._link(o, parent)
        cu.materials.append(material)
        for i, e in enumerate(self.empties):
            h = o.modifiers.new("h%d" % i, "HOOK")
            h.object = e
            h.vertex_indices_set([i])
            h.matrix_inverse = Matrix.Translation(-Vector(e.location))
        return o

    def set_width(self, t):
        """Outline thickness t (metres): the line copy's point radii = the limb's + t."""
        if not self.line:
            return
        r0, r1, r2 = self.r
        rad = [r0, lerp(r0, r1, 0.5), r1, lerp(r1, r2, 0.5), r2]
        for i, p in enumerate(self.line.data.splines[0].points):
            p.radius = rad[i] + t

    def place(self, a, b, c, round_=0.5):
        """Root-local joint positions: a (shoulder/hip), b (elbow/knee), c (wrist/ankle)."""
        a, b, c = Vector(a), Vector(b), Vector(c)
        pts = [a, a.lerp(b, round_), b, b.lerp(c, 1 - round_), c]
        for e, p in zip(self.empties, pts):
            e.location = p


def ik2(a, t, l1, l2, pole):
    """Two-bone IK: from root a toward target t with bone lengths l1, l2, bending toward the pole vector.
    Returns (joint, end) where end is t pulled within reach."""
    a, t, pole = Vector(a), Vector(t), Vector(pole)
    d = t - a
    L = d.length
    if L < 1e-6:
        d, L = Vector((0, 0, -1)), 1e-6
    u = d / L
    L = min(L, (l1 + l2) * 0.9995)
    L = max(L, abs(l1 - l2) * 1.001 + 1e-4)
    end = a + u * L
    w = pole - u * pole.dot(u)
    if w.length < 1e-6:
        w = Vector((0, 0, 1)) - u * u.z
    w.normalize()
    ca = clamp((l1 * l1 + L * L - l2 * l2) / (2 * l1 * L), -1, 1)
    sa = math.sqrt(1 - ca * ca)
    j = a + l1 * (ca * u + sa * w)
    return j, end


def frame_from(fwd, up_hint):
    """Rotation matrix whose +Z points along fwd and +X is as close to up_hint as possible."""
    z = Vector(fwd).normalized()
    x = Vector(up_hint) - z * Vector(up_hint).dot(z)
    if x.length < 1e-6:
        x = Vector((1, 0, 0)) - z * z.x
    x.normalize()
    y = z.cross(x)
    return Matrix((x, y, z)).transposed()


# ───────────────────────────── the cast ─────────────────────────────

# Sizes shared by every adult (metres). Head centre 1.11 m up when standing; total height ~1.27 m.
HIP_Z = 0.50
TORSO_TOP = 0.38          # above the hip
NECK = 0.075              # visible neck stick
UPPER, FORE = 0.170, 0.160
THIGH, SHIN = 0.215, 0.215
SHOULDER = (0.0, 0.126, 0.300)    # hip-local
HIP_JOINT = (0.0, 0.072, 0.02)

SPECS = {
    "milo_young": dict(head="#F7F4EF", hands="#F7F4EF", R=0.165, top="hoodie", top_color="#3E7C6B", trim="#356B5C",
                       pants="#3B4660", shoes="#ECE6DA", sole="#B9AF9E", brows=INK, hair=None),
    "milo_old": dict(head="#F4F1EC", hands="#F4F1EC", R=0.165, top="cardigan", top_color="#9A6B4A", trim="#865B3D",
                     shirt="#E9E1D2", pants="#5B5F66", shoes="#5A4335", sole="#3C2E25", brows="#8E8A93",
                     glasses=True, tufts="#A8A2AD", wrinkles=True, posture=0.10),
    "june_young": dict(head="#F2C9A8", hands="#F2C9A8", R=0.160, top="dress", top_color="#F2C14E", trim="#E3AE34",
                       pants=None, legs="#F2C9A8", shoes="#C9524B", sole="#9E3D37", brows="#6B3A26",
                       hair="bob", hair_color="#A2482A", freckles=True, blush=True, clip="#7FB6C9"),
    "june_old": dict(head="#EEC3A3", hands="#EEC3A3", R=0.160, top="cardigan", top_color="#B9A6D6", trim="#A792C8",
                     shirt="#F6EFE6", pants="#6E6A80", shoes="#EDE7F0", sole="#B6AFC0", brows="#B8AFB6",
                     hair="bun", hair_color="#ECE8EE", blush=True, wrinkles=True, posture=0.06),
    # their forties and fifties (the kitchen years): Milo gains glasses and a cardigan; June keeps her bob, which greys
    "milo_mid": dict(head="#F6F3EE", hands="#F6F3EE", R=0.165, top="cardigan", top_color="#4F7F9E", trim="#436E8B",
                     shirt="#EFE8DA", pants="#4A4F5C", shoes="#6B4E3A", sole="#463428", brows="#5C5860", glasses=True, posture=0.03),
    "june_mid": dict(head="#F0C6A6", hands="#F0C6A6", R=0.160, top="cardigan", top_color="#9CCB9A", trim="#88B886",
                     shirt="#F6EFE6", pants="#6E6A80", shoes="#C9524B", sole="#9E3D37", brows="#6B3A26",
                     hair="bob", hair_color="#A2482A", freckles=True, blush=True, clip="#7FB6C9"),
    # Lily, their daughter, in her thirties: June's freckles and red-brown hair, a denim jacket
    "lily_adult": dict(head="#F2C9A8", hands="#F2C9A8", R=0.158, top="cardigan", top_color="#5E7FA8", trim="#4E6E96",
                       shirt="#F7F2EA", pants="#3A3F55", shoes="#E9E2D6", sole="#B5AC9C", brows="#6B3A26",
                       hair="bun", hair_color="#8A3D22", freckles=True, blush=True),
    # the morning nurse: teal scrubs, white shoes
    "nurse": dict(head="#B07A55", hands="#B07A55", R=0.160, top="cardigan", top_color="#79BDB7", trim="#6AAEA8",
                  shirt="#79BDB7", pants="#79BDB7", shoes="#F4F4F2", sole="#C9CCD0", brows="#2B2220",
                  hair="bun", hair_color="#2B2220", blush=True),
}


class Char:
    """One character. Everything hangs off self.root (parked until a shot places it)."""

    def __init__(self, spec, name):
        self.s = spec = dict(spec)
        self.name = name
        R = self.R = spec["R"]
        root = self.root = C.empty(name + "_root")
        self.movers = []
        self.hulls = []          # (shell object) whose Displace strength follows the camera
        # ── hips + torso ──
        hip = self.hip = C.empty(name + "_hip", loc=(0, 0, HIP_Z), parent=root)
        self.movers.append(hip)
        top = spec["top"]
        if top == "dress":
            self._dress(hip)
        else:
            self._torso(hip, top)
        # ── neck + head ──
        hp = self.headpivot = C.empty(name + "_neck", loc=(0, 0, TORSO_TOP - 0.01), parent=hip)
        self.movers.append(hp)
        nm = matte(name + "_neckmat", spec["head"])
        neck = C.cyl(name + "_stick", 0.0135, NECK + 0.06, loc=(0, 0, (NECK + 0.06) / 2 - 0.02), material=nm, parent=hp, verts=24)
        self.hulls.append(shell(neck))
        head = self.head = uvsphere(name + "_head", R, matte(name + "_headmat", spec["head"], rough=0.55, sss=0.04),
                                    parent=hp, loc=(0, 0, NECK + R - 0.012), u=128, v=64)
        self.hulls.append(shell(head))
        self._face(head, R)
        if spec.get("hair") == "bob":
            self._hair_bob(head, R)
        elif spec.get("hair") == "bun":
            self._hair_bun(head, R)
        if spec.get("glasses"):
            self._glasses(head, R)
        if spec.get("mustache"):
            self._mustache(head, R)
        if spec.get("tufts"):
            self._tufts(head, R)
        # ── arms, hands, legs, shoes ──
        sleeve = getattr(self, "sleevemat", self.topmat)
        self.arms = {}
        self.hands = {}
        for side, sg in (("L", 1), ("R", -1)):
            self.arms[side] = Limb("%s_arm%s" % (name, side), root, (0.046, 0.043, 0.040), sleeve)
            self.hands[side] = self._hand(side, sg)
        self.legs = {}
        self.shoes = {}
        legmat = fabric(name + "_pants", spec["pants"]) if spec.get("pants") else matte(name + "_legs", spec["legs"])
        lr = (0.052, 0.049, 0.046) if spec.get("pants") else (0.034, 0.030, 0.026)
        for side, sg in (("L", 1), ("R", -1)):
            self.legs[side] = Limb("%s_leg%s" % (name, side), root, lr, legmat)
            self.shoes[side] = self._shoe(side)
        for side in ("L", "R"):
            self.movers += self.arms[side].empties + self.legs[side].empties + [self.hands[side], self.shoes[side]]
        # rest pose
        self.pose({})

    # ── parts ──
    def _torso(self, hip, kind):
        s, n = self.s, self.name
        self.topmat = fabric(n + "_top", s["top_color"])
        self.sleevemat = fabric(n + "_sleeve", s["top_color"])      # its own copy: the V-neck paint is in torso coordinates
        trim = fabric(n + "_trim", s["trim"])
        rings = [(-0.02, 0.150, 0.104, 0.0), (0.02, 0.156, 0.110, 0.0), (0.06, 0.150, 0.106, 0.0), (0.17, 0.152, 0.110, 0.004),
                 (0.26, 0.154, 0.106, 0.002), (0.315, 0.142, 0.097, 0.0), (0.352, 0.112, 0.080, -0.004), (0.378, 0.060, 0.050, -0.006)]
        t = self.torso = loft(n + "_torso", rings, self.topmat, parent=hip)
        self.hulls.append(shell(t))
        band = loft(n + "_hem", [(-0.035, 0.153, 0.107, 0.0), (0.0, 0.158, 0.112, 0.0), (0.030, 0.157, 0.111, 0.0)], trim, parent=hip,
                    cap_top=False, cap_bot=True)
        if kind == "hoodie":
            # the hood bunched round the back of the neck, a kangaroo pocket, two drawstrings
            path = [(0.035 * math.cos(a) - 0.010, 0.072 * math.sin(a), 0.372 + 0.012 * math.cos(a)) for a in
                    [math.radians(d) for d in range(40, 321, 20)]]
            hood = C.tube(n + "_hood", path, 0.030, material=self.topmat, parent=hip, res=10)
            hood.scale = (1.0, 1.0, 1.0)
            pocket = C.box(n + "_pocket", (0.03, 0.17, 0.075), loc=(0.108, 0, 0.115), material=self.topmat, bevel=0.012, parent=hip)
            pocket.rotation_euler = (0, math.radians(-4), 0)
            self.hulls.append(shell(pocket))
            ink = matte(n + "_string", "#F3EEE4")
            for sg in (1, -1):
                C.tube(n + "_str%d" % sg, [(0.07, sg * 0.028, 0.36), (0.095, sg * 0.03, 0.31), (0.104, sg * 0.031, 0.25)], 0.004,
                       material=ink, parent=hip, res=6)
        else:   # cardigan: a V of shirt, buttons, two pockets
            shirt = fabric(n + "_shirt", s.get("shirt", "#EEE6D8"), sheen=0.2)
            vee_neck(self.topmat, s.get("shirt", "#EEE6D8"))
            btn = matte(n + "_btn", "#3E2D24", rough=0.35)
            for k in range(4):
                C.sphere(n + "_b%d" % k, 0.0075, loc=(0.112, 0, 0.05 + 0.045 * k), material=btn, parent=hip, u=12, v=8)
            for sg in (1, -1):
                pk = C.box(n + "_pk%d" % sg, (0.012, 0.06, 0.05), loc=(0.106, sg * 0.085, 0.07), material=trim, bevel=0.006, parent=hip)
            coll = C.tube(n + "_collar", [(0.03 * math.cos(a) + 0.0, 0.066 * math.sin(a), 0.37) for a in
                                          [math.radians(d) for d in range(30, 331, 20)]], 0.016, material=trim, parent=hip, res=8)

    def _dress(self, hip):
        s, n = self.s, self.name
        self.topmat = fabric(n + "_top", s["top_color"], sheen=0.25)
        trim = fabric(n + "_trim", s["trim"])
        rings = [(-0.10, 0.200, 0.160, 0.0), (-0.04, 0.180, 0.142, 0.0), (0.06, 0.150, 0.110, 0.0), (0.16, 0.128, 0.094, 0.004),
                 (0.25, 0.140, 0.100, 0.004), (0.31, 0.136, 0.092, 0.0), (0.350, 0.108, 0.076, -0.004), (0.377, 0.058, 0.048, -0.006)]
        t = self.torso = loft(n + "_torso", rings, self.topmat, parent=hip, cap_bot=True)
        self.hulls.append(shell(t))
        loft(n + "_belt", [(0.135, 0.131, 0.097, 0.003), (0.16, 0.131, 0.097, 0.004)], trim, parent=hip, cap_top=False, cap_bot=False)
        coll = C.tube(n + "_collar", [(0.03 * math.cos(a) + 0.0, 0.064 * math.sin(a), 0.372) for a in
                                      [math.radians(d) for d in range(-150, 151, 20)]], 0.012, material=fabric(n + "_coll", "#FBF6EC"),
                      parent=hip, res=8)

    def _face(self, head, R):
        s, n = self.s, self.name
        ink = ink_mat()
        browm = ink_mat(n + "_browmat", s.get("brows", INK)) if s.get("brows", INK) != INK else ink
        self.eyes, self.glints, self.brows, self.pivots = {}, {}, {}, {}
        for side, sg in (("L", 1), ("R", -1)):
            ep = C.empty("%s_eyepiv%s" % (n, side), parent=head)
            bp = C.empty("%s_browpiv%s" % (n, side), parent=head)
            self.pivots["eye" + side], self.pivots["brow" + side] = ep, bp
            self.movers += [ep, bp]
            self.eyes[side] = Feature("%s_eye%s" % (n, side), ep, R, sg * EYE_U, EYE_V, sg, eye_shapes(), ink)
            self.glints[side] = glint("%s_glint%s" % (n, side), ep, R, sg * EYE_U + 0.030, EYE_V + 0.052)
            self.brows[side] = Feature("%s_brow%s" % (n, side), bp, R, sg * (EYE_U + 0.01), EYE_V + 0.225, sg, brow_shapes(), browm)
        tear = C.mat("tear", "#8FCBF2", rough=0.03, coat=1.0, emit=0.55, emit_color="#BFE4FF", spec=0.9)
        a, b = 0.082, 0.148
        well = {"hide": (lambda x: (a * 0.9 * x, -b * 0.80), lambda x: 0.0006, lambda x: -0.0006),
                "show": (lambda x: (a * 1.08 * x, -b * 0.80 + 0.012 * (1 - x * x)), lambda x: 0.011 * _env(x, 0.6), lambda x: -0.015 * _env(x, 0.6))}
        drop = {"hide": (lambda x: (0.0, 0.0004 * x), lambda x: 0.0003, lambda x: -0.0003),
                "show": (lambda x: (0.0, 0.046 * x), lambda x: 0.030 * _env(x, 0.45) * (1.25 - 0.75 * (x + 1) / 2),
                         lambda x: -0.030 * _env(x, 0.45) * (1.25 - 0.75 * (x + 1) / 2))}
        self.wells, self.drops = {}, {}
        for side, sg in (("L", 1), ("R", -1)):
            self.wells[side] = Feature("%s_well%s" % (n, side), self.pivots["eye" + side], R, sg * EYE_U, EYE_V, sg, well, tear, cols=16,
                                       rows=2, lift=EPS * 2.6)
            dp = C.empty("%s_droppiv%s" % (n, side), parent=head)
            self.pivots["drop" + side] = dp
            self.movers.append(dp)
            self.drops[side] = Feature("%s_drop%s" % (n, side), dp, R, sg * (EYE_U + 0.045), EYE_V - b - 0.02, 0, drop, tear, cols=12,
                                       rows=2, lift=EPS * 2.8)
            rim = {k: (v[0], (lambda f: (lambda x: f(x) * 1.28 + 0.0012))(v[1]), (lambda f: (lambda x: f(x) * 1.28 - 0.0012))(v[2]))
                   for k, v in drop.items()}
            self.drops[side + "rim"] = Feature("%s_droprim%s" % (n, side), dp, R, sg * (EYE_U + 0.045), EYE_V - b - 0.02, 0, rim,
                                               C.mat("tearrim", "#4F8EC2", rough=0.3), cols=12, rows=2, lift=EPS * 2.2)
        # lift 0.012 R: shape keys move vertices in straight lines, so a PARTLY open or mixed big mouth (scream + gasp)
        # cuts a chord through the sphere and the head showed through as white specks; floating 2 mm above the skin covers it
        self.mouth = Feature(n + "_mouth", head, R, 0.0, -0.335 if s.get("mustache") else -0.320, 0, mouth_shapes(), ink, cols=30, rows=6, lift=0.012)
        if True:                                           # every face can blush; base gain 1 if drawn with blush, else 0
            self.blush_base = 1.0 if s.get("blush") else 0.0
            bl = soft_disc_mat("blush_" + n, "#FF8E8E", alpha=0.5)
            nt = bl.node_tree
            g = nt.nodes.new("ShaderNodeValue")
            g.name = "gain"
            g.outputs[0].default_value = self.blush_base
            mixn = next(nd for nd in nt.nodes if nd.type == "MIX_SHADER")
            ramp = next(nd for nd in nt.nodes if nd.type == "VALTORGB")
            mul = nt.nodes.new("ShaderNodeMath")
            mul.operation = "MULTIPLY"
            mul.use_clamp = True
            nt.links.new(ramp.outputs["Color"], mul.inputs[0])
            nt.links.new(g.outputs[0], mul.inputs[1])
            nt.links.new(mul.outputs[0], mixn.inputs["Fac"])
            self.blushmat = bl
            self.blush = [disc("%s_blush%d" % (n, sg), head, R, sg * 0.40, -0.205, 0.075, bl) for sg in (1, -1)]
        if s.get("freckles"):
            fm = matte("freckle", "#B5704F", rough=0.7)
            for sg in (1, -1):
                for k, (du, dv) in enumerate([(-0.04, 0.0), (0.0, 0.022), (0.04, -0.004), (0.015, -0.03), (-0.025, -0.028)]):
                    disc("%s_fr%d%d" % (n, sg, k), head, R, sg * (0.40 + du), -0.17 + dv, 0.0085, fm, n=10)
        if s.get("wrinkles"):
            wm = ink_mat(n + "_wrink", "#B8A9A8" if s["head"] != "#F4F1EC" else "#CFC8C3")
            line = lambda L, bend: {"a": (lambda x: (L * x, bend * (1 - x * x)), lambda x: 0.0045 * _env(x, 0.5), lambda x: -0.0045 * _env(x, 0.5))}
            for sg in (1, -1):
                Feature("%s_wr%d" % (n, sg), head, R, sg * 0.31, -0.135, sg, line(0.045, -0.010), wm, cols=12, rows=2)
                Feature("%s_wl%d" % (n, sg), head, R, sg * 0.13, -0.28, sg,
                        {"a": (lambda x: (0.012 * x, 0.04 * x), lambda x: 0.004 * _env(x, 0.5), lambda x: -0.004 * _env(x, 0.5))}, wm,
                        cols=10, rows=2)

    def _hair_bob(self, head, R):
        """Young June: a chin-length bob with a scalloped fringe, side locks framing the face, a flare at the ends."""
        n, s = self.name, self.s
        hm = matte(n + "_hair", s["hair_color"], rough=0.48, sheen=0.2)

        def fringe(u):
            return 0.30 + 0.035 * math.cos(6.0 * u) + 0.10 * sstep(0.55, 0.95, abs(u))

        def mask(u, v):
            au = abs(u)
            if au < 0.98 and v < fringe(u):          # the face window under the fringe
                return False
            bottom = -0.60 + 0.06 * sstep(1.0, 1.6, au) - 0.04 * math.cos(u)      # the bob's lower edge
            return v > bottom

        def rad(u, v):
            au = abs(u)
            top = 1.075 + 0.025 * sstep(0.0, 0.9, v)                               # volume on top
            flare = 0.11 * sstep(0.05, -0.55, v) * sstep(0.9, 1.6, au)            # the bob flares toward its ends
            fr = -0.025 * sstep(0.7, 0.2, au) * sstep(0.55, 0.25, v)               # the fringe lies close to the brow
            return top + flare + fr

        hair = hair_shell(n + "_hairmesh", R, mask, rad, hm, head, thick=0.016)
        self.hulls.append(shell(hair))
        clip = matte(n + "_clip", s.get("clip", "#7FB6C9"), rough=0.35, coat=0.3)
        c = C.box(n + "_hairclip", (0.012, 0.050, 0.013), loc=tuple(on_sphere(0.78, 0.40, R * 1.12)), material=clip, bevel=0.005,
                  parent=head)
        c.rotation_euler = (math.radians(-30), 0.0, 0.78)
        self.hulls.append(shell(c))

    def _hair_bun(self, head, R):
        """Old June: silver hair swept up: a smooth cap, a crown of cloud puffs round the hairline, a bun on top."""
        n, s = self.name, self.s
        hm = matte(n + "_hair", s["hair_color"], rough=0.6, sheen=0.25)

        def mask(u, v):
            au = abs(u)
            line = 0.42 - 0.62 * sstep(0.6, 1.7, au)                                 # the hairline, lower at the back
            return v > line

        cap = hair_shell(n + "_hairmesh", R, mask, lambda u, v: 1.035, hm, head, thick=0.012)
        self.hulls.append(shell(cap))
        E = []
        for k in range(17):                                                        # puffs along the hairline
            u = -2.55 + 5.1 * k / 16
            au = abs(u)
            v = 0.42 - 0.62 * sstep(0.6, 1.7, au) + 0.03
            p = on_sphere(u, v, R * 1.06)
            r = R * (0.17 if au < 0.8 else 0.21)
            E.append(blob(tuple(p), (r, r, r * 0.92)))
        for u, v in ((0.0, 0.85), (0.9, 0.75), (-0.9, 0.75), (2.0, 0.7), (-2.0, 0.7), (3.14, 0.6)):
            p = on_sphere(u, v, R * 1.02)
            E.append(blob(tuple(p), (R * 0.26, R * 0.26, R * 0.2)))
        bun = on_sphere(math.pi, 1.05, R * 1.08)
        E.append(blob(tuple(bun), (R * 0.40, R * 0.40, R * 0.34)))
        puffs = metaball_mesh(n + "_puffs", E, hm, parent=head, res=0.0035, thresh=0.6, subsurf=1)
        self.hulls.append(shell(puffs))

    def _glasses(self, head, R):
        n = self.name
        fm = matte(n + "_frames", "#4A3A33", rough=0.35, coat=0.4)
        rim = 0.165 * R
        for sg in (1, -1):
            c = on_sphere(sg * EYE_U, EYE_V, R * 1.11)
            t = bpy.data.meshes.new(n + "_rim%d" % sg)
            bm = bmesh.new()
            bmesh.ops.create_circle(bm, segments=40, radius=1.0)
            bm.to_mesh(t)
            bm.free()
            # a torus by sweeping: simplest as a curve circle with bevel
            cu = bpy.data.curves.new(n + "_rimc%d" % sg, "CURVE")
            cu.dimensions = "3D"
            cu.bevel_depth = 0.0042
            cu.bevel_resolution = 4
            sp = cu.splines.new("NURBS")
            K = 16
            sp.points.add(K - 1)
            for k in range(K):
                a = 2 * math.pi * k / K
                sp.points[k].co = (0, rim * math.cos(a), rim * 1.02 * math.sin(a), 1)
            sp.use_cyclic_u = True
            sp.order_u = 4
            o = bpy.data.objects.new(n + "_rim%d" % sg, cu)
            C._link(o, head)
            o.location = c
            o.rotation_euler = (0, -EYE_V, sg * EYE_U)
            cu.materials.append(fm)
            bpy.data.meshes.remove(t)
        a, b = on_sphere(EYE_U - 0.165, EYE_V + 0.02, R * 1.11), on_sphere(-EYE_U + 0.165, EYE_V + 0.02, R * 1.11)
        C.tube(n + "_bridge", [a, (a + b) / 2 + Vector((0.006, 0, 0.008)), b], 0.0035, material=fm, parent=head, res=6)
        for sg in (1, -1):
            p0 = on_sphere(sg * (EYE_U + 0.17), EYE_V + 0.02, R * 1.08)
            p1 = on_sphere(sg * 1.25, 0.02, R * 1.03)
            p2 = on_sphere(sg * 1.75, -0.05, R * 1.02)
            C.tube(n + "_arm%d" % sg, [p0, p1, p2], 0.003, material=fm, parent=head, res=6)

    def _mustache(self, head, R):
        n, s = self.name, self.s
        mm = matte(n + "_must", s["mustache"], rough=0.7, sheen=0.3)
        E = []
        for sg in (1, -1):
            for k, du in enumerate((0.035, 0.090, 0.145, 0.190)):
                p = on_sphere(sg * du, -0.205 - 0.020 * k * k, R * 1.0)
                E.append(blob(tuple(p), (0.010, 0.020, 0.0085)))
        m = metaball_mesh(n + "_mustache", E, mm, parent=head, res=0.0025, thresh=0.6, subsurf=1)
        self.hulls.append(shell(m, subsurf=1))

    def _tufts(self, head, R):
        """Old Milo: soft grey puffs above and behind each ear (a bald cartoon grandpa)."""
        n, s = self.name, self.s
        tm = matte(n + "_tufts", s["tufts"], rough=0.65, sheen=0.3)
        E = []
        for sg in (1, -1):
            # a fringe of grey puffs round the back of a bald head, from just above each ear to the nape
            for k in range(9):
                u = 1.42 + k * (math.pi - 1.42) / 8.0
                v = 0.10 + 0.05 * math.sin(k * 1.7) - 0.03 * k / 8
                r = 0.135 + 0.025 * ((k * 7) % 3) / 2
                p = on_sphere(sg * u, v, R * 0.99)
                E.append(blob(tuple(p), (r * R, r * R, r * R * 0.85)))
                p = on_sphere(sg * (u + 0.1), v - 0.13, R * 0.97)
                E.append(blob(tuple(p), (0.8 * r * R, 0.8 * r * R, 0.7 * r * R)))
        tf = metaball_mesh(n + "_tuftmesh", E, tm, parent=head, res=0.0035, subsurf=1)
        self.hulls.append(shell(tf))

    def _hand(self, side, sg):
        n, s = self.name, self.s
        hm = matte("%s_handmat" % n, s["hands"], rough=0.55)
        h = C.empty("%s_hand%s" % (n, side), parent=self.root)
        palm = uvsphere("%s_mitt%s" % (n, side), 0.038, hm, parent=h, scale=(0.78, 1.0, 1.12), loc=(0, 0, 0.036), u=32, v=16)
        th = uvsphere("%s_thumb%s" % (n, side), 0.014, hm, parent=h, scale=(1.0, 1.0, 1.6), loc=(0.012, sg * 0.026, 0.026), u=16, v=10)
        th.rotation_euler = (sg * -0.5, 0, 0)
        self.hulls += [shell(palm), shell(th)]
        cuff = C.cyl("%s_cuff%s" % (n, side), 0.046, 0.022, loc=(0, 0, -0.004), material=fabric(n + "_cuffm", s.get("trim", s["top_color"])),
                     parent=h, verts=32, bevel=0.006)
        self.hulls.append(shell(cuff))
        return h

    def _shoe(self, side):
        n, s = self.name, self.s
        sh = C.empty("%s_shoe%s" % (n, side), parent=self.root)
        top = C.box("%s_shoetop%s" % (n, side), (0.135, 0.078, 0.060), loc=(0.032, 0, 0.034), material=matte(n + "_shoem", s["shoes"], rough=0.5),
                    bevel=0.028, parent=sh)
        sole = C.box("%s_sole%s" % (n, side), (0.142, 0.082, 0.018), loc=(0.032, 0, 0.009), material=matte(n + "_solem", s["sole"], rough=0.6),
                     bevel=0.008, parent=sh)
        self.hulls += [shell(top), shell(sole)]
        return sh

    # ── Baker ──
    def register(self, B):
        B.add(self.root, park=True)
        for o in self.movers:
            B.add(o)
        for f in ([self.mouth] + list(self.eyes.values()) + list(self.brows.values()) + list(self.glints.values()) +
                  list(self.wells.values()) + list(self.drops.values())):
            key = f.obj.data.shape_keys
            for nm in f.keys:
                B.prop(key, 'key_blocks["%s"].value' % nm)
        for h in self.hulls:
            B.prop(h, 'modifiers["push"].strength')
        if getattr(self, "blushmat", None) is not None:
            B.prop(self.blushmat.node_tree, 'nodes["gain"].outputs[0].default_value')
        for limb in list(self.arms.values()) + list(self.legs.values()):
            if limb.line:
                for i in range(5):
                    B.prop(limb.line.data, "splines[0].points[%d].radius" % i)

    # ── posing ──
    def pose(self, P, cam=None):
        """Place the character for one frame. P (all optional):
          pos (x, y), z (floor height), yaw              where it stands; facing +X at yaw 0
          lean, side, twist                               torso forward / sideways / turn (rad), about the hips
          bob, breath (0..1 phase), squash                hip lift (m), breathing, a squash-stretch on the torso
          sit: seat height (m) -> hips on the seat, thighs forward, feet on the floor at P['feet'] (forward distance)
          head (yaw, pitch, roll) relative to the torso; look = world point to look at (adds to head)
          hand_L / hand_R: root-local hand target (x, y, z); pole_L / pole_R: elbow direction; palm_L/R: hand 'up' hint
          foot_L / foot_R: root-local ankle target; knee pole is forward
          eyes {name: w}, brows {name: w}, mouth {name: w}, blink 0..1, talk 0..1, gaze (du, dv) rad, brow_lift (rad)
            eyes: open wide half closed happy sad squint tiny pop angry   eyes_L / eyes_R: one eye only (a wink: eyes_L={"happy": 1})
            brows: neutral up sad angry worried furrow arch     brows_L / brows_R: one side only (L = the character's left)
            mouth: smile flat o open frown grin wobble scream gasp laugh smirk smirk_l pout
            vis {shape: w}: the talking shape (perf.Talk.mouth gives it per syllable); brow_lift_L / _R
          blush -0.6..1 (0 = the drawn cheeks, 1 = bright red), head_sq (+ squash, - stretch), tears 0..1, drop_L/R 0..1
        cam = the camera object (its distance sets the outline width)."""
        s = self.s
        x, y = P.get("pos", (0.0, 0.0))
        z0 = P.get("z", 0.0)
        yaw = P.get("yaw", 0.0)
        self.root.location = (x, y, z0)
        self.root.rotation_euler = (0, 0, yaw)
        post = s.get("posture", 0.0)
        sit = P.get("sit")
        bob = P.get("bob", 0.0)
        br = math.sin(2 * math.pi * P.get("breath", 0.0))
        hipz = HIP_Z + bob
        if sit is not None:
            hipz = sit + 0.055
        self.hip.location = (P.get("hipx", 0.0), 0, hipz)
        lean = P.get("lean", 0.0) + post
        self.hip.rotation_euler = (P.get("side", 0.0), lean, P.get("twist", 0.0))
        sq = P.get("squash", 0.0)
        self.hip.scale = (1 + 0.5 * sq + 0.006 * br, 1 + 0.5 * sq + 0.006 * br, 1 - sq + 0.012 * br)
        # head (relative to the torso), optionally aimed at a world point
        hy, hp, hr = P.get("head", (0.0, 0.0, 0.0))
        hp += post * 1.2
        if "look" in P:
            bpy.context.view_layer.update()
            hc = self.headpivot.matrix_world.translation + self.hip.matrix_world.to_3x3() @ Vector((0, 0, NECK + self.R))
            d = Vector(P["look"]) - hc
            loc = self.hip.matrix_world.to_3x3().inverted() @ d
            hy += math.atan2(loc.y, loc.x)
            hp += -math.atan2(loc.z, math.hypot(loc.x, loc.y))
        self.headpivot.rotation_euler = (hr, hp - lean * 0.6, hy)
        hs = P.get("head_sq", 0.0)                         # + squashed (a flinch, a hit), - stretched (a take, a gasp)
        self.headpivot.scale = (1 + 0.5 * hs, 1 + 0.5 * hs, 1 - hs)
        # torso frame (root-local) for the shoulders and hips
        M = Matrix.Translation(self.hip.location) @ self.hip.rotation_euler.to_matrix().to_4x4()
        for side, sg in (("L", 1), ("R", -1)):
            sh = M @ Vector((SHOULDER[0], sg * SHOULDER[1], SHOULDER[2]))
            rest = sh + Vector((0.02, sg * 0.05, -(UPPER + FORE) * 0.93))
            tgt = Vector(P.get("hand_" + side, rest))
            pole = Vector(P.get("pole_" + side, (-0.4, sg * 0.6, -0.2)))
            el, wr = ik2(sh, tgt, UPPER, FORE, pole)
            self.arms[side].place(sh, el, wr)
            h = self.hands[side]
            fwd = (wr - el).normalized()
            up = Vector(P.get("palm_" + side, (0.3, sg * 0.0, 0.0) if fwd.z < -0.5 else (0, 0, 1)))
            Rm = frame_from(fwd, up)
            h.location = wr
            h.rotation_euler = Rm.to_euler("XYZ")
            # legs
            hj = M @ Vector((HIP_JOINT[0], sg * HIP_JOINT[1], HIP_JOINT[2]))
            if sit is not None:
                feet = P.get("feet", 0.30)
                ft = Vector((feet, sg * 0.085, 0.075))
            else:
                ft = Vector((0.0, sg * 0.080, 0.075))
            ft = Vector(P.get("foot_" + side, ft))
            kn, an = ik2(hj, ft, THIGH, SHIN, (1, sg * 0.1, 0.2))
            self.legs[side].place(hj, kn, an)
            sh_o = self.shoes[side]
            sh_o.location = an - Vector((0, 0, 0.07))
            sh_o.rotation_euler = (0, P.get("toe_" + side, 0.0), P.get("footyaw_" + side, 0.0))
        # face
        self._pose_face(P)
        # outline width from the camera
        if cam is not None:
            bpy.context.view_layer.update()
            d = (cam.matrix_world.translation - self.head.matrix_world.translation).length
            t = line_width(d, cam.data.lens)
            for hsh in self.hulls:
                hsh.modifiers["push"].strength = t
            for limb in list(self.arms.values()) + list(self.legs.values()):
                limb.set_width(t)

    def _pose_face(self, P):
        blink = clamp(P.get("blink", 0.0))
        for side in ("L", "R"):
            eyes = dict(P.get("eyes_" + side, P.get("eyes", {})))      # eyes_L / eyes_R: one eye only (a wink)
            if blink > 0:
                for k in list(eyes):
                    eyes[k] *= (1 - blink)
                eyes["closed"] = max(eyes.get("closed", 0.0), blink)
            self.eyes[side].set(eyes)
            closed = eyes.get("closed", 0) + eyes.get("happy", 0)
            self.glints[side].set({"hide": clamp(closed * 1.6 + eyes.get("half", 0) * 0.4 + eyes.get("tiny", 0) * 1.2 + eyes.get("angry", 0) * 0.3)})
            self.brows[side].set(P.get("brows_" + side, P.get("brows", {})))
        tears = clamp(P.get("tears", 0.0))
        for side in ("L", "R"):
            self.wells[side].set({"show": tears})
            p = P.get("drop_" + side, 0.0)                     # 0 none; 0..0.25 it swells at the lid; 0.25..1 it rolls down
            grow = clamp(p / 0.25) if p > 0 else 0.0
            fade = 1.0 - clamp((p - 0.85) / 0.15)
            self.drops[side].set({"show": grow * fade if 0 < p < 1 else 0.0})
            self.drops[side + "rim"].set({"show": grow * fade if 0 < p < 1 else 0.0})
            roll = smooth(clamp((p - 0.25) / 0.75)) if p > 0.25 else 0.0
            self.pivots["drop" + side].rotation_euler = (0, 0.42 * roll, 0)
        du, dv = P.get("gaze", (0.0, 0.0))
        for side in ("L", "R"):
            self.pivots["eye" + side].rotation_euler = (0, -dv, du)
            self.pivots["brow" + side].rotation_euler = (0, -P.get("brow_lift", 0.0) - P.get("brow_lift_" + side, 0.0) - dv * 0.3, du * 0.25)
        m = dict(P.get("mouth", {"smile": 0.0}))
        talk = clamp(P.get("talk", 0.0))
        if talk > 0:
            for k in list(m):
                m[k] *= (1 - talk * 0.85)
            vis = P.get("vis") or {"open": 0.75, "o": 0.25}        # the talking shape for this syllable (perf.Talk.mouth)
            for k, w in vis.items():
                m[k] = m.get(k, 0) + talk * w
        self.mouth.set(m)
        if getattr(self, "blushmat", None) is not None:
            self.blushmat.node_tree.nodes["gain"].outputs[0].default_value = clamp(self.blush_base + 1.6 * P.get("blush", 0.0), 0.0, 2.6)
