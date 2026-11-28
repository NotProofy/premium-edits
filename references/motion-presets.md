# Motion presets (calm premium UI motion)

Four fixed motions adapted from **cube-motion** (MIT, github.com/danielwh2/cube-motion). Their values are good defaults for UI-style elements: cards, chips, lower thirds, SaaS screens, carousel slides. cube-motion runs on the Web Animations API, which HyperFrames cannot seek, so **never import the library into a composition**. Use the same numbers as GSAP tweens on the composition's paused timeline.

One curve for all four: `cubic-bezier(0.2, 0, 0, 1)`. In GSAP use `CustomEase.create("cube", "0.2,0,0,1")` (register CustomEase; it ships with GSAP), or `"expo.out"` as the nearest built-in.

| Motion | When | Values | GSAP on the paused timeline `tl` at time `t` |
| --- | --- | --- | --- |
| **rise** | something appears (card, chip, list items, slide content) | opacity 0→1, y +12 px→0, 0.64 s, stagger 0.07 s | `tl.fromTo(els, {opacity:0, y:12}, {opacity:1, y:0, duration:0.64, ease:"cube", stagger:0.07}, t)` |
| **leave** | something goes away | opacity 1→0, y 0→+12 px, 0.32 s (half the entrance), stagger 0.04 s | `tl.to(els, {opacity:0, y:12, duration:0.32, ease:"cube", stagger:0.04}, t)` then hard-kill with `tl.set(els, {opacity:0}, t + 0.32 + stagger·(n−1))` |
| **morph** | a label/icon changes state ("Save" → "Saved", 7 → 8, tier B → A) | outgoing: opacity→0, scale→0.8, blur 4 px, 0.22 s; incoming starts 0.13 s later, from the same state to normal; text: only changed letters, 0.18 s each, 0.035 s stagger, incoming 0.06 s later; wrapper width eases over 0.40 s | `tl.to(out, {opacity:0, scale:0.8, filter:"blur(4px)", duration:0.22, ease:"cube"}, t)` + `tl.fromTo(inc, {opacity:0, scale:0.8, filter:"blur(4px)"}, {opacity:1, scale:1, filter:"blur(0px)", duration:0.22, ease:"cube"}, t + 0.13)` |
| **reveal** | cards arriving as a screen "scrolls" in a SaaS demo | rise with a 0.06 s stagger, triggered at the moment each card enters view in your scripted scroll | same as rise, stagger 0.06, each card's `t` = when your scripted scroll brings it into view |

## Rules

- Use these for UI-style elements only. Titles, hooks, ranking numbers and transitions follow `/hyperframes` → `references/motion.md` (bigger moves, motion blur, varied entrances).
- Don't tune the numbers per element. If it feels wrong, choose a different motion, or the `motion.md` vocabulary.
- Never put `scale`/`filter` tweens on a `.clip` element itself: animate a child (HyperFrames contract).
- A button press in a SaaS demo: scale 1→0.97→1 over 0.12 s, not a rise.
