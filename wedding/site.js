/* Jisha & Razi — wedding invitation. RSVP replies are sent to the hosts on WhatsApp. */
(function () {
  "use strict";
  var WHATSAPP = "919020452927";              // host's number, country code first, digits only
  var SHEET_URL = "https://script.google.com/macros/s/AKfycbwgzyePaNB5VrWQQSQIQWaXPcv1q90tUgGRJDj4ZJ__c5UFuOWY1STKxEQdjnCxKt0E/exec";                         // Google Apps Script web-app URL; when set, replies are saved to the Google Sheet instead of WhatsApp
  var WEDDING = Date.parse("2027-01-17T17:00:00+05:30");
  var root = document.documentElement;
  var $ = function (s) { return document.querySelector(s); };
  var store = {
    get: function (k) { try { return localStorage.getItem(k); } catch (e) { return null; } },
    set: function (k, v) { try { localStorage.setItem(k, v); } catch (e) {} }
  };

  // Motion on/off and scroll parallax
  var saved = store.get("jr-motion");
  var motion = saved ? saved === "on" : !matchMedia("(prefers-reduced-motion: reduce)").matches;
  var toggle = $(".motion-toggle"), raf = 0, strips = document.querySelectorAll(".breaker-strip"), portrait = $(".cover-portrait");
  // Scroll-linked motion eases towards the scroll position instead of jumping to it, and only moves GPU layers
  var cur = window.scrollY, lastP = -1;
  function frame() {
    var target = window.scrollY, d = target - cur;
    cur = Math.abs(d) < 0.3 ? target : cur + d * 0.14;
    var p = Math.round(Math.min(cur, 1000));
    if (p !== lastP) { lastP = p; portrait.style.setProperty("--scroll", p); }
    strips.forEach(function (el) {
      var tw = el.clientHeight * 638 / 96;
      el.style.setProperty("--tw", tw + "px");
      el.style.setProperty("--x", (((cur * 0.35) % tw) + tw) % tw + "px");
    });
    raf = cur === target ? 0 : requestAnimationFrame(frame);
  }
  function onScroll() { raf = raf || requestAnimationFrame(frame); }
  function applyMotion() {
    root.dataset.motion = motion ? "on" : "off";
    toggle.textContent = motion ? "Pause animation" : "Play animation";
    toggle.setAttribute("aria-pressed", !motion);
    window.removeEventListener("scroll", onScroll);
    if (motion) { window.addEventListener("scroll", onScroll, { passive: true }); onScroll(); }
  }
  toggle.addEventListener("click", function () { motion = !motion; store.set("jr-motion", motion ? "on" : "off"); applyMotion(); });
  applyMotion();

  // Reveal on scroll
  var targets = document.querySelectorAll("[data-reveal]");
  if ("IntersectionObserver" in window) {
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add("revealed"); io.unobserve(e.target); } });
    }, { threshold: 0.08 });
    targets.forEach(function (t) { t.classList.add("reveal-ready"); io.observe(t); });
  }

  // Countdown
  var cells = document.querySelectorAll("[data-cd]"), timer = $(".countdown"), cdTitle = $("#countdown-title");
  function pad(n) { return String(Math.floor(n)).padStart(2, "0"); }
  function tick() {
    var ms = Math.max(0, WEDDING - Date.now());
    var v = [pad(ms / 864e5), pad(ms / 36e5 % 24), pad(ms / 6e4 % 60), pad(ms / 1e3 % 60)];
    cells.forEach(function (c) { c.textContent = v[c.dataset.cd]; });
    timer.setAttribute("aria-label", v[0] + " days, " + v[1] + " hours and " + v[2] + " minutes until the wedding");
    if (ms === 0) cdTitle.textContent = "The celebration is here.";
  }
  tick(); setInterval(tick, 1000);

  // Couple photos: one continuous looping strip (the set is duplicated so the loop has no visible join)
  var track = $("#gallery-track"), strip = document.createElement("div");
  strip.className = "gallery-strip";
  while (track.firstChild) strip.appendChild(track.firstChild);
  Array.prototype.slice.call(strip.children).forEach(function (p) {
    var c = p.cloneNode(true); c.setAttribute("aria-hidden", "true"); c.querySelector("img").alt = ""; strip.appendChild(c);
  });
  strip.querySelectorAll("img").forEach(function (im) { im.loading = "eager"; });
  track.appendChild(strip);

  // Background music: the button appears only if music/bgm.mp3 exists. Browsers do not allow sound before a tap,
  // so the music starts with the guest's first tap on the page and the button plays / pauses it.
  var musicBtn = $(".music-toggle"), MUSIC = "music/bgm.mp3", audio = null, fade = 0;
  function setMusicUi(on) { musicBtn.classList.toggle("playing", on); musicBtn.setAttribute("aria-pressed", on); musicBtn.setAttribute("aria-label", on ? "Pause music" : "Play music"); }
  var GESTURES = ["pointerup", "touchend", "click", "keydown"], userPaused = false;
  function playMusic() {
    if (!audio.paused) return;
    audio.volume = 0;
    var p = audio.play();
    if (p && p.catch) p.catch(function () { setMusicUi(false); });   // blocked until the guest touches the page
    clearInterval(fade);
    fade = setInterval(function () { audio.volume = Math.min(0.7, audio.volume + 0.035); if (audio.volume >= 0.7) clearInterval(fade); }, 80);
  }
  // Keep trying on every touch / click / key until the browser lets the music start
  function onGesture(e) {
    if (userPaused || !audio.paused) return stopWaiting();
    if (e.target.closest && e.target.closest(".music-toggle")) return;
    playMusic();
  }
  function stopWaiting() { GESTURES.forEach(function (g) { document.removeEventListener(g, onGesture, true); }); }
  fetch(MUSIC, { method: "HEAD" }).then(function (r) {
    if (!r.ok) return;
    audio = new Audio(MUSIC); audio.loop = true; audio.preload = "auto";
    audio.addEventListener("play", function () { setMusicUi(true); });
    audio.addEventListener("pause", function () { setMusicUi(false); });
    musicBtn.hidden = false;
    audio.addEventListener("playing", stopWaiting);
    musicBtn.addEventListener("click", function () { if (audio.paused) { userPaused = false; playMusic(); } else { userPaused = true; clearInterval(fade); audio.pause(); } });
    GESTURES.forEach(function (g) { document.addEventListener(g, onGesture, true); });
    playMusic();                                                      // try straight away; works where the browser allows it
    document.addEventListener("visibilitychange", function () {
      if (document.hidden) { if (!audio.paused) audio.pause(); } else if (!userPaused) playMusic();
    });
  }).catch(function () {});

  // RSVP → WhatsApp
  var form = $("#rsvp-form"), done = $("#rsvp-done"), countField = $("#count-field");
  function attending() { return form.elements.attendance.value === "yes"; }
  function syncChoice() {
    form.querySelectorAll(".radio-options label").forEach(function (l) { l.classList.toggle("selected", l.querySelector("input").checked); });
    countField.hidden = !attending();
  }
  form.querySelectorAll("[name=attendance]").forEach(function (r) { r.addEventListener("change", syncChoice); });
  function read() {
    return { name: form.elements.name.value.trim(), attendance: form.elements.attendance.value, guests: Number(form.elements.guests.value) || 1, message: form.elements.message.value.trim() };
  }
  function fill(f) {
    form.elements.name.value = f.name || ""; form.elements.attendance.value = f.attendance || "yes";
    form.elements.guests.value = f.guests || 1; form.elements.message.value = f.message || ""; syncChoice();
  }
  function link(f) {
    var yes = f.attendance === "yes";
    var lines = ["RSVP — Jisha & Razi, 17 January 2027", "Name: " + f.name,
      yes ? "Joyfully accepts" : "Regretfully declines"];
    if (yes) lines.push("Guests: " + f.guests);
    if (f.message) lines.push("Note: " + f.message);
    return "https://wa.me/" + WHATSAPP + "?text=" + encodeURIComponent(lines.join("\n"));
  }
  function showDone(f) {
    var yes = f.attendance === "yes";
    $("#done-title").textContent = yes ? "We can’t wait to see you." : "You’ll be with us in spirit.";
    $("#done-text").textContent = "Thank you, " + f.name + ". Your reply" + (yes ? " for " + f.guests + (f.guests === 1 ? " guest" : " guests") : "") +
      (SHEET_URL ? " has reached the hosts." : " is ready in WhatsApp — press send there to let the hosts know.");
    $("#done-eyebrow").textContent = SHEET_URL ? "REPLY RECEIVED" : "ONE LAST STEP";
    $("#done-wa").hidden = !!SHEET_URL;
    if (!SHEET_URL) $("#done-wa").href = link(f);
    $("#done-cal").hidden = !yes;
    form.hidden = true; done.hidden = false;
  }
  var sendBtn = form.querySelector("[type=submit]"), errBox = $("#rsvp-error"), sending = false;
  if (SHEET_URL) $(".privacy-note").textContent = "Your reply goes straight to the hosts.";
  function replyId() {
    var id = store.get("jr-id");
    if (!id) { id = Date.now().toString(36) + Math.random().toString(36).slice(2, 10); store.set("jr-id", id); }
    return id;
  }
  form.addEventListener("submit", function (e) {
    e.preventDefault();
    if (form.elements.website.value || sending) return;   // spam trap / double tap
    var f = read();
    if (!SHEET_URL) {                                     // not connected to a sheet yet: send by WhatsApp
      store.set("jr-reply", JSON.stringify({ form: f }));
      window.open(link(f), "_blank", "noopener");
      showDone(f);
      return;
    }
    sending = true; sendBtn.disabled = true; sendBtn.textContent = "Sending…"; errBox.hidden = true;
    fetch(SHEET_URL, { method: "POST", body: JSON.stringify({ id: replyId(), name: f.name, attendance: f.attendance, guests: f.guests, message: f.message }) })
      .then(function (r) { return r.json(); })
      .then(function (r) { if (!r || !r.ok) throw new Error("not saved"); store.set("jr-reply", JSON.stringify({ form: f })); showDone(f); })
      .catch(function () { errBox.hidden = false; })
      .then(function () { sending = false; sendBtn.disabled = false; sendBtn.textContent = "Send my RSVP"; });
  });
  $("#done-change").addEventListener("click", function () { done.hidden = true; form.hidden = false; form.elements.name.focus(); });
  try { var prev = JSON.parse(store.get("jr-reply") || "null"); if (prev && prev.form) { fill(prev.form); showDone(prev.form); } } catch (e) {}
  syncChoice();
})();
