#!/usr/bin/env python3
"""Cue sheet for 088 (Scribe lane, "Which one are you?", Vex UGC dupe #2, smooth render) -> cues.json.
python3 -I videos/088-vex-which-one-are-you/make_cues.py   then   python3 -I audio/synth.py 088-vex-which-one-are-you
Every time comes from story.json (the narration's word times) with the SAME anchors as shots.js (T and the app clock A).

Sound identity: a UGC dupe with NO music (user, Nov 17, on 087: "remove the music"): Vex's voice and only the foley the picture
shows: the gremlin's pencil scratching and her flies (left), Vex's steps, the phone's shutter and taps, the pen writing the page
on screen, a pencil snapping, a forehead meeting a table. No synth score."""
import json, os

HERE = os.path.dirname(os.path.abspath(__file__))
story = json.load(open(os.path.join(HERE, 'story.json')))
B, D = story['beats'], story['duration']
norm = lambda w: ''.join(c for c in w.lower() if c.isalnum())
def W(beat, word, n=1): return [w[1] for w in B[beat]['w'] if w[0] == norm(word)][n - 1]

T = dict(noB=B['no']['t0'], without=W('no', 'without'), doing=W('no', 'doing'), meB=B['me']['t0'], mommy1=W('me', 'mommy'), snapB=B['snap']['t0'], snap=W('snap', 'snap'),
         picture=W('snap', 'picture'), writeB=B['write']['t0'], endB=B['end']['t0'], aww=W('end', 'aww'), its=W('end', 'its'), cheater=W('end', 'cheater'),
         mommy2=W('end', 'mommy'), tell=W('end', 'tell'))
T['w0'] = max(0.45, T['noB'] - 2.0); T['w1'] = T['noB'] - 0.62; T['plant'] = T['tell'] + 0.42
A = dict(shutter=T['snap'] + 0.12, keepTap=min(T['picture'] + 0.42, T['writeB'] - 0.3), sendTap=T['writeB'] + 0.36)
A['w0'] = A['sendTap'] + 0.34; A['w1'] = T['endB'] - 0.8
CUTS = [T['noB'] - 0.08, T['doing'] - 0.1, T['meB'] - 0.08, T['snapB'] - 0.05, T['writeB'] - 0.05, T['endB'] - 0.08, T['its'] - 0.1, T['mommy2'] - 0.1]

ev = []
def e(t, sound, gain, pan=0.0, **args):
    d = {"t": round(t, 3), "sound": sound, "gain_db": gain, "pan": pan}
    if args: d["args"] = args
    ev.append(d)
def scribble(t0, t1, gain=-24, pan=0.0, step=0.5):
    t = t0
    while t < t1 - 0.15: e(t, "pen_scribble", gain, pan, dur=min(step, t1 - t)); t += step
tap = lambda t, g=-21: e(t, "latch_click", g, 0.0, kind="close", bright=1.3)

for c in CUTS: e(c, "pop", -30, 0.0, pitch=1.7)
e(0.1, "pop", -23, 0.0, pitch=1.2)                                                     # the sticker
# the gremlin: a pencil that never stops (left), louder in her close shots
scribble(0.12, T['noB'] - 0.1, -25, -0.35, 0.42); scribble(T['noB'], T['without'] + 0.1, -22, -0.2, 0.42); scribble(T['doing'] - 0.1, T['meB'] - 0.1, -18, -0.1, 0.36)
scribble(T['meB'], T['snapB'] - 0.1, -31, -0.5, 0.42)                                     # still going, off screen
# Vex walks in (three soft steps) and sits
for i in range(3): e(T['w0'] + 0.12 + i * (T['w1'] - T['w0'] - 0.2) / 2, "footstep", -24, 0.45 - i * 0.1, weight=0.6, scuff=0.6)
e(T['w1'] + 0.25, "blanket_rustle", -28, 0.3, dur=0.3, softness=0.5, intensity=0.6)
# the phone: shutter, Keep page, send, the page writing itself on screen
e(A['shutter'], "shutter", -18, 0.0); tap(A['keepTap']); tap(A['sendTap'])
scribble(A['w0'], A['w1'], -23, 0.0, 0.5)
e(A['w1'] + 0.05, "gold_chime", -27, 0.0, notes=[81, 86], spacing=0.07, vel=0.22, dur=0.5)   # the page is done
# back at the table: the pencil stops, snaps, and she goes down
e(T['endB'] + 0.3, "knock", -27, -0.3, pitch=0.8)
e(T['cheater'] + 0.02, "wood_snap", -19, -0.2, dur=0.35, size=0.35)
e(T['tell'] + 0.12, "gold_chime", -26, 0.3, notes=[84, 88], spacing=0.06, vel=0.22, dur=0.5)   # the wink
e(T['plant'] + 0.26, "bonk", -15, -0.3, dur=0.5); e(T['plant'] + 0.27, "clunk", -20, -0.3, size=0.7, metal=0.0)
e(T['plant'] + 0.3, "blanket_rustle", -22, -0.2, dur=0.9, softness=0.3, intensity=1.0, strokes=2)   # the paper
e(T['plant'] + 0.55, "pop", -23, 0.0, pitch=1.2)                                       # the sticker again

