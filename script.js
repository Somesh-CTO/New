(function () {
  var W = window.WEDDING || {};
  var $ = function (id) { return document.getElementById(id); };
  var date = new Date(W.dateISO);
  var valid = !isNaN(date);

  function ordinal(n) {
    var s = ["th", "st", "nd", "rd"], v = n % 100;
    return n + (s[(v - 20) % 10] || s[v] || s[0]);
  }
  // Format the date in the wedding's own timezone offset, not the visitor's.
  function dateLong() {
    var m = /([+-])(\d\d):?(\d\d)$/.exec(W.dateISO || "");
    var off = m ? (m[1] === "-" ? -1 : 1) * (m[2] * 60 + +m[3]) : 0;
    var d = new Date(date.getTime() + off * 60000);
    var months = ["January","February","March","April","May","June","July","August","September","October","November","December"];
    return ordinal(d.getUTCDate()) + " " + months[d.getUTCMonth()] + " " + d.getUTCFullYear();
  }
  function el(tag, cls, text) {
    var e = document.createElement(tag);
    if (cls) e.className = cls;
    if (text != null) e.textContent = text;
    return e;
  }
  function svgUse(id, cls) {
    var ns = "http://www.w3.org/2000/svg";
    var s = document.createElementNS(ns, "svg"); s.setAttribute("class", cls); s.setAttribute("aria-hidden", "true");
    var u = document.createElementNS(ns, "use"); u.setAttribute("href", "#" + id); s.appendChild(u);
    return s;
  }

  // ── Text fields
  var fields = Object.assign({}, W, { dateLong: valid ? dateLong() : "", place: ((W.events || [])[0] || {}).venue || "" });
  document.querySelectorAll("[data-f]").forEach(function (n) {
    var v = fields[n.dataset.f];
    n.textContent = typeof v === "string" ? v : "";
  });
  // ── Cover: letter-by-letter names and drifting gold dust
  var li = 0;
  document.querySelectorAll("#coverNames [data-f]").forEach(function (n) {
    var t = n.textContent; n.textContent = ""; n.setAttribute("aria-label", t);
    t.split("").forEach(function (ch) {
      var b = document.createElement("b"); b.textContent = ch; b.setAttribute("aria-hidden", "true"); b.style.setProperty("--i", li++); n.appendChild(b);
    });
    li += 3;
  });
  var dust = document.getElementById("dust");
  for (var d = 0; dust && d < 16; d++) {
    var p = document.createElement("i");
    p.style.cssText = "left:" + (4 + Math.random() * 92) + "%;--s:" + (3 + Math.random() * 5) + "px;--d:" + (9 + Math.random() * 9) + "s;--w:" + (2 + Math.random() * 10) + "s;--x:" + (Math.random() * 60 - 30) + "px";
    dust.appendChild(p);
  }
  document.title = (W.bride || "") + " & " + (W.groom || "") + " — Wedding Invitation";

  // ── Event cards
  var events = $("events");
  (W.events || []).forEach(function (ev) {
    var card = el("article", "event reveal");
    var face = el("div", "face");
    face.appendChild(el("h3", "", ev.name));
    function lettering(kind, label) {
      var s = el("span", "lettering " + kind); s.setAttribute("role", "img"); s.setAttribute("aria-label", label);
      face.appendChild(s);
    }
    if (ev.venue) { lettering("venue", "Venue"); face.appendChild(el("p", "", ev.venue)); }
    if (ev.date || ev.time) lettering("time", "Time");
    if (ev.date) face.appendChild(el("p", "", ev.date));
    if (ev.time) face.appendChild(el("p", "", ev.time));
    var map = ev.mapsUrl || W.mapsUrl;
    if (map) {
      var a = el("a", "", "See the route"); a.href = map; a.target = "_blank"; a.rel = "noopener";
      face.appendChild(a);
    }
    card.appendChild(face);
    card.appendChild(svgUse("spray", "spray s-top"));
    card.appendChild(svgUse("spray", "spray s-bot"));
    events.appendChild(card);
  });
  if (!events.children.length) events.hidden = true;

  if (W.mapsUrl) $("mapsLink").href = W.mapsUrl; else $("route").hidden = true;

  // ── Photo slideshow
  var slides = $("slides"), dots = $("dots"), photos = W.gallery || [];
  if (!photos.length) {
    $("frame").hidden = true;
  } else {
    photos.forEach(function (src, i) {
      var im = new Image(); im.src = src; im.alt = ""; im.loading = "lazy";
      if (!i) im.className = "on";
      slides.appendChild(im);
      if (photos.length > 1) dots.appendChild(el("i", i ? "" : "on"));
    });
    var cur = 0;
    if (photos.length > 1) setInterval(function () {
      slides.children[cur].classList.remove("on"); dots.children[cur].classList.remove("on");
      cur = (cur + 1) % photos.length;
      slides.children[cur].classList.add("on"); dots.children[cur].classList.add("on");
    }, 3500);
  }

  // ── Things to know
  var ICONS = {
    hashtag: "M9 4 7 20M17 4l-2 16M4 9h17M3 15h17",
    sun: "M12 7a5 5 0 1 0 0 10a5 5 0 0 0 0-10zM12 2v2M12 20v2M2 12h2M20 12h2M5 5l1.5 1.5M17.5 17.5 19 19M19 5l-1.5 1.5M6.5 17.5 5 19",
    stay: "M3 19v-8a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2v8M3 15h18M7 9V6h10v3M3 19v2M21 19v2",
    car: "M5 11l1.5-5h11L19 11M3 17v-4a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2v4zM7 14.5a1 1 0 1 0 .01 0M17 14.5a1 1 0 1 0 .01 0M5 17v2M19 17v2",
    dress: "M12 7a2 2 0 1 1 2-2M12 7v2L3 16a1.5 1.5 0 0 0 1 2.5h16A1.5 1.5 0 0 0 21 16l-9-7",
    gift: "M4 11h16v9H4zM3 7h18v4H3zM12 7v13M12 7c-2 0-4-1-4-2.5S10 2 12 7zM12 7c2 0 4-1 4-2.5S14 2 12 7z"
  };
  var tips = $("tips"), ns = "http://www.w3.org/2000/svg";
  (W.thingsToKnow || []).forEach(function (t) {
    var d = el("div", "tip reveal");
    var s = document.createElementNS(ns, "svg"); s.setAttribute("viewBox", "0 0 24 24"); s.setAttribute("aria-hidden", "true");
    var p = document.createElementNS(ns, "path"); p.setAttribute("d", ICONS[t.icon] || ICONS.hashtag); s.appendChild(p);
    d.appendChild(s); d.appendChild(el("h3", "", t.title)); d.appendChild(el("p", "", t.text));
    tips.appendChild(d);
  });
  if (!tips.children.length) $("knowHead").hidden = true;
  if (W.instagramUrl) $("instaLink").href = W.instagramUrl; else $("follow").hidden = true;
  if (!tips.children.length && !W.instagramUrl) { $("know").hidden = true; $("know").previousElementSibling.hidden = true; }

  // ── Countdown
  var cd = $("countdown");
  function tick() {
    var s = Math.floor((date - Date.now()) / 1000);
    if (!valid || s <= 0) { cd.hidden = true; $("cdTitle").textContent = "The celebrations have begun"; clearInterval(timer); return; }
    $("cd-d").textContent = Math.floor(s / 86400);
    $("cd-h").textContent = Math.floor(s / 3600) % 24;
    $("cd-m").textContent = Math.floor(s / 60) % 60;
    $("cd-s").textContent = s % 60;
  }
  var timer = setInterval(tick, 1000); tick();

  // ── Stars
  var stars = $("stars");
  for (var i = 0; i < 70; i++) {
    var st = el("i");
    st.style.cssText = "left:" + (Math.random() * 100) + "%;top:" + (Math.random() * 62) + "%;animation-delay:" + (Math.random() * 3) + "s;opacity:" + (0.4 + Math.random() * 0.6);
    stars.appendChild(st);
  }

  // ── Reveal on scroll
  var io = new IntersectionObserver(function (entries) {
    entries.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); } });
  }, { threshold: 0.15 });
  document.querySelectorAll(".reveal").forEach(function (n) { io.observe(n); });

  // ── Music
  if (W.music) {
    var btn = $("music"), audio = new Audio(W.music);
    audio.loop = true; audio.preload = "none";
    btn.hidden = false;
    btn.addEventListener("click", function () {
      var on = audio.paused;
      if (on) audio.play().catch(function () {}); else audio.pause();
      btn.setAttribute("aria-pressed", on); btn.setAttribute("aria-label", on ? "Pause music" : "Play music");
    });
  }

  // ── RSVP
  var form = $("rsvpForm"), status = $("status");
  var send = $("send");
  if (!W.rsvpEndpoint && W.whatsappNumber) send.textContent = "Reply on WhatsApp";
  form.addEventListener("change", function () { $("guestsRow").hidden = form.attending.value === "No"; });

  function done(attending, viaWhatsApp) {
    form.hidden = true;
    $("thanksMsg").textContent = viaWhatsApp
      ? "WhatsApp has opened with your reply — please press send there to complete your RSVP."
      : attending
      ? "Your reply has been received. We can't wait to celebrate with you!"
      : "Your reply has been received. You will be missed!";
    $("thanks").hidden = false;
  }

  form.addEventListener("submit", function (ev) {
    ev.preventDefault();
    status.textContent = "";
    var name = form.name.value.trim();
    if (!name) { status.textContent = "Please enter your name."; form.name.focus(); return; }
    if (form._gotcha.value) return; // bot
    var attending = form.attending.value === "Yes";
    var data = {
      name: name,
      phone: form.phone.value.trim(),
      attending: form.attending.value,
      guests: attending ? form.guests.value : "0",
      message: form.message.value.trim()
    };

    if (W.rsvpEndpoint) {
      var label = send.textContent;
      send.disabled = true; send.textContent = "Sending…";
      var body = new FormData();
      Object.keys(data).forEach(function (k) { body.append(k, data[k]); });
      // Apps Script web apps don't send CORS headers, so the reply is opaque there.
      var google = /script\.google\.com/.test(W.rsvpEndpoint);
      fetch(W.rsvpEndpoint, google
        ? { method: "POST", body: body, mode: "no-cors" }
        : { method: "POST", body: body, headers: { Accept: "application/json" } })
        .then(function (r) {
          if (!google && !r.ok) throw new Error(r.status);
          done(attending);
        })
        .catch(function () {
          send.disabled = false; send.textContent = label;
          status.textContent = "Sorry, that didn't go through. Please try again.";
        });
    } else if (W.whatsappNumber) {
      var text = "RSVP — " + (W.bride || "") + " & " + (W.groom || "") +
        "\nName: " + data.name +
        "\nAttending: " + data.attending +
        (attending ? "\nGuests: " + data.guests : "") +
        (data.message ? "\nNote: " + data.message : "");
      window.open("https://wa.me/" + W.whatsappNumber + "?text=" + encodeURIComponent(text), "_blank");
      done(attending, true);
    } else {
      status.textContent = "RSVP isn't connected yet — set rsvpEndpoint or whatsappNumber in config.js.";
    }
  });
})();
