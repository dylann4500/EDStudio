#!/usr/bin/env python3
"""Cue sheet for 090 (Scribe lane, "No AI??", Vex UGC dupe #3: a phone POV in a lecture hall) -> cues.json.
python3 -I videos/090-vex-no-ai/make_cues.py   then   python3 -I audio/synth.py 090-vex-no-ai
Times come from story.json with the SAME clock as shots.js (K).

Sound identity: a phone recording in a lecture hall, NO music (user rule for the dupes; the reference's soundtrack is a commercial
song we do not use): room tone, chalk on the board while she writes NO AI, the classmate's keys, Scribe's pen faintly, a click on
Download PDF, one small chime on the score. Vex's voice comes from the front of the hall (narrate.py cast fx "far")."""
import json, os

HERE = os.path.dirname(os.path.abspath(__file__))
story = json.load(open(os.path.join(HERE, 'story.json')))
B, D = story['beats'], story['duration']
norm = lambda w: ''.join(c for c in w.lower() if c.isalnum())
def W(beat, word, n=1): return [w[1] for w in B[beat]['w'] if w[0] == norm(word)][n - 1]
K = dict(onLaptop=4.5, toScribe=5.15, write0=5.6, write1=9.45, click=9.95, cut=W('score', 'perfect') - 0.15)

ev = []
def e(t, sound, gain, pan=0.0, **args):
    d = {"t": round(t, 3), "sound": sound, "gain_db": gain, "pan": pan}
    if args: d["args"] = args
    ev.append(d)
e(0.1, "chalk_write", -21, -0.1, dur=1.1, strokes=3); e(1.25, "chalk_write", -19, -0.1, dur=1.05, strokes=3)   # the A and the I
t = K['onLaptop'] + 0.15
while t < K['click'] - 0.5: e(t, "keyboard_type", -25, 0.1, dur=0.9, rate=10.0); t += 1.25
t = K['write0'] + 0.1
while t < K['write1'] - 0.3: e(t, "pen_scribble", -31, 0.2, dur=0.5); t += 0.55
e(K['toScribe'], "pop", -27, 0.1, pitch=1.3)
e(K['click'], "latch_click", -20, 0.15, kind="close", bright=1.3)
e(K['cut'] + 0.1, "gold_chime", -24, 0.0, notes=[77, 81, 84], spacing=0.07, vel=0.26, dur=0.7)

amb = [{"sound": "room_tone", "t0": 0.0, "t1": D, "fade_in": 0.1, "fade_out": 0.3, "gain_db": -33, "seed": 901},
       {"sound": "lamp_hum", "t0": 0.0, "t1": D, "fade_in": 0.1, "fade_out": 0.3, "gain_db": -44, "seed": 902}]
cues = {
    "title": "090 - No AI?? (Vex UGC dupe #3, a phone POV in a lecture hall; no music: room tone, chalk, keys + Fish 'Mommy' from the front of the hall)",
    "duration": D, "target_lufs": -14.0, "limiter_ceiling_dbtp": -1.5, "end_fade": [D - 0.25, D],
    "stem_gain_db": {"music": -11.0, "sfx": 2.5, "amb": 5.0, "voice": 0.0},
    "stem_dynamics": {"music": {"limit_dbfs": -6.0, "lim_win": 0.015}, "sfx": {"comp_thr_dbfs": -14.0, "ratio": 2.5, "win": 0.004, "limit_dbfs": -5.0},
                      "voice": {"comp_thr_dbfs": -12.0, "ratio": 1.8, "win": 0.01, "limit_dbfs": -2.0}},
    "sfx_lowpass_hz": 5200,
    "voice": {"file": "voice.wav", "gain_db": 0.0, "duck_db": -8.0, "amb_duck_db": -4.0, "presence_db": 0.0, "hp": 70},
    "shots": [0.0, K['onLaptop'], K['cut'], D],
    "music": {"gain_db": 0.0, "reverb_db": -14.0, "pad_db": 0.0, "pad_reverb_db": -6.0, "mallet_db": 0.0, "drums_db": 0.0, "instrument": "pluck", "end": D,
              "chords": [[0.0, "C"]], "sections": [], "melody": [], "mallet_melody": [], "pad": [], "drums": [], "drum_patterns": []},
    "ambience": amb, "events": sorted(ev, key=lambda x: x["t"]),
}
json.dump(cues, open(os.path.join(HERE, 'cues.json'), 'w'), indent=1)
print(f"cues.json: {len(ev)} events, {len(amb)} beds")
