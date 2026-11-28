# Long form → short form

Turn one long video (podcast, YouTube, webinar) into several vertical clips that each stand alone.

## 1. Find the moments

Work from the transcript (with timings) of the FULL video. Score every candidate stretch of 20-60 s:

| Signal | Points |
| --- | --- |
| Opens with a strong first line that works without context (claim, question, number, "the biggest mistake…") | +3 |
| Has a complete arc: setup → point → payoff inside the clip | +3 |
| Contains a number, a list, a contrarian take or a story with a turn | +2 |
| Emotion or laughter (audio peaks, "honestly", "I couldn't believe") | +2 |
| Needs earlier context ("as I said", "that thing", "he") | −3 |
| Rambling, long pauses, crosstalk | −2 |

Pick the top N non-overlapping stretches (ask how many; default 5). List them with start/end, score, the hook line and a title before cutting.

## 2. Cut each clip

- Start on the hook line (or move the strongest line to the front as a cold open, then cut back to the start of the thought, only if it still makes sense).
- End right after the payoff; no trailing "so yeah".
- Remove silences to 0.15-0.25 s and all fillers (`silence-and-cuts.md`).
- 20-60 s each (Shorts ≤ 60 s unless the client wants up to 3 min).

## 3. Reframe to 9:16

- Find the face box per shot on the contact sheet; crop 1080×1920 (from 1920×1080 that is a 608 px wide window scaled up) centred on the face, eyes on the upper-third line.
- Two speakers: cut the crop to whoever talks, or use stacked split view (one face per half).
- Screen content too wide to crop: split view (screen top, face bottom) or the screen full with face PiP.
- Crop non-destructively in the composition (`clip-path`/transforms on the wrapper). FFmpeg fallback: `crop=ih*9/16:ih:<x>:0,scale=1080:1920`.
- Low-res source upscaled > 1.5×: tell the person; sharpen lightly at most.

## 4. Dress it

Short recipe from `formats.md`: hook text on frame 0, bold captions, punch-ins on every other cut, a card or two, SFX on reveals, music bed only if the clip has no strong audio already. Optional series branding (same caption style, same corner logo, same colour).

## 5. Deliver

Per clip: `clip-01-<slug>.mp4`, title, a 1-2 line caption, 3-5 hashtags, the source timestamp range. Posting only when asked, with the `multi-load-uploader` skill.
