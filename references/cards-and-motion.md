# Cards, motion graphics, screens, split view

Placement numbers and timing defaults: `/hyperframes` → `references/overlays.md`. Motion craft (eases, holds, transitions): `/hyperframes` → `references/motion.md`. Registry first: `/hyperframes-registry` before hand-building anything named here.

## Colour cards (the "correct cards")

A card is correct when: it lands on the word it shows, it sits in the clean zone (never over the face), it uses the brand palette, it holds long enough to read (0.5 s + 0.3 s/word), and it leaves before the next one.

| Card | Use | Build |
| --- | --- | --- |
| Lower third | name/title of speaker or guest, first time they appear | bottom 30 %, accent bar + name 600 + role 400, in 0.4 s, hold 3-4 s |
| Keyword chip | a term, tool or brand | pill with icon/logo, pops beside the head, 1.5-2.5 s |
| Stat card | any number | number counts up (0.6-0.9 s, `power3.out`), label under, pop SFX on land |
| Numbered step | list items, frameworks | big index ("01") + title; same position for every step so the viewer learns it |
| Quote card | a quote or rule | large serif or bold sans, quote marks, 3-5 s |
| Before/after | comparisons | two halves, red/green or brand colours, wipe between |
| Colour card (full) | chapter title, section break | full-frame brand colour flood (0.4 s `power2.inOut`), chapter number + title, 1.2-2 s |

Palette: background, surface, text, one accent, one alert. Dark glass over bright footage: `rgba(15,16,22,.78)` + `backdrop-filter: blur(22px)` with a dark scrim behind.

## Motion graphics (full screen)

Use for processes, frameworks, charts, timelines and anything with three or more parts the viewer must see together.

- One diagram that grows: start simple, add one part per spoken beat, each part appearing on the word that names it.
- Charts: `/hyperframes` → `references/types/data.md`; every number from the script.
- Keep the face as PiP (bottom-right, 28 px margin) if the graphic runs past 6-8 s.
- Transitions with a cause: colour flood, object becomes the world, zoom through, whip. Use 3-5 kinds per video, never the same one every time.

## Screens (screen recordings, websites, apps)

- Full-screen screen insert when the speaker says "look/here's/this is". Device frame (browser/phone) only if it helps; plain rounded corners + shadow otherwise.
- Zoom into the part that matters (1.6-2.5×, 0.6 s `power2.inOut`), then hold 1.5-3 s; a highlight box or circle on the exact detail.
- Blur or cover personal data (emails, names, tokens, faces of others) with `npx hyperframes media-treatment` privacy treatments.
- Re-encode screen recordings with keyframes every second (`-g <fps>`) or seeking will freeze.
- No recording provided? A live website can be captured: `npx hyperframes capture <url> --json` (only public pages the client owns or is allowed to show).

## Split view

| Layout | Landscape | Portrait (shorts) |
| --- | --- | --- |
| Face + screen side by side | face 0-960, screen 960-1920 | screen top 0-960, face bottom 960-1920 |
| Face + face (podcast, reaction) | two 960 halves | two 960 rows |
| Stack (face above card) | face 14,14 1892×548 | face 0,0 1080×844 |

- Size each panel to its source's aspect; crop with `object-fit: cover` and set `object-position` on the face so it is never cut at the chin or forehead.
- 4-12 px gutter in the brand colour or black; animate the split in (0.5-0.7 s) and out, never jump.

## Punch-ins and B-roll

- Punch-ins: see `face-vs-graphics.md` §4. Move the wrapper with transforms, never `left/top/width/height`.
- B-roll: 1.5-3 s per clip, cut on the sentence, matching the noun just spoken. Client B-roll first; stock only from sources the client is allowed to use (`/media-use`).

## Things that make it look cheap

Every element fading and sliding up; the same whoosh on every cut; bouncing UI; floating/breathing titles; cards over the face; three cards in a row; a full diagram dropped on at once; text under 28 px on a phone.
