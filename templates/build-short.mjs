// TEMPLATE: 9:16 talking-head short, "N rules" style (stacked layout, word-pop captions,
// numbered step cards, progress pills, big outlined rule number, colour-flood recap).
// First used on the "3 rules to grow on YouTube" short (2026-11-28), checked clean by
// `hyperframes check` (only line_unread warnings, expected for word-synced captions).
//
// Use:
//   1. Copy into <job>/.work/, put normalised clips in short/assets/video/ and the bundled
//      SFX you use in short/assets/sfx/ (from hyperframes media-use/audio/assets/sfx).
//   2. Edit SEGMENTS (cut points from `cutlab.mjs pauses`), STEPS, HOOK, EMPH, colours.
//   3. `node build-short.mjs --plan` -> segment list; build cut.wav with `cutlab.mjs assemble`,
//      transcribe it with transcribe.py -> cut.transcript.json (caption times in output time).
//   4. `node build-short.mjs` writes short/index.html; then check, snapshot, render.
// STAGE_H crops the frame above burned-in subtitles; set it from the contact sheet
// (top of the burned text in output pixels, minus ~30 px) and verify with snapshots.
// Builds short/index.html from the edit plan (SEGMENTS) + word transcripts.
// Run: node build.mjs   (from .work)
import { readFileSync, writeFileSync, existsSync } from "node:fs";

const W = 1080, H = 1920, STAGE_H = 1310;
const ACCENT = "#FFD43B", GROUND = "#0F1016", INK = "#FFFFFF";

// ---- Edit plan: source windows in story order (silences cut, tails trimmed) ----
// Cut points come from the -28 dB pause map; the stutter cut (4.82-5.18) was verified by re-transcribing the splice.
export const SEGMENTS = [
  { id: "s1", clip: "clip2", from: 0.34, to: 1.86, scale: 1.00, step: 0 }, // "Want to grow on YouTube?"  (1.39 s pause cut)
  { id: "s2", clip: "clip2", from: 3.13, to: 4.82, scale: 1.12, step: 0 }, // "Start by making videos for"
  { id: "s3", clip: "clip2", from: 5.18, to: 6.86, scale: 1.00, step: 0 }, // "one specific audience."   (repeated "one" cut)
  { id: "s4", clip: "clip1", from: 0.38, to: 4.34, scale: 1.00, step: 1 }, // "Give them a strong reason to click in the first few seconds,"
  { id: "s5", clip: "clip1", from: 4.98, to: 5.48, scale: 1.12, step: 1 }, // "then"
  { id: "s6", clip: "clip1", from: 5.70, to: 7.49, scale: 1.00, step: 1 }, // "deliver on that promise."
  { id: "s7", clip: "clip3", from: 0.00, to: 1.10, scale: 1.08, step: 2 }, // "Post consistently,"
  { id: "s8", clip: "clip3", from: 1.26, to: 4.42, scale: 1.00, step: 2 }, // "learn from what keeps people watching, and make each video better."
];
const STEPS = [
  { n: "01", title: "Know your audience" },
  { n: "02", title: "Hook them. Deliver." },
  { n: "03", title: "Make. Learn. Improve." },
];
const HOOK = { big: "3 RULES", small: "", start: 0, end: 0 }; // end = end of s1, set below
const END_CARD = 2.3; // seconds of recap after the last segment

// ---- Timeline maths ----
let t = 0;
for (const s of SEGMENTS) { s.start = round(t); s.dur = round(s.to - s.from); t += s.dur; }
const VIDEO_END = round(t);
const TOTAL = round(VIDEO_END + END_CARD);
HOOK.end = SEGMENTS[0].start + SEGMENTS[0].dur;
const WIPE = SEGMENTS.findIndex((s) => s.step === 1);   // first segment of rule 2
const WHIP = SEGMENTS.findIndex((s) => s.step === 2);   // first segment of rule 3
const JUMPS = SEGMENTS.map((s, i) => i).filter((i) => i > 0 && i !== WIPE && i !== WHIP); // plain jump cuts
function round(n) { return Math.round(n * 1000) / 1000; }

