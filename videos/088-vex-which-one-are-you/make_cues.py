#!/usr/bin/env python3
"""Cue sheet for 087 (Scribe lane, "Let's play: are you cooked?", Vex UGC dupe, smooth render) -> cues.json.
python3 -I videos/087-vex-are-you-cooked/make_cues.py   then   python3 -I audio/synth.py 087-vex-are-you-cooked
Every time comes from story.json (the narration's word times) with the SAME anchors as shots.js (T and the app clock A).

Sound identity: a creator's desk video with NO music (user, Nov 17: "remove the music"; the first cut had the cute track): the voice and
only the foley the picture shows: the pen tapping the page as she reads, a camera shutter, soft screen taps, typing, the pen
scribbling (on the app's page and on her own), a small chime when her answer matches. No synth score."""
import json, os

HERE = os.path.dirname(os.path.abspath(__file__))
story = json.load(open(os.path.join(HERE, 'story.json')))
B, D = story['beats'], story['duration']
norm = lambda w: ''.join(c for c in w.lower() if c.isalnum())
def W(beat, word, n=1): return [w[1] for w in B[beat]['w'] if w[0] == norm(word)][n - 1]

T = dict(number=W('q', 'number'), fourteen=W('q', 'fourteen'), pw=[W('q', w) for w in ('third', 'seventh', 'fifth', 'fourth', 'first')], calc=W('q', 'calculator'),
         cant=W('q', 'cant'), idont=W('me', 'because'), because=W('me', 'because'), snapB=B['snap']['t0'], snap=W('snap', 'snap'), question=W('snap', 'question'),
         writeB=B['write']['t0'], solves=W('write', 'solves'), handwriting=W('write', 'handwriting'), moreB=B['more']['t0'], type=W('more', 'type'),
         steps1=W('more', 'steps'), and2=W('more', 'and'), subB=B['subjects']['t0'], chem=W('subjects', 'chemistry'), phys=W('subjects', 'physics'),
         bio=W('subjects', 'bio'), econ=W('subjects', 'econ'), youName=W('subjects', 'you'), tutorB=B['tutor']['t0'], solveB=B['solve']['t0'],
         trick=W('solve', 'trick'), same=W('solve', 'same'), exponents=W('solve', 'exponents'), three=W('solve', 'three'), twenty=W('solve', 'twenty'),
         so=W('solve', 'so'), twentieth=W('solve', 'twentieth'), thats=W('solve', 'thats'), c=W('solve', 'c'), matches=W('end', 'matches'), nott=W('bye', 'mommys'), cooked3=W('bye', 'cooked'))
A = dict(tapIcon=T['because'] + 0.3, shutter=T['snap'] + 0.12, keepTap=T['question'] + 0.3, sendTap=T['writeB'] - 0.2, typeA=T['type'] + 0.12, typeB=T['steps1'] + 0.38,
         send2=T['steps1'] + 0.5, writeB0=T['and2'] + 0.35, replayTap=T['tutorB'] + 0.32)
CUTS = [T['number'] - 0.12, T['cant'] - 0.14, T['idont'] - 0.1, T['snapB'], T['writeB'], T['moreB'], T['subB'], T['tutorB'], T['solveB'], T['matches'] - 0.14, T['nott'] - 0.14]

ev = []
def e(t, sound, gain, pan=0.0, **args):
    d = {"t": round(t, 3), "sound": sound, "gain_db": gain, "pan": pan}
    if args: d["args"] = args
    ev.append(d)
def scribble(t0, t1, gain=-24, pan=0.0):
    t = t0
    while t < t1 - 0.15: e(t, "pen_scribble", gain, pan, dur=min(0.5, t1 - t)); t += 0.5
tap = lambda t, g=-21: e(t, "latch_click", g, 0.0, kind="close", bright=1.3)

