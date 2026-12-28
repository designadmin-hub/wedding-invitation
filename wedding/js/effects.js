/* Drawings, petals and sound for the invitation. Exposes window.FX. */
{
  const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const $ = (s) => document.querySelector(s);

  /* ── Falling petals: marigold, rose and jasmine ── */
  const cv = $("#petals");
  const ctx = cv.getContext("2d");
  const parts = [];
  let W = 0, H = 0, dpr = 1, running = false, ambient = false, last = 0;
  const kinds = [
    { c: ["#f4a340", "#f7b955", "#ee9030"], w: 7, h: 11 },
    { c: ["#f2a7b8", "#ec8aa2", "#f7c0cc"], w: 8, h: 10 },
    { c: ["#fffdf6"], w: 4.5, h: 7.5, jasmine: true }
  ];
  function size() {
    dpr = Math.min(2, window.devicePixelRatio || 1);
    W = innerWidth; H = innerHeight;
    cv.width = W * dpr; cv.height = H * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }
  function make(x, y, vx, vy) {
    const k = kinds[Math.random() < 0.5 ? 0 : Math.random() < 0.6 ? 1 : 2];
    const s = 0.7 + Math.random() * 0.8;
    return { x, y, vx, vy, k, s, col: k.c[(Math.random() * k.c.length) | 0], r: Math.random() * 6.28, vr: (Math.random() - 0.5) * 0.08, ph: Math.random() * 6.28, life: 0 };
  }
  function drawOne(p) {
    if (p.fleck) {
      ctx.globalAlpha = Math.max(0, 1 - p.life / 46);
      ctx.fillStyle = p.col;
      ctx.fillRect(p.x, p.y, p.fleck, p.fleck);
      ctx.globalAlpha = 1;
      return;
    }
    ctx.save();
    ctx.translate(p.x, p.y);
    ctx.rotate(p.r);
    ctx.scale(p.s, p.s * (0.6 + 0.4 * Math.abs(Math.sin(p.ph))));
    ctx.fillStyle = p.col;
    if (p.k.jasmine) {
      ctx.strokeStyle = "rgba(170,140,95,.55)";
      ctx.lineWidth = 0.8;
      for (let i = 0; i < 5; i++) {
        ctx.rotate(1.2566);
        ctx.beginPath();
        ctx.ellipse(0, -p.k.h / 2, p.k.w / 2, p.k.h / 2, 0, 0, 6.283);
        ctx.fill();
        ctx.stroke();
      }
      ctx.fillStyle = "#f2d27a";
      ctx.beginPath(); ctx.arc(0, 0, 1.6, 0, 6.283); ctx.fill();
    } else {
      ctx.beginPath();
      ctx.ellipse(0, 0, p.k.w / 2, p.k.h / 2, 0, 0, 6.283);
      ctx.fill();
      ctx.fillStyle = "rgba(255,255,255,.22)";
      ctx.beginPath();
      ctx.ellipse(-p.k.w / 6, -p.k.h / 8, p.k.w / 5, p.k.h / 3, 0, 0, 6.283);
      ctx.fill();
    }
    ctx.restore();
  }
  function tick(t) {
    const dt = Math.min(50, t - (last || t)) / 16.67;
    last = t;
    ctx.clearRect(0, 0, W, H);
    const want = W < 600 ? 16 : 30;
    if (ambient && parts.length < want && Math.random() < 0.12 * dt) {
      parts.push(make(Math.random() * W, -20, (Math.random() - 0.5) * 0.6, 0.6 + Math.random() * 0.8));
    }
    for (let i = parts.length - 1; i >= 0; i--) {
      const p = parts[i];
      p.life += dt;
      p.ph += 0.05 * dt;
      p.vy = Math.min(p.vy + 0.04 * dt, 1.6 + p.s);
      p.vx *= 0.985;
      p.x += (p.vx + Math.sin(p.ph) * 0.6) * dt;
      p.y += p.vy * dt;
      p.r += p.vr * dt;
      if ((p.fleck && p.life > 45) || p.y > H + 30 || p.x < -40 || p.x > W + 40) { parts.splice(i, 1); continue; }
      drawOne(p);
    }
    if (document.hidden || (!ambient && !parts.length)) { running = false; ctx.clearRect(0, 0, W, H); return; }
    requestAnimationFrame(tick);
  }
  function run() {
    if (running || calm) return;
    running = true; last = 0;
    requestAnimationFrame(tick);
  }
  function burst(x, y, n = 60) {
    if (calm) return;
    for (let i = 0; i < n; i++) {
      const a = Math.random() * 6.283, sp = 2 + Math.random() * 7;
      parts.push(make(x, y, Math.cos(a) * sp, Math.sin(a) * sp - 4));
    }
    run();
  }
  // Specks of foil that drop from the finger while a photo is being scratched
  function dust(x, y, silk) {
    if (calm) return;
    const cols = silk ? ["#8d2636", "#6a1725", "#e9c573"] : ["#f5da93", "#d9a441", "#b98333"];
    for (let i = 0; i < 2; i++) {
      const p = make(x + (Math.random() - 0.5) * 26, y + (Math.random() - 0.5) * 20, (Math.random() - 0.5) * 2.2, -0.6 + Math.random());
      p.fleck = 1.6 + Math.random() * 2;
      p.col = cols[(Math.random() * 3) | 0];
      parts.push(p);
    }
    run();
  }
  function rain(on = true) { ambient = on; if (on) run(); }
  addEventListener("resize", size);
  document.addEventListener("visibilitychange", () => { if (!document.hidden) run(); });
  size();

  /* ── Sound: temple bell + tanpura drone (synthesised, no files needed) ── */
  let ac = null, master = null, droneTimer = 0, nextPluck = 0, step = 0, track = null;
  function audio() {
    if (!ac) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return null;
      ac = new AC();
      master = ac.createGain();
      master.gain.value = 0.42;
      master.connect(ac.destination);
    }
    if (ac.state !== "running") ac.resume();
    return ac;
  }
  // How loud the small sounds are, in decibels (config.js, "sounds"). By itself the soft bell peaks at -32.4 and the scratch at -36.2.
  const sounds = { doorBell: -24, scratch: -30, ...(window.WEDDING && window.WEDDING.sounds) };
  const louder = (db, own) => Math.pow(10, (Math.min(-6, db) - own) / 20);
  // soft: a rounder bell for the doors, so that it never startles anyone
  function bell(when = 0, soft = false) {
    const up = soft ? louder(sounds.doorBell, -32.4) : 1;
    const a = audio();
    if (!a) return;
    const t0 = a.currentTime + when, f = 830;
    [[1, 0.5, 3.6], [1.004, 0.25, 3.2], [2.71, 0.22, 2], [5.15, 0.12, 1.2], [8.1, 0.06, 0.7]].forEach(([r, amp, dec]) => {
      const o = a.createOscillator(), g = a.createGain();
      o.type = "sine";
      o.frequency.value = f * r;
      g.gain.setValueAtTime(0.0001, t0);
      g.gain.exponentialRampToValueAtTime(amp * up * (soft ? (r > 2 ? 0.025 : 0.07) : 0.35), t0 + (soft ? 0.03 : 0.005));
      g.gain.exponentialRampToValueAtTime(0.0001, t0 + dec * (soft ? 0.7 : 1));
      o.connect(g).connect(master);
      o.start(t0);
      o.stop(t0 + dec + 0.1);
    });
  }
  // A faint, soft brush of a finger on foil. It lasts as long as the finger moves and is a touch louder when that is fast.
  let grit = null, rasp = null;
  function scrape(speed) {
    const a = audio();
    if (!a) return;
    if (!grit) {
      grit = a.createBuffer(1, Math.round(a.sampleRate * 1.3), a.sampleRate);
      const d = grit.getChannelData(0), fall = Math.exp(-1 / (a.sampleRate * 0.0035));
      for (let i = 0, grain = 0; i < d.length; i++) {
        if (Math.random() < 170 / a.sampleRate) grain = 0.4 + Math.random() * 0.6;
        d[i] = (Math.random() * 2 - 1) * (0.45 + 0.55 * grain);
        grain *= fall;
      }
    }
    const t = a.currentTime, force = Math.min(1, speed / 1.1);
    if (!rasp) {
      const src = a.createBufferSource(), hp = a.createBiquadFilter(), bp = a.createBiquadFilter(), lp = a.createBiquadFilter(), g = a.createGain();
      src.buffer = grit;
      src.loop = true;
      hp.type = "highpass"; hp.frequency.value = 500;
      bp.type = "bandpass"; bp.frequency.value = 1500; bp.Q.value = 0.7;
      lp.type = "lowpass"; lp.frequency.value = 2800; // no hiss
      g.gain.value = 0;
      src.connect(hp).connect(bp).connect(lp).connect(g).connect(master);
      src.start(t, Math.random());
      rasp = { src, bp, g, end: 0 };
    }
    const { src, bp, g } = rasp;
    g.gain.cancelScheduledValues(t);
    g.gain.setTargetAtTime((0.065 + 0.03 * force) * louder(sounds.scratch, -36.2), t, 0.03);
    g.gain.setTargetAtTime(0, t + 0.07, 0.04);
    bp.frequency.setTargetAtTime(1400 + 500 * force, t, 0.03);
    clearTimeout(rasp.end);
    rasp.end = setTimeout(() => { src.stop(); rasp = null; }, 450);
  }
  // The photo is showing: stop scratching at once
  function hush() {
    if (!rasp) return;
    const t = ac.currentTime;
    rasp.g.gain.cancelScheduledValues(t);
    rasp.g.gain.setTargetAtTime(0, t, 0.012);
  }
  function pluck(freq, t0) {
    const a = ac, g = a.createGain(), lp = a.createBiquadFilter();
    lp.type = "lowpass";
    lp.frequency.setValueAtTime(2400, t0);
    lp.frequency.exponentialRampToValueAtTime(700, t0 + 3);
    lp.Q.value = 3;
    g.gain.setValueAtTime(0.0001, t0);
    g.gain.exponentialRampToValueAtTime(0.06, t0 + 0.02);
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + 4.5);
    lp.connect(g).connect(master);
    [0, 0.6, -0.5].forEach((det) => {
      const o = a.createOscillator();
      o.type = "sawtooth";
      o.frequency.value = freq;
      o.detune.value = det * 6;
      o.connect(lp);
      o.start(t0);
      o.stop(t0 + 4.6);
    });
  }
  const SA = 146.83; // D3
  const pattern = [SA * 0.75, SA, SA, SA * 0.5]; // Pa, Sa, Sa, low Sa
  function droneLoop() {
    while (nextPluck < ac.currentTime + 0.3) {
      pluck(pattern[step % 4], nextPluck);
      nextPluck += step % 4 === 3 ? 1.6 : 0.8;
      step++;
    }
  }
  /* Each part of the page can have its own tune (config.js, "music"). When the visitor settles in another part, the tune
     fades out and that part's tune fades in. iPhones don't let a page change the volume, so there the new tune waits for the
     current one to end instead of cutting it off. */
  const LOUD = 0.6, setting = (window.WEDDING && window.WEDDING.music) || "";
  const tunes = typeof setting === "string" ? { home: { src: setting } } : setting;
  const tuneFor = (part) => tunes[part] || tunes.home || Object.values(tunes)[0] || {};
  let part = "home", current = null, wanted = false, canFade = true, since = 0, fader = 0, waiting = 0, heard = () => {};
  function fade(to, ms, then) {
    clearInterval(fader);
    const from = track.volume, t0 = performance.now();
    if (!canFade) { if (then) then(); return; }
    fader = setInterval(() => {
      const k = Math.min(1, (performance.now() - t0) / ms);
      track.volume = from + (to - from) * k;
      if (k === 1) { clearInterval(fader); if (then) then(); }
    }, 40);
  }
  function start(quiet) {
    const next = tuneFor(part);
    if (next !== current) { current = next; track.src = next.src; since = performance.now(); }
    if (canFade) track.volume = quiet ? 0 : LOUD;
    return track.play().then(() => { if (quiet) fade(LOUD, 700); heard(current.name || ""); return true; }, () => false);
  }
  function theme(name) {
    part = name;
    clearTimeout(waiting);
    if (!wanted || !canFade || tuneFor(part) === current) return;
    new Audio(tuneFor(part).src).preload = "auto";
    // Never hurry from tune to tune: each one gets at least six seconds
    waiting = setTimeout(() => {
      if (wanted && tuneFor(part) !== current) fade(0, 900, () => { if (wanted) start(true); });
    }, Math.max(0, 6000 - (performance.now() - since)));
  }
  function music(on) {
    if (tuneFor("home").src) {
      if (!track) {
        track = new Audio();
        track.volume = 0.5;
        canFade = track.volume === 0.5;
        track.addEventListener("ended", () => { if (wanted) start(false); });
      }
      wanted = on;
      clearInterval(fader);
      clearTimeout(waiting);
      if (on) return start(false);
      track.pause();
      return Promise.resolve(false);
    }
    const a = audio();
    if (!a) return Promise.resolve(false);
    clearInterval(droneTimer);
    if (on) {
      nextPluck = a.currentTime + 0.1;
      droneTimer = setInterval(droneLoop, 120);
      droneLoop();
    }
    return Promise.resolve(on);
  }

  window.FX = { burst, dust, rain, bell, scrape, hush, wake: audio, music, theme, onTune: (fn) => { heard = fn; }, calm };
}