if (process.argv.includes("--plan")) { // print the segment list for assembling the cut audio
  console.log(JSON.stringify(SEGMENTS.map(({ clip, from, to, start }) => ({ clip, from, to, start }))));
  process.exit(0);
}

// ---- Words: transcribed from the assembled cut audio, so times are already output times ----
const words = [];
if (!existsSync("cut.transcript.json")) throw new Error("missing cut.transcript.json (run the assemble step)");
for (const w of JSON.parse(readFileSync("cut.transcript.json", "utf8"))) {
  const seg = SEGMENTS.find((s) => (w.start + w.end) / 2 < s.start + s.dur) || SEGMENTS[SEGMENTS.length - 1];
  words.push({ text: w.text.replace(/^[\s"]+|[\s"]+$/g, ""), start: round(w.start), end: round(Math.min(w.end, VIDEO_END)), seg: seg.id });
}
// Emphasis: the subject and the verbs of each rule
const EMPH = /^(grow|youtube|one|specific|audience|strong|click|first|seconds|deliver|promise|consistently|learn|watching|better)/i;
// Group 2-3 words; break at sentence end, a 150 ms pause, a segment change, or 3 words
const groups = [];
let g = [];
for (let i = 0; i < words.length; i++) {
  const w = words[i], next = words[i + 1];
  g.push(w);
  const endSentence = /[.!?]$/.test(w.text);
  const pause = next ? next.start - w.end >= 0.15 : true;
  const segChange = next ? next.seg !== w.seg : true;
  const pause25 = next ? next.start - w.end >= 0.25 : true;
  const comma = /,$/.test(w.text) && g.length >= 2;
  if (g.length >= 4 || endSentence || pause25 || comma || (g.length >= 3 && next && next.start - w.end >= 0.15)) { groups.push(g); g = []; }
}
if (g.length) groups.push(g);
groups.forEach((gr, i) => {
  gr.start = Math.max(gr[0].start - 0.05, 0.1);
  const nextStart = groups[i + 1] ? groups[i + 1][0].start - 0.05 : TOTAL;
  gr.end = round(Math.min(Math.max(gr[gr.length - 1].end + 0.12, gr.start + 0.45), nextStart, VIDEO_END + 0.1));
});
// Hook occupies the title zone; captions run underneath it from the first word.

const esc = (s) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

// ---- HTML ----
const videos = SEGMENTS.map((s, i) => `
        <video id="v-${s.id}" class="clip vid" src="assets/video/${s.clip}.mp4" data-start="${s.start}" data-duration="${s.dur}" data-media-start="${s.from}" data-track-index="0" playsinline data-has-audio="true" data-volume="1" data-fade-in="0.012" data-fade-out="0.012"></video>`).join("");

const capGroups = groups.map((gr, i) => `
      <div id="cap-${i}" class="cap" data-layout-allow-overlap>${gr.map((w, j) => `<span id="cap-${i}-${j}" class="w${EMPH.test(w.text) ? " em" : ""}">${esc(w.text)}</span>`).join("")}</div>`).join("");

const stepCards = SEGMENTS.filter((s, i, a) => i === 0 || a[i - 1].step !== s.step).map((s) => {
  const st = STEPS[s.step];
  return `
      <div id="step-${s.step}" class="step"><span class="step-n">${st.n}</span><span class="step-t">${esc(st.title)}</span></div>`;
}).join("");

const bigSteps = STEPS.map((st, i) => `<div id="bs-${i}" class="bs"><span class="bs-n">${st.n}</span><span class="bs-t"><small>RULE ${i + 1} OF 3</small>${esc(st.title)}</span></div>`).join("");
const pills = STEPS.map((st, i) => `<div id="pill-${i}" class="pill"><b>${st.n}</b> ${esc(st.title)}</div>`).join("");
const recap = STEPS.map((st, i) => `<div id="rc-${i}" class="rc-row"><span class="rc-n">${st.n}</span><span class="rc-t">${esc(st.title)}</span></div>`).join("");

