# Face vs graphics: the shot-by-shot decision

The face builds trust; graphics carry information. A premium edit switches between them on purpose, every switch caused by what is being said.

## 1. Classify every line of the cleaned transcript

Go sentence by sentence (split long sentences at commas/"and"/"but"). Tag each with the FIRST rule that matches:

| # | The line… | Treatment | Example |
|---|---|---|---|
| 1 | is the first 1-3 s of the video or of a short | FACE (punch-in 110 %) + bold hook caption | "This one mistake killed my channel." |
| 2 | says "look", "here's", "this is", "on screen", "let me show you" | SCREEN / B-ROLL full | "Here's my analytics from last month." |
| 3 | names a tool, app, site, product, book, person or place | FACE + CARD (logo/name chip) or B-ROLL 1.5-3 s | "I use TubeBuddy for tags." |
| 4 | contains a number, %, money, date, time | FACE + STAT CARD (number counts up) | "It got 2.3 million views." |
| 5 | is step N of a list / framework ("first", "step two", "number 3") | FACE + NUMBERED CARD, or FULL GRAPHIC when ≥3 parts need to be seen together | "Step one: fix your thumbnail." |
| 6 | compares two things ("vs", "instead of", "before/after", "most people… but") | SPLIT VIEW or before/after card | "Most creators post daily, but I post weekly." |
| 7 | explains how something works, a process, a chart | FULL MOTION GRAPHIC (face may return as PiP) | "The algorithm tests your video on 3 audiences…" |
| 8 | is a quote, a definition, a rule | FACE + QUOTE/KEYWORD CARD | "'Consistency beats intensity.'" |
| 9 | is opinion, emotion, story, joke, a question to the viewer, a CTA | FACE only (maybe punch-in on the punchline) | "Honestly, that broke me." |
| 10 | anything else | FACE, alternate framing on cuts | |

## 2. Timing rules

- **Face is the anchor.** Return to the face within 6-8 s (long form) or 3-4 s (shorts) of leaving it. Full graphics longer than that keep the face as a PiP (`hyperframes/references/overlays.md` PiP table).
- **Change rate:** long form something changes every 4-8 s (card, punch, B-roll, angle); shorts every 1.5-3 s; podcasts every 6-12 s (speaker switch counts).
- **Cards land on the word.** A card's first frame is at the start of the word it shows (from the transcript word timing), ±2 frames. It holds 0.5 s + 0.3 s per word on it, min 1.5 s, and leaves before the next card.
- **One card at a time** in shorts; at most two (e.g. lower third + keyword) in long form.
- **Do not stack treatments on emotional lines.** Rule 9 lines stay clean: the face alone is the effect.
- **Density by length** (cards over a talking head): under 1 min one per 6-8 s; up to 3 min one per 8-12 s; up to 10 min one per 12-20 s; long form > 10 min one per 15-30 s plus B-roll.

## 3. Placement rules (never cover the face)

- Find the face box on the contact sheet frames for each stretch (x range, top-of-head y, chin y). Write it in `EDIT_PLAN.md`.
- Face centre-left → cards on the right 42 %; face centre-right → cards left; face centred → lower third (bottom 30 %) or keyword above the head.
- Shorts: face in the upper-middle third; captions sit at y ≤ 1248 with the face above them; cards go above the head or swap to split view (face bottom half, graphic top half).
- If no clean zone exists, use SPLIT VIEW or push the face to PiP for the card's duration.

## 4. Punch-ins (zooms)

- Two framings: wide 100 % and tight 110-118 % centred on the face. Alternate at every jump cut so cuts feel intentional.
- A hard punch (cut) on emphasis words; a slow push (2-4 % over 3-6 s) only for a story build, never on a landed title.
- Keep the eyes on the upper-third line in both framings: set the transform-origin at the face, not the frame centre.

## 5. Write it down

`EDIT_PLAN.md` table, one row per beat:

```
| start | end  | line (short)                    | treatment        | asset / notes                          |
| 0.00  | 2.40 | "This one mistake killed…"     | FACE punch 112%  | hook caption, riser into hit at 2.3    |
| 2.40  | 6.10 | "…2.3 million views…"          | FACE + STAT CARD | right side, count 0→2.3M, pop SFX       |
| 6.10  | 9.80 | "here's my analytics"           | SCREEN full      | assets/analytics.mp4, zoom on graph     |
```

Show the plan to the person before building when the job is new or long; for a short with no stops, build straight from it.
