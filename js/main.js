/* Fills the page from js/config.js and wires up the interactions. */
{
  const W = window.WEDDING;
  const FX = window.FX;
  const $ = (s) => document.querySelector(s);
  const set = (s, v) => { const el = $(s); if (el) el.textContent = v; };
  const esc = (v) => String(v).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const TZ = "Asia/Kolkata";
  const fDate = new Intl.DateTimeFormat("en-GB", { weekday: "long", day: "numeric", month: "long", year: "numeric", timeZone: TZ });
  const fDay = new Intl.DateTimeFormat("en-GB", { weekday: "short", day: "numeric", month: "short", year: "numeric", timeZone: TZ });
  const fTime = new Intl.DateTimeFormat("en-US", { hour: "numeric", minute: "2-digit", timeZone: TZ });
  const gFirst = W.groom.first || W.groom.en, bFirst = W.bride.first || W.bride.en;
  const couple = `${gFirst} & ${bFirst}`;
  const initials = `${gFirst[0]} & ${bFirst[0]}`;

  /* ── Text from config ── */
  document.title = `${couple} · Wedding invitation`;
  set("#gInit", initials);
  set("#hGroom", W.groom.en);
  set("#hBride", W.bride.en);
  const mu = new Date(W.muhurtham);
  const city = W.venue.city ? ` · ${W.venue.city}` : "";
  set("#hDay", new Intl.DateTimeFormat("en-GB", { weekday: "long", day: "numeric", month: "long", year: "numeric", timeZone: TZ }).format(mu));
  set("#hMeta", `Muhurtham ${fTime.format(mu)} IST${city}`);
  $("#couple img").alt = `Illustration of ${couple}: he hugs her from behind, both smiling`;
  set("#tDate", W.tamilDate || "");

  const person = (p, pre) => {
    const par = $(`#${pre}Parents`);
    par.textContent = p.parentsTa;
    const en = document.createElement("span");
    en.textContent = p.parentsEn;
    par.append(en);
    const nm = $(`#${pre}Name`);
    nm.textContent = p.en;
    const ta = document.createElement("span");
    ta.textContent = p.ta;
    nm.append(ta);
    set(`#${pre}Note`, p.note || "");
  };
  person(W.groom, "g");
  person(W.bride, "b");
  if (!W.sample) $("#sampleNote").hidden = true;

  set("#vTa", W.venue.nameTa || "");
  set("#vName", W.venue.name);
  set("#vAddr", W.venue.address);
  set("#vNote", W.venue.notes || "");
  $("#vMap").href = "https://www.google.com/maps/search/?api=1&query=" + encodeURIComponent(W.venue.mapQuery || W.venue.address);

  if (W.rsvpBy) {
    const by = new Date(W.rsvpBy + "T00:00:00Z");
    set("#rsvpBy", "Kindly reply by " + new Intl.DateTimeFormat("en-GB", { weekday: "long", day: "numeric", month: "long", timeZone: "UTC" }).format(by));
  }
  $("#rMsg").placeholder = `A few words for ${couple}`;

  const fam = $("#fFam");
  [W.groom.parentsEn, W.bride.parentsEn].forEach((t, i) => {
    if (i) fam.append(document.createElement("br"));
    fam.append(t);
  });
  set("#fNames", couple);

  /* ── Events timeline ── */
  const icons = {
    rings: `<svg viewBox="0 0 52 52"><circle cx="20" cy="31" r="11" fill="none" stroke="#f7dc9a" stroke-width="3"/><circle cx="32" cy="31" r="11" fill="none" stroke="#e2b45a" stroke-width="3"/><path d="M20 20l4-5-4-5-4 5z" fill="#fff"/></svg>`,
    kalasam: `<svg viewBox="0 0 52 52"><path d="M26 22C18 12 10 14 6 12c6 6 12 10 20 10zM26 22c8-10 16-8 20-10-6 6-12 10-20 10z" fill="#3f9142"/><ellipse cx="26" cy="15" rx="7" ry="8" fill="#9a6a34"/><path d="M22 8c2-4 6-4 8 0" stroke="#3f9142" stroke-width="2" fill="none"/><rect x="16" y="22" width="20" height="5" rx="2" fill="#f7dc9a"/><path d="M15 29Q9 46 26 48Q43 46 37 29Z" fill="url(#gold)"/><circle cx="26" cy="38" r="2.6" fill="#d62828"/></svg>`,
    lamp: `<svg viewBox="0 0 52 52"><circle cx="26" cy="24" r="14" fill="url(#halo)"/><path class="flame" d="M26 32C20 24 25 15 26 8c1 7 6 16 0 24z" fill="url(#fire)"/><path d="M6 32q20 18 40 0q-20 6-40 0z" fill="url(#gold)"/><rect x="20" y="44" width="12" height="4" rx="2" fill="#e2b45a"/></svg>`
  };
  const cal = (e) => {
    const z = (d) => new Date(d).toISOString().replace(/[-:]|\.\d{3}/g, "");
    return "https://calendar.google.com/calendar/render?action=TEMPLATE" +
      "&text=" + encodeURIComponent(`${e.en} · ${couple}`) +
      "&dates=" + z(e.start) + "/" + z(e.end) +
      "&details=" + encodeURIComponent(`${e.ta} – ${e.en}. ${e.blurb}`) +
      "&location=" + encodeURIComponent(`${W.venue.name}, ${W.venue.address}`);
  };
  $("#timeline").innerHTML = W.events.map((e) => {
    const s = new Date(e.start), en = new Date(e.end);
    return `<li class="ev">
      <div class="icon">${icons[e.icon] || icons.lamp}</div>
      <div class="box">
        <p class="ta">${esc(e.ta)}</p>
        <h3>${esc(e.en)}</h3>
        <p class="when">${esc(fDay.format(s))} · ${esc(fTime.format(s))} – ${esc(fTime.format(en))}</p>
        <p class="where">${esc(e.place)}</p>
        <p class="blurb">${esc(e.blurb)}</p>
        <a class="cal" href="${esc(cal(e))}" target="_blank" rel="noopener">Add to Google Calendar</a>
      </div>
    </li>`;
  }).join("");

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
  const deep = ["invite", "events", "venue", "rsvp"].includes(location.hash.slice(1));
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

  /* ── RSVP via WhatsApp ── */
  const form = $("#rForm");
  form.addEventListener("submit", (e) => {
    e.preventDefault();
    const name = $("#rName").value.trim();
    const done = $("#rDone");
    if (!name) {
      $("#rName").focus();
      done.hidden = false;
      done.textContent = "Please add your name so the family knows who is replying.";
      return;
    }
    const yes = form.att.value === "yes";
    const n = Math.max(1, parseInt($("#rCount").value, 10) || 1);
    const note = $("#rMsg").value.trim();
    const text = `Vanakkam! This is ${name}. ` +
      (yes ? `We will joyfully attend ${couple}'s wedding (${n} ${n === 1 ? "guest" : "guests"}).` : `Sadly we can't attend ${couple}'s wedding, but our blessings are with you.`) +
      (note ? `\n\n${note}` : "");
    const url = `https://wa.me/${W.rsvpWhatsApp}?text=${encodeURIComponent(text)}`;
    done.hidden = false;
    done.textContent = "";
    done.append("Thank you! Your reply is ready in WhatsApp. ");
    const a = document.createElement("a");
    a.href = url;
    a.target = "_blank";
    a.rel = "noopener";
    a.textContent = "Open WhatsApp to send it";
    done.append(a);
    const r = form.querySelector(".btn").getBoundingClientRect();
    FX.burst(r.left + r.width / 2, r.top, 60);
    let w = null;
    try { w = window.open(url, "_blank", "noopener"); } catch (_) {}
    if (!w) a.focus();
  });
}
