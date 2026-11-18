#!/usr/bin/env python3
"""Cue sheet for 092 (Scribe lane, "The hardest question on this year's SAT", Vex UGC dupe #5) -> cues.json.
python3 -I videos/092-vex-hardest-sat/make_cues.py   then   python3 -I audio/synth.py 092-vex-hardest-sat
Times come from story.json with the SAME anchors as shots.js (T and the phone's clock A).

Sound identity: a creator's desk video, NO music (user rule for the dupes): her voice and only the foley the picture shows: a
shutter and two screen taps on her phone, Scribe's pen faintly, her own pen on the paper in bursts, one small chime on the answer."""
import json, os

HERE = os.path.dirname(os.path.abspath(__file__))
story = json.load(open(os.path.join(HERE, 'story.json')))
B, D = story['beats'], story['duration']
norm = lambda w: ''.join(c for c in w.lower() if c.isalnum())
def W(beat, word, n=1): return [w[1] for w in B[beat]['w'] if w[0] == norm(word)][n - 1]
T = dict(ifW=W('read', 'if'), dont=W('stuck', 'dont'), open=W('snap', 'open'), and1=W('snap', 'and'), snap=W('snap', 'snap'), question=W('snap', 'question'),
         it=W('cook', 'it'), solves=W('cook', 'solves'), handwriting=W('cook', 'handwriting'), heres=W('explain', 'heres'), baby=W('explain', 'baby'),
         four1=W('explain', 'four'), squared=W('explain', 'squared'), so1=W('explain', 'so'), x2=W('explain', 'x', 2), dividing=W('explain', 'dividing'),
         exponents=W('explain', 'exponents'), two3=W('explain', 'two', 4), y1=W('explain', 'y'), and2=W('explain', 'and'), ten=W('explain', 'ten'),
         so2=W('explain', 'so', 2), tenth=W('explain', 'tenth'), stuck=W('cta', 'stuck'))
A = dict(camTap=T['and1'] - 0.1, shutter=T['snap'] + 0.3, keepTap=T['question'] + 0.35)
CUTS = [T['ifW'] - 0.12, T['dont'] - 0.12, T['open'] - 0.1, T['it'] - 0.1, T['heres'] - 0.1, T['stuck'] - 0.12]

ev = []
def e(t, sound, gain, pan=0.0, **args):
    d = {"t": round(t, 3), "sound": sound, "gain_db": gain, "pan": pan}
    if args: d["args"] = args
    ev.append(d)
def scribble(t0, t1, gain=-26, pan=0.1):   # user, Nov 18: "tone down the writing sound a tiny bit" (was -22)
    t = t0
    while t < t1 - 0.15: e(t, "pen_scribble", gain, pan, dur=min(0.5, t1 - t)); t += 0.5
for c in CUTS: e(c, "pop", -30, 0.0, pitch=1.7)
e(0.05, "pop", -23, 0.0, pitch=1.2)
e(A['camTap'], "latch_click", -22, 0.1, kind="close", bright=1.3); e(A['shutter'], "shutter", -19, 0.1); e(A['keepTap'], "latch_click", -21, 0.1, kind="close", bright=1.3)
scribble(T['solves'], T['handwriting'] + 0.7, -32, 0.0)
for t in (T['heres'] + 0.35, T['baby'] + 0.15): e(t, "knock", -30, 0.15, pitch=1.9)
for a, b in ((T['four1'] - 0.05, T['squared'] + 0.6), (T['so1'] + 0.1, T['x2'] + 0.7), (T['dividing'], T['exponents'] + 0.9), (T['two3'], T['y1'] + 0.5), (T['so2'] - 0.3, T['tenth'])): scribble(a, b)
e(T['and2'] + 0.25, "pen_scribble", -26, 0.1, dur=0.6); e(T['tenth'] + 0.02, "pen_scribble", -25, 0.1, dur=0.4)
e(T['tenth'] + 0.4, "gold_chime", -25, 0.0, notes=[77, 81, 84], spacing=0.07, vel=0.24, dur=0.6)
e(T['stuck'] - 0.07, "pop", -24, 0.0, pitch=1.2)

amb = [{"sound": "room_tone", "t0": 0.0, "t1": D, "fade_in": 0.2, "fade_out": 0.5, "gain_db": -38, "seed": 921}]
cues = {
    "title": "092 - the hardest question on this year's SAT (Vex UGC dupe #5 at her desk, no music: voice + foley + Fish 'Mommy' clean)",
    "duration": D, "target_lufs": -14.0, "limiter_ceiling_dbtp": -1.5, "end_fade": [D - 0.3, D],
    "stem_gain_db": {"music": -11.0, "sfx": 2.5, "amb": 5.0, "voice": 0.0},
    "stem_dynamics": {"music": {"limit_dbfs": -6.0, "lim_win": 0.015}, "sfx": {"comp_thr_dbfs": -14.0, "ratio": 2.5, "win": 0.004, "limit_dbfs": -5.0},
                      "voice": {"comp_thr_dbfs": -12.0, "ratio": 1.8, "win": 0.01, "limit_dbfs": -2.0}},
    "sfx_lowpass_hz": 5200,
    "voice": {"file": "voice.wav", "gain_db": 0.0, "duck_db": -8.0, "amb_duck_db": -5.0, "presence_db": 0.0, "hp": 70},
    "shots": [B[b]['t0'] for b in story['order']] + [D],
    "music": {"gain_db": 0.0, "reverb_db": -14.0, "pad_db": 0.0, "pad_reverb_db": -6.0, "mallet_db": 0.0, "drums_db": 0.0, "instrument": "pluck", "end": D,
              "chords": [[0.0, "C"]], "sections": [], "melody": [], "mallet_melody": [], "pad": [], "drums": [], "drum_patterns": []},
    "ambience": amb, "events": sorted(ev, key=lambda x: x["t"]),
}
json.dump(cues, open(os.path.join(HERE, 'cues.json'), 'w'), indent=1)
print(f"cues.json: {len(ev)} events, {len(amb)} beds")
