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
      if (p.y > H + 30 || p.x < -40 || p.x > W + 40) { parts.splice(i, 1); continue; }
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
      master.gain.value = 0.6;
      master.connect(ac.destination);
    }
    if (ac.state === "suspended") ac.resume();
    return ac;
  }
  function bell(when = 0) {
    const a = audio();
    if (!a) return;
    const t0 = a.currentTime + when, f = 830;
    [[1, 0.5, 3.6], [1.004, 0.25, 3.2], [2.71, 0.22, 2], [5.15, 0.12, 1.2], [8.1, 0.06, 0.7]].forEach(([r, amp, dec]) => {
      const o = a.createOscillator(), g = a.createGain();
      o.type = "sine";
      o.frequency.value = f * r;
      g.gain.setValueAtTime(0.0001, t0);
      g.gain.exponentialRampToValueAtTime(amp * 0.35, t0 + 0.005);
      g.gain.exponentialRampToValueAtTime(0.0001, t0 + dec);
      o.connect(g).connect(master);
      o.start(t0);
      o.stop(t0 + dec + 0.1);
    });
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
  function music(on) {
    const src = (window.WEDDING && window.WEDDING.music) || "";
    if (src) {
      if (!track) { track = new Audio(src); track.loop = true; track.volume = 0.7; }
      if (on) return track.play().then(() => true, () => false);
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

  window.FX = { burst, rain, bell, music, calm };
}
