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
  function roman(n) {
    var map = [[1000, "M"], [900, "CM"], [500, "D"], [400, "CD"], [100, "C"], [90, "XC"], [50, "L"], [40, "XL"], [10, "X"], [9, "IX"], [5, "V"], [4, "IV"], [1, "I"]];
    var out = "";
    map.forEach(function (m) { while (n >= m[0]) { out += m[1]; n -= m[0]; } });
    return out;
  }
  var pad2 = function (n) { return (n < 10 ? "0" : "") + n; };

  /* ── Fill the page ── */
  setText("concept", R.concept);
  setText("nOne", couple.one);
  setText("nTwo", couple.two);
  setText("hDay", weekday);
  setText("hDate", dateLong);
  setText("hTime", timeText);
  setText("countNote", fullDate + "\n" + clock + ", India Standard Time");
  setText("vName", V.name);
  setText("vCity", V.city);
  if (V.address) { setText("vAddr", V.address); byId("vAddr").hidden = false; }
  setText("vDate", fullDate);
  setText("vTime", timeText);
  byId("vMap").href = mapUrl;
  byId("dDir").href = mapUrl;
  setText("noteText", R.message);
  setText("noteFrom", names);
  setText("thanksText", R.thanks);
  setText("sigText", names);
  byId("signature").setAttribute("aria-label", "Signed, " + names);
  setText("closingMeta", pad2(parts.day) + " · " + pad2(parts.month) + " · " + parts.year + "  ·  " + (V.city || ""));
  $$("[data-mono=one]").forEach(function (t) { t.textContent = couple.one.charAt(0); });
  $$("[data-mono=two]").forEach(function (t) { t.textContent = couple.two.charAt(0); });
  $$("[data-roman]").forEach(function (t) { t.textContent = roman(parts.day) + " · " + roman(parts.month) + " · " + roman(parts.year); });
  if (R.weddingLink) byId("toWedding").href = R.weddingLink;
  else byId("toWedding").hidden = true;

  if (V.photo) {
    var vp = byId("venuePhoto");
    vp.src = V.photo;
    vp.alt = V.name + ", " + (V.city || "");
    vp.hidden = false;
    byId("palace").style.display = "none";
    setText("venueCap", V.name);
    vp.onerror = function () { vp.hidden = true; byId("palace").style.display = ""; };
  }

  /* ── Personal greeting: …/reception/?to=Priya ── */
  var guest = "";
  try {
    var q = new URLSearchParams(location.search);
    guest = (q.get("to") || q.get("guest") || "").replace(/[<>{}]/g, "").replace(/\s+/g, " ").trim().slice(0, 48);
  } catch (e) { /* very old browser: no greeting */ }
  if (guest) {
    $("#guest span").textContent = guest;
    byId("guest").hidden = false;
    var cg = byId("curtainGuest");
    cg.textContent = "Dear " + guest;
    cg.hidden = false;
    byId("gbName").value = guest;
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
      ph.firstChild.textContent = roman(i + 1);
      ph.setAttribute("role", "img");
      ph.setAttribute("aria-label", "Placeholder for photograph " + (i + 1));
      if (src) {
        var img = new Image();
        img.alt = alt;
        img.decoding = "async";
        img.loading = i === 0 ? "eager" : "lazy";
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

  /* ── Reveal on scroll ── */
  var revealEls = $$(".reveal, .frame");
  function show(el) {
    el.classList.add("in");
    if (el.classList.contains("closing-mono")) el.classList.add("draw");
  }
  if (calm || !("IntersectionObserver" in window)) {
    revealEls.forEach(show);
  } else {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) { show(e.target); io.unobserve(e.target); }
      });
    }, { rootMargin: "0px 0px -10% 0px", threshold: 0.12 });
    revealEls.forEach(function (el) { io.observe(el); });
  }
  // Stagger the venue drawing
  $$(".palace g path").forEach(function (p, i) { p.style.setProperty("--i", (i * 0.07).toFixed(2) + "s"); });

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

  /* ── Opening: curtain and monogram, once per device ── */
  var curtain = byId("curtain");
  var INTRO_KEY = "tv-reception-intro";
  function reveal() { doc.classList.add("revealed"); }
  function afterIntro() {
    doc.classList.remove("intro");
    doc.classList.add("no-intro");
    if (curtain && curtain.parentNode) curtain.parentNode.removeChild(curtain);
    dust.start();
  }
  if (doc.classList.contains("intro") && curtain) {
    try { localStorage.setItem(INTRO_KEY, "1"); } catch (e) { /* private mode: it may play again */ }
    var stage = 0, autoOpen = 0;
    var openCurtain = function () {
      if (stage) return;
      stage = 1;
      clearTimeout(autoOpen);
      curtain.classList.add("opening");
      setTimeout(reveal, calm ? 300 : 1000);
      setTimeout(finish, calm ? 700 : 2700);
    };
    var finish = function () {
      if (stage === 2) return;
      stage = 2;
      reveal();
      afterIntro();
      document.removeEventListener("keydown", onKey);
    };
    var onKey = function (e) {
      if (e.key === "Escape") finish();
      else if (e.key === "Enter" || e.key === " ") { if (document.activeElement !== byId("skip")) { e.preventDefault(); openCurtain(); } }
    };
    var fonts = document.fonts && document.fonts.ready ? Promise.race([document.fonts.ready, wait(900)]) : wait(300);
    fonts.then(function () {
      if (stage) return;
      curtain.classList.add("draw");
      autoOpen = setTimeout(openCurtain, calm ? 1600 : 3700);
    });
    curtain.addEventListener("click", function (e) {
      if (e.target.closest && e.target.closest("#skip")) return;
      openCurtain();
    });
    byId("skip").addEventListener("click", function (e) { e.stopPropagation(); finish(); });
    document.addEventListener("keydown", onKey);
  } else {
    afterIntro();
    // Two frames so the hidden state paints first; the timer covers pages opened in the background.
    requestAnimationFrame(function () { requestAnimationFrame(reveal); });
    setTimeout(reveal, 120);
  }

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

  /* ── Bottom bar: appears once the hero scrolls away, steps aside for the keyboard ── */
  var dock = byId("dock");
  if ("IntersectionObserver" in window) {
    new IntersectionObserver(function (entries) {
      dock.classList.toggle("show", entries[0].intersectionRatio < 0.55);
    }, { threshold: [0, 0.55, 1] }).observe(byId("top"));
  } else {
    dock.classList.add("show");
  }
  document.addEventListener("focusin", function (e) { if (e.target.matches && e.target.matches("input, textarea")) dock.classList.add("hush"); });
  document.addEventListener("focusout", function (e) { if (e.target.matches && e.target.matches("input, textarea")) dock.classList.remove("hush"); });

  /* ── Guestbook: a wish, sent through WhatsApp ── */
  var gb = byId("guestbook");
  if (R.guestbook === false) {
    gb.hidden = true;
  } else {
    gb.addEventListener("submit", function (e) {
      e.preventDefault();
      var name = byId("gbName").value.trim();
      var wish = byId("gbWish").value.trim();
      var err = byId("gbError");
      if (!name || !wish) {
        err.textContent = !name ? "Please add your name." : "Please write a wish.";
        err.hidden = false;
        (!name ? byId("gbName") : byId("gbWish")).focus();
        return;
      }
      err.hidden = true;
      var num = String(R.whatsapp || "").replace(/\D/g, "");
      var msg = "Dear " + names + ",\n\n" + wish + "\n\nWith love, " + name;
      var url = "https://wa.me/" + num + "?text=" + enc(msg);
      var win = window.open(url, "_blank");
      if (win) { try { win.opener = null; } catch (x) { /* ignore */ } }
      else location.href = url;
      var done = byId("gbDone");
      done.textContent = "Thank you, " + name + ". WhatsApp is opening with your wish: just tap send.";
      done.hidden = false;
    });
  }

  /* ── Music: off until a guest turns it on ── */
  var music = (function () {
    var ctx = null, master = null, verb = null, sched = 0, nextT = 0, step = 0, on = false, audio = null;
    var mf = function (m) { return 440 * Math.pow(2, (m - 69) / 12); };
    // A slow, warm progression: Dmaj9 – Bm9 – Gmaj7 – Asus
    var chords = [
      [38, 57, 62, 64, 66, 69],
      [35, 54, 57, 61, 62, 66],
      [31, 55, 59, 62, 66, 69],
      [33, 52, 57, 59, 62, 64]
    ];
    var arp = [0, 2, 4, 3, 5, 3, 4, 2];
    var BEAT = 0.82, BAR = BEAT * 8;

    function impulse(seconds) {
      var rate = ctx.sampleRate, len = Math.floor(rate * seconds);
      var buf = ctx.createBuffer(2, len, rate);
      for (var ch = 0; ch < 2; ch++) {
        var d = buf.getChannelData(ch);
        for (var i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 3.2);
      }
      return buf;
    }
    function setup() {
      var AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return false;
      ctx = new AC();
      master = ctx.createGain();
      master.gain.value = 0;
      var tone = ctx.createBiquadFilter();
      tone.type = "lowpass";
      tone.frequency.value = 3200;
      master.connect(tone);
      tone.connect(ctx.destination);
      verb = ctx.createConvolver();
      verb.buffer = impulse(3.8);
      var wet = ctx.createGain();
      wet.gain.value = 0.55;
      verb.connect(wet);
      wet.connect(master);
      return true;
    }
    function voice(freq, t, dur, peak, type, attack, toVerb) {
      var o = ctx.createOscillator();
      var gn = ctx.createGain();
      o.type = type;
      o.frequency.value = freq;
      gn.gain.setValueAtTime(0.0001, t);
      gn.gain.linearRampToValueAtTime(peak, t + attack);
      gn.gain.exponentialRampToValueAtTime(0.0001, t + dur);
      o.connect(gn);
      gn.connect(master);
      if (toVerb) gn.connect(verb);
      o.start(t);
      o.stop(t + dur + 0.1);
    }
    function pad(chord, t) {
      for (var i = 1; i < chord.length - 1; i++) {
        var f = mf(chord[i]);
        voice(f, t, BAR + 2.6, 0.028, "sine", 2.2, true);
        voice(f * 1.003, t, BAR + 2.6, 0.012, "triangle", 2.6, true);
      }
      voice(mf(chord[0]), t, BAR + 1.5, 0.06, "sine", 1.2, false);
    }
    function pluck(m, t, vel) {
      var f = mf(m);
      voice(f, t, 3.2, 0.06 * vel, "sine", 0.008, true);
      voice(f * 2, t, 1.4, 0.016 * vel, "sine", 0.006, true);
      voice(f * 3, t, 0.6, 0.006 * vel, "triangle", 0.004, false);
    }
    function schedule() {
      while (nextT < ctx.currentTime + 0.8) {
        var bar = Math.floor(step / 8);
        var chord = chords[bar % chords.length];
        var beat = step % 8;
        if (beat === 0) pad(chord, nextT);
        // A gentle arpeggio an octave up, with rests so it breathes
        if (!(bar % 2 === 1 && (beat === 5 || beat === 7))) {
          var note = chord[1 + (arp[beat] % (chord.length - 1))] + 12;
          pluck(note, nextT + (beat % 2 ? 0.03 : 0), beat === 0 ? 1 : 0.72);
        }
        nextT += BEAT;
        step++;
      }
    }
    function play() {
      if (R.music) {
        if (!audio) { audio = new Audio(R.music); audio.loop = true; audio.volume = 0.6; }
        return audio.play().then(function () { return true; });
      }
      if (!ctx && !setup()) return Promise.resolve(false);
      return Promise.resolve(ctx.resume()).then(function () {
        var t = ctx.currentTime;
        master.gain.cancelScheduledValues(t);
        master.gain.setValueAtTime(master.gain.value, t);
        master.gain.linearRampToValueAtTime(0.9, t + 2.5);
        nextT = t + 0.15;
        clearInterval(sched);
        sched = setInterval(schedule, 200);
        schedule();
        return true;
      });
    }
    function pause() {
      if (audio) { audio.pause(); return; }
      if (!ctx) return;
      var t = ctx.currentTime;
      master.gain.cancelScheduledValues(t);
      master.gain.setValueAtTime(master.gain.value, t);
      master.gain.linearRampToValueAtTime(0, t + 0.9);
      clearInterval(sched);
      setTimeout(function () { if (!on && ctx) ctx.suspend(); }, 1100);
    }
    return {
      toggle: function () { on = !on; return on ? play().then(function (ok) { on = !!ok; return on; }, function () { on = false; return false; }) : (pause(), Promise.resolve(false)); },
      hide: function () { if (on) pause(); },
      back: function () { if (on) play().catch(function () {}); }
    };
  })();
  var mBtn = byId("music");
  mBtn.addEventListener("click", function () {
    music.toggle().then(function (playing) {
      mBtn.setAttribute("aria-pressed", String(playing));
      mBtn.setAttribute("aria-label", playing ? "Pause music" : "Play music");
    });
  });
  document.addEventListener("visibilitychange", function () { if (document.hidden) music.hide(); else music.back(); });
})();
