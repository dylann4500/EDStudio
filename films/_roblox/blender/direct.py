"""Directing helpers for the blocky film: eased pose keys, expression presets, blinks, mouth flaps, camera moves.

    import direct as D
    rosie = D.Actor(av, talk=["b2", "b4", "b6", "b8"], seed=2)
    p = D.PK(t, [(0.0, D.SIT), (0.4, dict(D.SIT, lean=8, handR=(0.3, -0.2, 0.55)))])     # eased pose keys
    rosie.play(T, p, D.FK(t, [(0, "bossy"), (0.8, "smug")]), look=None)            # pose + face + blink + talk + idle life
    D.camera(cam, t, [(0, pos0, tgt0, 50), (1.6, pos1, tgt1, 55)], fstop=2.0, focus=rosie.face(), shake=0.4, T=T)

Everything is deterministic: idle life and handheld drift use anim.vnoise on the FILM clock (T), so a character's
breathing continues across cuts.
"""
import math

import bpy
from mathutils import Vector

import anim as A
import blocky as BK
import perf as PF

# ───────────────────────────── expressions ─────────────────────────────
EXPR = {
    "neutral": dict(brows="neutral", eyes="open", mouth="flat", fx="none"),
    "content": dict(brows="soft", eyes="open", mouth="small", fx="none"),
    "happy": dict(brows="up", eyes="happy", mouth="grin", fx="none"),
    "smile": dict(brows="neutral", eyes="open", mouth="smile", fx="none"),
    "beam": dict(brows="up", eyes="happy", mouth="laugh", fx="blush"),
    "laugh": dict(brows="up", eyes="squint", mouth="laugh", fx="none"),
    "smug": dict(brows="smug", eyes="half", mouth="smirk", fx="none"),
    "bossy": dict(brows="angry", eyes="half", mouth="flat", fx="none"),
    "glare": dict(brows="angry", eyes="open", mouth="pout", fx="none"),
    "outraged": dict(brows="angry", eyes="wide", mouth="shout", fx="none"),
    "eager": dict(brows="up", eyes="wide", mouth="grin", fx="none"),
    "shock": dict(brows="up", eyes="wide", mouth="o", fx="none"),
    "gasp": dict(brows="worried", eyes="wide", mouth="gasp", fx="none"),
    "deadpan": dict(brows="flat", eyes="half", mouth="flat", fx="none"),
    "dreamy": dict(brows="soft", eyes="look_up", mouth="small", fx="none"),
    "wonder": dict(brows="up", eyes="teary", mouth="o", fx="none"),
    "determined": dict(brows="angry", eyes="open", mouth="flat", fx="none"),
    "nervous": dict(brows="worried", eyes="open", mouth="wobble", fx="sweat"),
    "sheepish": dict(brows="worried", eyes="look_down", mouth="smile", fx="blush"),
    "tender": dict(brows="soft", eyes="soft", mouth="small", fx="none"),
    "love": dict(brows="soft", eyes="happy", mouth="smile", fx="blush"),
    "sad": dict(brows="sad", eyes="sad", mouth="frown", fx="none"),
    "teary": dict(brows="sad", eyes="teary", mouth="wobble", fx="tear_well"),
    "cry": dict(brows="sad", eyes="closed_sad", mouth="cry_open", fx="tear_a"),
    "weep": dict(brows="sad", eyes="sad", mouth="wobble", fx="tear_a"),
    "grief": dict(brows="sad", eyes="look_down", mouth="frown", fx="tear_well"),
    "brave": dict(brows="sad", eyes="soft", mouth="small", fx="tear_well"),
    "laugh_cry": dict(brows="sad", eyes="happy", mouth="smile", fx="tear_a"),
    "tired": dict(brows="flat", eyes="half", mouth="small", fx="none"),
    "weak_smile": dict(brows="sad", eyes="soft", mouth="small", fx="none"),
    "asleep": dict(brows="soft", eyes="closed", mouth="small", fx="none"),
    "wince": dict(brows="angry", eyes="squint", mouth="talk_e", fx="none"),
    "scream": dict(brows="worried", eyes="squint", mouth="shout", fx="none"),
    "puzzled": dict(brows="smug", eyes="open", mouth="pout", fx="none"),
    "shy": dict(brows="soft", eyes="look_down", mouth="small", fx="blush"),
    "proud": dict(brows="up", eyes="half", mouth="smile", fx="none"),
}
BLINKABLE = {"open", "wide", "half", "sad", "soft", "teary", "look_up", "look_down"}
CLOSED_MOUTH = {"grin": "smile", "laugh": "smile", "shout": "flat", "cry_open": "wobble", "o": "small", "gasp": "small", "talk_e": "flat",
                "open": "flat", "talk_o": "flat"}


def FK(t, keys):
    """The expression held at t: keys [(t0, name or dict)], each held until the next."""
    cur = keys[0][1]
    for k in keys:
        if t >= k[0] - 1e-6:
            cur = k[1]
    return dict(EXPR[cur]) if isinstance(cur, str) else dict(cur)


