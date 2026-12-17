"""The blocky cast: polished toy avatars in the R6 spirit (our own design), with swappable decal faces.

    import blocky as BK
    t = BK.Avatar(BK.SPECS["teddy_kid"], "tk")          # build once (in build())
    B.add_rig(t)                                         # every moving part goes to the Baker
    t.pose({...}, face={"brows": "up", "eyes": "wide", "mouth": "o", "fx": "none"})   # every frame (in animate())

Body (adult, metres): legs 0.62, torso 0.64 wide x 0.32 deep x 0.62 tall, a rounded block head 0.40 x 0.37 x 0.355,
arms in two blocks with a smooth elbow (they bend for natural acting), block hands, block shoes. Faces +X at yaw 0;
the character's left is +Y. Kids = the whole rig scaled down, the head scaled back up (big heads).

Arms are always posed by a HAND TARGET in torso space (IK with an elbow pole): poses blend by lerping targets, so a
gesture never pops. Legs, torso and head are posed by angles. The face is four decal layers (brows, eyes, mouth, fx)
plus a static detail sheet, chosen per frame by keyed indices in the head's material (see tools/make_faces.py).
"""
import json
import math
import os

import bpy
from mathutils import Matrix, Quaternion, Vector

import core as C

HERE = os.path.dirname(os.path.abspath(__file__))
FACES = os.path.join(os.path.dirname(HERE), "assets", "faces")
_FJ = json.load(open(os.path.join(FACES, "faces.json")))
LAYERS = ("brows", "eyes", "mouth", "fx")

# ───────────────────────────── dimensions ─────────────────────────────
LEG = 0.633                 # hip joint height (thigh + shin + shoe)
THIGH, SHIN = 0.31, 0.25    # + the shoe (0.06)
TW, TD, TH = 0.64, 0.32, 0.62
HW, HD, HH = 0.40, 0.37, 0.355
SH_Y, SH_Z = TW / 2 + 0.145, TH - 0.13          # shoulder pivots (torso space)
UARM, FARM = 0.27, 0.22                         # shoulder->elbow, elbow->wrist
ARM_T = 0.27                                    # arm block thickness
HAND = 0.13                                     # hand block length
HIP_Y = 0.16


# ───────────────────────────── materials ─────────────────────────────

def plastic(name, color, rough=0.42, coat=0.08, bump=0.0, sheen=0.0):
    """Smooth toy plastic: a soft specular, a thin clear coat, no texture."""
    return C.mat(name, color, rough=rough, coat=coat, coat_rough=0.25, bump=bump, bump_scale=420.0, bump_dist=0.0003, sheen=sheen)


def cloth(name, color, rough=0.62):
    """Printed-plastic clothing: rougher than skin, a faint knit noise."""
    return C.mat(name, color, rough=rough, coat=0.0, bump=0.06, bump_scale=260.0, bump_dist=0.0004, sheen=0.15)


def _img(path):
    im = bpy.data.images.load(path, check_existing=True)
    im.alpha_mode = "STRAIGHT"
    return im


def face_material(name, skin, style, wf=HW * 0.98, zc=-0.012):
    """The head: skin-coloured plastic with the decal layers composited on its front (+X) face.
    Returns (material, {layer: value node}) — the value nodes hold the cell index of each layer (keyed per frame)."""
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    nt = m.node_tree
    N, L = nt.nodes, nt.links
    b = N["Principled BSDF"]
    b.inputs["Roughness"].default_value = 0.40
    b.inputs["Coat Weight"].default_value = 0.08
    b.inputs["Coat Roughness"].default_value = 0.25
    try:
        b.inputs["Subsurface Weight"].default_value = 0.0
    except Exception:
        pass
    tc = N.new("ShaderNodeTexCoord")
    sep = N.new("ShaderNodeSeparateXYZ")
    L.new(tc.outputs["Object"], sep.inputs[0])

    def math_node(op, a, bb=None, clamp=False):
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

    u = math_node("ADD", math_node("DIVIDE", sep.outputs["Y"], wf), 0.5)
    v = math_node("ADD", math_node("DIVIDE", math_node("SUBTRACT", sep.outputs["Z"], zc), wf), 0.5)
    # the decal shows only on the front of the head, inside its cell
    front = math_node("GREATER_THAN", sep.outputs["X"], HD * 0.22)
    inside = math_node("MULTIPLY", math_node("MULTIPLY", math_node("GREATER_THAN", u, 0.0), math_node("LESS_THAN", u, 1.0)),
                       math_node("MULTIPLY", math_node("GREATER_THAN", v, 0.0), math_node("LESS_THAN", v, 1.0)))
    mask = math_node("MULTIPLY", front, inside)
    col = None
    skin_rgb = N.new("ShaderNodeRGB")
    skin_rgb.outputs[0].default_value = (*C.rgb(skin), 1)
    col = skin_rgb.outputs[0]
    ink = None
    values = {}
    for layer in ("detail", "mouth", "eyes", "brows", "fx"):
        path = os.path.join(FACES, "%s_%s.png" % (style, layer))
        n_cells = 1 if layer == "detail" else len(_FJ[layer])
        if layer == "detail":
            val = N.new("ShaderNodeValue")
            val.name = val.label = layer
            val.outputs[0].default_value = 0.0
            idx = val.outputs[0]
        else:
            # the cell index is an OBJECT attribute (the head mesh's custom property fj_<layer>): changing it per frame
            # is an object update, not a shader change (animated material values broke Cycles' persistent data:
            # a table rendered black from mid-run on)
            val = N.new("ShaderNodeAttribute")
            val.name = val.label = layer
            val.attribute_type = "OBJECT"
            val.attribute_name = "fj_" + layer
            idx = val.outputs["Fac"]
        values[layer] = val
        ua = math_node("DIVIDE", math_node("ADD", u, idx), float(n_cells))
        cv = N.new("ShaderNodeCombineXYZ")
        L.new(ua, cv.inputs["X"])
        L.new(v, cv.inputs["Y"])
        tx = N.new("ShaderNodeTexImage")
        tx.image = _img(path)
        tx.extension = "CLIP"
        tx.interpolation = "Cubic"
        L.new(cv.outputs[0], tx.inputs["Vector"])
        a = math_node("MULTIPLY", tx.outputs["Alpha"], mask)
        mx = N.new("ShaderNodeMix")
        mx.data_type = "RGBA"
        L.new(a, mx.inputs["Factor"])
        L.new(col, mx.inputs["A"])
        L.new(tx.outputs["Color"], mx.inputs["B"])
        col = mx.outputs["Result"]
        if layer in ("eyes", "brows", "mouth", "fx"):
            ink = a if ink is None else math_node("MAXIMUM", ink, a)
    L.new(col, b.inputs["Base Color"])
    # ink and tears are glossier than skin
    rough = math_node("SUBTRACT", 0.40, math_node("MULTIPLY", ink, 0.2))
    L.new(rough, b.inputs["Roughness"])
    return m, values


