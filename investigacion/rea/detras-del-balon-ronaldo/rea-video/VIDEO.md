---
videomd: 1
name: reel
description: 'Ronaldo won a World Cup cleaning boots, without playing a minute; youngest of the squad, mocked as ''boca de lata''; the star made him fetch coffee and clean his boots Made with (inferred): 2D animation 100%'
source:
  file: reel.mp4
  sha256: d0a824b8ee0c7c1e421dc631e3f2d8b2334608f7640b1951a5898b6649b45534
  duration: 67.3
  size: 720x1280
  fps: 30.0
  aspect: '9:16'
shots: 13
lang: en
made_mix:
  anim_2d: 1.0
confidence: 0.7
readers:
- tools
- agent
open_questions: 14
generator:
  name: rea-video
  version: 0.1.0
---

# reel.mp4

**Verdict** (inferred): Mixed production: 2D animation 100% (100% of the duration rests on the visual check, with no AIGC label or frame-rate evidence behind it); overlays: styled text, text labels, static graphics, subtitles, title (composited in code / an editor); packaging: 96 subtitle lines, styled text ×2, text labels ×71
**Narrative**: #01 grab attention → #02 set the scene → #03 the star made hi… → #04 turn → #05-06 deliver the conclusion → #07 8 years later he… → #08 8 goals, two in … → #09 Kaká barely play… → #10 would you have c… → #11 who is next? ask… → #12 call to action → #13 follow the accou…
**Made with** (inferred, by duration): 2D animation 100%
**Remake**: 13 2D animation shots → 9 generation units, 9 MiniMax H3 / H3 Max calls

## Next steps

- Remake: Capsule Cinema does the generation, assembly and checks. `rea-video remake <this dir>` hands over to it, does what can be done automatically and keeps the original elsewhere; `remake/status.md` says per shot what is left. Add incoming clips to `remake/mine.json` and run it again
- AI shots: prompts are in the generation units of `video/remake.md`; for automatic generation use Capsule Cinema: `scripts/remake_reference.py prepare <this dir>`, then `run <jobs.json> --dry-run` (paid: ask the user first)

## Open questions

- Shot #1 (0.0–7.7s): 2D animation rests on a single image reader (the tools cannot measure this class): 2D animation is easily confused with code-driven motion g…
- Shot #2 (7.7–18.2s): 2D animation rests on a single image reader (the tools cannot measure this class): 2D animation is easily confused with code-driven motion …
- Shot #3 (18.2–24.2s): 2D animation rests on a single image reader (the tools cannot measure this class): 2D animation is easily confused with code-driven motion…
- Shot #4 (24.2–33.7s): 2D animation rests on a single image reader (the tools cannot measure this class): 2D animation is easily confused with code-driven motion…
- Shot #5 (33.7–35.5s): 2D animation rests on a single image reader (the tools cannot measure this class): 2D animation is easily confused with code-driven motion…
- Shot #6 (35.5–38.5s): 2D animation rests on a single image reader (the tools cannot measure this class): 2D animation is easily confused with code-driven motion…
- Shot #7 (38.5–41.1s): 2D animation rests on a single image reader (the tools cannot measure this class): 2D animation is easily confused with code-driven motion…
- Shot #8 (41.1–44.9s): 2D animation rests on a single image reader (the tools cannot measure this class): 2D animation is easily confused with code-driven motion…
- 6 more, see the `flag` lines in `video/timeline.md`

## Map

Read this page first; for detail, open only the file you need. Each line is `path | ~tokens | what is in it · when to read it`; paths are relative to this directory.

```videomd-map
video/timeline.md | 1266 | Timeline: one line per shot · what a stretch says, which shots need review, how a shot was made
video/content.md | 353 | Content and structure · what it says, the narrative line, structure, the script
video/cast.md | 53 | Cast, scenes and props · reference images for characters, first-frame prompts
video/sound.md | 59 | Sound · voice, music, sound effects, beats and sources
video/rhythm.md | 731 | Rhythm and key frames · when cuts and transitions happen, shot lengths, the change curve, key frames of each shot
video/packaging.md | 5166 | Packaging · subtitles, styled text, stickers, picture-in-picture: timing and style
video/remake.md | 4614 | Remake plan · generation units, shoots, code builds, real material to collect, acting and emotion
video/shots/*.md | 737 | Per-shot detail, tokens per file on average · checking one shot: what is seen, the inference and its basis, prompts, frames
breakdown.json | 123298 | Full raw data · for programs; a model rarely needs it
shots/ | - | contact sheet, first and last frame of each shot · checking by eye
storyboard.jpg | - | storyboard of the whole video · the whole video at a glance
stems/ | - | voice, music and effects stems · listening, remaking the sound
packaging/ | - | subtitle files, packaging timeline, sticker frames · remaking subtitles and packaging
frames/ | - | picture scenes: full-size frames, the drawn layer cut out and sampled, measurements · remaking rendered pictures
audio.png | - | waveform and beat chart · seeing the rhythm
```

## How to read

- One shot per line: `#<n> start-end (s) | key value | …`. A key ending in `~` is the tools' inference; keys without it are visible on screen or measured directly.
- `story` job in the story and the point · `seen` what is on screen · `act` acting (emotion, strength, face) · `camera` camera move · `overlay` overlays · `made~` how it was made (inferred) · `material~` where the material came from (inferred) · `remake` remake route · `flag` needs a second look
- Full detail for a shot is in `video/shots/<n>.md` (e.g. `video/shots/07.md`).
- What is “seen” can be checked against the frames; what is “inferred” is the tools' and image readers' judgement, with the basis in each shot file. When they disagree, trust the frames.
