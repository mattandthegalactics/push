(function () {
  "use strict";

  var MILESTONES = [
    { offset: -28, title: "Upload master to distributor & lock ISRC/UPC", short: "Distributor upload", owner: "Artist", deliverable: "Deliver WAV + artwork via DistroKid/TuneCore for Spotify, Apple, iTunes & YouTube; confirm Luminate registration" },
    { offset: -24, title: "Book college radio promotion campaign", short: "Book radio promo", owner: "Radio", deliverable: "Confirm 4-8 week NACC college radio push (Planetary Group or peer) & send clean MP3/WAV + one-sheet" },
    { offset: -21, title: "Deliver 15-sec hook early to TikTok & Shorts", short: "TikTok sound live", owner: "Promo Team", deliverable: "Verify distributor delivers official audio to TikTok/IG/Shorts ahead of release; prep pre-save link" },
    { offset: -14, title: "Submit Spotify for Artists editorial pitch", short: "Spotify pitch due", owner: "Promo Team", deliverable: "Complete genre, mood, instrumentation & story pitch inside Spotify for Artists (minimum 14 days before drop)" },
    { offset: -14, title: "Launch daily short-form clip sprint (Artemas loop)", short: "Daily clips start", owner: "Artist", deliverable: "Post 1 vertical clip every day on TikTok, Reels & YouTube Shorts using the same 12-15s hook (Venice Beach / LA sets)" },
    { offset: -7, title: "College radio servicing & DJ outreach", short: "Radio servicing", owner: "Radio", deliverable: "Promoter services 150-300+ college/non-comm stations ahead of add week; verify weekly NACC tracking report" },
    { offset: -3, title: "Send release-week fan & mailing-list alert", short: "Fan chart alert", owner: "Promo Team", deliverable: "Brief fans on Friday-Thursday chart week: stream on Spotify/YouTube + buy $0.99 track on iTunes" },
    { offset: 0, title: "Release Friday — Luminate Chart Week opens", short: "RELEASE DAY", owner: "Artist", deliverable: "Track live on all DSPs + Official YouTube Artist Channel; push iTunes downloads & multi-angle hook clips" },
    { offset: 3, title: "Mid-week comment-reply & YouTube push", short: "Mid-week push", owner: "Promo Team", deliverable: "Post video replies to top comments; boost highest-retention clip; remind fans before Thursday cutoff" },
    { offset: 6, title: "Luminate tracking week closes (Thu 11:59 PM)", short: "Chart week closes", owner: "Promo Team", deliverable: "Final 24-hour push for US iTunes downloads, Spotify streams & YouTube views (new 2027 1:1.5 ratio active)" },
    { offset: 11, title: "Billboard charts publish (Tuesday)", short: "Billboard chart day", owner: "Promo Team", deliverable: "Review Digital Song Sales, Dance/Electronic, Emerging Artists & Hot 100 data; double down on winning clips" }
  ];

  var READINESS = [
    { id: "wav", text: "Mastered lead single WAV ready (no Jumpshare-only links)", meta: "Artist" },
    { id: "distro", text: "Distributor account set up (DistroKid / TuneCore) with ISRC & Luminate tracking", meta: "Artist" },
    { id: "yt", text: "Official YouTube Artist Channel linked (counts on Billboard again Jan 2027)", meta: "Artist" },
    { id: "clips", text: "10-15 vertical 15-second hook clips filmed (AQ8 look, Venice Beach / LA open mics)", meta: "Artist" },
    { id: "radio", text: "College radio promoter quoted (Planetary Group or peer) for Feb 2027 add date", meta: "Radio" },
    { id: "reminders", text: "Calendar reminders set for every upload, pitch, clip-sprint and radio deadline", meta: "Promo Team" }
  ];

  var MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
  var MONTHS_LONG = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
  var DAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
  var OWNER_CLASS = { "Artist": "artist", "Promo Team": "promo", "Radio": "radio" };

  var STATE_KEY = "push-state-v1";
  function loadState() {
    var def = { single: "Ghost Friend — AQ8, Eva D", release: "2027-02-19", owner: "All", month: null };
    try {
      var saved = JSON.parse(localStorage.getItem(STATE_KEY));
      if (saved && typeof saved === "object") {
        if (saved.single) def.single = saved.single;
        if (saved.release) def.release = saved.release;
        if (saved.owner) def.owner = saved.owner;
        if (saved.month) def.month = saved.month;
      }
    } catch (e) {}
    return def;
  }
  function saveState() { try { localStorage.setItem(STATE_KEY, JSON.stringify(state)); } catch (e) {} }
  var state = loadState();

  function $(id) { return document.getElementById(id); }
  function pad(n) { return (n < 10 ? "0" : "") + n; }
  function parse(iso) { var p = iso.split("-"); return new Date(Date.UTC(+p[0], +p[1] - 1, +p[2])); }
  function iso(d) { return d.getUTCFullYear() + "-" + pad(d.getUTCMonth() + 1) + "-" + pad(d.getUTCDate()); }
  function addDays(isoDate, n) { var d = parse(isoDate); d.setUTCDate(d.getUTCDate() + n); return iso(d); }
  function short(isoDate) { var d = parse(isoDate); return DAYS[d.getUTCDay()] + ", " + MONTHS[d.getUTCMonth()] + " " + d.getUTCDate(); }
  function offsetLabel(o) { return o === 0 ? "Release Day" : (o < 0 ? "T" + o + "d" : "T+" + o + "d"); }
  function el(tag, cls, text) { var e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; }
  function todayIso() { var n = new Date(); return n.getFullYear() + "-" + pad(n.getMonth() + 1) + "-" + pad(n.getDate()); }

  function scheduled() {
    return MILESTONES.map(function (m) {
      return { offset: m.offset, title: m.title, short: m.short, owner: m.owner, deliverable: m.deliverable, date: addDays(state.release, m.offset) };
    });
  }
  function filtered() {
    var all = scheduled();
    return state.owner === "All" ? all : all.filter(function (m) { return m.owner === state.owner; });
  }

  function renderKpis() {
    $("kpi-single").textContent = state.single;
    $("kpi-upload").textContent = short(addDays(state.release, -28));
    $("kpi-pitch").textContent = short(addDays(state.release, -14));
    $("kpi-week").textContent = short(state.release) + " – " + short(addDays(state.release, 6));
  }

  function monthsAvailable() {
    var seen = {}, list = [];
    scheduled().forEach(function (m) { var ym = m.date.slice(0, 7); if (!seen[ym]) { seen[ym] = 1; list.push(ym); } });
    return list.sort();
  }

  function renderMonthTabs(months) {
    var wrap = $("month-tabs");
    wrap.textContent = "";
    months.forEach(function (ym) {
      var p = ym.split("-");
      var b = el("button", "pill" + (ym === state.month ? " active" : ""), MONTHS[+p[1] - 1] + " " + p[0]);
      b.type = "button";
      b.setAttribute("role", "tab");
      b.setAttribute("aria-selected", ym === state.month ? "true" : "false");
      b.addEventListener("click", function () { state.month = ym; saveState(); renderCalendar(); });
      wrap.appendChild(b);
    });
  }

  function renderCalendar() {
    var months = monthsAvailable();
    if (months.indexOf(state.month) === -1) {
      var rel = state.release.slice(0, 7);
      state.month = months.indexOf(rel) !== -1 ? rel : months[0];
    }
    renderMonthTabs(months);
    var parts = state.month.split("-");
    var y = +parts[0], mo = +parts[1] - 1;
    var first = new Date(Date.UTC(y, mo, 1));
    var daysInMonth = new Date(Date.UTC(y, mo + 1, 0)).getUTCDate();
    var lead = first.getUTCDay();
    var total = Math.ceil((lead + daysInMonth) / 7) * 7;
    var events = {};
    var items = filtered();
    items.forEach(function (m) { (events[m.date] = events[m.date] || []).push(m); });
    var today = todayIso();

    var root = $("calendar-grid");
    root.textContent = "";
    var cal = el("div", "cal");
    var dow = el("div", "cal-dow");
    DAYS.forEach(function (d) { dow.appendChild(el("div", null, d)); });
    cal.appendChild(dow);
    var grid = el("div", "cal-grid");
    var inMonthCount = 0;
    for (var i = 0; i < total; i++) {
      var d = new Date(Date.UTC(y, mo, 1 - lead + i));
      var key = iso(d);
      var out = d.getUTCMonth() !== mo;
      var evs = events[key] || [];
      var cell = el("div", "cal-cell" + (out ? " out" : "") + (key === today ? " today" : "") + (evs.length && !out ? " has" : ""));
      cell.appendChild(el("div", "cal-num", String(d.getUTCDate())));
      if (!out) {
        evs.forEach(function (m) {
          inMonthCount++;
          var e = el("div", "ev " + (m.offset === 0 ? "release" : OWNER_CLASS[m.owner]), m.short + " (" + m.owner + ")");
          e.title = m.title;
          cell.appendChild(e);
        });
      }
      grid.appendChild(cell);
    }
    cal.appendChild(grid);
    root.appendChild(cal);

    // compact list for small screens (pills collapse to color dots there)
    var list = el("div", "m-list");
    items.filter(function (m) { return m.date.slice(0, 7) === state.month; }).forEach(function (m) {
      list.appendChild(el("div", null, short(m.date) + " — " + m.short + " (" + m.owner + ")"));
    });
    if (!list.childNodes.length) list.appendChild(el("div", null, "No milestones for this filter in " + MONTHS_LONG[mo] + "."));
    root.appendChild(list);
  }

  function renderSchedule() {
    var items = filtered();
    $("schedule-caption").textContent = "Showing " + items.length + " milestones for \u201C" + state.single + "\u201D (" + state.owner + ").";
    var body = $("schedule-body");
    body.textContent = "";
    if (!items.length) {
      var tr0 = el("tr"); var td0 = el("td", "empty", "No milestones match this filter."); td0.colSpan = 5; tr0.appendChild(td0); body.appendChild(tr0); return;
    }
    items.forEach(function (m) {
      var tr = el("tr");
      tr.appendChild(el("td", null, short(m.date)));
      var t = el("td"); t.appendChild(el("span", "badge" + (m.offset === 0 ? " release" : ""), offsetLabel(m.offset))); tr.appendChild(t);
      var o = el("td"); o.appendChild(el("span", "badge " + OWNER_CLASS[m.owner], m.owner)); tr.appendChild(o);
      tr.appendChild(el("td", null, m.title));
      tr.appendChild(el("td", null, m.deliverable));
      body.appendChild(tr);
    });
  }

  function renderAll() { renderKpis(); renderCalendar(); renderSchedule(); }

  // Controls (persisted)
  if (Array.prototype.some.call($("single").options, function (o) { return o.value === state.single; })) $("single").value = state.single;
  if (Array.prototype.some.call($("release").options, function (o) { return o.value === state.release; })) $("release").value = state.release;
  $("single").addEventListener("change", function (e) { state.single = e.target.value; saveState(); renderKpis(); renderSchedule(); });
  $("release").addEventListener("change", function (e) { state.release = e.target.value; state.month = state.release.slice(0, 7); saveState(); renderAll(); });
  var pills = $("owner-pills").querySelectorAll(".pill");
  function syncPills() {
    Array.prototype.forEach.call(pills, function (x) {
      var on = x.getAttribute("data-owner") === state.owner;
      x.classList.toggle("active", on); x.setAttribute("aria-pressed", on ? "true" : "false");
    });
  }
  syncPills();
  Array.prototype.forEach.call(pills, function (b) {
    b.addEventListener("click", function () {
      state.owner = b.getAttribute("data-owner");
      syncPills();
      saveState();
      renderCalendar(); renderSchedule();
    });
  });

  // Checklist (persisted)
  var KEY = "push-readiness-v1";
  function loadChecks() { try { return JSON.parse(localStorage.getItem(KEY)) || {}; } catch (e) { return {}; } }
  function saveChecks(o) { try { localStorage.setItem(KEY, JSON.stringify(o)); } catch (e) { /* storage unavailable */ } }
  var checks = loadChecks();

  function updateProgress() {
    var done = READINESS.filter(function (r) { return checks[r.id]; }).length;
    $("progress-txt").textContent = done + " of " + READINESS.length + " ready";
    $("bar-fill").style.width = (done / READINESS.length * 100) + "%";
  }
  function renderChecklist() {
    var ul = $("checklist");
    ul.textContent = "";
    READINESS.forEach(function (r) {
      var li = el("li", checks[r.id] ? "done" : "");
      var label = el("label");
      var cb = el("input"); cb.type = "checkbox"; cb.checked = !!checks[r.id];
      cb.addEventListener("change", function () {
        checks[r.id] = cb.checked; saveChecks(checks); li.classList.toggle("done", cb.checked); updateProgress();
      });
      label.appendChild(cb);
      label.appendChild(el("span", "ck-text", r.text));
      label.appendChild(el("span", "badge " + (OWNER_CLASS[r.meta] || ""), r.meta));
      li.appendChild(label);
      ul.appendChild(li);
    });
    updateProgress();
  }
  $("reset-checklist").addEventListener("click", function () { checks = {}; saveChecks(checks); renderChecklist(); });

  if (!state.month) state.month = state.release.slice(0, 7);
  renderAll();
  renderChecklist();

  // Make sure the muted loop keeps playing where autoplay is lenient
  var v = document.querySelector("video");
  if (v) { v.muted = true; var p = v.play(); if (p && p.catch) p.catch(function () {}); }
})();
