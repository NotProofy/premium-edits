# premium-edits

One Claude Code skill that edits client videos like a premium editor: it decides the edit, then builds and renders it with [HyperFrames](https://github.com/heygen-com/hyperframes) and FFmpeg.

**What it does**

- Silence, filler and retake removal with clean, hidden jump cuts
- Decides beat by beat **when to show the face** and when to cut to cards, screens, B-roll, split view or full motion graphics
- Premium animated captions (bold pop, highlight box, karaoke, keyword-only, text behind the head)
- Colour cards, lower thirds, stat counters, numbered steps, quote cards, chapter cards
- Colour grade, music bed with ducking, sound effects on visible actions, loudness for each platform
- Formats: long-form YouTube, shorts/reels/TikTok, **long form → short form** clipping, podcasts, explainers, **ranking videos** (numbers behind the head), **carousels**, **SaaS animations**
- Learns each client's taste in `reference/preferences.md`

## Workspace

Make one folder per client with three folders inside:

```
MyClient/
├── raw/         put the videos here
├── reference/   videos you like the style of (+ preferences.md, kept up to date by Claude)
└── export/      finished videos land here
```

Open that folder in Claude Code and say "edit the video in raw as a short" (or a long-form edit, a podcast, a ranking video, and so on).

## Install

Requirements: [Claude Code](https://claude.com/claude-code), Node.js 22+, FFmpeg.

```bash
# FFmpeg (Windows; macOS: brew install ffmpeg)
winget install --id Gyan.FFmpeg -e

# HyperFrames (render engine + its skills)
claude plugin marketplace add heygen-com/hyperframes
claude plugin install hyperframes@hyperframes

# Official GSAP skills (animation code)
claude plugin marketplace add greensock/gsap-skills

# This skill
claude plugin marketplace add NotProofy/premium-edits
claude plugin install premium-edits@premium-edits
```

Inside a Claude Code session you can also run `/plugin install premium-edits --marketplace NotProofy/premium-edits`.

Or clone it straight into your skills folder: `git clone https://github.com/NotProofy/premium-edits ~/.claude/skills/premium-edits`

Optional: the shadcn skill (`shadcn-ui/ui`, rebuilding a client's UI for SaaS videos) and the Remotion skills (`remotion-dev/remotion` → `packages/skills`; check Remotion's license, which requires a paid company license above 3 employees).

## Privacy

Client footage stays on your machine. The skill never uploads footage to cloud services unless you tell it to, and recommends turning off HyperFrames telemetry for client work (`HYPERFRAMES_NO_TELEMETRY=1`).

## Credits

Built on HyperFrames by HeyGen (Apache-2.0). Motion presets adapted from cube-motion by Daniel Belyi (MIT). Works alongside GreenSock's official GSAP skills (MIT), shadcn/ui (MIT) and Remotion. See `NOTICE`.

## License

MIT