amb = [{"sound": "room_tone", "t0": 0.0, "t1": D, "fade_in": 0.2, "fade_out": 0.5, "gain_db": -38, "seed": 881},
       # her flies: only while she is on screen (louder in her close shots)
       {"sound": "buzz", "t0": 0.0, "t1": T['noB'], "fade_in": 0.15, "fade_out": 0.1, "gain_db": -33, "pan": -0.4, "seed": 882, "args": {"rate": 190.0}},
       {"sound": "buzz", "t0": T['noB'] - 0.08, "t1": T['meB'] - 0.08, "fade_in": 0.08, "fade_out": 0.1, "gain_db": -28, "pan": -0.2, "seed": 883, "args": {"rate": 190.0}},
       {"sound": "buzz", "t0": T['endB'] - 0.08, "t1": T['its'] - 0.1, "fade_in": 0.1, "fade_out": 0.1, "gain_db": -33, "pan": -0.4, "seed": 884, "args": {"rate": 190.0}},
       {"sound": "buzz", "t0": T['its'] - 0.1, "t1": T['mommy2'] - 0.1, "fade_in": 0.08, "fade_out": 0.1, "gain_db": -28, "pan": -0.2, "seed": 885, "args": {"rate": 190.0}},
       {"sound": "buzz", "t0": T['mommy2'] - 0.1, "t1": D, "fade_in": 0.1, "fade_out": 0.5, "gain_db": -32, "pan": -0.4, "seed": 886, "args": {"rate": 190.0}}]
cues = {
    "title": "088 - which one are you? (Vex UGC dupe #2 at a library table, no music: voice + foley + Fish 'Mommy' 60bd8f0f, clean takes)",
    "duration": D, "target_lufs": -14.0, "limiter_ceiling_dbtp": -1.5, "end_fade": [D - 0.3, D],
    "stem_gain_db": {"music": -11.0, "sfx": 2.5, "amb": 5.0, "voice": 0.0},
    "stem_dynamics": {"music": {"limit_dbfs": -6.0, "lim_win": 0.015}, "sfx": {"comp_thr_dbfs": -14.0, "ratio": 2.5, "win": 0.004, "limit_dbfs": -5.0},
                      "voice": {"comp_thr_dbfs": -12.0, "ratio": 1.8, "win": 0.01, "limit_dbfs": -2.0}},
    "sfx_lowpass_hz": 5200,
    "voice": {"file": "voice.wav", "gain_db": 0.0, "duck_db": -8.0, "amb_duck_db": -5.0, "presence_db": 0.0, "hp": 70},
    "shots": [B[b]['t0'] for b in story['order']] + [D],
    # no music on a UGC dupe (user, Nov 17): an empty score
    "music": {"gain_db": 0.0, "reverb_db": -14.0, "pad_db": 0.0, "pad_reverb_db": -6.0, "mallet_db": 0.0, "drums_db": 0.0, "instrument": "pluck", "end": D,
              "chords": [[0.0, "C"]], "sections": [], "melody": [], "mallet_melody": [], "pad": [], "drums": [], "drum_patterns": []},
    "ambience": amb, "events": sorted(ev, key=lambda x: x["t"]),
}
json.dump(cues, open(os.path.join(HERE, 'cues.json'), 'w'), indent=1)
print(f"cues.json: {len(ev)} events, {len(amb)} beds")
