/* Fills the page from js/config.js and wires up the interactions. */
{
  const W = window.WEDDING;
  const FX = window.FX;
  const $ = (s) => document.querySelector(s);
  const set = (s, v) => { const el = $(s); if (el) el.textContent = v; };
  const TZ = "Asia/Kolkata";
  const fDate = new Intl.DateTimeFormat("en-GB", { weekday: "long", day: "numeric", month: "long", year: "numeric", timeZone: TZ });
  const fTime = new Intl.DateTimeFormat("en-US", { hour: "numeric", minute: "2-digit", timeZone: TZ });
  const gFirst = W.groom.first || W.groom.name, bFirst = W.bride.first || W.bride.name;
  const couple = `${gFirst} & ${bFirst}`;
  const initials = `${gFirst[0]} & ${bFirst[0]}`;
  const V = W.venue;

  /* ── Text from config ── */
  const mu = new Date(W.date);
  const day = fDate.format(mu), time = fTime.format(mu);
  document.title = `${couple} · Wedding invitation`;
  set("#gInit", initials);
  set("#hGroom", W.groom.name);
  set("#hBride", W.bride.name);
  set("#hDay", day);
  set("#hMeta", V.city ? `${time} · ${V.city}` : time);
  $("#couple img").alt = `Illustration of ${couple}: he hugs her from behind, both smiling`;

  set("#gName", W.groom.name);
  set("#bName", W.bride.name);
  set("#dDate", day);
  set("#dTime", time);
  set("#dPlace", V.city ? `${V.name}, ${V.city}` : V.name);

  set("#vName", V.name);
  set("#vAddr", V.address);
  set("#vWhen", `${day} · ${time}`);
  $("#vMap").href = "https://www.google.com/maps/search/?api=1&query=" + encodeURIComponent(V.mapQuery || `${V.name}, ${V.address}`);
  const z = (d) => d.toISOString().replace(/[-:]|\.\d{3}/g, "");
  const end = new Date(mu.getTime() + (W.hours || 2) * 36e5);
  $("#vCal").href = "https://calendar.google.com/calendar/render?action=TEMPLATE" +
    "&text=" + encodeURIComponent(`${couple}'s wedding`) +
    "&dates=" + z(mu) + "/" + z(end) +
    "&location=" + encodeURIComponent(`${V.name}, ${V.address}`);

  set("#fNames", couple);

  /* ── Kolam drawn behind the invitation card ── */
  FX.kolam();

  /* ── Music (declared early: the doors may start it) ── */
  const mBtn = $("#music");
  let playing = false;
  function setMusic(on) {
    FX.music(on).then((ok) => {
      playing = !!ok;
      mBtn.setAttribute("aria-pressed", String(playing));
      mBtn.setAttribute("aria-label", playing ? "Pause music" : "Play music");
    }).catch(() => {});
  }
  mBtn.addEventListener("click", () => setMusic(!playing));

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

  /* ── Section dock appears once the courtyard scrolls away; petals fall only over the painted courtyards ── */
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
    let ms = mu - Date.now();
    if (ms <= 0) {
      $("#count").classList.add("over");
      $("#count .label").textContent = "The knot is tied. Thank you for your blessings!";
      return false;
    }
    const v = [Math.floor(ms / 864e5), Math.floor(ms / 36e5) % 24, Math.floor(ms / 6e4) % 60, Math.floor(ms / 1e3) % 60];
    v.forEach((n, i) => {
      const t = i ? String(n).padStart(2, "0") : String(n);
      if (prev[i] !== t) {
        cEls[i].textContent = t;
        if (prev[i] !== undefined && !FX.calm) {
          cEls[i].classList.remove("tick");
          void cEls[i].offsetWidth;
          cEls[i].classList.add("tick");
        }
        prev[i] = t;
      }
    });
    return true;
  }
  if (count()) {
    const timer = setInterval(() => { if (!count()) clearInterval(timer); }, 1000);
  }

  /* ── Temple doors ── */
  const gate = $("#gate");
  const body = document.body;
  let opened = false;
  function open(withSound) {
    if (opened) return;
    opened = true;
    if (withSound) { FX.bell(0); FX.bell(0.55); FX.bell(1.1); }
    gate.classList.add("open");
    body.classList.remove("locked");
    setTimeout(() => body.classList.add("opened"), FX.calm ? 0 : 700);
    setTimeout(() => FX.burst(innerWidth / 2, innerHeight * 0.45, innerWidth < 600 ? 70 : 130), 500);
    setTimeout(() => FX.rain(heroInView), 1600);
    setTimeout(() => gate.classList.add("gone"), FX.calm ? 0 : 1900);
    setTimeout(() => gate.remove(), FX.calm ? 50 : 3000);
    if (W.music) setMusic(true);
  }
  const deep = ["invite", "events", "venue"].includes(location.hash.slice(1));
  if (deep) open(false);
  else {
    body.classList.add("locked");
    gate.addEventListener("click", () => open(true));
    gate.addEventListener("keydown", (e) => {
      if (e.key === "Enter" || e.key === " ") { e.preventDefault(); open(true); }
    });
    gate.focus({ preventScroll: true });
  }

  /* ── Tap the courtyard for a shower of petals ── */
  $("#home").addEventListener("pointerdown", (e) => {
    if (e.target.closest("a,button,[data-bell]")) return;
    FX.burst(e.clientX, e.clientY, 16);
  });
}
