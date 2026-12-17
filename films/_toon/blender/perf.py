"""Performance helpers shared by every set: lip sync from the recorded voices, blinks, breathing, small life.

    import perf as PF
    talk = PF.Talk(["m1", "m3", "m6"])         # the on-screen lines this character speaks (ids from sound/lines.json)
    talk(T)                                     # mouth openness 0..1 at film second T (from the voice's loudness)
    PF.blink(T, seed)                           # 0..1 eyelid closure: a blink every 2.5-5 s, deterministic
    PF.breath(T, rate)                          # breathing phase 0..1

All times are on the FILM clock (timeline.film_t0(shot) + t). Nothing random: renders repeat exactly.
"""
import math
import os
import wave

import numpy as np

import timeline as tl
from anim import clamp, rnd, vnoise

VOICE = os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), "sound", "voice")
_ENV = {}


def _envelope(lid, rate=96):
    """Loudness of a processed line at `rate` samples a second, normalised so its loud syllables are ~1."""
    if lid in _ENV:
        return _ENV[lid]
    w = wave.open(os.path.join(VOICE, lid + ".wav"))
    n, sr, sw = w.getnframes(), w.getframerate(), w.getsampwidth()
    raw = w.readframes(n)
    w.close()
    if sw == 3:
        b = np.frombuffer(raw, dtype=np.uint8).reshape(-1, 3)
        x = (b[:, 0].astype(np.int32) | (b[:, 1].astype(np.int32) << 8) | (b[:, 2].astype(np.int32) << 16))
        x = np.where(x & 0x800000, x - 0x1000000, x) / 8388608.0
    else:
        x = np.frombuffer(raw, dtype=np.int16) / 32768.0
    hop = sr // rate
    m = len(x) // hop
    e = np.sqrt(np.mean(x[:m * hop].reshape(m, hop) ** 2, axis=1))
    ref = np.percentile(e[e > 0.004], 90) if np.any(e > 0.004) else 1.0
    e = np.clip(e / max(ref, 1e-4), 0, 1.4)
    # attack fast, release a little slower (a mouth closes more slowly than a sound stops)
    out = np.zeros_like(e)
    v = 0.0
    for i, u in enumerate(e):
        v = v + (u - v) * (0.65 if u > v else 0.28)
        out[i] = v
    _ENV[lid] = (out, rate)
    return _ENV[lid]


class Talk:
    def __init__(self, ids, gain=1.0):
        self.spans = []
        for lid, t0, t1, words in tl.lines():
            if lid in ids:
                self.spans.append((lid, t0, t1))
        self.gain = gain

    def __call__(self, T):
        for lid, t0, t1 in self.spans:
            if t0 - 0.05 <= T <= t1 + 0.12:
                e, rate = _envelope(lid)
                k = (T - t0 + 0.035) * rate          # the mouth leads the sound by a hair
                i = int(k)
                if i < 0 or i >= len(e) - 1:
                    return 0.0
                f = k - i
                v = e[i] * (1 - f) + e[i + 1] * f
                return clamp(((v - 0.10) / 0.75) ** 0.8 * self.gain if v > 0.10 else 0.0)
        return 0.0

    def word_at(self, T):
        """(word text, t0, t1) of this speaker's word at film second T, or None."""
        for lid, t0, t1 in self.spans:
            if t0 - 0.05 <= T <= t1 + 0.12:
                ws = tl.L(lid)["words"]
                for k, w in enumerate(ws):
                    nxt = ws[k + 1][0] if k + 1 < len(ws) else w[1] + 0.1
                    if w[0] - 0.04 <= T < max(w[1], min(nxt, w[1] + 0.25)):
                        return w[2], w[0], w[1]
        return None

    def mouth(self, T):
        """(talk 0..1, vis {shape: w}) for P["talk"], P["vis"]: the mouth's openness from the voice and its SHAPE from the
        syllable being said (o/u/w round it, e/i/y widen it, a opens it; m/b/p close it at the start of a word)."""
        v = self(T)
        w = self.word_at(T)
        if not w or v <= 0:
            return v, None
        text, w0, w1 = w
        lw = "".join(c for c in text.lower() if c.isalpha())
        groups, cur = [], ""
        for c in lw:
            if c in "aeiouy":
                cur += c
            elif cur:
                groups.append(cur)
                cur = ""
        if cur:
            groups.append(cur)
        if lw[:1] in ("m", "b", "p") and T < w0 + 0.055:
            v *= 0.15                                   # lips together for the m / b / p
        if not groups:
            return v, None
        k = int(clamp((T - w0) / max(w1 - w0, 0.05), 0.0, 0.999) * len(groups))
        g = groups[k]
        if "o" in g or "u" in g or (lw[k:k + 1] == "w"):
            vis = {"o": 0.62, "open": 0.38}
        elif g[0] in "eiy":
            vis = {"open": 0.50, "grin": 0.50}
        else:
            vis = {"open": 0.88, "o": 0.12}
        return v, vis

    def accent(self, T, up=0.07, down=0.38):
        """0..1 beats on the stressed words (long words, the first of a sentence, ? and !): drive a nod, a brow lift,
        a hand beat. Sum it into head pitch (0.05-0.09 rad), brow_lift (0.03-0.05), a hand's position (2-4 cm)."""
        best = 0.0
        for lid, t0, t1 in self.spans:
            if not (t0 - 0.1 <= T <= t1 + 0.6):
                continue
            ws = tl.L(lid)["words"]
            for k, w in enumerate(ws):
                txt = w[2]
                core = "".join(c for c in txt if c.isalpha())
                strong = len(core) >= 5 or txt[-1:] in "?!" or k == 0 or (k > 0 and ws[k - 1][2][-1:] in ".?!,")
                if not strong:
                    continue
                d = T - (w[0] - 0.05)
                if 0 <= d < up:
                    best = max(best, d / up)
                elif up <= d < up + down:
                    best = max(best, 1 - (d - up) / down)
        return best

    def speaking(self, T, pad=0.25):
        return any(t0 - pad <= T <= t1 + pad for _, t0, t1 in self.spans)


