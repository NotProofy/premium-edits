// fx-kit: drop-in motion graphics for a HyperFrames composition.
// Every function returns { css, html, js, sfx }:
//   css   goes in the composition's <style>
//   html  goes in the composition root, above the video and below or above captions as needed
//   js    goes in the composition script, after `const tl = gsap.timeline({ paused: true })`
//   sfx   [[name, time of the action in s, volume], ...]; names are in assets/sfx/manifest.json
// Use collect([...]) to merge several, and sfxAudio() to turn the sfx list into <audio> tags.
// Rules kept here: hidden states live in CSS, every fromTo that reveals something sets opacity
// in its destination, everything is seekable (no timers, no repeat: -1, no unseeded random).

const r3 = (n) => Math.round(n * 1000) / 1000;
const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
const FONT = `"Inter", sans-serif`;

/** Subscribe button: slides in, a cursor taps it, it turns to "Subscribed" and the bell rings.
 *  Put it in the middle of the video, in a gap between cards, 2.4-3 s long, at most once or twice. */
export function subscribe({ id = "sub", at, dur = 2.6, x = 170, y = 890, label = "Subscribe", done = "Subscribed", color = "#E62117" }) {
  const tap = at + 0.95, out = at + dur;
  return {
    css: `
      #${id} { position: absolute; left: ${x}px; top: ${y}px; display: flex; align-items: center; gap: 18px; opacity: 0; font-family: ${FONT}; }
      #${id}-btn { position: relative; width: 390px; height: 108px; border-radius: 999px; overflow: hidden; box-shadow: 0 16px 44px rgba(0,0,0,.45); }
      #${id} .${id}-face { position: absolute; inset: 0; display: grid; place-items: center; font-weight: 900; font-size: 50px; letter-spacing: -0.02em; }
      #${id}-a { background: ${color}; color: #fff; }
      #${id}-b { background: #f1f1f3; color: #15161c; opacity: 0; }
      #${id}-bell { width: 108px; height: 108px; border-radius: 50%; background: #f1f1f3; display: grid; place-items: center; box-shadow: 0 16px 44px rgba(0,0,0,.45); }
      #${id}-bell svg { width: 58px; height: 58px; transform-origin: 50% 12%; }
      #${id}-cur { position: absolute; left: 300px; top: 62px; width: 76px; height: 76px; opacity: 0; filter: drop-shadow(0 6px 10px rgba(0,0,0,.5)); }`,
    html: `
      <div id="${id}" data-layout-allow-overlap>
        <div id="${id}-btn" data-layout-allow-overlap><div id="${id}-a" class="${id}-face" data-layout-allow-overlap>${esc(label)}</div><div id="${id}-b" class="${id}-face" data-layout-allow-overlap>${esc(done)}</div></div>
        <div id="${id}-bell"><svg viewBox="0 0 24 24" fill="#15161c"><path d="M12 2.5c-.8 0-1.4.6-1.4 1.4v.5C7.9 5 6 7.4 6 10.3v4.2L4.3 17v1h15.4v-1L18 14.5v-4.2c0-2.9-1.9-5.3-4.6-5.9v-.5c0-.8-.6-1.4-1.4-1.4zM9.8 19.2a2.2 2.2 0 0 0 4.4 0z"/></svg></div>
        <svg id="${id}-cur" viewBox="0 0 24 24" data-layout-ignore><path d="M5 2.5 L5 19 L9.2 15.2 L12 21.5 L14.8 20.2 L12 14.2 L17.8 14 Z" fill="#fff" stroke="#15161c" stroke-width="1.4" stroke-linejoin="round"/></svg>
      </div>`,
    js: `
      // subscribe button
      tl.fromTo("#${id}", { opacity: 0, y: 70, scale: 0.8 }, { opacity: 1, y: 0, scale: 1, duration: 0.45, ease: "back.out(1.7)" }, ${r3(at)});
      tl.fromTo("#${id}-cur", { opacity: 0, x: 130, y: 120 }, { opacity: 1, x: 0, y: 0, duration: 0.45, ease: "power2.inOut" }, ${r3(tap - 0.48)});
      tl.fromTo("#${id}-btn", { scale: 1 }, { scale: 0.92, duration: 0.07, ease: "power2.in" }, ${r3(tap)});
      tl.to("#${id}-btn", { scale: 1, duration: 0.28, ease: "back.out(2.4)" }, ${r3(tap + 0.07)});
      tl.fromTo("#${id}-cur", { scale: 1 }, { scale: 0.86, duration: 0.07, ease: "power2.in", immediateRender: false }, ${r3(tap)});
      tl.to("#${id}-cur", { scale: 1, duration: 0.16 }, ${r3(tap + 0.07)});
      tl.fromTo("#${id}-b", { opacity: 0 }, { opacity: 1, duration: 0.1 }, ${r3(tap + 0.07)});
      tl.to("#${id}-cur", { opacity: 0, x: 70, y: 80, duration: 0.3, ease: "power2.in" }, ${r3(tap + 0.35)});
      tl.fromTo("#${id}-bell svg", { rotation: 0 }, { keyframes: [{ rotation: 22, duration: 0.07 }, { rotation: -20, duration: 0.09 }, { rotation: 15, duration: 0.09 }, { rotation: -10, duration: 0.09 }, { rotation: 5, duration: 0.09 }, { rotation: 0, duration: 0.09 }], ease: "sine.inOut" }, ${r3(tap + 0.22)});
      tl.to("#${id}", { opacity: 0, y: 46, scale: 0.9, duration: 0.24, ease: "power3.in" }, ${r3(out - 0.24)});
      tl.set("#${id}", { opacity: 0 }, ${r3(out)});`,
    sfx: [["pe-whoosh-soft", at + 0.12, 0.4], ["pe-click", tap, 0.6], ["pe-bell", tap + 0.24, 0.32]],
  };
}

