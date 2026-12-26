/* "Getti Melam": the invitation's own music, an original piece for a Tamil wedding band at the moment before the thali is tied:
   two nadaswarams, two thavils, talam (hand cymbals) and the ottu drone. Raga Gambhira Nattai (S G M P N), Adi tala.
   This file is the score and the instruments; the page does not load it.
   Record it again with: node tools/render-music.js   (writes assets/music/muhurtham.mp3, needs Windows for the MP3 encoder) */
"use strict";
const fs = require("fs"), os = require("os"), path = require("path"), { spawnSync } = require("child_process");
const SR = 44100, SA = 311.13, LEAD_IN = 0.08, TAIL = 1.3;

/* ── The score ──
   Each row is one cycle of 16 eighths. Notes are swaras with a length in eighths; an apostrophe is the octave above, a comma the octave below, "-" a rest. */
const G1 = "S':8 N:.5 S':.5 G':1 M':2 G':2 S':2", G2 = "P':6 M':1 G':1 M':2 G':1 S':1 N:2 S':2", G3 = "N:.5 S':.5 N:.5 P:.5 M:.5 P:.5 N:.5 S':.5 G':4 S':8";
const G4 = "M':4 G':4 S':4 N:4", G5 = "S':2 G':2 S':2 N:2 P:2 N:2 S':4";
const A1 = "S':3 N:1 S':2 G':2 S':1 N:1 P:2 M:1 P:1 N:2", A2 = "P:3 M:1 G:2 M:2 P:1 N:1 P:2 S':4", A3 = "G':3 M':1 G':2 S':2 N:1 S':1 G':2 S':1 N:1 P:2", A4 = "M:1 P:1 N:1 P:1 M:2 G:2 M:1 G:1 S:2 N,:1 S:3";
const B1 = "P:2 N:1 S':1 G':2 S':2 N:2 S':1 N:1 P:4", B2 = "M:2 P:1 N:1 S':2 N:2 P:1 M:1 G:2 M:4", B3 = "S':1 G':1 M':2 G':1 S':1 N:2 P:1 N:1 S':2 G':4", B4 = "G':1 S':1 N:1 P:1 N:1 P:1 M:1 G:1 M:1 P:1 N:2 S':4";
const C1 = "S':.5 N:.5 P:.5 N:.5 S':1 G':1 S':.5 N:.5 P:.5 M:.5 P:1 N:1 S':2 N:1 S':1 P:4", C2 = "G:.5 M:.5 P:.5 M:.5 G:1 M:1 P:.5 N:.5 S':.5 N:.5 P:1 N:1 S':2 G':2 S':4", C3 = "G':.5 M':.5 G':.5 S':.5 N:1 S':1 P:.5 N:.5 P:.5 M:.5 G:1 M:1 P:2 N:2 S':4";
const T = "P:.5 N:.5 S':.5 N:.5 G':1 S':1", THRICE = `${T} P:2 ${T} P:2 ${T}`;          // the closing phrase, three times over
/* Thavil strokes in sixteenths. B both heads, D stick on the low head, T hard finger-cap stroke, N open ringing stroke, t and k lighter fingers, "=" two quick light strokes */
const BEAT = {
  melam: ["BTkTDkTkBTkTDkTkBTkTDkTkBkBkBTBT", "TkBkTkDkTkBkTkDkTkBkTkDkBTBTBkBk"],     // getti melam: everyone at once
  melam2: ["BTBkTkTkBTBkTkTkBTkTBTkTBTBTBTBT", "BkTkBTkTBkTkBTkTBkTkBkTkBTBTBTBT"],
  walk: ["B.tkN.tkD.tkT.k.B.tkN.tkDtktTkTk", "B...T.k.D.k.T...B...T.k.D.k.T=T="], walk2: ["B.T.tkN.D.tkTkT.BkT.tkTkD.T=TkTk", "B.k.T.k.D.k.T.k.B.k.T.k.D.T.T=T="],
  run: ["BktkTktkDktkTkTkBktkTktkDkTkBkTk", "B.k.T.t.D.k.T.t.B.k.T.t.D=T=B=T="],
  solo1: ["B..kN.B.tkT.B.N.B..kN.B.tkTkBTBT", "................................"], solo2: ["B==kT=tkB==kT=tkB=B=B=B=BTBTBTBT", "........B==kT=tk........BTBTBTBT"],
  thrice: ["BkTkT.T.D...BkTkT.T.D...BkTkT.T.", "BkTkT.T.D...BkTkT.T.D...BkTkT.T."], stop: ["B...B...B.......................", "B...B...B......................."], last: ["B.=.B.=.B=B=B=B=B...............", "B...B...B=B=B=B=B..............."]
};
const TALAM = { full: "OxoxOxoxOxoxOxox", beat: "O.x.o.x.O.x.o.x.", three: "O.x.O.O.x.O.O.x.", stop: "O.O.O...........", last: "O.O.o.o.O......." };
const ROWS = [                                                                        // [melody, thavil, talam, seconds per eighth]
  [G1, "melam", "full", 0.15], [G2, "melam", "full", 0.15], [G3, "melam2", "full", 0.15], ["S':9 -:7", "stop", "stop", 0.16],
  [A1, "walk", "beat", 0.235], [A2, "walk", "beat", 0.235], [A3, "walk", "beat", 0.232], [A4, "walk2", "beat", 0.23], [A1, "walk2", "beat", 0.226], [A2, "walk2", "beat", 0.222],
  [B1, "walk2", "beat", 0.208], [B2, "walk2", "beat", 0.205], [B3, "run", "beat", 0.202], [B4, "run", "beat", 0.2],
  ["-:16", "solo1", "beat", 0.2], ["-:16", "solo2", "beat", 0.195],
  [C1, "run", "full", 0.182], [C2, "run", "full", 0.18], [C3, "run", "full", 0.177], [C2, "melam", "full", 0.172],
  [G1, "melam", "full", 0.152], [G2, "melam", "full", 0.15], [G3, "melam2", "full", 0.148], [G4, "melam", "full", 0.146], [G5, "melam", "full", 0.145], [G2, "melam", "full", 0.144], [G3, "melam2", "full", 0.144],
  [THRICE, "thrice", "three", 0.162], ["S':10 -:6", "last", "last", 0.19]
].map(([mel, beat, tal, E]) => [mel, beat, tal, E * 1.07]);                                // an unhurried pace

