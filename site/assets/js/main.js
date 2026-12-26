/* Max's Hire, shared UI behaviour */
(function () {
  "use strict";

  /* Mobile nav toggle */
  var nav = document.querySelector(".nav");
  var toggle = document.querySelector(".nav__toggle");
  if (nav && toggle) {
    toggle.addEventListener("click", function () {
      var open = nav.classList.toggle("is-open");
      toggle.setAttribute("aria-expanded", open ? "true" : "false");
    });
  }

  /* Footer year */
  var y = document.querySelectorAll("[data-year]");
  y.forEach(function (el) { el.textContent = new Date().getFullYear(); });

  /* Highlight active nav link by pathname */
  var here = location.pathname.replace(/index\.html$/, "").replace(/\.html$/, "").replace(/\/$/, "");
  document.querySelectorAll(".nav__links a").forEach(function (a) {
    var target = a.getAttribute("href").replace(/index\.html$/, "").replace(/\.html$/, "").replace(/\/$/, "");
    if (target && (here === target || (target !== "" && here.indexOf(target) === 0))) {
      a.classList.add("is-active");
    }
  });
})();

/* -------------------------------------------------------------------------
   Generator sizing calculator
   Runs only where #calc-form exists. Accounts for start-up surge on
   motor/compressor loads (surge factor baked into each appliance).
   ------------------------------------------------------------------------- */
