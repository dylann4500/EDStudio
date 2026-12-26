<div align="center">

# EDStudio

**An animation studio run by Claude.**
Type one slash command in Claude Code and it writes, builds, renders and checks a finished vertical video, and every frame is code.

[![License: MIT](https://img.shields.io/badge/license-MIT-blue)](LICENSE)
[![three.js 0.170](https://img.shields.io/badge/three.js-0.170-000000?logo=three.js)](https://threejs.org)
[![Blender 5.2](https://img.shields.io/badge/Blender-5.2-E87D0D?logo=blender&logoColor=white)](https://www.blender.org)
[![Built with Claude Code](https://img.shields.io/badge/built%20with-Claude%20Code-D97757)](https://claude.com/claude-code)

<img src="docs/media/smart-mars.gif" width="12%" alt="Rocket landing on Mars, from 'What if every human became twice as smart?'">
<img src="docs/media/pregnant-bench.gif" width="12%" alt="Two pregnant commuters on a bench, from 'What if everyone on Earth woke up pregnant?'">
<img src="docs/media/search-pigeon.gif" width="12%" alt="A search-history bubble above a man's head, from 'What if everyone's search history floated above their head?'">
<img src="docs/media/love-june.gif" width="12%" alt="Milo and June at an ice-cream shop, from the pastel toon love story 'Good Morning, June'">
<img src="docs/media/love-jar.gif" width="12%" alt="A blocky avatar girl at a snowy window, from the Roblox HD love story 'The Someday Jar'">
<img src="docs/media/giant-car.gif" width="12%" alt="A 3.3 m man next to a car, from 'What if every person's height doubled overnight?'">
<img src="docs/media/build-lighthouse.gif" width="12%" alt="Gary painting a spiral daymark on a lighthouse, from the build reel 'How a Flashlight Becomes a Lighthouse'">
<img src="docs/media/build-jet.gif" width="12%" alt="A cutaway jet engine on a plane with its thrust reverser open, from the build reel 'How a Hair Dryer Becomes a Jet Engine'">

<sub>Frames from published videos: <i>twice as smart</i> · <i>everyone pregnant</i> · <i>search history</i> ·
love stories <i>Good Morning, June</i> (pastel toon) · <i>The Someday Jar</i> (Roblox HD) · <i>height doubled</i>. Last two: build reels
<i>flashlight → lighthouse</i> · <i>hair dryer → jet engine</i>.</sub>

[Get started](GET-STARTED.md) · [Pick a command](#pick-a-command) · [What we make](#what-we-make) · [Animation styles](#animation-styles) · [How it works](#how-it-works) · [License](#license)

</div>

## Pick a command

Each kind of video has its own slash command. It runs the whole pipeline (idea → script → voices → sets → stills → audio →
render → checks) and stops only where it needs your call. Give it an idea, or nothing and it pitches some.

| Command | Makes | Look | The method |
|---|---|---|---|
| `/love-story <idea>` | a bittersweet animated love story, narrated by the hero, ~2:30–3:30 | pastel toon (Blender) | [docs/LOVE-STORY.md](docs/LOVE-STORY.md) |
| `/roblox <idea>` | the same pipeline with blocky game avatars and decal faces; any story | roblox hd (Blender) | [films/_roblox/README.md](films/_roblox/README.md) |
| `/new-vex <topic>` | an anime-host reel (our VRoid character Vex): explainers, UGC-ad dupes, ratings, POVs; plugs any product | VRoid anime, cel or pixel | [docs/MOMMY-REELS.md](docs/MOMMY-REELS.md) |
| `/new-povstory <idea>` | a first-person story with 4–5 voices and a "what would you do?" ending | fisheye toon + ink | [docs/POVSTORY.md](docs/POVSTORY.md) |
| `/new-build <a → b>` | "How a ___ Becomes a ___": a narrator roasts an object upgrading into a giant machine | toon, one continuous 60 fps take | [docs/BUILD.md](docs/BUILD.md) |
| `/new-biography <name>` | "The story of [Name]", birth to death, narrated | toy 3D | [docs/BIOGRAPHY.md](docs/BIOGRAPHY.md) |
| `/new-video <what if…>` | what-if sims: funny crowd sims, world-scale and science what-ifs, emotional stories | any of the ten reel styles | [docs/TONES.md](docs/TONES.md) |
| `/new-film <concept>` | a photoreal short film, 16:9 4K | Blender Cycles | [docs/FILMS.md](docs/FILMS.md) |
| `/operation` | runs a channel: a manager Claude hands ideas to parallel producer sessions | — | [docs/OPERATION.md](docs/OPERATION.md) |

Product promo reels in the build look follow [docs/PROMO.md](docs/PROMO.md). The rule book every command follows is
[`CLAUDE.md`](CLAUDE.md), written one lesson at a time over ~90 reels.

## What we make

<table>
<tr>
<td width="50%" valign="top">

**Love stories** (`films/`, Dec 2026)<br>
*Good Morning, June*, *The Someday Jar* (pastel toon and Roblox HD versions), *Circled*, and *Every Saturday* in production. Each
starts "In this town", runs ~3 minutes, and is adapted from a great bittersweet book, film or drama. Built in Blender from
Python, voiced with ElevenLabs, rendered on cloud GPUs. The reels' own folders stay private; the method and both
character kits (`films/_toon/`, `films/_roblox/`) are here.

</td>
<td width="50%" valign="top">

**Product ads and explainers**<br>
Reels that sell any app or product without feeling like ads: an anime host explaining a topic, shot-for-shot clones of
viral UGC ads, accent-narrated explainers, and promo stories in the build look. The product is shown working on screen,
and captions never carry a link.

</td>
</tr>
<tr>
<td valign="top">

**What-if sims** (`videos/001`–`044`)<br>
"What if everyone on Earth…" crowd comedies, world-scale thought experiments with sourced numbers, science ladders, and a
recurring dog series (Pip). Each has its own HUD, pacing and sound identity.

</td>
<td valign="top">

**Build reels and POV stories**<br>
Eight build reels (subway, dam, car factory, space station, fire truck, tank, lighthouse, jet engine) with a cutaway set
each, and first-person POV stories with many voices.

</td>
</tr>
</table>

## Animation styles

Twelve looks: ten on the reel engine, two in Blender (roblox hd and pastel toon). Best-looking first. Every style is real, merged code with a starter template, and each one shipped at least one finished
reel. The full contract (what a new style has to deliver) and per-style notes are in [`docs/STYLES.md`](docs/STYLES.md).

<table>
<tr>
<td align="center" width="33%"><img src="docs/media/styles/robloxhd.jpg" width="150" alt="roblox hd: a blocky avatar girl at a snowy window"><br><b>roblox hd</b><br><sub>high-quality Roblox: smooth blocky avatars with decal faces, any story, Blender Cycles<br><code>films/_roblox/</code> · <code>/roblox</code></sub></td>
<td align="center" width="33%"><img src="docs/media/styles/pasteltoon.jpg" width="150" alt="pastel toon: Milo and June at an ice-cream shop"><br><b>pastel toon</b><br><sub>round-headed toy people with drawn faces, Blender Cycles<br><code>films/_toon/</code> · <code>/love-story</code></sub></td>
<td align="center" width="33%"><img src="docs/media/styles/iso.jpg" width="150" alt="iso: a floating tilt-shift diorama of Pisa"><br><b>iso</b><br><sub>isometric tilt-shift dioramas floating over a gradient<br><code>engine/iso/</code> · <code>_iso-template</code></sub></td>
</tr>
<tr>
<td align="center"><img src="docs/media/styles/rbx.jpg" width="150" alt="rbx: a blocky avatar carrying a corgi off a football field"><br><b>rbx</b> (blocky avatars)<br><sub>a blocky-avatar sandbox game: studded baseplates, chat log, the "oof"<br><code>engine/rbx/</code> · <code>_rbx-template</code></sub></td>
<td align="center"><img src="docs/media/styles/anime.jpg" width="150" alt="anime: an anime tutor character in a sunny library"><br><b>anime</b><br><sub>a VRoid Studio character (VRM) on voxel sets, pixel captions<br><code>engine/vroid.js</code> · <code>engine/pixelcaps.js</code></sub></td>
<td align="center"><img src="docs/media/styles/flat2d.jpg" width="150" alt="flat2d: a cartoon kid inventor in thick outlines"><br><b>flat2d</b><br><sub>flat 2D cartoon (Canvas 2D), boiling ink outlines<br><code>engine/flat2d/</code> · <code>_flat2d-template</code></sub></td>
</tr>
<tr>
<td align="center"><img src="docs/media/styles/mg.jpg" width="150" alt="mg: a flat vector beach crowd clapping"><br><b>mg</b> (motion graphics)<br><sub>Kurzgesagt-like flat vector explainers, live charts and counters<br><code>engine/mg/</code> · <code>_mg-template</code></sub></td>
<td align="center"><img src="docs/media/styles/toy3d.jpg" width="150" alt="toy3d: a hippo outside a burger joint"><br><b>toy3d</b><br><sub>toy-like rig people, warm sets, many places<br><code>engine/rig.js</code> · <code>engine/sets/</code></sub></td>
<td align="center"><img src="docs/media/styles/voxel.jpg" width="150" alt="voxel: a blocky giant towering over a blocky town"><br><b>voxel</b><br><sub>a blocky-game world of 1 m cubes and pixel-art tiles<br><code>engine/voxel/</code> · <code>_voxel-template</code></sub></td>
</tr>
<tr>
<td align="center"><img src="docs/media/styles/toon.jpg" width="150" alt="toon: a shed upgraded into a brick university"><br><b>toon</b><br><sub>big-headed cast, 60 fps camera + kicks, one word on screen at a time<br><code>engine/build/</code> · <code>/new-build</code></sub></td>
<td align="center"><img src="docs/media/styles/sim.jpg" width="150" alt="sim: a cut-away bedroom in a dollhouse house"><br><b>sim</b><br><sub>Sims-like realistic people, cut-away dollhouse sets<br><code>engine/sim/</code> · <code>_sim-template</code></sub></td>
<td align="center"><img src="docs/media/styles/pixel.jpg" width="150" alt="pixel: a street outside a school, rendered in chunky blocks"><br><b>pixel</b><br><sub>any 3D scene in chunky n×n blocks + mosaic cuts<br><code>engine/pixel.js</code> · <code>_pixel-template</code></sub></td>
</tr>
</table>

Start a reel in any style with `npm run new -- NNN-slug --from _<style>-template` (toon reels start from `/new-build`, anime
from an existing reel such as `--from 067-vex-deceive`). The two Blender styles start from their commands: `/roblox <idea>` for
roblox hd, `/love-story <idea>` for pastel toon.

## How it works

**Reels (`videos/`)**: a Three.js or Canvas 2D scene that headless Chrome renders frame by frame, Python-synthesized music
and sound, ffmpeg to 1080×1920. Narrated reels use ElevenLabs or Fish Audio voices with word-level timing.

1. **Story:** `story.json` (text, timings) or `script.json` (narration, voiced by `tools/narrate.py`).
2. **Shots:** `shots.js` builds the scene from `engine/sets/*`, the rigs and props, and defines cameras and poses.
3. **Stills first:** `node tools/render.mjs NNN-slug --stills …` + `tools/sheet.mjs` make a contact sheet. Claude looks at
   it and fixes framing, blocking and light before spending minutes on a full render.
4. **Audio:** `cues.json` → `audio/synth.py` → `audio.wav`, with its own loudness and music-dropout check.
5. **Render and QC:** `node tools/render.mjs NNN-slug` → `final.mp4`, then the checklist at the bottom of `CLAUDE.md`.

<p align="center"><img src="docs/media/qc-sheet-014.jpg" width="90%" alt="One frame every 2 seconds of video 014, used to find static stretches"></p>

**Films (`films/`)**: Python builds every scene in Blender 5.2 (Cycles); a render farm renders the frames (AWS or any GPU
cloud over SSH via `tools/farm_ssh.py`, Modal, or the local machine); Python mixes, grades and cuts. Motion and pacing are
measured per shot (`tools/motion.py`, `cammotion.py`, `calm.py`), and big films hand their sets to parallel builder
subagents.

```mermaid
flowchart LR
  subgraph R["Reels · videos/NNN-slug/"]
    S["story.json / script.json"] --> K["engine/ (Three.js)"]
    J["shots.js"] --> K
    K --> H["headless Chrome"] --> F["ffmpeg"]
    C["cues.json"] --> A["audio/synth.py"] --> F
  end
  subgraph M["Films · films/slug/"]
    B["blender/set_*.py"] --> BL["Blender 5.2 Cycles"]
    BL --> FA["render farm<br/>AWS · SSH GPUs · Modal"]
    V["ElevenLabs voices + music"] --> MX["mix + grade + cut"]
    FA --> MX
  end
  F --> O["final.mp4"]
  MX --> O
```

## Engineering notes

**Deterministic frames.** `tools/render.mjs` sets the timeline to t = i/30, screenshots each frame and pipes it into
ffmpeg; all randomness goes through a seeded `rng(seed)`. A still at 12.0 s is exactly frame 360 of the video, so the
frame you approve is the frame that ships.

**Sound with no samples.** `audio/synth.py` builds every instrument and effect in numpy/scipy from a cue sheet, then
measures loudness, true peak and any 50 ms window where the music drops out. The house rules are enforced by a number in
the log.

**Voices that set the clock.** `tools/narrate.py` voices each line, checks every take with a whisper transcript, and lays
the shots out from per-word timestamps, so cuts land on the words they show.

## Tech stack

| Layer | Used |
|---|---|
| Reels | three.js 0.170 + our own rigs, sets and props (`engine/`); Canvas 2D for flat2d + mg; VRM characters (`engine/vroid.js`) |
| Films | Blender 5.2 Cycles driven by Python; `films/_toon`, `films/_roblox` character kits; AWS EC2 GPUs / SSH farms / Modal |
| Rendering | puppeteer-core driving Chrome (WebGL2); ffmpeg |
| Audio | Python 3, numpy, scipy (`audio/synth.py`) |
| Voices | ElevenLabs and Fish Audio (optional); macOS `say` as the free scratch voice; faster-whisper to check takes |
| Automation | Claude Code slash commands, parallel sessions and subagents |

## Getting started

Needs **Node 18+**, **Google Chrome** and **Python 3 with numpy + scipy**. The full walkthrough, and a prompt that sets
everything up for you in Claude Code, is in [GET-STARTED.md](GET-STARTED.md).

```bash
git clone --depth 1 https://github.com/dylann4500/EDStudio.git
cd EDStudio
npm install
npm run doctor                                                       # every line should be ✅
node tools/render.mjs _template --stills 2,6,9 && node tools/sheet.mjs _template
```

Open `videos/_template/stills/_sheet.jpg`. A lit bedroom with a parent walking in means you're set.

<details>
<summary>Make a video by hand</summary>

```bash
npm run new -- 020-my-video                          # scaffold from the template
# edit videos/020-my-video/story.json + shots.js
node tools/render.mjs 020-my-video --stills 1,5,9   # still frames -> videos/020-my-video/stills/
node tools/sheet.mjs 020-my-video                    # one contact sheet of all stills
python3 -I audio/synth.py 020-my-video               # music + SFX from cues.json -> audio.wav
node tools/render.mjs 020-my-video                   # -> videos/020-my-video/final.mp4
```
Flags: `--preview` (fast draft), `--from 20 --to 28` (time range), `--cam top` (bird's-eye debug view).
</details>

## Repository layout

```
.claude/commands/  the slash commands: love-story, roblox, new-vex, new-povstory, new-build, new-biography, new-video, new-film, operation
engine/            the reel engine: core, rig, props, sets/ (59 locations), globe, sky, pixel pass, VRoid characters
engine/<style>/    build/, sim/, flat2d/, voxel/, iso/, mg/, rbx/, povstory/: one folder per look or genre kit
videos/            one folder per reel (story/script, shots.js, cues.json, caption.md, final.mp4); _<style>-template/ starters
films/             Blender films: _template (the engine), _toon (pastel toon) + _roblox (roblox hd) kits; each film's own folder is private
audio/             synth.py: procedural music + sound effects
tools/             render, stills sheet, narrate, pace/motion checks, caption check, upload/preview copies
docs/              one method page per genre (LOVE-STORY, POVSTORY, BUILD, BIOGRAPHY, PROMO, MOMMY-REELS, FILMS…),
                   FORMAT + TONES + STYLES (style), OPERATION + lanes/ (the channel), reference/, media/
ops/               the operation's state: ledger, idea backlog, research digests
CLAUDE.md          the rule book for AI agents: style, engine cheat sheet, hard-won lessons
```

## Status and limits

- **Voices are optional.** Without an ElevenLabs or Fish Audio key, narration falls back to the macOS `say` voice.
- **Films need a GPU farm** for a final in reasonable time (a ~3 min love story is a few hours on 4 cloud GPUs); reels
  render locally in minutes.
- **Posting is manual.** Claude delivers the file and the caption; you post it.

## License

The code, tools and documentation are open source under the [MIT License](LICENSE). Use them for anything, including
commercial work, as long as you keep the copyright notice. The MIT License does not cover the rendered videos and images
(`videos/*/final.mp4`, `docs/media/` and any other render), the Vex character model (`videos/054-goth-tutor/vex.vrm`), or the
channel names, handles, avatars and other files in `brand/`: those are all rights reserved. Third-party components keep their own licenses.
