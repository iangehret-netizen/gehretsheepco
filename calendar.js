// calendar.js — v218 owner-only week calendar at the top of Today, plus Feed Check Reminders in Show Lambs Settings.
//
// Today: Sunday-to-Saturday week across the screen (month on top, real dates). Colored dots show what is on each day;
// tap a day to list it underneath. Each item has a calendar button that hands it to the phone's own calendar (.ics).
//   Sales           Other Farms > (farm) > Sales, by sale date
//   Shows           this year's Show Calendar
//   Weigh-ins       last weight + the Weigh-in Reminders days (overdue ones sit on today)
//   Feed checks     last feed change + the Feed Check Reminders days (default 21; "Done" hides it until the next feed change)
//   Reminders       Barn Notebook notes with a "Remind me on" date; "+ Add reminder" makes a new Barn Notebook reminder
// Never shown on showman (family) phones. Only reads records, except: a new Barn Notebook reminder you add, marking one
// of your reminders done (same as Barn Notebook's own Done), and the feed-check settings key below.
(function () {
  "use strict";
  if (window.__gscShowman || window.__gscWeek) return; window.__gscWeek = true;

  var FC = "sheepwrld:feedcheck", NB = "sheepwrld:notebook";
  var MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
  var DW = ["SUN", "MON", "TUE", "WED", "THU", "FRI", "SAT"], DOWL = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
  var KIND = { sale: ["Sale", "#C6A34C"], show: ["Show", "#B5473A"], weigh: ["Weigh-in", "#3B7DD8"], feed: ["Feed check", "#3E9B5A"], rem: ["Reminder", "#8F8A7E"] };
  var ORDER = ["sale", "show", "weigh", "feed", "rem"];
  var CAL = '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="4" y="5" width="16" height="16" rx="2"/><path d="M4 10h16M8 3v4M16 3v4M12 13v5M9.5 15.5h5"/></svg>';

  var S = { off: 0, sel: null, adding: false, draft: "" };

  function N() { return window.gscNav; }
  function esc(s) { return String(s == null ? "" : s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }
  function lsGet(k) { try { var v = localStorage.getItem("gsc:" + k); return v == null ? null : JSON.parse(v); } catch (e) { return null; } }
  function save(k, v) {
    if (window.gxExtSet) { try { window.gxExtSet(k, v); } catch (e) {} }
    var s = JSON.stringify(v);
    try { if (window.storage && window.storage.set) window.storage.set(k, s); else localStorage.setItem("gsc:" + k, s); } catch (e) { try { localStorage.setItem("gsc:" + k, s); } catch (x) {} }
  }
  function pad(n) { return (n < 10 ? "0" : "") + n; }
  function iso(d) { return d.getFullYear() + "-" + pad(d.getMonth() + 1) + "-" + pad(d.getDate()); }
  function parse(s) { var m = /^(\d{4})-(\d{1,2})-(\d{1,2})/.exec(s || ""); if (m) return new Date(+m[1], +m[2] - 1, +m[3], 12); var t = N() && N().dnum(s); return t != null && t !== undefined ? new Date(t) : null; }
  function isoOf(s) { var d = parse(s); return d ? iso(d) : ""; }
  function addDays(s, n) { var d = parse(s); d.setDate(d.getDate() + n); return iso(d); }
  function diff(a, b) { return Math.round((parse(b) - parse(a)) / 864e5); }
  function todayIso() { return iso(new Date()); }
  function weekStart(off) { var d = new Date(); d.setHours(12, 0, 0, 0); d.setDate(d.getDate() - d.getDay() + 7 * off); return iso(d); }
  function many(n, w) { return n + " " + w + (n === 1 ? "" : "s"); }
  function rid() { return Math.random().toString(36).slice(2, 10); }

  // ---------- feed-check settings ----------
  function fcCfg() { var c = lsGet(FC) || {}; if (!(c.def > 0)) c.def = 21; ["per", "off", "done"].forEach(function (k) { if (!c[k] || typeof c[k] !== "object") c[k] = {}; }); return c; }
  function fcDays(c, y, id) { var v = +c.per[y + "|" + id]; return v > 0 ? v : c.def; }

  // ---------- items for one week ----------
  function lastFeed(d, id) { return ((d.feedLog || {})[id] || []).filter(function (e) { return e && isoOf(e.date); }).slice().sort(function (a, b) { return isoOf(b.date).localeCompare(isoOf(a.date)) || (b.ts || 0) - (a.ts || 0); })[0] || null; }
  function feedName(e) {
    var H = window.gscHist, l = (e && e.lines || []).filter(Boolean);
    var f = l.filter(function (x) { return /feed/i.test(x.type || "") || !x.type; })[0] || l[0];
    if (!f) return "";
    try { if (H && H.feed) return H.feed(f)[0] || ""; } catch (x) {}
    return f.product || f.type || "";
  }
  function items(ws) {
    var nav = N(), y = nav.curYear(), d = nav.yearData(y) || {}, t = todayIso(), we = addDays(ws, 6), out = [];
    function inWk(s) { return s && s >= ws && s <= we; }
    function onDay(s) { return s < t && inWk(t) ? t : s; } // overdue things sit on today
    // sales (every farm under Other Farms)
    var farms = (lsGet("sheepwrld:otherfarms") || []).filter(Boolean), seen = {};
    farms.concat([{ id: "gehret", name: "" }]).forEach(function (f) {
      if (!f || seen[f.id]) return; seen[f.id] = 1;
      var fd = lsGet("sheepwrld:of:" + f.id); if (!fd) return;
      (fd.sales || []).forEach(function (s) {
        var dt = isoOf(s && s.date); if (!inWk(dt)) return;
        out.push({ k: "sale", date: dt, id: "sale-" + (s.id || rid()), title: s.name || "Sale", sub: [s.platform, f.name].filter(Boolean).join(" · ") });
      });
    });
    // shows
    (d.shows || []).forEach(function (s) {
      var dt = isoOf(s && s.date); if (!inWk(dt)) return;
      var n = (s.attendees || []).length;
      out.push({ k: "show", date: dt, id: "show-" + (s.id || rid()), title: s.name || "Show", sub: n ? many(n, "lamb") + " going" : "Show Calendar", z: "goto:showbarn:calendar" });
    });
    // weigh-ins due, grouped by day
    var barn = nav.barnSheep(d), wg = {};
    barn.forEach(function (s) {
      if (window.gscWeighOff && window.gscWeighOff(y, s.id)) return;
      var l = nav.wts(d, s.id), last = l.length ? iso(new Date(l[l.length - 1].t)) : null, every = window.gscWeighEvery ? window.gscWeighEvery(y, s.id) : 14;
      var due = last ? addDays(last, every) : t, on = onDay(due); if (!inWk(on)) return;
      (wg[on] = wg[on] || []).push({ n: nav.sheepName(s), days: last ? diff(last, on) : null });
    });
    Object.keys(wg).forEach(function (dt) {
      var g = wg[dt], ds = g.filter(function (x) { return x.days != null; }).map(function (x) { return x.days; }), never = g.length - ds.length;
      var lo = Math.min.apply(null, ds), hi = Math.max.apply(null, ds);
      var sub = [ds.length ? (lo === hi ? lo : lo + "–" + hi) + " days since last weight" : "", never ? (never === g.length ? "Not weighed yet" : many(never, "lamb") + " not weighed yet") : ""].filter(Boolean).join(" · ");
      out.push({ k: "weigh", date: dt, id: "weigh-" + dt, title: "Weigh " + g.map(function (x) { return x.n; }).join(", "), sub: sub, z: "add:weigh" });
    });
    // feed checks, one per lamb
    var c = fcCfg();
    barn.forEach(function (s) {
      var key = y + "|" + s.id; if (c.off[key]) return;
      var e = lastFeed(d, s.id); if (!e) return;
      var fdt = isoOf(e.date); if (c.done[key] === fdt) return;
      var on = onDay(addDays(fdt, fcDays(c, y, s.id))); if (!inWk(on)) return;
      var fn = feedName(e), nm = nav.sheepName(s);
      out.push({ k: "feed", date: on, id: "feed-" + s.id + "-" + fdt, title: "Check " + nm + "'s feed plan", sub: many(diff(fdt, on), "day") + (fn ? " on " + fn : " since the last feed change"), z: "lamb:" + s.id, done: "fc:" + key + ":" + fdt });
    });
    // Barn Notebook reminders
    var nb = lsGet(NB) || {};
    Object.keys(nb).forEach(function (yr) {
      (nb[yr] || []).forEach(function (n) {
        if (!n || !n.remind || n.remDone) return;
        var on = onDay(isoOf(n.remind)); if (!inWk(on)) return;
        var txt = String(n.text || "").trim().split("\n")[0] || ((n.todos || [])[0] || {}).text || "Reminder";
        out.push({ k: "rem", date: on, id: "rem-" + n.id, title: txt.length > 90 ? txt.slice(0, 88) + "…" : txt, sub: ["Barn Notebook", (n.lambs || []).join(", ")].filter(Boolean).join(" · "), done: "nb:" + yr + ":" + n.id });
      });
    });
    out.sort(function (a, b) { return a.date.localeCompare(b.date) || ORDER.indexOf(a.k) - ORDER.indexOf(b.k); });
    return out;
  }

  // ---------- the week card ----------
  function monthLabel(ws) {
    var a = parse(ws), b = parse(addDays(ws, 6));
    if (a.getMonth() === b.getMonth()) return MONTHS[a.getMonth()] + " " + a.getFullYear();
    if (a.getFullYear() === b.getFullYear()) return MONTHS[a.getMonth()].slice(0, 3) + " – " + MONTHS[b.getMonth()].slice(0, 3) + " " + b.getFullYear();
    return MONTHS[a.getMonth()].slice(0, 3) + " " + a.getFullYear() + " – " + MONTHS[b.getMonth()].slice(0, 3) + " " + b.getFullYear();
  }
  var LAST = [];
  function week() {
    if (!N()) return "";
    var ws = weekStart(S.off), t = todayIso(), list = items(ws), we = addDays(ws, 6);
    if (!S.sel || S.sel < ws || S.sel > we) S.sel = t >= ws && t <= we ? t : ws;
    LAST = list;
    var h = '<div id="gsc-wk"><div class="wk-top"><b class="wk-mon">' + esc(monthLabel(ws)) + '</b><span class="wk-nav">' +
      '<button type="button" data-wk="prev" aria-label="Last week">‹</button>' +
      '<button type="button" data-wk="now" class="wk-now' + (S.off ? "" : " off") + '">This week</button>' +
      '<button type="button" data-wk="next" aria-label="Next week">›</button></span></div><div class="wk-grid">';
    for (var i = 0; i < 7; i++) {
      var dt = addDays(ws, i), dd = parse(dt), ks = [];
      list.forEach(function (x) { if (x.date === dt && ks.indexOf(x.k) < 0) ks.push(x.k); });
      h += '<button type="button" data-wk="day:' + dt + '" class="wk-d' + (dt === S.sel ? " sel" : "") + (dt === t ? " now" : "") + '" aria-label="' + DOWL[i] + " " + MONTHS[dd.getMonth()] + " " + dd.getDate() + (ks.length ? ", " + many(list.filter(function (x) { return x.date === dt; }).length, "item") : "") + '">' +
        '<span class="dw">' + DW[i] + '</span><span class="dn">' + dd.getDate() + '</span><span class="dots">' +
        ks.map(function (k) { return '<i style="background:' + KIND[k][1] + '"></i>'; }).join("") + "</span></button>";
    }
    var sd = parse(S.sel), day = list.filter(function (x) { return x.date === S.sel; });
    h += '</div><div class="wk-day"><b>' + DOWL[sd.getDay()] + ", " + MONTHS[sd.getMonth()] + " " + sd.getDate() + "</b>" + (S.sel === t ? "<span>Today</span>" : "") + "</div>";
    if (!day.length) h += '<div class="wk-none">Nothing on this day.</div>';
    day.forEach(function (x) {
      var main = '<span class="wk-dot" style="background:' + KIND[x.k][1] + '"></span><span class="wk-tx"><small>' + KIND[x.k][0] + "</small><b>" + esc(x.title) + "</b>" + (x.sub ? "<em>" + esc(x.sub) + "</em>" : "") + "</span>";
      h += '<div class="wk-it">' + (x.z ? '<button type="button" class="wk-main" data-z="' + esc(x.z) + '">' + main + "</button>" : '<div class="wk-main">' + main + "</div>") +
        (x.done ? '<button type="button" class="wk-done" data-wk="done:' + esc(x.done) + '">Done</button>' : "") +
        '<button type="button" class="wk-cal" data-wk="ics:' + esc(x.id) + '" aria-label="Add to iPhone Calendar">' + CAL + "</button></div>";
    });
    h += S.adding ? '<div class="wk-add"><input type="text" id="gsc-wk-in" maxlength="200" placeholder="Reminder for ' + esc(DOWL[sd.getDay()].slice(0, 3) + ", " + MONTHS[sd.getMonth()].slice(0, 3) + " " + sd.getDate()) + '" enterkeyhint="done"><span><button type="button" data-wk="cancel" class="wk-b">Cancel</button><button type="button" data-wk="save" class="wk-b gold">Save</button></span></div>'
      : '<button type="button" class="wk-plus" data-wk="add">+ Add reminder</button>';
    h += '<div class="wk-key">' + ORDER.map(function (k) { return '<span><i style="background:' + KIND[k][1] + '"></i>' + KIND[k][0] + "</span>"; }).join("") + "</div></div>";
    return h;
  }

  // ---------- iPhone calendar (.ics) ----------
  function icsText(s) { return String(s || "").replace(/\\/g, "\\\\").replace(/;/g, "\\;").replace(/,/g, "\\,").replace(/\r?\n/g, "\\n"); }
  function fold(line) { var o = "", i = 0; while (line.length - i > 74) { o += line.slice(i, i + 74) + "\r\n "; i += 74; } return o + line.slice(i); }
  function ics(x) {
    var d = x.date.replace(/-/g, ""), d2 = addDays(x.date, 1).replace(/-/g, ""), now = new Date().toISOString().replace(/[-:]/g, "").replace(/\.\d+/, "");
    var sum = x.k === "sale" ? "Sale: " + x.title : x.k === "show" ? "Show: " + x.title : x.title;
    return ["BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//Gehret Sheep Co//Week Calendar//EN", "CALSCALE:GREGORIAN", "METHOD:PUBLISH", "BEGIN:VEVENT",
      "UID:" + x.id + "@gehretsheepco", "DTSTAMP:" + now, "DTSTART;VALUE=DATE:" + d, "DTEND;VALUE=DATE:" + d2,
      fold("SUMMARY:" + icsText(sum)), fold("DESCRIPTION:" + icsText([KIND[x.k][0], x.sub, "From the Gehret Sheep Co app"].filter(Boolean).join(" — "))),
      "BEGIN:VALARM", "ACTION:DISPLAY", fold("DESCRIPTION:" + icsText(sum)), "TRIGGER:PT8H", "END:VALARM", "END:VEVENT", "END:VCALENDAR"].join("\r\n") + "\r\n";
  }
  function toCalendar(x) {
    var txt = ics(x), name = (x.title || "event").replace(/[^a-z0-9]+/gi, "-").replace(/^-|-$/g, "").slice(0, 40) || "event";
    var ios = /iPhone|iPad|iPod/.test(navigator.userAgent) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
    window.__gscLastIcs = txt;
    var a = document.createElement("a");
    if (ios) a.href = "data:text/calendar;charset=utf-8," + encodeURIComponent(txt); // iPhone opens its own Add to Calendar screen
    else { a.href = URL.createObjectURL(new Blob([txt], { type: "text/calendar" })); a.download = name + ".ics"; }
    a.style.display = "none"; document.body.appendChild(a); a.click(); setTimeout(function () { a.remove(); }, 1500);
  }

  // ---------- taps ----------
  function redraw() { if (N()) N().render(); }
  function act(t) {
    var v = t.getAttribute("data-wk"), i = v.indexOf(":"), k = i < 0 ? v : v.slice(0, i), a = i < 0 ? "" : v.slice(i + 1);
    if (k === "prev") { S.off--; S.sel = null; S.adding = false; }
    else if (k === "next") { S.off++; S.sel = null; S.adding = false; }
    else if (k === "now") { S.off = 0; S.sel = null; S.adding = false; }
    else if (k === "day") { if (S.sel !== a) S.adding = false; S.sel = a; }
    else if (k === "add") { S.adding = true; S.draft = ""; setTimeout(function () { var x = document.getElementById("gsc-wk-in"); if (x) x.focus(); }, 80); }
    else if (k === "cancel") { S.adding = false; S.draft = ""; }
    else if (k === "save") return addReminder();
    else if (k === "ics") { var x = LAST.filter(function (z) { return z.id === a; })[0]; if (x) toCalendar(x); return; }
    else if (k === "done") markDone(a);
    redraw();
  }
  function addReminder() {
    var inp = document.getElementById("gsc-wk-in"), txt = String((inp && inp.value) || S.draft || "").trim();
    if (!txt) { if (inp) inp.focus(); return; }
    var nb = JSON.parse(JSON.stringify(lsGet(NB) || {})), yrs = (lsGet("sheepwrld:years") || []).filter(function (y) { return y !== "All Time"; }), sy = S.sel.slice(0, 4);
    var yr = yrs.indexOf(sy) >= 0 ? sy : (N().curYear() !== "All Time" ? N().curYear() : sy);
    (nb[yr] = nb[yr] || []).push({ id: rid(), date: todayIso(), tag: "Reminder", remind: S.sel, remDone: false, pinned: false, text: txt, todos: [], lambs: [], ts: Date.now() });
    save(NB, nb); S.adding = false; S.draft = ""; redraw();
  }
  function markDone(a) {
    var p = a.split(":");
    if (p[0] === "fc") { var c = fcCfg(); c.done[p[1]] = p[2]; save(FC, c); }
    else if (p[0] === "nb") {
      var nb = JSON.parse(JSON.stringify(lsGet(NB) || {})), l = nb[p[1]] || [], hit = false;
      l.forEach(function (n) { if (n && n.id === p[2]) { n.remDone = true; hit = true; } });
      if (hit) save(NB, nb);
    }
  }

  // ---------- hook into Today (simple.js draws it) ----------
  function hook() {
    var G = window.gscSimple; if (!G || G.__wk) return !!G;
    var t0 = G.today, c0 = G.click;
    G.today = function (C, ctx) {
      var h = t0(C, ctx), mark = '<div class="gt-ttl">Today</div>', w = "";
      try { w = week(); } catch (e) { console.error("[GSC Week]", e); }
      setTimeout(function () { var x = document.getElementById("gsc-wk-in"); if (x && !x.value && S.draft) x.value = S.draft; }, 0);
      return h.indexOf(mark) >= 0 ? h.replace(mark, mark + w) : w + h;
    };
    G.click = function (e) {
      var t = e.target && e.target.closest && e.target.closest("#gsc-wk [data-wk]");
      if (t) { e.stopPropagation(); act(t); return true; }
      if (e.target && e.target.closest && e.target.closest("#gsc-wk .wk-add")) return true;
      return c0(e);
    };
    G.__wk = true; redraw(); return true;
  }
  document.addEventListener("input", function (e) { if (e.target && e.target.id === "gsc-wk-in") S.draft = e.target.value; }, true);
  document.addEventListener("keydown", function (e) { if (e.target && e.target.id === "gsc-wk-in" && e.key === "Enter") { e.preventDefault(); S.draft = e.target.value; addReminder(); } }, true);
  if (!hook()) { var n = 0, iv = setInterval(function () { if (hook() || ++n > 100) clearInterval(iv); }, 150); }

  // ---------- Feed Check Reminders card, under Weigh-in Reminders in Show Lambs Settings ----------
  function fcFold() { try { return !!(JSON.parse(localStorage.getItem("gx:tcfold") || "{}") || {}).feed; } catch (e) { return false; } }
  function setFold(o) { try { var f = JSON.parse(localStorage.getItem("gx:tcfold") || "{}") || {}; f.feed = o; localStorage.setItem("gx:tcfold", JSON.stringify(f)); } catch (e) {} }
  function fcHtml(y, lambs, c) {
    var h = '<details id="gsc-fcset"' + (fcFold() ? " open" : "") + '><summary><h3>Feed Check Reminders</h3><em>Every ' + c.def + " days</em></summary><p>A lamb shows up on the Today calendar to check its feed plan once this many days pass since its last feed change. Make it shorter for any lamb. Tap Done on Today to clear it until the next feed change.</p>";
    h += '<div class="row"><b>Every lamb (default)</b><input type="number" inputmode="numeric" min="1" max="120" data-fdef="1" value="' + c.def + '"><small>days</small></div>';
    lambs.forEach(function (s) {
      var key = y + "|" + s.id, v = +c.per[key] > 0 ? +c.per[key] : "", off = !!c.off[key];
      h += '<div class="row"' + (off ? ' style="opacity:.55"' : "") + "><b>" + esc(N().sheepName(s)) + '</b><label class="rm"><input type="checkbox" data-foff="' + esc(key) + '"' + (off ? "" : " checked") + '>Remind</label><input type="number" inputmode="numeric" min="1" max="120" data-fkey="' + esc(key) + '" placeholder="' + c.def + '" value="' + v + '"' + (off ? " disabled" : "") + "><small>days</small></div>";
    });
    return h + "</details>";
  }
  function fcSet() {
    var box = document.getElementById("gsc-weighset"), nav = N();
    if (!box || !nav || nav.isSM()) return;
    var y = nav.curYear(), lambs = nav.barnSheep(nav.yearData(y)), c = fcCfg();
    var sig = y + "|" + lambs.map(function (s) { return s.id + ":" + nav.sheepName(s); }).join(",") + "|" + JSON.stringify([c.def, c.per, c.off]);
    var el = document.getElementById("gsc-fcset");
    if (el && el.parentNode === box && el.__sig === sig) return;
    if (el && el.contains(document.activeElement) && document.activeElement.type === "number") return;
    var tmp = document.createElement("div"); tmp.innerHTML = fcHtml(y, lambs, c); var nw = tmp.firstChild; nw.__sig = sig;
    nw.addEventListener("change", fcChange);
    if (el) el.remove();
    box.appendChild(nw);
  }
  function fcChange(e) {
    e.stopPropagation(); // keep the Weigh-in Reminders card from reading these boxes
    var inp = e.target; if (!inp || inp.tagName !== "INPUT") return;
    var c = fcCfg(), v = Math.round(+inp.value);
    if (inp.hasAttribute("data-foff")) { var k = inp.getAttribute("data-foff"); if (inp.checked) delete c.off[k]; else c.off[k] = 1; }
    else if (inp.hasAttribute("data-fdef")) c.def = v > 0 ? Math.min(v, 120) : 21;
    else { var key = inp.getAttribute("data-fkey"); if (v > 0 && v !== c.def) c.per[key] = Math.min(v, 120); else delete c.per[key]; }
    save(FC, c); var el = document.getElementById("gsc-fcset"); if (el) el.__sig = ""; fcSet();
  }
  // its open/closed is its own (the Weigh-in card listens for folds on the whole card)
  window.addEventListener("toggle", function (e) { if (e.target && e.target.id === "gsc-fcset") { e.stopPropagation(); setFold(e.target.open); } }, true);
  setInterval(fcSet, 500);
})();