(function () {
  "use strict";
  var form = document.getElementById("calc-form");
  var QUOTE_URL = "/quote";
  if (!form) return;

  // running watts + surge multiplier for start-up (motors/compressors spike)
  var LOADS = {
    lights:        { w: 300,   surge: 1.0 },
    "phone-eftpos":{ w: 150,   surge: 1.0 },
    "coffee-machine":{ w: 1600, surge: 1.2 },
    fridge:        { w: 350,   surge: 3.0 },
    freezer:       { w: 400,   surge: 3.0 },
    "bain-marie":  { w: 1500,  surge: 1.0 },
    fryer:         { w: 2400,  surge: 1.0 },
    "food-truck":  { w: 3500,  surge: 1.6 },
    "power-tools": { w: 1400,  surge: 2.0 },
    compressor:    { w: 1800,  surge: 3.0 },
    "site-lights": { w: 1000,  surge: 1.0 },
    pump:          { w: 1200,  surge: 3.0 },
    "av-sound":    { w: 800,   surge: 1.2 },
    heater:        { w: 2000,  surge: 1.0 }
  };

  // fleet, smallest usable continuous output first (rated watts, w/ headroom)
  var FLEET = [
    { name: "Honda EU32i", kva: "3.2 kVA", max: 3200, cont: 2600, url: QUOTE_URL, img: "/assets/img/honda-eu32i-inverter-generator-1.jpg", note: "Quiet petrol inverter" },
    { name: "Honda EU70is", kva: "7.0 kVA", max: 7000, cont: 5500, url: QUOTE_URL, img: "/assets/img/honda-eu70is-inverter-generator-1.jpg", note: "Electric-start petrol inverter" },
    { name: "Cat 50 kVA diesel trailer", kva: "50 kVA", max: 50000, cont: 40000, url: QUOTE_URL, img: "", note: "Diesel generator on a trailer" },
    { name: "Denyo 60 kVA ultra silent trailer", kva: "60 kVA", max: 60000, cont: 48000, url: QUOTE_URL, img: "/assets/img/denyo-60kva-silent-generator-1.jpg", note: "Ultra silent diesel on a trailer" }
  ];
  var QUOTE_URL_UNUSED = null;

  var out = document.getElementById("calc-output");

  function calc() {
    var running = 0, peakSurge = 0;
    form.querySelectorAll(".appliance").forEach(function (row) {
      var cb = row.querySelector("input[type=checkbox]");
      if (!cb || !cb.checked) return;
      var key = cb.value;
      var qtyEl = row.querySelector(".a-qty");
      var qty = qtyEl ? Math.max(1, parseInt(qtyEl.value, 10) || 1) : 1;
      var load = LOADS[key];
      if (!load) return;
      var run = load.w * qty;
      running += run;
      // surge only applies to the single largest-starting item; approximate by
      // tracking the biggest single-unit surge delta on top of running total
      var surgeDelta = load.w * (load.surge - 1);
      if (surgeDelta > peakSurge) peakSurge = surgeDelta;
    });

    var required = Math.round(running + peakSurge);

    if (required <= 0) {
      out.innerHTML = '<p style="color:var(--on-ink-soft);margin:0">Select what you need to power and we\'ll size a generator for you.</p>';
      return;
    }

    // add 20% safety headroom, recommend smallest unit whose continuous rating covers it
    var withHeadroom = Math.round(required * 1.2);
    var pick = FLEET.find(function (g) { return g.cont >= withHeadroom; });

    var recHtml;
    if (pick) {
      recHtml =
        '<div class="calc__rec">' +
          (pick.img ? '<img src="' + pick.img + '" alt="' + pick.name + '">' : '') +
          '<div>' +
            '<div style="font-family:var(--font-head);font-weight:600;font-size:1.1rem;color:#fff">Recommended: ' + pick.name + ' (' + pick.kva + ')</div>' +
            '<div style="color:var(--on-ink-soft);font-size:.9rem">' + pick.note + ', comfortably covers your load with headroom.</div>' +
            '<a class="btn btn--primary" style="margin-top:.7rem" href="' + pick.url + '">Get a quote for this &rarr;</a>' +
          '</div>' +
        '</div>';
    } else {
      recHtml =
        '<div class="calc__rec"><div>' +
          '<div style="font-family:var(--font-head);font-weight:600;font-size:1.1rem;color:#fff">You need multiple units or a large 3-phase set</div>' +
          '<div style="color:var(--on-ink-soft);font-size:.9rem">Your load is beyond a single portable unit. Call us and we\'ll talk through a bigger diesel set (up to 300 kVA on request) or a combination of units.</div>' +
          '<a class="btn btn--primary" style="margin-top:.7rem" href="tel:+642108771003">Call 021 0877 1003</a>' +
        '</div></div>';
    }

    out.innerHTML =
      '<h3>Estimated power required</h3>' +
      '<div class="calc__watt">' + required.toLocaleString() + ' W <span style="font-size:1rem;color:var(--on-ink-soft)">peak (incl. start-up surge)</span></div>' +
      '<p style="color:var(--on-ink-soft);margin:.4rem 0 0;font-size:.9rem">Running load ' + running.toLocaleString() + ' W + start-up surge. We size with 20% headroom = ~' + withHeadroom.toLocaleString() + ' W.</p>' +
      recHtml;
  }

  form.addEventListener("change", calc);
  form.addEventListener("input", calc);
  calc();
})();

/* Reviews carousel: prev/next buttons + gentle autoplay, pause on hover */
(function () {
  "use strict";
  var rc = document.getElementById("reviews");
  if (!rc) return;
  var track = rc.querySelector(".rc__track");
  var slide = rc.querySelector(".rc__slide");
  if (!track || !slide) return;
  function step() { return slide.getBoundingClientRect().width + 22; }
  document.querySelectorAll("[data-rc]").forEach(function (b) {
    b.addEventListener("click", function () {
      track.scrollBy({ left: (b.getAttribute("data-rc") === "next" ? 1 : -1) * step(), behavior: "smooth" });
    });
  });
  var timer = setInterval(auto, 5000), paused = false;
  function auto() {
    if (paused) return;
    if (track.scrollLeft + track.clientWidth >= track.scrollWidth - 4) {
      track.scrollTo({ left: 0, behavior: "smooth" });
    } else {
      track.scrollBy({ left: step(), behavior: "smooth" });
    }
  }
  rc.addEventListener("mouseenter", function () { paused = true; });
  rc.addEventListener("mouseleave", function () { paused = false; });
})();