for c in CUTS: e(c, "pop", -30, 0.0, pitch=1.7)
e(0.06, "pop", -23, 0.0, pitch=1.2)                                   # the sticker
# reading the question: the pen taps the page under each power
for t in [T['fourteen']] + [x + 0.05 for x in T['pw']] + [T['calc'] + 0.1, T['calc'] + 0.4]: e(t, "knock", -30, 0.15, pitch=1.9)
# the app: icon tap, shutter, Keep page, send, the page writing itself
tap(A['tapIcon']); e(A['tapIcon'] + 0.14, "flash_swish", -29, 0.0, dur=0.25, peak=0.4)
e(A['shutter'], "shutter", -19, 0.0)
tap(A['keepTap']); tap(A['sendTap'])
scribble(T['solves'] - 0.1, T['handwriting'] + 0.6)
e(A['typeA'], "keyboard_type", -27, 0.0, dur=round(A['typeB'] - A['typeA'], 2), rate=13.0)
tap(A['send2']); e(T['and2'] - 0.05, "flash_swish", -30, 0.0, dur=0.35, peak=0.4)
scribble(A['writeB0'], T['subB'] - 0.12)
for t in (T['chem'], T['phys'], T['bio'], T['econ']): e(t - 0.08, "flash_swish", -29, 0.0, dur=0.2, peak=0.45)
e(T['youName'] - 0.06, "pop", -24, 0.0, pitch=1.1)
tap(A['replayTap']); scribble(A['replayTap'] + 0.2, T['solveB'] - 0.2)
# her own working on the page: two taps on the bases, then four bursts of writing, the ring
for t in (T['solveB'] + 0.3, T['trick'] + 0.1): e(t, "knock", -30, 0.15, pitch=1.9)
scribble(T['same'] - 0.05, T['exponents'] + 0.7, -21, 0.12); scribble(T['three'] - 0.05, T['twenty'] + 0.5, -21, 0.12)
scribble(T['so'] + 0.1, T['twentieth'] + 0.5, -21, 0.12); e(T['thats'] + 0.05, "pen_scribble", -20, 0.1, dur=0.45)
# the match + the last word
e(T['matches'] - 0.05, "gold_chime", -24, 0.0, notes=[77, 81, 84], spacing=0.07, vel=0.26, dur=0.7)
e(T['nott'] - 0.02, "pop", -23, 0.0, pitch=1.2); e(T['cooked3'] + 0.3, "gold_chime", -26, 0.1, notes=[84, 88], spacing=0.06, vel=0.22, dur=0.5)

amb = [{"sound": "room_tone", "t0": 0.0, "t1": D, "fade_in": 0.2, "fade_out": 0.5, "gain_db": -38, "seed": 871}]
cues = {
    "title": "087 - let's play: are you cooked? (Vex UGC dupe at her desk, no music: voice + foley + Fish 'Mommy' 60bd8f0f)",
    "duration": D, "target_lufs": -14.0, "limiter_ceiling_dbtp": -1.5, "end_fade": [D - 0.3, D],
    "stem_gain_db": {"music": -11.0, "sfx": 2.5, "amb": 5.0, "voice": 0.0},
    "stem_dynamics": {"music": {"limit_dbfs": -6.0, "lim_win": 0.015}, "sfx": {"comp_thr_dbfs": -14.0, "ratio": 2.5, "win": 0.004, "limit_dbfs": -5.0},
                      "voice": {"comp_thr_dbfs": -10.0, "ratio": 3.0, "win": 0.006, "limit_dbfs": -2.5}},
    "sfx_lowpass_hz": 5200,
    "voice": {"file": "voice.wav", "gain_db": 0.0, "duck_db": -8.0, "amb_duck_db": -5.0, "presence_db": 2.0, "hp": 75},
    "shots": [B[b]['t0'] for b in story['order']] + [D],
    # user, Nov 17, on the first cut (which had the cute track ZOOM UP ~8 dB under the voice): "remove the music". No bed at all: an empty score
    # (voice + foley + room tone only, like the creator ad it dupes; a sound can be added in the app at upload).
    "music": {"gain_db": 0.0, "reverb_db": -14.0, "pad_db": 0.0, "pad_reverb_db": -6.0, "mallet_db": 0.0, "drums_db": 0.0, "instrument": "pluck", "end": D,
              "chords": [[0.0, "C"]], "sections": [], "melody": [], "mallet_melody": [], "pad": [], "drums": [], "drum_patterns": []},
    "ambience": amb, "events": sorted(ev, key=lambda x: x["t"]),
}
json.dump(cues, open(os.path.join(HERE, 'cues.json'), 'w'), indent=1)
print(f"cues.json: {len(ev)} events, {len(amb)} beds")
