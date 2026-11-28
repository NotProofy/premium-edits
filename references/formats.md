# Format recipes

Each recipe = structure + pacing + which treatments dominate. Combine with `face-vs-graphics.md` for the beat-by-beat plan.

## Long-form YouTube (8-30 min talking head)

- **Output** 1920×1080, 30 fps (or source fps), −14 LUFS, plus `.srt`.
- **Structure** hook (0-30 s: the promise + proof + "stay till the end for…") → intro card (≤ 3 s, optional) → chapters → recap → CTA → end screen (last 20 s, leave the right/bottom area clear for YouTube end-screen elements).
- **Pacing** a change every 4-8 s. Chapter colour card at each chapter. Cards for every number and named thing; B-roll for every concrete noun the client has footage for.
- **Captions** clean subtitle or keyword-only (long form viewers often turn on YouTube CC; burn only if the client wants).
- **Deliver** chapters list with timestamps for the description.

## Short / Reel / TikTok (15-60 s)

- **Output** 1080×1920, 30 fps, −14 LUFS. Safe zone 288-1248 px vertical, 120-888 px horizontal (780 px below y 840).
- **Hook** first frame = face or the result + bold hook text already on screen. The question or change arrives in the first second.
- **Pacing** shots 1-2 s, a new beat every 1.5-3 s, silences cut to 0.15-0.25 s, punch-in on every other cut.
- **Captions** bold pop / highlight box, 2-3 words, centre, bottom edge ≤ y 1248.
- **End** payoff before the swipe; optional loop (last frame cuts to first) only on purpose.

## Long form → short form

See `long-to-short.md`.

## Podcast (video)

- **Output** 16:9 full episode + vertical clips.
- **Speaker switching** cut to whoever is speaking (from the transcript speaker turns or audio levels per mic). Hold a shot at least 2-3 s; wide/two-shot on laughs, crosstalk and quick back-and-forth; reaction shots for strong listener reactions.
- **Split view** two faces side by side (or stacked in vertical) during fast exchanges.
- **Graphics** guest lower third on first appearance, topic chapter cards, quote cards for great lines, stat cards for numbers. Fewer cards than YouTube: one per 30-60 s.
- **Silences** keep natural pauses (0.7-0.9 s), cut long dead air, false starts and off-topic chatter only. Don't over-tighten conversations.
- **Audio** match mic levels, light noise reduction, −16 LUFS.
- **Audio-only podcast** → audiogram: cover art, waveform reacting to voice, karaoke captions.

## Explainer / tutorial ("today I'll tell you how to grow on YouTube")

- **Structure** hook (the outcome: "how I went from 0 to 100k") → promise (what they'll learn, how many steps) → steps 1…N → payoff/recap → CTA.
- **Each step** numbered step card on the word "step/first/number", then proof: screen, B-roll, stat card or a motion graphic of the idea. Face returns for the opinion/story part of each step.
- **Motion graphics** for frameworks and processes (one diagram that grows). Recap = all step titles on one screen, ticking in.
- **Pacing** long form 4-8 s per change; short explainer 2-3 s.

## Ranking video (Top 10 / tier list, numbers behind the head)

- **Structure** countdown from N to 1 (or tier list S/A/B/C). Each item: rank reveal → name → why → verdict.
- **Rank reveal** the big rank number ("#7") BEHIND the speaker's head: footage → number → cutout of the person on top (`/hyperframes` → `references/captions.md` "Text behind the speaker"; cutout via `npx hyperframes remove-background`). Number 30-55 % covered by the head, lands with bass hit + whoosh, held 1-2 s, then shrinks to a corner badge for the rest of the item.
- **Item card** name + image/logo of the item, side of the face; optional rating bar or tier chip.
- **Progress** a small ranking ladder (10 → 1) in a corner, current item highlighted.
- **Pacing** every item has the same structure so viewers learn it; the #1 reveal gets the biggest treatment (riser, colour flood, longer hold).
- Cutout model notes: first run downloads ~168 MB, about 2 fps at 1080p on CPU: budget the time, cut the footage first so you only matte what's kept.

## Carousel

See `carousels.md`.

## SaaS / product animation

See `saas.md`.
