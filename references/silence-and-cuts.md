# Silences, fillers, retakes and clean cuts

## 1. Find them

- `scripts/analyze.mjs` lists every silence (`silencedetect`, default −35 dB, ≥ 0.3 s) in `report.json → silences`.
- The transcript (word timings) gives fillers, repeats and gaps between words.
- Real speech sits around −16 to −26 dB; tune the threshold to the room: noisy room −30 dB, treated studio −40 dB. Check: the speech parts should have no "silences" inside words.

## 2. What to remove

| Item | Rule |
| --- | --- |
| Dead air | Shrink any gap over the format's pause to that pause: talking head 0.35-0.5 s, shorts 0.15-0.25 s, explainer 0.4 s, podcast 0.7-0.9 s (podcasts breathe) |
| Fillers | um, uh, erm, ah, hmm always; "like", "you know", "basically", "so" only when they carry no meaning (read the sentence without it) |
| False starts | "I think we- what we did was" → keep from "what we did" |
| Retakes | the same sentence said twice or more: keep the LAST complete clean take (creators re-say lines when they messed up) |
| Off-script | "wait, let me redo that", "is it recording?", talking to someone off camera: remove |
| Breaths | keep soft breaths in long form (natural), cut loud gasps; in shorts cut breaths between sentences |

Never remove: a deliberate dramatic pause before a punchline (keep ≤ 0.8 s), laughter in podcasts, a pause the speaker uses to let a point land.

## 3. Cut cleanly

- Cut at word boundaries from the transcript, never inside a word. Pad 40-80 ms before the first kept word and after the last.
- 10-20 ms audio crossfade at every cut (no clicks). Check room tone is continuous; if the background noise jumps, add a matching room-tone bed under the cut.
- Plan first, then encode:

```bash
node <MEDIA_USE_DIR>/scripts/transcript-cut.mjs --input talk.mp4 --transcript talk.transcribe.json \
  --remove-fillers "um,uh,erm,ah" --cut-silence 0.45 --remove "12.41-15.02" --plan
# read the kept segments, then run again without --plan and with --out talk.cut.mp4
```

`<MEDIA_USE_DIR>` is the HyperFrames plugin's `skills/media-use`. Run its helpers through the HyperFrames launcher (`node <SKILLS>/hyperframes/scripts/plugin-cli.mjs --script <script> …`).

Fallback when that helper is missing: build the kept list yourself and cut with FFmpeg `select`/`aselect` or the concat demuxer, re-encoding (`-c:v libx264 -crf 18 -preset medium -c:a aac -b:a 192k`); `-c copy` cuts only on keyframes and will drift.

## 4. Hide the jump cuts

Pick per cut, in this order of preference:

1. Cover it: a card, B-roll, screen or graphic that is already planned near that point.
2. Punch-in alternation: 100 % → 112 % → 100 % on consecutive cuts.
3. A tiny zoom (103-105 %) if the framing can't change much.
4. A whip or flash only between chapters, never on every cut.

## 5. Verify

- Re-transcribe the cut file: no fillers left, no doubled words at seams, no clipped first/last syllables.
- `ffprobe` duration = sum of kept segments (± 1 frame per cut).
- Watch-listen check is not possible for you: say in the delivery note the cut was checked by transcript and waveform, and list any spots you were unsure about with timestamps.
