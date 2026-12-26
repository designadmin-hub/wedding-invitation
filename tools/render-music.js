/* "Oonjal": an original wedding tune in raga Mohanam (S R G P D) for two nadaswarams, veena, flute,
   thavil, hand cymbals and tanpura. This file is the score and the instruments; the page does not load it.
   Record it again with: node tools/render-music.js   (writes assets/music/oonjal.mp3, needs Windows for the MP3 encoder) */
"use strict";
const fs = require("fs"), os = require("os"), path = require("path"), { spawnSync } = require("child_process");
const SR = 44100, E = 0.285, CYCLE = E * 16, SA = 293.66, LEAD_IN = 0.15;      // E = one eighth; a cycle is 8 beats of Adi tala
const TAU = Math.PI * 2, WAVE = Float64Array.from({ length: 65536 }, (_, i) => Math.sin((i / 65536) * TAU)), sin = (x) => WAVE[(x * 10430.378350470453) & 65535];   // a table is far quicker than Math.sin

/* ── The score ── each cycle adds up to 16 eighths. A comma is the octave below, an apostrophe the octave above, "-" is a rest */
const STEP = { S: 1, R: 9 / 8, G: 5 / 4, P: 3 / 2, D: 5 / 3 };
const hz = (n) => SA * STEP[n[0]] * (n[1] === "'" ? 2 : n[1] === "," ? 0.5 : 1);
const line = (s) => s.trim().split(/\s+/).map((w) => { const [n, d] = w.split(":"); return [n, +d]; });
const A1 = "P:3 D:1 S':2 D:2 P:2 G:2 R:2 G:2", A2 = "R:3 G:1 P:2 D:2 G:1 R:1 S:4 D,:2";
const A3 = "P:3 D:1 S':2 R':2 S':1 D:1 P:2 G:2 P:2", A4 = "D:2 P:1 G:1 R:2 G:1 P:1 G:1 R:1 S:6";
const B1 = "S':2 S':1 D:1 P:1 D:1 S':2 R':2 S':1 D:1 P:4", B2 = "G:1 P:1 D:1 S':1 R':2 G':2 R':1 S':1 D:2 S':4";
const B3 = "G':3 R':1 S':2 R':2 D:2 S':2 P:4", B4 = "P:1 D:1 P:1 G:1 R:2 P:2 G:1 R:1 S:1 R:1 S:4";
const RUN = "G:.5 P:.5 D:.5 S':.5 D:.5 P:.5 G:.5 R:.5";
const TIHAI = `${RUN} S:2 ${RUN} S:2 ${RUN}`;                                    // the closing phrase, three times over
const FORM = [                                                                    // one row per cycle
  { nad: "-:4 P,:2 D,:2 S:5 R:1 S:2", drum: 0, pad: "D D" },
  { nad: A1, drum: 1, pad: "D B" }, { nad: A2, drum: 1, pad: "A D" },
  { nad: A3, veena: A3, drum: 2, pad: "D B" }, { nad: A4, veena: A4, drum: 3, pad: "A D" },
  { veena: B1, flute: B1, drum: 1, pad: "B A" }, { veena: B2, flute: B2, drum: 1, pad: "D B" },
  { nad: B3, veena: B3, drum: 2, pad: "B A" }, { nad: B4, veena: B4, drum: 3, pad: "A D" },
  { nad: A1, veena: A1, flute: A1, drum: 2, pad: "D B" }, { nad: A4, veena: A4, flute: A4, drum: 2, pad: "A D" },
  { nad: TIHAI, veena: TIHAI, drum: 4, pad: "A A" }, { nad: "S:9 -:7", veena: "S:12 -:4", drum: 5, pad: "D D" }
];
// Thavil, in sixteenths. D = low left head, T = sharp right head, N = ringing right head, k = light finger stroke
const DRUM = ["", "D..kN.k.D.k.N...D..kN.k.D.kkN.k.", "D.kTN.kTD.kkN.T.D.kTN.kTDkTkN.T.", "D.kTN.kTD.kkN.T.D.kTNkTkDkTkTkTT",
  "DkTkTkTkN...DkTkTkTkN...DkTkTkTk", "D..............................."];