# ───────────────────────────── the cast ─────────────────────────────
SKIN_T = "#F4D7BF"          # Teddy
SKIN_R = "#C98E66"          # Rosie (warm tan)
RED = "#D23A33"             # her scarf + mittens
COAT = "#4F9A5B"            # her green coat
COAT_DK = "#3E7F49"
# Rosie is the ANIME girl (the owner, Dec 13: "make her look more like an anime girl like in the reference", a wolf cut,
# slimmer than Teddy): her specs say hair="anime" + anime={...}, and Avatar() calls anime.upgrade() on her.
ROSIE_HAIR = "#2A2228"      # dark; the pastel pink option is "#F4B9C8" (the owner kept the dark one)
ROSIE_HAIR_OLD = "#C7C2CA"

SPECS = {
    "teddy_kid": dict(face="teddy_kid", skin=SKIN_T, top="hoodie", top_color="#E8B13C", trim="#D49A2A", hands=SKIN_T, pants="#3E5E8E",
                      shoes="#D9534A", sole="#F2EEE6", hair="curls", hair_color="#5A3A27", body=0.66, head=0.90),
    "teddy_teen": dict(face="teddy", skin=SKIN_T, top="sweater", top_color="#E5AA38", trim="#CF952B", hands=SKIN_T, pants="#3F4F6B",
                       shoes="#7A5236", sole="#4B3324", hair="curls", hair_color="#5A3A27", body=0.95, head=1.0),
    "teddy_young": dict(face="teddy", skin=SKIN_T, top="cardigan", top_color="#E0A53A", trim="#CC9230", shirt="#F4EEE2", hands=SKIN_T,
                        pants="#3F4F6B", shoes="#7A5236", sole="#4B3324", hair="curls", hair_color="#5A3A27"),
    "teddy_mid": dict(face="teddy", skin=SKIN_T, top="flannel", top_color="#B04A3A", trim="#8E3A2E", shirt="#EFE6D6", hands=SKIN_T,
                      pants="#4A4F5C", shoes="#6B4E3A", sole="#463428", hair="curls", hair_color="#8D827B", posture=0.03),
    "teddy_old": dict(face="teddy_old", skin="#F2D6C2", top="cardigan", top_color="#3E4E70", trim="#33415E", shirt="#ECE5D8",
                      hands="#F2D6C2", pants="#5B5F66", shoes="#5A4335", sole="#3C2E25", hair="tufts", hair_color="#F2EFEC", posture=0.10),
    "teddy_north": dict(face="teddy_old", skin="#F2D6C2", top="parka", top_color="#2F3A55", trim="#27314A", shirt="#ECE5D8",
                        hands="#6B4E3A", pants="#4A4F5C", shoes="#5A4335", sole="#3C2E25", hair="tufts", hair_color="#F2EFEC",
                        posture=0.10, scarf=RED, hat=None),
    "rosie_kid": dict(face="rosie_anime_kid", skin=SKIN_R, top="coat", top_color=COAT, trim=COAT_DK, hands=RED, pants="#4B4466",
                      shoes="#B83A30", sole="#7E2620", hair="anime", hair_color=ROSIE_HAIR, scarf=RED, body=0.66, head=0.90,
                      anime=dict(hair="kid", color=ROSIE_HAIR, length=0.75)),
    "rosie_teen": dict(face="rosie_anime", skin=SKIN_R, top="coat", top_color=COAT, trim=COAT_DK, hands=SKIN_R, pants="#3E3A55",
                       shoes="#B83A30", sole="#7E2620", hair="anime", hair_color=ROSIE_HAIR, scarf=RED, body=0.95, head=1.0,
                       anime=dict(hair="wolf", color=ROSIE_HAIR, length=0.9)),
    "rosie_young": dict(face="rosie_anime", skin=SKIN_R, top="coat", top_color=COAT, trim=COAT_DK, hands=SKIN_R, pants="#3E3A55",
                        shoes="#B83A30", sole="#7E2620", hair="anime", hair_color=ROSIE_HAIR, scarf=RED,
                        anime=dict(hair="wolf", color=ROSIE_HAIR, length=1.0)),
    "rosie_mid": dict(face="rosie_anime", skin=SKIN_R, top="coat", top_color=COAT, trim=COAT_DK, hands=SKIN_R, pants="#4E4A60",
                      shoes="#8C4A3A", sole="#5E3227", hair="anime", hair_color=ROSIE_HAIR, scarf=RED, patch=True,
                      anime=dict(hair="wolf", color=ROSIE_HAIR, length=0.95)),
    "rosie_old": dict(face="rosie_anime_old", skin="#C6906C", top="coat", top_color=COAT, trim=COAT_DK, hands="#C6906C", pants="#5F5A6E",
                      shoes="#EDE7F0", sole="#B6AFC0", hair="anime", hair_color=ROSIE_HAIR_OLD, scarf=RED, patch=True, posture=0.06,
                      anime=dict(hair="bun", color=ROSIE_HAIR_OLD)),
    "rosie_sick": dict(face="rosie_anime_old", skin="#C29071", top="gown", top_color="#B9D3E3", trim="#9DBBD0", hands="#C29071", pants="#B9D3E3",
                       shoes="#EDE7F0", sole="#B6AFC0", hair="anime", hair_color=ROSIE_HAIR_OLD, coat_over=COAT,
                       anime=dict(hair="bun", color=ROSIE_HAIR_OLD)),
    # babies and extras
    "baby_a": dict(face="baby", skin=SKIN_T, top="onesie", top_color="#F2C6D2", trim="#E3AFBE", hands=SKIN_T, pants="#F2C6D2",
                   shoes="#F2C6D2", sole="#E3AFBE", hair="wisp", hair_color="#2A2228", body=0.36, head=0.62),
    "baby_b": dict(face="baby", skin="#E6B894", top="onesie", top_color="#BFDDF0", trim="#A6C8E0", hands="#E6B894", pants="#BFDDF0",
                   shoes="#BFDDF0", sole="#A6C8E0", hair="wisp", hair_color="#5A3A27", body=0.36, head=0.62),
}


