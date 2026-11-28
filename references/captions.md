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
- Line length: shorts 3-4 words (break on a sentence end, a comma, or a pause of 0.25 s or more); long form 4-6. Groups of 2-3 flash by too fast to read at normal talking speed.
- `check` will still warn `line_unread` on word-synced captions of a fast talker (a 4-word group shows for under 1.3 s). That is expected: viewers read along as each word lights up, and holding groups longer makes them lag the voice. Weigh it, don't chase it to zero.
- Timing comes from a transcript of the assembled cut, not the raw clips (`silence-and-cuts.md` §3).
- Font: one family, two weights max. Bundled fonts by name; anything else via `@font-face` into `assets/fonts/`.
- Stroke or shadow so text reads over any frame: 4-6 px dark stroke or a 0 4 24 px shadow at 40-60 %; scrim only when brightness behind > 60.
- Animate the active word, not the whole group, and vary: pop, slide-up 8 px, colour fill. Don't animate every word the same way for 10 minutes; change the entrance per chapter.
- Emoji or icons only if the client's brand uses them; prefer real icons from the registry over emoji.
- Spelling of names, brands and jargon: fix from the client brief, never trust the transcript.
- Never over the face or mouth; shorts inside 288-1248 px vertical, and horizontally inside x 120-888 above y 840 but **x 120-780 below y 840** (TikTok's action rail widens there; `check` warns `outside_safe_zone`). Centre text in that band (`left: 120px; width: 660px`), not on the frame centre, and size it so the widest group fits.
- Split each word into its own `inline-block` span with a margin (`margin: 0 0.14em`) instead of spaces between spans: a scaled-up active word otherwise swallows the space ("ONESPECIFIC").
- First caption starts 0.1-0.3 s in, not at 0. The **hook** text is the exception: it is on screen at frame 0 (the thumbnail), settling with a scale punch, never fading in from 0.
- Footage with burned-in subtitles: never caption over them. Crop them out with the stacked layout (SKILL.md section 2).

## Export subtitles too

For YouTube long form also deliver an `.srt` (`npx hyperframes transcribe … --to srt`, after the silence cut, from the CUT file).