# ───────────────────────────── poses ─────────────────────────────
SL, SR = BK.rest_hand("L"), BK.rest_hand("R")
DEF = dict(x=0.0, y=0.0, z=0.0, yaw=0.0, hip=0.0, pelvis=0.0, lean=0.0, twist=0.0, side=0.0, nod=0.0, turn=0.0, tilt=0.0, head_s=1.0,
           handL=SL, handR=SR, poleL=(-0.35, 0.9, -0.2), poleR=(-0.35, -0.9, -0.2), legL=(0.0, 0.0, 0.0), legR=(0.0, 0.0, 0.0))


def seat_hip(seat_z, s):
    """Hip offset (local units) that puts a rig of body scale s on a seat at world height seat_z (thighs level)."""
    return seat_z / s - BK.LEG + 0.15


def SIT(seat_z, s, **kw):
    d = dict(hip=seat_hip(seat_z, s), legL=(88.0, 4.0, 86.0), legR=(88.0, -4.0, 86.0), lean=4.0)
    d.update(kw)
    return d


def merged(p):
    d = dict(DEF)
    d.update(p)
    return d


def _mix(a, b, u):
    if isinstance(a, (tuple, list)):
        return tuple(x + (y - x) * u for x, y in zip(a, b))
    return a + (b - a) * u


def PK(t, keys, ease=A.smoother):
    """Eased pose keys: [(t, pose)] (each pose merged over DEF); between keys every field is blended. A key may carry a
    blend length: (t, pose, dur) = the change starts at t and lands at t + dur (default: from the previous key's time)."""
    ks = []
    for k in keys:
        ks.append((k[0], merged(k[1]), k[2] if len(k) > 2 else None))
    if t <= ks[0][0]:
        return dict(ks[0][1])
    for i in range(1, len(ks)):
        t1, p1, dur = ks[i]
        t0, p0 = ks[i - 1][0], ks[i - 1][1]
        start = t1 if dur is not None else t0
        end = t1 + dur if dur is not None else t1
        if t < start:
            return dict(p0)
        if t <= end:
            u = ease((t - start) / max(1e-6, end - start))
            return {k: _mix(p0[k], p1[k], u) for k in p0}
    return dict(ks[-1][1])


def add(p, **kw):
    """p plus offsets (numbers add, tuples add componentwise)."""
    q = dict(p)
    for k, v in kw.items():
        if k in q and isinstance(v, (tuple, list)):
            q[k] = tuple(a + b for a, b in zip(q[k], v))
        else:
            q[k] = q.get(k, 0.0) + v if not isinstance(v, (tuple, list)) else v
    return q


def walk(p, dist, stride=0.62, amount=1.0, run=False):
    """A walk cycle driven by the distance travelled (m, in the rig's own units): legs swing, arms counter-swing,
    the hips bob. amount 0..1 fades it in and out."""
    ph = 2 * math.pi * dist / (stride * 2)
    a = amount * (34 if run else 26)
    s = math.sin(ph)
    q = dict(p)
    q["legL"] = (s * a, 0.0, max(0.0, -math.cos(ph)) * a * 1.3 + 4 * amount)
    q["legR"] = (-s * a, 0.0, max(0.0, math.cos(ph)) * a * 1.3 + 4 * amount)
    q["hip"] = p.get("hip", 0.0) + amount * (0.018 * abs(math.cos(ph)) - 0.012)
    sw = amount * (0.13 if run else 0.10) * s
    q["handL"] = tuple(a_ + b_ for a_, b_ in zip(p.get("handL", SL), (-sw, 0.0, abs(sw) * 0.25)))
    q["handR"] = tuple(a_ + b_ for a_, b_ in zip(p.get("handR", SR), (sw, 0.0, abs(sw) * 0.25)))
    q["twist"] = p.get("twist", 0.0) + amount * 3.0 * s
    q["lean"] = p.get("lean", 0.0) + amount * (6.0 if run else 2.0)
    return q


# ───────────────────────────── actors ─────────────────────────────

