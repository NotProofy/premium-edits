#!/usr/bin/env node
// Synthesises premium-edits' own sound-effect pack. Every sound is generated from maths here
// (seeded noise, sines, envelopes), so the pack is original work under this repo's MIT license:
// no samples, no attribution, safe for client videos.
//
//   node make-sfx.mjs <out_dir> [name ...]      writes <name>.mp3 + manifest.json
//
// manifest.json gives each file's length and `peak_s`, the moment it hits: start the clip at
// (picture time - peak_s + one frame) so the sound lands on the action.
import { spawnSync } from "node:child_process";
import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const SR = 48000, FFMPEG = process.env.FFMPEG || "ffmpeg";
const [out, ...only] = process.argv.slice(2);
if (!out) { console.error("usage: make-sfx.mjs <out_dir> [name ...]"); process.exit(2); }

const TAU = Math.PI * 2;
const rng = (seed) => () => { seed |= 0; seed = (seed + 0x6d2b79f5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return (((t ^ (t >>> 14)) >>> 0) / 4294967296) * 2 - 1; };
const buf = (s) => new Float64Array(Math.round(s * SR));
const fill = (s, fn) => { const b = buf(s); for (let i = 0; i < b.length; i++) b[i] = fn(i / SR, i); return b; };
const mix = (...xs) => { const b = new Float64Array(Math.max(...xs.map((x) => x.length))); for (const x of xs) for (let i = 0; i < x.length; i++) b[i] += x[i]; return b; };
const at = (x, s) => { const o = Math.round(s * SR), b = new Float64Array(o + x.length); b.set(x, o); return b; };
const gain = (x, g) => x.map((v) => v * g);
// State-variable filter with a cutoff that can move over time: mode "lp" | "bp" | "hp"
const svf = (x, fc, q = 0.8, mode = "bp") => {
  let lo = 0, bd = 0; const b = new Float64Array(x.length);
  for (let i = 0; i < x.length; i++) {
    const g = Math.tan((Math.PI * Math.min(SR * 0.45, typeof fc === "function" ? fc(i / SR) : fc)) / SR), k = 1 / q;
    const hp = (x[i] - (k + g) * bd - lo) / (1 + g * (g + k));
    const bp = g * hp + bd; bd = g * hp + bp; const lp = g * bp + lo; lo = g * bp + lp;
    b[i] = mode === "lp" ? lp : mode === "hp" ? hp : bp;
  }
  return b;
};
const noise = (s, seed) => { const r = rng(seed); return fill(s, r); };
// Sine whose frequency moves; phase is integrated so sweeps stay clean
const sweep = (s, f, env) => { let p = 0; return fill(s, (t) => { p += (TAU * f(t)) / SR; return Math.sin(p) * env(t); }); };
const decay = (d, a = 0.002) => (t) => Math.min(1, t / a) * Math.exp(-t / d);
const env = (x, fn) => x.map((v, i) => v * fn(i / SR));
const bell = (c, w) => (t) => Math.exp(-(((t - c) / w) ** 2));

const whoosh = (len, peak, lo, hi, seed) => { const n = noise(len, seed); const f = (t) => lo + (hi - lo) * Math.exp(-(((t - peak) / (len * 0.28)) ** 2)); return env(mix(gain(svf(n, f, 1.1), 1), gain(svf(n, (t) => f(t) * 0.45, 0.9), 0.6)), (t) => bell(peak, len * (t < peak ? 0.24 : 0.17))(t)); };
const click = (seed, f = 2600) => mix(env(svf(noise(0.05, seed), f, 1.6), decay(0.006, 0.0005)), gain(sweep(0.05, () => 190, decay(0.012, 0.0008)), 0.35));

const PACK = {
  "pe-whoosh": ["card or text flying in, fast camera move", () => whoosh(0.6, 0.3, 350, 3200, 11)],
  "pe-whoosh-soft": ["small text or chip sliding", () => whoosh(0.45, 0.2, 250, 1500, 12)],
  "pe-swipe": ["wipe or swipe transition", () => whoosh(0.32, 0.12, 900, 5200, 13)],
  "pe-pop": ["badge, number, sticker or chip landing", () => mix(sweep(0.16, (t) => 340 + 560 * Math.exp(-t / 0.018), decay(0.032)), gain(env(svf(noise(0.03, 21), 3200, 1.2), decay(0.005)), 0.3))],
  "pe-pop-low": ["bigger card landing", () => sweep(0.24, (t) => 150 + 260 * Math.exp(-t / 0.025), decay(0.06))],
  "pe-click": ["cursor or finger tapping a button (subscribe, like)", () => mix(click(31), gain(at(click(32, 2000), 0.075), 0.55))],
  "pe-bell": ["subscribe bell ringing, notification", () => mix(...[[1318.5, 1, 0.5], [2637, 0.45, 0.3], [3560, 0.22, 0.16], [5274, 0.1, 0.1]].map(([f, g, d]) => gain(mix(sweep(1.3, () => f, decay(d)), gain(at(sweep(1.15, () => f, decay(d)), 0.13), 0.75)), g)))],
  "pe-shutter": ["screenshot, freeze frame, photo reveal", () => mix(env(svf(noise(0.06, 41), 3800, 0.9), decay(0.012, 0.0005)), gain(at(env(svf(noise(0.08, 42), 2400, 0.9), decay(0.02, 0.0005)), 0.09), 0.8))],
  "pe-typing": ["text typed letter by letter (trim to length)", () => { const r = rng(51); const ks = []; let t = 0.01; for (let i = 0; i < 14; i++) { ks.push(at(gain(click(60 + i, 1900 + 700 * r()), 0.6 + 0.3 * Math.abs(r())), t)); t += 0.085 + 0.022 * r(); } return mix(...ks); }],
  "pe-tick": ["countdown tick, list item ticking in", () => env(svf(noise(0.04, 71), 4200, 3), decay(0.006, 0.0004))],
  "pe-riser": ["build-up into a reveal: cut so it ends on the hit", () => { const L = 1.6; return mix(env(svf(noise(L, 81), (t) => 300 + 5200 * (t / L) ** 2, 1.3), (t) => (t / L) ** 2.2 * Math.min(1, (L - t) / 0.03)), gain(sweep(L, (t) => 110 + 420 * (t / L) ** 2, (t) => (t / L) ** 2 * Math.min(1, (L - t) / 0.03)), 0.25)); }],
  "pe-hit": ["hook, rank reveal, big word landing", () => mix(sweep(1.1, (t) => 46 + 120 * Math.exp(-t / 0.045), decay(0.3)), gain(env(svf(noise(0.25, 91), 900, 0.7, "lp"), decay(0.05)), 0.7))],
  "pe-glitch": ["glitch transition or error moment", () => { const r = rng(101); const xs = []; for (let i = 0; i < 9; i++) { const f = 300 + 2200 * Math.abs(r()); xs.push(at(gain(fill(0.028, (t) => Math.sign(Math.sin(TAU * f * t)) * Math.min(1, t / 0.001, (0.028 - t) / 0.001)), 0.5), i * 0.042)); } return mix(...xs.map((x) => svf(x, 5200, 0.7, "lp"))); }],
  "pe-sparkle": ["CTA chip, highlight, win moment", () => mix(...[2093, 2637, 3136, 3951, 4699].map((f, i) => gain(at(sweep(0.7, () => f, decay(0.16)), i * 0.055), 0.5 - i * 0.05)))],
  "pe-ding": ["CTA: one clear bell ding", () => mix(...[[1568, 1, 0.55], [3136, 0.5, 0.34], [4295, 0.24, 0.2], [6272, 0.12, 0.12]].map(([f, g, d]) => gain(sweep(1.5, () => f, decay(d, 0.0012)), g)), gain(env(svf(noise(0.02, 201), 5200, 1), decay(0.003, 0.0004)), 0.25))],
  "pe-impact": ["hook: deep, punchy cinematic impact", () => mix(sweep(1.5, (t) => 38 + 95 * Math.exp(-t / 0.07), decay(0.42)), gain(sweep(0.5, (t) => 92 + 190 * Math.exp(-t / 0.02), decay(0.09)), 0.6), gain(env(svf(noise(0.5, 111), (t) => 5200 * Math.exp(-t / 0.06) + 180, 0.7, "lp"), decay(0.09, 0.0006)), 0.75), gain(env(svf(noise(1.5, 112), 420, 0.6, "lp"), decay(0.5, 0.02)), 0.16))],
  "pe-zoom": ["zoom or push-in: large swish with a low body", () => mix(whoosh(0.75, 0.34, 380, 5200, 121), gain(whoosh(0.75, 0.37, 110, 720, 122), 0.9), gain(at(env(svf(noise(0.22, 123), (t) => 7800 - 22000 * t, 1.4), bell(0.07, 0.045)), 0.28), 0.5))],
  "pe-keys": ["a few key captions: short burst of keyboard typing", () => { const r = rng(131), ks = []; let t = 0.004; for (let i = 0; i < 8; i++) { const f = 1500 + 900 * Math.abs(r()), d = at(gain(mix(env(svf(noise(0.04, 140 + i), f, 1.1), decay(0.007, 0.0004)), gain(sweep(0.05, () => 150 + 40 * r(), decay(0.014, 0.0008)), 0.5)), 0.65 + 0.35 * Math.abs(r())), t); ks.push(d, at(gain(env(svf(noise(0.02, 160 + i), 3600, 1.3), decay(0.004, 0.0004)), 0.28), t + 0.034)); t += 0.072 + 0.018 * r(); } return mix(...ks); }],
  "pe-flash": ["transition: camera flash with shutter and charge tail", () => mix(env(svf(noise(0.05, 171), 4200, 0.8), decay(0.01, 0.0004)), gain(at(env(svf(noise(0.07, 172), 2100, 0.8), decay(0.016, 0.0004)), 0.065), 0.65), gain(env(svf(noise(0.4, 173), (t) => 6500 - 9000 * t, 0.9), decay(0.07, 0.001)), 0.5), gain(at(sweep(0.55, (t) => 3400 + 4200 * t, (t) => Math.min(1, t / 0.05) * Math.exp(-t / 0.16)), 0.06), 0.06))],
  "pe-mouth-pop": ["text card or badge: soft mouth-style pop", () => mix(sweep(0.1, (t) => 420 + 1150 * (1 - Math.exp(-t / 0.016)), (t) => Math.min(1, t / 0.0015) * Math.exp(-t / 0.017)), gain(env(svf(noise(0.025, 181), 1300, 1.6), decay(0.005, 0.0004)), 0.5), gain(sweep(0.07, () => 170, decay(0.014)), 0.3))],
  "pe-metal-riser": ["reveal: metallic riser that ends on the hit", () => { const L = 1.7, E = (t) => (t / L) ** 2.4 * Math.min(1, (L - t) / 0.02); const parts = [1, 1.47, 2.09, 2.76, 3.43, 4.21].map((k, i) => gain(sweep(L, (t) => 210 * k * 2 ** ((t / L) ** 1.6 * 1.6) + 5 * Math.sin(TAU * (5 + i) * t), (t) => E(t) * (0.72 + 0.28 * Math.sin(TAU * (9 + 15 * (t / L)) * t + i))), 0.3 / (1 + i * 0.35))); return mix(...parts, gain(env(svf(noise(L, 191), (t) => 900 + 8200 * (t / L) ** 2, 2.2), E), 0.55)); }],
};

mkdirSync(out, { recursive: true });
const manifest = {};
for (const [name, [use, make]] of Object.entries(PACK)) {
  if (only.length && !only.includes(name)) continue;
  const x = make();
  const fadeN = Math.round(0.008 * SR);
  for (let i = 0; i < fadeN; i++) x[x.length - 1 - i] *= i / fadeN;
  let pk = 0, pkAt = 0;
  for (let i = 0; i < x.length; i++) if (Math.abs(x[i]) > pk) { pk = Math.abs(x[i]); pkAt = i; }
  const pcm = Buffer.alloc(x.length * 2);
  for (let i = 0; i < x.length; i++) pcm.writeInt16LE(Math.round((x[i] / pk) * 0.7 * 32767), i * 2); // -3 dBFS peak
  const file = join(out, `${name}.mp3`);
  const r = spawnSync(FFMPEG, ["-hide_banner", "-loglevel", "error", "-y", "-f", "s16le", "-ar", String(SR), "-ac", "1", "-i", "-", "-c:a", "libmp3lame", "-b:a", "160k", file], { input: pcm });
  if (r.status !== 0) { console.error(`✗ ${name}: ${r.error?.message || r.stderr}`); process.exit(1); }
  manifest[name] = { file: `${name}.mp3`, length_s: +(x.length / SR).toFixed(3), peak_s: +(pkAt / SR).toFixed(3), use };
  console.log(`✓ ${name}  ${manifest[name].length_s}s  peak ${manifest[name].peak_s}s  ${use}`);
}
writeFileSync(join(out, "manifest.json"), JSON.stringify({ license: "MIT (generated by scripts/make-sfx.mjs)", sounds: manifest }, null, 2) + "\n");
