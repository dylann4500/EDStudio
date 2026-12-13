"""A walk for the toon cast: feet that plant on the floor (no sliding), a hip bob, swinging arms.

    w = Walk(Path([(x0, y0), (x1, y1), ...], round_=8), t0=1.0, t1=3.4, stride=0.17)
    P.update(w.at(t))          # pos, yaw, bob, foot_L, foot_R, toe_L, toe_R, swing (-1..1), moving
    hand targets: walk_hands(P, swing) adds the arm swing to resting hands

Distance along the path eases in and out between t0 and t1 (a person starts and stops). Each foot is planted for 60 % of
the cycle at fixed points along the path (left at 2nL, right at (2n+1)L); in swing it travels to the next plant with a
small lift. When the walk is over the feet step together under the hips.
"""
import math

from mathutils import Vector

from anim import clamp, smooth

ANKLE = 0.075          # the ankle target's height above the floor (toon.py's rest)
FOOT_Y = 0.080         # half the stance width


def _ease(u, a=0.18):
    """Distance fraction for time fraction u: accelerate over the first a, steady, decelerate over the last a."""
    u = clamp(u)
    v = 1.0 / (1.0 - a)                           # top speed (fraction per unit time) with linear ramps of length a
    if u < a:
        return 0.5 * v * u * u / a
    if u > 1 - a:
        w = 1 - u
        return 1.0 - 0.5 * v * w * w / a
    return 0.5 * v * a + v * (u - a)


class Walk:
    def __init__(self, path, t0, t1, stride=0.17, s0=0.0, s1=None, lift=0.045, bob=0.012):
        self.p, self.t0, self.t1, self.L = path, t0, t1, stride
        self.s0 = s0
        self.s1 = path.length if s1 is None else s1
        self.lift, self.bobh = lift, bob

    def s(self, t):
        return self.s0 + (self.s1 - self.s0) * _ease((t - self.t0) / max(1e-6, self.t1 - self.t0))

    def _ground(self, d, sg):
        """World point of a foot planted at distance d (sg = +1 left, -1 right of the walking direction)."""
        d = clamp(d, 0.0, self.p.length)
        (x, y, _), yaw = self.p.at(d)
        return Vector((x - sg * FOOT_Y * math.sin(yaw), y + sg * FOOT_Y * math.cos(yaw), 0.0))

    def _foot(self, s, sg, off):
        """(world point, lift 0..1, phase) for one foot at body distance s. off = 0 (left) or L (right)."""
        L = self.L
        n = math.floor((s - off + 0.6 * L) / (2 * L))
        d_n = off + 2 * L * n
        if s <= d_n + 0.6 * L:                         # stance (planted)
            return self._ground(d_n, sg), 0.0, 0.0
        u = (s - (d_n + 0.6 * L)) / (0.8 * L)           # swing: to the next plant
        u = clamp(u)
        a, b = self._ground(d_n, sg), self._ground(d_n + 2 * L, sg)
        k = smooth(u)
        return a.lerp(b, k), math.sin(math.pi * u), u

    def at(self, t):
        s = self.s(t)
        (x, y, _), yaw = self.p.at(s)
        root = Vector((x, y, 0.0))
        moving = self.t0 < t < self.t1
        out = {"pos": (x, y), "yaw": yaw, "moving": moving}
        # settle: after the walk the feet come together under the hips, before it they start from there
        settle = clamp((t - self.t1) / 0.28) if t > self.t1 else 0.0
        cs, sn = math.cos(-yaw), math.sin(-yaw)
        swing_amt = 0.0
        for side, sg, off in (("L", 1, 0.0), ("R", -1, self.L)):
            w, lift, u = self._foot(s, sg, off)
            loc = w - root
            loc = Vector((cs * loc.x - sn * loc.y, sn * loc.x + cs * loc.y, ANKLE + self.lift * lift * (1 - settle)))
            rest = Vector((0.0, sg * FOOT_Y, ANKLE))
            if t <= self.t0:
                loc = rest
            loc = loc.lerp(rest, smooth(settle))
            out["foot_" + side] = tuple(loc)
            out["toe_" + side] = -0.35 * lift * (1 - settle)        # the toe lifts in swing
        # the arm swing follows the opposite leg; the hips bob twice a cycle
        ph = (s - self.s0) / (2 * self.L) * 2 * math.pi
        run = clamp((t - self.t0) / 0.3) * (1 - settle) if t > self.t0 else 0.0
        out["swing"] = math.sin(ph) * run
        out["bob"] = -self.bobh * (0.5 + 0.5 * math.cos(2 * ph)) * run
        out["twist"] = 0.06 * math.sin(ph) * run
        return out


def walk_hands(P, swing, rest_L=(0.02, 0.17, 0.12), rest_R=(0.02, -0.17, 0.12), amp=0.09):
    """Resting hands at the sides, swung forward/back by the walk (left arm forward when the right leg is)."""
    P.setdefault("hand_L", (rest_L[0] - amp * swing, rest_L[1], rest_L[2]))
    P.setdefault("hand_R", (rest_R[0] + amp * swing, rest_R[1], rest_R[2]))
    return P