// SFX plan: [file, time, volume]
const sfx = [];
sfx.push(["impact-bass-1", HOOK.start + 0.02, 0.55]);
sfx.push(["whoosh-short", HOOK.end - 0.18, 0.35]);
const stepTimes = [];
SEGMENTS.forEach((s, i, a) => { if (i === 0 || a[i - 1].step !== s.step) stepTimes.push({ step: s.step, t: s.step === 0 ? HOOK.end + 0.05 : s.start + 0.25 }); });
stepTimes.forEach(({ t }) => sfx.push(["pop", t + 0.04, 0.5]));
sfx.push(["whoosh", SEGMENTS[WIPE].start - 0.2, 0.45]);           // accent wipe into rule 2
sfx.push(["whoosh-short", SEGMENTS[WHIP].start - 0.12, 0.45]);    // whip into rule 3
sfx.push(["riser", VIDEO_END - 1.65, 0.3]);                       // into the recap
sfx.push(["whoosh-cinematic", VIDEO_END - 0.15, 0.45]);           // colour flood
sfx.push(["sparkle", VIDEO_END + 1.35, 0.35]);                    // follow chip
const SFX_LEN = { "click-soft": 0.36, "impact-bass-1": 2.1, pop: 0.72, riser: 10.03, sparkle: 1.8, "whoosh-cinematic": 5.54, "whoosh-short": 0.57, whoosh: 0.57 };
const SFX_TRIM = { riser: { mediaStart: 1.5, dur: 1.8 }, "whoosh-cinematic": { mediaStart: 0, dur: 1.6 } };
// lanes: a new clip goes on the lowest SFX lane where it overlaps nothing
const laneEnds = [];
const audio = sfx.map(([f, at, v], i) => {
  const start = round(Math.max(0, at)), tr = SFX_TRIM[f] || { mediaStart: 0, dur: SFX_LEN[f] };
  const dur = round(Math.min(tr.dur, TOTAL - start));
  let lane = laneEnds.findIndex((e) => e <= start); if (lane < 0) { lane = laneEnds.length; laneEnds.push(0); } laneEnds[lane] = start + dur;
  return `
      <audio id="sfx-${i}" class="clip" src="assets/sfx/${f}.mp3" data-start="${start}" data-duration="${dur}" data-media-start="${tr.mediaStart}" data-track-index="${3 + lane}" data-volume="${v}"${SFX_TRIM[f] ? ' data-fade-out="0.25"' : ""}></audio>`;
}).join("");

