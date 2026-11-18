#!/usr/bin/env python3
"""Cue sheet for 093 (Scribe lane, "Why is calc so hard", Vex UGC dupe #6, smooth render) -> cues.json.
python3 -I videos/093-vex-tutor-roast/make_cues.py   then   python3 -I audio/synth.py 093-vex-tutor-roast
Sound identity: the reference is the creator's own sound (her crying, the app's tutor talking), no music. Ours: the gremlin's sobs
and sniffles + her flies, Vex's voice on the call, the app sliding up, the pen writing the page, a snot bubble popping."""
import json, os

HERE = os.path.dirname(os.path.abspath(__file__))
story = json.load(open(os.path.join(HERE, 'story.json')))
B, D = story['beats'], story['duration']
norm = lambda w: ''.join(c for c in w.lower() if c.isalnum())
def W(beat, word, n=1): return [w[1] for w in B[beat]['w'] if w[0] == norm(word)][n - 1]
T = dict(ha=W('laugh', 'ha'), scribes=W('scribe', 'scribes'), done=W('done', 'done'), inW=W('done', 'in'), tell=W('done', 'tell'))
K = dict(phone=T['ha'] - 1.3, open=T['scribes'] - 0.15, w0=T['scribes'] + 0.45, w1=T['done'] - 0.05, selfie2=T['inW'] - 0.15, pop=T['tell'] + 0.75)
words = [(w['t0'], w['t1']) for w in story['words']]
free = lambda t, d: all(t + d < a - 0.06 or t > b + 0.1 for a, b in words)

ev = []
def e(t, sound, gain, pan=0.0, **args):
    d = {"t": round(t, 3), "sound": sound, "gain_db": gain, "pan": pan}
    if args: d["args"] = args
    ev.append(d)
# her sobs + sniffles, in the gaps between Vex's words (the two selfie shots)
for (a, b) in ((0.08, K['phone'] - 0.1), (K['selfie2'] + 0.1, K['pop'] - 0.3)):
    t = a; i = 0
    while t < b: e(t, "whimper", -21 if free(t, 0.4) else -27, -0.1, pitch=0.62 + 0.06 * (i % 3), dur=0.42); i += 1; t += 0.7
e(K['phone'], "pop", -30, 0.0, pitch=1.7); e(K['selfie2'], "pop", -30, 0.0, pitch=1.7)
e(K['open'], "flash_swish", -27, 0.0, dur=0.3, peak=0.5)                                   # Scribe slides up over the call
t = K['w0'] + 0.1
while t < K['w1'] - 0.3:
    if free(t, 0.45): e(t, "pen_scribble", -25, 0.0, dur=0.45); t += 0.5
    else: t += 0.08
e(K['w1'] + 0.05, "gold_chime", -26, 0.0, notes=[81, 86], spacing=0.07, vel=0.2, dur=0.45)
e(K['pop'], "pop", -19, 0.0, pitch=0.8)                                                    # the snot bubble

amb = [{"sound": "room_tone", "t0": 0.0, "t1": D, "fade_in": 0.1, "fade_out": 0.4, "gain_db": -36, "seed": 931},
       {"sound": "buzz", "t0": 0.0, "t1": K['phone'], "fade_in": 0.1, "fade_out": 0.1, "gain_db": -30, "pan": -0.2, "seed": 932, "args": {"rate": 190.0}},
       {"sound": "buzz", "t0": K['selfie2'], "t1": D, "fade_in": 0.1, "fade_out": 0.4, "gain_db": -30, "pan": -0.2, "seed": 933, "args": {"rate": 190.0}}]
cues = {
    "title": "093 - why is calc so hard (Vex UGC dupe #6: a crying selfie, a video call with Vex, Scribe; no music: sobs, flies, the pen + Fish 'Mommy' clean takes)",
    "duration": D, "target_lufs": -14.0, "limiter_ceiling_dbtp": -1.5, "end_fade": [D - 0.3, D],
    "stem_gain_db": {"music": -11.0, "sfx": 2.5, "amb": 5.0, "voice": 0.0},
    "stem_dynamics": {"music": {"limit_dbfs": -6.0, "lim_win": 0.015}, "sfx": {"comp_thr_dbfs": -14.0, "ratio": 2.5, "win": 0.004, "limit_dbfs": -5.0},
                      "voice": {"comp_thr_dbfs": -12.0, "ratio": 1.8, "win": 0.01, "limit_dbfs": -2.0}},
    "sfx_lowpass_hz": 5200,
    "voice": {"file": "voice.wav", "gain_db": 0.0, "duck_db": -8.0, "amb_duck_db": -5.0, "presence_db": 0.0, "hp": 70},
    "shots": [0.0, K['phone'], K['selfie2'], D],
    "music": {"gain_db": 0.0, "reverb_db": -14.0, "pad_db": 0.0, "pad_reverb_db": -6.0, "mallet_db": 0.0, "drums_db": 0.0, "instrument": "pluck", "end": D,
              "chords": [[0.0, "C"]], "sections": [], "melody": [], "mallet_melody": [], "pad": [], "drums": [], "drum_patterns": []},
    "ambience": amb, "events": sorted(ev, key=lambda x: x["t"]),
}
json.dump(cues, open(os.path.join(HERE, 'cues.json'), 'w'), indent=1)
print(f"cues.json: {len(ev)} events, {len(amb)} beds")
