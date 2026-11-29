// art-kit: pencil, neon and texture elements for a HyperFrames composition.
// Same contract as fx-kit.mjs: every function returns { css, html, js, sfx }; merge with collect().
// Footage in an art style (pencil, neon, comic...) is made by scripts/art.mjs and placed with artClip().

const r3 = (n) => Math.round(n * 1000) / 1000;
const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

/** A stretch of footage rendered by art.mjs, laid over the original. Put `html` INSIDE the camera wrapper,
 *  after the footage, so it follows every punch-in. The file must start at the source time shown at `at`. */
export function artClip({ id, src, at, dur, lane = 1, cls = "vid", sound = "pe-shutter" }) {
  return {
    css: "",
    html: `\n        <video id="${id}" class="clip ${cls}" src="${src}" data-start="${r3(at)}" data-duration="${r3(dur)}" data-media-start="0" data-track-index="${lane}" muted playsinline></video>`,
    js: "", sfx: sound ? [[sound, at, 0.4]] : [],
  };
}

const SHAPES = {
  underline: ["M6 40 C90 22 190 20 394 34 M30 62 C130 48 240 46 372 56", 400, 80],
  circle: ["M196 14 C90 6 12 52 14 104 C18 168 130 190 232 182 C332 174 400 136 392 84 C384 34 280 2 150 26", 410, 200],
  scribble: ["M10 60 L70 14 L60 92 L130 20 L122 96 L196 18 L188 98 L262 20 L254 96 L330 22 L320 92 L390 34", 400, 110],
  arrow: ["M12 130 C70 34 170 10 300 66 M300 66 L246 52 M300 66 L268 112", 320, 145],
  star: ["M100 10 L124 74 L192 76 L138 118 L158 186 L100 146 L42 186 L62 118 L8 76 L76 74 Z", 200, 196],
  rays: ["M100 8 L100 54 M36 34 L64 72 M164 34 L136 72 M4 96 L48 100 M196 96 L152 100", 200, 110],
  heart: ["M100 170 C10 110 6 40 56 28 C84 22 98 46 100 60 C102 46 116 22 144 28 C194 40 190 110 100 170 Z", 200, 180],
};

/** Hand-drawn pencil mark that draws itself and "boils" like paper animation (3 drawings a step).
 *  shape: underline | circle | scribble | arrow | star | rays | heart */
export function pencil({ id, shape, at, dur = 2, x, y, w = 380, color = "#FFD43B", stroke = 9, fps = 8 }) {
  const [d, W, H] = SHAPES[shape] || (() => { throw new Error(`pencil: unknown shape ${shape}`); })();
  const jig = (k) => { let i = 0; return d.replace(/-?\d+(\.\d+)?/g, (n) => { i++; return k ? r3(+n + (((i * 73 + k * 151) % 17) / 17 - 0.5) * 7) : n; }); };
  const takes = [0, 1, 2], draw = Math.min(0.55, dur * 0.4), frames = Math.max(0, Math.floor((dur - draw - 0.15) * fps));
  const flips = Array.from({ length: frames }, (_, f) => takes.map((k) => `      tl.set("#${id}-${k}", { opacity: ${f % 3 === k ? 1 : 0} }, ${r3(at + draw + f / fps)});`).join("\n")).join("\n");
  return {
    css: `\n      #${id} { position: absolute; left: ${x}px; top: ${y}px; width: ${w}px; height: ${r3((w * H) / W)}px; overflow: visible; opacity: 0; filter: drop-shadow(0 3px 8px rgba(0,0,0,.35)); }\n      #${id}-1, #${id}-2 { opacity: 0; }`,
    html: `\n      <svg id="${id}" viewBox="0 0 ${W} ${H}" data-layout-ignore>${takes.map((k) => `<path id="${id}-${k}" d="${jig(k)}" ${k ? "" : 'pathLength="1" stroke-dasharray="1"'} fill="none" stroke="${color}" stroke-width="${stroke}" stroke-linecap="round" stroke-linejoin="round"/>`).join("")}</svg>`,
    js: `\n      tl.fromTo("#${id}", { opacity: 0 }, { opacity: 1, duration: 0.04 }, ${r3(at)});\n      tl.fromTo("#${id}-0", { strokeDashoffset: 1 }, { strokeDashoffset: 0, duration: ${r3(draw)}, ease: "power1.inOut" }, ${r3(at)});\n${flips}\n      tl.to("#${id}", { opacity: 0, duration: 0.15 }, ${r3(at + dur - 0.15)});`,
    sfx: [["pe-swipe", at + 0.12, 0.28]],
  };
}