def extra(i, kid=False, skin=None, top=None, pants=None, hair_color=None, hair="short", **kw):
    """A townsperson: deterministic colours from the index."""
    skins = ["#F4D7BF", "#E3B48E", "#C98E66", "#8D5A3C", "#F1CBB0", "#B97A55"]
    tops = ["#5B8BD1", "#D9734A", "#7BB66B", "#E6C24A", "#B06BBF", "#4AB3B0", "#E07A8F", "#8A8F9A"]
    pts = ["#3F4F6B", "#4B4466", "#5A5A60", "#2F3F5E", "#6B5A4A"]
    hcs = ["#2A2228", "#5A3A27", "#B8862E", "#8D827B", "#1E1A1C", "#A2522C"]
    d = dict(face="extra", skin=skin or skins[i % len(skins)], top=kw.pop("kind", "tee"), top_color=top or tops[(i * 3) % len(tops)],
             trim="#00000000", hands=skin or skins[i % len(skins)], pants=pants or pts[(i * 7) % len(pts)], shoes="#3A3436",
             sole="#EDE7E0", hair=hair, hair_color=hair_color or hcs[(i * 5) % len(hcs)])
    d["trim"] = d["top_color"]
    if kid:
        d.update(body=0.66, head=0.90)
    d.update(kw)
    return d


# ───────────────────────────── geometry helpers ─────────────────────────────

def rbox(name, size, loc, material, parent, bevel=0.03, seg=4, rot=(0, 0, 0)):
    return C.box(name, size, loc=loc, material=material, bevel=bevel, parent=parent, seg=seg, rot=rot)


def _q_to_euler(q, prev=None):
    e = q.to_euler("XYZ")
    if prev is not None:
        e.make_compatible(prev)
    return e


