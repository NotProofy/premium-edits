# SaaS / product animations

A product video that shows the real UI working: launch films, feature announcements, onboarding explainers, ad creatives. Main reference: `/hyperframes` → `references/types/launch.md` and `references/motion.md`.

## Source the UI (real, never invented)

1. Client screen recordings (best for "it really works").
2. Client screenshots or Figma frames (`/figma`), rebuilt as HTML so every element can animate.
3. A public page the client owns: `npx hyperframes capture <url> --json`.
Never draw a fake UI for a real product, and blur customer data.

## Structure (30-60 s)

1. **Hook** (0-3 s) - the pain or the result in one line, or the product doing the magic moment.
2. **Problem** (3-8 s) - the old way, quick and slightly grey.
3. **Product** (8-40 s) - 2-4 features, each: callout title → the UI doing it → the result. One feature per 6-10 s.
4. **Proof** - a number, logo row or testimonial card.
5. **CTA** - logo, tagline, URL, "Start free".

## Motion vocabulary

- **Cursor moves** on smooth curves (`power2.inOut`, 0.5-0.9 s), click = slight button press + click SFX, no click rings.
- **Zoom-through** a button into the next screen; **object becomes the world** for big moments (`motion.md` transition table).
- **Focus**: dim/blur everything but the feature (0.3 s), zoom 1.5-2.5× into it, highlight box, then back out.
- **Typing**: text typed at a believable speed with key ticks; long text appears in chunks.
- **3D tilt / device mockups**: browser or phone frame tilting 8-15° during establishing shots only.
- **Data**: charts and counters filling with real numbers.
- Motion blur on fast moves (`data-motion-blur="on"` on the root).

## Look

Brand colours, the product's own font, soft shadows, generous whitespace, 1-2 gradients at most. Background stage moves slowly (orbit 3-5°/s) while the UI acts.

## Sound

Clean modern music bed 100-128 bpm, clicks only on real clicks, whooshes on zoom-throughs, one riser→hit on the reveal, VO only if asked.

## Variants to offer

16:9 for website/YouTube, 1:1 and 4:5 for feed ads, 9:16 for Stories/Reels: recompose each (not squeezed); keep every word inside the safe zones.
