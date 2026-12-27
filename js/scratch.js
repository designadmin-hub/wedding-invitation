/* Scratch cards: a foil that hides a photo and rubs away under the finger. Exposes window.scratchCard. */
{
  const LOTUS = [ // the lotus from index.html, drawn 64 × 34
    [1, "M32 2C38 9 39.5 19 32 30C24.5 19 26 9 32 2Z"],
    [0.88, "M21.5 7C28 12 30.5 20 30.5 30C22 26 18.5 16.5 21.5 7ZM42.5 7C36 12 33.5 20 33.5 30C42 26 45.5 16.5 42.5 7Z"],
    [0.74, "M10.5 14C19 15.5 26 21 29 30.5C19.5 31 12 24 10.5 14ZM53.5 14C45 15.5 38 21 35 30.5C44.5 31 52 24 53.5 14Z"],
    [0.6, "M2 23.5C11 21.5 20 25 26 32C17 34 7 31.5 2 23.5ZM62 23.5C53 21.5 44 25 38 32C47 34 57 31.5 62 23.5Z"]
  ].map(([a, d]) => [a, new Path2D(d)]);
  const LOOKS = {
    gold: { base: ["#f9e8b4", "#e2b655", "#f5da93", "#cf9b3e", "#ecca7c"], line: "rgba(128,76,18,.3)", lift: "rgba(255,250,222,.55)", frame: "rgba(122,31,43,.62)", text: "#6d1a26" },
    silk: { base: ["#922a3b", "#74192a", "#87222f", "#641322", "#7d1f2f"], line: "rgba(243,209,130,.5)", lift: "rgba(40,4,12,.35)", frame: "rgba(243,209,130,.85)", text: "#f8e2ab" }
  };
  const FONT = 'italic 400 15px "Playfair Display",Georgia,serif';
  const GRID = 12;

  function paint(ctx, w, h, look) {
    const L = LOOKS[look];
    ctx.globalCompositeOperation = "source-over";
    const g = ctx.createLinearGradient(0, 0, w, h);
    L.base.forEach((c, i) => g.addColorStop(i / (L.base.length - 1), c));
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, w, h);

    // A lattice with a small four-petal flower in every diamond, like the temple doors and the butta on a silk saree
    const s = 13, cx = w / 2, cy = h / 2;
    const net = (dx, dy, colour) => {
      ctx.strokeStyle = ctx.fillStyle = colour;
      ctx.lineWidth = 0.7;
      ctx.beginPath();
      for (let k = -Math.ceil((w + h) / s); k <= (w + h) / s; k += 2) {
        ctx.moveTo(cx + k * s - h + dx, cy - h + dy); ctx.lineTo(cx + k * s + h + dx, cy + h + dy);
        ctx.moveTo(cx + k * s + h + dx, cy - h + dy); ctx.lineTo(cx + k * s - h + dx, cy + h + dy);
      }
      ctx.stroke();
      ctx.beginPath();
      for (let i = -Math.ceil(w / s); i <= w / s; i++) {
        for (let j = -Math.ceil(h / s); j <= h / s; j++) {
          if ((i + j) % 2 === 0) continue;
          for (let q = 0; q < 4; q++) {
            const a = q * Math.PI / 2, x = cx + i * s + dx + Math.cos(a) * 2.6, y = cy + j * s + dy + Math.sin(a) * 2.6;
            ctx.moveTo(x + Math.cos(a) * 2, y + Math.sin(a) * 2);
            ctx.ellipse(x, y, 2, 1.15, a, 0, 6.283);
          }
        }
      }
      ctx.fill();
    };
    net(0.8, 0.8, L.lift);
    net(0, 0, L.line);

    // Double frame
    ctx.strokeStyle = L.frame;
    ctx.lineWidth = 1.2;
    ctx.strokeRect(5, 5, w - 10, h - 10);
    ctx.lineWidth = 0.6;
    ctx.strokeRect(8, 8, w - 16, h - 16);

    // Lotus seal, with a line of lettering where there is room
    const wide = w > 118, r = Math.min(40, Math.min(w, h) * 0.2), y = cy - (wide ? 11 : 0);
    const petals = 20;
    ctx.fillStyle = look === "gold" ? "#7a1f2b" : "#e9c573";
    ctx.beginPath();
    for (let i = 0; i < petals; i++) {
      const a = i * 6.2832 / petals, px = cx + Math.cos(a) * r * 1.13, py = y + Math.sin(a) * r * 1.13;
      ctx.moveTo(px + Math.cos(a) * r * 0.2, py + Math.sin(a) * r * 0.2);
      ctx.ellipse(px, py, r * 0.2, r * 0.115, a, 0, 6.2832);
    }
    ctx.fill();
    ctx.fillStyle = "#fffaf0";
    ctx.beginPath(); ctx.arc(cx, y, r, 0, 6.2832); ctx.fill();
    ctx.strokeStyle = "#c08a2f";
    ctx.lineWidth = 1.4;
    ctx.stroke();
    ctx.lineWidth = 0.6;
    ctx.beginPath(); ctx.arc(cx, y, r * 0.86, 0, 6.2832); ctx.stroke();
    ctx.save();
    ctx.translate(cx, y);
    ctx.scale(r * 1.24 / 64, r * 1.24 / 64);
    ctx.translate(-32, -17);
    const lg = ctx.createLinearGradient(0, 0, 0, 34);
    lg.addColorStop(0, "#dba63f"); lg.addColorStop(1, "#a06c1c");
    ctx.fillStyle = lg;
    LOTUS.forEach(([a, p]) => { ctx.globalAlpha = a; ctx.fill(p); });
    ctx.restore();
    if (wide) {
      const ty = y + r * 1.33 + 17;
      ctx.font = FONT;
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      const tw = ctx.measureText("Scratch me").width;
      ctx.fillStyle = g; // clears the lattice behind the words
      ctx.fillRect(cx - tw / 2 - 9, ty - 11, tw + 18, 22);
      ctx.fillStyle = L.text;
      ctx.fillText("Scratch me", cx, ty);
    }
  }

  /* box: the frame holding the photo. on.start runs at the first scratch, on.rub(x, y) while scratching and
     on.done(x, y) once enough of the foil has gone; x and y are places on the screen. */
  window.scratchCard = function (box, look, on, calm) {
    const cv = document.createElement("canvas"), ctx = cv.getContext("2d");
    cv.className = "foil";
    box.append(cv);
    let w = 0, h = 0, R = 0, touched = false, done = false, down = null, moving = false, run = 0;
    let cells = new Uint8Array(GRID * GRID), clear = 0;
    const card = { liftedAt: -1e4, cover, scratchAll, get done() { return done; } };

    function draw() {
      w = box.clientWidth; h = box.clientHeight;
      if (!w || !h) return;
      const d = Math.min(3, Math.max(2, window.devicePixelRatio || 1));
      cv.width = Math.round(w * d); cv.height = Math.round(h * d);
      ctx.setTransform(cv.width / w, 0, 0, cv.height / h, 0, 0);
      R = Math.max(14, Math.min(23, w * 0.115));
      paint(ctx, w, h, look);
    }
    function cover() {
      cancelAnimationFrame(run);
      run = 0; touched = done = moving = false; down = null; clear = 0;
      cells = new Uint8Array(GRID * GRID);
      draw();
      cv.classList.remove("gone");
    }
    // The cards are pinned at an angle, so turn screen positions back into the card's own
    const tilt = () => (parseFloat(getComputedStyle(box.parentElement).rotate) || 0) * Math.PI / 180;
    function toCard(x, y) {
      const b = box.getBoundingClientRect(), a = -tilt();
      const dx = x - b.left - b.width / 2, dy = y - b.top - b.height / 2;
      return [(dx * Math.cos(a) - dy * Math.sin(a)) / box.clientWidth * w + w / 2, (dx * Math.sin(a) + dy * Math.cos(a)) / box.clientHeight * h + h / 2];
    }
    function toScreen(x, y) {
      const b = box.getBoundingClientRect(), a = tilt(), dx = x - w / 2, dy = y - h / 2;
      return [b.left + b.width / 2 + dx * Math.cos(a) - dy * Math.sin(a), b.top + b.height / 2 + dx * Math.sin(a) + dy * Math.cos(a)];
    }
    function rub(a, b) {
      if (!touched) { touched = true; on.start(); }
      const dx = b[0] - a[0], dy = b[1] - a[1], len = Math.hypot(dx, dy);
      ctx.globalCompositeOperation = "destination-out";
      ctx.fillStyle = ctx.strokeStyle = "#000";
      ctx.lineCap = "round";
      ctx.lineWidth = R * 2;
      ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.lineTo(b[0] + 0.01, b[1]); ctx.stroke();
      // Ragged edges, as foil really comes off
      ctx.beginPath();
      for (let i = 0, n = 3 + len / 3; i < n; i++) {
        const k = Math.random(), t = Math.random() * 6.283, q = R * (0.9 + Math.random() * 0.2), s = R * (0.05 + Math.random() * 0.14);
        const x = a[0] + dx * k + Math.cos(t) * q, y = a[1] + dy * k + Math.sin(t) * q;
        ctx.moveTo(x + s, y); ctx.arc(x, y, s, 0, 6.283);
      }
      ctx.fill();
      for (let i = 0; i < cells.length; i++) {
        if (cells[i]) continue;
        const x = (i % GRID + 0.5) * w / GRID, y = (Math.floor(i / GRID) + 0.5) * h / GRID;
        const k = len ? Math.max(0, Math.min(1, ((x - a[0]) * dx + (y - a[1]) * dy) / (len * len))) : 0;
        if (Math.hypot(x - a[0] - dx * k, y - a[1] - dy * k) < R) { cells[i] = 1; clear++; }
      }
    }
    function finish(x, y) {
      if (done) return;
      done = true;
      cancelAnimationFrame(run);
      run = 0;
      cv.classList.add("gone");
      on.done(x, y);
    }
    // A tap, or the keyboard, scratches the whole card by itself
    function scratchAll() {
      if (done || run) return;
      if (!touched) { touched = true; on.start(); }
      if (calm) return finish(...toScreen(w / 2, h / 2));
      const rows = 5, pts = [];
      for (let i = 0; i <= rows; i++) pts.push([i % 2 ? w * 0.92 : w * 0.08, h * (0.1 + 0.8 * i / rows)]);
      const at = (k) => { const s = Math.min(rows - 1e-6, k * rows), i = Math.floor(s), f = s - i, e = f * f * (3 - 2 * f); return [pts[i][0] + (pts[i + 1][0] - pts[i][0]) * e, pts[i][1] + (pts[i + 1][1] - pts[i][1]) * f]; };
      let t0 = 0, prev = pts[0];
      const step = (t) => {
        t0 = t0 || t;
        const k = Math.min(1, (t - t0) / 1000), from = (t0 === t ? 0 : prev.k);
        for (let j = 1; j <= 6; j++) { const p = at(from + (k - from) * j / 6); rub(prev, p); prev = p; }
        prev.k = k;
        on.rub(...toScreen(...prev));
        if (k === 1) { run = 0; return finish(...toScreen(w / 2, h / 2)); }
        run = requestAnimationFrame(step);
      };
      prev.k = 0;
      run = requestAnimationFrame(step);
    }

    cv.addEventListener("pointerdown", (e) => {
      if (done || run || e.button || !e.isPrimary) return;
      down = [e.clientX, e.clientY];
      moving = false;
    });
    cv.addEventListener("pointermove", (e) => {
      if (!down || done) return;
      const dx = Math.abs(e.clientX - down[0]), dy = Math.abs(e.clientY - down[1]);
      if (!moving) {
        // Up and down scrolls the page on a phone; anything else scratches
        if (Math.hypot(dx, dy) < 5 || (e.pointerType === "touch" && dy > dx && dy < 24)) return;
        moving = true;
        try { cv.setPointerCapture(e.pointerId); } catch (err) { /* the finger has already left */ }
      }
      rub(toCard(...down), toCard(e.clientX, e.clientY));
      down = [e.clientX, e.clientY];
      on.rub(e.clientX, e.clientY);
      if (clear / cells.length > 0.5) finish(e.clientX, e.clientY);
    });
    const lift = () => { if (moving) card.liftedAt = performance.now(); down = null; moving = false; };
    cv.addEventListener("pointerup", lift);
    cv.addEventListener("pointercancel", lift);

    draw();
    const redraw = () => { if (!touched) draw(); };
    if (document.fonts) document.fonts.load(FONT, "Scratch me").then(redraw, () => {});
    if ("ResizeObserver" in window) new ResizeObserver(() => { if (Math.abs(box.clientWidth - w) > 1) redraw(); }).observe(box);
    return card;
  };
}
