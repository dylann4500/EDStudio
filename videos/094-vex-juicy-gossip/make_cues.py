#!/usr/bin/env python3
"""Cue sheet for 094 (Scribe lane, "Studying like I'm listening to juicy gossip", Vex UGC dupe #6) -> cues.json.
python3 -I videos/094-vex-juicy-gossip/make_cues.py   then   python3 -I audio/synth.py 094-vex-juicy-gossip
Times come from story.json with the SAME anchors as shots.js (T, CUT, SEND and the two writing schedules).

Sound identity: a creator's desk video, NO music (user rule for the dupes): her voice and only the foley the picture shows: her pen
tapping the page while she reads, laptop keys while she types the follow-up, Scribe's pen very faintly, her own pen on the page."""
import json, os, random

HERE = os.path.dirname(os.path.abspath(__file__))
story = json.load(open(os.path.join(HERE, 'story.json')))
B, D = story['beats'], story['duration']
norm = lambda w: ''.join(c for c in w.lower() if c.isalnum())
def W(beat, word, n=1): return [w[1] for w in B[beat]['w'] if w[0] == norm(word)][n - 1]
T = dict(wait1=W('wait', 'wait'), scribe=W('ask', 'scribe'), see=W('draw', 'see'), okay=W('tea', 'okay'), tea=W('tea', 'tea'), nuc=W('nucleus', 'nucleus'), she1=W('nucleus', 'she'),
         place=W('nucleus', 'place'), dna=W('nucleus', 'dna'), makes=W('nucleus', 'makes'), mito=W('mito', 'mitochondria'), work=W('mito', 'work'), keeping=W('mito', 'keeping'),
         alive=W('mito', 'alive'), guys=W('ribo', 'guys'), ribo=W('ribo', 'ribosomes'), inW=W('ribo', 'in'), day=W('ribo', 'day'), golgi=W('golgi', 'golgi'), in2=W('golgi', 'in'),
         packages=W('golgi', 'packages'), up=W('golgi', 'up'))
CUT, SEND = T['inW'] - 0.12, T['see'] + 0.62

ev = []
def e(t, sound, gain, pan=0.0, **args):
    d = {"t": round(t, 3), "sound": sound, "gain_db": gain, "pan": pan}
    if args: d["args"] = args
    ev.append(d)
def scribble(t0, t1, gain, pan=0.1):
    t = t0
    while t < t1 - 0.15: e(t, "pen_scribble", gain, pan, dur=min(0.5, t1 - t)); t += 0.5
# her pen taps the page while she reads the dry answer (shots.js idle: the tip touches down at t = k*pi/3.4)
k = 1
while k * 3.14159 / 3.4 < T['wait1'] - 0.1: e(k * 3.14159 / 3.4, "knock", -33, -0.1, pitch=2.3); k += 1
# typing the follow-up, then Enter
rnd = random.Random(94); t = T['scribe'] + 0.75
while t < SEND - 0.25: e(t, "latch_click", -33 + rnd.uniform(-2, 1.5), 0.3, kind="close", bright=1.5); t += rnd.uniform(0.11, 0.24)
e(SEND, "latch_click", -26, 0.3, kind="close", bright=1.1)
# Scribe's pen on the screen: barely there off screen, a little clearer once the screen is in the shot
PAGE = [(T['okay'] + 0.15, T['tea'] + 0.6), (T['tea'] + 0.65, T['nuc'] + 0.75), (T['nuc'] + 0.8, T['place'] + 0.7), (T['dna'] - 0.35, T['makes'] + 0.55),
        (T['mito'] - 0.05, T['alive'] + 0.5), (T['guys'], T['ribo'] + 0.85), (T['inW'] + 0.1, T['day'] + 0.45), (T['golgi'] - 0.1, T['in2'] + 0.4), (T['packages'] - 0.1, T['up'] + 0.55)]
for a, b in PAGE: scribble(a, b, -37 if b < CUT else -31, 0.25 if b < CUT else 0.0)
# her own pen on her page
scribble(T['keeping'] + 0.25, T['guys'] + 0.1, -27, 0.1); scribble(T['guys'] + 0.2, CUT + 0.05, -27, 0.1)
e(CUT, "pop", -30, 0.0, pitch=1.7); e(CUT + 0.07, "pop", -25, 0.0, pitch=1.2)

amb = [{"sound": "room_tone", "t0": 0.0, "t1": D, "fade_in": 0.2, "fade_out": 0.5, "gain_db": -38, "seed": 941}]
cues = {
    "title": "094 - studying like I'm listening to juicy gossip (Vex UGC dupe #6 at her desk, no music: voice + foley + Fish 'Mommy' clean)",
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