/** Keyframes on any element, like a CapCut keyframe track: points = [{ t, x, y, scale, rotation, opacity, blur, ease }].
 *  t is composition time. The ease on a point is the ease used to ARRIVE at it. Never target a .clip. */
export function keyframes(target, points) {
  const props = (p) => Object.entries(p).filter(([k]) => !["t", "ease"].includes(k)).map(([k, v]) => (k === "blur" ? `filter: "blur(${v}px)"` : `${k}: ${v}`)).join(", ");
  const js = points.map((p, i) => i === 0
    ? `      tl.set("${target}", { ${props(p)} }, ${r3(p.t)});`
    : `      tl.to("${target}", { ${props(p)}, duration: ${r3(p.t - points[i - 1].t)}, ease: "${p.ease || "power2.inOut"}" }, ${r3(points[i - 1].t)});`).join("\n");
  return { css: "", html: "", js: `\n      // keyframes ${target}\n${js}`, sfx: [] };
}

/** Short camera shake on a hit. Put it on its own wrapper around the camera, not on the camera itself. */
export function shake(target, at, { strength = 14, dur = 0.36 } = {}) {
  const seq = [1, -0.8, 0.6, -0.45, 0.3, -0.15, 0], d = dur / seq.length;
  return { css: "", html: "", js: "\n" + seq.map((k, i) => `      tl.to("${target}", { x: ${r3(strength * k)}, y: ${r3(strength * -0.6 * k)}, duration: ${r3(d)}, ease: "sine.inOut" }, ${r3(at + i * d)});`).join("\n"), sfx: [["pe-hit", at, 0.45]] };
}

/** White or accent flash on a cut. */
export function flash({ id = "flash", at, color = "#fff", strength = 0.75 }) {
  return {
    css: `\n      #${id} { position: absolute; inset: 0; background: ${color}; opacity: 0; }`,
    html: `\n      <div id="${id}" data-layout-ignore></div>`,
    js: `\n      tl.fromTo("#${id}", { opacity: ${strength} }, { opacity: 0, duration: 0.26, ease: "power2.out", immediateRender: false }, ${r3(at)});`,
    sfx: [["pe-swipe", at, 0.35]],
  };
}

/** Number counting up (views, money, %). */
export function counter({ id = "count", at, dur = 2.4, x, y, from = 0, to, prefix = "", suffix = "", size = 120, color = "#FFD43B" }) {
  return {
    css: `\n      #${id} { position: absolute; left: ${x}px; top: ${y}px; font: 900 ${size}px ${FONT}; letter-spacing: -0.04em; color: ${color}; opacity: 0; text-shadow: 0 8px 30px rgba(0,0,0,.5); font-variant-numeric: tabular-nums; }`,
    html: `\n      <div id="${id}">${esc(prefix)}${to.toLocaleString("en-US")}${esc(suffix)}</div>`,
    js: `\n      { const n = { v: ${from} }, el = document.querySelector("#${id}");
        const put = () => { el.textContent = ${JSON.stringify(prefix)} + Math.round(n.v).toLocaleString("en-US") + ${JSON.stringify(suffix)}; };
        tl.fromTo("#${id}", { opacity: 0, scale: 0.7 }, { opacity: 1, scale: 1, duration: 0.3, ease: "back.out(1.8)" }, ${r3(at)});
        tl.fromTo(n, { v: ${from} }, { v: ${to}, duration: 0.9, ease: "power3.out", onUpdate: put }, ${r3(at)});
        tl.to("#${id}", { opacity: 0, duration: 0.2 }, ${r3(at + dur - 0.2)}); }`,
    sfx: [["pe-pop", at + 0.1, 0.45]],
  };
}