/* Prefill the quote form's unit dropdown from ?unit= or ?item= (from fleet/equipment CTAs) */
(function () {
  "use strict";
  var sel = document.getElementById("unit");
  if (!sel) return;
  var params = new URLSearchParams(location.search);
  var want = params.get("unit") || params.get("item");
  if (!want) return;
  for (var i = 0; i < sel.options.length; i++) {
    if (sel.options[i].value === want) { sel.selectedIndex = i; break; }
  }
  if (params.get("urgent")) {
    var u = document.querySelector('input[name="urgent"]');
    if (u) u.checked = true;
  }
})();

/* Close the mobile menu after a nav click, or when Escape is pressed */
(function () {
  var nav = document.querySelector(".nav");
  var toggle = document.querySelector(".nav__toggle");
  function closeNav() {
    if (!nav) return;
    nav.classList.remove("is-open");
    if (toggle) toggle.setAttribute("aria-expanded", "false");
  }
  if (nav) {
    nav.querySelectorAll(".nav__links a").forEach(function (a) {
      a.addEventListener("click", closeNav);
    });
  }
  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape") closeNav();
  });
})();

/* Cookie notice. Google Consent Mode starts as "granted" in each page's <head>,
   unless the visitor chose Essential only, which turns analytics + ads cookies off. */
(function () {
  "use strict";
  var KEY = "mh_cookie_choice";
  var note = null, opener = null;

  function saved() { try { return localStorage.getItem(KEY); } catch (e) { return null; } }

  function clearGoogleCookies() {
    var host = location.hostname.split(".");
    document.cookie.split(";").forEach(function (c) {
      var name = c.split("=")[0].trim();
      if (!/^(_ga|_gcl|_gid|_gat)/.test(name)) return;
      var base = name + "=; Max-Age=0; path=/";
      document.cookie = base;
      for (var i = 0; i < host.length - 1; i++) {
        document.cookie = base + "; domain=." + host.slice(i).join(".");
      }
    });
  }

  function choose(choice) {
    var v = choice === "accept" ? "granted" : "denied";
    try { localStorage.setItem(KEY, choice); } catch (e) {}
    if (typeof gtag === "function") {
      gtag("consent", "update", { ad_storage: v, ad_user_data: v, ad_personalization: v, analytics_storage: v });
    }
    if (v === "denied") clearGoogleCookies();
    if (note) { note.remove(); note = null; }
    if (opener) { opener.focus(); opener = null; }
  }

  function show() {
    if (note) return;
    note = document.createElement("section");
    note.className = "cookie-note";
    note.setAttribute("aria-label", "Cookie notice");
    note.innerHTML =
      '<p>We use Google cookies to see how our site and ads are working. <a href="/cookies">Cookie Policy</a> &middot; <a href="/privacy">Privacy Policy</a></p>' +
      '<div class="cookie-note__btns">' +
        '<button type="button" class="btn btn--primary" data-choice="accept">Accept</button>' +
        '<button type="button" class="btn btn--ghost" data-choice="essential">Essential only</button>' +
      '</div>';
    note.addEventListener("click", function (e) {
      var b = e.target.closest("[data-choice]");
      if (b) choose(b.getAttribute("data-choice"));
    });
    /* Near the top of the page so keyboard users reach it early */
    var skip = document.querySelector(".skip-link");
    if (skip) skip.insertAdjacentElement("afterend", note);
    else document.body.insertBefore(note, document.body.firstChild);
  }

  document.querySelectorAll("[data-cookie-settings]").forEach(function (b) {
    b.addEventListener("click", function () {
      show();
      opener = b;
      note.querySelector("button").focus({ preventScroll: true });
    });
  });

  var c = saved();
  if (c !== "accept" && c !== "essential") show();
})();