def blink(T, seed=0, every=(2.4, 5.2), extra=()):
    """Eyelid closure 0..1. Blinks at deterministic intervals, plus at the film seconds in `extra` (cuts, turns)."""
    times = list(extra)
    t, k = -3.0, 0
    while t < tl.DURATION + 5:
        t += every[0] + (every[1] - every[0]) * rnd(k, seed)
        times.append(t)
        k += 1
    v = 0.0
    for b in times:
        d = T - b
        if -0.01 <= d <= 0.20:
            # close in 0.06 s, hold 0.03 s, open in 0.11 s
            v = max(v, clamp(d / 0.06) if d < 0.06 else (1.0 if d < 0.09 else 1.0 - clamp((d - 0.09) / 0.11)))
    return v


def breath(T, rate=0.24, seed=0):
    return (T * rate + 0.37 * seed) % 1.0


def drift(T, seed, amp=1.0, speed=0.35):
    """Slow organic wander -1..1 (for head sway, gaze drift)."""
    return amp * (2 * vnoise(T * speed, seed) - 1)


def ease_keys(T, keys):
    """Smoothly interpolated value from [(t, value), ...] (smoothstep between keys, held outside)."""
    if T <= keys[0][0]:
        return keys[0][1]
    for (t0, a), (t1, b) in zip(keys, keys[1:]):
        if T <= t1:
            u = (T - t0) / max(t1 - t0, 1e-6)
            u = u * u * (3 - 2 * u)
            if isinstance(a, dict):
                ks = set(a) | set(b)
                return {k: a.get(k, 0.0) * (1 - u) + b.get(k, 0.0) * u for k in ks}
            if isinstance(a, (tuple, list)):
                return tuple(x * (1 - u) + y * u for x, y in zip(a, b))
            return a * (1 - u) + b * u
    return keys[-1][1]


# ───────────────────────────── life: nobody is ever a statue ─────────────────────────────

def saccade(T, seed, every=(0.7, 1.9), amp=(0.035, 0.022)):
    """Eye darts: the gaze holds, then jumps (in 0.05 s) to a new nearby point, like real eyes. Add to P["gaze"]."""
    t, k, prev, cur = -2.0, 0, (0.0, 0.0), (0.0, 0.0)
    tj = -2.0
    while t <= T:
        prev = cur
        cur = (amp[0] * (2 * rnd(2 * k, seed) - 1), amp[1] * (2 * rnd(2 * k + 1, seed) - 1))
        tj = t
        t += every[0] + (every[1] - every[0]) * rnd(k, seed + 7)
        k += 1
    u = clamp((T - tj) / 0.05)
    return (prev[0] + (cur[0] - prev[0]) * u, prev[1] + (cur[1] - prev[1]) * u)


def life(T, seed, k=1.0):
    """Small, constant, organic motion for a body at rest: a head that wanders, a torso that sways, weight that shifts.
    Returns additions: P["head"] += life["head"] (tuple add), P["side"], P["twist"], P["hipx"] +=. k scales it (0.5 calm,
    1 normal, 2 agitated)."""
    hy = 0.035 * drift(T, seed + 1, speed=0.42) + 0.012 * drift(T, seed + 4, speed=1.3)
    hp = 0.025 * drift(T, seed + 2, speed=0.38) + 0.010 * drift(T, seed + 5, speed=1.1)
    hr = 0.025 * drift(T, seed + 3, speed=0.33)
    return {"head": (k * hy, k * hp, k * hr), "side": k * 0.018 * drift(T, seed + 6, speed=0.25),
            "twist": k * 0.03 * drift(T, seed + 8, speed=0.22), "hipx": k * 0.008 * drift(T, seed + 9, speed=0.2)}