const html = `<!doctype html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=${W}, height=${H}" />
    <script src="https://cdn.jsdelivr.net/npm/gsap@3.15.0/dist/gsap.min.js"></script>
    <style>
      :root { --ground: ${GROUND}; --ink: ${INK}; --accent: ${ACCENT}; }
      * { margin: 0; padding: 0; box-sizing: border-box; }
      html, body { width: ${W}px; height: ${H}px; overflow: hidden; background: var(--ground); }
      #root { position: relative; width: 100%; height: 100%; font-family: "Inter", sans-serif; color: var(--ink); overflow: hidden; }
      #bg { position: absolute; inset: 0; background: radial-gradient(120% 60% at 50% 100%, #1c1e2b 0%, var(--ground) 60%); }
      /* Video stage: top of frame, cropped above the burned-in subtitles */
      #stage { position: absolute; left: 0; top: 0; width: ${W}px; height: ${STAGE_H}px; overflow: hidden; border-radius: 0 0 44px 44px; }
      #cam { position: absolute; left: 0; top: 0; width: ${W}px; height: ${H}px; transform-origin: 540px 420px; }
      .vid { position: absolute; left: 0; top: 0; width: ${W}px; height: ${H}px; object-fit: cover; object-position: 50% 0%; }
      #fade { position: absolute; left: 0; right: 0; bottom: 0; height: 360px; background: linear-gradient(to bottom, rgba(15,16,22,0) 0%, rgba(15,16,22,.55) 55%, rgba(15,16,22,.92) 100%); }
      #wipe { opacity: 0; position: absolute; top: 0; left: 0; width: ${W}px; height: ${STAGE_H}px; background: var(--accent); }
      /* Hook */
      #hook { position: absolute; left: 120px; width: 660px; top: 860px; text-align: center; }
      #hook-big { display: block; font-weight: 900; font-size: 124px; line-height: .9; letter-spacing: -0.04em; color: var(--accent); text-shadow: 0 10px 40px rgba(0,0,0,.45); }
      #hook-small { display: block; margin-top: 14px; font-weight: 700; font-size: 64px; letter-spacing: -0.02em; text-shadow: 0 6px 28px rgba(0,0,0,.6); }
      /* Step cards */
      .step { position: absolute; left: 120px; right: 300px; top: 880px; margin: 0 auto; width: max-content; opacity: 0; display: flex; align-items: center; gap: 22px; padding: 18px 34px 18px 18px; border-radius: 999px; background: rgba(15,16,22,.82); backdrop-filter: blur(22px); box-shadow: 0 18px 50px rgba(0,0,0,.45); }
      .step-n { display: grid; place-items: center; flex: none; width: 76px; height: 76px; border-radius: 50%; background: var(--accent); color: var(--ground); font-weight: 900; font-size: 36px; }
      .step-t { font-weight: 800; font-size: 44px; letter-spacing: -0.02em; white-space: nowrap; }
      /* Captions: bold pop */
      #captions { position: absolute; left: 0; top: 0; width: ${W}px; height: ${H}px; }
      .cap { position: absolute; left: 120px; width: 660px; top: 1050px; text-align: center; font-weight: 900; font-size: 70px; line-height: 1.06; letter-spacing: -0.02em; text-transform: uppercase; overflow: visible; opacity: 0;
             text-shadow: 0 0 2px #000, 0 4px 0 rgba(0,0,0,.65), 0 10px 30px rgba(0,0,0,.55); -webkit-text-stroke: 3px rgba(0,0,0,.85); paint-order: stroke fill; }
      .w { display: inline-block; margin: 0 0.14em; transform-origin: 50% 70%; }
      .w.em { color: var(--accent); }
      /* Bottom panel: step tracker */
      #panel { position: absolute; left: 0; right: 0; top: ${STAGE_H + 46}px; padding: 0 60px; }
      #track { height: 10px; border-radius: 5px; background: rgba(255,255,255,.12); overflow: hidden; }
      #track-fill { height: 100%; width: 100%; background: var(--accent); transform-origin: 0 50%; }
      #pills { display: flex; gap: 14px; margin-top: 26px; }
      .bs { position: absolute; left: 60px; right: 60px; top: 150px; display: flex; align-items: center; gap: 34px; opacity: 0; }
      .bs-n { font-weight: 900; font-size: 230px; line-height: .8; letter-spacing: -0.06em; color: transparent; -webkit-text-stroke: 4px var(--accent); }
      .bs-t { font-weight: 900; font-size: 64px; line-height: .98; letter-spacing: -0.03em; text-transform: uppercase; }
      .bs-t small { display: block; font-size: 26px; font-weight: 700; letter-spacing: .18em; color: rgba(255,255,255,.5); margin-bottom: 10px; }
      .pill { flex: 1; text-align: center; padding: 16px 10px; border-radius: 18px; background: rgba(255,255,255,.06); color: rgba(255,255,255,.45); font-weight: 700; font-size: 26px; white-space: nowrap; }
      .pill b { font-weight: 900; }
      /* End recap */
      #flood { position: absolute; inset: 0; background: var(--accent); opacity: 0; }
      #recap { position: absolute; left: 120px; right: 300px; top: 400px; color: var(--ground); opacity: 0; }
      #rc-title { font-weight: 900; font-size: 84px; letter-spacing: -0.04em; line-height: .95; margin-bottom: 60px; }
      .rc-row { display: flex; align-items: center; gap: 30px; margin-bottom: 38px; }
      .rc-n { display: grid; place-items: center; flex: none; width: 88px; height: 88px; border-radius: 24px; background: var(--ground); color: var(--accent); font-weight: 900; font-size: 40px; }
      .rc-t { font-weight: 800; font-size: 44px; letter-spacing: -0.03em; }
      #follow { margin-top: 60px; display: inline-flex; align-items: center; gap: 14px; padding: 20px 36px; border-radius: 999px; background: var(--ground); color: var(--ink); font-weight: 800; font-size: 40px; }
      #follow i { font-style: normal; color: var(--accent); }
    </style>
  </head>
  <body>
    <div id="root" data-composition-id="main" data-start="0" data-duration="${TOTAL}" data-width="${W}" data-height="${H}">
      <div id="bg"></div>
      <div id="stage" data-layout-allow-overflow>
        <div id="cam">${videos}
        </div>
        <div id="fade"></div>
        <div id="wipe"></div>
      </div>
      <div id="panel" data-layout-ignore>
        <div id="track"><div id="track-fill"></div></div>
        <div id="pills">${pills}</div>
        ${bigSteps}
      </div>
      <div id="hook"><span id="hook-big">${HOOK.big}</span><span id="hook-small">${esc(HOOK.small)}</span></div>
      ${stepCards}
      <div id="captions">${capGroups}
      </div>
      <div id="flood"></div>
      <div id="recap">
        <div id="rc-title">Grow on<br/>YouTube</div>
        ${recap}
        <div id="follow"><i>&#9679;</i> Follow for more</div>
      </div>${audio}
    </div>
    <script>
      const tl = gsap.timeline({ paused: true });
      const E = { arrive: "expo.out", leave: "power3.in", both: "power2.inOut" };
      const VIDEO_END = ${VIDEO_END};

      // Initial states

      // ---- Camera: punch per segment (hides the jump cut), slow push inside s1 ----
${SEGMENTS.map((s, i) => `      tl.set("#cam", { scale: ${s.scale}, x: 0, filter: "blur(0px)" }, ${s.start});`).join("\n")}
      tl.fromTo("#cam", { scale: 1 }, { scale: 1.045, duration: ${SEGMENTS[0].dur}, ease: "none" }, 0);

      // ---- Transition into rule 2: accent wipe across the stage ----
      tl.fromTo("#wipe", { opacity: 1, xPercent: -100 }, { opacity: 1, xPercent: 0, duration: 0.2, ease: "power3.in" }, ${SEGMENTS[WIPE].start} - 0.2);
      tl.to("#wipe", { xPercent: 100, duration: 0.28, ease: "expo.out" }, ${SEGMENTS[WIPE].start});
      tl.set("#wipe", { opacity: 0 }, ${SEGMENTS[WIPE].start} + 0.3);

      // ---- Transition into rule 3: whip blur ----
      tl.to("#cam", { x: -90, filter: "blur(14px)", duration: 0.12, ease: "power3.in" }, ${SEGMENTS[WHIP].start} - 0.12);
      tl.fromTo("#cam", { x: 90, filter: "blur(14px)", scale: ${SEGMENTS[WHIP].scale} }, { x: 0, filter: "blur(0px)", duration: 0.24, ease: "expo.out" }, ${SEGMENTS[WHIP].start});

      // ---- Plain jump cuts: the punch scale change above hides them ----
      // ${JUMPS.map((i) => SEGMENTS[i].id).join(", ")}

      // ---- Hook ----
      tl.fromTo("#hook-big", { scale: 1.22 }, { scale: 1, duration: 0.35, ease: E.arrive }, 0);
      tl.fromTo("#hook-small", { opacity: 0, y: 18, filter: "blur(6px)" }, { opacity: 1, y: 0, filter: "blur(0px)", duration: 0.4, ease: E.arrive }, ${HOOK.start} + 0.18);
      tl.to("#hook", { opacity: 0, y: -30, filter: "blur(8px)", duration: 0.2, ease: E.leave }, ${HOOK.end} - 0.2);
      tl.set("#hook", { opacity: 0 }, ${HOOK.end});

      // ---- Step cards ----
${stepTimes.map(({ step, t }) => `      tl.fromTo("#step-${step}", { opacity: 0, y: 24, scale: 0.92 }, { opacity: 1, y: 0, scale: 1, duration: 0.5, ease: "back.out(1.6)" }, ${round(t)});
      tl.fromTo("#step-${step} .step-n", { rotation: -90, scale: 0.4 }, { rotation: 0, scale: 1, duration: 0.55, ease: "back.out(2)" }, ${round(t + 0.05)});
      tl.to("#step-${step}", { opacity: 0, y: -16, duration: 0.22, ease: E.leave }, ${round(t + 2.3)});
      tl.set("#step-${step}", { opacity: 0 }, ${round(t + 2.52)});
      tl.fromTo("#bs-${step}", { opacity: 0, y: 30 }, { opacity: 1, y: 0, duration: 0.55, ease: E.arrive }, ${round(t)});
      tl.fromTo("#bs-${step} .bs-n", { scale: 0.6, rotation: -8 }, { scale: 1, rotation: 0, duration: 0.6, ease: "back.out(1.7)" }, ${round(t)});
      ${step > 0 ? `tl.to("#bs-${step - 1}", { opacity: 0, y: -24, duration: 0.25, ease: E.leave }, ${round(t - 0.25)});` : ""}
      tl.to("#pill-${step}", { backgroundColor: "${ACCENT}", color: "${GROUND}", duration: 0.3, ease: E.both }, ${round(t)});`).join("\n")}

      // ---- Progress bar ----
      tl.fromTo("#track-fill", { scaleX: 0 }, { scaleX: 1, duration: VIDEO_END, ease: "none" }, 0);

      // ---- Captions: one group at a time, active word pops ----
${groups.map((gr, i) => {
  const lines = [`      tl.set("#cap-${i}", { opacity: 1, visibility: "visible" }, ${round(gr.start)});`];
  lines.push(`      tl.fromTo("#cap-${i}", { y: 14 }, { y: 0, duration: 0.18, ease: "${E_arrive()}" }, ${round(gr.start)});`);
  gr.forEach((w, j) => {
    lines.push(`      tl.fromTo("#cap-${i}-${j}", { opacity: 0.35, scale: 0.92 }, { opacity: 1, scale: ${EMPH.test(w.text) ? 1.12 : 1.04}, duration: 0.12, ease: "power2.out" }, ${round(Math.max(gr.start, w.start - 0.02))});`);
    lines.push(`      tl.to("#cap-${i}-${j}", { scale: 1, duration: 0.18, ease: "power2.out" }, ${round(Math.max(gr.start, w.start - 0.02) + 0.12)});`);
  });
  lines.push(`      tl.to("#cap-${i}", { opacity: 0, duration: 0.1, ease: "power2.in" }, ${round(gr.end - 0.1)});`);
  lines.push(`      tl.set("#cap-${i}", { opacity: 0, visibility: "hidden" }, ${round(gr.end)});`);
  return lines.join("\n");
}).join("\n")}

      // ---- End: colour flood + recap ----
      tl.fromTo("#flood", { opacity: 1, clipPath: "circle(0% at 50% 60%)" }, { opacity: 1, clipPath: "circle(150% at 50% 60%)", duration: 0.5, ease: E.both }, VIDEO_END - 0.12);
      tl.set("#recap", { opacity: 1 }, VIDEO_END + 0.2);
      tl.fromTo("#rc-title", { opacity: 0, y: 40, filter: "blur(8px)" }, { opacity: 1, y: 0, filter: "blur(0px)", duration: 0.5, ease: E.arrive }, VIDEO_END + 0.2);
      tl.fromTo(".rc-row", { opacity: 0, x: -40 }, { opacity: 1, x: 0, duration: 0.5, ease: E.arrive, stagger: 0.12 }, VIDEO_END + 0.45);
      tl.fromTo("#follow", { opacity: 0, scale: 0.8 }, { opacity: 1, scale: 1, duration: 0.5, ease: "back.out(1.8)" }, VIDEO_END + 1.3);

      window.__timelines["main"] = tl;
    </script>
  </body>
</html>
`;
function E_arrive() { return "power3.out"; }

writeFileSync("short/index.html", html);
writeFileSync("short/edit-plan.json", JSON.stringify({ TOTAL, VIDEO_END, SEGMENTS, groups: groups.map((g) => ({ start: g.start, end: g.end, text: g.map((w) => w.text).join(" ") })), sfx }, null, 2));
console.log(`✓ index.html: ${TOTAL}s, ${SEGMENTS.length} segments, ${groups.length} caption groups, ${sfx.length} sfx`);
for (const gr of groups) console.log(`  ${gr.start.toFixed(2)}-${gr.end.toFixed(2)}  ${gr.map((w) => w.text).join(" ")}`);
