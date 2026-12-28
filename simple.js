// simple.js - v177 "Lamb first": a simple front on top of the app's own tabs (owner phones only).
// It never saves anything itself. Every form, save, edit and delete is the app's own; this file only draws
// lists and presses the app's own buttons. Take the simple.js line out of index.html and the old layout is back.
(function () {
  "use strict";
  if (window.__gscShowman || window.gscSimple || !window.gscGroups || !window.gscNav || !window.gscXP) return;
  var G = window.gscGroups, N = window.gscNav, X = window.gscXP, de = document.documentElement, esc = N.esc, DAY = 864e5;
  var PRE = { showbarn: "sl:", herd: "hd:" }, NAME = { showbarn: "Show Lambs", herd: "Herd" };

  // ---------- small helpers ----------
  function norm(s) { return String(s == null ? "" : s).toLowerCase().replace(/\s+/g, " ").trim(); }
  function SB() { return window.gscSB || {}; }
  function has(c) { return de.classList.contains(c); }
  function cls(c, on) { if (has(c) !== !!on) de.classList.toggle(c, !!on); }
  function $(id) { return document.getElementById(id); }
  function vis(x) { return !!x && x.getClientRects().length > 0; }
  function wait(fn, ms) { return new Promise(function (ok) { var t0 = Date.now(); (function go() { var r = fn(); if (r) return ok(r); if (Date.now() - t0 > (ms || 2500)) return ok(null); setTimeout(go, 40); })(); }); }
  function md(s) { var t = N.dnum(s); if (t == null) return s || ""; var d = new Date(t); return N.MON[d.getMonth()] + " " + d.getDate() + (Math.abs(t - N.today0()) > 200 * DAY ? ", " + d.getFullYear() : ""); }
  function days(t) { return Math.round((t - N.today0()) / DAY); }
  function many(n, w) { return n + " " + w + (n === 1 ? "" : "s"); }
  function plus(a) { return (a >= 0 ? "+" : "") + a.toFixed(2); }
  function setHTML(el, h) { if (el.__h !== h) { el.innerHTML = h; el.__h = h; } }
  function mk(id, parent) { var e = document.createElement("div"); e.id = id; e.setAttribute("data-gsc-noview", ""); e.addEventListener("click", click); if (parent) parent.appendChild(e); return e; }
  function herd() { return N.lsGet("sheepwrld:herd") || {}; }
  function isEwe(s) { return !/ram|buck|wether|male/i.test(s.sex || "") || /female/i.test(s.sex || ""); }
  function fkey(el) { for (var k in el) if (k.indexOf("__reactFiber") === 0) { var f = el[k], n = 0; while (f && n < 3) { if (f.key != null) return f.key; f = f.return; n++; } } return null; }
  function sv(p) { return '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + p + "</svg>"; }
  var I = {
    search: sv('<circle cx="11" cy="11" r="6.5"/><path d="M16 16l4 4"/>'), plus: sv('<path d="M12 5v14M5 12h14"/>'), back: sv('<path d="M15 5l-7 7 7 7"/>'),
    dots: sv('<path d="M5.5 12h.01M12 12h.01M18.5 12h.01" stroke-width="3.4"/>'),
    weigh: sv('<path d="M6 9h12l2 11H4z"/><circle cx="12" cy="6" r="3"/><path d="M12 13v3"/>'), feed: sv('<path d="M6 9h12v11H6z"/><path d="M8 9l1-5h6l1 5M9 14h6"/>'),
    health: sv('<rect x="4" y="4" width="16" height="16" rx="4"/><path d="M12 8v8M8 12h8"/>'), show: sv('<path d="M8 4h8v6a4 4 0 0 1-8 0zM12 14v5M8 20h8M8 6H4c0 3 1 5 4 5M16 6h4c0 3-1 5-4 5"/>'),
    book: sv('<path d="M5 4h14v16H5zM9 8h6M9 12h6"/>')
  };
  var CH = '<i class="sl-ch">›</i>';
  // one row: title + small line on the left, value + small line on the right
  function row(z, t, s, r, rs, end) {
    return '<button type="button" class="sl-row" data-z="' + esc(z) + '"><span class="l"><b>' + esc(t) + "</b>" + (s ? "<small>" + esc(s) + "</small>" : "") + "</span>" +
      (r || rs ? '<span class="r"><b>' + esc(r || "") + "</b>" + (rs ? "<small>" + esc(rs) + "</small>" : "") + "</span>" : "") + (end === undefined ? CH : end) + "</button>";
  }
  function card(h) { return '<div class="sl-card">' + h + "</div>"; }
  // v196: white sheet table (columns, gold titles). Never wider than the phone: only as many columns as fit the screen
  // (about 4 on an iPhone); any other fields turned on in Settings show as a small line under the name.
  // C: {key: [title, width, "num"|""]}; mid / right: keys in Settings order; val(s) -> {key: text}; groups: [{band, rows: [[z, name, vals]]}]
  function wfit(mid, right) {
    var w = Math.min(window.innerWidth || 390, 700), n = Math.max(2, Math.min(6, Math.floor((w - 40 - 112) / 66)));
    var r = right.slice(0, n), m = mid.slice(0, Math.max(0, n - r.length));
    return { cols: m.concat(r), sub: mid.slice(m.length) };
  }
  // v208: every value stays on one line. Each column is as wide as its longest value; if they don't all fit beside the name,
  // the last ones move to the line under the name (never wrapped, never off the screen). rowsAll: every row on the page, so all tables match.
  function sheetFit(C, fit, rowsAll, avail) {
    var F = "Inter, system-ui, sans-serif", F2 = '"GSC Inter", -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif', tw = window.gscTextW || function (t) { return String(t || "").length * 8; };
    avail = avail || Math.min(window.innerWidth || 390, 700) - 20 - 24;
    var cw = function (k) { var w = tw(String(C[k][0]).toUpperCase(), "700 10.5px " + F) + String(C[k][0]).length * 0.5; rowsAll.forEach(function (r) { var v = r[2][k]; if (v != null && v !== "") w = Math.max(w, tw(v, (C[k][2] === "num" ? "700 " : "400 ") + "14px " + F2)); }); return Math.min(Math.ceil(w), 220); };
    var nameW = 64; rowsAll.forEach(function (r) { nameW = Math.max(nameW, tw(r[1], "700 15px " + F2)); }); nameW = Math.min(nameW, 140);
    var cols = fit.cols.slice(), sub = fit.sub.slice(), W = {}; cols.forEach(function (k) { W[k] = cw(k); });
    var need = function () { return nameW + cols.reduce(function (t, k) { return t + 8 + W[k]; }, 0); };
    while (cols.length && need() > avail) sub.unshift(cols.pop());
    return { cols: cols, sub: sub, W: W, nameW: nameW };
  }
  function wsheet(C, fit, groups, avail) {
    if (!fit.W) { var ra = []; groups.forEach(function (g) { ra = ra.concat(g.rows); }); fit = sheetFit(C, fit, ra, avail); }
    var cols = [["Name", 1.5, "n"]].concat(fit.cols.map(function (k) { return C[k]; }));
    var st = ' style="grid-template-columns:' + (fit.cols.length ? fit.nameW + "px" : "minmax(0,1fr)") + fit.cols.map(function (k) { return " minmax(" + fit.W[k] + "px,1fr)"; }).join("") + '"';
    var h = '<div class="sl-ws"><div class="sl-th"' + st + ">" + cols.map(function (c) { return '<span class="' + (c[2] || "") + '">' + esc(c[0]) + "</span>"; }).join("") + "</div>";
    groups.forEach(function (g) {
      if (g.band) h += '<div class="sl-band">' + esc(g.band) + "</div>";
      g.rows.forEach(function (r) {
        var V = r[2], sub = fit.sub.map(function (k) { return V[k] ? (C[k][3] || "") + V[k] : ""; }).filter(Boolean);
        h += '<div class="sl-tr" role="button" tabindex="0" data-z="' + esc(r[0]) + '"' + st + '><span class="n">' + esc(r[1]) + "</span>" +
          fit.cols.map(function (k) { var v = V[k]; return '<span class="' + (C[k][2] || "") + '">' + esc(v == null || v === "" ? "—" : v) + "</span>"; }).join("") +
          (sub.length ? '<span class="sub">' + sub.map(function (x) { return "<i>" + esc(x) + "</i>"; }).join(" · ") + "</span>" : "") + "</div>";
      });
    });
    return h + "</div>";
  }
  function shortDate(d) { var s = md(d), y = String(new Date().getFullYear()); return String(s).replace(new RegExp(",? " + y + "$"), ""); }
  function sec(t, r, z) { return (z ? '<button type="button" class="sl-sec" data-z="' + esc(z) + '">' : '<div class="sl-sec">') + "<b>" + esc(t) + "</b><span>" + esc(r || "") + (z ? " ›" : "") + "</span>" + (z ? "</button>" : "</div>"); }
  function note(t) { return '<div class="sl-note">' + t + "</div>"; }
  function empty(t, btns) { return '<div class="sl-card sl-empty"><p>' + esc(t) + "</p>" + (btns || []).map(function (b, i) { return '<button type="button" class="' + (i ? "sl-line" : "sl-gold") + '" data-z="' + b[0] + '">' + esc(b[1]) + "</button>"; }).join("") + "</div>"; }

  // ---------- moving around ----------
  var origin = null, keep = null, lastCur = null, ret = null, LT = "about", nextLT = null, about = false, popOK = 0;
  var q = { showbarn: "", herd: "" }, qOpen = { showbarn: false, herd: false }, breed = "";
  function here() { return { today: has("gsc-today"), root: N.activeRoot(), item: G.cur(), y: window.scrollY || 0 }; }
  function realTab(id) { var te = G.tabs(); return te && te.querySelector(':scope > button[data-tab="' + id + '"]'); }
  function go(root, item, cb) {
    X.closeAll(); window.gscShowToday(false); N.goRoot(root);
    var virt = item.indexOf("__") === 0;
    wait(function () { return N.activeRoot() === root && (virt ? G.tabs() && G.tabs().querySelector(root === "herd" ? '[data-tab="hsettings"],[data-tab="breeding"]' : '[data-tab="years"],[data-tab="weights"]') : realTab(item)); }).then(function (ok) {
      if (!ok) { cls("gsl-wait", false); return; }
      G.go(root, item);
      if (virt) { if (cb) cb(); return; }
      wait(function () { return window.__gscTab === PRE[root] + item; }).then(function () { setTimeout(function () { if (cb) cb(); }, 60); });
    });
  }
  function restore() {
    var o = origin; origin = null; if (!o) { tick(); return; }
    var scroll = function () { setTimeout(function () { try { window.scrollTo(0, o.y); } catch (e) {} }, 60); };
    if (o.today) { window.gscShowToday(true); scroll(); tick(); return; }
    if (!PRE[o.root] || N.activeRoot() === o.root && G.cur() === o.item) { scroll(); tick(); return; }
    go(o.root, o.item, scroll);
  }
  function key(kind, id) { return kind + ":" + (kind === "rec" ? id && id.rec && id.rec.id : id); }
  function openLamb(id, lt) {
    nextLT = lt || null;
    var live = function () { return N.activeRoot() === "showbarn" && (SB().a || []).some(function (s) { return s && s.id === id; }); };
    if (live()) { X.open("lamb", id); return; }
    var o = here(); N.goRoot("showbarn");
    wait(live).then(function (ok) { if (ok && X.open("lamb", id)) origin = o; });
  }
  function openEwe(id) {
    var c = X.recs("hd:roster"), r = c.list.filter(function (x) { return x && x.id === id; })[0];
    if (r) X.open("rec", { rec: r, k: X.recKind(c, r), where: c.where, farm: null, tab: "hd:roster", hasEdit: true });
  }

  // ---------- the "back to Diesel" bar over one of the app's own forms or panels ----------
  function mine(x) { return x.closest("#gsl-bar,#gsl-sheet,#gsl-hd,#gsl-sub,#gsc-xp,#gsc-nav,#gsc-gp"); }
  function btns(re, inBody) { return [].filter.call(document.querySelectorAll(inBody ? ".gx-body button" : "button"), function (b) { return re.test(b.textContent.trim()) && vis(b) && !mine(b); }); }
  function inline() { return document.querySelector(".gx-body [data-v90-inline]"); }
  function busy() { return btns(/^(Save( .*)?|Cancel|Close( Weigh Day)?|Update.*)$/)[0] || inline(); }
  function only() { // show just the open form or panel, not the long list around it
    var p = inline(), t = p && p.parentElement, s = !t && btns(/^Save( .*)?$/, true)[0];
    if (s) { t = s.closest("td"); if (!t) { t = s.parentElement; while (t && t.querySelectorAll("input,select,textarea").length < 2) { t = t.parentElement; if (t && t.classList.contains("gx-body")) t = null; } } }
    for (var f = t; f; f = f.parentElement) if (getComputedStyle(f).position === "fixed") { t = null; break; }
    if (!t) { unonly(); return; }
    if (t.getAttribute("data-lf") !== "form") {
      unonly(); t.setAttribute("data-lf", "form");
      for (var e = t.parentElement; e; e = e.parentElement) { e.setAttribute("data-lf", "path"); if (e.classList.contains("gx-body")) break; }
      setTimeout(function () { window.scrollTo(0, 0); }, 150);
    }
    cls("gsl-only", true);
  }
  function unonly() { if (!has("gsl-only")) return; cls("gsl-only", false); [].forEach.call(document.querySelectorAll("[data-lf]"), function (x) { x.removeAttribute("data-lf"); }); }
  function bar(label) {
    var b = $("gsl-bar"), body = document.querySelector(".gx-body"); if (!body) return;
    if (!b) b = mk("gsl-bar");
    if (b.parentNode !== body.parentNode) body.parentNode.insertBefore(b, body);
    setHTML(b, '<button type="button" class="sl-back" data-z="barback">' + I.back + "<span>" + esc(label) + "</span></button>");
    cls("gsl-ret", true);
  }
  function startRet(label, root, tab, lf) {
    if (ret) clearInterval(ret.iv);
    ret = { root: root, tab: PRE[root] + tab, lf: !!lf, seen: false, idle: 0, t: Date.now(), armed: !!lf };
    bar(label); ret.iv = setInterval(poll, 130);
  }
  function endRet() { if (ret) clearInterval(ret.iv); ret = null; unonly(); cls("gsl-ret", false); cls("gsl-wait", false); }
  function poll() {
    if (!ret) return;
    if (ret.lf) {
      if (document.querySelector('[data-lf="form"]')) cls("gsl-wait", false);
      if (!has("gsc-lf")) endRet();
      return;
    }
    if (has("gsc-today") || has("gsc-xp") || N.activeRoot() !== ret.root || window.__gscTab !== ret.tab) { endRet(); return; }
    if (!ret.armed) return;
    if (ret.view && $("gsc-view-pop")) ret.view = 2;
    else if (ret.view === 2) { ret.view = 0; if (!ret.edit) closeRow(); } // View leaves the row's form open underneath: close it, unless Edit was tapped
    if (busy()) { ret.seen = true; ret.idle = 0; only(); cls("gsl-wait", false); return; }
    ret.idle++;
    if (ret.seen ? ret.idle >= 3 : Date.now() - ret.t > 1500) comeBack();
  }
  function comeBack() {
    var k = keep; endRet();
    if (!k || k.kind === "home") { keep = null; restore(); return; }
    var id = k.id, o = origin;
    if (k.kind === "rec") { var c = X.recs(id.tab), r = c && c.list.filter(function (x) { return x && x.id === id.rec.id; })[0]; if (!r) { keep = null; restore(); return; } id = Object.assign({}, id, { rec: r }); }
    if (!X.open(k.kind, id, k.from)) { keep = null; origin = o; restore(); } // it was deleted: back to the list
  }
  function closeRow() { var s = document.querySelector(".gx-body .gsc-save-row button"); if (s) s.click(); } // these forms save as you type; their Save only closes them
  document.addEventListener("click", function (e) { if (ret && e.target.closest && e.target.closest("#gsc-view-pop button") && /^Edit$/.test(e.target.textContent.trim())) ret.edit = true; }, true);
  function barBack() {
    if (!ret) { comeBack(); return; }
    var lf = ret.lf, f = document.querySelector('[data-lf="form"]'), c = btns(/^(Cancel|Close Weigh Day|Close|Done)$/).filter(function (b) { return !lf || !f || f.contains(b); })[0];
    if (c) c.click(); else closeRow();
    if (lf && c) return; // the tested form code lands back on the lamb by itself
    setTimeout(comeBack, 160);
  }

  // ---------- title line and pills ----------
  var UP = { __reports: "Reports", __records: "Records", __ewes: "Ewes", __slambs: "Lambs" };
  function before(r) {
    cls("gsl", r);
    if (!r) { var a = $("gsl-hd"), b = $("gsl-sub"); if (a) a.remove(); if (b) b.remove(); }
  }
  function head(r, te, gp, cur, cg) {
    if (!r) { before(null); return; }
    var host = te.parentNode, hd = $("gsl-hd") || mk("gsl-hd"), sub = $("gsl-sub"), virt = String(cur).indexOf("__") === 0, first = cg ? cg.items[0] || "" : "", h;
    if (hd.parentNode !== host || hd.nextSibling !== gp) host.insertBefore(hd, gp);
    var up = cg && first !== cur && first.indexOf("__") === 0 ? first : "";
    if (up) h = '<button type="button" class="sl-back" data-z="item:' + up + '">' + I.back + "<span>" + esc(cg.label || UP[up]) + "</span></button>";
    else {
      h = '<div class="sl-hd"><div class="sl-h1">' + NAME[r] + '</div><button type="button" class="sl-rnd" data-z="search" aria-label="Search">' + I.search + "</button></div>";
      if (qOpen[r] && (cur === "__slambs" || cur === "__ewes")) h += '<input type="search" id="gsl-q" placeholder="' + (r === "herd" ? "Ewe, tag or breed" : "Lamb, exhibitor or tag") + '" aria-label="Search" autocomplete="off">';
    }
    if (hd.__h !== h) { setHTML(hd, h); var i = $("gsl-q"); if (i) { i.value = q[r]; i.addEventListener("input", function () { q[N.activeRoot()] = i.value; G.draw(); }); } }
    var pair = cg && !virt && first.indexOf("__") !== 0 && cg.items.length > 1 ? cg.items.map(function (id) { return '<button type="button" class="sl-seg' + (id === cur ? " on" : "") + '" data-z="item:' + id + '">' + esc(G.label(te, id)) + "</button>"; }).join("") : "";
    if (!pair) { if (sub) sub.remove(); }
    else { if (!sub) { sub = mk("gsl-sub"); sub.className = "sl-pills"; } if (sub.parentNode !== host || te.nextSibling !== sub) host.insertBefore(sub, te.nextSibling); setHTML(sub, pair); }
  }

  // ---------- Show Lambs: Lambs ----------
  function exOf(s) { return (SB().t || []).filter(function (e) { return e && norm(e.name) && norm(e.name) === norm(s.showman); })[0] || null; }
  function lambRow(s) {
    var l = X.wts(s.id), lw = l[l.length - 1], a = X.adg(l), out = s.inBarn === false || s.inBarn === "false";
    var o = llOpts(), tg = s.tag || s.scrapie || s.rEar || s.lEar || "", bd = N.dnum(s.dob || s.birthdate), mo = bd == null ? null : Math.floor((Date.now() - bd) / 2629800000);
    var V = { date: lw ? "Weighed " + md(lw.date) : "No weights yet", breed: s.breed || "", tag: tg ? "Tag " + tg : "", breeder: s.breeder ? "Bred by " + s.breeder : "", sd: sxd(s), sex: s.sex || "", age: mo != null && mo >= 0 ? (mo < 24 ? many(mo, "month") : many(Math.floor(mo / 12), "year")) : "", active: out ? "not active" : "", shownby: s.showman && !exOf(s) ? "shown by " + s.showman : "" };
    var sub = llList(o.order, ["date", "breed", "tag", "breeder", "sd", "sex", "age", "active", "shownby"]).filter(function (k) { return o[k]; }).map(function (k) { return V[k]; }).filter(Boolean).join(", ");
    var R = { weight: lw ? lw.w + " lb" : "—", adg: a != null ? plus(a) + " a day" : "" }, rr = llList(o.rorder, ["weight", "adg"]).filter(function (k) { return o[k]; });
    return row("lamb:" + s.id, X.sheepName(s), sub, rr[0] ? R[rr[0]] : "", rr[1] ? R[rr[1]] : "");
  }
  // v196: Lambs as a white sheet; the columns are the ones picked in Settings > Lambs List, in that order
  var LCOL = { date: ["Weighed", 1, "", "Weighed "], breed: ["Breed", 1.1, "", ""], tag: ["Tag", 1, "", "Tag "], breeder: ["Bred by", 1.1, "", "Bred by "], sd: ["Sire x Dam", 1.4, "", ""], sex: ["Sex", .9, "", ""], age: ["Age", .8, "", ""], active: ["Status", .9, "", ""], shownby: ["Shown by", 1, "", "Shown by "], weight: ["Weight", .9, "num", ""], adg: ["ADG", .8, "num", "ADG "] };
  // v205: every field (except the name) has one order, and each is a column or goes under the name (o.under);
  // columns are taken in that order until the phone is full (about 3 on an iPhone); the rest go under the name, in order
  // v206: one ordered list with an "Under the name" line (__u): fields above it are columns (as many as fit), the rest go under the name
  function phoneCols() { var w = Math.min(window.innerWidth || 390, 700); return Math.max(2, Math.min(6, Math.floor((w - 40 - 112) / 66))); }
  function divOn(o) { return Array.isArray(o.seq) && o.seq.indexOf("__u") >= 0 && window.gxDivAll; }
  function lambFit() {
    var o = llOpts();
    if (divOn(o)) { var sp = window.gxDivSplit(window.gxDivAll(o.seq, ["date", "breed", "tag", "breeder", "sd", "sex", "age", "active", "shownby", "weight", "adg"], []), o, null, phoneCols()); return { cols: sp.top, sub: sp.sub }; }
    return lambFitOld();
  }
  window.gscLambTop = function () { return lambFitOld().cols; };
  function lambFitOld() {
    var o = llOpts(), u = o.under || {}, MID = ["date", "breed", "tag", "breeder", "sd", "sex", "age", "active", "shownby"], RT = ["weight", "adg"];
    if (!Array.isArray(o.all)) { // not set up yet: same look as before (Weight and ADG stay columns on the right)
      var mid = llList(o.order, MID).filter(function (k) { return o[k]; }), f = wfit(mid.filter(function (k) { return !u[k]; }), llList(o.rorder, RT).filter(function (k) { return o[k]; }));
      return { cols: f.cols, sub: mid.filter(function (k) { return u[k] || f.sub.indexOf(k) >= 0; }) };
    }
    var keys = llList(o.all, llList(o.order, MID).concat(llList(o.rorder, RT))).filter(function (k) { return o[k]; });
    var w = Math.min(window.innerWidth || 390, 700), n = Math.max(2, Math.min(6, Math.floor((w - 40 - 112) / 66)));
    var cols = keys.filter(function (k) { return !u[k]; }).slice(0, n);
    return { cols: cols, sub: keys.filter(function (k) { return cols.indexOf(k) < 0; }) };
  }
  function lambCells(s) {
    var l = X.wts(s.id), lw = l[l.length - 1], a = X.adg(l), out = s.inBarn === false || s.inBarn === "false";
    var tg = s.tag || s.scrapie || s.rEar || s.lEar || "", bd = N.dnum(s.dob || s.birthdate), mo = bd == null ? null : Math.floor((Date.now() - bd) / 2629800000);
    return ["lamb:" + s.id, X.sheepName(s), { date: lw ? shortDate(lw.date) : "", breed: s.breed || "", tag: tg, breeder: s.breeder || "", sd: sxd(s), sex: s.sex || "", age: mo != null && mo >= 0 ? (mo < 24 ? mo + " mo" : Math.floor(mo / 12) + " yr") : "", active: out ? "Out" : "", shownby: s.showman && !exOf(s) ? s.showman : "", weight: lw ? lw.w + " lb" : "", adg: a != null ? plus(a) : "" }];
  }
  // v200: "Sire x Dam" for the Lambs List, like How High x Mo Betty (only the parts the lamb has)
  function sxd(s) { var a = String(s.sire || "").trim(), b = String(s.dam || "").trim(); return a && b ? a + " x " + b : a ? a + " x ?" : b ? "? x " + b : ""; }
  // v200: Herd > Ewes columns, shared by the real list and the Settings example
  function eweCols(eo) {
    if (divOn(eo)) {
      var ka = window.gxDivAll(eo.seq, ["breed", "tag", "age", "sire", "dam", "breeder", "active", "yr", "all"], []);
      if (eo.sire && eo.dam) { var first = ka.indexOf("sire") < ka.indexOf("dam") ? "sire" : "dam"; ka = ka.map(function (k) { return k === first ? "pair" : k; }).filter(function (k) { return k !== "sire" && k !== "dam"; }); eo = Object.assign({}, eo, { pair: 1 }); }
      var sp = window.gxDivSplit(ka, eo, null, phoneCols());
      var C2 = eweColsOld(eo).C; C2.yr = [sp.top.indexOf("all") >= 0 ? "This yr" : "Lambs", .75, "num", "This yr "];
      return { C: C2, fit: { cols: sp.top, sub: sp.sub } };
    }
    return eweColsOld(eo);
  }
  window.gscEweTop = function () { var eo = elOpts(), out = []; eweColsOld(eo).fit.cols.forEach(function (k) { (k === "pair" ? llList(eo.order, ["sire", "dam"]).filter(function (x) { return x === "sire" || x === "dam"; }) : [k]).forEach(function (x) { if (out.indexOf(x) < 0) out.push(x); }); }); return out; };
  function eweColsOld(eo) {
    var ek = llList(eo.order, ["breed", "tag", "age", "sire", "dam", "breeder", "active"]).filter(function (k) { return eo[k]; });
    if (eo.sire && eo.dam) { var i1 = Math.min(ek.indexOf("sire"), ek.indexOf("dam")); ek[i1] = "pair"; ek = ek.filter(function (k) { return k !== "sire" && k !== "dam"; }); }
    var erk = llList(eo.rorder, ["yr", "all"]).filter(function (k) { return eo[k]; });
    var ECOL = { breed: ["Breed", 1.1, "", ""], tag: ["Tag", 1, "", "Tag "], age: ["Age", .8, "", ""], sire: ["Sire", 1.1, "", "Sire "], dam: ["Dam", 1.1, "", "Dam "], pair: ["Sire x Dam", 1.6, "", ""], breeder: ["Bred by", 1.1, "", "Bred by "], active: ["Status", .9, "", ""], yr: [erk.length === 2 ? "This yr" : "Lambs", .75, "num", "This yr "], all: ["All time", .8, "num", "All time "] };
    return { C: ECOL, fit: wfit(ek, erk) };
  }
  function smRowHTML(name, p) {
    return '<button type="button" class="sl-row"><span class="l"><b>' + esc(name) + "</b>" + (p.sub ? "<small>" + esc(p.sub) + "</small>" : "") + "</span>" +
      (p.big || p.small ? '<span class="r"><b>' + esc(p.big) + "</b>" + (p.small ? "<small>" + esc(p.small) + "</small>" : "") + "</span>" : "") + '<i class="sl-ch" aria-hidden="true">\u203a</i></button>';
  }
  // v200: the Example in Settings > Lambs List / Ewes List is drawn by the same code as the real list, so it always looks the same
  window.gscListPreview = function (kind) {
    if (kind === "smlamb") {
      var vw = null; try { vw = JSON.parse(localStorage.getItem("gsc:sheepwrld:smview") || "null"); } catch (e) {}
      var t9 = new Date(Date.now() - 9 * 2629800000), dob = t9.getFullYear() + "-" + String(t9.getMonth() + 1).padStart(2, "0") + "-15";
      var ex = { name: "Biscuit", breed: "Hampshire", tag: "104", breeder: "Made-up Farm", sire: "How High", dam: "Mo Betty", sex: "Wether", dob: dob };
      var pp = window.gscSMParts(ex, vw, [{ w: 162, date: "2026-11-14" }], 0.38, true); return '<div class="sl-card gx-smprev">' + (window.gscSMRow ? window.gscSMRow("Biscuit", 0, pp) : smRowHTML("Biscuit", pp)) + "</div>";
    }
    var h = kind === "ewe"
      ? wsheet(eweCols(elOpts()).C, eweCols(elOpts()).fit, [{ rows: [["", "Daisy", { breed: "Blackface", tag: "2210", age: "4 yr", sire: "Big Red", dam: "Mo Betty", pair: "Big Red x Mo Betty", breeder: "Made-up Farm", active: "Active", yr: "4", all: "12" }]] }], Math.min(window.innerWidth || 390, 700) - 20 - 56 - 24)
      : wsheet(LCOL, lambFit(), [{ rows: [["", "Biscuit", { date: "Nov 14", breed: "Hampshire", tag: "104", breeder: "Made-up Farm", sd: "How High x Mo Betty", sex: "Wether", age: "9 mo", active: "", shownby: "", weight: "162 lb", adg: "+0.38" }]] }], Math.min(window.innerWidth || 390, 700) - 20 - 56 - 24);
    return h.replace(/ role="button" tabindex="0" data-z=""/g, "");
  };
  function llList(a, d) { a = Array.isArray(a) ? a.filter(function (k) { return d.indexOf(k) >= 0; }) : []; d.forEach(function (k) { if (a.indexOf(k) < 0) a.push(k); }); return a; }
  function elOpts() { var d = { breed: 1, active: 1, tag: 0, age: 0, sire: 0, dam: 0, breeder: 0, yr: 1, all: 0, hideout: 0 }, o = {}; try { o = JSON.parse(localStorage.getItem("gsc:gx:ewelist") || "{}") || {}; } catch (e) {} for (var k in o) d[k] = o[k]; return d; }
  try { window.addEventListener("gsc-ewelist", function () { try { G.draw(); } catch (e) {} }); } catch (e) {}
  function llOpts(src) { var d = { date: 1, active: 1, shownby: 1, breed: 0, tag: 0, breeder: 0, sd: 0, sex: 0, age: 0, weight: 1, adg: 1, hideout: 0 }, o = {}; if (src && typeof src === "object") o = src; else try { o = JSON.parse(localStorage.getItem("gsc:gx:lamblist") || "{}") || {}; } catch (e) {} for (var k in o) d[k] = o[k]; return d; }
  try { window.addEventListener("gsc-lamblist", function () { try { G.draw(); } catch (e) {} }); } catch (e) {}
  function slambs() {
    var LF = null;
    var all = (SB().a || []).filter(function (s) { return s && !(llOpts().hideout && (s.inBarn === false || s.inBarn === "false")); }), exs = (SB().t || []).filter(Boolean), f = norm(q.showbarn), h = "", used = {}, names = {};
    if (!all.length && !exs.length) return empty("No lambs yet for " + N.curYear() + ". Add your first lamb, or add the exhibitor who will show it.", [["add:lamb", "Add a lamb"], ["add:ex", "Add an exhibitor"]]);
    var hit = function (s, ex) { return !f || [s.name, s.nickname, s.lEar, s.rEar, s.tag, s.scrapie, s.showman, ex && ex.name].some(function (v) { return norm(v).indexOf(f) >= 0; }); };
    exs.forEach(function (ex) {
      var k = norm(ex.name), own = names[k] ? [] : all.filter(function (s) { return k && norm(s.showman) === k; }); names[k] = 1;
      own.forEach(function (s) { used[s.id] = 1; });
      var list = own.filter(function (s) { return hit(s, ex); });
      if (f && !list.length && norm(ex.name).indexOf(f) < 0) return;
      h += sec(ex.name || "Exhibitor", many(own.length, "lamb"), "ex:" + ex.id) + (list.length ? wsheet(LCOL, LF || (LF = sheetFit(LCOL, lambFit(), all.map(lambCells))), [{ rows: list.map(lambCells) }]) : card(note("No lambs yet.")));
    });
    var rest = all.filter(function (s) { return !used[s.id] && hit(s, null); });
    if (rest.length) h += sec("No exhibitor", many(rest.length, "lamb")) + wsheet(LCOL, LF || (LF = sheetFit(LCOL, lambFit(), all.map(lambCells))), [{ rows: rest.map(lambCells) }]);
    return h || card(note("Nothing matches “" + esc(q.showbarn) + "”."));
  }

  // ---------- Reports and Records: plain lists of the app's own tabs ----------
  var SAY = {
    weights: ["Weights", "Every lamb on one chart"], feeds: ["Feeds", "Who is on what"], exercise: ["Exercise", "Every program"], health: ["Health records", "Treatments and withdrawals"], weekly: ["Weekly report", "Ready to send"],
    preroster: ["PreRoster", "Plan who shows what"], roster: ["Full roster table", "Every column, reorder, exhibitors"],
    breeding: ["Breeding", "Who was bred to who, and when"], lambing: ["Lambing", "Lambs by dam"], results: ["Results", "Placings by dam"], hhealth: ["Health", "Herd treatments"], soldewes: ["Sold / Removed", "Animals that left the herd"], notebook: ["Barn Notebook", "Notes and reminders"], activity: ["Activity Log", "Every change, with undo"]
  };
  // v179: a tab renamed in Settings shows that name in these lists too
  function myName(r, id) { try { var t = JSON.parse(localStorage.getItem("gsc:sheepwrld:tabnames") || "{}") || {}, m = r === "herd" ? t.herd : (t.show || {})[N.curYear()]; return m && m[id] ? String(m[id]).trim() : ""; } catch (e) { return ""; } }
  function tabList(r, gid, parts) {
    var te = G.tabs(), g = (G.groupsFor(r, te) || []).filter(function (x) { return x.id === gid; })[0], have = g ? g.items.slice(1) : [], h = "";
    var line = function (id) {
      var lab = G.label(te, id), s = SAY[id] || [lab, ""], own = myName(r, id), n = id === "notebook" ? /(\d+)\D*$/.exec(lab) : null;
      if (own) s = [own, s[1]];
      if (id === "__years") s = ["Past years", years().filter(function (y) { return y !== N.curYear() && y !== "All Time"; }).slice(0, 3).join(", ") || "No other years yet"];
      return row("item:" + id, s[0], s[1], n ? n[1] + " due" : "");
    };
    parts.forEach(function (p) { var ids = have.filter(function (id) { return p[1].indexOf(id) >= 0; }); ids.forEach(function (id) { have.splice(have.indexOf(id), 1); }); if (ids.length) h += (p[0] ? sec(p[0]) : "") + card(ids.map(line).join("")); });
    if (have.length) h += sec("More") + card(have.map(line).join("")); // any tab nobody named still shows
    return h;
  }
  function yearSel() { return document.querySelector(".gx-hdr select"); }
  function years() { var s = yearSel(); return s ? [].map.call(s.options, function (o) { return o.value; }).filter(function (v) { return v && v !== "__add"; }) : []; }
  function pickYear(y) {
    var s = yearSel(); if (!s) return;
    Object.getOwnPropertyDescriptor(HTMLSelectElement.prototype, "value").set.call(s, y); s.dispatchEvent(new Event("change", { bubbles: true }));
    setTimeout(function () { go("showbarn", "__slambs"); }, 120);
  }

  // ---------- Herd: Ewes ----------
  function ewes() {
    var H = herd(), all = (H.herdSheep || []).filter(function (s) { return s && isEwe(s); }), f = norm(q.herd), yr = new Date().getFullYear(), h = "", inDue = {}, breeds = breedList(all);
    var ok = function (s, b) { return (!breed || s && s.breed === breed) && (!f || [s && X.sheepName(s), s && s.rEar, s && s.lEar, s && s.breed, b && b.ewe, b && b.buck].some(function (v) { return norm(v).indexOf(f) >= 0; })); };
    var dam = function (b) { return all.filter(function (s) { return X.matches(b.ewe, s) || b.eweTag && X.matches(b.eweTag, s); })[0] || null; };
    var byYr = eweByYear();
    h += '<div class="sl-drops">' + (breeds.length > 1 ? '<button type="button" class="sl-drop" data-z="breeds">' + esc(breed || "All breeds") + " ▾</button>" : "") + (all.length > 1 ? '<button type="button" class="sl-drop" data-z="ewesort">' + (byYr ? "By birth year" : "Custom order") + " ▾</button>" : "") + "</div>";
    var due = G.herdSnaps().due.map(function (b) { return { b: b, s: dam(b) }; }).filter(function (x) { return ok(x.s, x.b); });
    if (due.length) h += sec("Due soon", many(due.length, "ewe")) + card(due.map(function (x) {
      if (x.s) inDue[x.s.id] = 1; var n = days(N.dnum(x.b.expectedLambing));
      return row(x.s ? "ewe:" + x.s.id : "item:breeding", x.s ? X.sheepName(x.s) : x.b.ewe || x.b.eweTag || "Ewe", x.b.buck ? "Bred to " + x.b.buck : "", md(x.b.expectedLambing), n < 0 ? many(-n, "day") + " late" : n === 0 ? "today" : many(n, "day"));
    }).join(""));
    var rest = all.filter(function (s) { return !inDue[s.id] && ok(s, null) && !(elOpts().hideout && s.active === false); });
    var eo = elOpts();
    var eRow = function (s) {
      var mine = (H.lambing || []).filter(function (l) { return X.matches(l.dam, s); }), n = mine.filter(function (l) { var t = N.dnum(l.dob); return t != null && new Date(t).getFullYear() === yr; }).length;
      var tot = { yr: n, all: mine.length }, tg = s.rEar || s.lEar || s.tag || "", bd = N.dnum(s.birthdate || s.dob), mo = bd == null ? null : Math.floor((Date.now() - bd) / 2629800000);
      var V = { breed: s.breed || "", tag: tg ? "Tag " + tg : "", age: mo != null && mo >= 0 ? (mo < 24 ? many(mo, "month") : many(Math.floor(mo / 12), "year")) : "", sire: s.sire ? "Sire " + s.sire : "", dam: s.dam ? "Dam " + s.dam : "", breeder: s.breeder ? "Bred by " + s.breeder : "", active: s.active === false ? "not active" : "" };
      var eord = llList(eo.order, ["breed", "tag", "age", "sire", "dam", "breeder", "active"]).filter(function (k) { return eo[k]; });
      // v193: sire and dam together read "Sire x Dam", in the spot of whichever comes first
      if (eo.sire && eo.dam && s.sire && s.dam) { V[eord.indexOf("sire") < eord.indexOf("dam") ? "sire" : "dam"] = s.sire + " x " + s.dam; V[eord.indexOf("sire") < eord.indexOf("dam") ? "dam" : "sire"] = ""; }
      var sub = eord.map(function (k) { return V[k]; }).filter(Boolean).join(", ");
      var rr = llList(eo.rorder, ["yr", "all"]).filter(function (k) { return eo[k]; }), W = { yr: "this year", all: "all time" };
      var big = !rr.length ? "" : rr.length === 1 ? many(tot[rr[0]], "lamb") : tot[rr[0]] + " " + W[rr[0]], small = !rr.length ? "" : rr.length === 1 ? W[rr[0]] : tot[rr[1]] + " " + W[rr[1]];
      return row("ewe:" + s.id, X.sheepName(s), sub, big, small);
    };
    // v196: Ewes as a white sheet; columns follow Settings > Ewes List (sire + dam share one "Sire x Dam" column)
    var EC = eweCols(eo), ECOL = EC.C;
    var eFit = EC.fit;
    var eCells = function (s) {
      var mine = (H.lambing || []).filter(function (l) { return X.matches(l.dam, s); }), n = mine.filter(function (l) { var t = N.dnum(l.dob); return t != null && new Date(t).getFullYear() === yr; }).length;
      var bd = N.dnum(s.birthdate || s.dob), mo = bd == null ? null : Math.floor((Date.now() - bd) / 2629800000);
      return ["ewe:" + s.id, X.sheepName(s), { breed: s.breed || "", tag: s.rEar || s.lEar || s.tag || "", age: mo != null && mo >= 0 ? (mo < 24 ? mo + " mo" : Math.floor(mo / 12) + " yr") : "", sire: s.sire || "", dam: s.dam || "", pair: s.sire && s.dam ? s.sire + " x " + s.dam : s.sire || s.dam || "", breeder: s.breeder || "", active: s.active === false ? "Not active" : "Active", yr: String(n), all: String(mine.length) }];
    };
    if (rest.length && byYr) {
      var by = {}, ys = [];
      rest.forEach(function (s) { var t = N.dnum(s.birthdate), k = t == null ? "?" : String(new Date(t).getFullYear()); if (!by[k]) { by[k] = []; ys.push(k); } by[k].push(s); });
      ys.sort(function (a, b) { return a === "?" ? 1 : b === "?" ? -1 : a - b; });
      h += sec("Ewes", many(rest.length, "ewe")) + wsheet(ECOL, eFit, ys.map(function (k) { return { band: k === "?" ? "No birth date" : "Born " + k, rows: by[k].map(eCells) }; }));
    } else if (rest.length) h += sec(due.length ? "Everyone else" : "Ewes", many(rest.length, "ewe")) + wsheet(ECOL, eFit, [{ rows: rest.map(eCells) }]);
    if (!all.length && !due.length) h += empty("No ewes yet. Add your first ewe and she will show up here.", [["add:ewe", "Add a ewe"]]);
    else if (!due.length && !rest.length) h += card(note("Nothing matches."));
    return h + '<button type="button" class="sl-link" data-z="item:roster">Full roster table ›</button>';
  }
  function eweByYear() { try { return localStorage.getItem("gsc:gx:ewesort") === "year"; } catch (e) { return false; } }
  function breedList(all) { var o = []; all.forEach(function (s) { if (s.breed && o.indexOf(s.breed) < 0) o.push(s.breed); }); return o.sort(); }

  // ---------- Today ----------
  function today(C, ctx) {
    var d = ctx.d, now = new Date(), on = G.tcOn, barn = N.barnSheep(d), h = '<div class="gt-day"><span>' + N.DOW[now.getDay()] + ", " + N.MON[now.getMonth()] + " " + now.getDate() + '</span></div><div class="gt-ttl">Today</div>';
    var nx = N.nextShow(ctx.y, d), any = false, todo = "", g = [], rows = "";
    if (nx && on("sl", "next")) {
      var dd = days(N.dnum(nx.date)); any = true;
      h += '<button type="button" class="sl-card sl-next" data-go="show"><span class="l"><small>Next show, ' + md(nx.date) + "</small><b>" + esc(nx.name || "Show") + '</b></span><span class="r"><b>' + (dd || "Today") + "</b>" + (dd ? "<small>" + (dd === 1 ? "day" : "days") + "</small>" : "") + "</span></button>";
    }
    if (barn.length && on("sl", "due")) {
      var last = null; barn.forEach(function (s) { var l = N.wts(d, s.id), w = l[l.length - 1]; if (w && (last == null || w.t > last)) last = w.t; });
      var n = last == null ? null : -days(last), due = N.dueList(ctx.y, d).length;
      todo += row("add:weigh", "Weigh Day", (n == null ? "No weigh-ins yet" : n <= 0 ? "Last one was today" : "Last one was " + many(n, "day") + " ago") + (due && n > 0 ? ", " + many(due, "lamb") + " due" : ""), "Start");
    }
    if (on("herd", "due")) { var E = G.herdSnaps().due; if (E.length) todo += row("goto:herd:__ewes", many(E.length, "ewe") + " due soon", "First one " + md(E[0].expectedLambing), "See"); }
    if (todo) { any = true; h += sec("Do today") + card(todo); }
    barn.forEach(function (s) { var a = N.adg(N.wts(d, s.id)); if (a != null) g.push({ s: s, a: a }); });
    g.sort(function (x, y) { return y.a - x.a; });
    var avg = g.length && on("sl", "adg") ? "Group ADG " + (g.reduce(function (p, c) { return p + c.a; }, 0) / g.length).toFixed(2) : "";
    if (on("sl", "gainers") && g.length) {
      var pick = g.length > 2 ? [[g[0], "Top gain"], [g[1], "Second"], [g[g.length - 1], "Slowest gain"]] : g.length === 2 ? [[g[0], "Top gain"], [g[1], "Slowest gain"]] : [[g[0], "Only lamb with 2 weights"]];
      rows = card(pick.map(function (p) { return row("lamb:" + p[0].s.id, N.sheepName(p[0].s), p[1], plus(p[0].a)); }).join(""));
    }
    if (rows || avg) { any = true; h += sec("How they are doing", avg) + rows; }
    if (!any && !barn.length) h += empty("Nothing here yet. Add a lamb or a show and this page fills itself in.", [["add:lamb", "Add a lamb"], ["add:show", "Add a show"]]);
    return h + window.gscTodayBody(C, ctx, { sl: { next: 1, due: 1, adg: 1, gainers: 1 }, herd: { due: 1 } });
  }

  // ---------- one lamb ----------
  var TABS = [["about", "About"], ["weight", "Weight"], ["feed", "Feed"], ["exercise", "Exercise"], ["health", "Health"], ["shows", "Shows"]];
  var FORM = { feed: "feeds", exercise: "exercise", health: "health" };
  function newest(l) { return (l || []).filter(Boolean).slice().sort(function (a, b) { return (b.date || "").localeCompare(a.date || "") || (b.ts || 0) - (a.ts || 0); }); }
  function kv(a, b) { return '<div class="sl-kv"><span>' + esc(a) + "</span><b>" + esc(b || "") + "</b></div>"; }
  function entry(e, kind) {
    var H = window.gscHist, t, w;
    if (kind === "health") { t = H.health(e); w = H.withdraw(e); return kv(t[0], t[1]) + kv("Date", md(e.date)) + (w ? kv("Withdrawal", w.replace(/^\W*Withdrawal /, "").replace(/^t/, "T").replace(/^c/, "C")) : "") + (e.notes ? kv("Notes", e.notes) : ""); }
    return (e.lines || []).map(function (l) { var p = kind === "feed" ? H.feed(l) : H.exercise(l); return kv(p[0] || l.type || "Exercise", p[1]); }).join("") + (e.notes ? kv("Notes", e.notes) : "");
  }
  function history(list, kind, head1, go1, none) {
    var h = !list.length ? card(note(none)) : sec(head1, (kind === "health" ? "" : "Since ") + md(list[0].date)) + card(entry(list[0], kind)) +
      (list.length > 1 ? sec("History", many(list.length - 1, "older record")) + list.slice(1).map(function (e) { return card((kind === "health" ? "" : '<div class="sl-date">' + md(e.date) + "</div>") + entry(e, kind)); }).join("") : "");
    return h + '<button type="button" class="sl-gold" data-z="form:' + kind + '">' + go1 + "</button>" + (list.length ? '<button type="button" class="sl-link" data-z="past:' + FORM[kind] + '">Edit past records ›</button>' : "");
  }
  function lamb(b, s, cur, msg) {
    var nm = X.sheepName(s), ex = exOf(s), who = [[s.breed, String(s.sex || "").toLowerCase()].filter(Boolean).join(" "), s.showman ? "shown by " + s.showman : ""].filter(Boolean).join(", "), h;
    h = '<div class="sl-lhd"><button type="button" class="sl-rnd" data-a="back" aria-label="Back">' + I.back + '</button><div class="t"><div class="sl-h1">' + esc(nm) + "</div><small>" + esc(who) + '</small></div><button type="button" class="sl-rnd" data-z="lambmenu" aria-label="More">' + I.dots + "</button></div>" +
      '<div class="sl-pills five six">' + TABS.map(function (t) { return '<button type="button" class="sl-seg' + (LT === t[0] ? " on" : "") + '" data-z="lt:' + t[0] + '">' + t[1] + "</button>"; }).join("") + "</div>";
    if (LT === "about") h += (window.gscXpLambEdit && window.gscXpLambEdit(s.id)) || aboutTab(s, ex); // v215: Edit details opens right here
    else if (LT === "weight") h += weightTab(s, ex, msg, nm);
    else if (LT === "feed") h += history(newest((SB().d || {})[s.id]), "feed", "Feed now", "Change feed", "No feed set yet. Tap Change feed to add one.");
    else if (LT === "exercise") h += history(newest(((N.lsGet("sheepwrld:exercise") || {})[N.curYear()] || {})[s.id]), "exercise", "Program now", "Set exercise", "No program yet. Tap Set exercise to add one.");
    else if (LT === "health") h += history(newest((SB().s || {})[s.id]), "health", "Latest", "Log health", "No health records yet. Tap Log health to add a treatment or vaccine.");
    else h += showsTab(s);
    b.innerHTML = h;
  }
  function weightTab(s, ex, msg, nm) {
    var l = X.wts(s.id), lw = l[l.length - 1], a = X.adg(l), td = N.dnum(X.targetDateOf(s, ex)), tw = N.num(s.targetWeight), n = td != null ? days(td) : null, up = n != null && n >= 0;
    var h = '<div class="sl-card sl-pad"><div class="sl-top"><span>New weight</span><input type="date" data-f="wdate" aria-label="Weigh date" value="' + X.iso(N.today0()) + '"></div><div class="sl-save"><input type="number" inputmode="decimal" step="0.1" data-w="' + esc(s.id) + '" placeholder="lb" aria-label="New weight in pounds"><button type="button" class="sl-gold" data-a="saveW">Save</button></div><div class="sl-msg"><span>' + (lw ? "Last: " + lw.w + " lb on " + md(lw.date) : "No weights yet") + '</span><span data-f="msg">' + esc(msg || "") + "</span></div></div>";
    var raw = ((SB().i || {})[s.id] || []).filter(function (w) { return w && N.dnum(w.date) != null && N.num(w.weight) != null; }).slice().sort(function (x, y) { return N.dnum(x.date) - N.dnum(y.date); });
    var big = function (k, v, u) { return "<div><small>" + k + "</small><b>" + v + "</b><small>" + u + "</small></div>"; };
    h += '<div class="sl-card sl-pad"><div class="sl-three">' + big("Now", lw ? lw.w : "—", "lb") + big("ADG", a != null ? a.toFixed(2) : "—", a != null ? "lb a day" : "needs 2 weights") + big("To show", up ? n : "—", up ? (n === 1 ? "day" : "days") : "no date") + "</div>" + (raw.length ? '<div class="sl-chart">' + window.gscHist.chart(raw, s).outerHTML + "</div>" : "");
    if (tw != null || up) h += kv("Target", [tw != null ? tw + " lb" : "", td != null ? "by " + md(X.iso(td)) : ""].filter(Boolean).join(" "));
    if (lw && up && a != null) h += kv("On pace for", Math.round(lw.w + a * (td - lw.t) / DAY) + " lb");
    if (lw && up && tw != null && td > lw.t && tw > lw.w) h += kv("Needs", ((tw - lw.w) / ((td - lw.t) / DAY)).toFixed(2) + " lb a day");
    h += "</div>";
    return h + card(row("past:weights", "Past weights", l.length ? many(l.length, "weigh-in") : "None yet"));
  }
  // v204: About is its own tab (the first one), so you see what the lamb is before going anywhere else
  function aboutTab(s, ex) {
    var bd = N.dnum(s.dob || s.birthdate), mo = bd == null ? null : Math.floor((Date.now() - bd) / 2629800000);
    var age = mo != null && mo >= 0 ? (mo < 24 ? many(mo, "month") : many(Math.floor(mo / 12), "year")) + " old" : "";
    var l = X.wts(s.id), lw = l[l.length - 1], a = X.adg(l), out = s.inBarn === false || s.inBarn === "false";
    var top = [["Shown by", s.showman], ["Breed", s.breed], ["Sex", s.sex], ["Birthdate", s.birthdate || s.dob ? N.fmtD(s.birthdate || s.dob) + (age ? " (" + age + ")" : "") : ""], ["Status", out ? "Not active" : ""], ["Last weight", lw ? lw.w + " lb on " + md(lw.date) + (a != null ? " \u00b7 " + plus(a) + " a day" : "") : ""]];
    var fam = [["Sire", s.sire], ["Dam", s.dam], ["Breeder", s.breeder]];
    var ids = [["Left ear", s.lEar], ["Right ear", s.rEar], ["Tag", s.tag], ["Scrapie", s.scrapie]];
    var more = [["County", s.county], ["Price", s.price ? "$" + String(s.price).replace(/^\$/, "") : ""], ["Notes", s.notes]];
    var part = function (t, list) { list = list.filter(function (x) { return String(x[1] || "").trim(); }); return list.length ? sec(t) + card('<div class="sl-about">' + list.map(function (x) { return kv(x[0], x[1]); }).join("") + "</div>") : ""; };
    var h = part("The lamb", top) + part("Family", fam) + part("Tags", ids) + part("More", more);
    if (!h) h = card(note("Nothing filled in yet. Tap Edit details to add sire, dam, tags and more."));
    var hm = window.gscSameHerdFor ? window.gscSameHerdFor(s) : null; // v229: same animal as a Herd Roster ewe
    if (hm) h += sec("Herd Roster") + card('<div class="sl-row" data-gsc-sameherd="' + esc(hm.id) + '" style="cursor:pointer"><span class="l"><b>Same animal: ' + esc(hm.name) + '</b><small>Open her Herd Roster page</small></span><span class="r"><b>\u203a</b></span></div>');
    return h + '<button type="button" class="sl-gold" data-a="ledit">Edit details</button>';
  }
  function showsTab(s) {
    var t0 = N.today0(), ev = (N.lsGet("sheepwrld:events") || {})[N.curYear()] || [], rs = X.results(s.id);
    var next = (SB().u || []).filter(function (x) { if (!x || !(N.dnum(x.date) >= t0)) return false; var ids = (x.attendees || []).concat(x.sheepIds || []); if (!ids.length && x.eventId) ev.forEach(function (e) { if (e.id === x.eventId) ids = e.going || []; }); return ids.indexOf(s.id) >= 0; }).sort(function (a, b) { return N.dnum(a.date) - N.dnum(b.date); });
    var line = function (a, b, c, d) { return '<div class="sl-row"><span class="l"><b>' + esc(a) + "</b>" + (b ? "<small>" + esc(b) + "</small>" : "") + '</span><span class="r"><b>' + esc(c) + "</b>" + (d ? "<small>" + esc(d) + "</small>" : "") + "</span></div>"; };
    return sec("Coming up") + card(next.length ? next.map(function (x) { var n = days(N.dnum(x.date)); return line(x.name || "Show", [x.city, x.state].filter(Boolean).join(", "), md(x.date), n ? many(n, "day") : "today"); }).join("") : note("Not entered in a coming show yet.")) +
      sec("Results") + card(rs.length ? rs.map(function (r) { var sh = X.showOf(r); return line(r.showName || sh && sh.name || "Show", [sh && sh.date ? md(sh.date) : "", r.showedAs].filter(Boolean).join(", "), r.placing || "—"); }).join("") : note("No results yet this year."));
  }
  function keepLamb(id) { keep = { key: "lamb:" + id, kind: "lamb", id: id, from: lastCur && lastCur.id === id ? lastCur.from : null }; cls("gsl-wait", true); return X.sheepName(X.sheep(id) || {}); }
  function lambForm(id, kind) {
    startRet(keepLamb(id), "showbarn", kind, true);
    window.gscLambForm(id, kind).then(function () { cls("gsl-wait", false); });
    cls("gsl-wait", true);
  }
  function past(id, tab) { // the app's own panel for this lamb: edit and delete are its own buttons
    var nm = keepLamb(id);
    go("showbarn", tab, function () {
      startRet(nm, "showbarn", tab);
      wait(function () { return bigBtn(id); }).then(function (b) { if (b) window.gscInlineLamb(tab, id, b); if (ret) { ret.armed = true; ret.t = Date.now(); } });
    });
  }
  // the X on a past record deleted with no question; now it asks like every other delete
  window.addEventListener("click", function (e) {
    var b = e.target.closest && e.target.closest(".gx-body button"), p = b && /^[✕×]$/.test(b.textContent.trim()) && inline(); if (!p || !p.parentElement.contains(b)) return;
    if (!window.confirm("Are you sure you want to delete this?\n\nYou can undo it right after, or later from Herd › Activity Log.")) { e.preventDefault(); e.stopImmediatePropagation(); }
  }, true);
  function bigBtn(id) { return [].filter.call(document.querySelectorAll(".gx-body button.w-full"), function (b) { return fkey(b) === id; })[0]; }

  // ---------- the + button and pop-up lists ----------
  function sheet(title, rows) {
    var b = $("gsl-sheet") || mk("gsl-sheet", document.body); b.setAttribute("data-gsc-noconfirm", ""); // the app's own Delete button does the asking, once
    setHTML(b, '<div class="sl-veil" data-z="close"></div><div class="sl-sheet" role="dialog" aria-label="' + esc(title) + '"><div class="sl-h1">' + esc(title) + '</div><div class="sl-list">' + rows + '</div><button type="button" class="sl-line" data-z="close">Cancel</button></div>');
  }
  function shut() { var b = $("gsl-sheet"); if (b) b.remove(); }
  function opt(z, ic, t, s) { return '<button type="button" class="sl-opt" data-z="' + esc(z) + '">' + (ic ? '<span class="ic">' + ic + "</span>" : "") + '<span class="l"><b>' + esc(t) + "</b>" + (s ? "<small>" + esc(s) + "</small>" : "") + "</span></button>"; }
  function plusSheet() {
    var T = "What do you want to add?";
    if (!has("gsc-today") && N.activeRoot() === "herd") return sheet(T, opt("add:ewe", I.plus, "Ewe", "Add an animal to the herd") + opt("add:breeding", I.book, "Breeding record", "Ewe, buck and date") + opt("pick:lambing", I.book, "Lambing record", "Pick the dam, then fill it in") + opt("add:hlamb", I.plus, "Lamb", "Add to the Lamb Roster") + opt("add:hhealth", I.health, "Herd health", "Treatment or vaccine") + opt("add:note", I.book, "Note", "Barn Notebook"));
    sheet(T, opt("add:weigh", I.weigh, "Weigh Day", "Weigh the whole group at once") + opt("pick:fe", I.feed, "Feed or exercise", "Pick a lamb, then fill it in") + opt("pick:health", I.health, "Health record", "Treatment, vaccine, withdrawal") + opt("pick:sr", I.show, "Show or result", "Calendar event or a placing") + opt("add:lamb", I.plus, "Lamb", "Add a new one") + opt("add:ex", I.plus, "Exhibitor", "Add a new one"));
  }
  var ADD = {
    weigh: ["showbarn", "weights", /^Weigh Day$/], lamb: ["showbarn", "roster", /^\+?\s*Add Sheep$/], ex: ["showbarn", "roster", /^\+?\s*Add Exhibitor$/], show: ["showbarn", "calendar", /^\+?\s*Add Show$/], event: ["showbarn", "calendar", /^\+?\s*Add Event$/], result: ["showbarn", "results", /^\+?\s*Add Result$/],
    ewe: ["herd", "roster", /^\+?\s*Add Animal$/], breeding: ["herd", "breeding", /^\+?\s*Add Breeding Record$/], lambing: ["herd", "lambing", /^\+?\s*Add Lamb$/], hlamb: ["herd", "lambroster", /^\+?\s*Add Lamb$/], hhealth: ["herd", "hhealth", /^\+?\s*Log Entry$/], note: ["herd", "notebook", /^\+?\s*New Note$/]
  };
  function add(what, arg) { // opens the app's own form, with a way back to where you were
    var A = ADD[what], o = here(); if (!A) return;
    origin = o; keep = { key: "home", kind: "home" }; cls("gsl-wait", true);
    go(A[0], A[1], function () {
      startRet(o.today ? "Today" : NAME[o.root] || "Back", A[0], A[1]);
      var arm = function () { if (ret) { ret.armed = true; ret.t = Date.now(); } cls("gsl-wait", false); }, first = Promise.resolve();
      if (what === "weigh" && btns(/^Close Weigh Day$/, true)[0]) return arm();
      if (what === "lambing") first = wait(function () { return bigBtn(arg); }, 1500).then(function (b) { if (b) window.gscInlineLamb("lambing", arg, b); });
      if (what === "hlamb") first = wait(function () { return btns(A[2], true)[0] || btns(/^\d{4}/, true)[0]; }, 1500).then(function (b) { if (b && !A[2].test(b.textContent.trim())) b.click(); });
      first.then(function () { return wait(function () { return btnsHidden(A[2]); }, 2000); }).then(function (b) { if (b) { b.click(); setTimeout(arm, 60); } else cls("gsl-wait", false); }); // button not there: leave the tab open with the way back
    });
  }
  function btnsHidden(re) { return btns(re, true)[0]; }
  function choose(a) {
    if (a === "fe") return sheet("Feed or exercise?", opt("pick:feeds", I.feed, "Feed", "Change what a lamb is on") + opt("pick:exercise", I.weigh, "Exercise", "Set a program"));
    if (a === "sr") return sheet("Show or result?", opt("add:show", I.show, "Show", "Add it to the calendar") + opt("add:event", I.book, "Event", "Several shows in one weekend") + opt("add:result", I.show, "Result", "Log a placing"));
    if (a === "lambing") { var ew = (herd().herdSheep || []).filter(function (s) { return s && isEwe(s); }); return sheet("Which ewe lambed?", ew.length ? ew.map(function (s) { return opt("add:lambing:" + s.id, "", X.sheepName(s), s.breed || ""); }).join("") : note("No ewes yet. Add a ewe first.")); }
    var list = (N.yearData(N.curYear()).sheep || []).filter(Boolean);
    sheet("Which lamb?", list.length ? list.map(function (s) { return opt("formfor:" + a + ":" + s.id, "", N.sheepName(s), s.showman || "No exhibitor"); }).join("") : note("No lambs yet. Add a lamb first."));
  }

  // ---------- taps ----------
  function click(e) {
    var t = e.target.closest && e.target.closest("[data-z]"); if (!t) return false;
    e.stopPropagation(); var z = t.getAttribute("data-z"), i = z.indexOf(":"), k = i < 0 ? z : z.slice(0, i), a = i < 0 ? "" : z.slice(i + 1), p = a.split(":"), rest = p.slice(1).join(":"), r = N.activeRoot(), c = X.cur();
    if (t.closest("#gsl-sheet")) shut();
    if (k === "item") { if (PRE[r]) G.go(r, a); }
    else if (k === "goto") go(p[0], p[1], function () { window.scrollTo(0, 0); });
    else if (k === "year") pickYear(a);
    else if (k === "lamb") openLamb(a);
    else if (k === "ex") X.open("ex", a);
    else if (k === "ewe") openEwe(a);
    else if (k === "search") {
      var on = !qOpen[r], l = r === "herd" ? "__ewes" : "__slambs"; if (G.cur() !== l) { on = true; G.go(r, l); }
      qOpen[r] = on; if (!on) q[r] = ""; G.draw(); if (on) wait(function () { return $("gsl-q"); }, 400).then(function (x) { if (x) x.focus(); });
    }
    else if (k === "breeds") sheet("Breed", opt("breed:", "", "All breeds") + breedList((herd().herdSheep || []).filter(function (s) { return s && isEwe(s); })).map(function (x) { return opt("breed:" + x, "", x); }).join(""));
    else if (k === "breed") { breed = a; G.draw(); }
    else if (k === "ewesort") sheet("Order ewes", opt("esort:custom", "", "Custom order" + (eweByYear() ? "" : " ✓")) + opt("esort:year", "", "By birth year" + (eweByYear() ? " ✓" : "")));
    else if (k === "esort") { try { localStorage.setItem("gsc:gx:ewesort", a === "year" ? "year" : "custom"); } catch (e) {} try { window.dispatchEvent(new Event("gsc-ewesort")); } catch (e) {} G.draw(); }
    else if (k === "plus") plusSheet();
    else if (k === "add") add(p[0], rest);
    else if (k === "pick") choose(a);
    else if (k === "formfor") { openLamb(rest, { feeds: "feed" }[p[0]] || p[0]); wait(function () { var x = X.cur(); return x && x.id === rest; }).then(function (ok) { if (ok) lambForm(rest, p[0]); }); }
    else if (k === "barback") barBack();
    else if (c && c.kind === "lamb") {
      if (k === "lt") { if (window.gscXpLambCancel) window.gscXpLambCancel(); LT = a; X.render(); }
      else if (k === "about") { about = !about; X.render(); }
      else if (k === "form") lambForm(c.id, FORM[a]);
      else if (k === "past") past(c.id, a);
      else if (k === "lambmenu") sheet(X.sheepName(X.sheep(c.id) || {}), opt("act:Edit", "", "Edit") + opt("act:", "", "Full profile") + opt("act:View", "", "View every field") + opt("act:Copy", "", "Copy to another year") + opt("act:Delete", "", "Delete"));
      else if (k === "act" && a === "Edit" && window.gscXpLambEdit) { LT = "about"; X.render(); var eb = document.querySelector('#gsc-xp [data-a="ledit"]'); if (eb) eb.click(); }
      else if (k === "act") { lastCur = c; X.sheepAction(c.id, a || null); }
    }
    return true;
  }

  // ---------- what the other files call ----------
  function tick() {
    var nav = $("gsc-nav"), it = has("gsc-today") ? "t" : has("gsl") ? String(G.cur()) : "", on = !!nav && vis(nav) && (it === "t" || /^__(slambs|ewes|records)$/.test(it));
    if (on && !$("gsl-plus")) mk("gsl-plus", document.body).innerHTML = '<button type="button" data-z="plus" aria-label="Add">' + I.plus + "</button>";
    cls("gsl-fab", on);
  }
  window.gscSimple = {
    today: today, click: click, lamb: lamb, tick: tick,
    xpClick: function (e, cur) { if (cur) lastCur = cur; return click(e); },
    opening: function (kind, id, from, cur) {
      var was = keep; keep = null; lastCur = { kind: kind, id: id, from: from || null };
      if (was && was.key === key(kind, id)) { lastCur.from = was.from; if (ret && !ret.lf) endRet(); return was.from; }
      if (!cur && !has("gsc-xp")) origin = here();
      if (kind === "lamb") { LT = nextLT || "about"; nextLT = null; about = false; } // v204: a lamb opens on About
      return from;
    },
    closed: restore,
    onTab: function (root, tab, back, fn) {
      if (!PRE[root]) { setTimeout(fn, 60); return; }
      var k = key(back.kind, back.id), lb = back.kind === "lamb" ? X.sheepName(X.sheep(back.id) || {}) : back.kind === "rec" ? X.sheepName(back.id.rec) : "Exhibitor";
      keep = { key: k, kind: back.kind, id: back.id, from: lastCur && key(lastCur.kind, lastCur.id) === k ? lastCur.from : null };
      cls("gsl-wait", true);
      go(root, tab, function () { startRet(lb, root, tab); popOK = Date.now() + 800; fn(); });
    },
    ran: function (kind, id, label) { if (!ret) return; ret.armed = true; ret.t = Date.now(); if (label === "View") ret.view = 1; if (label === "Copy") setTimeout(function () { if (ret) comeBack(); }, 400); },
    tapLamb: function (type, id) {
      var lt = { sheep: "weight", weights: "weight", feeds: "feed", exercise: "exercise", health: "health" }[type];
      if (!lt || ret || has("gsc-lf") || Date.now() < popOK || N.activeRoot() !== "showbarn" || !X.sheep(id)) return false;
      nextLT = lt; return X.open("lamb", id);
    }
  };
  // the bottom bar always wins: close an open lamb form the way Cancel does, then go
  document.addEventListener("click", function (e) {
    if (!e.target.closest || !e.target.closest("#gsc-nav button")) return;
    shut(); q.showbarn = q.herd = ""; qOpen.showbarn = qOpen.herd = false; breed = "";
    if (has("gsc-lf")) { var c = [].filter.call(document.querySelectorAll('[data-lf="form"] button'), function (b) { return b.textContent.trim() === "Cancel"; })[0]; cls("gsc-lf", false); if (c) c.click(); }
    keep = null; origin = null; endRet();
  }, true);

  G.simple({
    groups: {
      showbarn: [["slambs", "Lambs", ["__slambs"]], ["sshows", "Shows", ["calendar", "results"]], ["sreports", "Reports", ["__reports", "weights", "feeds", "exercise", "health", "weekly", "preroster", "roster", "__years"]]],
      herd: [["hewes", "Ewes", ["__ewes", "roster"]], ["hlambs", "Lambs", ["lambroster", "hsales"]], ["hbucks", "Bucks", ["bucks", "refsires"]], ["hrecords", "Records", ["__records", "breeding", "lambing", "results", "hhealth", "soldewes", "notebook", "activity"]]]
    },
    virt: { __slambs: "Lambs", __reports: "Reports", __years: "Past years", __ewes: "Ewes", __records: "Records" },
    start: { showbarn: "__slambs", herd: "__ewes" },
    panels: {
      __slambs: slambs, __ewes: ewes,
      __reports: function () { return tabList("showbarn", "sreports", [["Whole group", ["weights", "feeds", "exercise", "health", "weekly"]], ["Lists", ["preroster", "roster", "__years"]]]); },
      __records: function () { return tabList("herd", "hrecords", [["", ["breeding", "lambing", "results", "hhealth", "soldewes", "notebook", "activity"]]]); },
      __years: function () { var y = N.curYear(); return sec("Past years") + card(years().map(function (v) { return row("year:" + v, v, v === y ? "Open now" : ""); }).join("")); }
    },
    before: before, head: head, drawn: tick, click: click
  });
  tick();
})();

// ---------- feed, exercise and health forms for one lamb: tested code, used as given ----------
window.gscLambForm = function (id, kind) {
  var LOG = { feeds: /^Log Feed Update$/, exercise: /^Set Program$/, health: /^Log Entry$/ }[kind], de = document.documentElement;
  function wait(fn, ms) { return new Promise(function (ok) { var t0 = Date.now(); (function go() { var r = fn(); if (r) return ok(r); if (Date.now() - t0 > (ms || 2500)) return ok(null); setTimeout(go, 40); })(); }); }
  function fkey(el) { for (var k in el) if (k.indexOf("__reactFiber") === 0) { var f = el[k], n = 0; while (f && n < 3) { if (f.key != null) return f.key; f = f.return; n++; } } return null; }
  function btn(test) { return [].filter.call(document.querySelectorAll(".gx-body button"), test)[0] || null; }
  function formEl() { var s = btn(function (b) { return /^Save( Update| Program)?$/.test(b.textContent.trim()); }), e = s; while (e && !(e.querySelector('input[type="date"]'))) { e = e.parentElement; if (e && e.classList.contains("gx-body")) return null; } return e; }
  function unmark() { [].forEach.call(document.querySelectorAll("[data-lf]"), function (x) { x.removeAttribute("data-lf"); }); }
  function mark(f) { if (f.getAttribute("data-lf") === "form") return; unmark(); f.setAttribute("data-lf", "form"); for (var e = f.parentElement; e; e = e.parentElement) { e.setAttribute("data-lf", "path"); if (e.classList.contains("gx-body")) break; } }
  function leave() { unmark(); de.classList.remove("gsc-lf"); }
  de.classList.remove("gsc-today"); de.classList.add("gsc-lf"); // gsc-lf hides .gx-body's other content
  var gaveUp = function (why) { leave(); window.gscOpenLambPage(id); return why; };
  document.querySelector('.gx-body .gx-tabs button[data-tab="' + kind + '"]').click();
  return wait(function () { return window.__gscTab === "sl:" + kind && btn(function (b) { return /\bw-full\b/.test(b.className) && fkey(b) === id; }); })
    .then(function (b) { if (!b) return gaveUp("no lamb button"); window.gscInlineLamb(kind, id, b);
      return wait(function () { return btn(function (x) { return LOG.test(x.textContent.trim()); }); }).then(function (l) { if (!l) return gaveUp("no log button"); l.click();
        return wait(formEl).then(function (f) { if (!f) return gaveUp("no form"); de.classList.remove("gsc-xp"); mark(f); scrollTo(0, 0);
          var iv = setInterval(function () { var g = formEl(); if (!de.classList.contains("gsc-lf") || window.__gscTab !== "sl:" + kind) { clearInterval(iv); leave(); return; } if (g) { mark(g); return; } clearInterval(iv); leave(); window.gscOpenLambPage(id); }, 120);
          return "ok"; }); }); });
};
(function () { var s = document.createElement("style"); s.textContent = 'html.gsc-lf .gx-body [data-lf="path"]>:not([data-lf]),html.gsc-lf .gx-body[data-lf="path"]>:not([data-lf]){display:none!important}'; document.head.appendChild(s); })();