def add_life(P, T, seed, k=1.0):
    """life() folded into a pose dict in place."""
    L = life(T, seed, k)
    h = P.get("head", (0.0, 0.0, 0.0))
    P["head"] = tuple(a + b for a, b in zip(h, L["head"]))
    for key in ("side", "twist", "hipx"):
        P[key] = P.get(key, 0.0) + L[key]
    g = P.get("gaze", (0.0, 0.0))
    sg = saccade(T, seed + 11)
    P["gaze"] = (g[0] + sg[0], g[1] + sg[1])
    return P


def handheld(T, seed, amp=1.0):
    """A camera operator's hands: (position offset, target offset) in metres, slow and small. amp 1 = a calm hold,
    2-3 = an unsettled scene (fear, the bad morning). Add both to the camera position and its aim point.
    Dec 13, the director on the rebuilt shop: "a little bit too much camera movement… lots of small side top side /
    camera shaking… tone it down" (and keep the film solemn): 0.4x the size, ~0.6x the speed, and amp above 1 is
    compressed (amp 3 now = 0.8 of the old calm hold). Deliberate moves (pushes, arcs, crash zooms) are untouched."""
    k = 0.4 * (amp if amp <= 1.0 else 1.0 + 0.5 * (amp - 1.0))
    p = (0.004 * drift(T, seed, speed=0.3), 0.004 * drift(T, seed + 1, speed=0.27), 0.003 * drift(T, seed + 2, speed=0.33))
    q = (0.006 * drift(T, seed + 3, speed=0.36), 0.006 * drift(T, seed + 4, speed=0.3), 0.005 * drift(T, seed + 5, speed=0.39))
    return tuple(k * v for v in p), tuple(k * v for v in q)


def crash(T, t0, dur=0.18):
    """A crash zoom: 0 before t0, overshoots past 1 and settles (multiply the lens change by it)."""
    from anim import back_out
    return back_out((T - t0) / dur, 2.2) if T > t0 else 0.0


# ───────────────────────────── faces: a shared vocabulary of feelings ─────────────────────────────
# Each is {"eyes", "brows", "mouth"} (+ "blush", "head_sq", "brows_L", "brows_R" sometimes). face(name, k) scales the
# feeling (k 0..1, 1.2 to push it); mix(a, b, u) blends two; with_face(P, F) writes one into a pose. Push expressions
# FURTHER than feels safe: these faces are small on a phone.
FACES = {
    "neutral":  dict(eyes={"open": 1.0}, brows={"neutral": 1.0}, mouth={"flat": 0.7}),
    "polite":   dict(eyes={"open": 1.0}, brows={"up": 0.25}, mouth={"smile": 0.45}),
    "smile":    dict(eyes={"open": 0.7, "happy": 0.15}, brows={"up": 0.3}, mouth={"smile": 1.0}),
    "happy":    dict(eyes={"happy": 0.75}, brows={"up": 0.55}, mouth={"grin": 0.9}, blush=0.3),
    "laugh":    dict(eyes={"happy": 1.0}, brows={"up": 0.7}, mouth={"laugh": 1.0}, blush=0.5),
    "giggle":   dict(eyes={"happy": 0.85}, brows={"up": 0.4, "worried": 0.2}, mouth={"grin": 0.7, "laugh": 0.3}, blush=0.45),
    "tender":   dict(eyes={"half": 0.35, "happy": 0.25}, brows={"up": 0.25, "worried": 0.25}, mouth={"smile": 0.85}),
    "dreamy":   dict(eyes={"half": 0.45, "happy": 0.3}, brows={"up": 0.45}, mouth={"smile": 1.0}, blush=0.6),
    "love":     dict(eyes={"happy": 0.6, "half": 0.2}, brows={"up": 0.5, "worried": 0.2}, mouth={"smile": 1.0}, blush=1.0),
    "tease":    dict(eyes={"half": 0.45, "squint": 0.2}, brows={"neutral": 0.6}, brows_L={"arch": 1.0}, mouth={"smirk": 1.0}, blush=0.2),
    "sly":      dict(eyes={"half": 0.6}, brows={"neutral": 0.5}, brows_R={"arch": 0.9}, mouth={"smirk_l": 0.9}),
    "bored":    dict(eyes={"half": 0.8}, brows={"neutral": 1.0, "sad": 0.2}, mouth={"flat": 1.0}),
    "nervous":  dict(eyes={"wide": 0.4}, brows={"worried": 0.7}, mouth={"wobble": 0.7, "smile": 0.3}, blush=0.4),
    "hopeful":  dict(eyes={"wide": 0.5}, brows={"worried": 0.5, "up": 0.4}, mouth={"smile": 0.5, "wobble": 0.4}),
    "surprise": dict(eyes={"wide": 1.0}, brows={"up": 1.0}, mouth={"o": 0.8}, head_sq=-0.06),
    "shock":    dict(eyes={"pop": 1.0, "tiny": 0.0}, brows={"up": 1.0}, mouth={"gasp": 1.0}, head_sq=-0.12, blush=-0.3),
    "aghast":   dict(eyes={"tiny": 1.0}, brows={"up": 0.6, "worried": 0.5}, mouth={"scream": 0.8}, head_sq=-0.10, blush=-0.4),
    "fear":     dict(eyes={"tiny": 0.85, "wide": 0.15}, brows={"worried": 1.0}, mouth={"scream": 0.85, "wobble": 0.15}, blush=-0.5),
    "confused": dict(eyes={"squint": 0.35, "open": 0.6}, brows={"neutral": 0.4}, brows_L={"furrow": 0.9}, brows_R={"arch": 0.7},
                     mouth={"flat": 0.6, "pout": 0.3}),
    "blank":    dict(eyes={"open": 1.0}, brows={"neutral": 1.0}, mouth={"flat": 0.5}, blush=-0.3),
    "sad":      dict(eyes={"sad": 0.8}, brows={"sad": 0.6, "worried": 0.4}, mouth={"frown": 0.7}),
    "hurt":     dict(eyes={"sad": 0.5, "half": 0.3}, brows={"worried": 0.9}, mouth={"wobble": 0.8}, blush=-0.2),
    "cry":      dict(eyes={"sad": 0.7, "half": 0.2}, brows={"worried": 1.0}, mouth={"wobble": 1.0}, blush=0.5),
    "cry_happy": dict(eyes={"happy": 0.7}, brows={"worried": 0.8}, mouth={"grin": 0.7, "wobble": 0.3}, blush=0.7),
    "holding":  dict(eyes={"half": 0.3, "sad": 0.3}, brows={"furrow": 0.5, "worried": 0.4}, mouth={"smile": 0.4, "wobble": 0.4}),
    "angry":    dict(eyes={"angry": 0.9}, brows={"angry": 1.0}, mouth={"frown": 0.8}, blush=0.3),
    "focused":  dict(eyes={"squint": 0.4}, brows={"furrow": 0.7}, mouth={"flat": 0.6, "pout": 0.3}),
}


