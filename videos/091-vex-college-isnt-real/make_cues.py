#!/usr/bin/env python3
"""Cue sheet for 091 (Scribe lane, "college literally isn't real anymore", Vex UGC dupe #5, smooth render) -> cues.json.
python3 -I videos/091-vex-college-isnt-real/make_cues.py   then   python3 -I audio/synth.py 091-vex-college-isnt-real
Sound identity: the reference is the room's own sound (a professor talking, a hall), no music. Ours: room tone + lamp hum, other
students' keys, the tinny leak of a slot machine from Kyle's headphones (tiny chimes), the pen on the Scribe page when the lens is on
it, one click on Download PDF. Vex's voice comes from the front of the hall (narrate.py cast fx "far")."""
import json, os

HERE = os.path.dirname(os.path.abspath(__file__))
story = json.load(open(os.path.join(HERE, 'story.json')))
B, D = story['beats'], story['duration']
norm = lambda w: ''.join(c for c in w.lower() if c.isalnum())
def W(beat, word, n=1): return [w[1] for w in B[beat]['w'] if w[0] == norm(word)][n - 1]
K = dict(b=W('lec', 'easy') - 0.12, c=W('eyes', 'talking') - 0.1, d=W('due', 'tonight') + 0.2, write0=1.3, write1=W('due', 'handwritten') + 0.1, click=W('due', 'only') + 0.15)

ev = []
def e(t, sound, gain, pan=0.0, **args):
    d = {"t": round(t, 3), "sound": sound, "gain_db": gain, "pan": pan}
    if args: d["args"] = args
    ev.append(d)
words = [(w['t0'], w['t1']) for w in story['words']]
free = lambda t, d: all(t + d < a - 0.08 or t > b + 0.12 for a, b in words)
t = 0.12
while t < D - 0.7:                                                                                              # the room typing, in the gaps between her words
    if free(t, 0.45): e(t, "keyboard_type", -26, 0.35 if int(t * 10) % 2 else -0.4, dur=0.45, rate=9.0); t += 0.7
    else: t += 0.1
t = 0.9; i = 0
while t < K['d'] - 0.3:                                                                                         # his slots, leaking from the headphones
    e(t, "gold_chime", -33 if t < K['b'] else -30, -0.2, notes=[88 + (i % 3) * 2, 93, 96], spacing=0.05, vel=0.16, dur=0.3); t += 2.3; i += 1
for c in (K['b'], K['c'], K['d']): e(c, "flash_swish", -31, 0.0, dur=0.2, peak=0.5)                             # the pinch-zooms
t = K['c'] + 0.2
while t < K['write1'] - 0.3: e(t, "pen_scribble", -29 if t < K['d'] else -26, 0.1, dur=0.5); t += 0.55         # the page writing itself
e(K['write1'] + 0.1, "gold_chime", -27, 0.1, notes=[81, 86], spacing=0.07, vel=0.2, dur=0.45)
e(K['click'], "latch_click", -20, 0.1, kind="close", bright=1.3)

amb = [{"sound": "room_tone", "t0": 0.0, "t1": D, "fade_in": 0.1, "fade_out": 0.3, "gain_db": -33, "seed": 901},
       {"sound": "lamp_hum", "t0": 0.0, "t1": D, "fade_in": 0.1, "fade_out": 0.3, "gain_db": -44, "seed": 902}]
cues = {
    "title": "091 - college literally isn't real anymore (Vex UGC dupe #5, a phone in the row behind; no music: room tone, keys, a slot machine leaking from headphones + Fish 'Mommy' from the front of the hall)",
    "duration": D, "target_lufs": -14.0, "limiter_ceiling_dbtp": -1.5, "end_fade": [D - 0.25, D],
    "stem_gain_db": {"music": -11.0, "sfx": 2.5, "amb": 5.0, "voice": 0.0},
    "stem_dynamics": {"music": {"limit_dbfs": -6.0, "lim_win": 0.015}, "sfx": {"comp_thr_dbfs": -14.0, "ratio": 2.5, "win": 0.004, "limit_dbfs": -5.0},
                      "voice": {"comp_thr_dbfs": -12.0, "ratio": 1.8, "win": 0.01, "limit_dbfs": -2.0}},
    "sfx_lowpass_hz": 5200,
    "voice": {"file": "voice.wav", "gain_db": 0.0, "duck_db": -8.0, "amb_duck_db": -4.0, "presence_db": 0.0, "hp": 70},
    "shots": [0.0, K['b'], K['c'], K['d'], D],
    "music": {"gain_db": 0.0, "reverb_db": -14.0, "pad_db": 0.0, "pad_reverb_db": -6.0, "mallet_db": 0.0, "drums_db": 0.0, "instrument": "pluck", "end": D,
              "chords": [[0.0, "C"]], "sections": [], "melody": [], "mallet_melody": [], "pad": [], "drums": [], "drum_patterns": []},
    "ambience": amb, "events": sorted(ev, key=lambda x: x["t"]),
}
json.dump(cues, open(os.path.join(HERE, 'cues.json'), 'w'), indent=1)
print(f"cues.json: {len(ev)} events, {len(amb)} beds")