const CHORD = { D: [73.42, 146.83, 185, 220, 293.66], B: [61.74, 123.47, 146.83, 185, 246.94], A: [55, 110, 164.81, 220, 246.94] };

const N = Math.ceil((LEAD_IN + CYCLE * FORM.length + 0.6) * SR);
let seed = 11; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647, noise = () => rnd() * 2 - 1;
const at = (c, e) => LEAD_IN + (c * 16 + e) * E, smooth = (x) => (x = Math.min(1, Math.max(0, x)), x * x * (3 - 2 * x));
const track = () => new Float32Array(N);
const notesOf = (part) => { const out = []; FORM.forEach((f, c) => { if (!f[part]) return; let e = 0; for (const [n, d] of line(f[part])) { if (n !== "-") out.push({ t: at(c, e), d: d * E, f: hz(n), n }); e += d; } if (Math.abs(e - 16) > 1e-6) throw new Error(part + " cycle " + c + " has " + e); }); return out; };

/* A blown line: one gliding pitch, small slides into notes, a slow sway on held ones */
function blown(notes, { detune = 0, late = 0, sway = 14, glide = 0.055, partials, breath = 0.01, top = 6000 }) {
  const out = track(); let ph = rnd() * 6, lp = 0;
  notes.forEach((o, i) => {
    const prev = notes[i - 1], next = notes[i + 1], tied = prev && Math.abs(prev.t + prev.d - o.t) < 0.01, on = next && Math.abs(o.t + o.d - next.t) < 0.01;
    const f1 = o.f * 2 ** (detune / 1200), f0 = tied ? prev.f * 2 ** (detune / 1200) : f1 * 2 ** (-70 / 1200), same = tied && prev.f === o.f;
    const s0 = Math.floor((o.t + late) * SR), len = Math.floor((o.d + (on ? 0 : 0.09)) * SR), long = o.d > E * 2.5;
    for (let j = 0; j < len && s0 + j < N; j++) {
      const t = j / SR, left = o.d - t;
      let f = f0 * (f1 / f0) ** smooth(t / Math.min(glide, o.d * 0.4));
      f *= 2 ** ((sway * smooth((t - 0.18) / 0.35) * sin(TAU * 5.3 * t) * (long ? 1 : 0.35)) / 1200);
      if (same) f *= 2 ** ((150 * Math.exp(-(((t - 0.03) / 0.018) ** 2))) / 1200);                          // a flick between repeated notes
      let a = tied ? 0.8 + 0.2 * smooth(t / 0.05) : smooth(t / 0.045);
      a *= on ? 1 - 0.12 * smooth(1 - left / 0.04) : smooth((left + 0.09) / 0.13);
      a *= 0.86 + 0.14 * sin(Math.PI * Math.min(1, t / Math.max(o.d, 0.3)));
      ph += (TAU * f) / SR; if (ph > TAU * 64) ph -= TAU * 64;
      let v = 0; for (let k = 1; k <= partials.length; k++) { const kf = k * f; if (kf > top) break; v += partials[k - 1](kf, a) * sin(k * ph); }
      lp += 0.25 * (noise() - lp);
      out[s0 + j] += a * (v + breath * lp * (1 + 5 * Math.exp(-t / 0.02)));
    }
  });
  return out;
}
const bump = (f, c, w) => Math.exp(-(((f - c) / w) ** 2));
const reed = Array.from({ length: 16 }, (_, i) => (f, a) => ((i + 1) ** -0.75) * (0.3 + bump(f, 1000, 620) + 0.62 * bump(f, 2600, 850)) * (i < 3 ? 1 : 0.55 + 0.45 * a) * 0.3);
const pipe = [0.55, 0.16, 0.07, 0.02].map((g) => () => g);

