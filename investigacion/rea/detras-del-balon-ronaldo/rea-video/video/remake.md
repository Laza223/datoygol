---
videomd: 1
part: remake
tokens: 4603
---

## Remake plan

### Step by step

This is a 3D / animation. Do the steps in this order; the detail for each is in the matching subsection below.

1. **Write the content**: write yours in the same 12 steps as the original (narrative line under “Content and structure”)
2. **Generate**: 9 calls (67 s), several shots each. Each shot gets one source frame for composition (subtitles erased, in `remake/refs/`), the swapped-in people, animals and products get reference images, and the prompt lists the shots in order
3. **Adapt the prompts to your model**: each unit's draft is already laid out in MiniMax H3 / H3 Max's shot, tag and audio format; refine it against the model's prompt guide before generating, or have the agent rewrite it against the guide
4. **Edit**: follow the order and lengths in the shot list; the original has 13 shots at 5.2s each; 1 transitions under “Edit”
5. **Subtitles and styled text**: import `packaging/subtitles.srt` and replace the words; timing and style under “Packaging layer”
6. **Put it together and compare**: hand the shots you made to the agent; it places them on the original timeline, keeps the original where yours are missing, and renders a side-by-side comparison with the original

**13 2D animation shots → 9 generation units, 9 MiniMax H3 / H3 Max calls**

### Generation units

- **How it is generated**: multi-shot from key frames

| Part | Shots | Time | Length | Prepare |
|---|---|---|---|---|
| G1 | #1 | 0.0–7.7s | 7.7s | reference images |
| G2 | #2 | 7.7–18.2s | 10.5s | reference images |
| G3 | #3 | 18.2–24.2s | 6.0s | reference images |
| G4 | #4 | 24.2–33.7s | generate 10s, trim to 9.5s | reference images |
| G5 | #5–#7 | 33.7–41.1s | generate 8s, trim to 7.4s | reference images |
| G6 | #8 | 41.1–44.9s | 3.8s | reference images |
| G7 | #9 | 44.9–55.1s | generate 11s, trim to 10.2s | reference images |
| G8 | #10–#12 | 55.1–63.3s | generate 9s, trim to 8.2s | reference images |
| G9 | #13 | 63.3–67.3s | generate 5s, trim to 4.0s | reference images |

**Why it is split this way**

- Grouping: consecutive shots share a call where they fit, ≤10s per call, ≤4 shots; a long stretch is cut at a scene change first
- Inputs: the model also takes reference video, but key frames are used here: one key frame per shot fixes composition and look, swapped-in things get their own images
- Audio: the model can generate action sound effects and ambience along with the picture
- Packaging: the text label, subtitle, counter, styled text on the generated shots is post-production packaging: keep it out of the prompts (erased from source references) and lay it back on from the packaging timeline after generation

**Frames to make first (13)**

When swapping people or products, or switching to shot-by-shot image-to-video, prepare each shot's first frame as below:

| Shot | Role | How | Reference images | Save as |
|---|---|---|---|---|
| #1 | first frame | text-to-image (or low-denoise I2I from source frame) | `shots/shot_001_first.jpg` (source first frame: composition and style reference) | `remake/redrawn/shot001.png` |
| #2 | first frame | text-to-image (or low-denoise I2I from source frame) | `shots/shot_002_first.jpg` (source first frame: composition and style reference) | `remake/redrawn/shot002.png` |
| #3 | first frame | text-to-image (or low-denoise I2I from source frame) | `shots/shot_003_first.jpg` (source first frame: composition and style reference) | `remake/redrawn/shot003.png` |
| #4 | first frame | text-to-image (or low-denoise I2I from source frame) | `shots/shot_004_first.jpg` (source first frame: composition and style reference) | `remake/redrawn/shot004.png` |
| #5 | first frame | text-to-image (or low-denoise I2I from source frame) | `shots/shot_005_first.jpg` (source first frame: composition and style reference) | `remake/redrawn/shot005.png` |
| #6 | first frame | text-to-image (or low-denoise I2I from source frame) | `shots/shot_006_first.jpg` (source first frame: composition and style reference) | `remake/redrawn/shot006.png` |
| #7 | first frame | text-to-image (or low-denoise I2I from source frame) | `shots/shot_007_first.jpg` (source first frame: composition and style reference) | `remake/redrawn/shot007.png` |
| #8 | first frame | text-to-image (or low-denoise I2I from source frame) | `shots/shot_008_first.jpg` (source first frame: composition and style reference) | `remake/redrawn/shot008.png` |
| #9 | first frame | text-to-image (or low-denoise I2I from source frame) | `shots/shot_009_first.jpg` (source first frame: composition and style reference) | `remake/redrawn/shot009.png` |
| #10 | first frame | text-to-image (or low-denoise I2I from source frame) | `shots/shot_010_first.jpg` (source first frame: composition and style reference) | `remake/redrawn/shot010.png` |
| #11 | first frame | text-to-image (or low-denoise I2I from source frame) | `shots/shot_011_first.jpg` (source first frame: composition and style reference) | `remake/redrawn/shot011.png` |
| #12 | first frame | text-to-image (or low-denoise I2I from source frame) | `shots/shot_012_first.jpg` (source first frame: composition and style reference) | `remake/redrawn/shot012.png` |
| #13 | first frame | text-to-image (or low-denoise I2I from source frame) | `shots/shot_013_first.jpg` (source first frame: composition and style reference) | `remake/redrawn/shot013.png` |

