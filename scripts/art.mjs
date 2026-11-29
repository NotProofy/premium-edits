#!/usr/bin/env node
// Art looks for footage, and an original texture pack. FFmpeg and maths only, all on this computer.
//
//   node art.mjs clip <style> <video> <from> <to> <out.mp4>
//       style: pencil | color-pencil | neon | comic | halftone | vhs | chalk
//       Renders that stretch of the video in the style: no audio, same size, same frame timing.
//       Lay it over the original at the same time for a 0.3-1.2 s art moment.
//   node art.mjs textures <out_dir>
//       Writes paper, grain, pencil, chalkboard, brush, halftone, grid and scratches as PNGs (MIT, generated).
import { spawnSync } from "node:child_process";
import { mkdirSync, existsSync } from "node:fs";
import { join } from "node:path";

const FFMPEG = process.env.FFMPEG || "ffmpeg";
const run = (args, input) => { const r = spawnSync(FFMPEG, ["-hide_banner", "-loglevel", "error", "-y", ...args], { input, maxBuffer: 1 << 28 }); if (r.error || r.status !== 0) { console.error("✗", r.error?.message || String(r.stderr)); process.exit(1); } };

const STYLES = {
  // colour dodge of the picture with its own blurred negative = graphite drawing
  pencil: "format=gray,hqdn3d=3,split=3[t][a][b];[b]negate,gblur=sigma=7[c];[a][c]blend=all_mode=dodge,lut=y='255*pow(val/255,9)'[l];[t]gblur=sigma=1.2,lut=y='120+135*pow(val/255,0.55)',noise=alls=26:allf=t[s];[l][s]blend=all_mode=multiply,format=gray,format=yuv420p",
  "color-pencil": "format=gbrp,hqdn3d=3,split[o][g];[g]format=gray,split[a][b];[b]negate,gblur=sigma=6[c];[a][c]blend=all_mode=dodge,lut=y='255*pow(val/255,8)',noise=alls=30:allf=t,format=gbrp[p];[o]gblur=sigma=1.6,eq=saturation=1.15,lutrgb=r='95+160*pow(val/255,0.7)':g='95+160*pow(val/255,0.7)':b='95+160*pow(val/255,0.7)',format=gbrp[q];[q][p]blend=all_mode=multiply,format=yuv420p",
  neon: "format=gbrp,hqdn3d=4,split[o][e];[o]eq=brightness=-0.16:contrast=0.85:saturation=0.9,colorchannelmixer=rr=0.35:gg=0.4:bb=0.9:br=0.35,format=gbrp[d];[e]format=gray,eq=contrast=1.3,gblur=sigma=1.4,edgedetect=low=0.03:high=0.09,dilation,format=gbrp,geq=r='g(X,Y)*(0.15+0.85*Y/H)':g='g(X,Y)*(0.95-0.75*Y/H)':b='g(X,Y)',split=3[l][g][k];[g]gblur=sigma=5,lutrgb=r='clip(val*2.2,0,255)':g='clip(val*2.2,0,255)':b='clip(val*2.2,0,255)'[g1];[k]gblur=sigma=16,lutrgb=r='clip(val*3,0,255)':g='clip(val*3,0,255)':b='clip(val*3,0,255)'[g2];[d][g2]blend=all_mode=screen[s0];[s0][g1]blend=all_mode=screen[s];[s][l]blend=all_mode=screen,format=yuv420p",
  comic: "format=gbrp,split[o][e];[o]gblur=sigma=1.4,eq=saturation=1.7:contrast=1.2,lutrgb=r='trunc(val/42)*42+16':g='trunc(val/42)*42+16':b='trunc(val/42)*42+16',format=gbrp[c];[e]format=gray,gblur=sigma=1.4,edgedetect=low=0.07:high=0.18,negate,format=gbrp[l];[c][l]blend=all_mode=multiply,format=yuv420p",
  halftone: "format=gray,eq=contrast=1.35,geq=lum='if(gt(lum(X,Y)+70*(sin((X+Y)*0.38)*sin((X-Y)*0.38)),128),245,20)',format=yuv420p",
  vhs: "eq=saturation=1.35:contrast=1.08,rgbashift=rh=5:bh=-5,noise=alls=16:allf=t,geq=lum='lum(X,Y)*(0.9+0.1*mod(Y,3)/2)':cb='cb(X,Y)':cr='cr(X,Y)',format=yuv420p",
  chalk: "format=gray,hqdn3d=4,eq=contrast=1.3,gblur=sigma=1.3,edgedetect=low=0.03:high=0.09,dilation,gblur=sigma=0.8,noise=alls=34:allf=t,lut=y='clip(val*1.15,0,255)',format=gbrp,lutrgb=r='34+val*0.82':g='58+val*0.74':b='50+val*0.76',format=yuv420p",
};