/** Hand-drawn arrow or circle that draws itself over footage to point at something. */
export function draw({ id = "draw", shape = "arrow", at, dur = 1.8, x, y, w = 220, h = 160, color = "#FFD43B", rotate = 0 }) {
  const d = shape === "circle" ? "M98 12 C40 8 8 40 10 72 C12 112 60 136 112 132 C168 128 212 100 208 62 C204 26 150 6 84 18" : "M10 120 C60 30 130 20 196 66 M196 66 L150 62 M196 66 L178 110";
  return {
    css: `\n      #${id} { position: absolute; left: ${x}px; top: ${y}px; width: ${w}px; height: ${h}px; opacity: 0; overflow: visible; rotate: ${rotate}deg; filter: drop-shadow(0 6px 14px rgba(0,0,0,.5)); }`,
    html: `\n      <svg id="${id}" viewBox="0 0 220 145" data-layout-ignore><path id="${id}-p" d="${d}" pathLength="1" fill="none" stroke="${color}" stroke-width="11" stroke-linecap="round" stroke-linejoin="round" stroke-dasharray="1" /></svg>`,
    js: `\n      tl.fromTo("#${id}", { opacity: 0 }, { opacity: 1, duration: 0.05 }, ${r3(at)});
      tl.fromTo("#${id}-p", { strokeDashoffset: 1 }, { strokeDashoffset: 0, duration: 0.45, ease: "power2.inOut" }, ${r3(at)});
      tl.to("#${id}", { opacity: 0, duration: 0.18 }, ${r3(at + dur - 0.18)});`,
    sfx: [["pe-swipe", at + 0.1, 0.3]],
  };
}

/** Burst of confetti or sparks from a point (a win, a number 1, a subscribe). Seeded, so it renders the same. */
export function burst({ id = "burst", at, x, y, n = 18, spread = 260, colors = ["#FFD43B", "#FFFFFF", "#FF6B4A"] }) {
  const bits = Array.from({ length: n }, (_, i) => { const a = (i / n) * Math.PI * 2 + ((i * 37) % 11) / 18, d = spread * (0.55 + ((i * 53) % 10) / 22); return { i, dx: Math.round(Math.cos(a) * d), dy: Math.round(Math.sin(a) * d * 0.85), rot: ((i * 97) % 360) - 180 }; });
  return {
    css: `\n      .${id}-b { position: absolute; left: ${x}px; top: ${y}px; width: 18px; height: 18px; border-radius: 4px; opacity: 0; }`,
    html: "\n      " + bits.map((b) => `<i id="${id}-${b.i}" class="${id}-b" style="background:${colors[b.i % colors.length]}" data-layout-ignore></i>`).join(""),
    js: "\n" + bits.map((b) => `      tl.fromTo("#${id}-${b.i}", { opacity: 1, x: 0, y: 0, rotation: 0, scale: 1 }, { opacity: 0, x: ${b.dx}, y: ${b.dy}, rotation: ${b.rot}, scale: 0.5, duration: 0.8, ease: "power3.out", immediateRender: false }, ${r3(at)});`).join("\n"),
    sfx: [["pe-pop", at, 0.4]],
  };
}

/** Text typed letter by letter. */
export function typewriter({ id = "type", at, dur = 3, x, y, w = 660, text, size = 60, color = "#fff", cps = 16 }) {
  const chars = [...text];
  return {
    css: `\n      #${id} { position: absolute; left: ${x}px; top: ${y}px; width: ${w}px; font: 800 ${size}px ${FONT}; color: ${color}; letter-spacing: -0.02em; text-shadow: 0 6px 24px rgba(0,0,0,.55); }\n      #${id} span { opacity: 0; }`,
    html: `\n      <div id="${id}">${chars.map((c, i) => `<span id="${id}-${i}">${c === " " ? "&nbsp;" : esc(c)}</span>`).join("")}</div>`,
    js: "\n" + chars.map((_, i) => `      tl.set("#${id}-${i}", { opacity: 1 }, ${r3(at + i / cps)});`).join("\n") + `\n      tl.to("#${id} span", { opacity: 0, duration: 0.2 }, ${r3(at + dur - 0.2)});`,
    sfx: [["pe-typing", at + 0.77, 0.35]],
  };
}

