#!/usr/bin/env node
// Analyse a video before editing: probe, loudness, silences, scene cuts, contact frames + sheet.
// Usage: node analyze.mjs <video> [--out <dir>] [--every <sec>] [--noise -35] [--min-silence 0.3]
//                                 [--scene 0.3] [--cols 6] [--no-frames]
// Needs ffmpeg and ffprobe on PATH (or FFMPEG / FFPROBE env vars pointing at them).
import { spawnSync } from "node:child_process";
import { existsSync, mkdirSync, readdirSync, rmSync, writeFileSync } from "node:fs";
import { basename, join, resolve } from "node:path";

const args = process.argv.slice(2);
const input = args.find((a, i) => !a.startsWith("--") && !(i > 0 && args[i - 1].startsWith("--") && !["--no-frames"].includes(args[i - 1])));
const opt = (name, dflt) => {
  const i = args.indexOf(`--${name}`);
  return i >= 0 && args[i + 1] !== undefined ? args[i + 1] : dflt;
};
if (!input || !existsSync(input)) {
  console.error("Usage: node analyze.mjs <video> [--out dir] [--every sec] [--noise -35] [--min-silence 0.3] [--scene 0.3] [--cols 6] [--no-frames]");
  process.exit(2);
}

const FFMPEG = process.env.FFMPEG || "ffmpeg";
const FFPROBE = process.env.FFPROBE || "ffprobe";
const out = resolve(opt("out", join(process.cwd(), ".analysis", basename(input).replace(/\.[^.]+$/, ""))));
const noise = Number(opt("noise", -35));
const minSilence = Number(opt("min-silence", 0.3));
const sceneThr = Number(opt("scene", 0.3));
const cols = Number(opt("cols", 6));
const noFrames = args.includes("--no-frames");
mkdirSync(out, { recursive: true });

function run(cmd, argv) {
  const r = spawnSync(cmd, argv, { encoding: "utf8", maxBuffer: 1024 * 1024 * 512 });
  if (r.error) {
    console.error(`✗ cannot run ${cmd}: ${r.error.message}\nFix: install FFmpeg (winget install --id Gyan.FFmpeg -e) and reopen the terminal, or set FFMPEG/FFPROBE.`);
    process.exit(1);
  }
  return r;
}
const round = (n, d = 3) => Math.round(n * 10 ** d) / 10 ** d;

// 1. Probe
const probe = JSON.parse(run(FFPROBE, ["-v", "error", "-print_format", "json", "-show_format", "-show_streams", input]).stdout);
const v = probe.streams.find((s) => s.codec_type === "video");
const a = probe.streams.find((s) => s.codec_type === "audio");
const duration = Number(probe.format.duration);
const [fn, fd] = (v?.avg_frame_rate || "0/1").split("/").map(Number);
const fps = fd ? round(fn / fd, 3) : null;
const rotation = Number(v?.side_data_list?.find((d) => d.rotation !== undefined)?.rotation ?? v?.tags?.rotate ?? 0);
let width = v?.width, height = v?.height;
if (Math.abs(rotation) === 90) [width, height] = [height, width];

// 2. Audio: loudness + silences (one pass)
let loudness = null, silences = [];
if (a) {
  const r = run(FFMPEG, ["-hide_banner", "-nostats", "-i", input, "-vn",
    "-af", `silencedetect=noise=${noise}dB:d=${minSilence},ebur128=peak=true`, "-f", "null", "-"]);
  const log = r.stderr;
  let start = null;
  for (const line of log.split(/\r?\n/)) {
    const s = line.match(/silence_start:\s*(-?[\d.]+)/);
    const e = line.match(/silence_end:\s*([\d.]+)\s*\|\s*silence_duration:\s*([\d.]+)/);
    if (s) start = Math.max(0, Number(s[1]));
    if (e) { silences.push({ start: round(start ?? Number(e[1]) - Number(e[2])), end: round(Number(e[1])), duration: round(Number(e[2])) }); start = null; }
  }
  if (start !== null) silences.push({ start: round(start), end: round(duration), duration: round(duration - start), tail: true });
  const summary = log.slice(log.lastIndexOf("Summary:"));
  const num = (re) => { const m = summary.match(re); return m ? Number(m[1]) : null; };
  loudness = { integrated_lufs: num(/I:\s*(-?[\d.]+) LUFS/), range_lu: num(/LRA:\s*(-?[\d.]+) LU/), true_peak_dbfs: num(/Peak:\s*(-?[\d.]+) dBFS/) };
}
const silentTotal = round(silences.reduce((t, s) => t + s.duration, 0), 2);

