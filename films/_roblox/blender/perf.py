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

# the film's processed voice takes, one <line id>.wav each (FILM_VOICE points elsewhere, e.g. at another cut's takes)
VOICE = os.environ.get("FILM_VOICE") or os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), "sound", "voice")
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
                it = tl.L(lid)                       # an echo line plays a clip of another take (edit.json: src + clip)
                self.spans.append((it.get("src", lid), t0, t1, it.get("clip", [0.0])[0]))
        self.gain = gain

    def __call__(self, T):
        for lid, t0, t1, off in self.spans:
            if t0 - 0.05 <= T <= t1 + 0.12:
                e, rate = _envelope(lid)
                k = (T - t0 + off + 0.035) * rate          # the mouth leads the sound by a hair
                i = int(k)
                if i < 0 or i >= len(e) - 1:
                    return 0.0
                f = k - i
                v = e[i] * (1 - f) + e[i + 1] * f
                return clamp(((v - 0.10) / 0.75) ** 0.8 * self.gain if v > 0.10 else 0.0)
        return 0.0

    def speaking(self, T, pad=0.25):
        return any(t0 - pad <= T <= t1 + pad for _, t0, t1, _o in self.spans)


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
