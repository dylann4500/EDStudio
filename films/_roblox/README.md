# The Roblox HD kit (high-quality Roblox-style reels, any story)

The character and world kit behind the Roblox-style version of "The Someday Jar" (Dec 2026). It gives polished toy
avatars in the spirit of the classic blocky game avatar (our own design): a rounded block head with **flat decal faces
that swap per beat** (36 expressions, blinks, mouth flaps, blue tear streaks), bending arms posed by hand targets, an
optional **anime girl** upgrade (a soft oval head, big sparkly eyes, a long layered wolf cut, a slimmer figure), and a
smooth plastic world (bevelled blocks, soft studs, low-poly trees, block houses, snow, a painted sky). It sits on the
film template (`films/_template`, method in `docs/FILMS.md`); the story method is `docs/LOVE-STORY.md`.

**Start a reel with `/roblox <idea>`** (it does every step below). By hand:

```bash
python3 films/_template/tools/new_film.py my-reel
mkdir -p films/my-reel/tools
cp films/_roblox/blender/*.py films/my-reel/blender/
cp films/_roblox/tools/*.py films/my-reel/tools/
echo "my-reel/" >> films/.gitignore      # voice takes, music and keys never go in the public repo
cd films/my-reel
PY=~/.cache/edstudio/sdxl/bin/python      # any Python with Pillow
$PY -I tools/make_faces.py && $PY -I tools/make_faces_anime.py && $PY -I tools/make_props.py
/Applications/Blender.app/Contents/MacOS/Blender -b -P tools/test_lineup.py -- --out stills/lineup --render --samples 32 --pct 60
```

`test_lineup.py` renders the example cast in a soft studio: a lineup (`C_lineup.jpg`), a portrait (`A_rosie_dark.jpg`)
and a crying close-up (`E_rosie_cry.jpg`). Then set `timeline.py` for a vertical reel (`FPS = 30`, `W, H = 1440, 2560`
renders, finished at 1080×1920) **before any set is baked**, and replace the example cast with your own.

## The look (what the reference reels do, measured)

- **Look target:** a smooth offline render, not the game engine: clean plastic with soft bevels on every block, soft
  contact shadows, a bright key, puffy clouds, low-poly faceted trees, chunky houses, real depth of field on close-ups,
  motion blur, no grain.
- **Faces are flat decals** that change per beat: smug grin, shocked O, squeezed-shut laugh, wobbly crying mouth with
  blue tear streaks. Most lines get a face close-up of the speaker, then the listener's reaction.
- **Pacing:** a new picture every ~1.25 s in the comedy half (median shot 1.3 s), 1.8–2.5 s in the sad scenes, every
  shot moving (a push, an arc, a crane, a drift), never frantic. Memories/flashbacks get a warm sepia tint.
- **Our own design only:** no game logo, name, UI, real avatar items or sounds anywhere on screen or in the mix.

## Files

| File | What it is |
|---|---|
| `blender/blocky.py` | the cast: `BK.Avatar(BK.SPECS[key], name)`, `B.add_rig(av)` (the Baker), `av.pose({...}, face={...})` once a frame; `BK.extra(i)` = a townsperson; `BK.constant_faces(cast)` after the bake |
| `blender/anime.py` | `AN.upgrade(av, hair="wolf"\|"kid"\|"bun", color=…)`: the anime girl (build her with `hair="none"`) |
| `blender/direct.py` | acting: `D.Actor(av, talk=[line ids])` + `.play(T, pose, face)` (pose + face + blink + talk + idle life), eased pose keys `D.PK`, face keys `D.FK` over the `D.EXPR` vocabulary, `D.walk`, `D.SIT`, `D.camera` (keyed moves + handheld + depth of field), `D.orbit` |
| `blender/stage.py` | shared helpers for small sets: add actors, sit, reach, look, props stuck to heads and hands, fill lights, lying down |
| `blender/perf.py` | lip sync from the voice takes (`sound/voice/<line id>.wav`), blinks, breathing, small life |
| `blender/world.py` | the plastic world: `P` (plastic), `rb` (rounded block), `studs`, `tree`, `rock`, `house`, `bookcase`, `chair`, `table`, `pendant`, `Snowfall`, `sky_world` (+ keyed `sky_set`), `clouds` |
| `blender/props.py` | the example hero props (the jar with its labels, money, tickets, a suitcase, band gear, breath puffs): replace with yours |
| `tools/make_faces.py` | draws every face style's decal atlases (`assets/faces/<style>_<layer>.png` + `faces.json`); add a style to `STYLES` |
| `tools/make_faces_anime.py` | the anime eyes and blush for the anime girl's styles |
| `tools/make_props.py` | the example props' printed labels and signs (uses two macOS system fonts) |
| `tools/test_lineup.py` | the look-dev studio above |
| `tools/blockout.py` | Workbench renders of any shot moments in ~1 s each, plus each head's distance and how much it faces the lens (`face +1` = straight at us): frame every camera with it before Cycles |
| `tools/framecheck.py` | per shot, where each face lands in the frame and what blocks it (no render) |
| `tools/lenscheck.py` | flags a lens with > 30 % of the frame much closer than the focus distance (a lens inside a character) |
| `tools/camprobe.py` | for one moment, tries a ring of lens positions round a head or prop and prints the ones that see the face clearly |
| `tools/sheet.py`, `tools/unrender.py` | contact sheets of rendered frames; delete shots' frames so the next render redoes them |