/* Plucked strings: partials that die away at their own speed */
function pluck(out, t, f, gain, { ring = 1.6, bright = 1, pos = 0.17, slide = 0, from = 0, stop = 9 }) {
  const s0 = Math.floor(t * SR), len = Math.min(N - s0, Math.floor(Math.min(stop, ring * 3) * SR)), kmax = Math.min(16, Math.floor(6500 / f));
  for (let k = 1; k <= kmax; k++) {
    const amp = (gain * Math.abs(sin(Math.PI * k * pos)) * k ** (-1.15 / bright)), dec = Math.exp(-1 / (SR * (ring / (1 + 0.28 * (k - 1)))));
    let e = amp, p = rnd() * 0.4; const w = (TAU * f * k * (1 + 0.00004 * k * k)) / SR;
    for (let j = 0; j < len; j++) { const u = j / SR; const b = slide && u < slide ? (from / f) ** (1 - smooth(u / slide)) : 1; p += w * b; e *= dec; out[s0 + j] += e * sin(p) * Math.min(1, u / 0.003) * Math.min(1, (len - j) / 800); }
  }
}
const veena = track(); notesOf("veena").forEach((o, i, all) => { const p = all[i - 1], near = p && Math.abs(p.t + p.d - o.t) < 0.01 && p.f !== o.f && o.d >= E * 1.5; pluck(veena, o.t, o.f / 2, 0.42, { ring: 0.9, bright: 1.45, pos: 0.13, slide: near ? 0.07 : 0, from: p ? p.f / 2 : 0, stop: o.d + 0.7 }); });
const tanpura = track(); for (let c = 0; c < FORM.length; c++) [[0, 0.75], [4, 1], [8, 1], [12, 0.5]].forEach(([e, m]) => { if (c < 12 || e < 8) pluck(tanpura, at(c, e) + 0.01, (SA / 2) * m, 0.3, { ring: 2, bright: 1.7, pos: 0.09 }); });

/* Thavil and hand cymbals */
const drumL = track(), drumR = track(), bells = track();
function hit(kind, t, g) {
  const low = kind === "D", s0 = Math.floor(t * SR), out = low ? drumL : drumR;
  const m = { D: [[84, 1, 0.2], [151, 0.45, 0.12], [212, 0.2, 0.08]], N: [[293.7, 0.55, 0.14], [587, 0.4, 0.1], [881, 0.2, 0.06]], T: [[420, 0.35, 0.035], [1010, 0.3, 0.028], [1720, 0.16, 0.02]], k: [[360, 0.25, 0.025], [840, 0.14, 0.018]] }[kind];
  const nz = { D: 0.12, N: 0.18, T: 0.4, k: 0.12 }[kind]; let bp = 0, bq = 0;
  for (let j = 0; j < SR * 0.6 && s0 + j < N; j++) {
    const u = j / SR; let v = 0; for (const [f, a, d] of m) v += a * Math.exp(-u / d) * sin(TAU * (f * u + (low ? 26 * 0.03 * (1 - Math.exp(-u / 0.03)) : 0)));
    const x = noise(); bp += 0.35 * (x - bp); bq += 0.06 * (bp - bq);
    out[s0 + j] += g * (v * Math.min(1, u / 0.0012) + nz * (bp - bq) * Math.exp(-u / 0.012));
  }
}
const cym = (t, g, ring) => { const s0 = Math.floor(t * SR); [2093, 3170, 4390, 5630, 7010].forEach((f, i) => { const p = rnd() * 6; for (let j = 0; j < SR * ring * 4 && s0 + j < N; j++) { const u = j / SR; bells[s0 + j] += (g / (i + 1.6)) * Math.exp(-u / (ring / (1 + i * 0.35))) * sin(TAU * f * u + p) * Math.min(1, u / 0.0015); } }); };
FORM.forEach((f, c) => {
  [...DRUM[f.drum]].forEach((k, i) => { if (k !== ".") hit(k, at(c, i / 2) + (rnd() - 0.5) * 0.006, { D: 0.95, N: 0.5, T: 0.42, k: 0.3 }[k] * (0.88 + rnd() * 0.2) * (i % 16 ? 1 : 1.1)); });
  for (let b = 0; b < 8; b++) if (f.drum === 5 ? b === 0 : f.drum || b === 4) cym(at(c, b * 2), b === 0 ? 0.3 : 0.17, b % 4 === 0 ? 0.45 : 0.09);
});

