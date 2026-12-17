---
description: Make an animated love-story reel (vertical, ~3 min, soft toon look, narrated by the hero) from any idea, or none — pitch → script → voices → music → sets → draft → final
argument-hint: "anything: 'a mailman and the woman on his route', 'from Past Lives', 'make it really sad', or nothing for pitches"
---
Make one animated love-story reel from: **$ARGUMENTS**

The user wants this to be EASY: they type one line and you do everything else. Decide what you can, explain decisions
in a sentence, and stop only at the check-ins below. If the line says to skip check-ins ("surprise me", "no check-ins",
"just make it"), make every choice yourself and only send the draft and the final.

**Read first, all of it:** `docs/LOVE-STORY.md` (every rule and preference the owner gave: the story rules, voices,
pacing, music, picture, captions, render costs), `films/_toon/README.md` (the character kit) and `docs/FILMS.md` §14
(hard-won rules). These are films, not EDStudio reels: CLAUDE.md's reel rules (HUD, question card, end card) don't apply.
Want the blocky game-avatar look instead of the soft toon? That's `/roblox`.

1. **The idea.** Empty or vague → pitch 3 love stories (LOVE-STORY.md §2: realistic, the hero narrates from years later,
   opens "In this town", charm → misdirect → reveal → quiet ending, each drawn from a great bittersweet book/film/drama
   but made ours; use the seed bank or new sources). A clear idea → 2 pitches built on it. A full story → go straight to
   the script. Each pitch: 5–8 lines (source, setup, ritual, loss, twist, last line, sadness and twist scores).
   **Check-in 1:** ask which (AskUserQuestion), with your pick first.
2. **Set up (no questions).** Slug = short, lowercase, dashes.
   ```bash
   python3 films/_template/tools/new_film.py <slug>
   cp films/_toon/blender/*.py films/<slug>/blender/
   echo "<slug>/" >> films/.gitignore
   ```
   In `films/<slug>/timeline.py` set `FPS = 30` and `W, H = 1080, 1920` before anything is baked. Check the tools once:
   Blender 5.2 at `/Applications/Blender.app`, a Pillow Python (`~/.cache/edstudio/sdxl/bin/python`), the ElevenLabs
   key in the environment or `~/.config/edstudio/.env` (never print it), and a faster-whisper venv (Python ≤ 3.12). Say
   plainly what's missing and how to fix it. Render the kit's lineup (`films/_toon/README.md`) to prove Blender works.
   The reel's folder is gitignored (voice takes, music and casting never go in this public repo): commit nothing from it.
3. **Script** → `films/<slug>/STORY.md` (§2 "Script file": beats, every line + speaker, timings, the music peak, planted
   clues and their payoffs, names). 3:00–3:40. **Check-in 2:** send the script; ask for OK or notes.
4. **Music.** The owner picks the piece (§5). Offer 2–3 that fit, with what the recording's licence is; analyze the
   chosen one (climax, sections) and plan it unbroken from the first note with the climax on the emotional peak.
   **Check-in 3:** which piece (or they send a file).
5. **Voices** (§3, exactly: Adam +3.5 semitones by resampling only for the hero, Jessica/Carol/… for the others, the
   tag and stability rules), check every take with faster-whisper, cut with §4's gaps, mix with the music.
   **Check-in 4:** send the voice-plus-music cut (.m4a) to the phone (SendUserFile); OK or notes.
6. **Shot plan** in `timeline.py`: a cut every 1–2 s, montages for "every day / every morning" lines, reminiscence
   insets in the reveal, light per shot (§6). Then the sets: `blender/set_<name>.py` each, built with
   `python3 tools/film.py build <set>`. For 4+ sets, give each set to its own builder subagent with a brief (FILMS.md §13).
   Every shot moves (one deliberate move), every face acts and changes, nothing illogical.
   **Check-in 5:** a few look-dev stills (send them); OK or notes.
7. **Checks before the draft:** `tools/motion.py` per shot (target 2.5+, ~1.5 for solemn beats), `tools/cammotion.py` (not
   too busy: calm dense stretches with `tools/calm.py`), the logic pass (§6: one reviewer subagent over every shot's
   contact sheet labelled with the words spoken), stills of every shot.
8. **Draft:** half size, 32 samples, whole reel, with the audio and one-word captions. Ask once where to render: Modal
   (the owner's own money: ~$7 a draft, ~$13 a final; needs his OK per reel) or AWS credits (`tools/farm_ssh.py`; tag
   machines `film=<slug>`, terminate them when the frames are pulled). **Check-in 6:** send the phone copy; notes →
   fix → repeat.
9. **Captions:** **Check-in 7:** one captioned sample frame before burning them in (§6 Captions).
10. **Final** (§8 settings: 40–48 samples, threshold 0.04, `--persist` spot-checked), finish to 1080×1920 30 fps:
    `out/<slug>-final.mp4` (master), `-upload.mp4` (~14 Mb/s, the one to post), `-phone.mp4` (< 30 MB, to send).
    Check loudness (~−14 LUFS), a contact sheet and full-size face crops. Write `caption.md` (hook + emoji, an optional
    line, hashtags; no link, no plug). Send the phone copy, paste the caption in full, say which file to post (the
    upload copy) and what was spent.
11. **Write down what you learned** in `docs/LOVE-STORY.md` (short, concrete, with the why) and any kit fix in
    `films/_toon/` (test it on a fresh template copy). Those are the only files from this work that go in git.
