# Animated love-story reels: the method

Bittersweet animated love stories. Each reel is **vertical 1080×1920, about 3–3.5 minutes**, built in Blender 5.2
(Cycles) from Python, rendered on rented cloud machines and voiced with ElevenLabs.

This page holds every rule and preference that came out of the first three reels (December 2026):
- **"Good Morning, June"**: a *Notebook* / *A Moment to Remember* remix, scored to Rachmaninoff;
- **"The Someday Jar"**: from the opening of *Up* and *The Gift of the Magi*;
- **"Circled"**: from *Love Letter* and *The Shop Around the Corner*, with a short product plug.

Their folders stay on the owner's computer (music, voice takes and keys can't go in a public repo). The method, the
character kits (`films/_toon/`, and `films/_roblox/` for the blocky game-avatar look) and the general film pipeline
(`docs/FILMS.md`) are all here.

**Start a reel with `/love-story <idea>`** (soft toon look) **or `/roblox <idea>`** (blocky avatars with decal faces;
any story). Both walk through this page in order and stop only at the check-ins in §9. These are films, not reels:
none of CLAUDE.md's reel rules (HUD, opening question card, end card) apply, except where this page says so.

---

## 1. The references and the look

| What | Reference | What to take |
|---|---|---|
| Story, script, pacing, faces | the studgang Roblox love story, instagram.com/reels/Dg0ONoqE6rH (178 s) | the hero narrates his own life with dialogue cut in; comedy first, misdirection, a reveal that wrecks you, callbacks; one-word captions |
| Animation look | onetwistlater, instagram.com/reels/Df5bAWFKNVX | soft pastel 3D, simple round-headed toy-like characters with drawn ink faces, mitten hands, cloud-puff hair, warm window light, shallow depth of field, a cut every 1–2 s |

Match the second reel's look and production quality, but vertical. A photoreal film like `films/avalon` only shows the
ceiling; the style here is stylized animation.

## 2. The story

**Rules (firm):**
- **Realistic.** No superpowers, magic rules or sci-fi devices. A colour-blind-until-you-meet-your-soulmate premise
  was rejected for this reason.
- **The hero narrates in first person, looking back from years later.** Past tense, short punchy sentences, a bit
  funny, like the studgang narrator. Never a third-party presenter ("This is Jake…" read as one).
- **The first three words are always "In this town",** as a hook only. Never use the "in this town, everybody… except
  me" premise structure.
- **The love story and the characters carry the reel.** Anything else (a job, a hobby, a product) is a small ritual
  inside it, never the subject.

**Craft:**
- **Draw from a great bittersweet novel, film or drama, then make it ours.** Take the structure, never the signature
  images (no balloons or flying house from *Up*, no library cards from *Love Letter*).
- **Structure:** charm and comedy first so the audience gets attached; a misdirect; the reveal; then a quiet ending.
- **Plant every clue as a joke or as nothing the first time.** In the reveal, replay those moments from the other
  person's side (a reminiscence inset, §6).
- **Callbacks:** a line, an object or a place from the first minute pays off in the last.
- **Bridge every jump in time or mood with a narration line.** For example, "But then… she started to forget things."
  came before the forgetting montage; without it the jump confused the owner.
- **Give the sad scenes room.** The owner felt one doctor's-office scene was "a tiny bit rushed". A long, wordless
  ending under the last chords is good: "a beautiful sort of illustrative scene".
- **Present ideas as pitches first** (5–8 lines each: source, setup, ritual, loss, twist, last line, a sadness and twist
  score), let the owner pick, then write the full script.

**Seed bank** (pitched to the owner, not yet made):
- *Cyrano*: he writes his friend's love texts; at her wedding, she says she always knew.
- *Your Lie in April*: "practice dates" with a girl who never liked the other boy; a heart condition.
- *The Notebook*: 365 letters a mother hid.
- *Past Lives*: a childhood napkin promise, one evening as adults.
- *P.S. I Love You* / *The Fault in Our Stars*: a framed gift every anniversary, and he hid his own illness.
- *Up* / *Gift of the Magi*: "Pretend Money", a pretend stock game she secretly made real.

