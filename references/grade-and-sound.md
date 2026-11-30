# Colour grade and sound

## Colour grade

All grading goes through HyperFrames (`/media-use` → `references/grading.md`, `references/media-treatments.md`), never CSS filters.

1. Look at the contact sheet first. Name the problem: too dark, flat/grey, colour cast (orange/green/blue), mixed cameras that don't match, blown highlights.
2. Fix before style: exposure and white balance first, then contrast, then the look.
3. Pick a conservative look that fits the client:

| Client / content | Look | Notes |
| --- | --- | --- |
| Business, coaching, SaaS | clean neutral, slight contrast, true skin | intensity 0.4-0.6 |
| Lifestyle, vlog | warm daylight | skin must stay natural, not orange |
| Tech, finance | cool clean, deeper blacks | don't push blue into skin |
| Cinematic story | teal-orange soft, light grain | only if the client wants "cinematic" |
| Podcast multicam | match all cameras to the main one | consistency beats style |

```bash
npx hyperframes media-use resolve --type grade --intent "clean neutral, true skin tones" --project . --json
npx hyperframes media-treatment --project . --file index.html --selector '#main-cam' --grading grading.json --apply --json
```

On Windows PowerShell pass the payload as a file (`--grading grading.json`); inline JSON loses its quotes.

4. Compare: `npx hyperframes grade-compare` and snapshot the same frame before/after. Skin tones are the test.

## Sound

Defaults from `/hyperframes` → `references/sound.md`; levels and mixing from `/media-use` → `references/mixing.md`.

### Voice first
- Clean the voice before anything: high-pass ~80 Hz, gentle noise reduction only if there is hiss/hum, light compression, de-ess if harsh.
- Voice peaks at −1 dBTP or lower. Final mix −14 LUFS (YouTube, Shorts, Reels, TikTok), −16 LUFS (podcasts).

### Music
- Follow `music.md`: where to get a track, and `scripts/music.mjs` for the ducked bed.
- Client's own track first. Otherwise a track that matches the feel and tempo, from a source the client is licensed to use.
- Under voice ~0.12-0.15 volume, ducked automatically under speech (`audio-duck.mjs` in `/media-use`).
- Enter at a strong bar, swell in pauses and chapter cards, end on a bar line with a short fade.
- No music under emotional story beats if it fights the voice; drop it out for impact, bring it back after.

### Sound effects (few and exact)

| SFX | Only on |
| --- | --- |
| whoosh | a transition or a big card moving fast |
| pop / click | a card, chip or number landing; a real click on screen |
| riser → hit | the hook and the big reveal, once or twice per video |
| typing ticks | text typing on screen |
| swoosh-down / bass drop | chapter colour card, ranking number reveal |
| camera shutter / ding | screenshot moment, "notification" UI |

- Peak lands one frame after the picture. Rotate 2-3 variants of any repeated sound. 3-6 dB over the bed.
- Free sources via `/media-use` (`--type sfx`; credit CC BY items in the description).

### Our own SFX pack

`assets/sfx/` in this skill: 21 original sounds with peak times in `manifest.json`, and `sfxAudio()` in `templates/fx-kit.mjs` to place them. See `effects-toolkit.md`.

### Bundled SFX (no account, no network)

The HyperFrames plugin ships 19 files under the Pixabay Content License (commercial use, no attribution required) at `<hyperframes plugin>/skills/media-use/audio/assets/sfx/`: `whoosh`, `whoosh-short`, `whoosh-cinematic`, `pop`, `click`, `click-soft`, `key-press`, `typing`, `riser`, `impact-bass-1`, `impact-bass-2`, `sparkle`, `chime`, `ping`, `notification`, `error`, `glitch-1/2/3` (`manifest.json` beside them has durations and recommended uses). Copy the ones you use into the project's `assets/sfx/`.

| File | Length | Use it like this |
| --- | --- | --- |
| `impact-bass-1` | 2.1 s | hook landing at frame 0, volume ~0.55 |
| `pop` | 0.72 s | each card or step chip landing, ~0.5 |
| `whoosh`, `whoosh-short` | 0.57 s | a wipe or whip transition, starting 0.12-0.2 s before the cut, ~0.45 |
| `riser` | 10 s file, loud only from ~1.5 s to ~4.5 s | `data-media-start="1.5" data-duration="1.8"`, starting 1.65 s before the hit |
| `whoosh-cinematic` | 5.5 s | trim to 1.6 s with a 0.25 s fade-out, for a colour flood or end card |
| `sparkle` | 1.8 s | a final CTA chip, ~0.35 |

Give every `<audio>` an `id`, `data-duration` and (for a slice) `data-media-start`, or `check` treats it as running to the end of the video.

### Verify
`npx hyperframes audio <render> --json`: sound present, hits on picture hits, loudness in range. State in the delivery note it was measured, not heard.