- **#1 first frame (text-to-image (or low-denoise I2I from source frame))**
  - Image prompt: Vertical 9:16. subject centred in frame. Hook. Close-up of young Ronaldo (#20, braces) brushing a muddy boot held across his chest; mud chunks fly off with gravity, the boot turns clean and gold with a trophy reflection that tints his face warm. Snap pull-out (~0.35 s) to the bench; 'MINUTOS JUGADOS 0' dark panel rises from behind him, overshoots, red digit glows on
- **#2 first frame (text-to-image (or low-denoise I2I from source frame))**
  - Image prompt: Vertical 9:16. subject centred in frame, camera push-in. White flash to a tilted polaroid 'BRASIL 1994' on green diagonal stripes; push through the photo into the live team line-up. '17 años' yellow badge pops at his waist (scale 0->1.25->1, 8 frames), age badges 26-30 for the others. Fast push-in to his face (braces), pull-out to teammates laughing; a smiling tin can falls in, bounces and settles ('boca de lata')
- **#3 first frame (text-to-image (or low-denoise I2I from source frame))**
  - Image prompt: Vertical 9:16. subject centred in frame. Romario (#11) sits on a red quilted throne with a gold star; smug slow blink, 4-point sparkle on 'estrella'. Pull-out with slight roll reveals Ronaldo walking in with a coffee cup; muddy boots fly into his arms; push-in on him holding them
- **#4 first frame (text-to-image (or low-denoise I2I from source frame))**
  - Image prompt: Vertical 9:16. subject centred in frame. Dark scoreboard 'PARTIDOS DE BRASIL' with 7 empty rings over the bench; 7 balls fly in from bottom-left with motion trails, one every ~0.17 s, ring glows green; '0 min' under each. Tilt down to the full bench. Then Romario dribbles with yellow motion swooshes while Ronaldo watches and learns, slow push-in
- **#5 first frame (text-to-image (or low-denoise I2I from source frame))**
  - Image prompt: Vertical 9:16. subject in the upper middle of the frame. Penalty shoot-out: back view of the Italian taker in blue, keeper, 'PENALES BRASIL 3 ITALIA 2' board
- **#6 first frame (text-to-image (or low-denoise I2I from source frame))**
  - Image prompt: Vertical 9:16. subject centred in frame, camera push-in. Team group; Ronaldo still holding the clean boot; on 'levantó' a trophy pops up with a white flash, rotating light rays and confetti; all players raise arms in 3 frames
- **#7 first frame (text-to-image (or low-denoise I2I from source frame))**
  - Image prompt: Vertical 9:16. subject centred in frame. Time-lapse: big bevelled year counter 1994->2002 (one step every ~4 frames), sky shifts day blue to night navy, character turns and grows into the 2002 Ronaldo (#9); 2002 turns gold with a bump; he lifts the trophy with rays and confetti
- **#8 first frame (text-to-image (or low-denoise I2I from source frame))**
  - Image prompt: Vertical 9:16. subject in the upper middle of the frame. Wide night shot: Ronaldo #9 shoots goals, white streaks, a big 3D goal counter pops 1,3,4,6,8; '8' goes gold with confetti on 'dos de la final'
- **#9 first frame (text-to-image (or low-denoise I2I from source frame))**
  - Image prompt: Vertical 9:16. subject in the upper middle of the frame. Back view of a player with a '?' on his shirt, slow push-in (+44% in 3.6 s); '20 años' badge; turns into Kaká (#23) with flash and confetti. Pull-out to a bench; arrows point at an empty glowing seat; '¡ENTRA! TÚ' panel rises
- **#10 first frame (text-to-image (or low-denoise I2I from source frame))**
  - Image prompt: Vertical 9:16. subject centred in frame, camera push-in. Romario-like #11 receives the muddy boots; green 'SÍ' and red 'NO' pills pop in staggered by 0.27 s
- **#11 first frame (text-to-image (or low-denoise I2I from source frame))**
  - Image prompt: Vertical 9:16. subject centred in frame, camera push-in. Three anonymous players with '?' shirts (red, purple, blue); comment-style bubbles with avatars pop in ('¡Rivaldo!', '¡Zidane!', '¡Cafú!'); Kaká appears with confetti
- **#12 first frame (text-to-image (or low-denoise I2I from source frame))**
  - Image prompt: Vertical 9:16. subject centred in frame. Back to the opening shot (loop point): Ronaldo brushing the muddy boot; a white like button with a grey heart sits, on 'like' turns red, scales up with a burst of small hearts
- **#13 first frame (text-to-image (or low-denoise I2I from source frame))**
  - Image prompt: Vertical 9:16. subject centred in frame. One black frame, then the last frame dimmed ~75% with the Instagram logo (white to gradient) and '@detrasdel_balon' handle, static ~4 s

**G1 · shots #1 · 7.7s**

- reference images: source frames of shots #1 (subtitles erased)

Draft prompt (in MiniMax H3 / H3 Max's layout; check it and put the final into remake/prompts.json before generating):

```text
integrated_multimodal_description: Generate the shots below in order in one go, hard cuts between them; each shot takes composition, size and camera from its source frame image. Vertical 9:16.
[Shot 1] Hook. Close-up of young Ronaldo (#20, braces) brushing a muddy boot held across his chest; mud chunks fly off with gravity, the boot turns clean and gold with a trophy reflection that tints his face warm. Snap pull-out (~0.35 s) to the bench; 'MINUTOS JUGADOS 0' dark panel rises from behind him, overshoots, red digit glows on. (composition: <Picture 1>)
overall_soundscape: Only the natural sounds of the actions on screen.
non_diegetic_music: N/A
```

**G2 · shots #2 · 10.5s**

- reference images: source frames of shots #2 (subtitles erased)

Draft prompt (in MiniMax H3 / H3 Max's layout; check it and put the final into remake/prompts.json before generating):

```text
integrated_multimodal_description: Generate the shots below in order in one go, hard cuts between them; each shot takes composition, size and camera from its source frame image. Vertical 9:16.
[Shot 1] White flash to a tilted polaroid 'BRASIL 1994' on green diagonal stripes; push through the photo into the live team line-up. '17 años' yellow badge pops at his waist (scale 0->1.25->1, 8 frames), age badges 26-30 for the others. Fast push-in to his face (braces), pull-out to teammates laughing; a smiling tin can falls in, bounces and settles ('boca de lata'). (composition: <Picture 1>)
overall_soundscape: Only the natural sounds of the actions on screen.
non_diegetic_music: N/A
```

**G3 · shots #3 · 6.0s**

- reference images: source frames of shots #3 (subtitles erased)

Draft prompt (in MiniMax H3 / H3 Max's layout; check it and put the final into remake/prompts.json before generating):

```text
integrated_multimodal_description: Generate the shots below in order in one go, hard cuts between them; each shot takes composition, size and camera from its source frame image. Vertical 9:16.
[Shot 1] Romario (#11) sits on a red quilted throne with a gold star; smug slow blink, 4-point sparkle on 'estrella'. Pull-out with slight roll reveals Ronaldo walking in with a coffee cup; muddy boots fly into his arms; push-in on him holding them. (composition: <Picture 1>)
overall_soundscape: Only the natural sounds of the actions on screen.
non_diegetic_music: N/A
```

**G4 · shots #4 · 9.5s**

- reference images: source frames of shots #4 (subtitles erased)

Draft prompt (in MiniMax H3 / H3 Max's layout; check it and put the final into remake/prompts.json before generating):

```text
integrated_multimodal_description: Generate the shots below in order in one go, hard cuts between them; each shot takes composition, size and camera from its source frame image. Vertical 9:16.
[Shot 1] Dark scoreboard 'PARTIDOS DE BRASIL' with 7 empty rings over the bench; 7 balls fly in from bottom-left with motion trails, one every ~0.17 s, ring glows green; '0 min' under each. Tilt down to the full bench. Then Romario dribbles with yellow motion swooshes while Ronaldo watches and learns, slow push-in. (composition: <Picture 1>)
overall_soundscape: Only the natural sounds of the actions on screen.
non_diegetic_music: N/A
```

**G5 · shots #5–#7 · 7.4s**

- reference images: source frames of shots #5, #6, #7 (subtitles erased)

Draft prompt (in MiniMax H3 / H3 Max's layout; check it and put the final into remake/prompts.json before generating):

```text
integrated_multimodal_description: Generate the shots below in order in one go, hard cuts between them; each shot takes composition, size and camera from its source frame image. Vertical 9:16.
[Shot 1] Penalty shoot-out: back view of the Italian taker in blue, keeper, 'PENALES BRASIL 3 ITALIA 2' board. (composition: <Picture 1>)
[Shot 2] At 00:01.867, the camera cuts to: Team group; Ronaldo still holding the clean boot; on 'levantó' a trophy pops up with a white flash, rotating light rays and confetti; all players raise arms in 3 frames. (composition: <Picture 2>)
[Shot 3] At 00:04.800, the camera cuts to: Time-lapse: big bevelled year counter 1994->2002 (one step every ~4 frames), sky shifts day blue to night navy, character turns and grows into the 2002 Ronaldo (#9); 2002 turns gold with a bump; he lifts the trophy with rays and confetti. (composition: <Picture 3>)
overall_soundscape: Only the natural sounds of the actions on screen.
non_diegetic_music: N/A
```

**G6 · shots #8 · 3.8s**

- reference images: source frames of shots #8 (subtitles erased)

Draft prompt (in MiniMax H3 / H3 Max's layout; check it and put the final into remake/prompts.json before generating):

```text
integrated_multimodal_description: Generate the shots below in order in one go, hard cuts between them; each shot takes composition, size and camera from its source frame image. Vertical 9:16.
[Shot 1] Wide night shot: Ronaldo #9 shoots goals, white streaks, a big 3D goal counter pops 1,3,4,6,8; '8' goes gold with confetti on 'dos de la final'. (composition: <Picture 1>)
overall_soundscape: Only the natural sounds of the actions on screen.
non_diegetic_music: N/A
```

**G7 · shots #9 · 10.2s**

- reference images: source frames of shots #9 (subtitles erased)

Draft prompt (in MiniMax H3 / H3 Max's layout; check it and put the final into remake/prompts.json before generating):

```text
integrated_multimodal_description: Generate the shots below in order in one go, hard cuts between them; each shot takes composition, size and camera from its source frame image. Vertical 9:16.
[Shot 1] Back view of a player with a '?' on his shirt, slow push-in (+44% in 3.6 s); '20 años' badge; turns into Kaká (#23) with flash and confetti. Pull-out to a bench; arrows point at an empty glowing seat; '¡ENTRA! TÚ' panel rises. (composition: <Picture 1>)
overall_soundscape: Only the natural sounds of the actions on screen.
non_diegetic_music: N/A
```

**G8 · shots #10–#12 · 8.2s**

- reference images: source frames of shots #10, #11, #12 (subtitles erased)

Draft prompt (in MiniMax H3 / H3 Max's layout; check it and put the final into remake/prompts.json before generating):

```text
integrated_multimodal_description: Generate the shots below in order in one go, hard cuts between them; each shot takes composition, size and camera from its source frame image. Vertical 9:16.
[Shot 1] Romario-like #11 receives the muddy boots; green 'SÍ' and red 'NO' pills pop in staggered by 0.27 s. (composition: <Picture 1>)
[Shot 2] At 00:02.367, the camera cuts to: Three anonymous players with '?' shirts (red, purple, blue); comment-style bubbles with avatars pop in ('¡Rivaldo!', '¡Zidane!', '¡Cafú!'); Kaká appears with confetti. (composition: <Picture 2>)
[Shot 3] At 00:05.134, the camera cuts to: Back to the opening shot (loop point): Ronaldo brushing the muddy boot; a white like button with a grey heart sits, on 'like' turns red, scales up with a burst of small hearts. (composition: <Picture 3>)
overall_soundscape: Only the natural sounds of the actions on screen.
non_diegetic_music: N/A
```

**G9 · shots #13 · 4.0s**

- reference images: source frames of shots #13 (subtitles erased)

Draft prompt (in MiniMax H3 / H3 Max's layout; check it and put the final into remake/prompts.json before generating):

```text
integrated_multimodal_description: Generate the shots below in order in one go, hard cuts between them; each shot takes composition, size and camera from its source frame image. Vertical 9:16.
[Shot 1] One black frame, then the last frame dimmed ~75% with the Instagram logo (white to gradient) and '@detrasdel_balon' handle, static ~4 s. (composition: <Picture 1>)
overall_soundscape: Only the natural sounds of the actions on screen.
non_diegetic_music: N/A
```

**Prompt guides for MiniMax H3 / H3 Max**

- https://huggingface.co/MiniMaxAI/MiniMax-H3/raw/main/docs/VIDEO_PROMPT_WRITING_GUIDE_base_en.md
- https://huggingface.co/MiniMaxAI/MiniMax-H3/raw/main/docs/VIDEO_PROMPT_WRITING_GUIDE_ref_en.md
- https://platform.minimax.io/docs/api-reference/video-generation-v2-create
- https://docs.comfy.org/tutorials/video/minimax/minimax-h3-prompt-guide.md
