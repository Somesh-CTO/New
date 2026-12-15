/* Sangeeth invitation — Jisha & Razi. Replies are saved to the hosts' Google Sheet (tab "Sangeeth"). */
(function () {
  "use strict";
  var SHEET_URL = "https://script.google.com/macros/s/AKfycbwgzyePaNB5VrWQQSQIQWaXPcv1q90tUgGRJDj4ZJ__c5UFuOWY1STKxEQdjnCxKt0E/exec";
  var $ = function (s) { return document.querySelector(s); };
  var store = {
    get: function (k) { try { return localStorage.getItem(k); } catch (e) { return null; } },
    set: function (k, v) { try { localStorage.setItem(k, v); } catch (e) {} }
  };

  // Reveal on scroll
  var targets = document.querySelectorAll("[data-reveal]");
  if ("IntersectionObserver" in window) {
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); } });
    }, { threshold: 0.08 });
    targets.forEach(function (t) { io.observe(t); });
  } else targets.forEach(function (t) { t.classList.add("in"); });

  // Lotus strip glides with the scroll
  var strip = $(".strip"), cur = window.scrollY, raf = 0;
  var still = matchMedia("(prefers-reduced-motion: reduce)").matches;
  function frame() {
    var target = window.scrollY, d = target - cur;
    cur = Math.abs(d) < 0.3 ? target : cur + d * 0.14;
    var tw = strip.clientHeight * 481 / 269;
    strip.style.setProperty("--tw", tw + "px");
    strip.style.setProperty("--x", (((cur * 0.35) % tw) + tw) % tw + "px");
    raf = cur === target ? 0 : requestAnimationFrame(frame);
  }
  if (!still) { window.addEventListener("scroll", function () { raf = raf || requestAnimationFrame(frame); }, { passive: true }); frame(); }

  // RSVP → Google Sheet
  var form = $("#form"), done = $("#done"), countField = $("#count-field"), btn = form.querySelector("[type=submit]"), err = $("#error"), sending = false;
  function sync() { countField.hidden = form.elements.attendance.value !== "yes"; }
  form.querySelectorAll("[name=attendance]").forEach(function (r) { r.addEventListener("change", sync); });
  function read() { return { name: form.elements.name.value.trim(), attendance: form.elements.attendance.value, guests: Number(form.elements.guests.value) || 1, message: form.elements.message.value.trim() }; }
  function showDone(f) {
    var yes = f.attendance === "yes";
    $("#done-title").textContent = yes ? "See you on the dance floor." : "You’ll be missed.";
    $("#done-text").textContent = "Thank you, " + f.name + ". Your reply" + (yes ? " for " + f.guests + (f.guests === 1 ? " guest" : " guests") : "") + " has reached the hosts.";
    form.hidden = true; done.hidden = false;
  }
  function replyId() {
    var id = store.get("jr-sangeeth-id");
    if (!id) { id = "s" + Date.now().toString(36) + Math.random().toString(36).slice(2, 10); store.set("jr-sangeeth-id", id); }
    return id;
  }
  form.addEventListener("submit", function (e) {
    e.preventDefault();
    if (form.elements.website.value || sending) return;
    var f = read();
    sending = true; btn.disabled = true; btn.textContent = "Sending…"; err.hidden = true;
    fetch(SHEET_URL, { method: "POST", body: JSON.stringify({ event: "sangeeth", website: "sangeeth", id: replyId(), name: f.name, attendance: f.attendance, guests: f.guests, message: f.message }) })
      .then(function (r) { return r.json(); })
      .then(function (r) { if (!r || !r.ok) throw new Error("not saved"); store.set("jr-sangeeth-reply", JSON.stringify(f)); showDone(f); })
      .catch(function () { err.hidden = false; })
      .then(function () { sending = false; btn.disabled = false; btn.textContent = "Send my RSVP"; });
  });
  $("#done-change").addEventListener("click", function () { done.hidden = true; form.hidden = false; form.elements.name.focus(); });
  try {
    var prev = JSON.parse(store.get("jr-sangeeth-reply") || "null");
    if (prev) { form.elements.name.value = prev.name || ""; form.elements.attendance.value = prev.attendance || "yes"; form.elements.guests.value = prev.guests || 1; form.elements.message.value = prev.message || ""; showDone(prev); }
  } catch (e) {}
  sync();
})();