The template has the general film tools: `tools/film.py` (build, stills, sheets), `tools/cammotion.py` (how much each
shot's camera moves) and `tools/calm.py` (calm chosen shots without re-animating), the farms (`farm.py` for Modal,
`tools/farm_ssh.py` for rented GPUs).

## How the kit works

**Conventions:** metres, Z up. A character faces +X at yaw 0, its left is +Y. Anything not in a shot is parked far under
the floor. Kids are the adult rig scaled down with the head scaled back up.

**Arms are posed by HAND TARGETS** in torso space (IK with an elbow pole), so poses blend by lerping targets and a
gesture never pops. Legs, torso and head are posed by angles.

**Faces:** four decal layers (brows, eyes, mouth, fx) plus a static detail sheet (freckles, wrinkles, blush). Each layer
is a row of 512 px cells; the head shader picks a cell per frame from OBJECT custom properties (`fj_<layer>` on each
`<key>_headm`), so a face change is an object update and survives Cycles' persistent data. Layers change
independently: blinks and mouth flaps ride on top of any expression.
- eyes: open wide happy closed half sad squint teary soft closed_sad look_up look_down
- brows: neutral up sad angry smug soft worried flat
- mouth: smile grin flat o open talk_e small frown wobble smirk laugh shout cry_open talk_o pout gasp
- fx: none blush tear_well tear_a tear_b sweat drop_L blush_tear_a blush_tear_b
- `D.EXPR` names whole faces: asleep beam bossy brave content cry deadpan determined dreamy eager gasp glare grief happy
  laugh laugh_cry love nervous neutral outraged proud puzzled sad scream sheepish shock shy smile smug teary tender tired
  weak_smile weep wince wonder.

**Voices:** `perf.py` reads `timeline.lines()` → `[(line id, t0, t1, words)]` on the film clock, `timeline.L(id)` (a
line's entry, with optional `src` + `clip` for an echo of another take) and `timeline.DURATION`, and the processed takes
in `sound/voice/<id>.wav` (or `FILM_VOICE`). Add those to your timeline when the voice edit exists.

## Lessons (Dec 13–16)

- **Anime hair hides her face from 3/4 and side angles:** shoot her nearly frontal (face > 0.6 in blockout). From under
  her chin the flicked crown reads as two horns: keep the lens about 15° under her face at most.
- **framecheck can't see a lens INSIDE a character** (it skips a character's own parts): the kitchen had ~20 shots with
  the lens in a chest or head, or behind the anime hair, rendered black or as a blur. Run blockout + lenscheck too.
- **Text on props mirrored** ("YADEMOS"): check printed labels from the front in a render, not only in solid view.
- **Night and backlit shots need fills** (faces sat at ~20 % grey): a 40–240 W fill near the lens; then run a dark-frame
  scan over every draft (mean luma per frame; flag min < 10 or mean < 30).
- **Animated shader values + persistent data** once turned a whole table black on Metal from frame ~16: the face picks
  moved to object properties for that reason. On the Linux GPU farm, `--persist` matched non-persist frames to within
  0.2/255 on sets that still key light energies and sky/aurora values; spot-check faces anyway.
- **Render settings that held up:** 1440×2560, 48 samples, adaptive threshold 0.04, `--persist`, two Blender jobs per
  L40S (~5–7 s a frame per GPU, kitchens slowest): 6,400 frames ≈ 9–12 GPU-hours. Finish to 1080×1920, 30 fps,
  captions burned in.
