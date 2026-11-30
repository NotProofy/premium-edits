// Sound roles: which sound does which job, so every video sounds consistent.
// Default = this skill's original sounds. A file the person supplies (and is licensed to use) wins:
// put it in raw/sfx/ named after the role, for example raw/sfx/hook.mp3 or raw/sfx/zoom.wav.
import { spawnSync } from "node:child_process";
import { existsSync, readdirSync, copyFileSync, mkdirSync, writeFileSync } from "node:fs";
import { join, parse } from "node:path";

export const ROLES = {
  hook:       { sound: "pe-impact",     vol: 0.6,  align: "peak",  job: "the hook landing on frame 0" },
  zoom:       { sound: "pe-zoom",       vol: 0.42, align: "peak",  job: "a zoom or push-in" },
  caption:    { sound: "pe-keys",       vol: 0.26, align: "start", job: "a FEW key captions only (2-3 per short), as they appear" },
  transition: { sound: "pe-flash",      vol: 0.42, align: "peak",  job: "a transition or art moment" },
  text:       { sound: "pe-mouth-pop",  vol: 0.5,  align: "peak",  job: "a text card, step card or badge landing" },
  cta:        { sound: "pe-ding",       vol: 0.36, align: "peak",  job: "the call to action: subscribe tapped, follow chip landing" },
  reveal:     { sound: "pe-metal-riser", vol: 0.34, align: "end",  job: "the build-up that ends exactly on a reveal" },
};

/** Measure a supplied file: length and the moment of its loudest sample. */
function measure(file) {
  const r = spawnSync(process.env.FFMPEG || "ffmpeg", ["-loglevel", "error", "-i", file, "-f", "s16le", "-ac", "1", "-ar", "48000", "-"], { maxBuffer: 1 << 28 });
  if (r.error || r.status !== 0) throw new Error(`cannot read ${file}: ${r.error?.message || r.stderr}`);
  let pk = 0, at = 0; const n = Math.floor(r.stdout.length / 2);
  for (let i = 0; i < n; i++) { const v = Math.abs(r.stdout.readInt16LE(i * 2)); if (v > pk) { pk = v; at = i; } }
  return { length_s: n / 48000, peak_s: at / 48000, gain: Math.min(4, 0.7 / Math.max(pk / 32767, 0.05)) };
}

/** Merge the skill's manifest with the person's files. Copies those files into `dest`. */
export function resolveRoles(manifest, { own, dest }) {
  const sounds = { ...manifest.sounds }, roles = {}, used = {};
  const files = own && existsSync(own) ? readdirSync(own) : [];
  for (const [role, r] of Object.entries(ROLES)) {
    const f = files.find((x) => parse(x).name.toLowerCase() === role && /\.(mp3|wav|m4a|ogg)$/i.test(x));
    if (f) {
      mkdirSync(dest, { recursive: true }); copyFileSync(join(own, f), join(dest, `own-${f}`));
      const m = measure(join(own, f));
      sounds[`own-${role}`] = { file: `own-${f}`, length_s: +m.length_s.toFixed(3), peak_s: +m.peak_s.toFixed(3) };
      roles[role] = { ...r, sound: `own-${role}`, vol: +Math.min(3, r.vol * m.gain).toFixed(3) }; used[role] = f;
    } else roles[role] = r;
    const s = sounds[roles[role].sound]; if (!s) throw new Error(`role ${role}: no sound ${roles[role].sound}`);
    const align = roles[role].align;
    sounds[`role-${role}`] = { ...s, peak_s: align === "start" ? 1 / 30 : align === "end" ? s.length_s + 1 / 30 : s.peak_s };
  }
  return { manifest: { sounds }, roles, used };
}

/** cues = [[role, time, note, volume?], ...] -> entries for sfxAudio(). */
export const roleSfx = (cues, roles) => cues.map(([role, t, , vol]) => [`role-${role}`, t, vol ?? roles[role].vol]);

/** Cue sheet for someone finishing in CapCut (or any editor). names = the sound they want per role. */
export function cueSheet(file, cues, names = {}, fps = 30) {
  const tc = (t) => `${Math.floor(t / 60)}:${String(Math.floor(t % 60)).padStart(2, "0")}.${String(Math.round((t % 1) * fps) % fps).padStart(2, "0")}`;
  const rows = [...cues].sort((a, b) => a[1] - b[1]).map(([role, t, note]) => `| ${t.toFixed(2)} s | ${tc(t)} | ${role} | ${names[role] || ROLES[role].sound} | ${ROLES[role].align === "end" ? "must END here" : ROLES[role].align === "start" ? "starts here" : "loudest point here"} | ${note} |`);
  writeFileSync(file, `# Sound cue sheet\n\nTime code is min:sec.frame at ${fps} fps. Use the no-SFX video so sounds do not double.\n\n| Time | Code | Role | Sound | Place it so | On screen |\n| --- | --- | --- | --- | --- | --- |\n${rows.join("\n")}\n`);
}
