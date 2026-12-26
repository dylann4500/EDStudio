# The Pastel Toon kit (soft animated story reels)

The character kit behind EDStudio's animated love-story reels (`docs/LOVE-STORY.md`). It gives big matte sphere heads
with a thin dark outline, flat ink faces, soft fabric bodies, mitten hands and cloud-puff hair, in the soft pastel look
of the reference reels. It sits on top of the film template (`films/_template`, method in `docs/FILMS.md`).

## Start a reel with it

```bash
python3 films/_template/tools/new_film.py my-reel
cp films/_toon/blender/*.py films/my-reel/blender/
echo "my-reel/" >> films/.gitignore      # music, voice takes and keys never go in the public repo
cd films/my-reel
/Applications/Blender.app/Contents/MacOS/Blender -b -P blender/test_lineup.py -- "$PWD/stills/lineup.png" 40 24
```

`test_lineup.py` renders the example cast standing in a soft studio. Add `close` as a fifth argument for head
close-ups. Give the output an absolute path: Blender resolves relative ones against its own folder. Replace the
example cast with your own in `toon.SPECS`.

## Files

| File | What it is |
|---|---|
| `blender/toon.py` | the cast kit: `T.Char(T.SPECS[key], name)`, then `char.register(B)` (the Baker) and `char.pose(P, cam)` once a frame |
| `blender/walk.py` | walks with planted feet (no sliding), a hip bob and swinging arms: `Walk(Path([...]), t0, t1, stride)` |
| `blender/perf.py` | lip sync from the recorded voice files (`Talk(...)(T)`, `.mouth(T)` = openness + the syllable's shape, `.accent(T)` = beats on stressed words), blinks, breathing, `saccade` eye darts, `life`/`add_life` (constant small body motion at rest), `FACES` + `face(name, k)` (a shared vocabulary of feelings), a calm `handheld` camera and a `crash` zoom |
| `blender/test_lineup.py` | the look-dev lineup above |

## How the kit works

**Conventions:** metres, Z up. A character faces +X at yaw 0, with its left hand on +Y. Anything not in a shot is
parked far under the floor.

**Pose keys** (`char.pose(P, cam)`):
- body: `pos`, `yaw`, `sit`, `feet`, `bob`, `lean`, `side`, `twist`;
- head: `head` (yaw, pitch, roll), `look`, `gaze`, `blink`;
- face: `eyes` / `brows` / `mouth` dicts of shape weights, `tears`, `drop_L`, `drop_R`, `blush` (−0.6..1), `talk`
  + `vis` (the talking mouth shape per syllable), `head_sq` (+ squash for a flinch, − stretch for a take);
  one side only: `eyes_L/R` (a wink), `brows_L/R` (a sceptical arch), `brow_lift_L/R`. Shapes: eyes `open wide half
  closed happy sad squint tiny pop angry`, brows `neutral up sad angry worried furrow arch`, mouth `smile flat o open
  frown grin wobble scream gasp laugh smirk smirk_l pout` (the big ones sized for a phone screen: June's revision 3);
- arms and feet: `hand_L/R` (root-local targets), `palm_L/R`, `pole_L/R`, `foot_L/R`, `toe_L/R`.

The arms are short (0.33 m), so plan any reach.

**Faces:** each feature is a thin mesh lying on the head sphere, morphed with shape keys:
- eyes: wide, half, closed, happy, sad, squint;
- brows: up, sad, angry;
- mouth: smile, flat, o, open, frown, grin, wobble;
- plus a glint, blush, freckles, wrinkles and tears.

Check the face rig's signs on a close-up: "sad" brows once rendered angry until a tilt sign was flipped.

**Outlines:** each part has a camera-only shell, transparent where it faces the camera and dark at the rim. Its
thickness is set every frame from the camera distance, so the line is the same width on screen in a close-up and a
wide.

**`perf.py` and the timeline:** perf reads `timeline.lines` (each voice clip with its start time) and
`timeline.DURATION`. Add both to your film's `timeline.py` when you have voices.

## Not in the kit yet

These are written per reel and live in each reel's own folder:
- the voice recorder and checker (ElevenLabs + faster-whisper);
- the music and voice edit;
- the post pass (section grade, reminiscence insets, one-word captions).

`docs/LOVE-STORY.md` specifies each one exactly (settings, numbers, the owner's rules). When a reel ships, copy its
generic versions here.

**Recolouring a cardigan:** after `vee_neck()` the material's Base Color is fed by the V mix, so setting it does nothing;
use `T.top_color(material, "#hex")`.