/** Animated icon badge beside the speaker: icon = "target" | "play" | "chart" | "bulb" | "check". */
export function badge({ id, icon, at, dur = 1.6, x, y, size = 170, bg = "#FFD43B", ink = "#0F1016" }) {
  const S = `fill="none" stroke="${ink}" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"`;
  const parts = {
    target: [`<circle cx="12" cy="12" r="8.5" ${S}/>`, `<circle cx="12" cy="12" r="4.6" ${S}/>`, `<circle cx="12" cy="12" r="1.6" fill="${ink}"/>`],
    play: [`<rect x="3" y="5" width="18" height="14" rx="4" ${S}/>`, `<path d="M10 9 L15.5 12 L10 15 Z" fill="${ink}"/>`],
    chart: [`<rect x="4" y="14" width="3.6" height="6" rx="1" fill="${ink}"/>`, `<rect x="10.2" y="10" width="3.6" height="10" rx="1" fill="${ink}"/>`, `<rect x="16.4" y="5" width="3.6" height="15" rx="1" fill="${ink}"/>`],
    bulb: [`<path d="M8.5 15.5 C5 12.5 6 5 12 5 C18 5 19 12.5 15.5 15.5 V17 H8.5 Z" ${S}/>`, `<path d="M9.5 20 H14.5" ${S}/>`],
    check: [`<circle cx="12" cy="12" r="9" ${S}/>`, `<path d="M8 12.4 L11 15.2 L16.2 9.4" ${S}/>`],
  }[icon];
  if (!parts) throw new Error(`badge: unknown icon ${icon}`);
  const grow = icon === "chart";
  return {
    css: `\n      #${id} { position: absolute; left: ${x}px; top: ${y}px; width: ${size}px; height: ${size}px; border-radius: 30%; background: ${bg}; display: grid; place-items: center; opacity: 0; box-shadow: 0 18px 46px rgba(0,0,0,.45); }\n      #${id} svg { width: 66%; height: 66%; overflow: visible; }`,
    html: `\n      <div id="${id}"><svg viewBox="0 0 24 24">${parts.map((p, i) => `<g id="${id}-${i}">${p}</g>`).join("")}</svg></div>`,
    js: `\n      tl.fromTo("#${id}", { opacity: 0, scale: 0.3, rotation: -18 }, { opacity: 1, scale: 1, rotation: 0, duration: 0.45, ease: "back.out(2)" }, ${r3(at)});\n` +
      parts.map((_, i) => grow
        ? `      tl.fromTo("#${id}-${i}", { scaleY: 0, svgOrigin: "12 20" }, { scaleY: 1, duration: 0.4, ease: "back.out(1.5)" }, ${r3(at + 0.2 + i * 0.12)});`
        : `      tl.fromTo("#${id}-${i}", { scale: 0.2, opacity: 0, svgOrigin: "12 12" }, { scale: 1, opacity: 1, duration: 0.35, ease: "back.out(1.8)" }, ${r3(at + 0.15 + i * 0.12)});`).join("\n") +
      `\n      tl.to("#${id}", { opacity: 0, scale: 0.7, duration: 0.18, ease: "power3.in" }, ${r3(at + dur - 0.18)});`,
    sfx: [["pe-pop", at + 0.08, 0.42]],
  };
}

export function collect(list) {
  return { css: list.map((f) => f.css).join(""), html: list.map((f) => f.html).join(""), js: list.map((f) => f.js).join("\n"), sfx: list.flatMap((f) => f.sfx) };
}

/** <audio> tags for an sfx list. manifest = assets/sfx/manifest.json; a sound's peak lands one frame after its action. */
export function sfxAudio(list, manifest, { total, dir = "assets/sfx", firstLane = 3, fps = 30, idPrefix = "fx" } = {}) {
  const lanes = [];
  return [...list].sort((a, b) => a[1] - b[1]).map(([name, t, vol], i) => {
    const m = manifest.sounds[name];
    if (!m) throw new Error(`sfx not in manifest: ${name}`);
    const want = t - m.peak_s + 1 / fps, start = r3(Math.max(0, want)), skip = r3(start - want), dur = r3(Math.min(m.length_s - skip, total - start));
    let lane = lanes.findIndex((e) => e <= start); if (lane < 0) lane = lanes.push(0) - 1;
    lanes[lane] = start + dur;
    return `\n      <audio id="${idPrefix}-${i}" class="clip" src="${dir}/${m.file}" data-start="${start}" data-duration="${dur}" data-media-start="${skip}" data-track-index="${firstLane + lane}" data-volume="${vol}"></audio>`;
  }).join("");
}
