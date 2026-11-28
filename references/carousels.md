# Instagram / LinkedIn carousels

A carousel is a set of still slides (PNG), built as one HyperFrames composition so every slide shares the same design system, and exported frame by frame.

## Specs

- Instagram feed: 1080×1350 (4:5), up to 20 slides. LinkedIn document carousel: 1080×1350 PNGs combined into a PDF.
- Text ≥ 32 px, title 72-110 px, max ~25 words per slide, 60-80 px margins; keep the bottom 140 px light (IG dots/UI).

## Structure

1. **Cover** - the hook in ≤ 8 words, big, with the face or the result; a small "swipe →".
2. **Problem / promise** - why this matters.
3. **Value slides** - one idea per slide: number, headline, 1-2 lines, a visual (icon, chart, screenshot, photo).
4. **Recap** - the list in one slide.
5. **CTA** - follow/save/comment, handle, face or logo.

Visual continuity: an element that crosses the slide edge onto the next slide (a line, an arrow, a shape) makes people swipe. Same grid, same title position on every slide.

## Build and export

- Composition 1080×1350, each slide is a scene of exactly 1 s (`data-start = index`, `data-duration = 1`), all motion landed by 0.5 s.
- Export each slide as a still: `npx hyperframes snapshot --at 0.9,1.9,2.9,…` and copy the PNGs from `.hyperframes/artifacts/snapshots/` to `carousel/slide-01.png …`. Check every PNG at 100 %: no clipped text, no overlaps.
- Video version for Reels: render the same composition at 2-3 s per slide with transitions and music.
- LinkedIn PDF: combine the PNGs (e.g. `magick slide-*.png carousel.pdf` if ImageMagick is installed, or the `pdf` skill).

## From a video

Turning a long-form video into a carousel: take its steps/points from the transcript, one per slide, and pull face frames from the contact sheet for the cover and CTA.