// 3. Scene cuts
let scenes = [];
if (v) {
  const r = run(FFMPEG, ["-hide_banner", "-nostats", "-i", input, "-an", "-vf", `select='gt(scene,${sceneThr})',showinfo`, "-f", "null", "-"]);
  for (const m of r.stderr.matchAll(/pts_time:([\d.]+)/g)) scenes.push(round(Number(m[1])));
}

// 4. Contact frames + sheet
let frames = [], sheet = null, every = null;
if (v && !noFrames) {
  every = Number(opt("every", 0)) || Math.min(30, Math.max(1, Math.round(duration / 36)));
  const dir = join(out, "contact");
  if (existsSync(dir)) rmSync(dir, { recursive: true });
  mkdirSync(dir, { recursive: true });
  const tw = width >= height ? 480 : 270;
  run(FFMPEG, ["-hide_banner", "-loglevel", "error", "-i", input, "-vf", `fps=1/${every},scale=${tw}:-2`, "-q:v", "4", join(dir, "f_%04d.jpg")]);
  frames = readdirSync(dir).filter((f) => f.startsWith("f_")).sort().map((f, i) => ({ file: `contact/${f}`, t: round(i * every, 2) }));
  // Sheet with timestamps burned in, from the same sampling
  const rows = Math.ceil(frames.length / cols) || 1;
  sheet = "contact/sheet.jpg";
  const fontCandidates = process.platform === "win32"
    ? ["C:/Windows/Fonts/arial.ttf", "C:/Windows/Fonts/segoeui.ttf"]
    : ["/System/Library/Fonts/Supplemental/Arial.ttf", "/System/Library/Fonts/Helvetica.ttc", "/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf"];
  const font = fontCandidates.find((f) => existsSync(f));
  const fontArg = font ? `fontfile='${font.replace(/:/g, "\\:")}':` : "";
  // burned-in timestamp = the sampled frame's real time (frame i is at i*every s)
  const draw = `drawtext=${fontArg}text='%{pts\\:hms}':x=8:y=8:fontsize=22:fontcolor=white:box=1:boxcolor=black@0.6`;
  const r = run(FFMPEG, ["-hide_banner", "-loglevel", "error", "-i", input, "-vf",
    `fps=1/${every},scale=${tw}:-2,${draw},tile=${cols}x${rows}:padding=4:color=black`, "-frames:v", "1", "-q:v", "3", join(out, sheet)]);
  if (r.status !== 0) {
    // drawtext needs a font; retry without timestamps
    run(FFMPEG, ["-hide_banner", "-loglevel", "error", "-i", input, "-vf", `fps=1/${every},scale=${tw}:-2,tile=${cols}x${rows}:padding=4:color=black`, "-frames:v", "1", "-q:v", "3", join(out, sheet)]);
  }
}

// 5. Report
const speech = round(duration - silentTotal, 2);
const report = {
  file: resolve(input),
  duration_s: round(duration, 3),
  video: v ? { width, height, fps, codec: v.codec_name, rotation, aspect: width && height ? round(width / height, 3) : null, orientation: width >= height ? "landscape" : "portrait" } : null,
  audio: a ? { codec: a.codec_name, channels: a.channels, sample_rate: Number(a.sample_rate), ...loudness } : null,
  silence_settings: { noise_db: noise, min_silence_s: minSilence },
  silences,
  silence_total_s: silentTotal,
  speech_estimate_s: speech,
  scene_threshold: sceneThr,
  scene_cuts_s: scenes,
  contact: { every_s: every, frames, sheet },
  hints: [
    loudness?.integrated_lufs != null && loudness.integrated_lufs < -24 ? "Audio is quiet: normalise before mixing." : null,
    loudness?.true_peak_dbfs != null && loudness.true_peak_dbfs > -1 ? "Audio peaks above -1 dBFS: may be clipping." : null,
    silentTotal > duration * 0.15 ? `About ${Math.round((silentTotal / duration) * 100)}% is silence: a silence cut will tighten it a lot.` : null,
    scenes.length === 0 ? "No scene cuts: single continuous shot (typical talking head)." : null,
  ].filter(Boolean),
};
writeFileSync(join(out, "report.json"), JSON.stringify(report, null, 2));
console.log(`✓ ${basename(input)}: ${round(duration, 1)} s, ${width}×${height} @ ${fps} fps`);
if (loudness) console.log(`  audio ${loudness.integrated_lufs} LUFS, peak ${loudness.true_peak_dbfs} dBFS`);
console.log(`  ${silences.length} silences (${silentTotal} s), ${scenes.length} scene cuts`);
if (sheet) console.log(`  contact sheet: ${join(out, sheet)} (${frames.length} frames, every ${every} s)`);
for (const h of report.hints) console.log(`  • ${h}`);
console.log(`  report: ${join(out, "report.json")}`);
