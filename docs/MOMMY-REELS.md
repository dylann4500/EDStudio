# Mommy (Vex) Scribe reels — start here

Everything needed to make a "goth mommy" reel for Scribe is in this repo. This page is the short version; the full rules are in
`CLAUDE.md` (search "Vex" and "UGC dupe") and `docs/lanes/scribe.md`.

## What is in the repo
| What | Where |
|---|---|
| The character (VRoid model + body textures) | `videos/054-goth-tutor/vex.vrm`, `vex-body.png`, `vex-body2.png` |
| Posing, faces, lip-sync, goth accessories | `engine/vroid.js` (`makeVroid`, `dressGoth`) |
| The teacher outfit (blouse, skirt, round glasses) | `engine/vexwear.js` (`dressTeacher`, `teacherLook`) |
| Scribe's handwriting, pen drawings, app screens | `engine/build/scribe.js`, `engine/build/subjects.js`, `videos/049-scribe-promo/hand.json` + `scribe-icon.png` |
| Her room and desk | `engine/build/dorm.js` (and the lecture hall inside `videos/090-vex-no-ai/shots.js`) |
| The voice settings | `tools/presets.json` → `vex-mommy-clean` (Fish Audio voice "Mommy") |
| Finished reels to copy from | `videos/087` … `videos/094` (table below), each with its script, shots, voice takes, caption and `final.mp4` |
| The list of viral references, with dates and views | `docs/reference/ugc-hits.md` |
| A profile-picture scene | `videos/_vex-pfp` |

## The finished reels (pick the closest one and fork it)
| Reel | Format | Good starting point for |
|---|---|---|
| `087-vex-are-you-cooked` | Tutor walks one question, the app as a full-frame screen recording | Any "solve it with me" ad |
| `088-vex-which-one-are-you` | "Which one are you" comparison | Meme comparisons |
| `089-vex-replay-your-typing` | A teacher reacts to a paper | Teacher-side skits (first use of the teacher outfit) |
| `090-vex-no-ai` | A phone zooming across a lecture hall, Vex as the professor | Classroom POVs |
| `091-vex-college-isnt-real` | The lecture hall from the row behind, a split laptop screen | Classroom POVs with a laptop |
| `092-vex-hardest-sat` | Selfie → laptop → a phone photo of the question → the page → she works it on paper | Tutor ads with a phone in her hand |
| `093-vex-tutor-roast` | A video call on a phone | Call / FaceTime formats |
| `094-vex-juicy-gossip` | One low desk camera of her reacting + her laptop filmed by hand | Desk-camera reactions; has the arm-vs-chest check (below) |

## Setup (once)
```bash
npm install
npm run doctor
```
`doctor` must show python3 with numpy + scipy and ffmpeg. For NEW lines of dialogue you need your own Fish Audio API key:
put `FISH_API_KEY=...` in `~/.config/edstudio/.env`. Without a key you can still rebuild every finished reel: their voice takes
are committed and `tools/narrate.py` reuses them.

## Make one
With Claude Code, from the repo root: `/new-vex <a reference video link or an idea>` and say it is a UGC dupe.

By hand (replace `095-vex-my-idea` with the next free number + a slug):
```bash
npm run new -- 095-vex-my-idea --from 094-vex-juicy-gossip
```
1. Edit `videos/095-vex-my-idea/script.json` (the lines she says). Keep it short: this voice reads about 2 words a second.
2. Voice it: `python3 -I tools/narrate.py 095-vex-my-idea --fish`
3. Edit `shots.js` (poses, cameras, what is on Scribe's screen). The word times it anchors on come from step 2.
4. Look at stills until they are right: `node tools/render.mjs 095-vex-my-idea --stills 2,8,15,30` then `node tools/sheet.mjs 095-vex-my-idea`
5. Sound: `python3 -I videos/095-vex-my-idea/make_cues.py` then `python3 -I audio/synth.py 095-vex-my-idea`
6. Render: `node tools/render.mjs 095-vex-my-idea` → `videos/095-vex-my-idea/final.mp4`
7. Phone-size copies: `sh tools/upload-copy.sh videos/095-vex-my-idea` and `sh tools/preview-copy.sh videos/095-vex-my-idea`

## Rules that came from feedback on these reels
- Smooth render, no pixel look. Teacher outfit for school and tutor settings.
- No music on the dupes: her voice plus small sounds only. (The cute music tracks used on other Vex reels are not in this repo.)
- Scribe is called what it is: a homework cheater. Show Scribe on screen early (inside the first ~15 %), and only show things
  Scribe really does (check its README or site).
- The voice stays untouched: preset `vex-mommy-clean`, speed it up only with `fish.tempo` (1.06–1.15).
- Her arms never pass through her chest and her hands never cover the page. 094's `shots.js` has a check for the first one: set
  `const SCAN = true`, render one still, and read the `[094] bust scan` line; it must list no hits before a full render.
- Captions: a hook, one emoji, five hashtags. No link and no "try Scribe" line (`python3 -I tools/caption.py videos/NNN-slug` checks).
- Only the structure of a reference is copied. Every line, drawing and screen is ours; no real brands, logos or people.

## Not in the repo
API keys, the music tracks, and the `exports/` folder (finished upload copies).
