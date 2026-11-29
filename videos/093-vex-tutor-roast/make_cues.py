#!/usr/bin/env python3
"""Cue sheet for 093 (Scribe lane, "Why is calc so hard", Vex UGC dupe #6, smooth render) -> cues.json.
python3 -I videos/093-vex-tutor-roast/make_cues.py   then   python3 -I audio/synth.py 093-vex-tutor-roast
Sound identity: the reference is the creator's own sound (her crying, the app's tutor talking), no music. Ours: the gremlin's ugly cry
(synth ugly_cry: bawl, blubber, hiccup, pig snort, wet sniffle, a nose-blow honk) + her flies, Vex's voice on the call, the app sliding up, the pen writing the page, a snot bubble popping."""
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
# the gremlin's cry (user, Nov 18: "make it really ugly… like a weird ogre creature, disgusting, is crying"): audio/synth.py ugly_cry.
# Loud where Vex is silent, tucked under her words.
WT = {b: B[b]['w'] for b in story['order']}
end = lambda b, w: [x[2] for x in WT[b] if x[0] == norm(w)][-1]
C = lambda t, kind, gain, dur, pitch=1.0, pan=-0.1: e(t, "ugly_cry", gain, pan, kind=kind, dur=round(max(0.12, dur), 2), pitch=pitch)
C(0.1, 'wail', -11, 0.46); C(0.58, 'blubber', -22, end('why', 'baby') - 0.6, 0.95)
C(end('why', 'baby') + 0.08, 'hic', -14, 0.24); C(end('why', 'baby') + 0.36, 'snort', -13, 0.36)
C(W('why', 'why') + 0.05, 'blubber', -22, end('why', 'crying') - W('why', 'why') - 0.1, 0.9)
C(end('why', 'crying') + 0.05, 'wail', -12, K['phone'] - end('why', 'crying') + 0.2, 1.08)
C(K['phone'] + 0.38, 'sniff', -19, 0.55); C(K['phone'] + 1.0, 'hic', -20, 0.22)                    # off screen, under her stare
C(end('laugh', 'problem') + 0.15, 'blubber', -18, 0.9, 0.85); C(end('laugh', 'problem') + 1.15, 'snort', -20, 0.34)   # the roast lands
C(end('scribe', 'cheater') + 0.2, 'sniff', -21, 0.5)
C(K['selfie2'] + 0.02, 'blubber', -22, 0.95, 1.1); C(end('done', 'handwriting') + 0.03, 'hic', -15, 0.22)
C(K['selfie2'] + 0.3, 'gurgle', -18, K['pop'] - K['selfie2'] - 0.3)                                 # the bubble grows
C(K['pop'] + 0.2, 'blow', -11, min(0.95, D - K['pop'] - 0.3), 1.0)                                  # and she honks her nose
e(K['phone'], "pop", -30, 0.0, pitch=1.7); e(K['selfie2'], "pop", -30, 0.0, pitch=1.7)
e(K['open'], "flash_swish", -27, 0.0, dur=0.3, peak=0.5)                                   # Scribe slides up over the call
t = K['w0'] + 0.1
while t < K['w1'] - 0.3:
    if free(t, 0.45): e(t, "pen_scribble", -25, 0.0, dur=0.45); t += 0.5
    else: t += 0.08
e(K['w1'] + 0.05, "gold_chime", -26, 0.0, notes=[81, 86], spacing=0.07, vel=0.2, dur=0.45)
e(K['pop'], "pop", -15, 0.0, pitch=0.8)                                                    # the snot bubble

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