/** Neon sign text: flickers on, glows, flickers off. */
export function neonText({ id, text, at, dur = 2.2, x, y, w = 660, size = 110, color = "#19E3FF", align = "center" }) {
  const on = [[0, 1], [0.05, 0.15], [0.1, 1], [0.16, 0.3], [0.22, 1]], off = [[0, 0.2], [0.05, 0.9], [0.1, 0]];
  return {
    css: `\n      #${id} { position: absolute; left: ${x}px; top: ${y}px; width: ${w}px; text-align: ${align}; font: 700 ${size}px "Outfit", "Inter", sans-serif; letter-spacing: 0.01em; color: #fff; opacity: 0; text-shadow: 0 0 6px #fff, 0 0 18px ${color}, 0 0 42px ${color}, 0 0 90px ${color}; -webkit-text-stroke: 2px ${color}; paint-order: stroke fill; }`,
    html: `\n      <div id="${id}" data-layout-allow-overlap>${esc(text)}</div>`,
    js: "\n" + on.map(([t, o]) => `      tl.set("#${id}", { opacity: ${o} }, ${r3(at + t)});`).join("\n") + "\n" + off.map(([t, o]) => `      tl.set("#${id}", { opacity: ${o} }, ${r3(at + dur - 0.12 + t)});`).join("\n"),
    sfx: [["pe-glitch", at + 0.1, 0.16]],
  };
}

/** Neon frame that traces itself around a box (the video, a card, a product). */
export function neonFrame({ id, at, dur = 2.4, x, y, w, h, radius = 44, color = "#FF2BD6", stroke = 7 }) {
  const i = stroke;
  return {
    css: `\n      #${id} { position: absolute; left: ${x}px; top: ${y}px; width: ${w}px; height: ${h}px; opacity: 0; overflow: visible; filter: drop-shadow(0 0 5px ${color}) drop-shadow(0 0 18px ${color}); }`,
    html: `\n      <svg id="${id}" viewBox="0 0 ${w} ${h}" data-layout-ignore><rect id="${id}-r" x="${i}" y="${i}" width="${w - 2 * i}" height="${h - 2 * i}" rx="${radius}" pathLength="1" stroke-dasharray="1" fill="none" stroke="${color}" stroke-width="${stroke}"/><rect id="${id}-w" x="${i}" y="${i}" width="${w - 2 * i}" height="${h - 2 * i}" rx="${radius}" pathLength="1" stroke-dasharray="1" fill="none" stroke="#fff" stroke-width="${r3(stroke * 0.35)}"/></svg>`,
    js: `\n      tl.fromTo("#${id}", { opacity: 0 }, { opacity: 1, duration: 0.05 }, ${r3(at)});\n      tl.fromTo(["#${id}-r", "#${id}-w"], { strokeDashoffset: 1 }, { strokeDashoffset: 0, duration: 0.8, ease: "power2.inOut" }, ${r3(at)});\n      tl.to("#${id}", { opacity: 0, duration: 0.2 }, ${r3(at + dur - 0.2)});`,
    sfx: [["pe-whoosh-soft", at + 0.3, 0.3]],
  };
}

/** Texture overlay from assets/textures: paper | grain | pencil | chalkboard | brush | halftone | grid | scratches.
 *  Moving textures (grain, scratches, pencil) jump position at `fps`, like film. Leave at/dur out for the whole video. */
export function texture({ id, name, x = 0, y = 0, w = 1080, h = 1920, opacity = 0.35, blend = "multiply", scale = 540, at = null, dur = null, total, move = ["grain", "scratches", "pencil"].includes(name), fps = 10, dir = "assets/textures" }) {
  const t0 = at ?? 0, d = dur ?? total - t0, n = move ? Math.ceil(d * fps) : 0;
  const steps = Array.from({ length: n }, (_, i) => `      tl.set("#${id}", { backgroundPosition: "${(i * 197) % 540}px ${(i * 331) % 540}px" }, ${r3(t0 + i / fps)});`).join("\n");
  const timed = at !== null;
  return {
    css: `\n      #${id} { position: absolute; left: ${x}px; top: ${y}px; width: ${w}px; height: ${h}px; background: url("${dir}/${name}.png") 0 0 / ${scale}px ${scale}px repeat; mix-blend-mode: ${blend}; opacity: ${timed ? 0 : opacity}; pointer-events: none; }`,
    html: `\n      <div id="${id}" data-layout-ignore></div>`,
    js: (timed ? `\n      tl.fromTo("#${id}", { opacity: 0 }, { opacity: ${opacity}, duration: 0.15 }, ${r3(t0)});\n      tl.to("#${id}", { opacity: 0, duration: 0.15 }, ${r3(t0 + d - 0.15)});` : "") + (steps ? "\n" + steps : ""),
    sfx: [],
  };
}
