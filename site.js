/* Jisha & Razi — wedding invitation. RSVP replies are sent to the hosts on WhatsApp. */
(function () {
  "use strict";
  var WHATSAPP = "919020452927";              // host's number, country code first, digits only
  var WEDDING = Date.parse("2027-01-17T17:00:00+05:30");
  var root = document.documentElement;
  var $ = function (s) { return document.querySelector(s); };
  var store = {
    get: function (k) { try { return localStorage.getItem(k); } catch (e) { return null; } },
    set: function (k, v) { try { localStorage.setItem(k, v); } catch (e) {} }
  };

  // Menu
  var menu = $(".menu-button"), nav = $("#navigation");
  function setMenu(open) { nav.classList.toggle("open", open); menu.setAttribute("aria-expanded", open); menu.textContent = open ? "Close" : "Menu"; }
  menu.addEventListener("click", function () { setMenu(!nav.classList.contains("open")); });
  nav.querySelectorAll("a").forEach(function (a) { a.addEventListener("click", function () { setMenu(false); }); });

  // Motion on/off and scroll parallax
  var saved = store.get("jr-motion");
  var motion = saved ? saved === "on" : !matchMedia("(prefers-reduced-motion: reduce)").matches;
  var toggle = $(".motion-toggle"), raf = 0, strip = document.querySelector(".breaker-strip");
  function onScroll() { raf = raf || requestAnimationFrame(function () { root.style.setProperty("--scroll", Math.min(window.scrollY, 1000)); if (strip) strip.style.backgroundPositionX = Math.round(window.scrollY * 0.35) + "px"; raf = 0; }); }
  function applyMotion() {
    root.dataset.motion = motion ? "on" : "off";
    toggle.textContent = motion ? "Pause animation" : "Play animation";
    toggle.setAttribute("aria-pressed", !motion);
    window.removeEventListener("scroll", onScroll);
    if (motion) window.addEventListener("scroll", onScroll, { passive: true });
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

  // Original invitation dialog
  var dialog = $(".invitation-dialog"), opener = $(".invitation-content .text-button");
  function closeDialog() { dialog.close(); }
  opener.addEventListener("click", function () { dialog.showModal(); document.body.style.overflow = "hidden"; });
  dialog.addEventListener("close", function () { document.body.style.overflow = ""; opener.focus(); });
  dialog.addEventListener("click", function (e) { if (e.target === dialog) closeDialog(); });
  $(".dialog-close").addEventListener("click", closeDialog);

  // Couple photo gallery: swipe, arrows, and a gentle auto-advance while it is on screen
  var track = $("#gallery-track"), photos = track.querySelectorAll(".photo"), dots = $("#gallery-dots"), cur = 0, seen = false, touched = 0;
  photos.forEach(function () { dots.appendChild(document.createElement("i")); });
  function mark() {
    var mid = track.scrollLeft + track.clientWidth / 2, best = 0, d = Infinity;
    photos.forEach(function (p, i) { var x = Math.abs(p.offsetLeft + p.offsetWidth / 2 - mid); if (x < d) { d = x; best = i; } });
    cur = best;
    photos.forEach(function (p, i) { p.classList.toggle("current", i === cur); dots.children[i].classList.toggle("on", i === cur); });
  }
  function go(i) {
    var p = photos[(i + photos.length) % photos.length];
    track.scrollTo({ left: p.offsetLeft + p.offsetWidth / 2 - track.clientWidth / 2, behavior: motion ? "smooth" : "auto" });
  }
  track.addEventListener("scroll", function () { requestAnimationFrame(mark); }, { passive: true });
  ["pointerdown", "touchstart", "keydown", "wheel"].forEach(function (ev) { track.addEventListener(ev, function () { touched = Date.now(); }, { passive: true }); });
  $(".gallery-arrow.prev").addEventListener("click", function () { touched = Date.now(); go(cur - 1); });
  $(".gallery-arrow.next").addEventListener("click", function () { touched = Date.now(); go(cur + 1); });
  if ("IntersectionObserver" in window) new IntersectionObserver(function (es) { seen = es[0].isIntersecting; }, { threshold: 0.5 }).observe(track);
  setInterval(function () { if (motion && seen && Date.now() - touched > 6000) go(cur + 1); }, 3800);
  window.addEventListener("resize", mark); mark();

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
      " is ready in WhatsApp — press send there to let the hosts know.";
    $("#done-wa").href = link(f);
    $("#done-cal").hidden = !yes;
    form.hidden = true; done.hidden = false;
  }
  form.addEventListener("submit", function (e) {
    e.preventDefault();
    if (form.elements.website.value) return;             // spam trap
    var f = read();
    store.set("jr-reply", JSON.stringify({ form: f }));
    window.open(link(f), "_blank", "noopener");
    showDone(f);
  });
  $("#done-change").addEventListener("click", function () { done.hidden = true; form.hidden = false; form.elements.name.focus(); });
  try { var prev = JSON.parse(store.get("jr-reply") || "null"); if (prev && prev.form) { fill(prev.form); showDone(prev.form); } } catch (e) {}
  syncChoice();
})();