/* A quiet bed of strings using only the raga's own notes */
const padL = track(), padR = track();
FORM.forEach((f, c) => f.pad.split(" ").forEach((name, h) => {
  const t0 = at(c, h * 8), d = E * 8;
  CHORD[name].forEach((fr, i) => [-5, 4].forEach((cents, side) => {
    const out = side ? padR : padL, w = (TAU * fr * 2 ** (cents / 1200)) / SR, p = rnd() * 6, s0 = Math.floor((t0 - 0.12) * SR), len = Math.floor((d + 0.55) * SR);
    for (let j = Math.max(0, -s0); j < len && s0 + j < N; j++) { const u = j / SR, a = smooth(u / 0.5) * smooth((d + 0.55 - u) / 0.6), q = p + w * j; out[s0 + j] += (a * (i ? 0.1 : 0.17)) * (sin(q) + 0.35 * sin(2 * q) + 0.14 * sin(3 * q)); }
  }));
}));

/* ── Mix ── */
const nadNotes = notesOf("nad"), nadOpt = { partials: reed, breath: 0.04, top: 7000 };
const stems = {
  nadA: [blown(nadNotes, nadOpt), 0.62, -0.18, 0.3], nadB: [blown(nadNotes, { ...nadOpt, detune: 6, late: 0.014, sway: 10, glide: 0.07 }), 0.4, 0.32, 0.34],
  flute: [blown(notesOf("flute").map((o) => ({ ...o, f: o.f * 2 })), { partials: pipe, breath: 0.14, sway: 18, detune: -3 }), 0.27, 0.22, 0.42],
  veena: [veena, 0.62, -0.28, 0.2], tanpura: [tanpura, 0.42, 0.1, 0.25],
  drumL: [drumL, 0.38, -0.06, 0.1], drumR: [drumR, 1.15, 0.16, 0.14], bells: [bells, 0.75, 0.4, 0.3]
};
if (require.main !== module) { module.exports = { stems, nadNotes, SR, E, FORM, at }; return; }
const L = new Float64Array(N), R = new Float64Array(N), send = new Float64Array(N);
for (const [buf, g, pan, wet] of Object.values(stems)) { const a = ((pan + 1) * Math.PI) / 4, gl = g * Math.cos(a) * 1.414, gr = g * sin(a) * 1.414; for (let i = 0; i < N; i++) { L[i] += buf[i] * gl; R[i] += buf[i] * gr; send[i] += buf[i] * g * wet; } }
for (let i = 0; i < N; i++) { L[i] += padL[i] * 0.42; R[i] += padR[i] * 0.42; send[i] += (padL[i] + padR[i]) * 0.1; }
// A stone-hall echo: eight damped delay lines feeding each other
const D = [1433, 1601, 1867, 2053, 2251, 2399, 2617, 2797].map((n) => ({ b: new Float64Array(n), i: 0, lp: 0, g: 10 ** ((-3 * n) / SR / 1.7) }));
for (let i = 0; i < N; i++) {
  let sum = 0; const y = D.map((d) => { const v = d.b[d.i]; d.lp += 0.42 * (v - d.lp); sum += d.lp; return d.lp; });
  D.forEach((d, k) => { d.b[d.i] = (i > 900 ? send[i - 900] : 0) * 0.35 + d.g * (y[k] - sum / 4); d.i = (d.i + 1) % d.b.length; });
  L[i] += 0.55 * (y[0] + y[2] + y[4] - y[6]); R[i] += 0.55 * (y[1] + y[3] + y[5] - y[7]);
}
// Remove rumble, hold back the loudest moments, set the level
let xl = 0, xr = 0, hl = 0, hr = 0, env = 0; const k = 1 - (TAU * 38) / SR;
for (let i = 0; i < N; i++) { hl = k * (hl + L[i] - xl); hr = k * (hr + R[i] - xr); xl = L[i]; xr = R[i]; const p = Math.max(Math.abs(hl), Math.abs(hr)); env += (p > env ? 0.004 : 0.00006) * (p - env); const g = env > 0.35 ? (env / 0.35) ** -0.45 : 1; L[i] = hl * g; R[i] = hr * g; }
let sq = 0; for (let i = 0; i < N; i++) sq += L[i] * L[i] + R[i] * R[i];
const gain = 10 ** (-17.5 / 20) / Math.sqrt(sq / (2 * N)), lim = (x) => 0.84 * Math.tanh(x / 0.84), pcm = Buffer.alloc(N * 4);
for (let i = 0; i < N; i++) { const fade = smooth(i / SR / 0.05) * smooth((N - i) / SR / 0.9); pcm.writeInt16LE(Math.round(lim(L[i] * gain) * fade * 32767), i * 4); pcm.writeInt16LE(Math.round(lim(R[i] * gain) * fade * 32767), i * 4 + 2); }
const head = Buffer.alloc(44); head.write("RIFF", 0); head.writeUInt32LE(36 + pcm.length, 4); head.write("WAVEfmt ", 8); head.writeUInt32LE(16, 16); head.writeUInt16LE(1, 20); head.writeUInt16LE(2, 22); head.writeUInt32LE(SR, 24); head.writeUInt32LE(SR * 4, 28); head.writeUInt16LE(4, 32); head.writeUInt16LE(16, 34); head.write("data", 36); head.writeUInt32LE(pcm.length, 40);
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "oonjal-")), wav = path.join(tmp, "tune.wav"), out = path.join(__dirname, "../assets/music/oonjal.mp3");
fs.writeFileSync(wav, Buffer.concat([head, pcm]));

