# Premium captions

Mechanics (word timings, groups, hard kills, fit, safe zones, text behind the speaker) are in `/hyperframes` → `references/captions.md`. Follow it exactly. This file is the style layer.

## Pick a style per job

Search the registry first: `npx hyperframes catalog --tag caption-style --json`. Install the closest, then restyle to the brand.

| Style | Look | Best for |
| --- | --- | --- |
| **Bold pop** | 2-3 words, heavy sans (800-900), white, active word in accent colour and scaled 1.08-1.15, quick 0.12 s pop | shorts, hype, ranking |
| **Highlight box** | active word gets a rounded colour box behind it sliding word to word | shorts, explainers |
| **Clean subtitle** | 4-6 words, 600 weight, soft shadow or 30-40 % scrim sized to the text | long form, podcast, corporate |
| **Karaoke fill** | whole line visible, words fill from grey to white as spoken | podcasts, quotes, storytelling |
| **Keyword only** | no full captions; only key words land big beside the face | premium long form with cards |
| **Behind the head** | big keyword between the footage and a cutout of the speaker (30-55 % covered) | hooks, ranking titles, chapter words |

## Premium rules

- One accent colour for emphasis, taken from the brand. Emphasis words: numbers, the subject, verbs of change, the punchline. About 1 in 4-6 words, never every word.
- Line length: shorts 2-3 words high energy / 3-5 conversational; long form 4-6.
- Font: one family, two weights max. Bundled fonts by name; anything else via `@font-face` into `assets/fonts/`.
- Stroke or shadow so text reads over any frame: 4-6 px dark stroke or a 0 4 24 px shadow at 40-60 %; scrim only when brightness behind > 60.
- Animate the active word, not the whole group, and vary: pop, slide-up 8 px, colour fill. Don't animate every word the same way for 10 minutes; change the entrance per chapter.
- Emoji or icons only if the client's brand uses them; prefer real icons from the registry over emoji.
- Spelling of names, brands and jargon: fix from the client brief, never trust the transcript.
- Never over the face or mouth; shorts inside 288-1248 px vertical, 120-888 px horizontal.
- First caption starts 0.1-0.3 s in, not at 0.

## Export subtitles too

For YouTube long form also deliver an `.srt` (`npx hyperframes transcribe … --to srt`, after the silence cut, from the CUT file).