class Avatar:
    def __init__(self, spec, name):
        want_anime = spec.get("hair") == "anime" and spec.get("anime")
        if want_anime:                            # the anime girl: no block hair; anime.upgrade() runs at the end
            spec = dict(spec, hair="none")        # (a spec copied with hair="none", like tools/anime_test.py, is left alone)
        self.s, self.name = spec, name
        s = spec
        self.movers = []
        self.mats = {}
        self.body_s = s.get("body", 1.0)
        self.head_s = s.get("head", 1.0)
        n = name
        skin = plastic(n + "_skin", s["skin"])
        top = cloth(n + "_top", s["top_color"])
        trim = cloth(n + "_trim", s.get("trim", s["top_color"]))
        pants = cloth(n + "_pants", s["pants"], rough=0.6)
        shoe = plastic(n + "_shoe", s["shoes"], rough=0.45)
        sole = plastic(n + "_sole", s.get("sole", "#EEEEEE"), rough=0.5)
        hands = plastic(n + "_hands", s["hands"], rough=0.5 if s["hands"] != s["skin"] else 0.42)
        self.mats.update(skin=skin, top=top, trim=trim, pants=pants)
        self.root = C.empty(n + "_root")
        self.root.scale = (self.body_s,) * 3
        self.hip = C.empty(n + "_hip", (0, 0, LEG), self.root)
        self.torso = C.empty(n + "_torso", (0, 0, 0), self.hip)
        self.neck = C.empty(n + "_neck", (0, 0, TH), self.torso)
        self.head = C.empty(n + "_head", (0, 0, 0.012), self.neck)
        self.head.scale = (self.head_s / self.body_s,) * 3
        # torso
        sleeve = top
        if s["top"] in ("tee", "onesie"):
            sleeve_lo = skin if s["top"] == "tee" else top
        else:
            sleeve_lo = top
        self.torso_mesh = rbox(n + "_torsom", (TD, TW, TH), (0, 0, TH / 2), top, self.torso, bevel=0.045)
        self._clothes(s, top, trim, skin)
        # head
        fm, vals = face_material(n + "_face", s["skin"], s["face"])
        self.face_vals = vals
        self.face_mat = fm
        self.head_mesh = rbox(n + "_headm", (HD, HW, HH), (0, 0, HH / 2), fm, self.head, bevel=0.085, seg=5)
        for layer in LAYERS:
            self.head_mesh["fj_" + layer] = 0.0
        self._hair(s)
        # arms
        self.sh, self.el = {}, {}
        for side, sg in (("L", 1), ("R", -1)):
            sh = C.empty("%s_sh%s" % (n, side), (0, sg * SH_Y, SH_Z), self.torso)
            rbox("%s_ua%s" % (n, side), (ARM_T, ARM_T, UARM + 0.13), (0, 0, -(UARM + 0.13) / 2 + 0.13), sleeve, sh, bevel=0.06)
            el = C.empty("%s_el%s" % (n, side), (0, 0, -UARM), sh)
            rbox("%s_fa%s" % (n, side), (ARM_T * 0.97, ARM_T * 0.97, FARM + 0.06), (0, 0, -(FARM + 0.06) / 2 + 0.06), sleeve_lo, el, bevel=0.06)
            C.sphere("%s_elj%s" % (n, side), ARM_T * 0.47, loc=(0, 0, 0), material=sleeve_lo, parent=el, u=24, v=12)
            rbox("%s_hand%s" % (n, side), (ARM_T * 0.92, ARM_T * 0.86, HAND + 0.02), (0, 0, -FARM - HAND / 2 + 0.01), hands, el, bevel=0.055)
            if s.get("patch"):
                rbox("%s_patch%s" % (n, side), (ARM_T * 0.5, 0.02, 0.10), (0, sg * ARM_T * 0.49, -0.07), trim, el, bevel=0.008)
            if s["top"] in ("coat", "parka", "sweater", "hoodie", "cardigan", "flannel"):
                rbox("%s_cuff%s" % (n, side), (ARM_T * 1.04, ARM_T * 1.04, 0.05), (0, 0, -FARM + 0.02), trim, el, bevel=0.02)
            self.sh[side], self.el[side] = sh, el
            self.movers += [sh, el]
        # legs
        self.th, self.kn = {}, {}
        for side, sg in (("L", 1), ("R", -1)):
            th = C.empty("%s_th%s" % (n, side), (0, sg * HIP_Y, 0), self.hip)
            rbox("%s_tm%s" % (n, side), (0.30, 0.30, THIGH + 0.05), (0, 0, -(THIGH + 0.05) / 2 + 0.03), pants, th, bevel=0.05)
            kn = C.empty("%s_kn%s" % (n, side), (0, 0, -THIGH), th)
            C.sphere("%s_knj%s" % (n, side), 0.142, loc=(0, 0, 0), material=pants, parent=kn, u=24, v=12)
            rbox("%s_sm%s" % (n, side), (0.29, 0.29, SHIN + 0.03), (0, 0, -(SHIN + 0.03) / 2 + 0.03), pants, kn, bevel=0.05)
            rbox("%s_shoe%s" % (n, side), (0.37, 0.31, 0.075), (0.035, 0, -SHIN - 0.025), shoe, kn, bevel=0.03)
            rbox("%s_sole%s" % (n, side), (0.38, 0.32, 0.022), (0.035, 0, -SHIN - 0.062), sole, kn, bevel=0.008)
            self.th[side], self.kn[side] = th, kn
            self.movers += [th, kn]
        self.movers += [self.hip, self.torso, self.neck, self.head]
        if s.get("coat_over"):                    # her coat over the hospital gown, like a blanket on her shoulders
            cm = cloth(n + "_coatover", s["coat_over"])
            rbox(n + "_coatov", (TD * 1.1, TW * 1.16, TH * 0.6), (-0.01, 0, TH * 0.66), cm, self.torso, bevel=0.06)
        self._prev = {}
        self.pose({})
        if want_anime:
            import anime as AN                    # (anime imports blocky: import it here, not at the top)
            AN.upgrade(self, **s["anime"])

    # ── clothes ──
    def _clothes(self, s, top, trim, skin):
        n, T = self.name, self.torso
        kind = s["top"]
        if kind in ("sweater", "hoodie", "cardigan", "flannel", "coat", "parka"):
            rbox(n + "_hem", (TD * 1.04, TW * 1.03, 0.07), (0, 0, 0.035), trim, T, bevel=0.025)
        if kind == "hoodie":
            rbox(n + "_hood", (0.14, TW * 0.72, 0.20), (-TD / 2 - 0.02, 0, TH - 0.05), trim, T, bevel=0.06)
            rbox(n + "_pocket", (0.02, TW * 0.55, 0.15), (TD / 2 + 0.005, 0, 0.17), trim, T, bevel=0.012)
            for sg in (1, -1):
                C.cyl("%s_string%d" % (n, sg), 0.010, 0.14, loc=(TD / 2 + 0.012, sg * 0.06, TH - 0.12), material=cloth(n + "_str", "#F4EEE2"), parent=T,
                      verts=12)
        if kind == "sweater":
            rbox(n + "_collar", (TD * 0.7, TW * 0.5, 0.06), (0, 0, TH - 0.01), trim, T, bevel=0.025)
        if kind in ("cardigan", "flannel"):
            shirt = cloth(n + "_shirt", s.get("shirt", "#F2EEE6"))
            rbox(n + "_vee", (0.02, 0.15, TH * 0.6), (TD / 2 + 0.004, 0, TH * 0.70), shirt, T, bevel=0.01)
            btn = plastic(n + "_btn", "#F3E9D2" if kind == "cardigan" else "#3B2C26", rough=0.35)
            for k in range(4):
                C.cyl("%s_b%d" % (n, k), 0.022, 0.014, loc=(TD / 2 + 0.008, 0.0 if kind == "flannel" else -0.095, 0.10 + 0.11 * k), material=btn,
                      parent=T, rot=(0, math.radians(90), 0), verts=16)
            if kind == "flannel":
                for k in range(3):
                    rbox("%s_plaid%d" % (n, k), (TD * 1.01, TW * 1.005, 0.022), (0, 0, 0.16 + 0.17 * k), trim, T, bevel=0.006)
                for k in (-1, 1):
                    rbox("%s_plaidv%d" % (n, k), (TD * 1.01, 0.022, TH * 0.96), (0, k * 0.18, TH / 2), trim, T, bevel=0.006)
            for sg in (1, -1):
                rbox("%s_lapel%d" % (n, sg), (0.02, 0.07, TH * 0.55), (TD / 2 + 0.008, sg * 0.105, TH * 0.70), trim, T, bevel=0.01,
                     rot=(sg * math.radians(-8), 0, 0))
        if kind in ("coat", "parka"):
            wood = plastic(n + "_toggle", "#E2CC9C", rough=0.45)
            cord = plastic(n + "_cord", "#3D3A33", rough=0.6)
            rbox(n + "_split", (0.012, 0.016, TH * 0.82), (TD / 2 + 0.003, 0.0, TH * 0.47), trim, T, bevel=0.004)
            for k, z in enumerate((0.20, 0.36) if kind == "coat" else (0.18, 0.32, 0.46)):
                C.cyl("%s_tog%d" % (n, k), 0.014, 0.085, loc=(TD / 2 + 0.018, 0.0, z), material=wood, parent=T, rot=(math.radians(90), 0, 0), verts=16)
                rbox("%s_cord%d" % (n, k), (0.008, 0.06, 0.008), (TD / 2 + 0.012, 0.0, z + 0.022), cord, T, bevel=0.003)
            for sg in (1, -1):
                rbox("%s_pkt%d" % (n, sg), (0.02, 0.16, 0.11), (TD / 2 + 0.006, sg * 0.17, 0.13), trim, T, bevel=0.01)
            rbox(n + "_collar", (TD * 0.95, TW * 0.82, 0.075), (0, 0, TH - 0.005), trim, T, bevel=0.03)
            if kind == "parka":
                rbox(n + "_fur", (TD * 1.05, TW * 0.88, 0.09), (-0.01, 0, TH + 0.02), cloth(n + "_furm", "#EDE4D3", rough=0.9), T, bevel=0.04)
        if kind == "gown":
            rbox(n + "_gowntie", (0.02, 0.10, 0.02), (TD / 2 + 0.004, 0, TH - 0.08), trim, T, bevel=0.006)
        if kind == "tee":
            rbox(n + "_neckline", (0.015, 0.18, 0.05), (TD / 2 + 0.002, 0, TH - 0.03), plastic(n + "_nl", s["skin"]), T, bevel=0.01)
        if s.get("scarf"):
            sm = cloth(n + "_scarf", s["scarf"], rough=0.75)
            fr = cloth(n + "_fringe", "#A52C25", rough=0.8)
            # a chunky square loop round the neck, just under the head, then two tails over her left chest
            z = TH - 0.025
            rbox(n + "_scf", (0.11, TW * 0.74, 0.11), (TD / 2 - 0.022, 0, z), sm, T, bevel=0.04)
            rbox(n + "_scb", (0.11, TW * 0.74, 0.11), (-TD / 2 + 0.022, 0, z), sm, T, bevel=0.04)
            for sg in (1, -1):
                rbox("%s_scs%d" % (n, sg), (TD + 0.02, 0.11, 0.11), (0, sg * TW * 0.315, z), sm, T, bevel=0.04)
            for k, (y, h, ang) in enumerate(((0.10, 0.24, 6), (0.16, 0.18, -5))):
                tail = rbox("%s_sct%d" % (n, k), (0.035, 0.085, h), (TD / 2 + 0.045 + 0.008 * k, y, z - h / 2 - 0.03), sm, T, bevel=0.016,
                            rot=(math.radians(ang), 0, 0))
                for j in range(3):
                    rbox("%s_scfr%d%d" % (n, k, j), (0.02, 0.016, 0.03), (0, -0.026 + 0.026 * j, -h / 2 - 0.012), fr, tail, bevel=0.005)
        if s.get("posture"):
            pass

    # ── hair ──
    def _hair(self, s):
        n, H = self.name, self.head
        kind, col = s.get("hair"), s.get("hair_color", "#333333")
        if not kind or kind == "none":
            return
        hm = plastic(n + "_hairm", col, rough=0.5, coat=0.15)
        top = HH
        if kind == "curls":
            # a chunky cap + blocky curls on top and a messy fringe
            rbox(n + "_hcap", (HD + 0.03, HW + 0.03, 0.10), (-0.005, 0, top - 0.02), hm, H, bevel=0.045)
            rbox(n + "_hback", (0.06, HW + 0.03, HH * 0.62), (-HD / 2 - 0.012, 0, top - HH * 0.33), hm, H, bevel=0.03)
            for sg in (1, -1):
                rbox("%s_hside%d" % (n, sg), (HD * 0.55, 0.05, HH * 0.42), (-HD * 0.2, sg * (HW / 2 + 0.012), top - HH * 0.22), hm, H, bevel=0.025)
            curls = [(-0.10, -0.10, 0.06), (-0.10, 0.08, 0.065), (0.04, -0.13, 0.055), (0.05, 0.12, 0.06), (-0.02, 0.0, 0.08), (0.11, -0.04, 0.05),
                     (0.12, 0.07, 0.045), (-0.15, 0.0, 0.05)]
            for k, (x, y, h) in enumerate(curls):
                sz = 0.11 + 0.02 * ((k * 7) % 3)
                rbox("%s_curl%d" % (n, k), (sz, sz, sz * 0.8), (x, y, top + h * 0.6), hm, H, bevel=sz * 0.38, rot=(0, 0, math.radians(17 * k)))
            for k, y in enumerate((-0.12, -0.03, 0.07, 0.15)):              # the fringe over the forehead
                sz = 0.085 + 0.012 * (k % 2)
                rbox("%s_fringe%d" % (n, k), (sz * 0.7, sz, sz * 0.85), (HD / 2 - 0.01, y, top - 0.045 - 0.012 * (k % 2)), hm, H, bevel=sz * 0.35,
                     rot=(math.radians(10 * (k - 1.5)), 0, 0))
        elif kind == "tufts":
            # old Teddy: white tufts round the back and over the ears, a nearly bald top with three brave curls
            rbox(n + "_hback", (0.06, HW + 0.02, HH * 0.45), (-HD / 2 - 0.01, 0, top - HH * 0.45), hm, H, bevel=0.028)
            for sg in (1, -1):
                for k in range(3):
                    sz = 0.075 - 0.008 * k
                    rbox("%s_tuft%d%d" % (n, sg, k), (sz, sz * 0.8, sz), (-0.05 - 0.05 * k, sg * (HW / 2 + 0.02), top - 0.13 + 0.02 * k), hm, H,
                         bevel=sz * 0.4, rot=(0, 0, math.radians(20 * k * sg)))
            for k, (x, y) in enumerate(((-0.03, -0.02), (0.02, 0.04), (-0.07, 0.05))):
                rbox("%s_wisp%d" % (n, k), (0.05, 0.05, 0.04), (x, y, top + 0.01), hm, H, bevel=0.02, rot=(0, 0, math.radians(30 * k)))
        elif kind in ("braids", "braid", "bun"):
            tie = plastic(n + "_tie", RED, rough=0.4)
            # a smooth cap with a centre part
            for sg in (1, -1):
                rbox("%s_hcap%d" % (n, sg), (HD + 0.03, HW / 2 + 0.006, 0.085), (-0.005, sg * (HW / 4 + 0.008), top - 0.012), hm, H, bevel=0.04)
                rbox("%s_hside%d" % (n, sg), (HD * 0.7, 0.045, HH * 0.62), (-HD * 0.13, sg * (HW / 2 + 0.01), top - HH * 0.32), hm, H, bevel=0.022)
                rbox("%s_bang%d" % (n, sg), (0.05, HW * 0.30, 0.07), (HD / 2 - 0.005, sg * HW * 0.22, top - 0.05), hm, H, bevel=0.025,
                     rot=(sg * math.radians(-12), 0, 0))
            rbox(n + "_hback", (0.06, HW + 0.03, HH * 0.82), (-HD / 2 - 0.012, 0, top - HH * 0.42), hm, H, bevel=0.03)
            if kind == "braids":
                for sg in (1, -1):
                    for k in range(5):
                        sz = 0.085 - 0.006 * k
                        rbox("%s_br%d%d" % (n, sg, k), (sz, sz, sz * 0.95), (-0.10 + 0.012 * k, sg * (HW / 2 + 0.03), 0.06 - 0.072 * k), hm, H,
                             bevel=sz * 0.4, rot=(0, 0, math.radians(45 * (k % 2))))
                    rbox("%s_tie%d" % (n, sg), (0.06, 0.06, 0.04), (-0.05, sg * (HW / 2 + 0.03), 0.06 - 0.072 * 5 + 0.03), tie, H, bevel=0.02)
                    rbox("%s_tip%d" % (n, sg), (0.05, 0.05, 0.05), (-0.045, sg * (HW / 2 + 0.03), 0.06 - 0.072 * 5 - 0.012), hm, H, bevel=0.02)
            elif kind == "braid":
                # one braid over her left shoulder, down her front
                pts = [(-0.08, HW / 2 + 0.02, 0.05), (-0.02, HW / 2 + 0.05, -0.04), (0.06, HW / 2 + 0.04, -0.11), (0.12, HW / 2 + 0.01, -0.19),
                       (0.16, HW / 2 - 0.03, -0.27), (0.19, HW / 2 - 0.06, -0.35), (0.205, HW / 2 - 0.08, -0.42)]
                for k, p in enumerate(pts):
                    sz = 0.09 - 0.006 * k
                    rbox("%s_br%d" % (n, k), (sz, sz, sz * 0.95), p, hm, H, bevel=sz * 0.4, rot=(0, 0, math.radians(45 * (k % 2))))
                x, y, z = pts[-1]
                rbox(n + "_tie", (0.06, 0.06, 0.04), (x + 0.01, y - 0.01, z - 0.05), tie, H, bevel=0.02)
                rbox(n + "_tip", (0.05, 0.05, 0.05), (x + 0.012, y - 0.012, z - 0.09), hm, H, bevel=0.02)
            else:
                rbox(n + "_bun", (0.15, 0.17, 0.15), (-HD / 2 - 0.04, 0, top - 0.02), hm, H, bevel=0.065)
                rbox(n + "_bunband", (0.05, 0.13, 0.13), (-HD / 2 + 0.03, 0, top - 0.02), tie, H, bevel=0.03)
        elif kind == "short":
            rbox(n + "_hcap", (HD + 0.025, HW + 0.025, 0.09), (-0.005, 0, top - 0.015), hm, H, bevel=0.04)
            rbox(n + "_hback", (0.05, HW + 0.025, HH * 0.55), (-HD / 2 - 0.01, 0, top - HH * 0.3), hm, H, bevel=0.025)
            rbox(n + "_fr", (0.05, HW * 0.85, 0.06), (HD / 2 - 0.01, -0.02, top - 0.04), hm, H, bevel=0.025, rot=(math.radians(-6), 0, 0))
        elif kind == "long":
            rbox(n + "_hcap", (HD + 0.03, HW + 0.03, 0.09), (-0.005, 0, top - 0.015), hm, H, bevel=0.04)
            rbox(n + "_hback", (0.08, HW + 0.05, HH * 1.25), (-HD / 2 - 0.02, 0, top - HH * 0.6), hm, H, bevel=0.035)
            for sg in (1, -1):
                rbox("%s_hside%d" % (n, sg), (HD * 0.6, 0.05, HH * 1.0), (-HD * 0.12, sg * (HW / 2 + 0.015), top - HH * 0.5), hm, H, bevel=0.025)
            rbox(n + "_fr", (0.05, HW * 0.7, 0.06), (HD / 2 - 0.01, 0.03, top - 0.04), hm, H, bevel=0.025)
        elif kind == "wisp":
            rbox(n + "_wisp", (0.06, 0.05, 0.07), (0.05, 0.0, top + 0.01), hm, H, bevel=0.025, rot=(0, math.radians(-25), 0))
        elif kind == "cap":
            cm = plastic(n + "_capm", s.get("cap_color", "#C8382F"))
            rbox(n + "_cap", (HD + 0.04, HW + 0.04, 0.10), (0, 0, top + 0.02), cm, H, bevel=0.04)
            rbox(n + "_brim", (0.16, HW * 0.8, 0.025), (HD / 2 + 0.06, 0, top - 0.02), cm, H, bevel=0.01)

    # ── posing ──
    def shoulder_world(self, side):
        return self.sh[side].matrix_world.translation.copy()

    def head_world(self, up=0.17):
        """The middle of the face, in world space (call after pose + a depsgraph update, or use head_point())."""
        return self.head_mesh.matrix_world @ Vector((HD / 2, 0, HH * 0.47 - HH / 2 + up * 0))

    def _set_rot(self, o, q):
        e = _q_to_euler(q, self._prev.get(o))
        self._prev[o] = e
        o.rotation_euler = e

    def arm(self, side, target, pole=None):
        """Place the hand at `target` (torso space, metres at adult scale) with the elbow toward `pole` (torso space dir)."""
        sg = 1 if side == "L" else -1
        S = Vector((0, sg * SH_Y, SH_Z))
        T = Vector(target)
        L1, L2 = UARM, FARM + HAND * 0.5
        dvec = T - S
        d = max(abs(L1 - L2) + 1e-3, min(L1 + L2 - 1e-4, dvec.length))
        dirn = dvec.normalized() if dvec.length > 1e-6 else Vector((0, 0, -1))
        cos_a = (L1 * L1 + d * d - L2 * L2) / (2 * L1 * d)
        a = math.acos(max(-1.0, min(1.0, cos_a)))
        cos_t = (L1 * L1 + L2 * L2 - d * d) / (2 * L1 * L2)
        bend = math.pi - math.acos(max(-1.0, min(1.0, cos_t)))
        pole = Vector(pole) if pole is not None else Vector((-0.35, sg * 0.9, -0.2))      # elbows back and out by default
        n_ax = dirn.cross(pole)
        if n_ax.length < 1e-5:
            n_ax = dirn.cross(Vector((0, sg, 0)))
        n_ax.normalize()
        # the upper arm leans away from the line to the hand by `a`, toward the pole side
        u = (Quaternion(n_ax, a) @ dirn).normalized()
        E = S + u * L1
        f = (T - E)
        f_perp = f - u * f.dot(u)
        xl = f_perp.normalized() if f_perp.length > 1e-5 else (pole - u * pole.dot(u)).normalized()
        zl = -u
        yl = zl.cross(xl).normalized()
        xl = yl.cross(zl).normalized()
        M = Matrix((xl, yl, zl)).transposed()
        self._set_rot(self.sh[side], M.to_quaternion())
        self._set_rot(self.el[side], Quaternion((0, 1, 0), -bend))

    def pose(self, p, face=None):
        """p: {x, y, z, yaw, hip (bob m), lean, twist, side, nod, turn, tilt (deg), handL/handR (torso-space targets), poleL/poleR,
        legL/legR (fwd, out, knee) deg, head_s}"""
        g = p.get
        self.root.location = (g("x", 0.0), g("y", 0.0), g("z", 0.0))
        self.root.rotation_euler = (0, 0, math.radians(g("yaw", 0.0)))
        self.hip.location = (0, 0, LEG + g("hip", 0.0))
        post = self.s.get("posture", 0.0)
        self.hip.rotation_euler = (0, math.radians(g("pelvis", 0.0)), 0)
        self.torso.rotation_euler = (math.radians(g("side", 0.0)), math.radians(g("lean", 0.0) + post * 60), math.radians(g("twist", 0.0)))
        self.neck.rotation_euler = (0, math.radians(-post * 40), 0)
        self.head.rotation_euler = (math.radians(g("tilt", 0.0)), math.radians(g("nod", 0.0)), math.radians(g("turn", 0.0)))
        hs = g("head_s", 1.0)
        self.head.scale = (self.head_s / self.body_s * hs,) * 3
        for side, sg in (("L", 1), ("R", -1)):
            tgt = g("hand" + side) or (0.02, sg * (SH_Y + 0.03), SH_Z - UARM - FARM - HAND * 0.5 + 0.01)
            self.arm(side, tgt, g("pole" + side))
            fwd, out, knee = g("leg" + side, (0.0, 0.0, 0.0))
            self.th[side].rotation_euler = (math.radians(sg * out), math.radians(-fwd), 0)
            self.kn[side].rotation_euler = (0, math.radians(knee), 0)
        if face:
            self.set_face(face)

    def set_face(self, f):
        for layer in LAYERS:
            if layer in f:
                k = f[layer]
                idx = _FJ[layer].index(k) if isinstance(k, str) else int(k)
                self.head_mesh["fj_" + layer] = float(idx)

    def face_props(self, B):
        """Register the face indices with the Baker (call once in build)."""
        for layer in LAYERS:
            B.prop(self.head_mesh, '["fj_%s"]' % layer)

    def parts(self):
        return [o for o in bpy.data.objects if o.name.startswith(self.name + "_")]


def rest_hand(side, dz=0.0, dx=0.02, dy=0.03):
    sg = 1 if side == "L" else -1
    return (dx, sg * (SH_Y + dy), SH_Z - UARM - FARM - HAND * 0.5 + 0.01 + dz)


def constant_faces(cast):
    """After C.bake: make the face-index keys CONSTANT (an index must never be blended between two cells)."""
    from bpy_extras import anim_utils
    for a in cast:
        ad = a.head_mesh.animation_data
        if not (ad and ad.action):
            continue
        cb = anim_utils.action_ensure_channelbag_for_slot(ad.action, ad.action_slot)
        for fc in cb.fcurves:
            if fc.data_path.startswith('["fj_'):
                for kp in fc.keyframe_points:
                    kp.interpolation = "CONSTANT"
