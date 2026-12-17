---
description: Make a Roblox-style animated story reel (vertical, blocky toy avatars with decal faces, smooth Blender render, narrated) from any idea — love story, comedy, anything
argument-hint: "anything: 'a paperboy falls for the girl upstairs', 'in this town you feed the pigeons', or nothing for pitches"
---
Make one Roblox-style animated story reel from: **$ARGUMENTS**

The user wants this to be EASY: one line from them, everything else from you. Decide what you can, explain decisions
in a sentence, stop only at the check-ins. If the line says to skip check-ins ("surprise me", "just make it"), make
every choice yourself and only send the draft and the final.

**Read first, all of it:** `films/_roblox/README.md` (the blocky kit, the look, its check tools and lessons),
`docs/LOVE-STORY.md` (the whole method this reel follows: story, voices, pacing, music, picture, captions, render),
`docs/FILMS.md` §14. The reference reels and what we take from each are in the kit's README ("The look"). These are
films, not EDStudio reels: CLAUDE.md's reel rules don't apply. **Our own design only:** no game logo, name, UI, real
avatar items or sounds on screen or in the mix (the caption may say "Roblox-style" if the user wants).

What changes from `/love-story`:
- **Any story, not only love stories.** A love story follows LOVE-STORY.md §2 to the letter. Anything else keeps the
  same spine: the hero narrates in first person, opens "In this town", comedy first, a twist, a callback, a last beat
  that lands (funny or sad). Realistic unless the user asks otherwise.
- **The cast** = `blocky.Avatar` specs (skin, outfit, hair, face style) plus `anime.upgrade` for an anime girl (big
  sparkly eyes, wolf cut; shoot her nearly frontal). New face styles go in `tools/make_faces.py` `STYLES`.
- **Faster pacing:** a new picture every ~1.25 s in the funny half (median shot 1.3 s), 1.8–2.5 s in the sad half;
  every shot moves; flashbacks warm sepia; faces do the acting (a close-up of the speaker, then the reaction).
- **Renders at 1440×2560** (finished at 1080×1920), 48 samples, threshold 0.04, `--persist`.

1. **The idea.** Empty or vague → 3 pitches; a clear idea → 2 pitches built on it; a full story → straight to the
   script. Each 5–8 lines (source or premise, setup, the running gag or ritual, the twist, the last line).
   **Check-in 1:** which one (AskUserQuestion, your pick first).
2. **Set up (no questions):**
   ```bash
   python3 films/_template/tools/new_film.py <slug>
   mkdir -p films/<slug>/tools
   cp films/_roblox/blender/*.py films/<slug>/blender/ && cp films/_roblox/tools/*.py films/<slug>/tools/
   echo "<slug>/" >> films/.gitignore
   cd films/<slug> && PY=~/.cache/edstudio/sdxl/bin/python
   $PY -I tools/make_faces.py && $PY -I tools/make_faces_anime.py && $PY -I tools/make_props.py
   /Applications/Blender.app/Contents/MacOS/Blender -b -P tools/test_lineup.py -- --out stills/lineup --render --samples 32 --pct 60
   ```
   Set `FPS = 30` and `W, H = 1440, 2560` in `timeline.py` before anything is baked. Look at the lineup stills. Check the
   ElevenLabs key (environment or `~/.config/edstudio/.env`, never printed) and a faster-whisper venv; say plainly
   what's missing. The reel's folder is gitignored: commit nothing from it.
3. **Script** → `STORY.md` (beats, every line + speaker, timings, the music peak, the gags/clues and their payoffs).
   **Check-in 2:** send it; OK or notes.
4. **Music** (LOVE-STORY.md §5; a comedy can use a bouncier piece): offer 2–3 with their licences. **Check-in 3.**
5. **Voices** (LOVE-STORY.md §3 and §4 exactly), whisper-checked, cut, mixed. **Check-in 4:** the voice-plus-music cut
   (.m4a) to the phone.
6. **Cast + shot plan + sets.** Replace the example cast in `blocky.SPECS` (keep Rosie/Teddy only if the story is
   theirs), make the face atlases, write `timeline.py` (shots on the voice clock, `lines()`/`L()`/`DURATION` for lip
   sync), build `blender/set_<name>.py` per place with `world.py` parts (one builder subagent per set for 4+ sets).
   Frame every camera with `tools/blockout.py` + `tools/lenscheck.py` + `tools/framecheck.py` (and `camprobe.py` to fix
   one) BEFORE Cycles. **Check-in 5:** look-dev stills; OK or notes.
7. **Checks before the draft:** blockout every shot, `tools/cammotion.py` (busy but never frantic; `tools/calm.py`
   for dense stretches), the logic pass (LOVE-STORY.md §6), a dark-frame scan of the preview.
8. **Draft:** half size, whole reel, audio + one-word captions. Ask once where to render: Modal (the owner's own money;
   ~$7 a draft) or AWS credits (`tools/farm_ssh.py`, two Blender jobs per L40S, machines tagged `film=<slug>`,
   terminated when the frames are pulled). **Check-in 6:** the phone copy; notes → fix → repeat.
9. **Check-in 7:** one captioned sample frame before burning captions in.
10. **Final:** render, finish to `out/<slug>-final.mp4` + `-upload.mp4` (the one to post) + `-phone.mp4` (< 30 MB),
    loudness ~−14 LUFS, a contact sheet and face crops, `caption.md` (hook + emoji, optional line, hashtags; no link,
    no plug). Send the phone copy, paste the caption, say which file to post and what was spent.
11. **Write down what you learned** in `films/_roblox/README.md` (Lessons) or `docs/LOVE-STORY.md`, and kit fixes in
    `films/_roblox/` (tested on a fresh template copy). Only those go in git.