const TAU = Math.PI * 2, WAVE = Float64Array.from({ length: 65536 }, (_, i) => Math.sin((i / 65536) * TAU)), sin = (x) => WAVE[(x * 10430.378350470453) & 65535];   // a table is far quicker than Math.sin
const STEP = { S: 1, G: 5 / 4, M: 4 / 3, P: 3 / 2, N: 15 / 8 }, LADDER = "SGMPN";
const hz = (n) => SA * STEP[n[0]] * 2 ** ((n.match(/'/g) || []).length - (n.match(/,/g) || []).length);
const below = (n) => { const i = LADDER.indexOf(n[0]); return i ? hz(LADDER[i - 1] + n.slice(1)) : hz("N" + n.slice(1)) / 2; };
const above = (n) => { const i = LADDER.indexOf(n[0]); return i < 4 ? hz(LADDER[i + 1] + n.slice(1)) : hz("S" + n.slice(1)) * 2; };
const STARTS = []; let clock = LEAD_IN; for (const r of ROWS) { STARTS.push(clock); clock += r[3] * 16; }
const N = Math.ceil((clock + TAIL) * SR), at = (c, e) => STARTS[c] + e * ROWS[c][3], track = () => new Float32Array(N);
const smooth = (x) => (x = Math.min(1, Math.max(0, x)), x * x * (3 - 2 * x)), bump = (f, c, w) => Math.exp(-(((f - c) / w) ** 2)), cents = (c) => 2 ** (c / 1200);
let seed = 23; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647, noise = () => rnd() * 2 - 1;
const notes = []; ROWS.forEach(([mel, , , E], c) => { let e = 0; for (const w of mel.split(" ")) { const [n, d] = w.split(":"); if (n !== "-") notes.push({ n, t: at(c, e), d: d * E, len: +d, e, f: hz(n) }); e += +d; } if (Math.abs(e - 16) > 1e-6) throw new Error("row " + c + " has " + e); });

/* ── Nadaswaram ── a bright double reed. Held G, M and N rock towards the note below (kampita); S and P stay steady;
   notes are joined by slides, repeated or falling notes get a quick flick from above, and phrases are tongued on the beat. */
const REED = (f) => 0.4 * bump(f, 420, 330) + bump(f, 1150, 480) + 0.4 * bump(f, 2600, 750) + 0.1 * bump(f, 4300, 1000) + 0.05;
function nadaswaram({ detune, late, rock, jitter, dark = 1 }) {
  const out = track(), K = 20, amp = new Float64Array(K + 1); let ph = rnd() * 6, wob = 0, shim = 0, air = 0;
  notes.forEach((o, i) => {
    const p = notes[i - 1], q = notes[i + 1], tied = p && Math.abs(p.t + p.d - o.t) < 0.01, on = q && Math.abs(o.t + o.d - q.t) < 0.01;
    const f = o.f * cents(detune), from = tied ? p.f * cents(detune) : f * cents(-160), leap = Math.abs(Math.log2(f / from)) * 12;
    const slide = Math.min(o.d * 0.45, tied ? 0.03 + leap * 0.007 : 0.07), flick = tied && o.d > 0.16 && p.f >= o.f, up = 1200 * Math.log2(above(o.n) / o.f);
    const depth = 1200 * Math.log2(o.f / below(o.n)), rocks = "GMN".includes(o.n[0]) && o.d > 0.42, tongue = !tied || (o.e % 2 === 0 && o.len >= 1);
    const s0 = Math.floor((o.t + late * (0.6 + 0.8 * rnd())) * SR), len = Math.floor((o.d + (on ? 0 : 0.07)) * SR), off = rnd() * 0.6;
    for (let j = 0; j < len && s0 + j < N; j++) {
      const t = j / SR;
      if (j % 32 === 0) { wob += 0.03 * (noise() * jitter - wob); shim += 0.05 * (noise() - shim); }
      let c = wob * 6;
      if (rocks) c -= Math.min(150, depth * 0.55) * smooth((t - 0.1) / 0.12) * (0.5 - 0.5 * Math.cos(TAU * rock * (t - 0.1) + off)) * smooth((o.d - t) / 0.1);
      else c += 13 * smooth((t - 0.2) / 0.3) * sin(TAU * 5.6 * t + off);
      if (flick) c += Math.min(260, up) * bump(t, 0.035, 0.016);
      const fr = from * (f / from) ** smooth(t / slide) * cents(c);
      let a = tied ? 1 : smooth(t / 0.03); if (tongue && tied) a *= 1 - 0.6 * bump(t, 0.006, 0.011);
      if (!on) a *= smooth((o.d + 0.07 - t) / 0.09);
      a *= 0.9 + 0.1 * smooth(t / 0.12) + shim * 0.35;
      if (j % 32 === 0) for (let k = 1; k <= K; k++) amp[k] = k * fr > 9500 ? 0 : k ** -0.22 * REED(k * fr) * (k * fr > 1800 ? dark * (0.55 + 0.45 * a) : 1);
      ph += (TAU * fr) / SR; if (ph > TAU * 64) ph -= TAU * 64;
      let v = 0; for (let k = 1; k <= K; k++) if (amp[k]) v += amp[k] * sin(k * ph);
      air += 0.4 * (noise() - air);
      out[s0 + j] += a * 0.24 * (v + 0.06 * air * (1 + 6 * Math.exp(-t / 0.012)));
    }
  });
  return out;
}
/* The ottu: a plain reed that holds the drone from start to finish */
function ottu() {
  const out = track(), end = clock - 1.6; [[SA / 2, 1], [SA / 2 * cents(3), 0.7], [SA * 0.75, 0.45]].forEach(([f, g]) => {
    const amp = Array.from({ length: 18 }, (_, k) => g * (k + 1) ** -0.35 * (0.5 * bump((k + 1) * f, 400, 350) + bump((k + 1) * f, 1050, 500) + 0.25 * bump((k + 1) * f, 2500, 700)));
    let ph = rnd() * 6, sh = 0; for (let j = 0; j < end * SR; j++) { const t = j / SR; if (j % 64 === 0) sh += 0.02 * (noise() - sh); ph += (TAU * f * (1 + sh * 0.004)) / SR; if (ph > TAU * 64) ph -= TAU * 64; let v = 0; for (let k = 0; k < 18; k++) v += amp[k] * sin((k + 1) * ph); out[j] += 0.11 * v * smooth(t / 0.4) * smooth((end - t) / 0.8) * (1 + sh); }
  });
  return out;
}

/* ── Thavil ── modes of a tight drumhead plus the crack of hard finger caps (right) or a stick (left); every stroke lands a little differently */
const SKIN = [1, 1.59, 2.14, 2.3, 2.65, 2.92, 3.16, 3.5, 4.06, 4.6];
function strike(out, t, kind, v, tune) {
  const s0 = Math.max(0, Math.floor(t * SR)), low = kind === "D", open = kind === "N", soft = kind === "t" || kind === "k";
  const f0 = (low ? 96 : open ? SA : 282) * tune * (1 + noise() * 0.008), n = low ? 6 : 10, ring = low ? 0.2 : open ? 0.2 : soft ? 0.038 : 0.07, hard = 0.55 + 0.45 * v, len = Math.floor(ring * 5 * SR);
  const m = SKIN.slice(0, n).map((r, i) => ({ w: (TAU * f0 * (open ? [1, 2, 3, 4.03, 5.1, 2.65, 3.16, 3.5, 4.6, 6][i] : r)) / SR, a: (low ? [1, 0.5, 0.3, 0.16, 0.1, 0.07] : open ? [0.8, 0.6, 0.4, 0.22, 0.14, 0.1, 0.1, 0.08, 0.06, 0.05] : [0.5, 0.85, 0.75, 0.58, 0.6, 0.48, 0.44, 0.38, 0.3, 0.24])[i] * (0.8 + 0.4 * rnd()) * (i > 3 ? hard : 1), d: Math.exp(-1 / (SR * (ring / (1 + i * (low ? 0.75 : 0.3))))), p: rnd() * 0.6 }));
  let l1 = 0, l2 = 0; const click = low ? 0.9 : kind === "k" ? 1 : 1.5, cd = low ? 0.006 : 0.0055;
  for (let j = 0; j < len && s0 + j < N; j++) {
    const u = j / SR, bend = 1 + (low ? 0.42 * Math.exp(-u / 0.024) : 0.07 * Math.exp(-u / 0.009)); let x = 0;
    for (const o of m) { o.p += o.w * bend; o.a *= o.d; x += o.a * sin(o.p); }
    const z = noise(); l1 += (low ? 0.2 : 0.4) * (z - l1); l2 += (low ? 0.05 : 0.17) * (l1 - l2);
    out[s0 + j] += v * (x * 0.34 * Math.min(1, u / 0.0006) + click * hard * (l1 - l2) * Math.exp(-u / cd));
  }
}
function thavil(which, tune, late) {
  const right = track(), left = track(), GAIN = { T: 0.95, N: 0.9, t: 0.5, k: 0.36 };
  ROWS.forEach(([, beat, , E], c) => [...BEAT[beat][which]].forEach((k, i) => {
    if (k === ".") return;
    const swell = (c === 0 ? 0.3 + 0.7 * smooth(i / 32) : 1) * (beat.startsWith("melam") ? 0.76 : 1), lean = i % 8 === 0 ? 1.12 : i % 4 === 0 ? 1.03 : 0.94, t = at(c, i / 2) + late + noise() * 0.004, v = swell * lean * (0.9 + 0.2 * rnd());
    if (k === "=") { strike(right, t, "t", 0.5 * v, tune); strike(right, t + E / 4, "k", 0.45 * v, tune); return; }
    if (k === "B" || k === "D") strike(left, t, "D", (k === "B" ? 1 : 0.85) * v, tune);
    if (k === "B") strike(right, t + 0.003, "T", 1.02 * v, tune); else if (k !== "D") strike(right, t, k, GAIN[k] * v, tune);
  }));
  return { right, left };
}
/* ── Talam ── small heavy cymbals: O rings, o rings briefly, x is held closed */
function talam() {
  const out = track(), F = [2480, 3370, 4210, 5390, 6640, 7920, 9350];
  ROWS.forEach(([, , tal], c) => [...TALAM[tal]].forEach((k, i) => {
    if (k === ".") return; const ring = { O: 0.5, o: 0.2, x: 0.045 }[k], g = { O: 0.34, o: 0.24, x: 0.22 }[k] * (0.9 + 0.2 * rnd()), s0 = Math.floor((at(c, i) + noise() * 0.004) * SR);
    F.forEach((f, h) => { const d = Math.exp(-1 / (SR * (ring / (1 + h * 0.22)))), w = (TAU * f * (1 + noise() * 0.002)) / SR; let e = g / (1 + h * 0.35), p = rnd() * 6; for (let j = 0; j < SR * ring * 4 && s0 + j < N; j++) { e *= d; p += w; out[s0 + j] += e * sin(p) * Math.min(1, j / 40); } });
  }));
  return out;
}

/* ── Mix ── */
const t1 = thavil(0, 1, 0), t2 = thavil(1, 0.94, 0.007);
const stems = {                                                                        // [sound, level, left to right, echo]
  nadA: [nadaswaram({ detune: 0, late: 0, rock: 5.4, jitter: 1 }), 0.5, -0.22, 0.24], nadB: [nadaswaram({ detune: 7, late: 0.02, rock: 5.0, jitter: 1.5, dark: 0.8 }), 0.34, 0.3, 0.28], ottu: [ottu(), 0.32, 0.05, 0.2],
  right1: [t1.right, 0.76, -0.34, 0.12], left1: [t1.left, 0.62, -0.2, 0.08], right2: [t2.right, 0.5, 0.42, 0.14], left2: [t2.left, 0.4, 0.26, 0.08], talam: [talam(), 0.17, 0.12, 0.2]
};
if (require.main !== module) { module.exports = { stems, notes, SR, ROWS, at, N }; return; }
const L = new Float64Array(N), R = new Float64Array(N), send = new Float64Array(N);
for (const [buf, g, pan, wet] of Object.values(stems)) { const a = ((pan + 1) * Math.PI) / 4, gl = g * Math.cos(a) * 1.414, gr = g * Math.sin(a) * 1.414; for (let i = 0; i < N; i++) { L[i] += buf[i] * gl; R[i] += buf[i] * gr; send[i] += buf[i] * g * wet; } }
// The wedding hall: a few early bounces off the walls, then eight damped delay lines feeding each other
[[611, 0.5, 0], [907, 0.42, 1], [1297, 0.34, 0], [1693, 0.3, 1], [2203, 0.22, 0], [2801, 0.2, 1]].forEach(([d, g, r]) => { const b = r ? R : L; for (let i = N - 1; i >= d; i--) b[i] += send[i - d] * g; });
const D = [1277, 1453, 1657, 1871, 2089, 2281, 2473, 2647].map((n) => ({ b: new Float64Array(n), i: 0, lp: 0, g: 10 ** ((-3 * n) / SR / 1.45) }));
for (let i = 0; i < N; i++) {
  let sum = 0; const y = D.map((d) => { const v = d.b[d.i]; d.lp += 0.5 * (v - d.lp); sum += d.lp; return d.lp; });
  D.forEach((d, k) => { d.b[d.i] = (i > 1300 ? send[i - 1300] : 0) * 0.35 + d.g * (y[k] - sum / 4); d.i = (d.i + 1) % d.b.length; });
  L[i] += 0.5 * (y[0] + y[2] + y[4] - y[6]); R[i] += 0.5 * (y[1] + y[3] + y[5] - y[7]);
}
// Remove rumble, hold back the loudest moments, set the level
let xl = 0, xr = 0, hl = 0, hr = 0, env = 0; const k = 1 - (TAU * 45) / SR;
for (let i = 0; i < N; i++) { hl = k * (hl + L[i] - xl); hr = k * (hr + R[i] - xr); xl = L[i]; xr = R[i]; const p = Math.max(Math.abs(hl), Math.abs(hr)); env += (p > env ? 0.003 : 0.0001) * (p - env); const g = env > 0.4 ? (env / 0.4) ** -0.5 : 1; L[i] = hl * g; R[i] = hr * g; }
let sq = 0; for (let i = 0; i < N; i++) sq += L[i] * L[i] + R[i] * R[i];
const gain = 10 ** (-18.5 / 20) / Math.sqrt(sq / (2 * N)), lim = (x) => 0.88 * Math.tanh(x / 0.88), pcm = Buffer.alloc(N * 4);
for (let i = 0; i < N; i++) { const fade = smooth(i / SR / 0.05) * smooth((N - i) / SR / 0.9); pcm.writeInt16LE(Math.round(lim(L[i] * gain) * fade * 32767), i * 4); pcm.writeInt16LE(Math.round(lim(R[i] * gain) * fade * 32767), i * 4 + 2); }
const head = Buffer.alloc(44); head.write("RIFF", 0); head.writeUInt32LE(36 + pcm.length, 4); head.write("WAVEfmt ", 8); head.writeUInt32LE(16, 16); head.writeUInt16LE(1, 20); head.writeUInt16LE(2, 22); head.writeUInt32LE(SR, 24); head.writeUInt32LE(SR * 4, 28); head.writeUInt16LE(4, 32); head.writeUInt16LE(16, 34); head.write("data", 36); head.writeUInt32LE(pcm.length, 40);
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "melam-")), wav = path.join(tmp, "tune.wav"), out = path.join(__dirname, "../assets/music/muhurtham.mp3");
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
