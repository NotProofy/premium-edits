#!/usr/bin/env node
// Background music: find the best start, duck under the voice, fade, and report the beats.
//
//   node music.mjs info <track>
//       Length, loudness, tempo estimate and the strongest place to start.
//   node music.mjs bed <track> <voice.wav> <out.wav> --total <s>
//       [--start auto|<s>] [--under 18] [--lift 8] [--fade-in 0.15] [--fade-out 1.2] [--voice-at 0]
//       A finished music bed of exactly --total seconds. While someone speaks it sits --under LU
//       below the voice; in pauses of 0.35 s or more it rises by --lift dB. Beats are printed in
//       output time so cuts and hits can land on them.
//   node music.mjs credit <credits.txt> --title T --artist A --source S --license L [--text "attribution"]
//       Logs where a track came from, with the credit line to paste when the license asks for one.
//
// Put the bed in the composition as one <audio> with data-volume="1": ducking and fades are baked in.
import { spawnSync } from "node:child_process";
import { existsSync, appendFileSync } from "node:fs";

const FFMPEG = process.env.FFMPEG || "ffmpeg", SR = 48000;
const [cmd, ...rest] = process.argv.slice(2);
const pos = [], opts = {};
for (let i = 0; i < rest.length; i++) rest[i].startsWith("--") ? (opts[rest[i].slice(2)] = rest[++i]) : pos.push(rest[i]);
const num = (k, d) => (opts[k] === undefined ? d : Number(opts[k]));
const die = (m) => { console.error("✗ " + m); process.exit(1); };
const ff = (args, input) => { const r = spawnSync(FFMPEG, ["-hide_banner", "-nostats", ...args], { input, maxBuffer: 1 << 30 }); if (r.error) die(`cannot run ffmpeg: ${r.error.message}`); return r; };
const load = (f, ch) => { if (!f || !existsSync(f)) die(`no such file: ${f}`); const r = ff(["-loglevel", "error", "-i", f, "-vn", "-f", "f32le", "-ac", String(ch), "-ar", String(SR), "-"]); if (r.status !== 0) die(String(r.stderr)); const b = r.stdout; return new Float32Array(b.buffer.slice(b.byteOffset, b.byteOffset + (b.length & ~3))); };
const lufs = (f) => { const m = String(ff(["-i", f, "-vn", "-af", "ebur128=peak=true", "-f", "null", "-"]).stderr).split("Summary:").pop(); return { i: Number(/I:\s*(-?[\d.]+|-inf) LUFS/.exec(m)?.[1]), peak: Number(/Peak:\s*(-?[\d.]+|-inf) dBFS/.exec(m)?.[1]) }; };
const HOP = 480; // 10 ms
const rms = (x, ch = 1) => { const n = Math.floor(x.length / ch / HOP), o = new Float32Array(n); for (let k = 0; k < n; k++) { let s = 0; for (let i = k * HOP * ch; i < (k + 1) * HOP * ch; i++) s += x[i] * x[i]; o[k] = Math.sqrt(s / (HOP * ch)); } return o; };
const db = (v) => 20 * Math.log10(Math.max(v, 1e-7));

function analyse(mono) {
  const e = rms(mono), n = e.length, on = new Float32Array(n);
  for (let k = 1; k < n; k++) on[k] = Math.max(0, Math.log(e[k] + 1e-4) - Math.log(e[k - 1] + 1e-4));
  // tempo: autocorrelation of onsets, 70-180 bpm, mild preference for 110
  let best = { bpm: null, s: 0 }, zero = 0; for (let k = 0; k < n; k++) zero += on[k] * on[k];
  const acf = (lag) => { const a = Math.floor(lag), w = lag - a; let s = 0; for (let k = 0; k + a + 1 < n; k++) s += on[k] * (on[k + a] * (1 - w) + on[k + a + 1] * w); return s; };
  for (let bpm = 70; bpm <= 180; bpm += 0.5) { const s = acf(6000 / bpm) * Math.exp(-0.5 * (Math.log2(bpm / 110) / 0.9) ** 2); if (s > best.s) best = { bpm, s }; }
  const conf = zero ? best.s / zero : 0;
  // refine tempo and phase together over the whole track, so the beat grid does not drift
  let per = best.bpm ? 6000 / best.bpm : 0, phase = 0, ps = -1;
  const comb = (q, ph) => { let s = 0, c = 0; for (let t = ph; t < n; t += q) { const j = Math.round(t); s += (on[j] || 0) + 0.5 * ((on[j - 1] || 0) + (on[j + 1] || 0)); c++; } return s / Math.max(1, c); };
  if (best.bpm) { const p0 = per; for (let q = p0 * 0.97; q <= p0 * 1.03; q += p0 * 0.0004) for (let ph = 0; ph < q; ph += 1) { const s = comb(q, ph); if (s > ps) { ps = s; per = q; phase = ph; } } best.bpm = +(6000 / per).toFixed(1); }
  // strongest start: first point already playing at full strength whose next 8 s is near the loudest 8 s, snapped to a beat
  const W = Math.min(800, Math.floor(n / 2)), pre = new Float64Array(n + 1); for (let k = 0; k < n; k++) pre[k + 1] = pre[k] + e[k] * e[k];
  let mx = 0; for (let k = 0; k + W <= n; k++) mx = Math.max(mx, pre[k + W] - pre[k]);
  let st = 0; for (let k = 0; k + W <= n; k++) { const w = pre[k + W] - pre[k], h = Math.min(100, W); if (w >= mx * 0.708 && (pre[k + h] - pre[k]) / h >= (w / W) * 0.6) { st = k; break; } }
  const beats = []; if (conf > 0.12) for (let t = phase; t < n; t += per) beats.push(t / 100);
  let start = st / 100; if (beats.length) start = beats.reduce((a, b) => (Math.abs(b - start) < Math.abs(a - start) ? b : a));
  return { bpm: conf > 0.12 ? best.bpm : null, conf, beats, start: Math.max(0, start - 0.01), length: n / 100 };
}