class Actor:
    def __init__(self, av, talk=(), seed=0, blink_every=(2.2, 4.8)):
        self.av = av
        self.talk = PF.Talk(list(talk)) if talk else None
        self.seed = seed
        self.blink_every = blink_every

    def play(self, T, pose, face, life=1.0, blink=True, talk=True, look=None):
        """Pose + face for film second T. life scales the idle motion (breathing, head drift)."""
        p = dict(pose)
        sd = self.seed
        if life:
            br = math.sin(2 * math.pi * PF.breath(T, 0.26, sd))
            p["lean"] = p.get("lean", 0.0) + life * 0.9 * br
            p["hip"] = p.get("hip", 0.0) + life * 0.004 * br
            p["turn"] = p.get("turn", 0.0) + life * 3.0 * PF.drift(T, sd + 11, speed=0.31)
            p["nod"] = p.get("nod", 0.0) + life * 2.0 * PF.drift(T, sd + 23, speed=0.27)
            p["tilt"] = p.get("tilt", 0.0) + life * 1.6 * PF.drift(T, sd + 37, speed=0.22)
        f = dict(face)
        speaking = 0.0
        if talk and self.talk is not None:
            v = self.talk(T)
            if self.talk.speaking(T, pad=0.05):
                speaking = v
                base = f.get("mouth", "flat")
                if v < 0.12:
                    f["mouth"] = CLOSED_MOUTH.get(base, base)
                else:
                    k = int((T * 7.3 + sd) % 3)
                    if base in ("cry_open", "wobble"):
                        f["mouth"] = "cry_open" if v > 0.35 else "wobble"
                    elif base in ("shout",) or f.get("brows") == "angry" and v > 0.5:
                        f["mouth"] = "shout" if v > 0.45 else "talk_e"
                    elif base in ("laugh", "grin") and v > 0.45:
                        f["mouth"] = "laugh"
                    elif v > 0.5:
                        f["mouth"] = "open"
                    else:
                        f["mouth"] = ("talk_o", "talk_e", "open")[k] if v > 0.3 else ("talk_o", "talk_e", "talk_o")[k]
                # talking moves the head a little
                p["nod"] = p.get("nod", 0.0) + 3.5 * v * math.sin(T * 9.0 + sd)
                p["tilt"] = p.get("tilt", 0.0) + 1.5 * v * math.sin(T * 5.3 + sd)
        if blink and f.get("eyes") in BLINKABLE:
            if PF.blink(T, sd, self.blink_every) > 0.5:
                f["eyes"] = "closed"
        fx = f.get("fx", "none")
        if fx in ("tear_a", "blush_tear_a") and int(T / 0.16) % 2:
            f["fx"] = fx.replace("_a", "_b")
        self.av.pose(p, face=f)
        return p

    def face_point(self, up=0.0):
        """World point at the middle of the face (needs a view-layer update after posing)."""
        m = self.av.head_mesh.matrix_world
        return m @ Vector((BK.HD / 2, 0.0, -0.01 + up))

    def hand_point(self, side):
        el = self.av.el[side]
        return el.matrix_world @ Vector((0, 0, -BK.FARM - BK.HAND * 0.5))


def update():
    bpy.context.view_layer.update()


# ───────────────────────────── camera ─────────────────────────────

def ease_keys(t, keys, ease=A.smoother):
    if t <= keys[0][0]:
        return keys[0]
    for a, b in zip(keys, keys[1:]):
        if t <= b[0]:
            u = ease((t - a[0]) / max(1e-6, b[0] - a[0]))
            return tuple([t] + [_mix(x, y, u) if x is not None and y is not None else (x if x is not None else y) for x, y in zip(a[1:], b[1:])])
    return keys[-1]


def camera(cam, t, keys, fstop=2.8, focus=None, shake=0.25, T=0.0, seed=0, roll=0.0):
    """keys = [(t, pos, target, lens)]: smoothly eased between keys (a shot that keeps moving = keys spanning the whole
    shot). shake = handheld drift in cm (tiny, organic, the film clock). focus = a world point (default: target)."""
    _, pos, tgt, lens = ease_keys(t, keys)
    pos, tgt = Vector(pos), Vector(tgt)
    if shake:
        s = shake * 0.01
        pos += Vector((PF.drift(T, seed + 101, speed=0.45), PF.drift(T, seed + 131, speed=0.41), PF.drift(T, seed + 151, speed=0.38))) * s
        tgt += Vector((PF.drift(T, seed + 171, speed=0.35), PF.drift(T, seed + 191, speed=0.33), PF.drift(T, seed + 211, speed=0.37))) * s * 1.4
    from core import cam_set
    cam_set(cam, tuple(pos), tuple(tgt), lens=lens, fstop=fstop, focus=tuple(focus) if focus is not None else None, roll=roll)
    return pos, tgt


def orbit(center, radius, height, ang_deg, tgt_dz=0.0):
    """A camera position on a circle round center (angle 0 = on +X, in front of a character facing +X)."""
    a = math.radians(ang_deg)
    c = Vector(center)
    return (c.x + radius * math.cos(a), c.y + radius * math.sin(a), c.z + height), (c.x, c.y, c.z + tgt_dz)


def aim_head(head, yaw_deg, target):
    """(turn, nod) in degrees that point a head at `target` from `head` (world points) for a body at yaw_deg."""
    d = Vector(target) - Vector(head)
    yaw = math.degrees(math.atan2(d.y, d.x)) - yaw_deg
    yaw = (yaw + 180) % 360 - 180
    nod = -math.degrees(math.atan2(d.z, max(1e-6, math.hypot(d.x, d.y))))
    return yaw, nod
