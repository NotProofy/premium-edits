# QA and delivery

## Before render

- [ ] `npx hyperframes check --json`: zero errors; every warning read.
- [ ] Snapshots at: 0.2 s, every card start + 0.5 s, the middle of every scene, the last frame. Read each PNG.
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

Long videos render slowly: run in the background and tell the person. Render a 10-20 s draft range first for a new style.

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
