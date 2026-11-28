#!/usr/bin/env node
// Cut helpers for silence, stutter and retake removal.
//
//   node cutlab.mjs pauses <media> [--noise -28] [--min 0.06]
//       Fine pause map: every gap quieter than --noise dB for at least --min s.
//       Cut on these gaps, never on transcript word times (they drift 0.1-0.3 s).
//
//   node cutlab.mjs energy <media> <from> <to> [--step 0.02]
//       RMS level every --step s between two times: find the dip between two words.
//
//   node cutlab.mjs assemble <plan.json> <out.wav>
//       plan.json = [{ "file": "clip2.mp4", "from": 0.34, "to": 1.86 }, ...] in story order.
//       Writes the kept audio back to back with 12 ms fades at every cut (no clicks).
//       Then transcribe out.wav (transcribe.py) to (a) prove a stutter/retake cut
//       reads cleanly and (b) get caption word times already in output time.
//
// Needs ffmpeg on PATH (or FFMPEG=...).
import { spawnSync } from "node:child_process";
import { readFileSync, existsSync } from "node:fs";
import { dirname, resolve } from "node:path";

const FFMPEG = process.env.FFMPEG || "ffmpeg";
const [cmd, ...rest] = process.argv.slice(2);
const opt = (name, d) => { const i = rest.indexOf(`--${name}`); return i >= 0 ? Number(rest[i + 1]) : d; };
const run = (args) => {
  const r = spawnSync(FFMPEG, args, { encoding: "utf8", maxBuffer: 1 << 28 });
  if (r.error) { console.error(`✗ cannot run ffmpeg: ${r.error.message}`); process.exit(1); }
  return r;
};

if (cmd === "pauses") {
  const [file] = rest;
  const noise = opt("noise", -28), min = opt("min", 0.06);
  const log = run(["-hide_banner", "-nostats", "-i", file, "-vn", "-af", `silencedetect=noise=${noise}dB:d=${min}`, "-f", "null", "-"]).stderr;
  const starts = [...log.matchAll(/silence_start:\s*(-?[\d.]+)/g)].map((m) => Math.max(0, +m[1]));
  const ends = [...log.matchAll(/silence_end:\s*([\d.]+)/g)].map((m) => +m[1]);
  const pauses = starts.map((s, i) => ({ start: +s.toFixed(3), end: ends[i] !== undefined ? +ends[i].toFixed(3) : null }));
  for (const p of pauses) console.log(`${p.start.toFixed(2)}-${p.end === null ? "end" : p.end.toFixed(2)}  (${p.end === null ? "tail" : (p.end - p.start).toFixed(2) + " s"})`);
  console.error(`${pauses.length} pauses at ${noise} dB / ${min} s`);
} else if (cmd === "energy") {
  const [file, from, to] = rest;
  const step = opt("step", 0.02);
  const sr = 48000, n = Math.round(sr * step);
  const log = run(["-hide_banner", "-nostats", "-ss", from, "-to", to, "-i", file, "-vn", "-af",
    `aresample=${sr},asetnsamples=${n},astats=metadata=1:reset=1,ametadata=print:key=lavfi.astats.Overall.RMS_level`, "-f", "null", "-"]).stderr;
  const lv = [...log.matchAll(/RMS_level=(-?[\d.]+|-inf)/g)].map((m) => (m[1] === "-inf" ? -120 : Math.round(+m[1])));
  console.log(lv.map((v, i) => `${(+from + i * step).toFixed(2)}:${v}`).join(" "));
} else if (cmd === "assemble") {
  const [planFile, out] = rest;
  if (!planFile || !out || !existsSync(planFile)) { console.error("usage: cutlab.mjs assemble <plan.json> <out.wav>"); process.exit(2); }
  const plan = JSON.parse(readFileSync(planFile, "utf8"));
  const base = dirname(resolve(planFile));
  const files = [...new Set(plan.map((s) => s.file))];
  const f = 0.012;
  const chains = plan.map((s, i) => `[${files.indexOf(s.file)}:a]atrim=${s.from}:${s.to},asetpts=PTS-STARTPTS,aresample=48000,afade=t=in:d=${f},afade=t=out:st=${(s.to - s.from - f).toFixed(3)}:d=${f}[a${i}]`);
  const graph = `${chains.join(";")};${plan.map((_, i) => `[a${i}]`).join("")}concat=n=${plan.length}:v=0:a=1[o]`;
  const r = run(["-hide_banner", "-loglevel", "error", "-y", ...files.flatMap((x) => ["-i", resolve(base, x)]), "-filter_complex", graph, "-map", "[o]", out]);
  if (r.status !== 0) { console.error(r.stderr); process.exit(1); }
  const total = plan.reduce((t, s) => t + (s.to - s.from), 0);
  console.log(`✓ ${out}: ${plan.length} segments, ${total.toFixed(2)} s`);
} else {
  console.error("usage: cutlab.mjs pauses <media> | energy <media> <from> <to> | assemble <plan.json> <out.wav>");
  process.exit(2);
}
