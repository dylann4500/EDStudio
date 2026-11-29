#!/usr/bin/env python3
"""Cue sheet for 094 (Scribe lane, "Doing homework like I'm listening to juicy gossip", Vex UGC dupe #6, cut 2) -> cues.json.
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
END = lambda b: B[b]['w'][-1][2]
T = dict(wait1=W('wait', 'wait'), scribe=W('ask', 'scribe'), rewrite=W('ask', 'rewrite'), okay=W('tea', 'okay'), heres=W('tea', 'heres'), tea=W('tea', 'tea'), nuc=W('nucleus', 'nucleus'),
         she1=W('nucleus', 'she'), place=W('nucleus', 'place'), dna=W('nucleus', 'dna'), tells=W('nucleus', 'tells'), mito=W('mito', 'mitochondria'), work=W('mito', 'work'),
         keeping=W('mito', 'keeping'), alive=W('mito', 'alive'), ribo=W('ribo', 'ribosomes'), inW=W('ribo', 'in'), day=W('ribo', 'day'), because2=W('ribo', 'because'),
         done=W('done', 'done'), your=W('done', 'your'), mommy=W('done', 'mommy'))
CUT1, CUT1B, CUT, CUT3 = T['scribe'] - 0.12, T['heres'] - 0.12, T['inW'] - 0.12, T['mommy'] - 0.14
SEND, PAGE_END, PDF_TAP = END('draw') + 0.1, T['done'] + 0.3, T['your'] + 0.1
on_screen = lambda t: CUT1 <= t < CUT1B or CUT <= t < CUT3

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
# typing the follow-up (the laptop is in the shot now), then Enter
rnd = random.Random(94); t = T['rewrite'] - 0.15
while t < SEND - 0.4: e(t, "latch_click", -29 + rnd.uniform(-2, 1.5), 0.0, kind="close", bright=1.5); t += rnd.uniform(0.1, 0.2)
e(SEND, "latch_click", -23, 0.0, kind="close", bright=1.1)
# Scribe's pen on the screen: barely there while the lens is on her, a little clearer when the screen is in the shot
PAGE = [(SEND + 0.55, SEND + 1.1), (T['heres'] - 0.05, T['tea'] + 0.6), (T['tea'] + 0.65, T['nuc'] + 0.75), (T['nuc'] + 0.8, T['place'] + 0.7), (T['dna'] - 0.35, T['tells'] + 0.4),
        (T['mito'] - 0.05, T['alive'] + 0.5), (T['ribo'] - 0.15, T['inW'] - 0.05), (T['inW'] + 0.1, T['day'] + 0.45), (T['because2'] - 0.1, PAGE_END)]
for a, b in PAGE: scribble(a, b, -31 if on_screen((a + b) / 2) else -37, 0.0 if on_screen((a + b) / 2) else 0.25)
# her own pen on her page
scribble(T['keeping'] + 0.55, T['ribo'] - 0.05, -27, 0.1); scribble(T['ribo'] + 0.05, CUT + 0.05, -27, 0.1)
e(PDF_TAP, "latch_click", -23, 0.0, kind="close", bright=1.3); e(PDF_TAP + 0.3, "gold_chime", -26, 0.0, notes=[77, 81, 84], spacing=0.07, vel=0.24, dur=0.6)
for c in (CUT1, CUT1B, CUT, CUT3): e(c, "pop", -30, 0.0, pitch=1.7)
e(CUT + 0.07, "pop", -25, 0.0, pitch=1.2)

amb = [{"sound": "room_tone", "t0": 0.0, "t1": D, "fade_in": 0.2, "fade_out": 0.5, "gain_db": -38, "seed": 941}]
cues = {
    "title": "094 - doing homework like I'm listening to juicy gossip, cut 2 (Vex UGC dupe #6 at her desk, no music: voice + foley + Fish 'Mommy' clean)",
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