const [cmd, ...a] = process.argv.slice(2);
if (cmd === "clip") {
  const [style, src, from, to, out] = a;
  if (!STYLES[style] || !src || !existsSync(src) || !out) { console.error(`usage: art.mjs clip <${Object.keys(STYLES).join("|")}> <video> <from> <to> <out.mp4>`); process.exit(2); }
  run(["-ss", from, "-to", to, "-i", src, "-filter_complex", `[0:v]${STYLES[style]}[v]`, "-map", "[v]", "-an", "-c:v", "libx264", "-crf", "15", "-preset", "slow", "-g", "12", "-movflags", "+faststart", out]);
  console.log(`✓ ${out}  ${style} ${from}-${to}s`);
} else if (cmd === "textures") {
  const dir = a[0]; if (!dir) { console.error("usage: art.mjs textures <out_dir>"); process.exit(2); }
  mkdirSync(dir, { recursive: true });
  const N = 540;
  const rng = (s) => () => { s |= 0; s = (s + 0x6d2b79f5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  // tiling value noise
  const field = (seed, cx, cy = cx) => { const r = rng(seed), g = Array.from({ length: cx * cy }, r); const S = (t) => t * t * (3 - 2 * t); return (x, y) => { const u = (x / N) * cx, v = (y / N) * cy, i = Math.floor(u), j = Math.floor(v), fu = S(u - i), fv = S(v - j), p = (m, n) => g[(((n % cy) + cy) % cy) * cx + (((m % cx) + cx) % cx)]; return (p(i, j) * (1 - fu) + p(i + 1, j) * fu) * (1 - fv) + (p(i, j + 1) * (1 - fu) + p(i + 1, j + 1) * fu) * fv; }; };
  const make = (name, fn) => { const b = Buffer.alloc(N * N * 4); for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { const [r, g, bl, al] = fn(x, y), o = (y * N + x) * 4; b[o] = r; b[o + 1] = g; b[o + 2] = bl; b[o + 3] = al ?? 255; } run(["-f", "rawvideo", "-pix_fmt", "rgba", "-s", `${N}x${N}`, "-i", "-", "-frames:v", "1", "-update", "1", join(dir, `${name}.png`)], b); console.log(`✓ ${name}.png`); };
  const c = (v) => Math.max(0, Math.min(255, Math.round(v)));
  const f1 = field(1, 9), f2 = field(2, 45), f3 = field(3, 270), fl = field(4, 7, 180), fv = field(5, 180, 5), fb = field(6, 4, 135), fm = field(7, 6);
  let R = rng(8); make("paper", (x, y) => { const v = 232 + 12 * (f1(x, y) - 0.5) + 14 * (f2(x, y) - 0.5) + 20 * (f3(x, y) - 0.5) + 6 * (R() - 0.5); return [c(v + 5), c(v), c(v - 9)]; });
  R = rng(9); make("grain", () => { const v = R(); return [v > 0.5 ? 255 : 0, v > 0.5 ? 255 : 0, v > 0.5 ? 255 : 0, c(Math.abs(v - 0.5) * 70)]; });
  make("pencil", (x, y) => { const s = Math.sin(((x + y) / N) * Math.PI * 2 * 60 + 5 * f1(x, y)), k = 0.5 + 0.5 * s; return [38, 38, 44, c(150 * Math.pow(k, 3) * (0.35 + 0.65 * f3(x, y)) * (0.5 + 0.8 * fm(x, y)))]; });
  R = rng(10); make("chalkboard", (x, y) => { const v = 30 * (f1(x, y) - 0.5) + 22 * (fl(x, y) - 0.5) + 10 * (R() - 0.5); return [c(34 + v), c(58 + v), c(50 + v)]; });
  make("brush", (x, y) => { const v = fb(x, y) * 0.75 + f3(x, y) * 0.25; return [255, 255, 255, c(255 * Math.max(0, Math.min(1, (v - 0.36) * 3)))]; });
  make("halftone", (x, y) => { const p = 18, dx = ((x % p) - p / 2), dy = ((y % p) - p / 2), d = Math.hypot(dx, dy); return [0, 0, 0, c(210 * Math.max(0, Math.min(1, 5.2 - d)))]; });
  make("grid", (x, y) => { const on = x % 54 < 2 || y % 54 < 2; return [255, 255, 255, on ? 60 : 0]; });
  make("scratches", (x, y) => { const v = fv(x, y); return [255, 255, 255, c(220 * Math.max(0, (v - 0.86) * 7) * (0.4 + 0.6 * f2(x, y)))]; });
} else { console.error("usage: art.mjs clip ... | textures <out_dir>"); process.exit(2); }
