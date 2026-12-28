/* Reception invitation: fills the page from js/config.js and runs the opening, effects and buttons. */
(function () {
  "use strict";

  var R = window.RECEPTION || {};
  var doc = document.documentElement;
  var calm = doc.classList.contains("calm");
  var $ = function (s, el) { return (el || document).querySelector(s); };
  var $$ = function (s, el) { return Array.prototype.slice.call((el || document).querySelectorAll(s)); };
  var byId = function (id) { return document.getElementById(id); };
  var setText = function (id, v) { var el = byId(id); if (el && v) el.textContent = v; };
  var enc = encodeURIComponent;
  var wait = function (ms) { return new Promise(function (r) { setTimeout(r, ms); }); };

  /* ── Facts from the config ── */
  var TZ = "Asia/Kolkata";
  var fmt = function (o, locale) { return new Intl.DateTimeFormat(locale || "en-GB", Object.assign({ timeZone: TZ }, o)); };
  var couple = R.couple || { one: "Tanvi", two: "Vignesh" };
  var names = couple.one + " & " + couple.two;
  var start = new Date(R.date);
  var end = new Date(start.getTime() + (R.calendarHours || 4) * 36e5);
  var weekday = fmt({ weekday: "long" }).format(start);
  var dateLong = fmt({ day: "numeric", month: "long", year: "numeric" }).format(start);
  var fullDate = weekday + ", " + dateLong;
  var clock = fmt({ hour: "numeric", minute: "2-digit", hour12: true }, "en-US").format(start).replace(":00", "");
  var V = R.venue || {};
  var place = [V.name, V.city].filter(Boolean).join(", ");
  var pageUrl = R.url || (location.origin + location.pathname);
  var mapUrl = "https://www.google.com/maps/search/?api=1&query=" + enc(V.mapQuery || place);
  var timeText = R.timeText || clock;

  // Date parts in India time, e.g. 13 / 2 / 2027
  var parts = {};
  fmt({ day: "numeric", month: "numeric", year: "numeric" }).formatToParts(start).forEach(function (p) { parts[p.type] = +p.value; });
  var pad2 = function (n) { return (n < 10 ? "0" : "") + n; };

  /* ── Fill the page ── */
  setText("greeting", R.greeting);
  setText("concept", R.concept);
  setText("nOne", couple.one);
  setText("nTwo", couple.two);
  setText("vName", V.name);
  setText("vCity", V.city);
  if (V.address) { setText("vAddr", V.address); byId("vAddr").hidden = false; }
  setText("vDay", weekday);
  setText("vDate", dateLong);
  setText("vTime", timeText);
  byId("vMap").href = mapUrl;
  byId("dDir").href = mapUrl;
  setText("thanksText", R.thanks);
  setText("sigText", names);
  byId("signature").setAttribute("aria-label", "Signed, " + names);
  setText("closingMeta", pad2(parts.day) + " · " + pad2(parts.month) + " · " + parts.year + "  ·  " + (V.city || ""));
  $$("[data-mono=one]").forEach(function (t) { t.textContent = couple.one.charAt(0); });
  $$("[data-mono=two]").forEach(function (t) { t.textContent = couple.two.charAt(0); });

  if (V.photo) {
    var vp = byId("venuePhoto");
    vp.src = V.photo;
    vp.alt = V.name + ", " + (V.city || "");
    vp.hidden = false;
    byId("hall").style.display = "none";
    setText("venueCap", V.name);
    vp.onerror = function () { vp.hidden = true; byId("hall").style.display = ""; };
  }

  /* ── Gallery: frames built from the photo list ── */
  (function buildGallery() {
    var box = byId("frames");
    var list = Array.isArray(R.photos) && R.photos.length ? R.photos : ["", "", "", "", ""];
    var pattern = ["f-full", "f-left", "f-right", "f-wide", "f-full alt"];
    var interlude = $(".interlude", box);
    box.textContent = "";
    list.forEach(function (item, i) {
      var src = typeof item === "string" ? item : (item && item.src) || "";
      var alt = (item && item.alt) || "Photograph " + (i + 1) + " of " + names;
      var fig = document.createElement("figure");
      fig.className = "frame " + pattern[i % pattern.length];
      var mask = document.createElement("div");
      mask.className = "mask";
      var pz = document.createElement("div");
      pz.className = "pz";
      pz.setAttribute("data-parallax", fig.className.indexOf("f-full") > -1 ? "-0.07" : "-0.05");
      var ph = document.createElement("div");
      ph.className = "ph";
      ph.innerHTML = '<span class="ph-num"></span><span class="ph-cap">Photograph to come</span>';
      ph.firstChild.textContent = i + 1;
      ph.setAttribute("role", "img");
      ph.setAttribute("aria-label", "Placeholder for photograph " + (i + 1));
      if (src) {
        var img = new Image();
        img.alt = alt;
        img.decoding = "async";
        img.loading = "lazy";
        if (item.focus) img.style.objectPosition = item.focus;
        img.onerror = function () { pz.replaceChild(ph, img); };
        img.src = src;
        pz.appendChild(img);
      } else {
        pz.appendChild(ph);
      }
      mask.appendChild(pz);
      var cap = document.createElement("figcaption");
      cap.textContent = "N° " + pad2(i + 1);
      fig.appendChild(mask);
      fig.appendChild(cap);
      box.appendChild(fig);
      if (i === 2 && interlude && list.length > 3) box.appendChild(interlude);
    });
  })();

  /* ── Bead lights: strings that follow the arch in the hero, and a shallow V over the closing ── */
  var FALL = [1, 0.56, 0.82, 0.44, 0.94, 0.62, 0.76, 0.5];
  function hang(box, room, chain) {
    var w = box.clientWidth;
    var n = Math.max(12, Math.round(w / (w < 640 ? 17 : 26)));
    if (n % 2) n++; // an even count leaves the centre free
    // Reuse the strings already hanging, so a second pass adjusts them without restarting their entrance
    var used = 0;
    var next = function () { return box.children[used++] || box.appendChild(document.createElement("i")); };
    for (var i = 0; i <= n; i++) {
      var x = (i + 0.5) / (n + 1) * w;
      var side = Math.abs(i - n / 2);
      if (side < 1 && chain) continue;
      var el = next();
      el.className = "";
      el.style.setProperty("--x", (x / w * 100).toFixed(2) + "%");
      el.style.setProperty("--h", Math.max(14, room(x, w) * FALL[Math.round(side) % FALL.length]).toFixed(0) + "px");
      el.style.setProperty("--t", (0.2 + side / n * 1.1).toFixed(2) + "s");
    }
    if (chain > 0) { // the chandelier's chain, down to the point of the arch
      var c = next();
      c.className = "chain";
      c.style.setProperty("--x", "50%");
      c.style.setProperty("--h", chain + "px");
    }
    while (box.children.length > used) box.removeChild(box.lastChild);
  }
  function hangAll() {
    var hero = byId("top"), arch = $(".arch"), hs = byId("heroStrands");
    // Offsets ignore the scroll effect on the hero, so this is right at any scroll position.
    var top = byId("heroIn").offsetTop + arch.offsetTop;
    var r = arch.offsetWidth / 2, cx = hero.clientWidth / 2;
    var lamps = $$(".lantern", hero).filter(function (l) { return l.offsetWidth; });
    hang(hs, function (x) {
      var dx = Math.abs(x - cx);
      var y = dx < r ? top + r - Math.sqrt(r * r - dx * dx) - 26 : top + r * 0.9;
      lamps.forEach(function (l) {
        // Strings behind a lantern stop short of it
        if (Math.abs(x - l.offsetLeft) < l.offsetWidth * 0.8) y = Math.min(y, parseFloat(getComputedStyle(l).paddingTop) * 0.8);
      });
      return Math.min(y, hero.clientHeight * 0.4);
    }, Math.max(1, top - 14));
    hang(byId("closingStrands"), function (x, w) {
      return 34 + Math.pow(Math.abs(x - w / 2) / (w / 2), 1.5) * (w < 640 ? 150 : 210);
    }, 0);
  }
  hangAll();
  // Measure again whenever the hero or its arch changes size (rotation, fonts arriving, window resize)
  if ("ResizeObserver" in window) {
    var ro = new ResizeObserver(hangAll);
    ro.observe(byId("top"));
    ro.observe($(".arch"));
  } else {
    window.addEventListener("resize", hangAll);
    window.addEventListener("load", hangAll);
  }
  // Lights flicker and sway only while they are on screen
  if (!calm && "IntersectionObserver" in window) {
    var decorIo = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) { e.target.classList.toggle("on", e.isIntersecting); });
    });
    $$("[data-decor]").forEach(function (el) { decorIo.observe(el); });
  }

  /* ── Reveal on scroll ── */
  var closing = byId("closing");
  var revealEls = $$(".reveal, .frame").concat(closing);
  function show(el) {
    el.classList.add("in");
    if (el.classList.contains("closing-mono")) el.classList.add("draw");
    if (el === closing) byId("closingStrands").classList.add("in");
  }
  if (calm || !("IntersectionObserver" in window)) {
    revealEls.forEach(show);
  } else {
    var arrive = function (entries, seen) {
      entries.forEach(function (e) {
        if (e.isIntersecting) { show(e.target); seen.unobserve(e.target); }
      });
    };
    var io = new IntersectionObserver(arrive, { rootMargin: "0px 0px -10% 0px", threshold: 0.12 });
    // The closing doesn't wait: each line appears as soon as its edge is on screen. Only the signature
    // holds on until it can be seen writing itself.
    var soon = new IntersectionObserver(arrive);
    revealEls.forEach(function (el) { (closing.contains(el) && el.id !== "signature" ? soon : io).observe(el); });
  }

  /* ── Countdown to the start, in India Standard Time ── */
  var countSec = byId("countdown");
  var cEls = ["cD", "cH", "cM", "cS"].map(byId);
  function tick() {
    var now = Date.now();
    var ms = start.getTime() - now;
    if (ms <= 0) {
      countSec.classList.add("over");
      byId("countTitle").textContent = now < end.getTime() ? "The celebration is underway" : "Thank you for celebrating with us";
      return false;
    }
    var v = [Math.floor(ms / 864e5), Math.floor(ms / 36e5) % 24, Math.floor(ms / 6e4) % 60, Math.floor(ms / 1e3) % 60];
    v.forEach(function (n, i) {
      var t = pad2(n);
      var el = cEls[i];
      if (el.textContent === t) return;
      el.textContent = t;
      if (!calm) { el.classList.remove("tick"); void el.offsetWidth; el.classList.add("tick"); }
    });
    byId("count").setAttribute("aria-label", v[0] + " days, " + v[1] + " hours and " + v[2] + " minutes until the reception");
    return true;
  }
  if (tick()) {
    var timer = setInterval(function () { if (!tick()) clearInterval(timer); }, 1000);
  }

  /* ── Floating gold dust ── */
  var dust = (function () {
    var c = byId("dust");
    if (calm || !c.getContext) { c.style.display = "none"; return { start: function () {} }; }
    var x = c.getContext("2d");
    var w = 0, h = 0, dpr = 1, P = [], raf = 0, last = 0, running = false;
    var sprite = document.createElement("canvas");
    sprite.width = sprite.height = 32;
    var sx = sprite.getContext("2d");
    var g = sx.createRadialGradient(16, 16, 0, 16, 16, 16);
    g.addColorStop(0, "rgba(255,240,205,1)");
    g.addColorStop(0.25, "rgba(214,183,125,.85)");
    g.addColorStop(1, "rgba(214,183,125,0)");
    sx.fillStyle = g;
    sx.fillRect(0, 0, 32, 32);

    function size() {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      w = window.innerWidth; h = window.innerHeight;
      c.width = Math.round(w * dpr); c.height = Math.round(h * dpr);
      x.setTransform(dpr, 0, 0, dpr, 0, 0);
    }
    function spawn(p, anywhere) {
      p.x = Math.random() * w;
      p.y = anywhere ? Math.random() * h : h + 10;
      p.r = 0.5 + Math.random() * 1.5;
      p.vy = 6 + Math.random() * 14;          // px per second, upward
      p.sway = Math.random() * Math.PI * 2;
      p.sp = 0.2 + Math.random() * 0.5;
      p.a = 0.18 + Math.random() * 0.5;
      p.tw = Math.random() * Math.PI * 2;
      return p;
    }
    function frame(t) {
      raf = requestAnimationFrame(frame);
      var dt = Math.min(0.05, (t - (last || t)) / 1000);
      last = t;
      x.clearRect(0, 0, w, h);
      for (var i = 0; i < P.length; i++) {
        var p = P[i];
        p.y -= p.vy * dt;
        p.x += Math.sin(p.sway + t / 1000 * p.sp) * 6 * dt;
        if (p.y < -12) spawn(p, false);
        x.globalAlpha = p.a * (0.55 + 0.45 * Math.sin(t / 900 + p.tw));
        var s = p.r * 7;
        x.drawImage(sprite, p.x - s / 2, p.y - s / 2, s, s);
      }
    }
    function go() { if (!running && !document.hidden) { running = true; last = 0; raf = requestAnimationFrame(frame); } }
    function stop() { running = false; cancelAnimationFrame(raf); }
    var lastW = 0;
    window.addEventListener("resize", function () {
      // Mobile browsers resize the height while scrolling: only redo the canvas when it matters.
      if (Math.abs(window.innerWidth - lastW) > 2 || Math.abs(window.innerHeight - h) > 120) { size(); lastW = w; }
    });
    document.addEventListener("visibilitychange", function () { if (document.hidden) stop(); else if (P.length) go(); });
    return {
      start: function () {
        if (P.length) return;
        size(); lastW = w;
        var n = w < 600 ? 30 : 56;
        for (var i = 0; i < n; i++) P.push(spawn({}, true));
        c.style.opacity = "0";
        c.style.transition = "opacity 2.4s ease";
        go();
        requestAnimationFrame(function () { c.style.opacity = ".85"; });
      }
    };
  })();

  /* ── Overlapping sections: as one leaves, it slows down and fades while the next slides over it.
        The hero does the same, below. ── */
  var leaving = calm ? [] : $$(".sec-in").map(function (inner) {
    var edge = document.createElement("i");
    edge.className = "sec-edge";
    edge.setAttribute("aria-hidden", "true");
    inner.parentElement.appendChild(edge);
    return { sec: inner.parentElement, inner: inner, edge: edge, moved: false };
  });
  function overlap(vh) {
    leaving.forEach(function (p) {
      var r = p.sec.getBoundingClientRect();
      if (r.bottom < 0) return;
      // It starts once the section has been read: its top is off the screen and its end is well up the screen
      var line = vh * 0.8;
      var gone = Math.max(0, Math.min(-r.top, line - r.bottom));
      if (!gone && !p.moved) return;
      p.moved = gone > 0;
      var part = gone / Math.min(r.height, line);
      p.inner.style.transform = gone ? "translate3d(0," + (gone * 0.34).toFixed(1) + "px,0)" : "";
      p.inner.style.opacity = gone ? Math.max(0, 1 - part / 0.95).toFixed(3) : "";
      p.edge.style.opacity = Math.min(1, part * 5).toFixed(3);
    });
  }

  /* ── Slow parallax ── */
  var heroIn = byId("heroIn");
  var pxEls = $$("[data-parallax]");
  var ticking = false;
  function parallax() {
    ticking = false;
    var vh = window.innerHeight;
    var y = window.pageYOffset || doc.scrollTop;
    if (y < vh * 1.3) {
      heroIn.style.transform = "translate3d(0," + (y * 0.24).toFixed(1) + "px,0)";
      heroIn.style.opacity = String(Math.max(0, 1 - y / (vh * 0.9)).toFixed(3));
    }
    overlap(vh);
    for (var i = 0; i < pxEls.length; i++) {
      var el = pxEls[i];
      var host = el.parentElement;
      var r = host.getBoundingClientRect();
      if (r.bottom < -80 || r.top > vh + 80) continue;
      var off = (r.top + r.height / 2 - vh / 2) * parseFloat(el.getAttribute("data-parallax"));
      var lim = r.height * 0.065;
      off = Math.max(-lim, Math.min(lim, off));
      el.style.transform = "translate3d(0," + off.toFixed(1) + "px,0)";
    }
  }
  if (!calm) {
    window.addEventListener("scroll", function () { if (!ticking) { ticking = true; requestAnimationFrame(parallax); } }, { passive: true });
    window.addEventListener("resize", parallax);
    parallax();
  }

  /* ── Tap effects: gold sparks, drifting petals and a ring of light wherever a guest taps ── */
  var fx = (function () {
    var none = function () {};
    var c = byId("fx");
    if (calm || !c || !c.getContext) { if (c) c.style.display = "none"; return { tap: none, fountain: none, firework: none }; }
    var x = c.getContext("2d");
    var P = [], raf = 0, last = 0, w = 0, h = 0;
    var TAU = Math.PI * 2, MAX = 260;
    var rand = function (a, b) { return a + Math.random() * (b - a); };
    function canvas(size, draw) {
      var k = document.createElement("canvas");
      k.width = k.height = size;
      draw(k.getContext("2d"), size);
      return k;
    }
    var sparks = ["255,236,190", "240,198,124", "244,190,190"].map(function (rgb) {
      return canvas(32, function (g) {
        var r = g.createRadialGradient(16, 16, 0, 16, 16, 16);
        r.addColorStop(0, "rgba(255,253,246,1)");
        r.addColorStop(0.22, "rgba(" + rgb + ",.95)");
        r.addColorStop(1, "rgba(" + rgb + ",0)");
        g.fillStyle = r;
        g.fillRect(0, 0, 32, 32);
      });
    });
    var petals = [["#f6dccf", "#d99a96"], ["#d98a98", "#8d3f57"], ["#b9566f", "#6a2540"], ["#f3dcae", "#c79f5c"]].map(function (pair) {
      return canvas(48, function (g) {
        var r = g.createLinearGradient(0, 4, 0, 44);
        r.addColorStop(0, pair[0]);
        r.addColorStop(1, pair[1]);
        g.fillStyle = r;
        g.beginPath();
        g.moveTo(24, 45);
        g.bezierCurveTo(4, 34, 6, 8, 19, 4);
        g.quadraticCurveTo(24, 10, 29, 4);
        g.bezierCurveTo(42, 8, 44, 34, 24, 45);
        g.fill();
      });
    });
    function size() {
      var dpr = Math.min(window.devicePixelRatio || 1, 2);
      w = c.clientWidth; h = c.clientHeight;
      c.width = Math.round(w * dpr); c.height = Math.round(h * dpr);
      x.setTransform(dpr, 0, 0, dpr, 0, 0);
    }
    // Petals may still be falling when the phone is turned or the window changes size
    window.addEventListener("resize", function () { if (raf) size(); });
    function add(p) { if (P.length < MAX) { p.t = -(p.wait || 0); P.push(p); } }
    function go() {
      if (raf) return;
      if (c.clientWidth !== w || c.clientHeight !== h) size();
      last = 0;
      raf = requestAnimationFrame(frame);
    }
    function frame(now) {
      var dt = Math.min(0.04, (now - (last || now)) / 1000);
      last = now;
      x.clearRect(0, 0, w, h);
      for (var i = P.length - 1; i >= 0; i--) {
        var p = P[i];
        p.t += dt;
        if (p.t < 0) continue;
        var k = p.t / p.life;
        if (k >= 1) { P.splice(i, 1); continue; }
        if (p.kind === "ring") {
          x.globalAlpha = (1 - k) * 0.8;
          x.strokeStyle = "#E8CF97";
          x.lineWidth = 1.6 * (1 - k) + 0.3;
          x.beginPath();
          x.arc(p.x, p.y, p.r * (1 - Math.pow(1 - k, 3)), 0, TAU);
          x.stroke();
          continue;
        }
        var drag = Math.pow(p.drag, dt * 60);
        p.vx *= drag;
        if (p.fall) { // thrown wide: rises freely, then drifts down no faster than p.fall
          p.vy = Math.min(p.vy + p.g * dt, p.fall);
          if (p.y > h + 30 || p.x < -40 || p.x > w + 40) { P.splice(i, 1); continue; }
        } else p.vy = p.vy * drag + p.g * dt;
        p.x += p.vx * dt; p.y += p.vy * dt;
        if (p.kind === "petal") {
          p.x += Math.sin(p.sway + p.t * 3) * 22 * dt;
          p.a += p.va * dt;
          x.globalAlpha = k > 0.65 ? (1 - k) / 0.35 : 1;
          x.save();
          x.translate(p.x, p.y);
          x.rotate(p.a);
          x.scale(Math.cos(p.sway + p.t * p.flip), 1);
          x.drawImage(p.img, -p.r, -p.r, p.r * 2, p.r * 2);
          x.restore();
        } else {
          var s = p.r * (1 - k * 0.5) * 2;
          x.globalAlpha = Math.min(1, (1 - k) * 1.6) * (0.7 + 0.3 * Math.sin(p.t * 28 + p.sway));
          x.drawImage(p.img, p.x - s / 2, p.y - s / 2, s, s);
        }
      }
      x.globalAlpha = 1;
      if (P.length) raf = requestAnimationFrame(frame);
      else { raf = 0; x.clearRect(0, 0, w, h); }
    }
    function spark(px, py, a, v, o) {
      add(Object.assign({ kind: "spark", x: px, y: py, vx: Math.cos(a) * v, vy: Math.sin(a) * v, g: 150, drag: 0.94, r: rand(3, 7), life: rand(0.5, 1), sway: rand(0, TAU), img: sparks[Math.floor(rand(0, 3))] }, o));
    }
    function petal(px, py, a, v, o) {
      add(Object.assign({ kind: "petal", x: px, y: py, vx: Math.cos(a) * v, vy: Math.sin(a) * v, g: 95, drag: 0.955, r: rand(5, 9), life: rand(1.3, 2.2), a: rand(0, TAU), va: rand(-3, 3), flip: rand(2, 6), sway: rand(0, TAU), img: petals[Math.floor(rand(0, 4))] }, o));
    }
    // Petals flung in every direction, the same throw as on the wedding invitation
    function fling(px, py, n, o) {
      for (var i = 0; i < n; i++) {
        var a = rand(0, TAU), v = rand(120, 540);
        petal(px, py, a, 0, Object.assign({ vx: Math.cos(a) * v, vy: Math.sin(a) * v - 240, g: 144, drag: 0.985, fall: rand(135, 185), life: rand(4, 6) }, o));
      }
    }
    return {
      tap: function (px, py) {
        var i;
        add({ kind: "ring", x: px, y: py, r: 34, life: 0.6 });
        for (i = 0; i < 10; i++) spark(px, py, (i / 10) * TAU + rand(-0.2, 0.2), rand(70, 210));
        fling(px, py, 16);
        go();
      },
      // Out of the card as its doors part
      fountain: function (px, py, spread) {
        var i;
        for (i = 0; i < 46; i++) spark(px + rand(-spread, spread), py, rand(-2.5, -0.64), rand(180, 620), { life: rand(0.8, 1.7), g: 260, wait: rand(0, 0.5), r: rand(4, 9) });
        for (i = 0; i < 40; i++) fling(px + rand(-spread, spread), py, 1, { wait: rand(0, 0.6), r: rand(6, 11) });
        go();
      },
      // Over the hall
      firework: function (px, py, delay) {
        var n = 26, hue = sparks[Math.floor(rand(0, 3))], v = rand(120, 170);
        for (var i = 0; i < n; i++) spark(px, py, (i / n) * TAU, i % 2 ? v : v * 0.6, { wait: delay, life: rand(0.9, 1.4), g: 60, r: rand(4, 7), img: i % 2 ? hue : sparks[0] });
        go();
      }
    };
  })();

  // A tap is a press that didn't turn into a scroll
  (function taps() {
    var down = null;
    function press(target) {
      var hit = target && target.closest && target.closest("a, button");
      if (!hit || calm) return;
      hit.classList.remove("tapped");
      void hit.offsetWidth;
      hit.classList.add("tapped");
      setTimeout(function () { hit.classList.remove("tapped"); }, 800);
    }
    if (window.PointerEvent) {
      document.addEventListener("pointerdown", function (e) { down = e.isPrimary && !e.button ? { x: e.clientX, y: e.clientY, t: Date.now() } : null; }, { passive: true });
      document.addEventListener("pointercancel", function () { down = null; }, { passive: true });
      document.addEventListener("pointerup", function (e) {
        if (!down || Math.abs(e.clientX - down.x) > 12 || Math.abs(e.clientY - down.y) > 12 || Date.now() - down.t > 700) { down = null; return; }
        down = null;
        fx.tap(e.clientX, e.clientY);
        press(e.target);
      }, { passive: true });
    }
    document.addEventListener("click", function (e) {
      if (window.PointerEvent && e.detail !== 0) return; // already handled above; the rest are keyboard presses
      var r = e.target.getBoundingClientRect();
      fx.tap(e.detail ? e.clientX : r.left + r.width / 2, e.detail ? e.clientY : r.top + r.height / 2);
      press(e.target);
    });
  })();

  /* ── Two small sounds, in the key of the music: a chime when a photograph turns to colour,
        and a breath of silk under three slow notes as the screens part ── */
  var sounds = (function () {
    var ac = null;
    function wake() {
      var AC = window.AudioContext || window.webkitAudioContext;
      if (!ac && AC) ac = new AC();
      if (ac && ac.state !== "running") { var p = ac.resume(); if (p && p.catch) p.catch(function () {}); }
      return ac;
    }
    // Each note: pitch, start, loudness, length
    function play(notes, from, attack) {
      notes.forEach(function (n) {
        var o = ac.createOscillator(), g = ac.createGain(), t = from + n[1];
        o.type = "sine";
        o.frequency.value = n[0];
        g.gain.setValueAtTime(0.0001, t);
        g.gain.linearRampToValueAtTime(n[2], t + attack);
        g.gain.exponentialRampToValueAtTime(0.0001, t + n[3]);
        o.connect(g);
        g.connect(ac.destination);
        o.start(t);
        o.stop(t + n[3] + 0.05);
      });
    }
    // Filtered noise that swells and fades with the curtains
    function silk(from, length) {
      var buf = ac.createBuffer(1, Math.ceil(ac.sampleRate * length), ac.sampleRate), d = buf.getChannelData(0);
      for (var i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
      var s = ac.createBufferSource(), f = ac.createBiquadFilter(), g = ac.createGain();
      s.buffer = buf;
      f.type = "bandpass";
      f.Q.value = 0.7;
      f.frequency.setValueAtTime(420, from);
      f.frequency.linearRampToValueAtTime(1500, from + length * 0.45);
      f.frequency.linearRampToValueAtTime(500, from + length);
      g.gain.setValueAtTime(0, from);
      g.gain.linearRampToValueAtTime(0.05, from + length * 0.42);
      g.gain.linearRampToValueAtTime(0, from + length);
      s.connect(f);
      f.connect(g);
      g.connect(ac.destination);
      s.start(from);
    }
    return {
      photo: function () {
        if (wake()) play([[880, 0, 0.05, 0.9], [1174.7, 0.11, 0.045, 1.2], [1480, 0.22, 0.035, 1.6]], ac.currentTime + 0.02, 0.012);
      },
      // Starts when the doors move, this many seconds from now. A phone can take a moment to wake its
      // speaker, so whatever that uses up is taken off the sound and it still ends with the doors.
      screens: function (delay) {
        var asked = Date.now();
        if (!wake()) return;
        var begin = function () {
          var late = (Date.now() - asked) / 1000 - delay;
          var length = 2.2 - Math.max(0, late), pace = length / 2.2;
          if (length < 0.7) return;
          var t = ac.currentTime + 0.02 + Math.max(0, -late);
          silk(t, length);
          play([[587.3, 0.1 * pace, 0.04, 2 * pace], [880, 0.45 * pace, 0.034, 2.2 * pace], [1174.7, 0.8 * pace, 0.026, 2.6 * pace]], t, 0.05);
        };
        var p = ac.state === "running" ? null : ac.resume();
        if (p && p.then) p.then(begin, function () {}); else begin();
      }
    };
  })();

  // Photographs turn to colour and back. A tapping hand on the first one says so, until a guest has tried it.
  (function colour() {
    var hint = [];
    function drop() {
      hint.splice(0).forEach(function (el) {
        el.classList.add("done");
        setTimeout(function () { if (el.parentNode) el.parentNode.removeChild(el); }, 700);
      });
    }
    function piece(cls, html) {
      var el = document.createElement("div");
      el.className = cls;
      el.setAttribute("aria-hidden", "true");
      el.innerHTML = html;
      hint.push(el);
      return el;
    }
    $$(".frame").forEach(function (f, i) {
      var img = $("img", f), mask = $(".mask", f);
      if (!img) return;
      if (i === 0) {
        mask.appendChild(piece("tap-shade", ""));
        // Outside the mask, so it is in full view and tapping while the photograph is still opening
        f.insertBefore(piece("tap-hint", '<div class="tap-in"><i class="tap-ring"></i><i class="tap-ring b"></i><svg class="tap-hand" viewBox="0 0 52 52" width="64" height="64">' +
          '<path d="M18 31V11a3 3 0 0 1 6 0v11.2a3 3 0 0 1 6 1.2v1.4a3 3 0 0 1 6 1.4v1.3a2.8 2.8 0 0 1 5.6 1V33c0 7-5 12-12 12h-3c-5 0-8-2-10.5-5.4L9.9 31.4a3 3 0 0 1 4.8-3.6z"/><path class="tap-lines" d="M24 22v7M30 24v5.5M36 26v4.5"/></svg></div>'), mask.nextSibling);
        img.addEventListener("error", drop);
      }
      mask.addEventListener("click", function () {
        if (f.classList.toggle("colour")) sounds.photo();
        drop();
      });
    });
  })();
  // Fireworks over the hall
  if (!V.photo) {
    $(".venue-frame").addEventListener("click", function () {
      var r = this.getBoundingClientRect();
      [[0.3, 0.24], [0.68, 0.2], [0.5, 0.12]].forEach(function (p, i) {
        fx.firework(r.left + r.width * p[0], r.top + r.height * p[1], 0.12 + i * 0.28);
      });
    });
  }

  /* ── Opening: the card's doors part together with the velvet curtains, each time the page loads ── */
  var curtain = byId("curtain");
  // After a reload the browser may bring back the old place on the page, sometimes late:
  // keep to the top while the card is closed
  function hold() { if (window.pageYOffset) window.scrollTo(0, 0); }
  function reveal() {
    window.removeEventListener("scroll", hold);
    doc.classList.add("revealed");
  }
  function afterIntro() {
    doc.classList.remove("intro");
    if (curtain && curtain.parentNode) curtain.parentNode.removeChild(curtain);
    if ("scrollRestoration" in history) history.scrollRestoration = "auto";
    dust.start();
  }
  if (doc.classList.contains("intro") && curtain) {
    var stage = 0, autoOpen = 0;
    window.addEventListener("scroll", hold);
    hold();
    var openCard = function (byGuest) {
      if (stage) return;
      stage = 1;
      clearTimeout(autoOpen);
      // Browsers allow sound only after a tap or a key, so a card that opens by itself stays silent
      if (byGuest) sounds.screens(calm ? 0 : 0.55);
      curtain.classList.add("ready", "open");
      if (calm) {
        curtain.classList.add("opening");
        setTimeout(reveal, 300);
        setTimeout(finish, 700);
        return;
      }
      // First the seal gives way and light shows along the seam (.open), then the doors and
      // the curtains move as one (.opening; both run for --part in reception.css)
      setTimeout(function () {
        if (stage === 2) return;
        curtain.classList.add("opening");
        var r = byId("card").getBoundingClientRect();
        fx.fountain(r.left + r.width / 2, r.top + r.height * 0.474, r.width * 0.12);
        reveal(); // here, while the doors are barely moving, so the work doesn't make them stutter
      }, 620);
      setTimeout(finish, 3200);
    };
    var finish = function () {
      if (stage === 2) return;
      stage = 2;
      clearTimeout(autoOpen);
      reveal();
      afterIntro();
      document.removeEventListener("keydown", onKey);
    };
    var onKey = function (e) {
      if (e.key === "Escape") finish();
      else if (e.key === "Enter" || e.key === " ") {
        if (document.activeElement !== byId("card")) { e.preventDefault(); openCard(true); }
      }
    };
    // Show the card once its pictures and the lettering are ready, without waiting too long on a slow line
    var ready = $$("img", curtain).map(function (i) { return i.decode ? i.decode().catch(function () {}) : null; });
    if (document.fonts && document.fonts.ready) ready.push(document.fonts.ready);
    Promise.race([Promise.all(ready), wait(2500)]).then(function () {
      if (stage) return;
      curtain.classList.add("ready");
      autoOpen = setTimeout(function () { openCard(false); }, calm ? 3000 : 9000); // opens by itself if nobody taps
    });
    curtain.addEventListener("click", function () { openCard(true); });
    document.addEventListener("keydown", onKey);
  } else {
    afterIntro();
    // Two frames so the hidden state paints first; the timer covers pages opened in the background.
    requestAnimationFrame(function () { requestAnimationFrame(reveal); });
    setTimeout(reveal, 120);
  }
  byId("again").addEventListener("click", function () {
    setTimeout(function () { location.assign(location.pathname + location.search); }, calm ? 0 : 350);
  });

  /* ── Sheet: calendar and share choices ── */
  var sheet = byId("sheet");
  var sheetList = byId("sheetList");
  var lastFocus = null;
  function openSheet(title, items) {
    setText("sheetTitle", title);
    sheetList.textContent = "";
    items.forEach(function (it) {
      var el = document.createElement(it.href ? "a" : "button");
      if (it.href) {
        el.href = it.href;
        if (it.blank) { el.target = "_blank"; el.rel = "noopener"; }
        if (it.download) el.setAttribute("download", it.download);
      } else {
        el.type = "button";
      }
      el.innerHTML = "<span><b></b><small></small></span><i aria-hidden=\"true\">→</i>";
      el.querySelector("b").textContent = it.label;
      el.querySelector("small").textContent = it.note || "";
      el.addEventListener("click", function () {
        if (it.action) it.action();
        setTimeout(closeSheet, 150);
      });
      sheetList.appendChild(el);
    });
    lastFocus = document.activeElement;
    sheet.hidden = false;
    void sheet.offsetWidth;
    sheet.classList.add("show");
    var first = sheetList.firstElementChild;
    if (first) first.focus({ preventScroll: true });
  }
  function closeSheet() {
    if (sheet.hidden) return;
    sheet.classList.remove("show");
    setTimeout(function () { sheet.hidden = true; }, calm ? 0 : 450);
    if (lastFocus && lastFocus.focus) lastFocus.focus({ preventScroll: true });
  }
  $$("[data-close]", sheet).forEach(function (b) { b.addEventListener("click", closeSheet); });
  document.addEventListener("keydown", function (e) { if (e.key === "Escape") closeSheet(); });

  /* Save the date */
  var stamp = function (d) { return d.toISOString().replace(/[-:]|\.\d{3}/g, ""); };
  var calTitle = names + " · Wedding Reception";
  var gcal = "https://calendar.google.com/calendar/render?action=TEMPLATE" +
    "&text=" + enc(calTitle) +
    "&dates=" + stamp(start) + "/" + stamp(end) +
    "&details=" + enc((R.concept ? R.concept + ". " : "") + timeText + ".\nInvitation: " + pageUrl) +
    "&location=" + enc([V.name, V.address, V.city].filter(Boolean).join(", "));
  $$("[data-calendar]").forEach(function (a) {
    a.addEventListener("click", function (e) {
      e.preventDefault();
      openSheet("Save the date", [
        { label: "Google Calendar", note: "Opens in Google Calendar", href: gcal, blank: true },
        { label: "Apple or Outlook", note: "Downloads a calendar file", href: "reception.ics", download: "Tanvi-Vignesh-Reception.ics" }
      ]);
    });
  });

  /* Share */
  var toastTimer = 0;
  function toast(msg) {
    var t = byId("toast");
    t.textContent = msg;
    t.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { t.classList.remove("show"); }, 2600);
  }
  function copyLink() {
    var done = function () { toast("Link copied"); };
    var fallback = function () {
      var ta = document.createElement("textarea");
      ta.value = pageUrl;
      ta.setAttribute("readonly", "");
      ta.style.position = "fixed"; ta.style.top = "0"; ta.style.opacity = "0";
      document.body.appendChild(ta);
      ta.select();
      var ok = false;
      try { ok = document.execCommand("copy"); } catch (e) { ok = false; }
      document.body.removeChild(ta);
      toast(ok ? "Link copied" : "Copy the link from the address bar");
    };
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(pageUrl).then(done, fallback);
    else fallback();
  }
  var shareText = "You're invited to the wedding reception of " + names + " on " + fullDate + ", " + timeText + ", at " + place + ".";
  byId("dShare").addEventListener("click", function () {
    var sheetShare = function () {
      openSheet("Share the invitation", [
        { label: "WhatsApp", note: "Send the invitation in a chat", href: "https://wa.me/?text=" + enc(shareText + "\n" + pageUrl), blank: true },
        { label: "Copy link", note: pageUrl.replace(/^https?:\/\//, ""), action: copyLink }
      ]);
    };
    if (navigator.share) {
      navigator.share({ title: calTitle, text: shareText, url: pageUrl }).catch(function (err) {
        if (!err || err.name !== "AbortError") sheetShare();
      });
    } else {
      sheetShare();
    }
  });

  /* ── Bottom bar: appears once the hero scrolls away ── */
  var dock = byId("dock");
  if ("IntersectionObserver" in window) {
    new IntersectionObserver(function (entries) {
      dock.classList.toggle("show", entries[0].intersectionRatio < 0.55);
    }, { threshold: [0, 0.55, 1] }).observe(byId("top"));
  } else {
    dock.classList.add("show");
  }

  /* ── Music: silent until a guest taps the button, which turns it on and off ── */
  var music = (function () {
    var audio = null, on = false, fading = 0;
    function ready() { // nothing is downloaded until the music is wanted
      if (audio) return;
      audio = new Audio();
      audio.loop = true;
      audio.preload = "auto";
      audio.src = R.music;
    }
    function play() {
      ready();
      clearInterval(fading);
      audio.volume = 0.85;
      return audio.play().then(function () { return on; });
    }
    function pause() {
      clearInterval(fading);
      fading = setInterval(function () {
        var v = audio.volume - 0.07;
        if (v > 0.05 && !document.hidden) { audio.volume = v; if (audio.volume <= v + 0.01) return; } // iPhones keep their own volume: just stop
        clearInterval(fading);
        audio.pause();
      }, 40);
    }
    function set(want) {
      if (want === on) return Promise.resolve(on);
      on = want;
      if (!on) { pause(); return Promise.resolve(false); }
      return play().catch(function () { on = false; return false; });
    }
    return {
      set: set,
      isOn: function () { return on; },
      hide: function () { if (on) { clearInterval(fading); audio.pause(); } },
      back: function () { if (on) play().catch(function () {}); }
    };
  })();
  var mBtn = byId("music");
  mBtn.hidden = !R.music;
  function showMusic(playing) {
    mBtn.setAttribute("aria-pressed", String(playing));
    mBtn.setAttribute("aria-label", playing ? "Pause music" : "Play music");
  }
  mBtn.addEventListener("click", function () {
    music.set(!music.isOn()).then(showMusic);
  });
  document.addEventListener("visibilitychange", function () { if (document.hidden) music.hide(); else music.back(); });
})();
