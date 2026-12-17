"""Shared acting/camera helpers for the smaller sets (bedroom, shop, hospital, funeral, travel, north).
A set does `import stage as SG; SG.S = S` and fills S.av, S.A (actors), S.cam, S.fill before using them."""
import math

import bpy
from mathutils import Euler, Matrix, Vector

import anim as A
import blocky as BK
import core as C
import direct as D

S = None
V = Vector


def add(key, spec, talk=(), seed=0):
    av = BK.Avatar(spec, key)
    S.av[key] = av
    S.A[key] = D.Actor(av, talk=list(talk), seed=seed)
    S.cast.append(av)
    return av


def E(name, **kw):
    d = dict(D.EXPR[name])
    d.update(kw)
    return d


def bs(key):
    return S.av[key].body_s


def sit(key, seat, **kw):
    d = D.SIT(seat, bs(key), lean=6.0)
    d.update(kw)
    return d


def to_torso(key, pose, world):
    av = S.av[key]
    av.pose(pose)
    bpy.context.view_layer.update()
    return tuple(av.torso.matrix_world.inverted() @ Vector(world))


def reach(key, pose, side, world, pole=None):
    q = dict(pose)
    q["hand" + side] = to_torso(key, q, world)
    if pole:
        q["pole" + side] = pole
    return q


def play(key, T, pose, face, **kw):
    f = D.EXPR[face] if isinstance(face, str) else face
    return S.A[key].play(T, pose, f, **kw)


def face(key, up=0.0):
    bpy.context.view_layer.update()
    return S.A[key].face_point(up)


def hand(key, side):
    bpy.context.view_layer.update()
    return S.A[key].hand_point(side)


def look(key, pose, target):
    s = bs(key)
    hz = pose.get("z", 0.0) + (BK.LEG + pose.get("hip", 0.0)) * s + (BK.TH + 0.2) * s
    head = Vector((pose.get("x", 0.0), pose.get("y", 0.0), hz))
    tr, nd = D.aim_head(head, pose.get("yaw", 0.0), target)
    q = dict(pose)
    q["turn"] = q.get("turn", 0.0) + max(-70, min(70, tr))
    q["nod"] = q.get("nod", 0.0) + max(-35, min(35, nd))
    return q


def stick(obj, key, local, rot=(0, 0, 0)):
    av = S.av[key]
    M = av.torso.matrix_world @ Matrix.Translation(local)
    loc, q, _ = M.decompose()
    obj.location = loc
    obj.rotation_euler = (q.to_matrix() @ Euler(rot).to_matrix()).to_euler("XYZ")


def on_head(obj, key, local, rot=(0, 0, 0)):
    hm = S.av[key].head_mesh
    M = hm.matrix_world @ Matrix.Translation(local)
    loc, q, _ = M.decompose()
    obj.location = loc
    obj.rotation_euler = (q.to_matrix() @ Euler(rot).to_matrix()).to_euler("XYZ")


def in_hand(obj, key, side, off=(0, 0, 0), rot=(0, 0, 0)):
    av = S.av[key]
    loc, q, _ = av.el[side].matrix_world.decompose()
    obj.location = Vector(hand(key, side)) + q @ Vector(off)
    obj.rotation_euler = (q.to_matrix() @ Euler(rot).to_matrix()).to_euler("XYZ")


def hold_jar(key, pose, c=(0.42, 0.0, 0.22), spread=None):
    import props
    s = bs(key)
    w = (props.JAR_R / s) + (spread if spread is not None else 0.07)
    q = dict(pose)
    q["handL"] = (c[0], c[1] + w, c[2])
    q["handR"] = (c[0], c[1] - w, c[2])
    q["poleL"] = (0.0, 0.9, -0.5)
    q["poleR"] = (0.0, -0.9, -0.5)
    return q


def place_jar(jar, key, c=(0.42, 0.0, 0.22), rot=(0, 0, 0)):
    import props
    stick(jar.g, key, (c[0], c[1], c[2] - (props.JAR_H / 2) / bs(key)), rot=rot)


def put(obj, pos, yaw=0.0, rot=None):
    obj.location = tuple(pos)
    obj.rotation_euler = rot if rot is not None else (0, 0, math.radians(yaw))


def cam(t, keys, fstop=2.8, focus=None, shake=0.35, T=0.0, seed=0, roll=0.0):
    return D.camera(S.cam, t, keys, fstop=fstop, focus=focus, shake=shake, T=T, seed=seed, roll=roll)


def kick(t, t0, amt=1.0):
    return amt * 3.0 * A.pulse(t, t0, 0.02, 0.25)


def fill(target, power, side=0.35, up=0.3):
    if power <= 0:
        S.fill.data.energy = 0.0
        return
    p = S.cam.location
    d = (Vector(target) - p)
    right = d.cross(Vector((0, 0, 1))).normalized()
    S.fill.location = p + d.normalized() * 0.3 + right * side + Vector((0, 0, up))
    C.aim(S.fill, tuple(S.fill.location), tuple(target))
    S.fill.data.energy = power


def lie(key, x, y, z, yaw_deg, back=True, roll=0.0):
    """After play(): lay the avatar down. back=True = on its back (front up), head toward -X turned by yaw; z = height of
    the body's centre line (the root/feet end)."""
    av = S.av[key]
    av.root.rotation_euler = (math.radians(roll), -math.pi / 2 if back else math.pi / 2, math.radians(yaw_deg))
    av.root.location = (x, y, z)


def make_fill(name="sfill"):
    f = C.area(name, 0.0, 0.8, (0, 0, 2), (0, 0, 0), color=C.kelvin(4200))
    f.visible_camera = False
    f.visible_glossy = False
    return f


def park_all():
    for av in S.cast:
        av.root.location = C.PARK
        av.root.rotation_euler = (0, 0, 0)
