# Background music

## 1. Get a track (the person does this part)

Look in `raw/music/` and `raw/` first. No track: say what would fit in one line (feel, tempo, "instrumental") and walk them through the YouTube Audio Library.

1. Sign in and open **youtube.com/audiolibrary** (YouTube Studio, left menu, **Audio library**).
2. **Music** tab, filter bar: **Attribution not required**. Filter by mood, genre and duration, and press Play to sample.
3. **Download**, read the licence prompt, and save the MP3 into `raw/music/`.
4. If they choose an **Attribution required** (Creative Commons) track: click the CC icon in the License type column, **Copy**, and paste that text to you. It must go in the video's description.

Search ideas: shorts and tips "upbeat, 100-125 bpm"; business or SaaS "bright, inspirational, 95-120"; story "calm, cinematic, 70-95"; hype or ranking "energetic, 120-145".

Rules:
- Never sign in, accept a licence prompt or download for them. Never take a track from a video, a ripper site or a chart song.
- YouTube says Audio Library music is copyright-safe, can be monetised on YouTube and will not be claimed through Content ID. Its help page does **not** say whether the files may be used on Instagram, TikTok or elsewhere. For those, tell the person to check the track's own licence, or use music that platform provides.
- CapCut's music has its own licence. Music made or bought elsewhere: ask for the licence, do not assume.
- Never put songs in this skill or any repository: they are licensed for use in a video, not for handing out.
- Log every track: `node <SKILL_DIR>/scripts/music.mjs credit export/credits.txt --title T --artist A --source "YouTube Audio Library" --license "Attribution not required"` (add `--text` with the copied credit when one is required).

## 2. Make the bed

```bash
node <SKILL_DIR>/scripts/music.mjs info raw/music/track.mp3
node <SKILL_DIR>/scripts/music.mjs bed raw/music/track.mp3 cut.wav assets/music-bed.wav --total <TOTAL>
```

`cut.wav` is the assembled voice (`cutlab.mjs assemble`), at the level it plays in the video. The tool starts the track where it is already at full strength, on a beat; keeps it under the voice; lifts it in pauses; fades the end; loops with a crossfade when the track is short (it says so: prefer a longer track).

| Want | Flag |
| --- | --- |
| Softer or louder under speech | `--under 22` / `--under 15` (default 18 LU below the voice; never under 12) |
| Steady level, no swell in pauses | `--lift 0` (podcast, calm) |
| Bigger swell | `--lift 10` |
| Start somewhere else | `--start 24.5` |
| Longer ending | `--fade-out 2.5` |

Place it as one element, on its own lane:

```html
<audio id="music" class="clip" src="assets/music-bed.wav" data-start="0" data-duration="TOTAL" data-media-start="0" data-track-index="9" data-volume="1"></audio>
```

Ducking and fades are baked in: do not add `data-fade-*` or automation on top. Retimed the cut? Make the bed again.

## 3. Cut to the beat

`beats_s` is in output time. Move a transition, rank reveal, art moment or end card up to 0.15 s onto the nearest beat; never move words or cut inside speech for it. `bpm: null` means no clear beat: skip this.

## 4. Fit the sound design

Lower `pe-riser` and `pe-whoosh` slightly with music on. For a punch, stop the music 0.3-0.5 s before the payoff: make the bed in two pieces. No music under a vulnerable or serious line if it fights it.

## 5. Verify

Render, then measure: whole mix −14 LUFS (podcast −16), true peak ≤ −1 dBFS. Transcribe the rendered audio: the words must match the cut transcript. Say it was measured, not heard, and ask the person to listen once on a phone speaker.
