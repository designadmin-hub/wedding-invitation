/* Fills the page from js/config.js and wires up the interactions. */
{
  const W = window.WEDDING;
  const FX = window.FX;
  const $ = (s) => document.querySelector(s);
  const set = (s, v) => { const el = $(s); if (el && v) el.textContent = v; };
  const TZ = "Asia/Kolkata";
  const fLong = new Intl.DateTimeFormat("en-GB", { weekday: "long", day: "numeric", month: "long", year: "numeric", timeZone: TZ });
  const fShort = new Intl.DateTimeFormat("en-GB", { weekday: "short", day: "numeric", month: "short", year: "numeric", timeZone: TZ });
  const fTime = new Intl.DateTimeFormat("en-US", { hour: "numeric", minute: "2-digit", timeZone: TZ });
  const one = W.bride.first || W.bride.name, two = W.groom.first || W.groom.name;
  const couple = `${one} & ${two}`;
  const V = W.venue;

  /* ── Text from config ── */
  const mu = new Date(W.date);
  const day = fLong.format(mu), time = fTime.format(mu);
  document.title = `${couple} · Wedding invitation`;
  set("#gOne", one[0]);
  set("#gTwo", two[0]);
  set("#hOne", one);
  set("#hTwo", two);
  const part = Object.fromEntries(fLong.formatToParts(mu).map((p) => [p.type, p.value]));
  set("#hWeek", part.weekday);
  set("#hDate", part.day);
  set("#hMonth", part.month);
  set("#hYear", part.year);

  set("#vName", V.name);
  const end = new Date(mu.getTime() + (W.hours || 2) * 36e5);
  const until = fTime.format(end).replace(/^12:00\s*PM$/i, "12 noon");
  set("#vMeta", [fShort.format(mu), `${time} to ${until}`, V.city].filter(Boolean).map((s) => s.replace(/\s/g, "\u00a0")).join(" · ")); // each part stays on one line
  $("#vMap").href = "https://www.google.com/maps/search/?api=1&query=" + encodeURIComponent(V.mapQuery || `${V.name}, ${V.address}`);
  const z = (d) => d.toISOString().replace(/[-:]|\.\d{3}/g, "");
  const cal = "https://calendar.google.com/calendar/render?action=TEMPLATE" +
    "&text=" + encodeURIComponent(`${couple}'s wedding`) +
    "&dates=" + z(mu) + "/" + z(end) +
    "&location=" + encodeURIComponent([V.name, V.address].filter(Boolean).join(", "));
  $("#vCal").href = cal;
  $("#nCal").href = cal;

  set("#momentsText", W.momentsText);
  set("#noteText", W.note);
  set("#fNames", couple);

  /* ── Our moments: a polaroid for each photo, or a placeholder frame ── */
  const frames = $("#polaroids");
  const blank = frames.firstElementChild;
  const shots = Array.isArray(W.moments) && W.moments.length ? W.moments : ["", "", "", "", "", ""];
  frames.textContent = "";
  // Photos start in black and white. The first tap spreads the colour from the finger; the next one opens the photo large.
  function veil(f) {
    f.classList.remove("shown");
    f.setAttribute("aria-label", `Show photo ${f.dataset.n} in colour`);
  }
  function unveil(f, e) {
    const ph = f.querySelector(".ph"), r = ph.getBoundingClientRect();
    const tapped = e.type === "click" && e.detail > 0;
    const x = tapped ? e.clientX : r.left + r.width / 2, y = tapped ? e.clientY : r.top + r.height / 2;
    const pc = (v) => `${(Math.min(1, Math.max(0, v)) * 100).toFixed(1)}%`;
    ph.style.setProperty("--x", pc((x - r.left) / r.width));
    ph.style.setProperty("--y", pc((y - r.top) / r.height));
    void ph.offsetWidth;
    f.classList.add("shown");
    frames.classList.add("tried");
    f.setAttribute("aria-label", `Open photo ${f.dataset.n}`);
    FX.burst(x, y, 14);
  }
  const tapPhoto = (f, e) => (f.classList.contains("shown") ? openPhoto(f) : unveil(f, e));
  shots.forEach((shot, i) => {
    const { src, focus } = typeof shot === "object" && shot ? shot : { src: shot };
    const f = blank.cloneNode(true);
    if (src) {
      const photo = (cls) => {
        const img = new Image();
        img.className = cls;
        img.src = src;
        img.alt = "";
        img.loading = "lazy";
        img.decoding = "async";
        if (focus) img.style.objectPosition = `50% ${focus}`;
        return img;
      };
      const ph = f.querySelector(".ph");
      ph.classList.remove("empty");
      ph.replaceChildren(photo("mono"), photo("tint"));
      ph.insertAdjacentHTML("beforeend", '<span class="seal"><svg viewBox="0 0 64 34" aria-hidden="true"><use href="#lotus"/></svg></span>');
      // A tapping hand on the first photo shows that photos can be tapped. It leaves once a guest has tried one.
      if (!frames.querySelector(".poke")) {
        ph.querySelector(".seal").insertAdjacentHTML("beforebegin", '<span class="poke" aria-hidden="true"><span><i></i><i></i><svg viewBox="0 0 52 52">' +
          '<path d="M18 31V11a3 3 0 0 1 6 0v11.2a3 3 0 0 1 6 1.2v1.4a3 3 0 0 1 6 1.4v1.3a2.8 2.8 0 0 1 5.6 1V33c0 7-5 12-12 12h-3c-5 0-8-2-10.5-5.4L9.9 31.4a3 3 0 0 1 4.8-3.6z"/>' +
          '<path d="M24 22v7M30 24v5.500M36 26v4.500"/></svg></span></span>');
      }
      f.dataset.src = src;
      f.dataset.n = i + 1;
      f.tabIndex = 0;
      f.setAttribute("role", "button");
      veil(f);
    }
    frames.append(f);
  });

  const viewer = $("#viewer"), vImg = $("#viewer img");
  function openPhoto(f) {
    vImg.src = f.dataset.src;
    vImg.alt = `Photo ${f.dataset.n} of ${couple}`;
    viewer.hidden = false;
    requestAnimationFrame(() => viewer.classList.add("show"));
    $("#viewer .close").focus({ preventScroll: true });
  }
  function closePhoto() {
    viewer.classList.remove("show");
    setTimeout(() => { viewer.hidden = true; }, FX.calm ? 0 : 300);
  }
  viewer.addEventListener("click", closePhoto);
  addEventListener("keydown", (e) => { if (e.key === "Escape" && !viewer.hidden) closePhoto(); });
  frames.addEventListener("click", (e) => {
    const f = e.target.closest(".polaroid");
    if (!f) return;
    if (f.dataset.src) return tapPhoto(f, e);
    // Empty frames lift and straighten when tapped.
    const up = !f.classList.contains("lift");
    frames.querySelectorAll(".lift").forEach((x) => x.classList.remove("lift"));
    f.classList.toggle("lift", up);
  });
  frames.addEventListener("keydown", (e) => {
    const f = e.target.closest(".polaroid");
    if (f && f.dataset.src && (e.key === "Enter" || e.key === " ")) { e.preventDefault(); tapPhoto(f, e); }
  });

  /* ── Music (declared early: the doors may start it) ── */
  const mBtn = $("#music");
  let playing = false, muted = false;
  function setMusic(on) {
    FX.music(on).then((ok) => {
      playing = !!ok;
      mBtn.setAttribute("aria-pressed", String(playing));
      mBtn.setAttribute("aria-label", playing ? "Pause music" : "Play music");
    }).catch(() => {});
  }
  mBtn.addEventListener("click", () => { muted = playing; setMusic(!playing); });
  // The tune's name slides out beside the button for a moment whenever a new one starts
  const tuneTag = $("#tune");
  let lastTune = "", tuneTimer;
  FX.onTune((name) => {
    if (!name || name === lastTune) return;
    lastTune = name;
    tuneTag.textContent = name;
    tuneTag.classList.add("show");
    clearTimeout(tuneTimer);
    tuneTimer = setTimeout(() => tuneTag.classList.remove("show"), 4000);
  });
  // Tell the music which part of the page the visitor has settled in
  const areas = ["home", "when", "venue", "moments", "foot"].map((id) => document.getElementById(id));
  function settledIn() {
    if (scrollY + innerHeight >= document.documentElement.scrollHeight - 4) return "foot";
    return areas.filter((a) => a.getBoundingClientRect().top < innerHeight * 0.3).pop()?.id || "home";
  }
  let settle;
  addEventListener("scroll", () => { clearTimeout(settle); settle = setTimeout(() => FX.theme(settledIn()), 700); }, { passive: true });

  /* ── Brass bells ring when tapped ── */
  document.querySelectorAll("[data-bell]").forEach((b) => {
    b.addEventListener("click", () => {
      FX.bell(0);
      b.classList.remove("ring");
      void b.getBoundingClientRect();
      b.classList.add("ring");
      const r = b.getBoundingClientRect();
      FX.burst(r.left + r.width / 2, r.bottom, 18);
    });
    b.addEventListener("animationend", (e) => { if (e.animationName === "ring") b.classList.remove("ring"); });
  });

  /* ── The bottom bar appears once the courtyard scrolls away; petals fall only over the painted courtyards ── */
  const dock = $("#dock");
  const home = $("#home"), foot = $("#foot");
  const seen = new Map([[home, true], [foot, false]]);
  let heroInView = true;
  const courtObs = new IntersectionObserver((entries) => {
    entries.forEach((e) => seen.set(e.target, e.intersectionRatio >= 0.4));
    heroInView = seen.get(home);
    dock.classList.toggle("show", !heroInView);
    if (document.body.classList.contains("opened")) FX.rain(heroInView || seen.get(foot));
  }, { threshold: [0, 0.4, 1] });
  courtObs.observe(home);
  courtObs.observe(foot);

  /* ── Countdown ── */
  const cEls = ["#cD", "#cH", "#cM", "#cS"].map((s) => $(s));
  const prev = [];
  function count() {
    const ms = mu - Date.now();
    if (ms <= 0) {
      $("#count").classList.add("over");
      set("#countTitle", "The knot is tied. Thank you for your blessings!");
      return false;
    }
    const v = [Math.floor(ms / 864e5), Math.floor(ms / 36e5) % 24, Math.floor(ms / 6e4) % 60, Math.floor(ms / 1e3) % 60];
    v.forEach((n, i) => {
      const t = String(n).padStart(2, "0");
      if (prev[i] === t) return;
      cEls[i].textContent = t;
      if (prev[i] !== undefined && !FX.calm) {
        cEls[i].classList.remove("tick");
        void cEls[i].offsetWidth;
        cEls[i].classList.add("tick");
      }
      prev[i] = t;
    });
    return true;
  }
  if (count()) {
    const timer = setInterval(() => { if (!count()) clearInterval(timer); }, 1000);
  }

  /* ── Temple doors ── */
  const gate = $("#gate");
  const body = document.body;
  let opened = false, timers = [];
  const after = (ms, fn) => timers.push(setTimeout(fn, FX.calm ? 0 : ms));
  function open(withSound) {
    if (opened) return;
    opened = true;
    timers.forEach(clearTimeout);
    timers = [];
    if (withSound) FX.bell(0);
    gate.classList.remove("shut");
    gate.classList.add("open");
    // The gold wheel turns, the doors swing in, petals fly out, then the visitor moves through into the courtyard.
    after(1500, () => FX.burst(innerWidth / 2, innerHeight * 0.6, innerWidth < 600 ? 60 : 110));
    after(2700, () => body.classList.add("opened"));
    after(3100, () => { gate.classList.add("gone"); body.classList.remove("locked"); });
    after(3200, () => FX.rain(heroInView));
    after(4100, () => { gate.hidden = true; });
    if (W.music && W.musicOnOpen && withSound && !playing && !muted) setMusic(true);
  }
  // "Open the doors again": light fills the screen, the page returns to the top behind it, and the doors close.
  function shut() {
    if (!opened) return;
    timers.forEach(clearTimeout);
    timers = [];
    FX.rain(false);
    body.classList.add("locked");
    gate.hidden = false;
    gate.classList.add("open", "gone", "shut");
    void gate.offsetWidth;
    gate.classList.remove("gone");
    after(480, () => {
      document.documentElement.style.scrollBehavior = "auto";
      scrollTo(0, 0);
      document.documentElement.style.scrollBehavior = "";
      body.classList.remove("opened");
      frames.querySelectorAll(".shown").forEach(veil);
      frames.classList.remove("tried");
      gate.classList.remove("open");
      gate.focus({ preventScroll: true });
      opened = false;
    });
    after(2600, () => gate.classList.remove("shut"));
  }
  gate.addEventListener("click", () => open(true));
  gate.addEventListener("keydown", (e) => {
    if (e.key === "Enter" || e.key === " ") { e.preventDefault(); open(true); }
  });
  $("#again").addEventListener("click", shut);
  const deep = ["when", "venue", "moments", "foot"].includes(location.hash.slice(1));
  if (deep) open(false);
  else {
    body.classList.add("locked");
    gate.focus({ preventScroll: true });
  }

  /* ── Tap either courtyard for a shower of petals ── */
  [home, foot].forEach((court) => court.addEventListener("pointerdown", (e) => {
    if (e.target.closest("a,button")) return;
    FX.burst(e.clientX, e.clientY, 16);
  }));

  /* ── The peacock dances only while its window is on screen; a tap folds and reopens the fan ── */
  const view = $("#view");
  if ("IntersectionObserver" in window) {
    new IntersectionObserver((es) => es.forEach((e) => view.classList.toggle("live", e.isIntersecting)), { threshold: 0.3 }).observe(view);
  } else view.classList.add("live");
  view.addEventListener("click", (e) => {
    if (!view.getAnimations) return;
    view.getAnimations({ subtree: true }).forEach((a) => { if (a.animationName === "fan") a.currentTime = 13000 * 0.84; });
    FX.burst(e.clientX, e.clientY, 14);
  });

  /* ── Share the invitation ── */
  let toastTimer = 0;
  function toast(msg) {
    const t = $("#toast");
    t.textContent = msg;
    t.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => t.classList.remove("show"), 2400);
  }
  $("#nShare").addEventListener("click", async () => {
    const url = location.href.split("#")[0];
    if (navigator.share) {
      try { await navigator.share({ title: document.title, text: `You're invited to the wedding of ${couple} on ${day}.`, url }); }
      catch (err) { /* closed without sharing */ }
      return;
    }
    try {
      await navigator.clipboard.writeText(url);
      toast("Link copied");
    } catch (err) {
      toast("Copy the link from the address bar");
    }
  });
}
