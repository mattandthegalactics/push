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

  var OLD_SALLY = "Sally — Gemini (Current Push · In Progress)", NEW_SALLY = "Sally — AQ8 feat. Gemini (Current Push · In Progress)";
  var DEFAULT_SINGLES = [
    "Sally — AQ8 feat. Gemini (Current Push · In Progress)",
    "Just Can Taste the Rain — Gemini (Next Up)",
    "Summer Is Over — Gemini",
    "Ghost Friend — AQ8, Eva D",
    "Roller Blade (Dark Wave)",
    "Luna",
    "Starseed"
  ];

  var MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
  var MONTHS_LONG = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
  var DAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
  var OWNER_CLASS = { "Artist": "artist", "Promo Team": "promo", "Radio": "radio" };

  // ---------- small helpers ----------
  function $(id) { return document.getElementById(id); }
  function pad(n) { return (n < 10 ? "0" : "") + n; }
  function parse(iso) { var p = iso.split("-"); return new Date(Date.UTC(+p[0], +p[1] - 1, +p[2])); }
  function iso(d) { return d.getUTCFullYear() + "-" + pad(d.getUTCMonth() + 1) + "-" + pad(d.getUTCDate()); }
  function addDays(isoDate, n) { var d = parse(isoDate); d.setUTCDate(d.getUTCDate() + n); return iso(d); }
  function short(isoDate) { var d = parse(isoDate); return DAYS[d.getUTCDay()] + ", " + MONTHS[d.getUTCMonth()] + " " + d.getUTCDate(); }
  function offsetLabel(o) { return o === 0 ? "Release Day" : (o < 0 ? "T" + o + "d" : "T+" + o + "d"); }
  function el(tag, cls, text) { var e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; }
  function todayIso() { var n = new Date(); return n.getFullYear() + "-" + pad(n.getMonth() + 1) + "-" + pad(n.getDate()); }
  function readJson(k) { try { return JSON.parse(localStorage.getItem(k)); } catch (e) { return null; } }
  function isObj(x) { return x && typeof x === "object" && !Array.isArray(x); }
  function safeUrl(u) {
    if (typeof u !== "string") return null;
    u = u.trim();
    if (!/^https:\/\/[^\s]+$/i.test(u)) return null;
    try { var x = new URL(u); return x.protocol === "https:" && x.hostname.indexOf(".") > 0 ? x.href : null; } catch (e) { return null; }
  }
  function extLink(href, text) { var x = el("a", null, text); x.href = href; if (/^https?:/.test(href)) { x.target = "_blank"; x.rel = "noopener"; } x.addEventListener("click", function (e) { e.stopPropagation(); }); return x; }

  // ---------- multi-artist store (localStorage: push-artists-v2) ----------
  var STORE_KEY = "push-artists-v2";
  var LEGACY_STATE = "push-state-v1", LEGACY_READY = "push-readiness-v1", LEGACY_REG = "push-registrations-v1";
  var DEFAULT_ID = "gemini";

  function blankArtist(id, name, isDefault, pro) {
    return { id: id, name: name, isDefault: !!isDefault, singles: [], single: "", release: "2027-02-19", owner: "All", month: null,
      readiness: {}, reg: { pro: pro === "ASCAP" ? "ASCAP" : "BMI", checks: {} }, milestones: {}, products: { checks: {}, urls: {} }, stores: [], sales: [], accounts: {}, media: [], mediaMonth: null, shows: [], ids: { isrc: "", isrcChecked: false, soundcloud: "", scChecked: false } };
  }
  var SALE_STORES = ["Fourthwall", "Supliful", "Printify", "ShineOn", "Tune Gooding", "Other"];
  function normalizeSale(x) {
    if (!isObj(x)) return null;
    var units = Number(x.units), rev = Number(x.revenue);
    if (typeof x.date !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(x.date)) return null;
    if (!isFinite(units) || units < 1 || !isFinite(rev) || rev < 0) return null;
    return { id: typeof x.id === "string" && x.id ? x.id : "sale" + Math.random().toString(36).slice(2, 10),
      store: SALE_STORES.indexOf(x.store) > -1 ? x.store : "Other", date: x.date, units: Math.round(units),
      revenue: Math.round(rev * 100) / 100, note: typeof x.note === "string" ? x.note.slice(0, 80) : "", ts: typeof x.ts === "number" ? x.ts : 0 };
  }
  function normalizeArtist(a) {
    if (!isObj(a) || typeof a.id !== "string" || typeof a.name !== "string") return null;
    var b = blankArtist(a.id, a.name, a.isDefault || a.id === DEFAULT_ID, a.reg && a.reg.pro);
    if (Array.isArray(a.singles)) b.singles = a.singles.filter(function (s) { return typeof s === "string" && s; });
    if (typeof a.single === "string") b.single = a.single;
    if (typeof a.release === "string" && /^\d{4}-\d{2}-\d{2}$/.test(a.release)) b.release = a.release;
    if (typeof a.owner === "string") b.owner = a.owner;
    if (typeof a.month === "string") b.month = a.month;
    if (isObj(a.readiness)) b.readiness = a.readiness;
    if (isObj(a.reg) && isObj(a.reg.checks)) b.reg.checks = a.reg.checks;
    if (isObj(a.milestones)) b.milestones = a.milestones;
    if (isObj(a.products)) { if (isObj(a.products.checks)) b.products.checks = a.products.checks; if (isObj(a.products.urls)) b.products.urls = a.products.urls; }
    if (Array.isArray(a.stores)) b.stores = a.stores.filter(function (s) { return isObj(s) && typeof s.id === "string" && typeof s.name === "string"; }).map(function (s) { return { id: s.id, name: s.name, url: typeof s.url === "string" ? s.url : "", checked: !!s.checked }; });
    if (Array.isArray(a.sales)) b.sales = a.sales.map(normalizeSale).filter(function (x) { return x; });
    if (isObj(a.accounts)) ["sf-fourthwall", "sf-supliful"].forEach(function (k) { if (typeof a.accounts[k] === "string") b.accounts[k] = a.accounts[k].slice(0, 120); });
    if (Array.isArray(a.media)) b.media = a.media.map(normalizeMedia).filter(function (x) { return x; });
    if (typeof a.mediaMonth === "string" && /^\d{4}-\d{2}$/.test(a.mediaMonth)) b.mediaMonth = a.mediaMonth;
    if (Array.isArray(a.shows)) b.shows = a.shows.map(normalizeShow).filter(function (x) { return x; });
    if (isObj(a.ids)) {
      if (typeof a.ids.isrc === "string") b.ids.isrc = a.ids.isrc.slice(0, 20);
      if (typeof a.ids.soundcloud === "string") b.ids.soundcloud = a.ids.soundcloud.slice(0, 300);
      b.ids.isrcChecked = !!a.ids.isrcChecked; b.ids.scChecked = !!a.ids.scChecked;
    }
    // credit update: releases go out under AQ8 feat. Gemini
    b.singles = b.singles.map(function (x) { return x === OLD_SALLY ? NEW_SALLY : x; }).filter(function (x, i, arr) { return arr.indexOf(x) === i; });
    if (b.single === OLD_SALLY) b.single = NEW_SALLY;
    if (b.single && b.singles.indexOf(b.single) === -1) b.singles.push(b.single);
    return b;
  }
  function buildGemini() {
    var g = blankArtist(DEFAULT_ID, "Gemini (of THEALIENZ)", true, "BMI");
    g.singles = DEFAULT_SINGLES.slice();
    g.single = DEFAULT_SINGLES[0];
    // migrate everything Matthew already saved under the v1 keys
    var st = readJson(LEGACY_STATE), rd = readJson(LEGACY_READY), rg = readJson(LEGACY_REG);
    if (isObj(st)) {
      if (typeof st.single === "string" && st.single) { g.single = st.single; if (g.singles.indexOf(st.single) === -1) g.singles.push(st.single); }
      if (typeof st.release === "string" && /^\d{4}-\d{2}-\d{2}$/.test(st.release)) g.release = st.release;
      if (typeof st.owner === "string") g.owner = st.owner;
      if (typeof st.month === "string") g.month = st.month;
    }
    if (isObj(rd)) g.readiness = rd;
    if (isObj(rg)) {
      if (rg.pro === "BMI" || rg.pro === "ASCAP") g.reg.pro = rg.pro;
      if (isObj(rg.checks)) g.reg.checks = rg.checks;
    }
    return g;
  }
  function loadStore() {
    var s = readJson(STORE_KEY), out = { v: 2, activeId: DEFAULT_ID, artists: [] };
    if (isObj(s) && Array.isArray(s.artists)) {
      s.artists.forEach(function (a) { var n = normalizeArtist(a); if (n) out.artists.push(n); });
      if (typeof s.activeId === "string") out.activeId = s.activeId;
    }
    var hasDefault = out.artists.some(function (a) { return a.id === DEFAULT_ID; });
    if (!hasDefault) out.artists.unshift(buildGemini());
    if (!out.artists.some(function (a) { return a.id === out.activeId; })) out.activeId = DEFAULT_ID;
    return out;
  }
  var store = loadStore();
  function save() { try { localStorage.setItem(STORE_KEY, JSON.stringify(store)); } catch (e) { /* storage unavailable */ } }
  function A() { for (var i = 0; i < store.artists.length; i++) if (store.artists[i].id === store.activeId) return store.artists[i]; return store.artists[0]; }
  function actName() { return A().name; }
  save(); // writes the migrated profile immediately; legacy v1 keys are left untouched

  // ---------- schedule / calendar ----------
  function mkey(idx) { var a = A(); return a.single + "@" + a.release + "#" + idx; }
  function scheduled() {
    var a = A();
    return MILESTONES.map(function (m, i) {
      var k = mkey(i);
      return { idx: i, key: k, done: !!a.milestones[k], offset: m.offset, title: m.title, short: m.short, owner: m.owner, deliverable: m.deliverable, date: addDays(a.release, m.offset) };
    });
  }
  function filtered() {
    var all = scheduled(), o = A().owner;
    return o === "All" ? all : all.filter(function (m) { return m.owner === o; });
  }
  function refocus(scope, key) {
    var root = $(scope); if (!root) return;
    var nodes = root.querySelectorAll("[data-mkey]");
    for (var i = 0; i < nodes.length; i++) if (nodes[i].getAttribute("data-mkey") === key) { nodes[i].focus(); return; }
  }
  function toggleMilestone(key, scope) {
    var a = A();
    if (a.milestones[key]) delete a.milestones[key]; else a.milestones[key] = true;
    save(); renderCalendar(); renderSchedule();
    if (scope) refocus(scope, key);
  }

  function renderKpis() {
    var a = A();
    $("kpi-single").textContent = a.single || "—";
    $("kpi-single-sub").textContent = a.isDefault ? "THEALIENZ / AQ8" : a.name;
    $("kpi-upload").textContent = short(addDays(a.release, -28));
    $("kpi-pitch").textContent = short(addDays(a.release, -14));
    $("kpi-week").textContent = short(a.release) + " – " + short(addDays(a.release, 6));
  }

  function monthsAvailable() {
    var seen = {}, list = [];
    scheduled().forEach(function (m) { var ym = m.date.slice(0, 7); if (!seen[ym]) { seen[ym] = 1; list.push(ym); } });
    return list.sort();
  }

  function renderMonthTabs(months) {
    var a = A();
    var wrap = $("month-tabs");
    wrap.textContent = "";
    months.forEach(function (ym) {
      var p = ym.split("-");
      var b = el("button", "pill" + (ym === a.month ? " active" : ""), MONTHS[+p[1] - 1] + " " + p[0]);
      b.type = "button";
      b.setAttribute("role", "tab");
      b.setAttribute("aria-selected", ym === a.month ? "true" : "false");
      b.addEventListener("click", function () { a.month = ym; save(); renderCalendar(); });
      wrap.appendChild(b);
    });
    var i = months.indexOf(a.month);
    var prev = $("month-prev"), next = $("month-next");
    prev.disabled = i <= 0; next.disabled = i >= months.length - 1;
    prev.onclick = function () { if (i > 0) { a.month = months[i - 1]; save(); renderCalendar(); } };
    next.onclick = function () { if (i < months.length - 1) { a.month = months[i + 1]; save(); renderCalendar(); } };
  }

  function renderCalendar() {
    var a = A();
    var months = monthsAvailable();
    if (months.indexOf(a.month) === -1) {
      var rel = a.release.slice(0, 7);
      a.month = months.indexOf(rel) !== -1 ? rel : months[0];
    }
    renderMonthTabs(months);
    var all = scheduled();
    var doneCount = all.filter(function (m) { return m.done; }).length;
    $("cal-counter").textContent = doneCount + " of " + all.length + " milestones done";
    $("cal-bar").style.width = (doneCount / all.length * 100) + "%";

    var parts = a.month.split("-");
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
    for (var i = 0; i < total; i++) {
      var d = new Date(Date.UTC(y, mo, 1 - lead + i));
      var key = iso(d);
      var out = d.getUTCMonth() !== mo;
      var evs = events[key] || [];
      var cell = el("div", "cal-cell" + (out ? " out" : "") + (key === today ? " today" : "") + (evs.length && !out ? " has" : ""));
      cell.appendChild(el("div", "cal-num", String(d.getUTCDate())));
      if (!out) {
        evs.forEach(function (m) {
          var cls = m.offset === 0 ? "release" : OWNER_CLASS[m.owner];
          var e = el("button", "ev " + cls + (m.done ? " done" : ""), (m.done ? "✓ " : "") + m.short + " (" + m.owner + ")");
          e.type = "button";
          e.setAttribute("aria-pressed", m.done ? "true" : "false");
          e.setAttribute("data-mkey", m.key);
          e.title = (m.done ? "Done — click to undo: " : "Click to check off: ") + m.title;
          e.addEventListener("click", function () { toggleMilestone(m.key, "calendar-grid"); });
          cell.appendChild(e);
        });
      }
      grid.appendChild(cell);
    }
    cal.appendChild(grid);
    root.appendChild(cal);

    // checkable list for small screens (calendar pills collapse to color bars there)
    var list = el("div", "m-list");
    list.appendChild(el("div", "m-list-head", "Tap to check off · " + MONTHS_LONG[mo]));
    var any = false;
    items.filter(function (m) { return m.date.slice(0, 7) === a.month; }).forEach(function (m) {
      any = true;
      var row = el("label", "m-row" + (m.done ? " done" : ""));
      var cb = el("input"); cb.type = "checkbox"; cb.checked = m.done; cb.setAttribute("data-mkey", m.key);
      cb.addEventListener("change", function () { toggleMilestone(m.key, "calendar-grid"); });
      row.appendChild(cb);
      row.appendChild(el("span", "m-row-text", short(m.date) + " — " + m.short + " (" + m.owner + ")"));
      list.appendChild(row);
    });
    if (!any) list.appendChild(el("div", null, "No milestones for this filter in " + MONTHS_LONG[mo] + "."));
    root.appendChild(list);
  }

  function renderSchedule() {
    var a = A();
    var items = filtered();
    var doneCount = items.filter(function (m) { return m.done; }).length;
    $("schedule-caption").textContent = "Showing " + items.length + " milestones for \u201C" + (a.single || "no single yet") + "\u201D (" + a.owner + ") — " + doneCount + " done. Check items off here or on the calendar.";
    var body = $("schedule-body");
    body.textContent = "";
    if (!items.length) {
      var tr0 = el("tr"); var td0 = el("td", "empty", "No milestones match this filter."); td0.colSpan = 6; tr0.appendChild(td0); body.appendChild(tr0); return;
    }
    items.forEach(function (m) {
      var tr = el("tr", m.done ? "row-done" : "");
      var c = el("td", "done-cell");
      var cb = el("input"); cb.type = "checkbox"; cb.className = "row-check"; cb.checked = m.done; cb.setAttribute("data-mkey", m.key); cb.setAttribute("aria-label", "Done: " + m.title);
      cb.addEventListener("change", function () { toggleMilestone(m.key, "schedule-body"); });
      c.appendChild(cb); tr.appendChild(c);
      tr.appendChild(el("td", null, short(m.date)));
      var t = el("td"); t.appendChild(el("span", "badge" + (m.offset === 0 ? " release" : ""), offsetLabel(m.offset))); tr.appendChild(t);
      var o = el("td"); o.appendChild(el("span", "badge " + OWNER_CLASS[m.owner], m.owner)); tr.appendChild(o);
      tr.appendChild(el("td", null, m.title));
      tr.appendChild(el("td", null, m.deliverable));
      body.appendChild(tr);
    });
  }

  // ---------- Campaign Setup controls ----------
  function renderIds() {
    var a = A(), d = a.ids;
    var ic = $("isrc-check"), ii = $("isrc-input"), sc = $("sc-check"), si = $("sc-input"), so = $("sc-open");
    ic.checked = d.isrcChecked; sc.checked = d.scChecked;
    if (document.activeElement !== ii) ii.value = d.isrc;
    if (document.activeElement !== si) si.value = d.soundcloud;
    $("isrc-row").classList.toggle("on", d.isrcChecked); $("sc-row").classList.toggle("on", d.scChecked);
    var u = safeUrl(d.soundcloud);
    if (u) { so.href = u; so.hidden = false; } else { so.removeAttribute("href"); so.hidden = true; }
  }
  $("isrc-check").addEventListener("change", function (e) { A().ids.isrcChecked = e.target.checked; save(); renderIds(); });
  $("sc-check").addEventListener("change", function (e) { A().ids.scChecked = e.target.checked; save(); renderIds(); });
  $("isrc-input").addEventListener("input", function (e) { A().ids.isrc = e.target.value.trim(); save(); });
  $("sc-input").addEventListener("input", function (e) { A().ids.soundcloud = e.target.value.trim(); save(); renderIds(); });
  $("sc-input").addEventListener("change", function (e) {
    var v = e.target.value.trim();
    if (v && !/^[a-z][a-z0-9+.-]*:/i.test(v) && /^[^\s/]+\.[^\s/]+/.test(v)) { v = "https://" + v; e.target.value = v; A().ids.soundcloud = v; save(); renderIds(); }
  });

  function renderSetup() {
    var a = A();
    renderIds();
    var sel = $("single");
    sel.textContent = "";
    if (!a.single) { var ph = el("option", null, "— choose or add a single —"); ph.value = ""; ph.disabled = true; sel.appendChild(ph); }
    a.singles.forEach(function (s) { var o = el("option", null, s); o.value = s; sel.appendChild(o); });
    var add = el("option", null, "+ Add single…"); add.value = "__add__"; sel.appendChild(add);
    sel.value = a.single || "";
    $("release").value = a.release;
    var pills = $("owner-pills").querySelectorAll(".pill");
    Array.prototype.forEach.call(pills, function (x) {
      var on = x.getAttribute("data-owner") === a.owner;
      x.classList.toggle("active", on); x.setAttribute("aria-pressed", on ? "true" : "false");
    });
  }
  $("single").addEventListener("change", function (e) {
    var a = A();
    if (e.target.value === "__add__") {
      e.target.value = a.single || "";
      $("single-form").hidden = false; $("single-input").value = ""; $("single-input").focus();
      return;
    }
    a.single = e.target.value; save(); renderAll();
  });
  $("single-form").addEventListener("submit", function (e) {
    e.preventDefault();
    var name = $("single-input").value.replace(/\s+/g, " ").trim();
    if (!name) return;
    var a = A();
    if (a.singles.indexOf(name) === -1) a.singles.push(name);
    a.single = name; $("single-form").hidden = true; save(); renderAll();
  });
  $("single-cancel").addEventListener("click", function () { $("single-form").hidden = true; });
  $("release").addEventListener("change", function (e) { var a = A(); a.release = e.target.value; a.month = a.release.slice(0, 7); save(); renderAll(); });
  Array.prototype.forEach.call($("owner-pills").querySelectorAll(".pill"), function (b) {
    b.addEventListener("click", function () { A().owner = b.getAttribute("data-owner"); save(); renderSetup(); renderCalendar(); renderSchedule(); });
  });

  // ---------- Artist switcher ----------
  var newPro = "BMI";
  function setStatus(msg) { $("artist-status").textContent = msg || ""; }
  function renderArtistBar() {
    var wrap = $("artist-pills");
    wrap.textContent = "";
    store.artists.forEach(function (x) {
      var on = x.id === store.activeId;
      var b = el("button", "pill" + (on ? " active" : ""), x.name);
      b.type = "button"; b.setAttribute("aria-pressed", on ? "true" : "false");
      b.addEventListener("click", function () { if (x.id !== store.activeId) setActive(x.id); });
      wrap.appendChild(b);
    });
    $("delete-artist-btn").hidden = A().isDefault;
  }
  function closeArtistForms() { $("artist-form").hidden = true; $("delete-confirm").hidden = true; $("add-artist-btn").setAttribute("aria-expanded", "false"); $("single-form").hidden = true; }
  function setActive(id) {
    store.activeId = id; closeArtistForms(); setStatus(""); save(); renderAll();
  }
  $("add-artist-btn").addEventListener("click", function () {
    var f = $("artist-form"); var open = f.hidden;
    closeArtistForms();
    f.hidden = !open; $("add-artist-btn").setAttribute("aria-expanded", open ? "true" : "false");
    if (open) { $("artist-form-msg").textContent = ""; $("new-artist-name").focus(); }
  });
  $("cancel-artist-btn").addEventListener("click", closeArtistForms);
  Array.prototype.forEach.call($("new-artist-pro").querySelectorAll(".pill"), function (b) {
    b.addEventListener("click", function () {
      newPro = b.getAttribute("data-pro");
      Array.prototype.forEach.call($("new-artist-pro").querySelectorAll(".pill"), function (x) {
        var on = x === b; x.classList.toggle("active", on); x.setAttribute("aria-pressed", on ? "true" : "false");
      });
    });
  });
  $("artist-form").addEventListener("submit", function (e) {
    e.preventDefault();
    var name = $("new-artist-name").value.replace(/\s+/g, " ").trim();
    var single = $("new-artist-single").value.replace(/\s+/g, " ").trim();
    if (!name) { $("artist-form-msg").textContent = "Please enter an artist name."; $("new-artist-name").focus(); return; }
    var id = "a" + Date.now().toString(36) + Math.floor(Math.random() * 1296).toString(36);
    var a = blankArtist(id, name, false, newPro);
    if (single) { a.singles = [single]; a.single = single; }
    store.artists.push(a);
    $("new-artist-name").value = ""; $("new-artist-single").value = "";
    store.activeId = id; closeArtistForms(); save(); renderAll();
    setStatus("Created " + name + " — the whole dashboard is now showing " + name + ".");
  });
  $("delete-artist-btn").addEventListener("click", function () {
    var a = A(); if (a.isDefault) return;
    closeArtistForms();
    $("delete-confirm-text").textContent = "Delete " + a.name + " and all of their checkboxes, links and storefronts? This cannot be undone.";
    $("delete-confirm").hidden = false;
  });
  $("delete-no").addEventListener("click", function () { $("delete-confirm").hidden = true; });
  $("delete-yes").addEventListener("click", function () {
    var a = A(); if (a.isDefault) return;
    var nm = a.name;
    store.artists = store.artists.filter(function (x) { return x.id !== a.id; });
    store.activeId = DEFAULT_ID; closeArtistForms(); save(); renderAll();
    setStatus("Deleted " + nm + ". Showing " + A().name + ".");
  });

  // ---------- Launch readiness checklist (per artist) ----------
  function updateProgress() {
    var checks = A().readiness;
    var done = READINESS.filter(function (r) { return checks[r.id]; }).length;
    $("progress-txt").textContent = done + " of " + READINESS.length + " ready";
    $("bar-fill").style.width = (done / READINESS.length * 100) + "%";
  }
  function renderChecklist() {
    var checks = A().readiness;
    var ul = $("checklist");
    ul.textContent = "";
    READINESS.forEach(function (r) {
      var li = el("li", checks[r.id] ? "done" : "");
      var label = el("label");
      var cb = el("input"); cb.type = "checkbox"; cb.checked = !!checks[r.id];
      cb.addEventListener("change", function () {
        checks[r.id] = cb.checked; save(); li.classList.toggle("done", cb.checked); updateProgress();
      });
      label.appendChild(cb);
      label.appendChild(el("span", "ck-text", r.text));
      label.appendChild(el("span", "badge " + (OWNER_CLASS[r.meta] || ""), r.meta));
      li.appendChild(label);
      ul.appendChild(li);
    });
    updateProgress();
  }
  $("reset-checklist").addEventListener("click", function () { A().readiness = {}; save(); renderChecklist(); });

  // ---------- Registration hub ----------
  var PERSON = {
    luminate: { kind: "person", name: "Rob Jonas", title: "Chief Executive Officer", url: "https://www.linkedin.com/in/rjonas" },
    BMI: { kind: "company", name: "Mike O\u2019Neill", title: "President & CEO", url: "https://www.linkedin.com/company/bmi", label: "BMI company page on LinkedIn" },
    ASCAP: { kind: "company", name: "Elizabeth Matthews", title: "Chief Executive Officer", url: "https://www.linkedin.com/company/ascap", label: "ASCAP company page on LinkedIn" },
    soundexchange: { kind: "person", name: "Michael Huppe", title: "President & CEO", url: "https://www.linkedin.com/in/michaelhuppe" },
    mlc: { kind: "person", name: "Kris Ahrend", title: "Chief Executive Officer", url: "https://www.linkedin.com/in/kris-ahrend" },
    isrc: { kind: "company", name: "", title: "", url: "https://www.linkedin.com/company/riaa", label: "RIAA company page on LinkedIn (RIAA runs the US ISRC Agency)" },
    mediabase: { kind: "company", name: "Alissa Pollack", title: "President, Mediabase", url: "https://www.linkedin.com/company/rcsworks", label: "RCS company page on LinkedIn (Mediabase\u2019s parent)" }
  };
  var PROS = {
    BMI: { name: "BMI", note: "Selected PRO for this artist.", links: [["Join BMI", "https://www.bmi.com/join"], ["BMI contact", "https://www.bmi.com/contact-us"]],
      contact: [["Creators & publishers", "tel:+18442644255", "(844) 264-4255"], ["International", "tel:+16154012200", "+1 (615) 401-2200"], ["Email", "mailto:creators@bmi.com", "creators@bmi.com"]], person: PERSON.BMI },
    ASCAP: { name: "ASCAP", note: "Selected PRO for this artist.", links: [["Join ASCAP", "https://www.ascap.com/join"], ["ASCAP contact", "https://www.ascap.com/contact-us"]],
      contact: [["Global Member Services", "tel:+18009527227", "1-800-95-ASCAP (1-800-952-7227)"], ["New York office", "tel:+12126216000", "(212) 621-6000"], ["Los Angeles office", "tel:+13238831000", "(323) 883-1000"], ["Email", "https://www.ascap.com/contact-us", "Contact form only"]], person: PERSON.ASCAP }
  };
  var REGS = [
    { id: "luminate", title: "Luminate", desc: "Billboard chart tracking — register the title/product (UPC), recording (ISRC) and artist.", links: [["Registration guide", "https://support.luminatedata.com/portal/en/kb/articles/music-registration"], ["Contact", "https://luminatedata.com/contact-us/"]], contact: [["Email", "https://luminatedata.com/contact-us/", "Contact form only"]], person: PERSON.luminate },
    { id: "pro", title: "PRO Registration", desc: "Performance royalties for songwriters and publishers.", pro: true },
    { id: "soundexchange", title: "SoundExchange", desc: "Digital radio and satellite performance royalties for featured artists and rights owners. Registering is free.", links: [["Register", "https://www.soundexchange.com/register/"], ["Contact", "https://www.soundexchange.com/contact/"]], contact: [["Phone", "tel:+12026405858", "202-640-5858"], ["Registrant account support", "mailto:accounts@soundexchange.com", "accounts@soundexchange.com"]], person: PERSON.soundexchange },
    { id: "mlc", title: "The MLC", desc: "US streaming and download mechanical royalties for songwriters and publishers.", links: [["The MLC", "https://www.themlc.com/"], ["Member portal", "https://portal.themlc.com/"], ["Contact", "https://www.themlc.com/contact"]], contact: [["Support phone", "tel:+16154883653", "615-488-3653"], ["Member support", "https://portal.themlc.com/contact-us", "portal contact form"], ["Press", "mailto:press@themlc.com", "press@themlc.com"], ["Partnerships", "mailto:partnerships@themlc.com", "partnerships@themlc.com"]], person: PERSON.mlc },
    { id: "isrc", title: "ISRC & UPC Codes (US ISRC Agency · RIAA)", desc: "Get ISRCs for each recording and a UPC for each release — usually assigned by your distributor, or apply via the US ISRC Agency.", links: [["US ISRC Agency", "https://usisrc.org/"], ["Contact", "https://usisrc.org/contact-isrc/"]], contact: [["Email", "mailto:ISRC@riaa.com", "ISRC@riaa.com"]], person: PERSON.isrc },
    { id: "mediabase", title: "Mediabase", desc: "Commercial radio airplay tracking used by Billboard. Submit new music for airplay tracking.", links: [["Upload music for airplay tracking", "https://home.mediabase.com/new-music-notification/"], ["FAQ & contacts", "https://www2.mediabase.com/mbapp/FAQ"]], contact: [["Support", "tel:+18777741076", "877-774-1076"], ["Support email", "mailto:support@mediabase.com", "support@mediabase.com"], ["Music industry", "mailto:alissapollack@mediabase.com", "alissapollack@mediabase.com"]], person: PERSON.mediabase }
  ];
  function contactLines(contact) {
    var c = el("div", "reg-contact");
    contact.forEach(function (k) { var s = el("span", "c-line"); s.appendChild(document.createTextNode(k[0] + ": ")); s.appendChild(extLink(k[1], k[2])); c.appendChild(s); });
    return c;
  }
  function personLine(p) {
    var d = el("div", "reg-person");
    d.appendChild(el("span", "c-label", "Key contact: "));
    var who = p.name ? p.name + (p.title ? " · " + p.title : "") + " — " : "";
    if (p.kind === "person") {
      d.appendChild(document.createTextNode(who));
      d.appendChild(extLink(p.url, "LinkedIn ↗"));
    } else {
      d.appendChild(document.createTextNode(who));
      d.appendChild(extLink(p.url, p.label + " ↗"));
      d.appendChild(el("span", "c-note", " (personal profile not verified)"));
    }
    return d;
  }
  function renderProDetail() {
    var box = $("pro-detail"); if (!box) return;
    var p = PROS[A().reg.pro];
    box.textContent = "";
    box.appendChild(el("strong", null, p.name + " selected"));
    box.appendChild(el("span", "c-note", " · " + p.note));
    var links = el("div", "reg-links");
    p.links.forEach(function (l) { links.appendChild(extLink(l[1], l[0] + " ↗")); });
    box.appendChild(links);
    box.appendChild(contactLines(p.contact));
    box.appendChild(personLine(p.person));
  }
  function syncProPills() {
    var pills = $("pro-pills"); if (!pills) return;
    Array.prototype.forEach.call(pills.querySelectorAll(".pill"), function (b) {
      var on = b.getAttribute("data-pro") === A().reg.pro;
      b.classList.toggle("active", on); b.setAttribute("aria-pressed", on ? "true" : "false");
    });
  }
  function updateRegProgress() {
    var checks = A().reg.checks;
    var done = REGS.filter(function (r) { return checks[r.id]; }).length;
    $("reg-progress").textContent = done + " of " + REGS.length + " registered";
    $("reg-bar").style.width = (done / REGS.length * 100) + "%";
  }
  function renderRegs() {
    var ul = $("reg-checklist"); if (!ul) return;
    var reg = A().reg;
    ul.textContent = "";
    REGS.forEach(function (r) {
      var li = el("li", reg.checks[r.id] ? "done" : "");
      var label = el("label");
      var cb = el("input"); cb.type = "checkbox"; cb.checked = !!reg.checks[r.id];
      cb.addEventListener("change", function () { reg.checks[r.id] = cb.checked; save(); li.classList.toggle("done", cb.checked); updateRegProgress(); });
      label.appendChild(cb);
      var body = el("div", "ck-text reg-body");
      var title = r.pro ? "PRO Registration (" + reg.pro + ")" : r.title;
      body.appendChild(el("div", "reg-title", title));
      body.appendChild(el("div", "reg-desc", r.desc));
      var links = r.pro ? PROS[reg.pro].links : r.links;
      var contact = r.pro ? PROS[reg.pro].contact : r.contact;
      var person = r.pro ? PROS[reg.pro].person : r.person;
      var lw = el("div", "reg-links");
      links.forEach(function (l) { lw.appendChild(extLink(l[1], l[0] + " ↗")); });
      body.appendChild(lw);
      if (contact.length) body.appendChild(contactLines(contact));
      if (person) body.appendChild(personLine(person));
      label.appendChild(body);
      li.appendChild(label);
      ul.appendChild(li);
    });
    updateRegProgress();
  }
  function renderRegHub() {
    var a = A();
    $("reg-act").textContent = a.name;
    $("reg-single").textContent = a.single || "—";
    var lx = $("lum-extra"); if (lx) { lx.textContent = ""; lx.appendChild(contactLines(REGS[0].contact)); lx.appendChild(personLine(PERSON.luminate)); }
    syncProPills(); renderProDetail(); renderRegs();
  }
  if ($("pro-pills")) {
    Array.prototype.forEach.call($("pro-pills").querySelectorAll(".pill"), function (b) {
      b.addEventListener("click", function () { A().reg.pro = b.getAttribute("data-pro"); save(); renderRegHub(); });
    });
  }
  $("reset-registrations").addEventListener("click", function () { var a = A(); a.reg = { pro: "BMI", checks: {} }; save(); renderRegHub(); });


  // ---------- Store Sales Tracker & Chart (per artist) ----------
  var STORE_COLORS = { "Fourthwall": "#22d3ee", "Supliful": "#ff2bd6", "Printify": "#a78bfa", "ShineOn": "#fbbf24", "Tune Gooding": "#fb923c", "Other": "#94a3b8" };
  var SVGNS = "http://www.w3.org/2000/svg";
  function svgEl(tag, attrs, text) { var e = document.createElementNS(SVGNS, tag); for (var k in attrs) e.setAttribute(k, attrs[k]); if (text != null) e.textContent = text; return e; }
  function money(n) { return "$" + n.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 }); }
  function moneyShort(n) { return n >= 1000 ? "$" + (n / 1000).toFixed(n >= 10000 ? 0 : 1) + "k" : "$" + (Math.round(n * 100) / 100).toLocaleString("en-US", { maximumFractionDigits: 2 }); }
  function mdLabel(d) { var p = d.split("-"); return MONTHS[+p[1] - 1] + " " + (+p[2]); }
  function newId(prefix) { return prefix + Date.now().toString(36) + Math.floor(Math.random() * 1296).toString(36); }

  function buildSalesPanel(a) {
    var panel = el("div", "sales-panel"); panel.id = "sales-panel";
    var head = el("div", "sf-head");
    head.appendChild(el("h4", "sf-sub sales-sub", "Store Sales Tracker & Chart"));
    var cnt = el("span", "progress-txt"); cnt.id = "sales-count"; head.appendChild(cnt);
    panel.appendChild(head);
    panel.appendChild(el("p", "caption sf-cap", "Log each sale for " + a.name + " as it comes in — the chart and totals update instantly and stay saved in this browser."));

    var form = el("form", "sales-form"); form.id = "sales-form"; form.autocomplete = "off"; form.noValidate = true;
    function field(label, input, cls) { var l = el("label", "field" + (cls ? " " + cls : "")); l.appendChild(el("span", null, label)); l.appendChild(input); return l; }
    var sel = el("select"); sel.id = "sale-store";
    SALE_STORES.forEach(function (sname) { var o = el("option", null, sname); o.value = sname; sel.appendChild(o); });
    var dt = el("input"); dt.type = "date"; dt.id = "sale-date"; dt.value = todayIso();
    var un = el("input"); un.type = "number"; un.id = "sale-units"; un.min = "1"; un.step = "1"; un.inputMode = "numeric"; un.placeholder = "1";
    var rv = el("input"); rv.type = "number"; rv.id = "sale-revenue"; rv.min = "0"; rv.step = "0.01"; rv.inputMode = "decimal"; rv.placeholder = "0.00";
    var nt = el("input"); nt.type = "text"; nt.id = "sale-note"; nt.maxLength = 80; nt.placeholder = "e.g. Logo Tee, Wellness Gummies";
    form.appendChild(field("Store", sel));
    form.appendChild(field("Date", dt));
    form.appendChild(field("Units", un));
    form.appendChild(field("Revenue ($)", rv));
    form.appendChild(field("Note / Product (optional)", nt, "wide-field"));
    var act = el("div", "sales-actions");
    var go = el("button", "primary-btn", "Log Sale"); go.type = "submit"; go.id = "sale-log";
    var msg = el("span", "form-msg"); msg.id = "sale-msg"; msg.setAttribute("role", "alert");
    act.appendChild(go); act.appendChild(msg); form.appendChild(act);
    form.addEventListener("submit", function (e) {
      e.preventDefault();
      var units = Number(un.value), rev = Number(rv.value);
      if (!/^\d{4}-\d{2}-\d{2}$/.test(dt.value)) { msg.textContent = "Pick a sale date."; return; }
      if (un.value === "" || !isFinite(units) || units < 1 || Math.floor(units) !== units) { msg.textContent = "Units must be a whole number of 1 or more."; un.focus(); return; }
      if (rv.value === "" || !isFinite(rev) || rev < 0) { msg.textContent = "Revenue must be $0 or more."; rv.focus(); return; }
      a.sales.push({ id: newId("sale"), store: sel.value, date: dt.value, units: units, revenue: Math.round(rev * 100) / 100, note: nt.value.replace(/\s+/g, " ").trim(), ts: Date.now() });
      save();
      un.value = ""; rv.value = ""; nt.value = ""; msg.textContent = "";
      renderSales(a);
      msg.textContent = "Sale logged.";
    });
    panel.appendChild(form);

    var kpis = el("div", "sales-kpis"); kpis.id = "sales-kpis"; panel.appendChild(kpis);
    var chart = el("div", "sales-chart"); chart.id = "sales-chart"; panel.appendChild(chart);
    var legend = el("div", "sales-legend"); legend.id = "sales-legend"; panel.appendChild(legend);
    panel.appendChild(el("h5", "sales-log-head", "Sales Log"));
    var log = el("ul", "sales-log"); log.id = "sales-log"; panel.appendChild(log);
    setTimeout(function () { renderSales(a); }, 0);
    return panel;
  }

  function salesSorted(a, newestFirst) {
    var arr = a.sales.slice().sort(function (x, y) { return x.date < y.date ? -1 : x.date > y.date ? 1 : (x.ts - y.ts); });
    return newestFirst ? arr.reverse() : arr;
  }

  function renderSales(a) {
    if (!$("sales-kpis")) return;
    var sales = a.sales;
    $("sales-count").textContent = sales.length + (sales.length === 1 ? " sale logged" : " sales logged");
    var tot = 0, units = 0, fw = 0, su = 0;
    sales.forEach(function (s) { tot += s.revenue; units += s.units; if (s.store === "Fourthwall") fw += s.revenue; if (s.store === "Supliful") su += s.revenue; });
    var k = $("sales-kpis"); k.textContent = "";
    [["Total Revenue", money(tot), "k-total"], ["Total Units", String(units), "k-units"], ["Fourthwall", money(fw), "k-fw"], ["Supliful", money(su), "k-su"]].forEach(function (r) {
      var c = el("div", "kpi-mini " + r[2]); c.appendChild(el("span", "kpi-mini-label", r[0])); c.appendChild(el("strong", "kpi-mini-val", r[1])); k.appendChild(c);
    });

    var chart = $("sales-chart"); chart.textContent = "";
    var legend = $("sales-legend"); legend.textContent = "";
    if (!sales.length) {
      chart.appendChild(el("div", "sales-empty", "Log your first Fourthwall or Supliful sale to generate the live sales chart"));
    } else {
      var data = salesSorted(a, false);
      var W = Math.max(320, chart.clientWidth || 480), H = 250;
      var padL = 52, padR = 12, padT = 26, padB = 46;
      var max = 0; data.forEach(function (s) { if (s.revenue > max) max = s.revenue; });
      var niceMax = max <= 0 ? 1 : max * 1.15;
      var plotW = W - padL - padR, plotH = H - padT - padB;
      var slot = plotW / data.length, bw = Math.max(6, Math.min(46, slot * 0.62));
      var svg = svgEl("svg", { viewBox: "0 0 " + W + " " + H, width: "100%", height: H, role: "img", "aria-label": "Revenue by sale for " + a.name });
      svg.setAttribute("class", "sales-svg");
      for (var g = 0; g <= 4; g++) {
        var val = niceMax * g / 4, y = padT + plotH - (plotH * g / 4);
        svg.appendChild(svgEl("line", { x1: padL, x2: W - padR, y1: y, y2: y, stroke: "#25253a", "stroke-width": 1 }));
        svg.appendChild(svgEl("text", { x: padL - 6, y: y + 4, "text-anchor": "end", fill: "#9a99b5", "font-size": 10 }, moneyShort(val)));
      }
      var labelEvery = Math.ceil(data.length / Math.max(1, Math.floor(plotW / 52)));
      data.forEach(function (s, i) {
        var h = niceMax ? (s.revenue / niceMax) * plotH : 0;
        var x = padL + slot * i + (slot - bw) / 2, y = padT + plotH - h;
        var color = STORE_COLORS[s.store] || STORE_COLORS.Other;
        var rect = svgEl("rect", { x: x, y: y, width: bw, height: Math.max(h, s.revenue > 0 ? 1 : 0), rx: 4, fill: color, "fill-opacity": 0.85, stroke: color, "stroke-width": 1.2 });
        rect.appendChild(svgEl("title", {}, s.store + " · " + s.date + " · " + s.units + " unit" + (s.units === 1 ? "" : "s") + " · " + money(s.revenue) + (s.note ? " · " + s.note : "")));
        svg.appendChild(rect);
        if (data.length <= 14 || i % labelEvery === 0) {
          svg.appendChild(svgEl("text", { x: x + bw / 2, y: y - 7, "text-anchor": "middle", fill: "#ecebf6", "font-size": data.length > 10 ? 9 : 11, "font-weight": 700 }, moneyShort(s.revenue)));
        }
        if (i % labelEvery === 0) {
          var t = svgEl("text", { x: x + bw / 2, y: padT + plotH + 16, "text-anchor": "middle", fill: "#9a99b5", "font-size": 10 }, mdLabel(s.date));
          svg.appendChild(t);
          svg.appendChild(svgEl("circle", { cx: x + bw / 2, cy: padT + plotH + 27, r: 3.5, fill: color }));
        }
      });
      svg.appendChild(svgEl("line", { x1: padL, x2: W - padR, y1: padT + plotH, y2: padT + plotH, stroke: "#3a3a55", "stroke-width": 1.2 }));
      chart.appendChild(svg);
      var present = {}; sales.forEach(function (s) { present[s.store] = 1; });
      SALE_STORES.forEach(function (sname) {
        if (!present[sname] && sname !== "Fourthwall" && sname !== "Supliful") return;
        var li = el("span", "legend-item"); var sw = el("span", "legend-swatch"); sw.style.background = STORE_COLORS[sname];
        li.appendChild(sw); li.appendChild(document.createTextNode(sname)); legend.appendChild(li);
      });
    }

    var log = $("sales-log"); log.textContent = "";
    if (!sales.length) { log.appendChild(el("li", "sales-log-empty", "No sales logged yet for " + a.name + ".")); return; }
    salesSorted(a, true).forEach(function (s) {
      var li = el("li", "sale-row");
      var badge = el("span", "store-badge", s.store); badge.style.borderColor = STORE_COLORS[s.store]; badge.style.color = STORE_COLORS[s.store];
      li.appendChild(badge);
      li.appendChild(el("span", "sale-date", s.date));
      li.appendChild(el("span", "sale-note", s.note || "—"));
      li.appendChild(el("span", "sale-units", s.units + (s.units === 1 ? " unit" : " units")));
      li.appendChild(el("span", "sale-amt", money(s.revenue)));
      var del = el("button", "sale-del", "×"); del.type = "button";
      del.setAttribute("aria-label", "Delete " + s.store + " sale of " + money(s.revenue) + " on " + s.date);
      del.title = "Delete this sale";
      del.addEventListener("click", function () { a.sales = a.sales.filter(function (x) { return x.id !== s.id; }); save(); renderSales(a); });
      li.appendChild(del);
      log.appendChild(li);
    });
  }
  var salesResizeTimer = null;
  window.addEventListener("resize", function () { clearTimeout(salesResizeTimer); salesResizeTimer = setTimeout(function () { if (store) renderSales(A()); }, 150); });

  // ---------- Release Products & Merch (per artist) ----------
  var PRODUCT_GROUPS = [
    { title: "Music Formats", items: [
      { id: "cd", name: "CD", desc: "Physical compact discs" },
      { id: "vinyl", name: "Vinyl", desc: "Vinyl records" },
      { id: "cassette", name: "Cassette", desc: "Cassette tapes" },
      { id: "digital", name: "Digital Download", desc: "MP3 / WAV downloads" } ] },
    { title: "Apparel & Accessories", items: [
      { id: "tshirts", name: "T-Shirts", desc: "Tour and release tees" },
      { id: "shoes", name: "Shoes", desc: "Custom footwear" },
      { id: "jewelry", name: "Jewelry", desc: "Custom and branded jewelry" } ] },
    { title: "Wellness / Lifestyle", items: [
      { id: "gummies", name: "Health Gummies", desc: "Private-label wellness gummies" } ] },
    { title: "Personal Care", items: [
      { id: "lotion", name: "Lotion", desc: "Branded lotion and skincare" },
      { id: "perfume", name: "Perfume", desc: "Signature fragrance" } ] }
  ];
  var SUPPLIERS = [
    { id: "sf-tunegooding", name: "Tune Gooding (CD · Vinyl · Digital Download)", site: "https://www.tunegoody.com/", siteLabel: "Tunegoody site ↗", desc: "Storefront for CDs, vinyl, cassettes and digital downloads. Verified spelling: Tunegoody (tunegoody.com); tunegooding.com does not resolve." },
    { id: "sf-fourthwall", name: "Fourthwall", preferred: true, signup: "https://fourthwall.com/signup", login: "https://admin.fourthwall.com/", site: "https://fourthwall.com/", siteLabel: "Supplier site ↗", desc: "All-in-one $0/mo artist storefront and merch: T-shirts, hoodies, accessories and digital drops." },
    { id: "sf-printify", name: "Printify", site: "https://printify.com/", siteLabel: "Supplier site ↗", desc: "$0/mo catalog of 2,000+ items: T-shirts, custom shoes, accessories, Pop-Up Store and TikTok Shop." },
    { id: "sf-shineon", name: "ShineOn", site: "https://shineon.com/", siteLabel: "Supplier site ↗", desc: "On-demand bling and custom jewelry with branded packaging." },
    { id: "sf-supliful", name: "Supliful", preferred: true, signup: "https://app.supliful.com/register", login: "https://app.supliful.com/login", site: "https://supliful.com/", siteLabel: "Supplier site ↗", desc: "Zero-MOQ private-label health gummies, supplements and skincare/lotions." }
  ];
  var PRODUCT_TOTAL = PRODUCT_GROUPS.reduce(function (n, g) { return n + g.items.length; }, 0);

  function buildRow(o) {
    var li = el("li", "prod" + (o.checked ? " on" : "") + (o.preferred ? " preferred pref-" + o.name.toLowerCase().replace(/[^a-z]/g, "") : ""));
    var top = el("label", "prod-top");
    var cb = el("input"); cb.type = "checkbox"; cb.checked = !!o.checked;
    top.appendChild(cb);
    var txt = el("span", "prod-name");
    var nm = el("strong", null, o.name);
    if (o.preferred) { nm.appendChild(document.createTextNode(" ")); nm.appendChild(el("span", "pref-badge", "Preferred")); }
    txt.appendChild(nm);
    if (o.desc) txt.appendChild(el("span", "prod-desc", o.desc));
    top.appendChild(txt);
    li.appendChild(top);
    var row = el("div", "prod-url");
    var inp = el("input", "url-input"); inp.type = "url"; inp.inputMode = "url"; inp.autocomplete = "off"; inp.spellcheck = false;
    inp.placeholder = o.placeholder || "https://… your store link";
    inp.value = o.url || "";
    inp.setAttribute("aria-label", o.name + " store link");
    row.appendChild(inp);
    var open = el("a", "open-link", "Open ↗"); open.target = "_blank"; open.rel = "noopener";
    row.appendChild(open);
    if (o.site) { var s = el("a", "site-link", o.siteLabel || "Site ↗"); s.href = o.site; s.target = "_blank"; s.rel = "noopener"; row.appendChild(s); }
    if (o.extra) li.appendChild(o.extra);
    if (o.onRemove) { var rm = el("button", "ghost subtle rm-btn", "Remove"); rm.type = "button"; rm.addEventListener("click", o.onRemove); row.appendChild(rm); }
    li.appendChild(row);
    function syncOpen() { var u = safeUrl(inp.value); if (u) { open.href = u; open.hidden = false; } else { open.removeAttribute("href"); open.hidden = true; } }
    syncOpen();
    cb.addEventListener("change", function () { li.classList.toggle("on", cb.checked); o.onCheck(cb.checked); });
    inp.addEventListener("input", function () { o.onUrl(inp.value.trim()); syncOpen(); });
    inp.addEventListener("change", function () {
      var v = inp.value.trim();
      if (v && !/^[a-z][a-z0-9+.-]*:/i.test(v) && /^[^\s/]+\.[^\s/]+/.test(v)) { v = "https://" + v; inp.value = v; o.onUrl(v); syncOpen(); }
    });
    return li;
  }
  function renderProducts() {
    var a = A();
    $("prod-h").textContent = "Release Products & Merch — " + a.name;
    var photo = $("prod-photo"), ph = $("prod-photo-ph");
    photo.hidden = !a.isDefault; ph.hidden = a.isDefault;
    if (!a.isDefault) ph.textContent = "Product showcase photo for " + a.name + " — coming soon. Add one once " + a.name + " has product samples.";
    var P = a.products;
    var root = $("prod-groups"); root.textContent = "";
    function counter() {
      var done = 0;
      PRODUCT_GROUPS.forEach(function (g) { g.items.forEach(function (it) { if (P.checks[it.id]) done++; }); });
      $("prod-counter").textContent = done + " of " + PRODUCT_TOTAL + " active";
      $("prod-bar").style.width = (done / PRODUCT_TOTAL * 100) + "%";
    }
    var storeCount;
    function storeCounter() {
      var total = SUPPLIERS.length + a.stores.length, done = 0;
      SUPPLIERS.forEach(function (s) { if (P.checks[s.id]) done++; });
      a.stores.forEach(function (s) { if (s.checked) done++; });
      storeCount.textContent = done + " of " + total + " storefronts active";
    }
    PRODUCT_GROUPS.forEach(function (g) {
      var box = el("div", "prod-group");
      box.appendChild(el("h3", null, g.title));
      var ul = el("ul", "prod-list");
      g.items.forEach(function (it) {
        ul.appendChild(buildRow({ name: it.name, desc: it.desc, checked: P.checks[it.id], url: P.urls[it.id],
          onCheck: function (v) { P.checks[it.id] = v; save(); counter(); },
          onUrl: function (v) { P.urls[it.id] = v; save(); } }));
      });
      box.appendChild(ul);
      root.appendChild(box);
    });
    // storefronts & dropship suppliers + sales tracker (full width below the products layout)
    var sfRoot = $("sf-sales"); sfRoot.textContent = "";
    var sbox = el("div", "prod-group storefronts");
    var sh = el("div", "sf-head");
    sh.appendChild(el("h3", "commerce-title", "Store Commerce & Profit"));
    storeCount = el("span", "progress-txt"); sh.appendChild(storeCount);
    sbox.appendChild(sh);
    sbox.appendChild(el("p", "caption sf-cap", "Storefronts & Dropship Suppliers — where this artist sells. Check a storefront once it is live and paste the artist's store link. Fourthwall and Supliful are the preferred stores; log their sales in the tracker beside them."));
    function supplierById(sid) { var sp = null; SUPPLIERS.forEach(function (x) { if (x.id === sid) sp = x; }); return sp; }
    function accountExtra(sp) {
      var wrap = el("div", "acct-setup");
      var btns = el("div", "acct-btns");
      var su = el("a", "setup-btn", "Set up " + sp.name + " Account ↗"); su.href = sp.signup; su.target = "_blank"; su.rel = "noopener";
      var lg = el("a", "login-btn", "Log in ↗"); lg.href = sp.login; lg.target = "_blank"; lg.rel = "noopener";
      btns.appendChild(su); btns.appendChild(lg); wrap.appendChild(btns);
      var lab = el("label", "acct-field");
      lab.appendChild(el("span", null, "Account Email / Handle"));
      var inp = el("input", "acct-input"); inp.type = "text"; inp.maxLength = 120; inp.autocomplete = "off"; inp.spellcheck = false;
      inp.placeholder = "e.g. " + a.name.split(" (")[0].toLowerCase().replace(/[^a-z0-9]/g, "") + "@… or @" + a.name.split(" (")[0].toLowerCase().replace(/[^a-z0-9]/g, "");
      inp.value = a.accounts[sp.id] || "";
      inp.setAttribute("aria-label", sp.name + " account email or handle for " + a.name);
      inp.addEventListener("input", function () { a.accounts[sp.id] = inp.value.trim(); save(); });
      lab.appendChild(inp); wrap.appendChild(lab);
      return wrap;
    }
    function supplierRow(sid) {
      var sp = supplierById(sid);
      return buildRow({ name: sp.name, desc: sp.desc, site: sp.site, siteLabel: sp.siteLabel, preferred: sp.preferred, checked: P.checks[sp.id], url: P.urls[sp.id],
        extra: sp.preferred ? accountExtra(sp) : null,
        placeholder: "https://… this artist's " + sp.name.split(" (")[0] + " store link",
        onCheck: function (v) { P.checks[sp.id] = v; save(); storeCounter(); },
        onUrl: function (v) { P.urls[sp.id] = v; save(); } });
    }
    var topGrid = el("div", "sf-sales-grid");
    var prefCol = el("div", "sf-pref");
    prefCol.appendChild(el("h4", "sf-sub pref-sub", "Preferred Stores"));
    var pul = el("ul", "prod-list");
    pul.appendChild(supplierRow("sf-fourthwall"));
    pul.appendChild(supplierRow("sf-supliful"));
    prefCol.appendChild(pul);
    prefCol.appendChild(el("p", "pw-note", "Keep passwords in your password manager or Cherish's encrypted vault — not in browser storage."));
    topGrid.appendChild(prefCol);
    topGrid.appendChild(buildSalesPanel(a));
    sbox.appendChild(topGrid);

    var addCol = el("div", "sf-additional");
    addCol.appendChild(el("h4", "sf-sub", "Additional Storefronts"));
    var sul = el("ul", "prod-list sf-add-list");
    ["sf-printify", "sf-shineon", "sf-tunegooding"].forEach(function (sid) { sul.appendChild(supplierRow(sid)); });
    a.stores.forEach(function (st) {
      sul.appendChild(buildRow({ name: st.name, desc: "Custom storefront", checked: st.checked, url: st.url, placeholder: "https://… store link",
        onCheck: function (v) { st.checked = v; save(); storeCounter(); },
        onUrl: function (v) { st.url = v; save(); },
        onRemove: function () { a.stores = a.stores.filter(function (x) { return x.id !== st.id; }); save(); renderProducts(); } }));
    });
    addCol.appendChild(sul);
    var addBtn = el("button", "add-btn", "+ Add Storefront"); addBtn.type = "button"; addBtn.setAttribute("aria-expanded", "false");
    var form = el("form", "inline-form"); form.hidden = true; form.autocomplete = "off";
    var grid = el("div", "form-grid");
    var f1 = el("label", "field"); f1.appendChild(el("span", null, "Storefront name"));
    var n = el("input"); n.type = "text"; n.maxLength = 60; n.placeholder = "e.g. Bandcamp, Discogs shop, Merchbar"; n.required = true; f1.appendChild(n);
    var f2 = el("label", "field"); f2.appendChild(el("span", null, "Store link (optional)"));
    var u = el("input"); u.type = "url"; u.placeholder = "https://…"; f2.appendChild(u);
    grid.appendChild(f1); grid.appendChild(f2); form.appendChild(grid);
    var act = el("div", "form-actions");
    var go = el("button", "primary-btn", "Add storefront"); go.type = "submit";
    var cancel = el("button", "ghost", "Cancel"); cancel.type = "button";
    var msg = el("span", "form-msg"); msg.setAttribute("role", "alert");
    act.appendChild(go); act.appendChild(cancel); act.appendChild(msg); form.appendChild(act);
    addBtn.addEventListener("click", function () { form.hidden = !form.hidden; addBtn.setAttribute("aria-expanded", form.hidden ? "false" : "true"); if (!form.hidden) n.focus(); });
    cancel.addEventListener("click", function () { form.hidden = true; addBtn.setAttribute("aria-expanded", "false"); });
    form.addEventListener("submit", function (e) {
      e.preventDefault();
      var name = n.value.replace(/\s+/g, " ").trim();
      if (!name) { msg.textContent = "Please enter a storefront name."; return; }
      var link = u.value.trim();
      if (link && !/^[a-z][a-z0-9+.-]*:/i.test(link) && /^[^\s/]+\.[^\s/]+/.test(link)) link = "https://" + link;
      a.stores.push({ id: "s" + Date.now().toString(36) + Math.floor(Math.random() * 1296).toString(36), name: name, url: link, checked: false });
      save(); renderProducts();
    });
    addCol.appendChild(addBtn); addCol.appendChild(form);
    sbox.appendChild(addCol);
    sfRoot.appendChild(sbox);
    counter(); storeCounter();
  }


  // ---------- Cinema & Media Appearances (per artist) ----------
  var MEDIA_CATS = ["Movies / Film", "Interview Show", "YouTube Interview", "Radio Interview"];
  var MEDIA_CLASS = { "Movies / Film": "mc-film", "Interview Show": "mc-show", "YouTube Interview": "mc-yt", "Radio Interview": "mc-radio" };
  var mediaFilter = "All";
  function normalizeMedia(x) {
    if (!isObj(x) || typeof x.title !== "string" || !x.title.trim()) return null;
    if (typeof x.date !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(x.date)) return null;
    return { id: typeof x.id === "string" && x.id ? x.id : newId("m"), title: x.title.slice(0, 120),
      category: ["Movies / Film", "Interview Show", "YouTube Interview", "Radio Interview"].indexOf(x.category) > -1 ? x.category : "Interview Show", date: x.date,
      time: typeof x.time === "string" ? x.time.slice(0, 40) : "", url: typeof x.url === "string" ? x.url : "", done: !!x.done };
  }
  function mediaSorted(a) {
    return a.media.slice().sort(function (x, y) { return (x.date + " " + x.time) < (y.date + " " + y.time) ? -1 : 1; });
  }
  function toggleMedia(a, id) { a.media.forEach(function (m) { if (m.id === id) m.done = !m.done; }); save(); renderMedia(); }
  function shiftMonth(ym, n) { var p = ym.split("-"); var d = new Date(Date.UTC(+p[0], +p[1] - 1 + n, 1)); return d.getUTCFullYear() + "-" + pad(d.getUTCMonth() + 1); }
  function ymLabel(ym) { var p = ym.split("-"); return MONTHS_LONG[+p[1] - 1] + " " + p[0]; }

  function renderMedia() {
    var a = A();
    $("media-h").textContent = "Cinema & Media Appearances — " + a.name;
    if (!a.mediaMonth) a.mediaMonth = todayIso().slice(0, 7);
    var ym = a.mediaMonth;
    var items = mediaSorted(a).filter(function (m) { return mediaFilter === "All" || m.category === mediaFilter; });
    var doneN = a.media.filter(function (m) { return m.done; }).length;
    $("media-counter").textContent = a.media.length ? doneN + " of " + a.media.length + " appearances done" : "No appearances yet";
    if (!$("media-date").value) $("media-date").value = todayIso();

    // filter pills
    var fp = $("media-filters"); fp.textContent = "";
    ["All"].concat(MEDIA_CATS).forEach(function (c) {
      var on = mediaFilter === c;
      var b = el("button", "pill" + (on ? " active" : ""), c); b.type = "button"; b.setAttribute("aria-pressed", on ? "true" : "false");
      b.addEventListener("click", function () { mediaFilter = c; renderMedia(); });
      fp.appendChild(b);
    });

    // month nav
    $("media-month-label").textContent = ymLabel(ym);
    $("media-prev").onclick = function () { a.mediaMonth = shiftMonth(ym, -1); save(); renderMedia(); };
    $("media-next").onclick = function () { a.mediaMonth = shiftMonth(ym, 1); save(); renderMedia(); };

    // calendar
    var p = ym.split("-"), y = +p[0], mo = +p[1] - 1;
    var lead = new Date(Date.UTC(y, mo, 1)).getUTCDay();
    var dim = new Date(Date.UTC(y, mo + 1, 0)).getUTCDate();
    var total = Math.ceil((lead + dim) / 7) * 7;
    var byDate = {};
    items.forEach(function (m) { (byDate[m.date] = byDate[m.date] || []).push(m); });
    var today = todayIso();
    var root = $("media-cal"); root.textContent = "";
    var cal = el("div", "cal");
    var dow = el("div", "cal-dow"); DAYS.forEach(function (d) { dow.appendChild(el("div", null, d)); }); cal.appendChild(dow);
    var grid = el("div", "cal-grid");
    var monthCount = 0;
    for (var i = 0; i < total; i++) {
      var d = new Date(Date.UTC(y, mo, 1 - lead + i)), key = iso(d), out = d.getUTCMonth() !== mo;
      var evs = out ? [] : (byDate[key] || []);
      monthCount += evs.length;
      var cell = el("div", "cal-cell mcell" + (out ? " out" : "") + (key === today ? " today" : "") + (evs.length ? " has" : ""));
      cell.appendChild(el("div", "cal-num", String(d.getUTCDate())));
      evs.forEach(function (m) {
        var b = el("button", "mev " + MEDIA_CLASS[m.category] + (m.done ? " done" : ""), (m.done ? "✓ " : "") + m.title);
        b.type = "button"; b.setAttribute("aria-pressed", m.done ? "true" : "false"); b.setAttribute("data-mid", m.id);
        b.title = m.category + (m.time ? " · " + m.time : "") + " — " + (m.done ? "Done. Click to undo." : "Click to mark done.");
        b.addEventListener("click", function () { toggleMedia(a, m.id); });
        cell.appendChild(b);
        cell.appendChild(el("span", "mdot " + MEDIA_CLASS[m.category] + (m.done ? " done" : "")));
      });
      grid.appendChild(cell);
    }
    cal.appendChild(grid); root.appendChild(cal);
    var lg = $("media-legend"); lg.textContent = "";
    MEDIA_CATS.forEach(function (c) { var s = el("span", "legend-item"); var sw = el("span", "legend-swatch " + MEDIA_CLASS[c]); s.appendChild(sw); s.appendChild(document.createTextNode(c)); lg.appendChild(s); });

    // list
    var list = $("media-list"); list.textContent = "";
    if (!a.media.length) {
      list.appendChild(el("li", "empty-state", "No appearances scheduled yet for " + a.name + ". Use the form above to schedule a movie, interview show, YouTube interview or radio interview."));
      return;
    }
    if (!items.length) { list.appendChild(el("li", "empty-state", "No " + mediaFilter + " appearances for this filter.")); return; }
    items.forEach(function (m) {
      var li = el("li", "media-row" + (m.done ? " done" : ""));
      var lab = el("label", "media-check");
      var cb = el("input"); cb.type = "checkbox"; cb.checked = m.done; cb.setAttribute("data-mid", m.id);
      cb.setAttribute("aria-label", "Mark " + m.title + " done");
      cb.addEventListener("change", function () { toggleMedia(a, m.id); });
      lab.appendChild(cb); li.appendChild(lab);
      var info = el("div", "media-info");
      var t = el("div", "media-title"); t.appendChild(el("strong", null, (m.done ? "✓ " : "") + m.title));
      t.appendChild(el("span", "cat-badge " + MEDIA_CLASS[m.category], m.category));
      info.appendChild(t);
      info.appendChild(el("div", "media-meta", short(m.date) + ", " + m.date.slice(0, 4) + (m.time ? " · " + m.time : "")));
      li.appendChild(info);
      var links = el("div", "media-links");
      var u = safeUrl(m.url);
      if (u) { var o = el("a", "open-link", "Open ↗"); o.href = u; o.target = "_blank"; o.rel = "noopener"; links.appendChild(o); }
      var del = el("button", "sale-del", "×"); del.type = "button"; del.setAttribute("aria-label", "Delete appearance " + m.title); del.title = "Delete this appearance";
      del.addEventListener("click", function () { a.media = a.media.filter(function (x) { return x.id !== m.id; }); save(); renderMedia(); });
      links.appendChild(del);
      li.appendChild(links);
      list.appendChild(li);
    });
  }
  $("media-form").addEventListener("submit", function (e) {
    e.preventDefault();
    var a = A(), msg = $("media-msg");
    var title = $("media-title").value.replace(/\s+/g, " ").trim();
    var date = $("media-date").value;
    if (!title) { msg.textContent = "Enter a show or project title."; $("media-title").focus(); return; }
    if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) { msg.textContent = "Pick a date."; $("media-date").focus(); return; }
    var url = $("media-url").value.trim();
    if (url && !/^[a-z][a-z0-9+.-]*:/i.test(url) && /^[^\s/]+\.[^\s/]+/.test(url)) url = "https://" + url;
    if (url && !safeUrl(url)) { msg.textContent = "The outlet link must be a valid https:// URL."; $("media-url").focus(); return; }
    a.media.push({ id: newId("m"), title: title, category: $("media-cat").value, date: date, time: $("media-time").value.replace(/\s+/g, " ").trim(), url: url, done: false });
    a.mediaMonth = date.slice(0, 7);
    save();
    $("media-title").value = ""; $("media-time").value = ""; $("media-url").value = "";
    renderMedia();
    $("media-msg").textContent = "Appearance scheduled.";
  });

  // ---------- Live Shows & Ticketing (per artist) ----------
  var SHOW_SIZES = ["Local Venue", "Large Venue"];
  function normalizeShow(x) {
    if (!isObj(x) || typeof x.venue !== "string" || !x.venue.trim()) return null;
    if (typeof x.date !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(x.date)) return null;
    var aud = Number(x.audience);
    return { id: typeof x.id === "string" && x.id ? x.id : newId("sh"), venue: x.venue.slice(0, 120),
      size: ["Local Venue", "Large Venue"].indexOf(x.size) > -1 ? x.size : "Local Venue", city: typeof x.city === "string" ? x.city.slice(0, 80) : "",
      date: x.date, audience: isFinite(aud) && aud >= 0 ? Math.round(aud) : 0, url: typeof x.url === "string" ? x.url : "", done: !!x.done };
  }
  function renderShows() {
    var a = A();
    $("shows-h").textContent = "Live Shows & Ticketing — " + a.name;
    if (!$("show-date").value) $("show-date").value = todayIso();
    var shows = a.shows.slice().sort(function (x, y) { return x.date < y.date ? -1 : x.date > y.date ? 1 : 0; });
    var local = 0, large = 0, aud = 0, done = 0;
    shows.forEach(function (s) { if (s.size === "Large Venue") large++; else local++; aud += s.audience; if (s.done) done++; });
    var k = $("show-kpis"); k.textContent = "";
    [["Scheduled Shows", String(shows.length), shows.length ? done + " done" : "none yet"], ["Local Venues", String(local), "small-format"], ["Large Venues", String(large), "large-format"], ["Expected Audience", aud.toLocaleString("en-US"), "total across shows"]].forEach(function (r) {
      var c = el("div", "kpi-mini"); c.appendChild(el("span", "kpi-mini-label", r[0])); c.appendChild(el("strong", "kpi-mini-val", r[1])); c.appendChild(el("span", "kpi-mini-note", r[2])); k.appendChild(c);
    });
    var list = $("show-list"); list.textContent = "";
    if (!shows.length) { list.appendChild(el("li", "empty-state", "No shows added yet for " + a.name + ". Add a venue above to start tracking local and large shows.")); return; }
    shows.forEach(function (s) {
      var li = el("li", "media-row show-row" + (s.done ? " done" : ""));
      var lab = el("label", "media-check");
      var cb = el("input"); cb.type = "checkbox"; cb.checked = s.done; cb.setAttribute("data-sid", s.id);
      cb.setAttribute("aria-label", "Mark show at " + s.venue + " done");
      cb.addEventListener("change", function () { a.shows.forEach(function (x) { if (x.id === s.id) x.done = !x.done; }); save(); renderShows(); });
      lab.appendChild(cb); li.appendChild(lab);
      var info = el("div", "media-info");
      var t = el("div", "media-title"); t.appendChild(el("strong", null, (s.done ? "✓ " : "") + s.venue));
      t.appendChild(el("span", "size-badge " + (s.size === "Large Venue" ? "sz-large" : "sz-local"), s.size === "Large Venue" ? "Large" : "Local"));
      info.appendChild(t);
      info.appendChild(el("div", "media-meta", short(s.date) + ", " + s.date.slice(0, 4) + (s.city ? " · " + s.city : "") + " · Expected audience: " + s.audience.toLocaleString("en-US")));
      li.appendChild(info);
      var links = el("div", "media-links");
      var u = safeUrl(s.url);
      if (u) { var o = el("a", "open-link", "Tickets ↗"); o.href = u; o.target = "_blank"; o.rel = "noopener"; links.appendChild(o); }
      var del = el("button", "sale-del", "×"); del.type = "button"; del.setAttribute("aria-label", "Delete show at " + s.venue); del.title = "Delete this show";
      del.addEventListener("click", function () { a.shows = a.shows.filter(function (x) { return x.id !== s.id; }); save(); renderShows(); });
      links.appendChild(del);
      li.appendChild(links);
      list.appendChild(li);
    });
  }
  $("show-form").addEventListener("submit", function (e) {
    e.preventDefault();
    var a = A(), msg = $("show-msg");
    var venue = $("show-venue").value.replace(/\s+/g, " ").trim();
    var date = $("show-date").value;
    var audRaw = $("show-audience").value, aud = Number(audRaw);
    if (!venue) { msg.textContent = "Enter a venue name."; $("show-venue").focus(); return; }
    if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) { msg.textContent = "Pick a show date."; $("show-date").focus(); return; }
    if (audRaw !== "" && (!isFinite(aud) || aud < 0 || Math.floor(aud) !== aud)) { msg.textContent = "Expected audience must be a whole number."; $("show-audience").focus(); return; }
    var url = $("show-url").value.trim();
    if (url && !/^[a-z][a-z0-9+.-]*:/i.test(url) && /^[^\s/]+\.[^\s/]+/.test(url)) url = "https://" + url;
    if (url && !safeUrl(url)) { msg.textContent = "The ticket link must be a valid https:// URL."; $("show-url").focus(); return; }
    a.shows.push({ id: newId("sh"), venue: venue, size: $("show-size").value === "Large Venue" ? "Large Venue" : "Local Venue", city: $("show-city").value.replace(/\s+/g, " ").trim(), date: date, audience: audRaw === "" ? 0 : aud, url: url, done: false });
    save();
    $("show-venue").value = ""; $("show-city").value = ""; $("show-audience").value = ""; $("show-url").value = "";
    renderShows();
    $("show-msg").textContent = "Show added.";
  });

  // ---------- render everything for the active artist ----------
  function renderAll() {
    renderArtistBar(); renderSetup(); renderKpis(); renderCalendar(); renderSchedule();
    renderChecklist(); renderProducts(); renderMedia(); renderShows(); renderRegHub();
  }

  renderAll();

  // Make sure the muted loop keeps playing where autoplay is lenient
  var v = document.querySelector("video");
  if (v) { v.muted = true; var p = v.play(); if (p && p.catch) p.catch(function () {}); }

  // ---- Live feed (Billboard Hot 100 Top 5 + MBW headline) from data/live-feed.json ----
  function applyFeed(f) {
    if (!f || typeof f !== "object") return;
    var bb = f.billboard;
    if (bb && Array.isArray(bb.top5) && bb.top5.length) {
      var ol = $("bb-top5");
      if (ol) {
        ol.textContent = "";
        bb.top5.slice(0, 5).forEach(function (s, i) {
          var li = el("li");
          li.appendChild(el("span", "rank", String(s.rank || i + 1)));
          li.appendChild(el("span", "song", s.title || ""));
          li.appendChild(el("span", "artist", s.artist || ""));
          ol.appendChild(li);
        });
      }
      if (bb.week && $("bb-week")) $("bb-week").textContent = bb.week;
    }
    var m = f.mbw;
    if (m && m.headline && $("mbw-headline")) {
      $("mbw-headline").textContent = m.headline;
      var u = safeUrl(m.url); if (u && $("mbw-link")) $("mbw-link").href = u;
      if (m.date && $("mbw-date")) $("mbw-date").textContent = m.date;
    }
  }
  if (window.fetch) {
    fetch("data/live-feed.json?t=" + Date.now(), { cache: "no-store" })
      .then(function (r) { return r.ok ? r.json() : null; })
      .then(applyFeed)
      .catch(function () { /* keep HTML fallback */ });
  }
})();
