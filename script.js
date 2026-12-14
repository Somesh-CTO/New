(function () {
  var W = window.WEDDING || {};
  var date = new Date(W.dateISO);
  var valid = !isNaN(date);

  function ordinal(n) {
    var s = ["th", "st", "nd", "rd"], v = n % 100;
    return n + (s[(v - 20) % 10] || s[v] || s[0]);
  }
  // Format the date in the wedding's own timezone offset, not the visitor's.
  function dateParts() {
    var m = /([+-])(\d\d):?(\d\d)$/.exec(W.dateISO || "");
    var off = m ? (m[1] === "-" ? -1 : 1) * (m[2] * 60 + +m[3]) : 0;
    var d = new Date(date.getTime() + off * 60000);
    var months = ["January","February","March","April","May","June","July","August","September","October","November","December"];
    return ordinal(d.getUTCDate()) + " " + months[d.getUTCMonth()] + " " + d.getUTCFullYear();
  }

  var fields = Object.assign({}, W, {
    dateLong: valid ? dateParts() : "",
    dateOn: valid ? "On " + dateParts() : ""
  });
  document.querySelectorAll("[data-f]").forEach(function (el) {
    el.textContent = fields[el.dataset.f] || "";
  });
  document.title = (W.bride || "") + " & " + (W.groom || "") + " — Wedding Invitation";
  document.getElementById("monogram").textContent = W.monogram || "";

  // Cover photo: show it only if the file actually exists.
  var img = document.getElementById("coverPhoto");
  if (W.coverPhoto) {
    var probe = new Image();
    probe.onload = function () {
      img.setAttribute("href", W.coverPhoto);
      document.querySelector(".arch-placeholder").style.display = "none";
    };
    probe.src = W.coverPhoto;
  }

  var maps = document.getElementById("mapsLink");
  if (W.mapsUrl) maps.href = W.mapsUrl; else maps.remove();

  // Countdown
  var cd = document.getElementById("countdown");
  function tick() {
    var s = Math.floor((date - Date.now()) / 1000);
    if (!valid || s <= 0) { cd.remove(); clearInterval(timer); return; }
    document.getElementById("cd-d").textContent = Math.floor(s / 86400);
    document.getElementById("cd-h").textContent = Math.floor(s / 3600) % 24;
    document.getElementById("cd-m").textContent = Math.floor(s / 60) % 60;
    document.getElementById("cd-s").textContent = s % 60;
  }
  var timer = setInterval(tick, 1000); tick();

  // Reveal on scroll
  var io = new IntersectionObserver(function (entries) {
    entries.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); } });
  }, { threshold: 0.12 });
  document.querySelectorAll(".reveal").forEach(function (el) { io.observe(el); });

  // RSVP
  var form = document.getElementById("rsvpForm");
  var status = document.getElementById("status");
  var guestsRow = document.getElementById("guestsRow");
  form.addEventListener("change", function () {
    guestsRow.hidden = form.attending.value === "No";
  });

  function done(attending) {
    form.hidden = true;
    document.getElementById("thanksMsg").textContent = attending
      ? "Your reply has been received. We can't wait to celebrate with you!"
      : "Your reply has been received. You will be missed!";
    document.getElementById("thanks").hidden = false;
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
      var btn = form.querySelector("button");
      btn.disabled = true; btn.textContent = "Sending…";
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
          btn.disabled = false; btn.textContent = "Send reply";
          status.textContent = "Sorry, that didn't go through. Please try again.";
        });
    } else if (W.whatsappNumber) {
      var text = "RSVP — " + (W.bride || "") + " & " + (W.groom || "") +
        "\nName: " + data.name +
        "\nAttending: " + data.attending +
        (attending ? "\nGuests: " + data.guests : "") +
        (data.message ? "\nNote: " + data.message : "");
      window.open("https://wa.me/" + W.whatsappNumber + "?text=" + encodeURIComponent(text), "_blank");
      done(attending);
    } else {
      status.textContent = "RSVP isn't connected yet — set rsvpEndpoint or whatsappNumber in config.js.";
    }
  });
})();
