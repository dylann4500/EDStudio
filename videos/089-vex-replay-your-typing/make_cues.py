#!/usr/bin/env python3
"""Cue sheet for 089 (Scribe lane, "POV: your TA can tell it's not your handwriting", Vex UGC dupe #3, smooth render) -> cues.json.
python3 -I videos/089-vex-replay-your-typing/make_cues.py   then   python3 -I audio/synth.py 089-vex-replay-your-typing
Every time comes from story.json (the narration's word times) with the SAME anchors as shots.js (T, K, A, CUT).

Sound identity: a UGC dupe with NO music (user, Nov 17): Vex's voice and only the foley the picture shows: trackpad clicks, the
handwriting check's card, three letters sliding into one, a rubber stamp, the gremlin's flies + her pencil snapping, the pen writing the page in the app."""
import json, os

HERE = os.path.dirname(os.path.abspath(__file__))
story = json.load(open(os.path.join(HERE, 'story.json')))
B, D = story['beats'], story['duration']
norm = lambda w: ''.join(c for c in w.lower() if c.isalnum())
def W(beat, word, n=1): return [w[1] for w in B[beat]['w'] if w[0] == norm(word)][n - 1]

T = dict(playB=B['play']['t0'], font=W('play', 'font'), every=W('play', 'every'), identical=W('play', 'identical'), here=W('cert', 'here'), answers=W('cert', 'answers'),
         zeroB=B['zero']['t0'], zero=W('zero', 'zero'), handB=B['hand']['t0'], yours=W('hand', 'yours'), same=W('hand', 'same'), perfect=W('hand', 'perfect'), match=W('hand', 'match'),
         scribeB=B['scribe']['t0'], endB=B['end']['t0'], homework=W('end', 'homework'), mommy=W('end', 'mommy'), tell=W('end', 'tell'), right=W('hook', 'right'))
K = dict(click1=T['playB'] + 0.1, card1=T['playB'] + 0.3, verdict1=T['font'] - 0.05, es=T['every'] - 0.1, merge=T['identical'] - 0.05, sel0=T['here'] - 0.15, stamp=T['zeroB'] + 0.14,
         grem=T['zero'] - 0.06, click2=T['yours'] + 0.42, card2=T['same'] - 0.2, verdict2=T['perfect'] - 0.05, stamp2=T['match'] + 0.35)
A = dict(replay=T['scribeB'] + 0.3, w0=T['scribeB'] + 0.5, w1=T['endB'] - 0.1, exportTap=T['homework'] + 0.15)
CUTS = [T['playB'] - 0.08, K['grem'], T['handB'] - 0.08, T['scribeB'] - 0.06, T['mommy'] - 0.12]

ev = []
def e(t, sound, gain, pan=0.0, **args):
    d = {"t": round(t, 3), "sound": sound, "gain_db": gain, "pan": pan}
    if args: d["args"] = args
    ev.append(d)
def scribble(t0, t1, gain=-24, pan=0.0, step=0.5):
    t = t0
    while t < t1 - 0.15: e(t, "pen_scribble", gain, pan, dur=min(step, t1 - t)); t += step
tap = lambda t, g=-21: e(t, "latch_click", g, 0.0, kind="close", bright=1.3)

for c in CUTS[:3] + CUTS[4:]: e(c, "pop", -30, 0.0, pitch=1.7)   # no pop on the cut to the app: the 100's chime rings over it
e(T['right'] - 0.3, "blanket_rustle", -30, 0.0, dur=0.3, softness=0.5, intensity=0.5)      # her hand comes off her forehead
# the laptop: a click, the check's card, the verdict, three e's sliding into one, a marker over the first line, the stamp
tap(K['click1'], -20); e(K['card1'], "pop", -24, 0.0, pitch=1.3); e(K['verdict1'], "knock", -24, 0.0, pitch=0.7)
e(K['es'], "pop", -26, 0.0, pitch=1.6); e(K['merge'] + 0.1, "flash_swish", -28, 0.0, dur=0.35, peak=0.6); e(K['merge'] + 0.45, "knock", -25, 0.0, pitch=1.2)
e(K['sel0'], "flash_swish", -29, 0.0, dur=0.45, peak=0.4)
e(K['stamp'] + 0.1, "knock", -17, 0.0, pitch=0.6); e(K['stamp'] + 0.11, "clunk", -23, 0.0, size=0.5, metal=0.0)
# the gremlin gets the news: a phone buzz, the pencil snaps
e(K['grem'] + 0.06, "phone_buzz", -22, -0.1); e(K['grem'] + 0.57, "wood_snap", -19, -0.2, dur=0.35, size=0.35)
# submission 2: click, the card, the match, the 100
tap(K['click2'], -20); e(K['card2'], "pop", -24, 0.0, pitch=1.3); e(K['verdict2'], "gold_chime", -27, 0.0, notes=[79, 84], spacing=0.07, vel=0.2, dur=0.45)
e(K['stamp2'] + 0.1, "knock", -17, 0.0, pitch=0.6); e(K['stamp2'] + 0.16, "gold_chime", -25, 0.0, notes=[81, 86, 89], spacing=0.07, vel=0.24, dur=0.6)
# Scribe: Replay, the page writing itself, Export PDF
tap(A['replay']); scribble(A['w0'], A['w1'], -23, 0.0, 0.5); tap(A['exportTap'])
e(T['tell'] + 0.12, "gold_chime", -26, 0.2, notes=[84, 88], spacing=0.06, vel=0.22, dur=0.5)   # the wink
e(T['tell'] + 0.75, "pop", -23, 0.0, pitch=1.2)                                           # the sticker

amb = [{"sound": "room_tone", "t0": 0.0, "t1": D, "fade_in": 0.2, "fade_out": 0.5, "gain_db": -38, "seed": 891},
       {"sound": "buzz", "t0": K['grem'], "t1": T['handB'] - 0.08, "fade_in": 0.06, "fade_out": 0.08, "gain_db": -28, "pan": -0.1, "seed": 892, "args": {"rate": 190.0}}]
cues = {
    "title": "089 - pov: your TA can tell it's not your handwriting (Vex UGC dupe #3, no music: voice + foley + Fish 'Mommy' 60bd8f0f, clean takes)",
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