**Script file:** `films/<slug>/STORY.md` holds the beat sheet, every line with the speaker, rough timings, stage
directions, where the music peak lands, and the planted clues listed with their payoffs. Aim for 3:00–3:40. Get the
owner's approval before recording.

## 3. Voices (ElevenLabs)

**Plan and model:**
- **Characters:** the plan used had 40,000 characters a month, shared by every reel, so check
  `GET /v1/user/subscription` before a big batch.
- **Formats:** on that plan only mp3_44100_128 and pcm_24000.
- **Model:** eleven_v4 with audio tags; stability 0.4, similarity 0.8. `voice_settings.speed` does nothing on v4.

**Cast:**

| Role | Voice (id) | Format and processing |
|---|---|---|
| Hero / narrator | Adam (`pNInz6obpgDQGcFmaJgB`) | pcm_24000, then pitched up **+3.5 semitones by resampling only**: `ffmpeg -af "asetrate=24000*1.2240,aresample=48000"` |
| Heroine, young | Jessica (`r1KmysJdVYZjJCm4mL3b`) | **mp3_44100_128** (her 24 kHz takes sounded rough) |
| Heroine, old | Carol (`5u41aNhyCU6hXOcjPPv0`) | pcm_24000 ("sounded smooth") |
| Daughter, nurse, kid | Nichalia (`acCWxmzPBgXdHwA63uzP`), Irene (`NkMe1eztMQReztnhYfeX`), Tilly (`MkTSSXNgnBULS6ek4pon`) | mp3_44100_128 |

**Why the narrator voice is set up this way:**
- The owner wanted the high, playful, young narrator of the Roblox story reels (measured at ~205–235 Hz median).
- Those creators seem to pitch up a good adult voice rather than use a kid voice. Adam at +3.5 semitones (~150 Hz)
  won: +9–10 semitones was "too pitched up", and a ready-made "Little Dude" voice sounded close but less natural.
- Resampling raises the pitch and the speed together (1.224×). That faster pace was wanted ("a tad slow" before), so
  the narrator runs about 3.5 words/s.
- **The hero's own dialogue inside the story is the same narrator voice, even as a kid.** Only the other characters
  get their own voices.

**Hard-won audio rules:**
- **Never time-stretch or formant-shift.** Rubber Band's pitch shift sounded "metallic"; plain resampling sounded
  clean. The owner's bar: "clean crisp voice audio with no jitters".
- **eleven_v4 tags like [softly] or [quietly] make the narrator whisper.** Record those lines with no tag, at stability 0.5.
- **A rough or creaky word** (one "One" in "One pistachio" was): re-record that line with stability 0.5 and no
  emotion tag, make several takes, pick by ear-proxy (high harmonics-to-noise, no creak), confirm with whisper.
- **Check every take with faster-whisper** (a transcript match per line) before cutting. It needs a Python ≤ 3.12 venv.
- **Send a voice-plus-music cut (.m4a) for the owner to hear on a phone before any animation.**

## 4. Pacing

The owner said there was "quite a bit of dead space… we don't want too much of that", and on a later reel, "some
pauses / deadspace is a bit too much".
- **Gaps:** 0.18 s between lines inside a scene, 0.4 s at a cut.
- **Silent beats:** about 1 s or less; the big moments about 2 s or less.
- **The exceptions are the sad scenes** (give them room) **and the wordless ending.**

## 5. Music

- **The owner picks the piece.** Use a track you are licensed to use. Many famous classical pieces are public domain,
  but a specific *recording* usually isn't, and a platform may mute a reel that uses a commercial recording. Keep the
  file out of git.