if (cmd === "info") {
  const a = analyse(load(pos[0], 1)), l = lufs(pos[0]);
  console.log(JSON.stringify({ length_s: +a.length.toFixed(2), lufs: l.i, peak_dbfs: l.peak, bpm: a.bpm, beat_confidence: +a.conf.toFixed(2), suggested_start_s: +a.start.toFixed(2) }, null, 2));
} else if (cmd === "bed") {
  const [track, voice, out] = pos, total = num("total", NaN);
  if (!out || !(total > 0)) die("usage: music.mjs bed <track> <voice.wav> <out.wav> --total <seconds>");
  const under = num("under", 18), lift = num("lift", 8), fi = num("fade-in", 0.15), fo = num("fade-out", 1.2), va = num("voice-at", 0);
  const a = analyse(load(track, 1)), x = load(track, 2), v = load(voice, 1), vl = lufs(voice), ml = lufs(track);
  if (!isFinite(vl.i) || !isFinite(ml.i)) die("the voice or the track is silent");
  let start = opts.start === undefined || opts.start === "auto" ? a.start : Number(opts.start);
  if (a.length - start < total && a.length >= total) start = Math.max(0, a.length - total); // enough track if we start earlier
  const N = Math.round(total * SR), s0 = Math.round(start * SR), avail = x.length / 2 - s0, looped = avail < N;
  if (avail < SR * 2) die("less than 2 s of music after the start point: use an earlier --start");
  const bed = new Float32Array(N * 2), X = Math.round(SR * 0.6), step = avail - X;
  for (let i = 0; i < N; i++) {
    if (!looped) { bed[2 * i] = x[2 * (s0 + i)]; bed[2 * i + 1] = x[2 * (s0 + i) + 1]; continue; }
    const r = Math.floor(i / step), o = i - r * step; // loop with a 0.6 s crossfade
    for (let c = 0; c < 2; c++) { let y = x[2 * (s0 + o) + c]; if (r > 0 && o < X) { const w = o / X; y = y * Math.sqrt(w) + x[2 * (s0 + step + o) + c] * Math.sqrt(1 - w); } bed[2 * i + c] = y; }
  }
  // speech map: 10 ms voice level, threshold 16 dB under the loud speech, bridged over short gaps
  const ve = rms(v), sorted = [...ve].sort((p, q) => p - q), thr = db(sorted[Math.floor(sorted.length * 0.9)]) - 16, K = Math.ceil(N / HOP) + 1, talk = new Uint8Array(K), off = Math.round(va * 100);
  for (let k = 0; k < ve.length; k++) if (k + off < K && k + off >= 0 && db(ve[k]) > thr) talk[k + off] = 1;
  for (let k = 0, last = -999; k < K; k++) if (talk[k]) { if (k - last > 1 && k - last <= 35) talk.fill(1, last, k); last = k; }
  const base = vl.i - under - ml.i, tgt = (k) => { for (let j = k; j < Math.min(K, k + 12); j++) if (talk[j]) return base; return base + lift; }; // 120 ms look-ahead
  const g = new Float32Array(K); let cur = tgt(0);
  for (let k = 0; k < K; k++) { const t = tgt(k); cur += (t - cur) * (t < cur ? 0.18 : 0.035); g[k] = cur; }
  for (let i = 0; i < N; i++) {
    const p = i / HOP, k = Math.floor(p), w = p - k, d = g[k] * (1 - w) + (g[k + 1] ?? g[k]) * w, t = i / SR;
    const f = Math.min(1, fi ? t / fi : 1, fo ? Math.max(0, total - t) / fo : 1), m = 10 ** (d / 20) * Math.sin((f * Math.PI) / 2);
    bed[2 * i] *= m; bed[2 * i + 1] *= m;
  }
  let pk = 0; for (const s of bed) pk = Math.max(pk, Math.abs(s)); if (pk > 0.7) for (let i = 0; i < bed.length; i++) bed[i] *= 0.7 / pk;
  const r = ff(["-loglevel", "error", "-y", "-f", "f32le", "-ac", "2", "-ar", String(SR), "-i", "-", "-c:a", "pcm_s16le", out], Buffer.from(bed.buffer)); if (r.status !== 0) die(String(r.stderr));
  const beats = a.beats.map((b) => b - start).filter((b) => b >= 0 && b <= Math.min(total, avail / SR)).map((b) => +b.toFixed(2));
  console.log(JSON.stringify({ out, total_s: total, track_start_s: +start.toFixed(2), looped, bpm: a.bpm, voice_lufs: vl.i, speech_share: +(talk.reduce((p, q) => p + q, 0) / K).toFixed(2), peak_limited: pk > 0.7, beats_s: beats }));
} else if (cmd === "credit") {
  if (!pos[0] || !opts.title || !opts.source || !opts.license) die('usage: music.mjs credit <credits.txt> --title T --artist A --source S --license L [--text "attribution"]');
  appendFileSync(pos[0], `${opts.title}${opts.artist ? " - " + opts.artist : ""}\n  Source: ${opts.source}\n  License: ${opts.license}\n  Logged: ${new Date().toISOString().slice(0, 10)}\n  Credit to paste in the description: ${opts.text || "none required by this license"}\n\n`);
  console.log(`✓ ${pos[0]}`);
} else die("usage: music.mjs info | bed | credit");
