# QA and delivery

## Before render

- [ ] `npx hyperframes check --json`: zero errors; every warning read. The report is saved under `.hyperframes/artifacts/checks/<id>.json`; summarise it by `severity` + `code` rather than reading the full console output.
- [ ] Snapshots at: 0 s (the thumbnail), every card start + 0.5 s, the middle of every scene, every time burned-in text appears in the source, the last frame. Tile them into one contact sheet (ffmpeg `xstack`, 360×640 each) and read that.

### Check findings already met (and the fix)

| Finding | Fix |
| --- | --- |
| `gsap_timeline_set_initial_hide` (warning) | Hide initial states in CSS (`opacity: 0`), not with `tl.set(…, 0)`: a zero-length set at 0 doesn't render at frame 0 |
| `gsap_cold_seek_hidden_fromto_missing_reveal` (error) | A `fromTo` that reveals a CSS-hidden element must set `opacity: 1` in the destination vars too, not only in the from vars |
| `duplicate_audio_track` on every SFX (warning) | Each `<audio>` needs `data-duration` (its real length, or less) and `data-media-start` for a slice; without them it spans to the end of the video. Put overlapping SFX on separate lanes |
| `audio_clip_silent` (warning) | The slice you picked is silent: map the file's level (`cutlab.mjs energy`) and pick its loud part. `riser.mp3` is silent after ~4.5 s: use media-start 1.5, duration 1.8 so its peak lands on the hit |
| `outside_safe_zone` (warning) | Keep text in x 120-780 below y 840 and x 120-888 above (`captions.md`) |
| `text_over_face` (info) | Move the text below the chin; recheck after any punch-in, which moves the face |
| `container_overflow` on a punched-in camera or a wipe (warning) | Intended: put `data-layout-allow-overflow` on the smallest wrapper that clips it (the video stage) |
| `line_unread` on word-synced captions (warning) | Expected for a fast talker (`captions.md`); fine to ship |
- [ ] Face/mouth never covered. Captions inside the safe zone. Nothing important outside the 90 % action-safe box.
- [ ] Spellings of names, brands, numbers match the brief.
- [ ] Every card lands on its word (± 2 frames) and leaves before the next.
- [ ] No leftover silence > the format's pause; no filler; no retake; no doubled words at seams (re-transcribe the cut).
- [ ] Transitions, SFX and caption entrances vary; nothing repeats on every beat.
- [ ] Grade: skin natural, cameras match.

## Render

```bash
npx hyperframes render                         # local, target size from the composition
```

Use `--quality delivery --fps 30 --output "<main folder>/export/<name>.mp4" --quiet`. Long videos render slowly: run in the background and tell the person (a 17.7 s 1080×1920 short took ~4 min on a laptop). Render a 10-20 s draft range first for a new style.

## After render

- `ffprobe`: resolution, fps, duration (= root `data-duration`, clamped to the source length), codec H.264 + AAC for broad delivery.
- `npx hyperframes audio <render> --json`: loudness (−14 social / −16 podcast LUFS), true peak ≤ −1 dBTP, SFX hits on picture hits.
- First and last frames not black (unless intended).

## Deliver

Everything delivered goes in the main folder's `export/`, named `YYYY-MM-DD_<title>_<16x9|9x16|4x5>_v<N>.mp4` (never overwrite: bump `v<N>`). Working files stay in `.work/<job>/`.

| File | When |
| --- | --- |
| `YYYY-MM-DD_<title>_16x9_v1.mp4` / `_9x16_v1.mp4` | always |
| `.srt` | long form, podcasts |
| `clip-NN-<slug>.mp4` + titles/captions/hashtags | long → short |
| `slide-NN.png` (+ PDF) | carousels |
| `EDIT_PLAN.md` + change log | always |

Change log: what was cut (total time removed), the treatments used, music/SFX sources and credits, anything you were unsure about with timestamps, and that audio was measured, not listened to. Keep the HyperFrames project so the client's revisions are quick (or they can edit in the HyperFrames desktop app).

## Revisions

Read `npx hyperframes history --since mine` before changing anything; apply exactly the requested change; re-run check + snapshots of the changed range; re-render.