// Windows' own encoder makes the MP3
const ps = `$ErrorActionPreference='Stop'; Add-Type -AssemblyName System.Runtime.WindowsRuntime
[void][Windows.Storage.StorageFile,Windows.Storage,ContentType=WindowsRuntime]; [void][Windows.Media.Transcoding.MediaTranscoder,Windows.Media.Transcoding,ContentType=WindowsRuntime]; [void][Windows.Media.MediaProperties.MediaEncodingProfile,Windows.Media.MediaProperties,ContentType=WindowsRuntime]
$m=[System.WindowsRuntimeSystemExtensions].GetMethods()
$op=$m|?{$_.Name -eq 'AsTask' -and $_.GetParameters().Count -eq 1 -and $_.GetParameters()[0].ParameterType.Name -eq 'IAsyncOperation\`1'}
$ac=$m|?{$_.Name -eq 'AsTask' -and $_.GetParameters().Count -eq 1 -and $_.GetParameters()[0].ParameterType.Name -eq 'IAsyncActionWithProgress\`1'}
function Get-Result($o,$t){$k=$op.MakeGenericMethod($t).Invoke($null,@($o)); $k.Wait(); $k.Result}
$src=Get-Result ([Windows.Storage.StorageFile]::GetFileFromPathAsync($env:TUNE_WAV)) ([Windows.Storage.StorageFile])
$dir=Get-Result ([Windows.Storage.StorageFolder]::GetFolderFromPathAsync($env:TUNE_DIR)) ([Windows.Storage.StorageFolder])
$dst=Get-Result ($dir.CreateFileAsync('tune.mp3',[Windows.Storage.CreationCollisionOption]::ReplaceExisting)) ([Windows.Storage.StorageFile])
$pro=[Windows.Media.MediaProperties.MediaEncodingProfile]::CreateMp3([Windows.Media.MediaProperties.AudioEncodingQuality]::Medium)
$pre=Get-Result ((New-Object Windows.Media.Transcoding.MediaTranscoder).PrepareFileTranscodeAsync($src,$dst,$pro)) ([Windows.Media.Transcoding.PrepareTranscodeResult])
if(-not $pre.CanTranscode){throw $pre.FailureReason}
$ac.MakeGenericMethod([double]).Invoke($null,@($pre.TranscodeAsync())).Wait()`;
const r = spawnSync("powershell.exe", ["-NoProfile", "-NonInteractive", "-Command", ps], { env: Object.assign({}, process.env, { TUNE_WAV: wav, TUNE_DIR: tmp }), encoding: "utf8" });
if (r.status) throw new Error(r.stderr || r.stdout);
fs.mkdirSync(path.dirname(out), { recursive: true }); fs.copyFileSync(path.join(tmp, "tune.mp3"), out);
console.log("wrote", path.basename(out), (N / SR).toFixed(1) + "s", (fs.statSync(out).size / 1e6).toFixed(2) + " MB", "| working files in", tmp);