def face(name, k=1.0):
    """A named feeling at strength k (0..1.3)."""
    F = FACES[name]
    out = {}
    for part in ("eyes", "brows", "mouth", "brows_L", "brows_R"):
        if part in F:
            out[part] = {n: w * k for n, w in F[part].items()}
    if k < 1:                                         # weaker feelings lean back toward a resting face, not toward nothing
        rest = FACES["neutral"]
        for part in ("eyes", "brows", "mouth"):
            for n, w in rest[part].items():
                out.setdefault(part, {})
                out[part][n] = out[part].get(n, 0.0) + w * (1 - k)
    for key in ("blush", "head_sq"):
        if key in F:
            out[key] = F[key] * k
    return out


def mix(a, b, u):
    """Blend two faces (dicts from face()): u = 0 is a, 1 is b."""
    u = clamp(u)
    out = {}
    for part in ("eyes", "brows", "mouth", "brows_L", "brows_R"):
        A, B_ = a.get(part), b.get(part)
        if A is None and B_ is None:
            continue
        if part in ("brows_L", "brows_R"):
            A = A if A is not None else a.get("brows", {})
            B_ = B_ if B_ is not None else b.get("brows", {})
        A, B_ = A or {}, B_ or {}
        out[part] = {n: A.get(n, 0.0) * (1 - u) + B_.get(n, 0.0) * u for n in set(A) | set(B_)}
    for key in ("blush", "head_sq"):
        out[key] = a.get(key, 0.0) * (1 - u) + b.get(key, 0.0) * u
    return out


def with_face(P, F):
    """Write a face into a pose dict (replacing eyes / brows / mouth; blush and head_sq added)."""
    for part in ("eyes", "brows", "mouth", "brows_L", "brows_R"):
        if part in F:
            P[part] = dict(F[part])
        elif part in ("brows_L", "brows_R"):
            P.pop(part, None)
    for key in ("blush", "head_sq"):
        if key in F:
            P[key] = P.get(key, 0.0) + F[key]
    return P


def react(T, t0, dur=0.28):
    """0 before t0, then rises to 1 with a small overshoot: the moment a reaction lands (use it as the mix u)."""
    from anim import back_out
    return clamp(back_out((T - t0) / dur, 1.6), 0.0, 1.15) if T > t0 else 0.0