- **Analyze it first:** a loudness and chroma map, its sections and its climax (see `docs/FILMS.md` §5).
- **The music never cuts out.** The owner's latest rule: "ideal case is if the music is continuous and there's no
  weird cuts unless they blend really seamlessly".
  - Play the recording UNBROKEN from its first note, pinned at one point: the climax on a key word or moment.
  - Let the theme or piano enter on a chosen line instead of looping to fit.
  - The only join is at the very end: from a breath (silence) into the silence before the final chord, on a cadence.
  - Searched crossfades in mid-piece still sounded "choppy", and an unsearched one sounded like "a glitch".
- **Place the climax on the story's emotional peak**, e.g. the old heroine's moment of recognition. The quieter music
  after it carries the loss; the final chords carry the wordless last shot.
- **Background sound before the music is one smooth bed, never per-shot room tones** (the owner on the Someday Jar's
  first seconds, Dec 17: a slight background noise that "cut and changed twice before the music comes in… makes it
  seem low quality"). The reel's `sound/foley.py` laid a room tone per shot, each levelled on its own with 60 ms fades,
  and the short opening shots put those changes in the gaps between the first lines. Run ONE bed from frame 1 that
  eases in (~0.6 s) and dissolves under the music as it enters (~1.8 s); fade the next room in over a second. Same for
  any run of short shots in one place, and anywhere the music is not yet covering a change of room.

## 6. Picture

**The character kit is `films/_toon/`** (see its README). It gives:
- big matte sphere heads with a thin camera-only outline whose width stays constant on screen;
- flat ink faces built as shape-keyed meshes (eyes, brows, mouth, glint, blush, freckles, wrinkles, blue tears that
  well and roll);
- soft fabric bodies with two-bone-IK arms, mitten hands, cloud-puff and metaball hair;
- walks with planted feet, lip sync from the voice files, blinks and breathing.

Characters face +X at yaw 0. Tears must be clearly blue; pale ones vanished on a white head. Avoid little blobs near
the mouth: a mustache read as a nose.

**Lighting (the owner's note on the first preview: warmer, more mood):**
- One dominant warm key, e.g. a low sun through a window, with the flat fills kept low. A big front light makes the
  pastel look flat.
- Key the lights per shot to the story (the room warms toward the climax and cools a step with each loss).
- Grade per section in a post pass over the frames, so the mood can be tuned on the draft.

**Acting:** every beat must read on the face and the body, not just through camera moves.
- Recognition building: brows lift, eyes soften, a lip quiver before the smile.
- Shock into heartbreak: eyes wide, brows pinched up, a trembling mouth, tears welling.
- Warm teasing: a squinty smile and a head tilt.
- Add head tilts, hands and leaning in.

**No static shots, ever (the owner on June's second draft, Dec 13):** "we don't want dead scenes… or static still shots…
the facial expressions could do more work… we have freedom to let these characters have emotions". The draft measured
0.3–1.0 on `tools/motion.py` for almost every shot: locked-off cameras, frozen bodies, faces that hardly changed. Rules:
- Every camera moves (a push, an arc, a track, a crash zoom) plus a small handheld drift (`perf.handheld`). But only
  ONE deliberate move per shot: on the rebuilt shop the owner said "a littttle bit too much camera movement now like
  lots of small side top side / camera shaking… tone it down" and "still ofc want to maintain the solemnness while
  stil keeping it user retention". No camera sway/bob on top of the move; sad scenes get slow pushes and pulls, and
  their life comes from cuts, acting and faces. A motion score of ~1.5 is fine for a solemn beat whose faces move.
- **Aim the camera at a STEADY head, never the live one.** Most of that wobble came from the aim: each lens looked at
  the actor's actual head every frame, so every idle bob, nod, laugh-shake and hop went straight into the frame. Pose a
  copy with the life stripped out, aim at its head, then put the real pose back: the actor moves inside a still frame.
- Every character in frame has `perf.add_life` (a wandering head, a swaying torso, weight shifts, eye darts) and hands
  that do things; talkers nod and lift their brows on the stressed words (`Talk.accent`) and shape their mouths per
  syllable (`Talk.mouth`).
- Faces come from a shared vocabulary (`perf.FACES`: tease, fear, cry_happy…) pushed further than feels safe, and they
  CHANGE in a shot: a reaction lands 0.1–0.25 s after its cause with a small overshoot (`perf.react`).
- **Make the open mouths big.** At phone size the first kit's laugh, gasp and scream were dots; June's kit doubled them.
  Shape keys blend from the first shape, so a mouth at weight 0.5 is half its size. Even June's second enlargement left
  Milo's "You knew?!" scream at 9 % of his face in a close-up; the takes (o, gasp, scream, laugh) went up ~1.4× again.
- **Float big mouths ~1 % of the head radius off the skin.** Shape keys move vertices in straight lines, so a partly
  open or mixed mouth (scream + gasp) cuts a chord through the sphere and the head shows through as white specks.
  June's mouth Feature uses `rows=6, lift=0.012`.
- A line like "she came in every day that summer" or "every morning…" is a MONTAGE: several short shots (each its own
  shot ID), each instantly a different day (outfit, light, weather, angle, pose), or one time-lapse where the world
  moves fast around a still subject. Long dialogue shots become shot / reverse shot. June went from 63 shots to 99.
- A "different, bad morning" must look different at a glance: weather, light, colour grade, a shakier camera.
- Target 2.5+ on `tools/motion.py` per shot (measured upright on a vertical frame).

**Reminiscence insets:** when a line echoes the past, show that past shot in a soft feathered circle in an upper
corner: warm, a little faded, a thin halo, 0.45 s fade in and 0.6 s out. Crop it on the face.

**Captions** (the owner: "mostly one word at a time like those, since they are engaging and keep user retention, so
long as they aren't too distracting"):
- One word per caption, timed to the voice word timings. Two tiny words may share one where splitting would flicker.
- Big bold type with a strong outline or shadow, coloured per speaker.
- One fixed spot in the lower-middle, clear of faces. A small quick pop-in at most: no bounce or shake.
- Nothing on screen during wordless beats, and never a caption over on-screen text the viewer must read.
- Show the owner a sample frame before burning captions into the whole reel.

**Framing in a vertical frame:**
- Cut every 1–2 s.
- Frame from MEASURED head positions: a leaning character's head can be 0.1–0.2 m from where its root says.
- Over-the-shoulder shots need the lens about 35° off the line between the two heads.
- More toon lessons collect in `docs/FILMS.md` §14, "Hard-won rules".
- **Solve close-up cameras on text, don't guess them** (Circled's stock pages): half the first sheet lost the circled
  letters off the top of the frame, because a tilted lens on a tilted page doesn't frame what a flat "height" formula
  says. `fit_cam(points, box)` (in Circled's own `blender/set_paper.py`, kept off the repo) projects the points through the camera and moves the
  target and distance until they all sit in a box clear of the caption band; long messages slide a window of 5–6
  letters that keeps the letter being circled ~60 % down the frame. Check without rendering: open the blend in Blender,
  `world_to_camera_view` every circle at sampled frames, and count how many are in frame.
- **Logic pass before every draft (the owner on Circled's first draft, Dec 13: "there are some logic errors like when he
  walks through the stairs, or when it says 'Thank you. For the ocean' thats not the boy saying it… look out for
  these too").** Have one reviewer (a subagent) go through EVERY shot of the draft with contact sheets labelled with
  the words spoken at each frame, and check: who is talking (only the on-screen speaker's mouth moves; the narrator's
  V.O. is never lip-synced, by the young OR the old hero), props in hands and passing between people (a page handed
  over must be in the giver's hands first), one prop in one place (Iris's pencil was behind her ear AND drawing by
  itself), bodies through stairs/rails/wagons, outfits continuous within a day, the time of day/season matching the
  line, and set-ups paid off on screen (the dented hedge, the closed curtain). Circled's draft 1 had 18 of them.
  Then each set's builder fixes its own.
- **Motion blur exposes Euler flips:** an aimed camera or an IK hand can switch to the equivalent Euler triple between
  two frames, and the motion blur then spins it through 180° inside one exposure: a white veil or a blur blob. Bake
  every rotation as the Euler CLOSEST to the previous frame's (`mat.to_euler("XYZ", prev)`), not `make_compatible`
  (which only fixes whole turns); and never snap a prop to its park spot mid-shot (shrink it in place). Circled's
  core.py does this since Dec 13.
- **Per-shot camera travel lives in the engine, not in every shot:** Circled's core.py adds an eased arc (`ORBIT[sid]`
  degrees about the aim point) and push (`PUSH[sid]`) plus `HANDHELD[sid]` on top of whatever camera a shot sets, CAPPED
  in metres (0.45 m arc, 0.5 m push): an angle about a far aim point swung one lens through a character's head.
- **A hand or arm attached to a close-up prop must lean AWAY from the lens:** the pencil hand leaned back toward a
  camera 15 cm above the page, so the forearm filled the frame as an orange blur. Lean it off to the side (it enters
  from the frame's edge) and keep the hand small at toy scale.

## 7. A product plug (optional)

When a reel carries a sponsor or a friend's product:
- **One short mention, 4–6 s, near the end.** The love story never becomes about the product; the owner picked the
  pitch where the product's world stayed "a small ritual".
- **Make it fit the story's ritual.** In "Circled", a paperboy writes love letters by circling letters in the
  newspaper's stock tables; at 76 he reads tickers in a trading app instead and circles her initial with his thumb.
- **Show the real app's look on a phone screen,** large and readable. Every other name on screen is made up.
- **No claims the product didn't earn.** A trading or finance app never gets credit for anyone's money: no returns, no
  profit numbers, no "got rich". Platforms are strict about these ads.
- **The caption carries no link and no plug.** The plug lives only in the video.

## 8. Rendering and cost

- **Stills on a cloud machine when the Mac is busy.** The Mac's single render lock is shared by every film; with three
  films in progress it was queued an hour deep. June's `tools/rstill.py` renders stills, sheets and whole-shot previews
  on one AWS c7a.48xlarge (several people at once, 64 threads each): a set builds locally in seconds, two stills come
  back in ~20 s. Six animators worked one set file each in parallel that way (the climax got its own copy of the room's
  set file so two of them could work in one room).


**Measured on the first reel:**

| Machine | Frame | Time a frame | Price |
|---|---|---|---|
| AWS `c7a.48xlarge` (192 CPU cores) | full 1080×1920 at 128 samples | ~30 s | ~$9.85/h on demand, ~$4/h spot |
| A fast Mac (Metal) | same | ~30 s | |
| AWS `g6e.2xlarge` (one NVIDIA L40S) | 1440×2560 at 96 samples, `--persist` | ~8 s | ~$2.24/h |
| AWS `g6e.2xlarge` | half-size 32-sample draft | ~1.8 s | |

One L40S is roughly 6× a 192-core machine at a quarter of the price.

- **A 3:38 reel is 6,540 frames at 30 fps** (the owner's Dec 12 steer: finals at 30 fps like the reference; Instagram caps at 30; the first reel rendered 5,224 at 24). On CPU machines that is about 43 big-machine-hours; on GPUs, a few
  GPU-hours.
- **Ask for the cloud GPU quota on day one.** AWS granted it in steps: 8 vCPUs first, one g6e.2xlarge, while a request
  for 96 sat open for days. Quotas are per region, and the other regions had almost nothing.
- **Draft the whole reel first** (half size, 32 samples) and send it with the audio; the owner reacts to that. Then
  render the final.
- **Persistent data (`--persist`) is for drafts only.** On one long run it drew a character's brows in the black ink
  material from mid-run on.
- **Before the final, compare settings side by side.** A soft toon look may not need 160 samples and 7 bounces. Try
  64 samples with 2 diffuse bounces on 3–4 frames (a close face with tears, a warm wide, a dark room), and keep it if
  nobody can tell.
- **Several reels in parallel:**
  - one Blender renders on the local Mac at a time (`tools/film.py` takes a lock);
  - tag every cloud machine `film=<slug>`, and agree an order (the first reel has priority);
  - before every launch, check what is running, and leave room under the quota for the reel ahead of you;
  - terminate machines as soon as the frames are pulled, and report the cost.
- The farm itself (rsync, shared queue, chunks, budget guard) is `docs/FILMS.md` §9.
- **Modal for drafts and shot checks (Circled, Dec 13; Modal is the owner's own money, so it needs his OK per film).**
  On L40S, a half-size 32-sample draft ran 1.1–1.6 s a frame: the whole 3:24 reel (6,300 frames) in ~25 min for ~$7.
  A quarter-size 12-sample pass of a dozen shots costs well under $1, so every builder scored its own shots with
  `tools/motion.py` on Modal instead of queueing for the Mac's render lock (`modal run farm.py --sets X --shots A,B
  --pct 25 --samples 12 --tag mot-X`, then `tools/film.py pull`). The farm skips frames already on the volume for a
  tag: re-render a changed shot under a NEW tag. The workspace runs ~10 GPUs at once; a second run queues.
- **The finisher lays insets in only as corner flashes:** `post/finish_frames.py` must skip the inset shot IDs when it
  builds the main sequence (`tl.INSETS` holds tuples; compare ids), or they play as extra seconds at the end and the
  picture runs longer than the sound.

- **The overnight final (June, Dec 13), what happened:**
  - **Spot machines get reclaimed mid-render.** One c7a.48xlarge spot was terminated an hour in; its chunks went back in the
    queue, and a replacement launched with `FARM_ROTATE=0.5` (start mid-queue) picked them up. Keep one on-demand machine
    in the mix so a reclaim never stalls the whole run.
  - **`aws login` sessions expire after a few hours.** The launcher's `extend`/`down` calls failed at 06:30 with an expired
    session; a profile with static keys for the same account (`AWS_PROFILE=research`) kept working. Check which profile
    works before you go to sleep on a render.
  - **A shot edited after the final started:** render just that shot under a new tag (`d3fix`), copy its frames into the
    main tag's folder so the main run skips them, and list both tags to the finisher (`finish_frames.py d3fix,d3`: the
    first tag holding all of a shot's frames wins).
  - **Grade the full-quality frames, not the drafts.** The 40-sample finals came out brighter than the drafts (pastel
    frames, mean ~200/255): a flat warm push and a linear contrast clipped skin red to 255 and erased June's brow,
    blush and tear. The finisher now fades the colour temperature out in the highlights, does contrast as an S-curve
    with the ends pinned, and rolls the highlights off (`shoulder`) where old Milo's pale head sat at 248/255. Check a
    face crop at full size after any grade change.
  - **The final settings:** `--samples 40 --threshold 0.04 --persist --chunk 8` at 1440×2560 on one g6e.2xlarge (6–8 s a
    frame) plus four c7a CPU machines (13–50 s); 6,530 frames in about 6 hours of wall clock. `--persist` was fine on
    the Linux farm (no ink brows); spot-check faces anyway.

- **The Dec 16 finals (Circled on Modal, Someday Jar Roblox on AWS), what happened:**
  - **Circled's whole final on Modal:** `FILM_LIMIT_METERED=160 modal run --detach farm.py --sets all --pct 100 --samples 40
    --threshold 0.04 --tag final` = 6,316 frames at 1080×1920 in 34 min of wall clock, 5.5 GPU-hours, ~$13. Then
    `tools/film.py pull final` (1 min) and `post/finish_frames.py final out/circled-final.mp4 --size 1080x1920 --crf 15
    --maxrate 24M --preset slow` (4 min on the Mac; Circled's finisher now takes `--crf/--maxrate/--preset` like June's).
    For one reel, Modal's ten parallel L40S beat a single AWS GPU on wall clock at a similar price.
  - **"Fewer camera moves" without re-animating: the template's `tools/calm.py`** (find the busy shots first with
    `tools/cammotion.py`). It scales a listed shot's camera
    motion toward one anchor frame (`calm.json`: shot → [k, "mid"|"end"|"start"]; position, rotation, lens and focus
    all scale by k, the anchor frame is untouched) and keeps the original set file as `<set>.precalm.blend`, so a re-run
    always starts from it. Measure each shot's motion first (screen widths a second) and calm only the dense stretches;
    leave tracking shots, gag whips, the opening crane and the ending pull-back alone. 27 shots at k 0.3–0.75 took the
    reel's total camera motion to 84 % of before. Check the frame farthest from each anchor in a Workbench blockout.
  - **L40S capacity in us-east-1 runs out.** On-demand g6e.xlarge/2xlarge failed in all four zones with
    InsufficientInstanceCapacity while one spot machine came up; a retry loop over the zones' subnets every 5 min got
    three more within 20 min. Tag each (`film=<slug>`) and give each its own farm run (`FARM_HOSTS=farm_hosts_<name>.json`,
    `FARM_REVERSE` / `FARM_ROTATE` so they start at different places; each run re-checks pulled frames before every chunk).
  - **Two Blender jobs per L40S.** One job on a g6e.xlarge rendered a Roblox frame in 7–8 s; two jobs on the same GPU
    (two hosts in farm_hosts.json with the same address and different `workdir`s) ran 9–11 s each, ~1.6× the throughput.
  - **48 samples at threshold 0.04 looked the same as 96 / 0.03** on the Roblox look (mean pixel difference < 1/255 on a
    close face, a dark wide, the jar label) at roughly half the time. `--persist` gave the same pixels (difference
    0.1–0.2/255) on sets with keyed light energies and shader values (the aurora, the paper), and ~1.5× faster.
  - **CPU machines are ~13× the cost per frame of an L40S.** The owner asked to "use all AWS compute", so four c7a
    machines (the whole 256 + 256 Standard vCPU quota) joined the four L40S for the last 100 min. A c7a.48xlarge
    rendered a 1440×2560 48-sample Roblox frame in ~12.5 s ($9.85/h on demand: ~$0.034 a frame); one L40S with two
    jobs did ~5 s a frame (~$0.003). The CPUs rendered 1,001 of 6,424 frames for ~$27 and saved ~25 min; the GPUs
    did the rest for ~$18. Both spot CPU machines were reclaimed after ~45 min (the farm marks their chunks "left
    out" and the other runs pick them up). Add CPUs only when the deadline is worth it, and say the price first.

## 9. Delivery

- `films/<slug>/out/final.mp4`: 1080×1920, 30 fps (timeline.py `FPS = 30` before any set is baked), captions burned in, plus a smaller phone copy.
- **Caption for the post:** a hook plus an emoji, an optional line, then hashtags. No links and no plugs, ever.
- **Approval points with the owner, in order:**
  1. the pitch;
  2. the script (and names);
  3. the music file;
  4. the voice-plus-music cut;
  5. look-dev stills;
  6. the moving draft;
  7. a captioned sample frame;
  8. the final.

## 10. Privacy (a public repo)

- Each reel's folder goes in `films/.gitignore`: the music, voice takes, casting files, keys and the farm's host list
  (it has machine addresses) must never be committed.
- The ElevenLabs key lives in the environment or an untracked `.env` file, never in code or chat.
- Commit only the method (this page), the kits (`films/_toon/`, `films/_roblox/`) and general pipeline fixes.
