// expage.js — v129 roster pages: tap an exhibitor (or its View) → exhibitor page; tap a sheep row → lamb page.
// Spec: claude/cards-walkthrough-spec.md. List views stay the same; Edit / PDF / Copy / Delete / full profile use the app's own buttons.
// Showmen (code login) keep today's views. To turn off, remove the <script src="./expage.js"> line.
(function () {
  "use strict";
  if (window.__gscExPage) return; window.__gscExPage = true;
  var INK = "#1B1B1B", GOLD = "#B8963F", GOLD2 = "#E4CC96", GOLDD = "#9A7A2E", CREAM = "#FAF8F3", LINE = "#E4CC96", SOFT = "#6B6457";
  var SHEEP = "M544,20 L538,15 L526,11 L462,9 L456,11 L441,26 L438,26 L416,15 L408,16 L402,19 L401,26 L404,35 L414,45 L420,48 L437,51 L442,56 L443,60 L440,99 L435,131 L430,142 L420,150 L338,162 L157,180 L143,185 L133,199 L112,238 L101,263 L99,276 L100,317 L97,325 L86,338 L51,362 L38,376 L31,403 L18,474 L18,483 L21,489 L42,505 L63,517 L88,517 L103,515 L111,510 L115,492 L122,419 L127,396 L133,384 L184,324 L194,315 L202,316 L241,337 L254,340 L264,340 L269,344 L273,344 L408,300 L417,299 L420,302 L422,309 L422,461 L427,474 L434,480 L441,483 L462,486 L471,493 L482,497 L498,497 L509,494 L511,490 L494,299 L495,276 L499,267 L507,257 L510,235 L510,204 L502,150 L499,85 L503,77 L546,38 L547,26Z";
  var LAMB = '<svg viewBox="-20 -20 616 572" width="24" height="24" fill="currentColor" aria-hidden="true"><path d="' + SHEEP + '"/></svg>';
  function esc(s) { return String(s == null ? "" : s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }
  function num(v) { var n = parseFloat(String(v == null ? "" : v).replace(/[^0-9.\-]/g, "")); return isFinite(n) ? n : null; }
  function dnum(s) {
    if (!s) return null; s = String(s).trim();
    var m = /^(\d{4})-(\d{1,2})-(\d{1,2})/.exec(s); if (m) return new Date(+m[1], +m[2] - 1, +m[3], 12).getTime();
    m = /^(\d{1,2})[\/\-.](\d{1,2})[\/\-.](\d{2,4})/.exec(s); if (m) { var y = +m[3]; if (y < 100) y += 2000; return new Date(y, +m[1] - 1, +m[2], 12).getTime(); }
    var t = Date.parse(s); return isFinite(t) ? t : null;
  }
  var DAY = 864e5;
  function today0() { var d = new Date(); d.setHours(12, 0, 0, 0); return d.getTime(); }
  function iso(t) { var d = new Date(t); return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0"); }
  function fmtD(s) { var t = dnum(s); if (t == null) return s || ""; var d = new Date(t); return (d.getMonth() + 1) + "/" + d.getDate() + "/" + String(d.getFullYear()).slice(2); }
  function norm(s) { return String(s || "").toLowerCase().replace(/\s+/g, " ").trim(); }
  function rid() { return Date.now().toString(36) + Math.random().toString(36).slice(2, 8); }
  function isSM() { return !!window.__gscShowman; }
  function SB() { return window.gscSB || null; }
  function sheepName(s) { return s.name || s.nickname || s.lEar || s.rEar || s.tag || "Lamb"; }
  function tagOf(s) { return s.lEar || s.rEar || s.tag || s.scrapie || ""; }
  function fl(gid) { try { return window.gscFL.shown(gid); } catch (e) { return null; } }
  function fiberKey(el) {
    for (var k in el) if (k.indexOf("__reactFiber") === 0) { var f = el[k], n = 0; while (f && n < 3) { if (f.key != null) return f.key; f = f.return; n++; } }
    return null;
  }

  // ---------- data helpers ----------
  function wts(id) {
    var w = (SB() && SB().i) || {};
    return (w[id] || []).map(function (x) { return { t: dnum(x.date), w: num(x.weight), date: x.date }; })
      .filter(function (x) { return x.t != null && x.w != null; }).sort(function (a, b) { return a.t - b.t; });
  }
  function adg(l) { if (l.length < 2) return null; var a = l[0], b = l[l.length - 1], dd = (b.t - a.t) / DAY; return dd > 0 ? (b.w - a.w) / dd : null; }
  function placeRank(p) {
    p = String(p || "").toLowerCase();
    if (/reserve\s+(grand|supreme)/.test(p)) return 0.2; if (/(grand|supreme)/.test(p)) return 0.1;
    if (/reserve/.test(p)) return 0.4; if (/champion/.test(p)) return 0.3;
    var m = /(\d+)/.exec(p); return m ? +m[1] : 99;
  }
  function results(id) { return ((SB() && SB().h) || []).filter(function (r) { return r && r.sheepId === id; }); }
  function showOf(r) { return ((SB() && SB().u) || []).filter(function (x) { return x.id === r.showId || (r.showName && x.name === r.showName); })[0] || null; }
  function best(ids) {
    var b = null;
    ids.forEach(function (id) { results(id).forEach(function (r) { if (!r.placing && !r.showedAs) return; if (!b || placeRank(r.placing) < placeRank(b.r.placing)) b = { r: r, id: id }; }); });
    return b;
  }
  function lastFeed(ids) {
    var b = null, fd = (SB() && SB().d) || {};
    ids.forEach(function (id) { (fd[id] || []).forEach(function (f) { var t = dnum(f.date); if (t != null && (!b || t > b.t)) b = { t: t, id: id }; }); });
    return b;
  }
  function sheepById(id) { return (((SB() && SB().a) || []).filter(function (s) { return s && s.id === id; })[0]) || null; }
  function exById(id) { return (((SB() && SB().t) || []).filter(function (e) { return e && e.id === id; })[0]) || null; }
  function lambsOf(ex) { return ((SB() && SB().a) || []).filter(function (s) { return s && norm(s.showman) === norm(ex.name); }); }
  function nextShowFor(ids) {
    var t0 = today0();
    return ((SB() && SB().u) || []).filter(function (s) {
      var t = dnum(s.date); if (t == null || t < t0) return false;
      var going = (s.attendees || []).concat(s.sheepIds || []); return ids.some(function (id) { return going.indexOf(id) >= 0; });
    }).sort(function (a, b) { return dnum(a.date) - dnum(b.date); })[0] || null;
  }
  function targetDateOf(s, ex) { return s.targetDate || s.targetShowDate || (ex && ex.targetShowDate) || ""; }
  function save(patch) {
    var b = SB(); if (!b) return;
    var t = patch.t || b.t, i = patch.i || b.i;
    if (patch.t) b.r(t); if (patch.i) b.o(i);
    b.g(t, b.a, i, b.s, b.u, b.d, b.p, b.h);
  }
  function addWeights(list) {
    var b = SB(), ids = []; if (!b || !list.length) return ids;
    var w = Object.assign({}, b.i);
    list.forEach(function (x) { var wid = rid(); ids.push({ id: x.id, wid: wid }); w[x.id] = (w[x.id] || []).concat([{ id: wid, date: x.date, weight: x.weight }]).sort(function (a, c) { return new Date(a.date) - new Date(c.date); }); });
    save({ i: w }); return ids;
  }

  // v170: same check as Weigh Day. Compares with the lamb's weight before this weigh date, and asks at 15 lb or more either way.
  function prevW(id, date) {
    var arr = ((SB() && SB().i) || {})[id] || [], last = function (a) { return a.length ? a[a.length - 1] : null; };
    return last(arr.filter(function (w) { return w.date < date; })) || last(arr.filter(function (w) { return w.date !== date; })) || last(arr);
  }
  function offWeights(list) {
    return list.map(function (x) { var p = prevW(x.id, x.date), o = p ? num(p.weight) : null; return { x: x, p: p, diff: o == null ? 0 : Math.round((x.weight - o) * 10) / 10 }; })
      .filter(function (r) { return Math.abs(r.diff) >= 15; });
  }
  function fmtFull(s) { var t = dnum(s); if (t == null) return s || ""; var d = new Date(t); return (d.getMonth() + 1) + "/" + d.getDate() + "/" + d.getFullYear(); }
  function askWeights(off, yes) {
    var old = document.getElementById("gsc-wchk"); if (old) old.remove();
    var v = document.createElement("div"); v.id = "gsc-wchk";
    v.innerHTML = '<div class="wc-box" role="alertdialog" aria-modal="true" aria-label="Check the weight"><div class="wc-t">' + (off.length === 1 ? "Check this weight" : "Check these weights") + '</div><div class="wc-s">15 lb or more off the last one:</div>' +
      off.map(function (r) { return '<div class="wc-r"><b>' + esc(sheepName(sheepById(r.x.id) || {})) + ": " + r.x.weight + " lb</b><span>Last was " + esc(r.p.weight) + " lb on " + esc(fmtFull(r.p.date)) + " (" + Math.abs(r.diff) + " lb " + (r.diff > 0 ? "more" : "less") + ")</span></div>"; }).join("") +
      '<div class="wc-b"><button type="button" data-wc="fix">Go back and fix</button><button type="button" class="gold" data-wc="yes">Save anyway</button></div></div>';
    v.addEventListener("click", function (e) {
      var b = e.target.closest("[data-wc]"); if (!b) return; v.remove();
      if (b.getAttribute("data-wc") === "yes") return yes();
      var i = [].filter.call(document.querySelectorAll("#gsc-xp input[data-w]"), function (n) { return n.getAttribute("data-w") === off[0].x.id; })[0]; if (i) { i.focus(); try { i.select(); } catch (err) {} }
    });
    try { document.activeElement.blur(); } catch (e) {}
    document.body.appendChild(v); v.querySelector('[data-wc="fix"]').focus();
  }
  function saveWeights(list, date) {
    [].forEach.call(document.querySelectorAll("#gsc-xp input[data-w]"), function (i) { i.value = ""; }); // a second tap can't save it twice
    var ids = addWeights(list);
    setTimeout(function () { render(); msg("Saved " + list.length + (list.length === 1 ? " weight" : " weights") + " for " + fmtD(date)); showUndo(ids); }, 80);
  }
  // Undo takes out only the weights that were just saved, by their own ids; nothing older is touched
  var undoT = null;
  function dropUndo() { clearTimeout(undoT); var o = document.getElementById("gsc-wundo"); if (o) o.remove(); }
  function showUndo(ids) {
    dropUndo(); var n = ids.length, el = document.createElement("div"); el.id = "gsc-wundo"; el.className = "gx-wdbar"; el.setAttribute("role", "status");
    el.innerHTML = "<span>Saved " + n + (n === 1 ? " weight" : " weights") + '</span><button type="button">Undo</button>';
    el.querySelector("button").addEventListener("click", function () {
      dropUndo(); var b = SB(); if (!b) return; var w = Object.assign({}, b.i), hit = 0;
      ids.forEach(function (x) { var a = w[x.id] || [], k = a.filter(function (z) { return z.id !== x.wid; }); if (k.length !== a.length) { hit++; w[x.id] = k; } });
      if (!hit) return;
      save({ i: w });
      setTimeout(function () {
        render();
        msg(hit === 1 ? "Weight taken back out." : hit + " weights taken back out.");
      }, 80);
    });
    document.body.appendChild(el); undoT = setTimeout(dropUndo, 10000);
  }
  document.addEventListener("change", function (e) { if (e.target.closest && e.target.closest(".gx-hdr")) dropUndo(); }, true); // another year: that Undo no longer applies

  // ---------- CSS ----------
  var css = [
    "html.gsc-xp .gx-body{display:none!important}",
    "html:not(.gsc-xp) #gsc-xp{display:none!important}",
    "#gsc-xp{max-width:46rem;margin:0 auto;padding:6px 14px 24px;box-sizing:border-box;color:" + INK + ";font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif;overflow-x:hidden}",
    "#gsc-xp .xp-top{display:flex;align-items:center;gap:10px;margin:4px 0 8px;min-width:0}",
    "#gsc-xp .xp-bk{width:38px;height:38px;flex-shrink:0;border-radius:50%;border:1px solid " + GOLD + ";background:none;color:" + GOLD2 + ";font-size:24px;line-height:1;padding:0 0 3px;cursor:pointer}",
    "#gsc-xp .xp-crumb{color:" + GOLD + ";font-size:12px;letter-spacing:.03em;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}",
    "#gsc-xp .xp-ttl{color:" + CREAM + ";font:700 24px/1.15 Georgia,'Times New Roman',serif;overflow-wrap:anywhere}",
    "#gsc-xp .xp-sub{color:" + GOLD2 + ";font-size:13px;line-height:1.5;margin:0 4px 12px;overflow-wrap:anywhere}",
    "#gsc-xp .xp-tiles{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px;margin-bottom:6px}",
    "#gsc-xp .xp-tile{background:#fff;border:1px solid " + LINE + ";border-radius:16px;padding:11px 12px;min-width:0}",
    "#gsc-xp .xp-k{font-size:10.5px;letter-spacing:.08em;text-transform:uppercase;color:" + GOLDD + ";font-weight:700}",
    "#gsc-xp .xp-v{font-size:22px;font-weight:800;line-height:1.2;margin-top:3px;overflow-wrap:anywhere}",
    "#gsc-xp .xp-s{font-size:12px;color:" + SOFT + ";margin-top:2px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}",
    "#gsc-xp .xp-h{font-size:11px;letter-spacing:.12em;text-transform:uppercase;color:" + GOLD + ";font-weight:700;margin:16px 4px 8px}",
    "#gsc-xp .xp-card{background:#fff;border:1px solid " + LINE + ";border-radius:16px;padding:6px 14px;margin-bottom:6px;min-width:0}",
    "#gsc-xp .xp-goal{display:flex;gap:10px;align-items:center;padding:8px 0;font-size:14.5px;border-top:1px solid #F1EBDD;cursor:pointer}",
    "#gsc-xp .xp-goal:first-child{border-top:0}",
    "#gsc-xp .xp-goal input{width:20px;height:20px;accent-color:" + GOLD + ";flex-shrink:0}",
    "#gsc-xp .xp-goal span{min-width:0;overflow-wrap:anywhere}",
    "#gsc-xp .xp-goal small{color:" + GOLDD + ";font-size:12px}",
    "#gsc-xp .xp-date{display:flex;align-items:center;gap:10px;padding:8px 0;border-bottom:1px solid #F1EBDD}",
    "#gsc-xp .xp-date span{font-size:12.5px;color:" + SOFT + ";font-weight:600}",
    "#gsc-xp input.xp-in{border:1px solid #DDD8CC;border-radius:10px;padding:7px 10px;font-size:16px;background:#fff;color:" + INK + ";box-sizing:border-box;min-width:0}",
    "#gsc-xp .xp-lm{display:flex;align-items:center;gap:10px;padding:10px 0;border-top:1px solid #F1EBDD;min-width:0}",
    "#gsc-xp .xp-lm:first-of-type{border-top:0}",
    "#gsc-xp .xp-ico{width:40px;height:40px;border-radius:12px;background:" + INK + ";color:" + GOLD2 + ";display:flex;align-items:center;justify-content:center;flex-shrink:0}",
    "#gsc-xp .xp-lt{flex:1;min-width:0;cursor:pointer}",
    "#gsc-xp .xp-lt b{display:block;font-size:15.5px}",
    "#gsc-xp .xp-lt small{display:block;color:" + SOFT + ";font-size:12.5px;line-height:1.45;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}",
    "#gsc-xp .xp-lm input.xp-in{width:74px;flex-shrink:0;text-align:center}",
    "#gsc-xp .xp-row{display:flex;justify-content:space-between;gap:12px;padding:9px 0;border-top:1px solid #F1EBDD;font-size:14.5px;min-width:0}",
    "#gsc-xp .xp-row:first-child{border-top:0}",
    "#gsc-xp .xp-res{padding:10px 0;border-top:1px solid #F1EBDD;min-width:0}#gsc-xp .xp-res:first-child{border-top:0}",
    "#gsc-xp .xp-res-top{display:flex;gap:12px;align-items:baseline;min-width:0}",
    "#gsc-xp .xp-res-d{color:" + SOFT + ";font-size:14px;flex-shrink:0;min-width:64px}",
    "#gsc-xp .xp-res-top b{font-weight:700;font-size:15px;min-width:0;overflow-wrap:anywhere}",
    "#gsc-xp .xp-res-r{margin:3px 0 0 76px;font-size:14px;color:" + INK + ";overflow-wrap:anywhere}",
    "#gsc-xp .xp-row span{color:" + SOFT + ";flex-shrink:0}",
    "#gsc-xp .xp-row b{font-weight:600;text-align:right;min-width:0;overflow-wrap:anywhere}",
    "#gsc-xp .xp-kid b{text-align:left;font-weight:700;color:" + INK + "}",
    "#gsc-xp .xp-yr{display:flex;align-items:center;gap:10px;font-size:11px;letter-spacing:.12em;text-transform:uppercase;color:" + GOLD + ";font-weight:700;padding:12px 0 4px}",
    "#gsc-xp .xp-yr:first-child{padding-top:6px}#gsc-xp .xp-yr::after{content:'';flex:1;height:1px;background:" + GOLD + ";opacity:.45}",
    "#gsc-xp .xp-yr + .xp-row{border-top:0}",
    "#gsc-xp .xp-kid span{flex-shrink:1;text-align:right;font-weight:400;color:" + SOFT + ";min-width:0;overflow-wrap:anywhere}",
    "#gsc-xp .xp-note{font-size:14.5px;padding:8px 0;white-space:pre-wrap;overflow-wrap:anywhere}",
    "#gsc-xp .xp-empty{font-size:13px;color:" + SOFT + ";padding:8px 0}",
    "#gsc-xp .xp-gp{background:linear-gradient(180deg,#E4CC96,#B8963F);color:" + INK + ";border:0;border-radius:999px;padding:9px 18px;font-weight:700;font-size:14px;cursor:pointer}",
    "#gsc-xp .xp-op{background:#fff;color:" + GOLDD + ";border:1px solid #D9C089;border-radius:999px;padding:8px 16px;font-weight:700;font-size:14px;cursor:pointer}",
    "#gsc-xp .xp-op.del{color:#8C4A4A;border-color:#E0B9B9}",
    "#gsc-xp .xp-acts{display:flex;gap:8px;flex-wrap:wrap;justify-content:center;margin:12px 0 4px}",
    "#gsc-xp .xp-saverow{display:flex;justify-content:space-between;align-items:center;gap:10px;padding:6px 0 10px}",
    "#gsc-xp .xp-msg{font-size:12.5px;color:#3B6D11;min-width:0}",
    // v170: the 15 lb check and the Undo bar (same as Weigh Day)
    "#gsc-wchk{position:fixed;inset:0;background:rgba(0,0,0,.72);z-index:10050;display:flex;align-items:center;justify-content:center;padding:16px;box-sizing:border-box;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif}",
    "#gsc-wchk .wc-box{background:#1C1A16;color:#FBF5E6;border:1px solid " + GOLD + ";border-radius:16px;padding:18px;width:100%;max-width:420px;max-height:80vh;overflow-y:auto;box-sizing:border-box}",
    "#gsc-wchk .wc-t{font-size:20px;font-weight:700;margin-bottom:6px;color:" + GOLD2 + "}#gsc-wchk .wc-s{font-size:15px;margin-bottom:10px}",
    "#gsc-wchk .wc-r{border-top:1px solid rgba(255,255,255,.18);padding:10px 0;overflow-wrap:anywhere}#gsc-wchk .wc-r b{display:block;font-size:16px}#gsc-wchk .wc-r span{display:block;font-size:14px;margin-top:2px;color:#E9E0CB}",
    "#gsc-wchk .wc-b{display:flex;flex-wrap:wrap;gap:8px;margin-top:12px}",
    "#gsc-wchk button,#gsc-wundo button{min-height:48px;border-radius:999px;padding:8px 18px;font-size:16px;font-weight:700;cursor:pointer;background:none;color:" + GOLD2 + ";border:1px solid " + GOLD + "}",
    "#gsc-wchk .wc-b button{flex:1 1 auto}#gsc-wchk button.gold{background:linear-gradient(180deg,#F0DDAE,#C6A34C);color:#15120B;border-color:transparent}",
    "#gsc-wundo{background:#1C1A16;color:#FBF5E6;border:1px solid " + GOLD + ";border-radius:16px;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif}#gsc-wundo span{flex:1;min-width:0;padding-left:8px;font-size:16px;font-weight:700}"
  ].join("\n");
  // v213: tree, Most recent and Edit on the page (white boxes, black words)
  css += [
    "#gsc-xp .xp-tree{padding:12px}",
    "#gsc-xp .xp-tg{display:grid;grid-template-columns:minmax(0,.85fr) minmax(0,.95fr) minmax(0,2.2fr);grid-template-rows:auto auto;gap:6px;align-items:center}",
    "#gsc-xp .xp-tme{grid-column:1;grid-row:1/span 2}#gsc-xp .xp-ts{grid-column:2;grid-row:1}#gsc-xp .xp-tsg{grid-column:3;grid-row:1}#gsc-xp .xp-td{grid-column:2;grid-row:2}#gsc-xp .xp-tdg{grid-column:3;grid-row:2}",
    "#gsc-xp .xp-tsg,#gsc-xp .xp-tdg{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:4px;align-items:center;min-width:0}#gsc-xp .xp-tgg{display:flex;flex-direction:column;gap:3px;min-width:0}#gsc-xp .xp-tb.sm{padding:4px 6px;font-size:11px;border-radius:8px}",
    "#gsc-xp .xp-tb{border:1px solid #E6DFCF;border-radius:10px;padding:6px 8px;background:#fff;min-width:0;line-height:1.25;font-size:12.5px}",
    "#gsc-xp .xp-tb.big{background:#FBF6E9;font-size:13.5px}",
    "#gsc-xp .xp-tb[data-a]{cursor:pointer}",
    "#gsc-xp .xp-tb i{display:block;font-style:normal;font-size:9.5px;letter-spacing:.08em;text-transform:uppercase;color:#8A6D27;font-weight:700}",
    "#gsc-xp .xp-tb b{display:block;color:#1B1B1B;font-weight:700;overflow-wrap:anywhere}#gsc-xp .xp-tb b.no{color:#B5AFA3;font-weight:500}",
    "#gsc-xp .xp-tb small{display:block;font-size:11px;color:#6B6457;margin-top:2px;overflow-wrap:anywhere}",
    "#gsc-xp .xp-tn{font-size:12px;color:#6B6457;margin-top:8px}",
    "#gsc-xp .xp-fold{border-top:1px solid #F1EBDD}#gsc-xp .xp-fold:first-child{border-top:0}",
    "#gsc-xp .xp-fold summary{display:flex;align-items:center;gap:10px;padding:11px 0;cursor:pointer;list-style:none;font-size:14.5px;color:#1B1B1B}",
    "#gsc-xp .xp-fold summary::-webkit-details-marker{display:none}",
    "#gsc-xp .xp-fold summary::before{content:'\\25B8';color:#8A6D27;font-size:12px;width:10px}#gsc-xp .xp-fold[open] summary::before{content:'\\25BE'}",
    "#gsc-xp .xp-fold summary i{font-style:normal;font-size:11px;letter-spacing:.06em;text-transform:uppercase;color:#8A6D27;font-weight:700;min-width:44px}",
    "#gsc-xp .xp-fold summary b{font-weight:600;min-width:0;overflow-wrap:anywhere}",
    "#gsc-xp .xp-fold .xp-row{padding-left:20px}",
    "#gsc-xp .xp-sibs{padding:6px 12px}",
    "#gsc-xp .xp-sg{padding:6px 0}",
    "#gsc-xp .xp-sg>i{display:block;font-style:normal;font-size:11px;letter-spacing:.06em;text-transform:uppercase;color:#8A6D27;font-weight:700;margin:4px 0 6px}",
    "#gsc-xp .xp-sib{position:relative;display:block;background:#fff;color:#1B1B1B;border:1px solid #E6DFCF;border-radius:12px;padding:9px 30px 9px 12px;margin-bottom:6px}",
    "#gsc-xp .xp-sib[data-a]{cursor:pointer}",
    "#gsc-xp .xp-sib b{display:block;font-weight:700;font-size:14px}",
    "#gsc-xp .xp-sib span{display:block;font-size:12px;color:#6B6457;margin-top:1px}",
    "#gsc-xp .xp-sib em{position:absolute;right:12px;top:50%;transform:translateY(-50%);font-style:normal;color:#8E877A;font-size:20px}",
    "#gsc-xp .xp-ed{padding:6px 14px}",
    "#gsc-xp .xp-er{display:grid;grid-template-columns:minmax(96px,36%) 1fr;align-items:center;gap:10px;padding:8px 0;border-top:1px solid #F1EBDD;margin:0}",
    "#gsc-xp .xp-er:first-child{border-top:0}",
    "#gsc-xp .xp-er span{font-size:14.5px;color:#6B6457}",
    "#gsc-xp .xp-er :is(input:not([type=checkbox]),select,textarea){width:100%;box-sizing:border-box;min-height:44px;border:1px solid #D9D2C2;border-radius:10px;padding:8px 10px;font-size:16px;background:#fff!important;color:#1B1B1B!important;-webkit-text-fill-color:#1B1B1B;font-family:inherit}",
    "#gsc-xp .xp-er input[type=checkbox]{width:24px;height:24px;justify-self:start}",
    "#gsc-xp .xp-ed .xp-msg{font-size:13px;color:#8C4A4A;padding:4px 0 8px}#gsc-xp .xp-ed .xp-msg:empty{display:none}",
    "#gsc-xp .xp-acts .xp-gp{border:0;border-radius:999px;padding:9px 22px;font-weight:800;font-size:15px;color:#15120B;cursor:pointer}"
  ].join("\n");
  var st = document.createElement("style"); st.id = "gsc-xp-css"; st.textContent = css; document.head.appendChild(st);

  // ---------- page shell ----------
  var cur = null; // {kind:'ex'|'lamb', id, from}
  var bypass = false;
  function box() {
    var body = document.querySelector(".gx-body"); if (!body) return null;
    var b = document.getElementById("gsc-xp");
    if (!b) { b = document.createElement("div"); b.id = "gsc-xp"; b.setAttribute("data-gsc-noview", ""); b.addEventListener("click", onClick); b.addEventListener("change", onChange); }
    if (b.parentNode !== body.parentNode || b.nextSibling !== body) body.parentNode.insertBefore(b, body);
    return b;
  }
  function open(kind, id, from) {
    if (isSM()) return false;
    if (kind === "rec") { if (!id || !id.rec) return false; }
    else if (kind === "ex" ? !exById(id) : !sheepById(id)) return false;
    if (window.gscSimple) from = window.gscSimple.opening(kind, id, from, cur);
    cur = { kind: kind, id: id, from: from || null }; lastMsg = "";
    document.documentElement.classList.remove("gsc-today");
    document.documentElement.classList.add("gsc-xp");
    render(); try { window.scrollTo(0, 0); } catch (e) {}
    if (window.gscSimple) window.gscSimple.tick();
    return true;
  }
  function close() {
    if (cur && cur.kind === "rec" && cur.id && cur.id.edit) editCancel(cur.id);
    if (lambEd) lambEditCancel();
    if (cur && cur.from) { var f = cur.from; cur = null; open(f.kind, f.id); return; }
    cur = null; document.documentElement.classList.remove("gsc-xp");
    if (window.gscSimple) window.gscSimple.closed();
  }
  function closeAll() { cur = null; document.documentElement.classList.remove("gsc-xp"); }
  function top(crumb, title, sub) {
    return '<div class="xp-top"><button type="button" class="xp-bk" data-a="back" aria-label="Back">‹</button><div style="min-width:0"><div class="xp-crumb">' + esc(crumb) + '</div><div class="xp-ttl">' + esc(title) + "</div></div></div>" + (sub ? '<div class="xp-sub">' + sub + "</div>" : "");
  }
  function tile(k, v, s) { return '<div class="xp-tile"><div class="xp-k">' + esc(k) + '</div><div class="xp-v">' + esc(v) + '</div><div class="xp-s">' + esc(s || "") + "</div></div>"; }
  function weighBox(lambs, ex) {
    var h = '<div class="xp-card"><div class="xp-date"><span>Weigh date</span><input type="date" class="xp-in" data-f="wdate" value="' + iso(today0()) + '"></div>';
    if (!lambs.length) h += '<div class="xp-empty">No lambs list this exhibitor as Showman yet.</div>';
    lambs.forEach(function (s) { h += lambLine(s, ex, true); });
    if (lambs.length) h += '<div class="xp-saverow"><span class="xp-msg" data-f="msg">' + esc(lastMsg) + '</span><button type="button" class="xp-gp" data-a="saveW">Save weights</button></div>';
    return h + "</div>";
  }
  function lambLine(s, ex, withInput) {
    var lay = fl("sl.roster.exlamb") || [], lines = [], l = wts(s.id), lw = l[l.length - 1], a = adg(l), td = dnum(targetDateOf(s, ex)), t0 = today0();
    var val = {
      breed: s.breed || "", sex: s.sex || "", tag: tagOf(s) ? "Tag " + tagOf(s) : "",
      weight: lw ? lw.w + " lb" : "No weights yet", adg: a != null ? "ADG " + a.toFixed(2) : "",
      days: td != null && td >= t0 ? Math.round((td - t0) / DAY) + " days to show" : "",
      pace: "", best: ""
    };
    var tw = num(s.targetWeight);
    if (lw && a != null && td != null && td >= t0) val.pace = "on pace " + Math.round(lw.w + a * (td - lw.t) / DAY) + (tw != null ? " / " + tw : "");
    var b = best([s.id]); val.best = b ? b.r.placing || b.r.showedAs || "" : "none yet";
    var PAIR = { breed: "sex", weight: "adg" };
    var labelled = { tag: 1, best: 1 };
    for (var i = 0; i < lay.length; i++) {
      var f = lay[i], v = val[f.id]; if (v === undefined) continue;
      if (f.id === "tag" && v && f.label !== "Tag") v = f.label + " " + tagOf(s);
      if (f.id === "best") v = f.label.replace(/ placing$/i, "") + ": " + v;
      var nx = lay[i + 1], line = v;
      if (PAIR[f.id] && nx && nx.id === PAIR[f.id]) { var v2 = val[nx.id]; line = [v, v2].filter(Boolean).join(" · "); i++; }
      if (line) lines.push(line);
    }
    return '<div class="xp-lm"><div class="xp-ico">' + LAMB + '</div><div class="xp-lt" data-a="lamb" data-id="' + esc(s.id) + '"><b>' + esc(sheepName(s)) + "</b>" + lines.map(function (x) { return "<small>" + esc(x) + "</small>"; }).join("") + "</div>" +
      (withInput ? '<input type="number" inputmode="decimal" step="0.1" class="xp-in" data-w="' + esc(s.id) + '" placeholder="lb" aria-label="Weight for ' + esc(sheepName(s)) + '">' : "") + "</div>";
  }

  // ---------- exhibitor page ----------
  function renderEx(b, ex) {
    var lambs = lambsOf(ex), ids = lambs.map(function (s) { return s.id; }), t0 = today0();
    var sub1 = [ex.age ? "Age " + ex.age : "", ex.county ? ex.county + " County" : "", ex.numSheep ? ex.numSheep + " sheep" : "", ex.osf ? "OSF ✓" : ""].filter(Boolean).join(" · ");
    var sub2 = [ex.targetShow ? "Target: " + ex.targetShow : "", ex.targetShowDate ? fmtD(ex.targetShowDate) : "", ex.code ? "Code " + ex.code : ""].filter(Boolean).join(" · ");
    var h = top("Show Lambs › Roster › Exhibitors", ex.name || "Exhibitor", [esc(sub1), esc(sub2)].filter(Boolean).join("<br>"));
    // tiles
    var ns, nsSub, td = dnum(ex.targetShowDate);
    if (td != null && td >= t0) { var dd = Math.round((td - t0) / DAY); ns = dd === 0 ? "Today" : dd + (dd === 1 ? " day" : " days"); nsSub = (ex.targetShow || "Target show") + " · target"; }
    else { var nx = nextShowFor(ids); if (nx) { var d2 = Math.round((dnum(nx.date) - t0) / DAY); ns = d2 === 0 ? "Today" : d2 + (d2 === 1 ? " day" : " days"); nsSub = nx.name || "Show"; } else { ns = "—"; nsSub = "No show set"; } }
    var g = []; ids.forEach(function (id) { var a = adg(wts(id)); if (a != null) g.push(a); });
    var ga = g.length ? (g.reduce(function (x, y) { return x + y; }, 0) / g.length).toFixed(2) : "—";
    var bp = best(ids), lf = lastFeed(ids);
    h += '<div class="xp-tiles">' + tile("Next show", ns, nsSub) + tile("Avg ADG", ga, g.length ? lambs.length + (lambs.length === 1 ? " lamb" : " lambs") + " · lb/day" : "Needs 2 weigh-ins") +
      tile("Best placing", bp ? (bp.r.placing || bp.r.showedAs) : "—", bp ? sheepName(sheepById(bp.id) || {}) + " · " + (bp.r.showName || (showOf(bp.r) || {}).name || "") : "No results this year") +
      tile("Last feed change", lf ? Math.round((t0 - lf.t) / DAY) + " days" : "—", lf ? sheepName(sheepById(lf.id) || {}) + " · " + fmtD(iso(lf.t)) : "No feed logged") + "</div>";
    var goals = (ex.goals || []).filter(function (x) { return x && String(x.text || "").trim(); });
    if (goals.length) {
      h += '<div class="xp-h">Goals</div><div class="xp-card">';
      goals.forEach(function (x) { h += '<label class="xp-goal"><input type="checkbox" data-goal="' + esc(x.id) + '"' + (x.done ? " checked" : "") + '><span style="' + (x.done ? "text-decoration:line-through;color:" + SOFT : "") + '">' + esc(x.text) + (x.show ? ' <small>· ' + esc(x.show) + "</small>" : "") + "</span></label>"; });
      h += "</div>";
    }
    h += '<div class="xp-h">Lambs · tap to open · log a weight</div>' + weighBox(lambs, ex);
    if (String(ex.notes || "").trim()) h += '<div class="xp-h">Notes · private</div><div class="xp-card"><div class="xp-note">' + esc(ex.notes) + "</div></div>";
    h += '<div class="xp-acts"><button type="button" class="xp-op" data-a="more" data-m="Edit">Edit</button><button type="button" class="xp-op" data-a="more" data-m="PDF">PDF</button><button type="button" class="xp-op" data-a="more" data-m="Copy to another year">Copy to year</button><button type="button" class="xp-op del" data-a="more" data-m="Delete">Delete</button></div>';
    b.innerHTML = h;
  }

  // ---------- lamb page (Sheep Roster) ----------
  function renderLamb(b, s) {
    if (window.gscSimple) return window.gscSimple.lamb(b, s, cur, lastMsg); // v177: the lamb page with small tabs lives in simple.js
    var ex = ((SB() && SB().t) || []).filter(function (e) { return norm(e.name) === norm(s.showman); })[0] || null;
    var l = wts(s.id), lw = l[l.length - 1], a = adg(l), t0 = today0(), td = dnum(targetDateOf(s, ex)), tw = num(s.targetWeight);
    var sub1 = [s.breed, s.sex, tagOf(s) ? "Tag " + tagOf(s) : ""].filter(Boolean).join(" · ");
    var sub2 = [s.showman ? "Showman: " + s.showman : "", td != null ? "Target " + fmtD(iso(td)) + (tw != null ? " · " + tw + " lb" : "") : ""].filter(Boolean).join(" · ");
    var h = top(cur.from ? "Show Lambs › Roster › " + ((exById(cur.from.id) || {}).name || "Exhibitor") : "Show Lambs › Roster › Sheep Roster", sheepName(s), [esc(sub1), esc(sub2)].filter(Boolean).join("<br>"));
    var dts = td != null && td >= t0 ? Math.round((td - t0) / DAY) : null;
    var pace = lw && a != null && td != null && td >= t0 ? Math.round(lw.w + a * (td - lw.t) / DAY) : null;
    var bp = best([s.id]);
    h += '<div class="xp-tiles">' + tile("Latest weight", lw ? lw.w + " lb" : "—", lw ? fmtD(lw.date) : "No weights yet") + tile("ADG", a != null ? a.toFixed(2) : "—", a != null ? "lb/day · " + l.length + " weigh-ins" : "Needs 2 weigh-ins") +
      tile("Days to show", dts != null ? dts + (dts === 1 ? " day" : " days") : "—", pace != null ? "On pace " + pace + (tw != null ? " / " + tw + " lb" : " lb") : "No target date") +
      tile("Best placing", bp ? (bp.r.placing || bp.r.showedAs) : "—", bp ? (bp.r.showName || (showOf(bp.r) || {}).name || "") : "No results yet") + "</div>";
    h += '<div class="xp-h">Log a weight</div><div class="xp-card"><div class="xp-date"><span>Weigh date</span><input type="date" class="xp-in" data-f="wdate" value="' + iso(today0()) + '"></div>' +
      '<div class="xp-lm"><div class="xp-ico">' + LAMB + '</div><div class="xp-lt"><b>' + esc(sheepName(s)) + "</b><small>" + (lw ? "Last " + lw.w + " lb · " + fmtD(lw.date) : "No weights yet") + '</small></div><input type="number" inputmode="decimal" step="0.1" class="xp-in" data-w="' + esc(s.id) + '" placeholder="lb" aria-label="Weight"></div>' +
      '<div class="xp-saverow"><span class="xp-msg" data-f="msg">' + esc(lastMsg) + '</span><button type="button" class="xp-gp" data-a="saveW">Save weight</button></div></div>';
    var rows = [["Sire", s.sire], ["Dam", s.dam], ["Breeder", s.breeder], ["Birthdate", s.birthdate ? fmtD(s.birthdate) : ""], ["L Ear", s.lEar], ["R Ear", s.rEar], ["County", s.county], ["Price", s.price ? "$" + String(s.price).replace(/^\$/, "") : ""]].filter(function (r) { return r[1]; });
    if (rows.length) { h += '<div class="xp-h">Details</div><div class="xp-card">'; rows.forEach(function (r) { h += '<div class="xp-row"><span>' + esc(r[0]) + "</span><b>" + esc(r[1]) + "</b></div>"; }); h += "</div>"; }
    var rs = results(s.id);
    h += '<div class="xp-h">Show results</div><div class="xp-card">';
    if (!rs.length) h += '<div class="xp-empty">No results yet this year.</div>';
    // v159: date on the left, then the show; the result runs on the line below
    rs.forEach(function (r) { var sh = showOf(r); h += '<div class="xp-res"><div class="xp-res-top"><span class="xp-res-d">' + (sh && sh.date ? fmtD(sh.date) : "—") + '</span><b>' + esc(r.showName || (sh && sh.name) || "Show") + '</b></div><div class="xp-res-r">' + esc([r.placing, r.showedAs].filter(Boolean).join(" · ") || "—") + "</div></div>"; });
    h += "</div>";
    h += sameOnLamb(s);
    if (String(s.notes || "").trim()) h += '<div class="xp-h">Notes</div><div class="xp-card"><div class="xp-note">' + esc(s.notes) + "</div></div>";
    h += '<div class="xp-acts"><button type="button" class="xp-op" data-a="full">Full profile</button><button type="button" class="xp-op" data-a="sedit">Edit</button></div>';
    b.innerHTML = h;
  }
  // v170: a redraw (sync, Undo, a goal check) keeps any weight you typed but have not saved yet, and its date
  function render() {
    if (!cur) return;
    var b = box(); if (!b) return;
    var who = cur.kind + ":" + (cur.kind === "rec" ? "" : cur.id), typed = {}, any = false, d = b.querySelector('[data-f="wdate"]'), dv = d && d.value;
    if (b.__who === who) [].forEach.call(b.querySelectorAll("input[data-w]"), function (i) { if (i.value) { typed[i.getAttribute("data-w")] = i.value; any = true; } });
    b.__who = who; draw(b);
    if (!any) return;
    [].forEach.call(b.querySelectorAll("input[data-w]"), function (i) { var v = typed[i.getAttribute("data-w")]; if (v) i.value = v; });
    d = b.querySelector('[data-f="wdate"]'); if (d && dv) d.value = dv;
  }
  function draw(b) {
    if (cur.kind === "rec") { renderRec(b, cur.id); return; }
    if (cur.kind === "ex") { var ex = exById(cur.id); if (!ex) return closeAll(); renderEx(b, ex); }
    else { var s = sheepById(cur.id); if (!s) return closeAll(); renderLamb(b, s); }
  }

  // ---------- page actions ----------
  var lastMsg = "";
  function msg(t) { lastMsg = t; var m = document.querySelector('#gsc-xp [data-f="msg"]'); if (m) m.textContent = t; }
  function onChange(e) {
    var t = e.target, gid = t.getAttribute && t.getAttribute("data-goal");
    if (gid && cur && cur.kind === "ex") {
      var b = SB(); if (!b) return;
      var all = b.t.map(function (x) { return x.id !== cur.id ? x : Object.assign({}, x, { goals: (x.goals || []).map(function (g) { return g.id === gid ? Object.assign({}, g, { done: t.checked }) : g; }) }); });
      save({ t: all }); setTimeout(render, 60);
    }
  }
  function onClick(e) {
    if (window.gscSimple && window.gscSimple.xpClick(e, cur)) return;
    var a = e.target.closest("[data-a]"); if (!a) return;
    var k = a.getAttribute("data-a");
    if (k === "back") return close();
    if (k === "lamb") { open("lamb", a.getAttribute("data-id"), { kind: "ex", id: cur.id }); return; }
    if (k === "saveW") {
      var bx = document.getElementById("gsc-xp"), date = (bx.querySelector('[data-f="wdate"]') || {}).value || iso(today0()), list = [];
      [].forEach.call(bx.querySelectorAll("input[data-w]"), function (i) { var v = parseFloat(i.value); if (isFinite(v) && v > 0) list.push({ id: i.getAttribute("data-w"), date: date, weight: v }); });
      if (!list.length) { msg("Type a weight first."); return; }
      var off = offWeights(list), go = function () { saveWeights(list, date); }; if (off.length) askWeights(off, go); else go();
      return;
    }
    if (k === "more") return runMore(cur.id, a.getAttribute("data-m"));
    if (k === "rfull") return recAction(cur.id, null);
    if (k === "ledit") return lambEditStart(cur.id);
    if (k === "lsave") return lambEditSave();
    if (k === "lcancel") return lambEditCancel();
    if (k === "redit") return editStart(cur.id);
    if (k === "rsave") return editSave(cur.id);
    if (k === "rcancel") return editCancel(cur.id);
    if (k === "sib") { var sc = cur && cur.id, sr = sc && sc.sibMap && sc.sibMap[a.getAttribute("data-u")]; if (sr) open("rec", { rec: sr, k: "lamb", where: sc.where, farm: sc.farm, tab: sc.tab, hasEdit: sc.hasEdit }, { kind: "rec", id: sc }); return; }
    if (k === "kid") { var kc = cur && cur.id, km = kc && kc.kidMap && kc.kidMap[a.getAttribute("data-u")]; if (km) open("rec", { rec: km.rec, k: "lamb", where: km.inRoster ? "Herd › Lamb Roster" : "Herd › Lambing", farm: kc.farm, tab: kc.farm ? "of:roster" : "hd:lambroster", hasEdit: km.inRoster && !kc.farm }, { kind: "rec", id: kc }); return; }
    if (k === "same" || k === "samepick" || k === "sameun") {
      var rc = cur && cur.id; if (!rc || !rc.rec) return;
      var yy = a.getAttribute("data-y"), ss = a.getAttribute("data-s");
      if (k === "samepick") { var sel = document.querySelector('#gsc-xp [data-f="samepick"]'), v = sel && sel.value; if (!v) return; yy = v.split("|")[0]; ss = v.split("|")[1]; }
      if (k === "sameun" && !confirm("Unlink these? Both records stay as they are.")) return;
      var nr = saveSame(rc.rec.id, function (L) { L = L.filter(function (l) { return !(l.y === yy && l.sid === ss); }); if (k !== "sameun") L.push({ y: yy, sid: ss }); return L; });
      if (nr) rc.rec = Object.assign({}, rc.rec, { sameAs: nr.sameAs });
      render(); return;
    }
    if (k === "sameopen") { var so = a.getAttribute("data-s"); if (so) open("lamb", so, cur); return; }
    if (k === "sameherd") { var hr = herdRec(a.getAttribute("data-h")); if (hr) open("rec", { rec: hr, k: recKind({ kind: "auto" }, hr), where: "Herd › Roster", tab: "hd:roster", hasEdit: false }, cur); return; }
    if (k === "tree") { var tn = a.getAttribute("data-n"); if (tn && window.gscOpenTree) window.gscOpenTree(tn); return; }
    if (k === "full") return sheepAction(cur.id, null);
    if (k === "sedit") return sheepAction(cur.id, "Edit");
  }
  // run an item from the exhibitor's own More ▾ menu (same as tapping it on the list)
  function runMore(exId, label) {
    closeAll();
    onTab("showbarn", "roster", { kind: "ex", id: exId }, function () {
      var row = exRows().filter(function (r) { return r.id === exId; })[0]; if (!row) return;
      var more = [].filter.call(row.el.querySelectorAll("button"), function (b) { return /^more/i.test(b.textContent.trim()); })[0];
      if (!more) return; more.click();
      setTimeout(function () {
        var it = [].filter.call(document.querySelectorAll("button,[role=menuitem]"), function (b) { return b.textContent.trim() === label && b.offsetParent !== null; })[0];
        if (it) it.click();
        try { row.el.scrollIntoView({ block: "center" }); } catch (err) {}
        if (window.gscSimple) window.gscSimple.ran("ex", exId, label);
      }, 80);
    });
  }
  // the app's own tab has to be up before its buttons can be pressed (simple.js keeps its lists in front of it)
  function onTab(root, tab, back, fn) { if (window.gscSimple) window.gscSimple.onTab(root, tab, back, fn); else setTimeout(fn, 60); }
  // full profile = the app's own row tap; Edit = the row's own Edit button
  function sheepAction(id, btnLabel) {
    var s = sheepById(id); closeAll();
    onTab("showbarn", "roster", { kind: "lamb", id: id }, function () {
      var row = sheepRows().filter(function (r) { return r.id === id; })[0];
      if (!row) { if (window.gscOpenLambPage) window.gscOpenLambPage(id); return; } // v199: never leave a black screen
      bypass = true;
      try {
        if (btnLabel) { var bt = [].filter.call(row.el.querySelectorAll("button"), function (b) { return b.textContent.trim() === btnLabel || btnLabel === "Copy" && /^Copy/.test(b.title) || btnLabel === "Delete" && !!b.querySelector("svg[class*=trash]"); })[0]; if (bt) bt.click(); setTimeout(function () { try { row.el.scrollIntoView({ block: "center" }); } catch (e) {} }, 120); }
        else { var cell = [].filter.call(row.el.querySelectorAll("td"), function (td) { return norm(td.textContent) === norm(sheepName(s)); })[0] || row.el; cell.click(); }
      } finally { bypass = false; }
      if (window.gscSimple) window.gscSimple.ran("lamb", id, btnLabel);
    });
  }


  // ================= Herd + Other Farms roster pages (v130) =================
  function lsGet(k) { try { var v = localStorage.getItem("gsc:" + k); return v == null ? null : JSON.parse(v); } catch (e) { return null; } }
  function lsSet(k, v) { var s2 = JSON.stringify(v); try { if (window.storage && window.storage.set) window.storage.set(k, s2); else localStorage.setItem("gsc:" + k, s2); } catch (e) { try { localStorage.setItem("gsc:" + k, s2); } catch (e2) {} } }
  function herd() { return lsGet("sheepwrld:herd") || {}; }
  function farmData(id) { return lsGet("sheepwrld:of:" + id) || {}; }
  function farmName(id) { var l = lsGet("sheepwrld:otherfarms") || []; var f = l.filter(function (x) { return x && x.id === id; })[0]; return (f && f.name) || "Farm"; }
  // tab → where its records live and what kind they are
  function collFor(tab) {
    var H = herd(), of = window.__gscOfId;
    switch (tab) {
      case "hd:roster": return { list: H.herdSheep || [], kind: "auto", where: "Herd › Roster" };
      case "hd:soldewes": return { list: H.soldEwes || [], kind: "auto", where: "Herd › Sold / Removed" };
      case "hd:bucks": return { list: lsGet("sheepwrld:bucks") || H.bucks || [], kind: "buck", where: "Herd › Bucks" };
      case "hd:lambroster": return { list: (lsGet("sheepwrld:of:gehret") || {}).roster || [], kind: "lamb", where: "Herd › Lamb Roster" };
      case "of:roster": return of ? { list: farmData(of).roster || [], kind: "lamb", where: farmName(of) + " › Roster", farm: of } : null;
      case "of:ewes": return of ? { list: farmData(of).ewes || [], kind: "ewe", where: farmName(of) + " › Ewes", farm: of } : null;
      case "of:bucks": return of ? { list: farmData(of).bucks || [], kind: "buck", where: farmName(of) + " › Bucks", farm: of } : null;
    }
    return null;
  }
  function recName(r) { return r.name || r.nickname || r.farmTag || r.tag || r.scrapieTag || r.rEar || r.lEar || "Record"; }
  function recKind(c, r) { if (c.kind !== "auto") return c.kind; return /ram|buck|wether|male/i.test(r.sex || "") && !/female/i.test(r.sex || "") ? "buck" : "ewe"; }
  function ageOf(dob) { var t = dnum(dob); if (t == null) return null; var m = Math.floor((today0() - t) / (DAY * 30.44)); return m < 24 ? m + " mo" : Math.floor(m / 12) + " yr"; }
  function same(a, b) { return a && b && norm(a) === norm(b); }
  function ids(r) { return [r.name, r.nickname, r.tag, r.farmTag, r.scrapieTag, r.rEar, r.lEar].filter(Boolean); }
  function matches(val, r) { return ids(r).some(function (x) { return same(x, val); }); }
  function offspring(r, farm) {
    var out = [];
    var add = function (l, src) { (l || []).forEach(function (x) { if (x.damId ? x.damId === r.id : (matches(x.dam, r) || matches(x.damTag, r))) out.push({ x: x, src: src }); else if (matches(x.sire, r)) out.push({ x: x, src: src }); }); };
    if (farm) add(farmData(farm).roster, "Roster"); else { add(herd().lambing, "Lambing"); add((lsGet("sheepwrld:of:gehret") || {}).roster, "Lamb Roster"); }
    var seen = {}; return out.filter(function (o) { var k = norm(o.x.farmTag || o.x.tag || o.x.scrapieTag || o.x.nickname || o.x.name) || o.x.id; if (seen[k]) return false; seen[k] = 1; return true; });
  }
  function bredRecs(r) { return (herd().breeding || []).filter(function (b) { return (b.eweId ? b.eweId === r.id : (matches(b.ewe, r) || matches(b.eweTag, r))) || matches(b.buck, r); }); }
  var SKIP = /^(id|sameAs|eweId|damId|herdEweId|rosterId|lsync|fromLambing|fromLot|year|photo|photos|logo|color|ts|order|_.*|history|weights|feeds|results|children|lambs|kids|images?)$/i;
  function pretty(k) { return ({ lEar: "L Ear", rEar: "R Ear", dob: "DOB", farmTag: "Farm Tag", scrapieTag: "Scrapie", soldTo: "Sold To", myNotes: "My Notes", ownedWith: "Owned With", damTag: "Dam Tag" })[k] || k.replace(/([A-Z])/g, " $1").replace(/^./, function (c) { return c.toUpperCase(); }); }
  // ---------- v229: Same animal: a Herd Roster animal linked to her Show Lambs record(s) ----------
  function showYears() { return (lsGet("sheepwrld:years") || []).filter(function (y) { return y && y !== "All Time"; }).sort().reverse(); }
  function yrData(y) { return lsGet("sheepwrld:showbarn:" + y) || {}; }
  function herdRec(id) { var H = herd(); return (H.herdSheep || []).concat(H.soldEwes || []).filter(function (x) { return x && x.id === id; })[0] || null; }
  function showKeys(s) { return [s.name, s.tag, s.scrapieTag, s.nickname].map(norm).filter(Boolean); }
  function sameLinks(r) { return Array.isArray(r.sameAs) ? r.sameAs : []; }
  function saveSame(id, fn) {
    var H = herd(), hit = null;
    ["herdSheep", "soldEwes"].forEach(function (k) { (H[k] || []).forEach(function (x) { if (x && x.id === id) hit = x; }); });
    if (!hit) return null;
    hit.sameAs = fn(sameLinks(hit).slice());
    lsSet("sheepwrld:herd", H); try { window.dispatchEvent(new Event("gsc-reload-herd")); } catch (e) {}
    return hit;
  }
  function sameCard(r, c) {
    if (c.farm || !herdRec(r.id)) return "";
    var L = sameLinks(r), h = '<div class="xp-h">Show Lambs record</div><div class="xp-card">', curY = String(window.__gscYear || "");
    if (L.length) {
      L.forEach(function (l) {
        var d = yrData(l.y), s = (d.sheep || []).filter(function (x) { return x.id === l.sid; })[0];
        if (!s) { h += '<div class="xp-row"><span>Show Lambs ' + esc(l.y) + '</span><b>No longer there</b></div>'; return; }
        var ws = ((d.weights || {})[s.id] || []).slice().sort(function (a, b) { return String(b.date).localeCompare(String(a.date)); }), rs = (d.showResults || []).filter(function (x) { return x.sheepId === s.id; });
        h += '<div class="xp-row xp-kid"><b>Same animal: ' + esc(s.name || s.tag || "Lamb") + " · Show Lambs " + esc(l.y) + "</b><span>" + esc([s.tag, ws[0] ? ws[0].weight + " lb on " + fmtD(ws[0].date) : "", rs.length ? rs.length + " show result" + (rs.length === 1 ? "" : "s") : ""].filter(Boolean).join(" · ") || "—") + "</span></div>";
        h += '<div class="xp-acts" style="justify-content:flex-start;gap:8px;margin:6px 0 4px">' + (l.y === curY ? '<button type="button" class="xp-op" data-a="sameopen" data-s="' + esc(s.id) + '">Open her Show Lambs page</button>' : '<span style="font-size:13px;color:#6B6457">Switch Show Lambs to ' + esc(l.y) + " to open her page.</span>") + '<button type="button" class="xp-op" data-a="sameun" data-y="' + esc(l.y) + '" data-s="' + esc(s.id) + '">Not the same</button></div>';
      });
      return h + "</div>";
    }
    var mine = ids(r).map(norm), cands = [], all = [];
    showYears().forEach(function (y) { (yrData(y).sheep || []).forEach(function (s) { if (!s || !s.id) return; all.push({ y: y, s: s }); if (showKeys(s).some(function (k) { return mine.indexOf(k) >= 0; })) cands.push({ y: y, s: s }); }); });
    cands.slice(0, 4).forEach(function (o) {
      h += '<div class="xp-row xp-kid"><b>Same animal? ' + esc(o.s.name || o.s.tag) + " · Show Lambs " + esc(o.y) + "</b><span>" + esc([o.s.tag, o.s.showman ? "shown by " + o.s.showman : ""].filter(Boolean).join(" · ") || "—") + "</span></div>";
      h += '<div class="xp-acts" style="justify-content:flex-start;margin:6px 0 4px"><button type="button" class="xp-op" data-a="same" data-y="' + esc(o.y) + '" data-s="' + esc(o.s.id) + '">Yes, same animal</button></div>';
    });
    if (!all.length) return cands.length ? h + "</div>" : "";
    h += '<div style="font-size:13px;color:#6B6457;margin:' + (cands.length ? "10px" : "2px") + ' 0 6px">' + (cands.length ? "Or pick her from Show Lambs:" : "Was she shown? Pick her Show Lambs record to link them as the same animal.") + "</div>";
    h += '<select data-f="samepick" style="width:100%;padding:10px;border:1px solid #CFC5AE;border-radius:12px;background:#FFF;font:15px Inter,system-ui;color:#1B1B1B"><option value="">Pick a Show Lambs lamb…</option>' + all.map(function (o) { return '<option value="' + esc(o.y + "|" + o.s.id) + '">' + esc([o.s.name || "", o.s.tag || "", o.y].filter(Boolean).join(" · ")) + "</option>"; }).join("") + "</select>";
    h += '<div class="xp-acts" style="justify-content:flex-start;margin-top:8px"><button type="button" class="xp-op" data-a="samepick">Link as same animal</button></div>';
    return h + "</div>";
  }
  window.gscSameHerdFor = function (s) { try { var y = String(window.__gscYear || ""), H = herd(), m = (H.herdSheep || []).concat(H.soldEwes || []).filter(function (x) { return x && sameLinks(x).some(function (l) { return l.y === y && l.sid === s.id; }); })[0]; return m ? { id: m.id, name: recName(m) } : null; } catch (e) { return null; } };
  document.addEventListener("click", function (e) { var t = e.target && e.target.closest && e.target.closest("[data-gsc-sameherd]"); if (!t) return; e.preventDefault(); e.stopPropagation(); var hr = herdRec(t.getAttribute("data-gsc-sameherd")); if (hr) open("rec", { rec: hr, k: recKind({ kind: "auto" }, hr), where: "Herd › Roster", tab: "hd:roster", hasEdit: false }); }, true);
  function sameOnLamb(s) {
    var y = String(window.__gscYear || ""), H = herd(), m = (H.herdSheep || []).concat(H.soldEwes || []).filter(function (x) { return x && sameLinks(x).some(function (l) { return l.y === y && l.sid === s.id; }); })[0];
    if (!m) return "";
    return '<div class="xp-h">Herd Roster</div><div class="xp-card"><div class="xp-row xp-kid" data-a="sameherd" data-h="' + esc(m.id) + '" style="cursor:pointer"><b>Same animal: ' + esc(recName(m)) + "</b><span>Open her Herd Roster page ›</span></div></div>";
  }
  function renderRec(b, c) {
    var r = c.rec, k = c.k, t0 = today0(), h = "", sub1 = [r.breed, r.sex].filter(Boolean).join(" · "), tg = [r.farmTag || r.tag, r.scrapieTag ? "Scrapie " + r.scrapieTag : "", r.rEar ? "R " + r.rEar : "", r.lEar ? "L " + r.lEar : ""].filter(Boolean).join(" · ");
    h += top(c.where, recName(r), [esc(sub1), esc(tg)].filter(Boolean).join("<br>"));
    var dob = r.dob || r.birthdate, kids = offspring(r, c.farm), tiles = [];
    if (k === "lamb") {
      tiles.push(["Age", ageOf(dob) || "—", dob ? "Born " + fmtD(dob) : "No DOB"]);
      tiles.push(["Sire", r.sire || "—", ""]); tiles.push(["Dam", r.dam || r.damTag || "—", ""]);
      tiles.push(r.soldTo || r.price ? ["Sold", r.price ? (String(r.price).charAt(0) === "$" ? r.price : "$" + r.price) : "Yes", r.soldTo || ""] : ["Winnings", r.winnings ? "Yes" : "—", r.winnings || "None recorded"]);
    } else {
      var br = bredRecs(r).sort(function (a2, b2) { return (dnum(b2.breedingDate) || 0) - (dnum(a2.breedingDate) || 0); });
      var lastKid = kids.slice().sort(function (a2, b2) { return (dnum(b2.x.dob) || 0) - (dnum(a2.x.dob) || 0); })[0];
      tiles.push(["Age", ageOf(dob) || "—", dob ? "Born " + fmtD(dob) : "No DOB"]);
      tiles.push([k === "buck" ? "Lambs sired" : "Lambs", String(kids.length), kids.length ? "on record" : "None yet"]);
      tiles.push([k === "buck" ? "Ewes bred" : "Last bred", k === "buck" ? String(br.length) : (br[0] ? fmtD(br[0].breedingDate) : "—"), k === "buck" ? "breeding records" : (br[0] && br[0].buck ? "to " + br[0].buck : "No record")]);
      tiles.push(["Last lamb", lastKid ? fmtD(lastKid.x.dob) || "—" : "—", lastKid ? recName(lastKid.x) : "None yet"]);
    }
    h += '<div class="xp-tiles">' + tiles.map(function (x) { return tile(x[0], x[1], x[2]); }).join("") + "</div>";
    if (k !== "lamb" && kids.length) {
      h += '<div class="xp-h">Lambs</div><div class="xp-card">';
      var lastYr = null, kidN = 0; c.kidMap = {}; // a thin labeled line between birth years
      kids.slice().sort(function (a2, b2) { var k = function (o) { return o.x.dob ? String(o.x.dob) : (window.gxBornYear && window.gxBornYear(o.x) ? window.gxBornYear(o.x) + "-00" : ""); }; return k(b2).localeCompare(k(a2)); }).slice(0, 30).forEach(function (o) {
        var yt = dnum(o.x.dob), yr = yt == null ? (window.gxBornYear ? window.gxBornYear(o.x) : "") : String(new Date(yt).getFullYear());
        if (yr !== lastYr) { h += '<div class="xp-yr">' + (yr ? "Born " + yr : "No birth date") + "</div>"; lastYr = yr; }
        var x = o.x, sireOnly = String(x.sire || "").replace(/\s*\(.*\)\s*$/, "").trim();
        var rost = (lsGet("sheepwrld:of:gehret") || {}).roster || [], kr = c.farm ? x : (o.src === "Lamb Roster" ? x : rost.filter(function (z) { return z && z.fromLambing === x.id; })[0] || x), ku = "k" + (kidN++);
        c.kidMap = c.kidMap || {}; c.kidMap[ku] = { rec: kr, inRoster: kr !== x || o.src !== "Lambing" };
        h += '<div class="xp-row xp-kid" data-a="kid" data-u="' + ku + '" style="cursor:pointer"><b>' + esc(recName(x)) + (x.sex ? " · " + esc(x.sex) : "") + "</b><span>" + esc([x.dob ? fmtD(x.dob) : "", k === "buck" ? (x.dam ? "out of " + x.dam : "") : (sireOnly ? "by " + sireOnly : ""), (kr.price || x.price || kr.soldTo || x.soldTo) ? "Sold" + ((kr.price || x.price) ? " " + (String(kr.price || x.price).charAt(0) === "$" ? "" : "$") + (kr.price || x.price) : "") + ((kr.soldTo || x.soldTo) ? " to " + (kr.soldTo || x.soldTo) : "") : ""].filter(Boolean).join(" · ") || "—") + "</span></div>";
      });
      h += "</div>";
    }
    if (k === "ewe" && !c.farm) {
      // v224: Grand Babies: lambs out of her daughters that stayed in the herd
      var Hh = herd(), Lr = Hh.lambing || [], ros = (lsGet("sheepwrld:of:gehret") || {}).roster || [];
      var daughters = (Hh.herdSheep || []).concat(Hh.soldEwes || []).filter(function (e) {
        if (!e || e.id === r.id) return false;
        var src = e.fromLambId && Lr.filter(function (l) { return l.id === e.fromLambId; })[0];
        return src ? (src.damId ? src.damId === r.id : matches(src.dam, r)) : matches(e.dam, r);
      });
      var gb = []; daughters.forEach(function (dg) { offspring(dg, null).forEach(function (o) { if (o.x.damId ? o.x.damId === dg.id : (matches(o.x.dam, dg) || matches(o.x.damTag, dg))) gb.push({ o: o, dg: dg }); }); });
      if (gb.length) {
        c.kidMap = c.kidMap || {}; var gN = 0;
        h += '<div class="xp-h">Grand Babies (' + gb.length + ')</div><div class="xp-card">';
        var lastD = null;
        gb.forEach(function (g) {
          var x = g.o.x, dn = recName(g.dg);
          if (dn !== lastD) { h += '<div class="xp-yr">Out of ' + esc(dn) + "</div>"; lastD = dn; }
          var kr = g.o.src === "Lamb Roster" ? x : ros.filter(function (z) { return z && z.fromLambing === x.id; })[0] || x, ku = "g" + (gN++);
          c.kidMap[ku] = { rec: kr, inRoster: kr !== x || g.o.src !== "Lambing" };
          var so = String(x.sire || "").replace(/\s*\(.*\)\s*$/, "").trim();
          h += '<div class="xp-row xp-kid" data-a="kid" data-u="' + ku + '" style="cursor:pointer"><b>' + esc(recName(x)) + (x.sex ? " · " + esc(x.sex) : "") + "</b><span>" + esc([x.dob ? fmtD(x.dob) : "", so ? "by " + so : ""].filter(Boolean).join(" · ") || "—") + "</span></div>";
        });
        h += "</div>";
      }
      var brAll = bredRecs(r).filter(function (b) { return b.eweId ? b.eweId === r.id : !matches(b.buck, r); }).sort(function (a2, b2) { return (dnum(b2.breedingDate) || 0) - (dnum(a2.breedingDate) || 0); });
      if (brAll.length) {
        h += '<div class="xp-h">Breeding (' + brAll.length + ')</div><div class="xp-card">';
        brAll.slice(0, 20).forEach(function (b) {
          var res = [b.actualLambing ? "Lambed " + fmtD(b.actualLambing) : (b.expectedLambing || b.expLambing) ? "Due " + fmtD(b.expectedLambing || b.expLambing) : "", b.settled ? (b.settled === "Yes" ? "Settled" : "Did not settle") : "", b.bornAlive ? b.bornAlive + " born alive" : "", b.rebreedDate ? "Re-bred " + fmtD(b.rebreedDate) + (b.rebreedBuck ? " to " + b.rebreedBuck : "") : ""].filter(Boolean).join(" · ");
          h += '<div class="xp-row xp-kid"><b>' + esc((fmtD(b.breedingDate) || "No date") + (b.buck ? " · " + b.buck : "")) + "</b><span>" + esc([b.via, res].filter(Boolean).join(" · ") || "—") + "</span></div>";
        });
        h += "</div>";
      }
    }
    var rows = Object.keys(r).filter(function (key) { var v = r[key]; return !SKIP.test(key) && v != null && v !== "" && (typeof v === "string" || typeof v === "number" || typeof v === "boolean"); })
      .map(function (key) { var v = r[key]; if (typeof v === "boolean") v = v ? "Yes" : "No"; if (/date|dob|birth/i.test(key)) v = fmtD(v) || v; return [pretty(key), String(v)]; });
    if (Array.isArray(r.showmen) && r.showmen.length) rows.push(["Showmen", r.showmen.join(", ")]);
    if (rows.length) { h += '<div class="xp-h">Details</div><div class="xp-card">'; rows.forEach(function (x) { h += '<div class="xp-row"><span>' + esc(x[0]) + "</span><b>" + esc(x[1]) + "</b></div>"; }); h += "</div>"; }
    // v213: no Full profile pop-up: its tree and Most recent are on this page; Edit works right here
    if (c.edit) { h = h.replace(/<div class="xp-h">Details<\/div><div class="xp-card">[\s\S]*$/, ""); h += editCard(c); }
    else {
      h += treeCard(r, k);
      h += sameCard(r, c);
      h += sibsCard(r, c);
      h += recentCard(r, c);
      h += '<div class="xp-acts">' + (c.hasEdit ? '<button type="button" class="xp-op" data-a="redit">Edit</button>' : "") + "</div>";
    }
    b.innerHTML = h;
  }
  // ---------- v213: tree under Details (animal | sire, dam | 4 grandparents), Most recent, Edit on the page ----------
  function treeOf2(n) { try { var lv = n && window.gscTreeLv ? window.gscTreeLv(n, 2) : null; return lv && lv[2] ? lv[2] : [{}, {}, {}, {}]; } catch (e) { return [{}, {}, {}, {}]; } }
  function treeOf(n) { try { var lv = n && window.gscTreeLv ? window.gscTreeLv(n, 1) : null; return lv && lv[1] ? lv[1] : [{}, {}]; } catch (e) { return [{}, {}]; } }
  function treeCard(r, k) {
    var le = !r.dam && window.gscLink ? window.gscLink.eweFor({ damId: r.damId }) : null;
    var sire = String(r.sire || "").replace(/\s*\(.*\)\s*$/, "").trim(), dam = String(r.dam || (le && (le.name || le.nickname)) || r.damTag || "").trim();
    if (!sire && !dam) return "";
    var gs = treeOf(sire), gd = treeOf(dam), ggs = treeOf2(sire), ggd = treeOf2(dam);
    function bx(n, lab, big, sm) {
      var has = !!(n && String(n).trim());
      return '<div class="xp-tb' + (big ? " big" : "") + (sm ? " sm" : "") + '"' + (has ? ' data-a="tree" data-n="' + esc(n) + '"' : "") + ">" + (lab ? '<i>' + esc(lab) + "</i>" : "") + "<b" + (has ? "" : ' class="no"') + ">" + esc(has ? n : "—") + "</b>" + (big && (r.rEar || r.lEar || r.farmTag || r.dob || r.birthdate) ? "<small>" + esc([r.farmTag || r.rEar || r.lEar, String(r.dob || r.birthdate || "").slice(0, 4)].filter(Boolean).join(" · ")) + "</small>" : "") + "</div>";
    }
    var h = '<div class="xp-h">' + (k === "lamb" ? "Lambs Tree" : "Tree") + '</div><div class="xp-card xp-tree"><div class="xp-tg">';
    h += '<div class="xp-tme">' + bx(recName(r), "", true) + "</div>";
    function gp(e, a, b2) { return bx((e || {}).n) + '<div class="xp-tgg">' + bx((a || {}).n, "", false, true) + bx((b2 || {}).n, "", false, true) + "</div>"; }
    h += '<div class="xp-ts">' + bx(sire, "Sire") + "</div>" + '<div class="xp-tsg">' + gp(gs[0], ggs[0], ggs[1]) + gp(gs[1], ggs[2], ggs[3]) + "</div>";
    h += '<div class="xp-td">' + bx(dam, "Dam") + "</div>" + '<div class="xp-tdg">' + gp(gd[0], ggd[0], ggd[1]) + gp(gd[1], ggd[2], ggd[3]) + "</div>";
    return h + '</div><div class="xp-tn">Tap any name to open its full 5-generation tree. Fix tree there if a name is wrong or missing.</div></div>';
  }
  // v214: siblings on the lamb page (same list the roster's Twin / Half Sib Record bubbles use), no pop-up
  function sibsCard(r, c) {
    if (!window.gscSibsFor || !/^(hd:lambroster|of:roster)$/.test(c.tab || "")) return "";
    var sib = window.gscSibsFor(c.tab, r, c.farm ? farmData(c.farm) : null); c.sibMap = {};
    if (!sib) return "";
    var rost = c.farm ? (farmData(c.farm).roster || []) : ((lsGet("sheepwrld:of:gehret") || {}).roster || []);
    function recFor(bb) { var ref = bb.ref || {}; return rost.filter(function (x) { return x && (x.id === ref.id && bb.src === "roster" || ref.id && x.fromLambing === ref.id); })[0] || null; }
    function row(bb) {
      var ref = bb.ref || {}, rec = recFor(bb), u = String(bb.uid);
      if (rec) c.sibMap[u] = rec;
      var nm = (bb.tag ? bb.tag : "No tag") + ((ref.nickname || ref.name) ? " “" + (ref.nickname || ref.name) + "”" : "");
      var sub = [bb.sex, bb.year, bb.sire ? bb.sire + " x " + (bb.dam || "?") : "", rec ? "" : bb.from].filter(Boolean).join(" · ");
      return '<div class="xp-sib' + (rec ? '" data-a="sib" data-u="' + esc(u) + '"' : ' no"') + '><b>' + esc(nm) + "</b><span>" + esc(sub) + "</span>" + (rec ? '<em>›</em>' : "") + "</div>";
    }
    function grp(t, l) { return l && l.length ? '<div class="xp-sg"><i>' + esc(t) + " (" + l.length + ")</i>" + l.map(row).join("") + "</div>" : ""; }
    var ln = window.gscLitterName ? window.gscLitterName((sib.litL || []).length + 1) : "Same year";
    var h = '<div class="xp-h" id="xp-sibs">Siblings</div><div class="xp-card xp-sibs">';
    h += grp("Same year · " + ln, sib.litL);
    h += grp(sib.anyYear ? "Full sibs, other years" : "Full sibs, earlier years", sib.fullL);
    h += grp(sib.anyYear ? "Half sibs · same dam, other sire" : "Half sibs, earlier years · same dam, other sire", sib.halfL);
    return h + "</div>";
  }
  function recentCard(r, c) {
    if (c.farm) return "";
    var H = herd(), key = norm(r.name || r.tag || r.farmTag); if (!key) return "";
    var lam = (H.lambing || []).filter(function (x) { return x.damId ? x.damId === r.id : norm(x.dam) === key; }).sort(function (a, b) { return (b.dob || "").localeCompare(a.dob || ""); })[0];
    var br = (H.breeding || []).filter(function (x) { return norm(x.ewe) === key || norm(x.eweTag) === key; }).sort(function (a, b) { return (b.breedingDate || "").localeCompare(a.breedingDate || ""); })[0];
    var res = (H.herdShowResults || []).filter(function (x) { return norm(x.name || x.tag) === key; }).slice(-1)[0];
    if (!lam && !br && !res) return "";
    function fold(lab, line, pairs) {
      var rows = pairs.filter(function (p) { return p[1] != null && p[1] !== ""; }).map(function (p) { return '<div class="xp-row"><span>' + esc(p[0]) + "</span><b>" + esc(p[1]) + "</b></div>"; }).join("");
      return '<details class="xp-fold"><summary><i>' + esc(lab) + "</i><b>" + esc(line) + "</b></summary>" + rows + "</details>";
    }
    var h = '<div class="xp-h">Most recent</div><div class="xp-card">';
    if (br) h += fold("Bred", fmtD(br.breedingDate) + (br.buck ? " to " + br.buck : ""), [["Bred", fmtD(br.breedingDate)], ["Via", br.via], ["Buck", br.buck], ["Exp. lambing", fmtD(br.expLambing || br.expectedLambing)]]);
    if (lam) h += fold("Lamb", [lam.tag || lam.nickname, fmtD(lam.dob)].filter(Boolean).join(" · "), [["Tag", lam.tag], ["Nickname", lam.nickname], ["Sex", lam.sex], ["Sire", lam.sire], ["DOB", fmtD(lam.dob)], ["Sold to", lam.soldTo], ["Price", lam.price]]);
    if (res) h += fold("Result", (res.show || "") + " — " + (res.placing || "?"), [["Show", res.show], ["Placing", res.placing]]);
    return h + "</div>";
  }
  // Edit on the page. The fields come from the app's own Edit form for this animal, and Save presses the app's own
  // Save, so every field (filled or empty) is here and records are saved exactly the way they always have been.
  var quietNav = false;
  function rootOfTab(tab) { return /^hd:/.test(tab) ? "herd" : /^of:/.test(tab) ? "otherfarms" : ""; }
  function appForm() {
    var sv = [].filter.call(document.querySelectorAll(".gx-body button"), function (x) { return /^save/i.test(x.textContent.trim()); });
    for (var i = 0; i < sv.length; i++) { var f = sv[i].parentElement; for (var n = 0; f && n < 8; n++, f = f.parentElement) { if (f.querySelectorAll("input:not([type=search]),select,textarea").length >= 2) return { root: f, save: sv[i] }; } }
    return null;
  }
  function labelOf(i) {
    var lab = i.closest("label"), t = lab ? lab.innerText.split("\n")[0] : "";
    if (!t) { var pv = i.previousElementSibling || (i.parentElement && i.parentElement.previousElementSibling); t = pv ? pv.innerText : ""; }
    return String(t || i.placeholder || i.name || "").trim();
  }
  function waitFor(fn, ms, done) { var t0 = Date.now(); (function tick() { var v = null; try { v = fn(); } catch (e) {} if (v || Date.now() - t0 > ms) return done(v); setTimeout(tick, 60); })(); }
  function editStart(c) {
    var root = rootOfTab(c.tab), item = String(c.tab).slice(3), G = window.gscGroups;
    var back = G && G.cur ? G.cur() : null, moved = false;
    var press = function () {
      var row = recRowEl(c.rec.id); if (!row) return false;
      var bt = [].filter.call(row.querySelectorAll("button"), function (x) { return x.textContent.trim() === "Edit"; })[0]; if (!bt) return false;
      bypass = true; try { bt.click(); } finally { bypass = false; } return true;
    };
    var go = function () {
      waitFor(appForm, 1500, function (af) {
        if (!af) { quietNav = false; return recAction(c, "Edit"); } // could not find the app's form: use the old way so Edit always works
        var flds = [].filter.call(af.root.querySelectorAll("input:not([type=search]):not([type=file]):not([type=hidden]),select,textarea"), function (i) { return !i.disabled; }).map(function (i, ix) {
          return { ix: ix, label: labelOf(i) || ("Field " + (ix + 1)), tag: i.tagName, type: i.type, value: i.type === "checkbox" ? (i.checked ? "1" : "") : i.value, opts: i.tagName === "SELECT" ? [].map.call(i.options, function (o) { return [o.value, o.textContent]; }) : null };
        });
        c.edit = { flds: flds, back: moved ? back : null, root: root }; quietNav = false; render();
        var f0 = document.querySelector("#gsc-xp [data-e]"); if (f0) try { f0.focus({ preventScroll: true }); } catch (e) {}
      });
    };
    quietNav = true;
    if (press()) return go();
    if (!G || !root) { quietNav = false; return recAction(c, "Edit"); }
    moved = true; G.go(root, item);
    waitFor(function () { return recRowEl(c.rec.id); }, 2500, function (row) { if (!row || !press()) { quietNav = false; return recAction(c, "Edit"); } go(); });
  }
  function editCard(c) {
    var h = '<div class="xp-h">Edit</div><div class="xp-card xp-ed">';
    c.edit.flds.forEach(function (f) {
      var lab = f.label.charAt(0) + f.label.slice(1).toLowerCase();
      var ctl;
      if (f.tag === "SELECT") ctl = '<select data-e="' + f.ix + '">' + f.opts.map(function (o) { return '<option value="' + esc(o[0]) + '"' + (o[0] === f.value ? " selected" : "") + ">" + esc(o[1]) + "</option>"; }).join("") + "</select>";
      else if (f.type === "checkbox") ctl = '<input type="checkbox" data-e="' + f.ix + '"' + (f.value ? " checked" : "") + ">";
      else if (f.tag === "TEXTAREA") ctl = '<textarea data-e="' + f.ix + '" rows="2">' + esc(f.value) + "</textarea>";
      else ctl = '<input type="' + esc(f.type || "text") + '" data-e="' + f.ix + '" value="' + esc(f.value) + '">';
      h += '<label class="xp-er"><span>' + esc(lab) + "</span>" + ctl + "</label>";
    });
    return h + '<div class="xp-msg" data-f="msg">' + esc(lastMsg) + '</div></div><div class="xp-acts"><button type="button" class="xp-op" data-a="rcancel">Cancel</button><button type="button" class="xp-gp" data-a="rsave">Save</button></div>';
  }
  function editKeep(c) { [].forEach.call(document.querySelectorAll("#gsc-xp [data-e]"), function (i) { var f = c.edit.flds[+i.getAttribute("data-e")]; if (f) f.value = i.type === "checkbox" ? (i.checked ? "1" : "") : i.value; }); }
  function setVal(i, v) {
    if (i.type === "checkbox") { if (!!i.checked !== !!v) i.click(); return; }
    var P = i.tagName === "SELECT" ? HTMLSelectElement.prototype : i.tagName === "TEXTAREA" ? HTMLTextAreaElement.prototype : HTMLInputElement.prototype;
    var d = Object.getOwnPropertyDescriptor(P, "value"); if (i.value === v) return;
    d.set.call(i, v); i.dispatchEvent(new Event("input", { bubbles: true })); i.dispatchEvent(new Event("change", { bubbles: true }));
  }
  function editEnd(c, after) {
    var back = c.edit && c.edit.back, root = c.edit && c.edit.root; c.edit = null; lastMsg = "";
    if (back && window.gscGroups) { quietNav = true; try { window.gscGroups.go(root, back); } catch (e) {} setTimeout(function () { quietNav = false; }, 400); }
    render(); if (after) msg(after);
  }
  function editSave(c) {
    editKeep(c);
    var af = appForm(); if (!af) { msg("This form closed. Tap Cancel, then Edit again."); return; }
    var ins = [].filter.call(af.root.querySelectorAll("input:not([type=search]):not([type=file]):not([type=hidden]),select,textarea"), function (i) { return !i.disabled; });
    c.edit.flds.forEach(function (f) { var i = ins[f.ix]; if (i) setVal(i, f.value); });
    setTimeout(function () {
      var af2 = appForm(); if (!af2) return msg("This form closed. Tap Cancel, then Edit again.");
      af2.save.click();
      waitFor(function () { return !appForm(); }, 1500, function (gone) {
        if (!gone) { msg("Not saved — check the fields (the app may need a name or tag)."); return; }
        var fresh = (collFor(c.tab) || { list: [] }).list.filter(function (x) { return x && String(x.id) === String(c.rec.id); })[0]; if (fresh) c.rec = fresh;
        editEnd(c, "Saved");
      });
    }, 120);
  }
  // ===== v215: Show Lambs lamb - Edit on the About tab, using the app's own Sheep Roster form and Save =====
  var lambEd = null; // { id, edit: { flds, back, root } }
  function formFields(af) {
    return [].filter.call(af.root.querySelectorAll("input:not([type=search]):not([type=file]):not([type=hidden]),select,textarea"), function (i) { return !i.disabled; });
  }
  function sheepRowFor(id) { return sheepRows().filter(function (r) { return r.id === id; })[0] || null; }
  function lambEditStart(id) {
    var G = window.gscGroups, back = G && G.cur ? G.cur() : null, moved = false;
    var fail = function () { quietNav = false; lambEd = null; sheepAction(id, "Edit"); }; // could not find the app's form: the old way, so Edit always works
    var press = function () {
      var row = sheepRowFor(id); if (!row) return false;
      var bt = [].filter.call(row.el.querySelectorAll("button"), function (x) { return x.textContent.trim() === "Edit"; })[0]; if (!bt) return false;
      bypass = true; try { bt.click(); } finally { bypass = false; } return true;
    };
    var go = function () {
      waitFor(appForm, 1500, function (af) {
        if (!af) return fail();
        var flds = formFields(af).map(function (i, ix) {
          return { ix: ix, label: labelOf(i) || ("Field " + (ix + 1)), tag: i.tagName, type: i.type, value: i.type === "checkbox" ? (i.checked ? "1" : "") : i.value, opts: i.tagName === "SELECT" ? [].map.call(i.options, function (o) { return [o.value, o.textContent]; }) : null };
        });
        lambEd = { id: id, edit: { flds: flds, back: moved ? back : null, root: "showbarn" } }; quietNav = false; lastMsg = ""; render();
        try { var ed = document.querySelector("#gsc-xp .xp-ed"); if (ed) window.scrollTo(0, ed.getBoundingClientRect().top + window.scrollY - 120); } catch (e) {}
      });
    };
    quietNav = true;
    if (press()) return go();
    if (!G) return fail();
    moved = true; G.go("showbarn", "roster");
    waitFor(function () { return sheepRowFor(id); }, 2500, function (row) { if (!row || !press()) return fail(); go(); });
  }
  // simple.js asks for this on the About tab: the edit box, or "" when not editing this lamb
  window.gscXpLambEdit = function (id) {
    if (!lambEd || lambEd.id !== id) return "";
    return editCard(lambEd).replace('data-a="rcancel"', 'data-a="lcancel"').replace('data-a="rsave"', 'data-a="lsave"').replace('<div class="xp-h">Edit</div>', '<div class="xp-h">Edit details</div>');
  };
  window.gscXpLambCancel = function () { if (lambEd) lambEditCancel(); };
  function lambEditEnd(after) {
    var e = lambEd && lambEd.edit; lambEd = null; lastMsg = "";
    if (e && e.back && window.gscGroups) { quietNav = true; try { window.gscGroups.go(e.root, e.back); } catch (x) {} setTimeout(function () { quietNav = false; }, 400); }
    render(); if (after) msg(after);
  }
  function lambEditSave() {
    if (!lambEd) return; editKeep(lambEd);
    var af = appForm(); if (!af) { msg("This form closed. Tap Cancel, then Edit again."); return; }
    var ins = formFields(af);
    lambEd.edit.flds.forEach(function (f) { var i = ins[f.ix]; if (i) setVal(i, f.value); });
    setTimeout(function () {
      var af2 = appForm(); if (!af2) return msg("This form closed. Tap Cancel, then Edit again.");
      af2.save.click();
      waitFor(function () { return !appForm(); }, 1500, function (gone) {
        if (!gone) { msg("Not saved — check the fields (the app may need a name)."); return; }
        lambEditEnd("Saved");
      });
    }, 120);
  }
  function lambEditCancel() {
    if (!lambEd) return;
    var af = appForm();
    if (af) {
      var row = sheepRowFor(lambEd.id), cn = [].filter.call(af.root.querySelectorAll("button"), function (x) { return /^cancel$/i.test(x.textContent.trim()); })[0];
      if (!cn && row) cn = [].filter.call(row.el.querySelectorAll("button"), function (x) { return /^(done|cancel)$/i.test(x.textContent.trim()); })[0];
      if (!cn) cn = [].filter.call(document.querySelectorAll(".gx-body button"), function (x) { return /^(done|cancel)$/i.test(x.textContent.trim()); })[0];
      if (cn) { bypass = true; try { cn.click(); } finally { bypass = false; } }
    }
    lambEditEnd();
  }
  function editCancel(c) {
    var af = appForm();
    // the app's own form has no Cancel: its row's Edit button reads "Done" while open. Nothing was typed into the
    // app's form (that only happens on Save), so closing it changes nothing.
    if (af) {
      var row = recRowEl(c.rec.id), cn = af ? [].filter.call(af.root.querySelectorAll("button"), function (x) { return /^cancel$/i.test(x.textContent.trim()); })[0] : null;
      if (!cn && row) cn = [].filter.call(row.querySelectorAll("button"), function (x) { return /^done$/i.test(x.textContent.trim()); })[0];
      if (!cn) cn = [].filter.call(document.querySelectorAll(".gx-body button"), function (x) { return /^done$/i.test(x.textContent.trim()); })[0];
      if (cn) { bypass = true; try { cn.click(); } finally { bypass = false; } }
    }
    editEnd(c);
  }
  function recAction(c, btnLabel) {
    var tab = c.tab; closeAll();
    onTab(/^hd:/.test(tab) ? "herd" : "", String(tab).slice(3), { kind: "rec", id: c }, function () {
      var row = recRowEl(c.rec.id); if (!row) return;
      bypass = true;
      try {
        if (btnLabel) { var bt = [].filter.call(row.querySelectorAll("button"), function (x) { return x.textContent.trim() === btnLabel; })[0]; if (bt) bt.click(); }
        else { var tgt = [].filter.call(row.querySelectorAll("td,span,b,div"), function (x) { return x.children.length === 0 && ids(c.rec).some(function (v) { return norm(x.textContent) === norm(v); }); })[0] || row; tgt.click(); }
      } finally { bypass = false; }
      try { row.scrollIntoView({ block: "center" }); } catch (e) {}
      if (window.gscSimple) window.gscSimple.ran("rec", c, btnLabel);
    });
  }
  function recRowEl(id) {
    var els = document.querySelectorAll(".gx-body tr, .gx-body div");
    for (var i = 0; i < els.length; i++) { var k = fiberKeyOwn(els[i]); if (k != null && String(k) === String(id)) return els[i]; }
    return null;
  }
  function fiberKeyOwn(el) { for (var k in el) if (k.indexOf("__reactFiber") === 0) { var f = el[k], n = 0; while (f && n < 6) { if (f.key != null) return f.key; f = f.return; n++; if (f && typeof f.type === "string") break; } return null; } return null; }
  function onHerdClick(e) {
    if (bypass || isSM() || document.documentElement.classList.contains("gsc-xp")) return;
    var tab = window.__gscTab || "", c = collFor(tab); if (!c || !c.list.length) return;
    var t = e.target; if (!t.closest || !t.closest(".gx-body") || t.closest("input,select,textarea,label,a,td.gx-act[data-opts],.gx-tabs,#gsc-qe,#gsc-qe-host")) return;
    var byId = {}; c.list.forEach(function (r) { if (r && r.id != null) byId[String(r.id)] = r; });
    var el = t, rec = null, rowEl = null;
    for (var n = 0; el && n < 12 && !rec; n++, el = el.parentElement) { if (el.classList && el.classList.contains("gx-body")) break; var key = fiberKeyOwn(el); if (key != null && byId[String(key)]) { rec = byId[String(key)]; rowEl = el; } }
    if (!rec) return;
    var bt = t.closest("button"), sibTap = bt && /(Sib Record|^(Twin|Triplet|Quad|Quint|\d+ in litter))/.test(bt.textContent.trim());
    // v214: the ••• menu's View opens this page (not the old pop-up); its Edit opens this page with Edit on
    var actTxt = bt && bt.hasAttribute("data-gx-act") ? bt.textContent.trim() : "", menuView = actTxt === "View", menuEdit = actTxt === "Edit";
    if (bt && bt !== rowEl && rowEl.contains(bt) && !sibTap && !menuView && !menuEdit) return;
    var hasEdit = [].some.call(rowEl.querySelectorAll("button"), function (x) { return x.textContent.trim() === "Edit"; });
    e.preventDefault(); e.stopImmediatePropagation();
    open("rec", { rec: rec, k: recKind(c, rec), where: c.where, farm: c.farm || null, tab: tab, hasEdit: hasEdit });
    if (menuEdit && cur && cur.kind === "rec" && cur.id.hasEdit) editStart(cur.id);
    if (sibTap) setTimeout(function () { var sg = document.getElementById("xp-sibs"); if (sg) try { window.scrollTo(0, sg.getBoundingClientRect().top + window.scrollY - 70); } catch (e2) {} }, 60);
  }
  window.addEventListener("click", onHerdClick, true);
  window.addEventListener("gsc-treefix", function () { try { render(); } catch (e) {} }); // v230: a tree fix redraws the open page

  // ================= Other Farms › Quick Entry (v130) =================
  var QK = "sheepwrld:quickentry";
  function qAll() { return lsGet(QK) || {}; }
  function qList(f) { return (qAll()[f] || []).slice(); }
  function qSave(f, list) { var a = qAll(); a[f] = list; lsSet(QK, a); }
  var qEdit = null, qMsg = "";
  var qcss = document.createElement("style"); qcss.textContent = [
    "#gsc-qe{color:" + INK + ";font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif;max-width:40rem}",
    "#gsc-qe .qe-card{background:#fff;border:1px solid " + LINE + ";border-radius:16px;padding:14px;margin-bottom:14px}",
    "#gsc-qe .qe-t{font:700 20px Georgia,serif;margin:0 0 2px}",
    "#gsc-qe .qe-n{font-size:12.5px;color:" + SOFT + ";margin:0 0 10px}",
    "#gsc-qe .qe-g{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px}",
    "#gsc-qe label{display:block;font-size:12px;font-weight:700;color:" + GOLDD + ";min-width:0}",
    "#gsc-qe input{display:block;width:100%;margin-top:4px;border:1px solid #DDD8CC;border-radius:10px;padding:10px 11px;font-size:17px;box-sizing:border-box;background:#fff;color:" + INK + "}",
    "#gsc-qe .qe-rate{display:grid;grid-template-columns:repeat(10,minmax(0,1fr));gap:4px;margin-top:4px}",
    "#gsc-qe .qe-rate button{border:1px solid #DDD8CC;background:#fff;border-radius:8px;padding:9px 0;font-size:15px;font-weight:700;color:" + INK + "}",
    "#gsc-qe .qe-rate button.on{background:" + GOLD + ";border-color:" + GOLD + "}",
    "#gsc-qe .qe-bar{display:flex;gap:8px;align-items:center;justify-content:space-between;margin-top:12px;flex-wrap:wrap}",
    "#gsc-qe .qe-msg{font-size:13px;color:#3B6D11;min-width:0}",
    "#gsc-qe .qe-gp{background:linear-gradient(180deg,#E4CC96,#B8963F);color:" + INK + ";border:0;border-radius:999px;padding:11px 22px;font-weight:800;font-size:15px}",
    "#gsc-qe .qe-op{background:#fff;color:" + GOLDD + ";border:1px solid #D9C089;border-radius:999px;padding:7px 14px;font-weight:700;font-size:13px}",
    "#gsc-qe .qe-it{display:flex;flex-wrap:wrap;gap:6px 12px;align-items:center;padding:11px 0;border-top:1px solid #F1EBDD;min-width:0}",
    "#gsc-qe .qe-it:first-child{border-top:0}",
    "#gsc-qe .qe-it .t{flex:1 1 0;min-width:0}",
    "#gsc-qe .qe-it b{display:block;font-size:15.5px;overflow-wrap:anywhere}",
    "#gsc-qe .qe-it small{display:block;font-size:12.5px;color:" + SOFT + ";overflow-wrap:anywhere}",
    "#gsc-qe .qe-r{flex-shrink:0;width:38px;height:38px;border-radius:10px;background:" + INK + ";color:" + GOLD2 + ";display:flex;align-items:center;justify-content:center;font-weight:800;font-size:16px}",
    "#gsc-qe .qe-it.done{opacity:.55}",
    "#gsc-qe .qe-act{display:flex;gap:8px;flex:1 0 100%;justify-content:flex-end}"
  ].join("\n"); document.head.appendChild(qcss);
  function qRender(host) {
    var f = host.getAttribute("data-farm"), list = qList(f), e = qEdit && qEdit.f === f ? qEdit : null, v = (e && e.v) || {};
    var h = '<div id="gsc-qe"><div class="qe-card"><div class="qe-t">' + (e && e.id ? "Edit entry" : "Quick Entry") + '</div><div class="qe-n">Saved on this phone right away, even with no signal. Fill in the rest later.</div>' +
      '<div class="qe-g"><label>Lamb tag<input data-q="tag" value="' + esc(v.tag || "") + '" autocomplete="off" autocapitalize="characters" enterkeyhint="next"></label>' +
      '<label>Group #<input data-q="group" value="' + esc(v.group || "") + '" inputmode="numeric" autocomplete="off" enterkeyhint="next"></label>' +
      '<label>Sire<input data-q="sire" value="' + esc(v.sire || "") + '" autocomplete="off" enterkeyhint="next"></label>' +
      '<label>Dam tag<input data-q="damTag" value="' + esc(v.damTag || "") + '" autocomplete="off" autocapitalize="characters" enterkeyhint="done"></label></div>' +
      '<label style="margin-top:10px">Rating (1–10)<div class="qe-rate">';
    for (var i = 1; i <= 10; i++) h += '<button type="button" data-rate="' + i + '"' + (String(v.rating) === String(i) ? ' class="on"' : "") + ">" + i + "</button>";
    h += '</div></label><div class="qe-bar"><span class="qe-msg">' + esc(qMsg) + "</span><span>" + (e && e.id ? '<button type="button" class="qe-op" data-qa="cancel">Cancel</button> ' : "") + '<button type="button" class="qe-gp" data-qa="save">' + (e && e.id ? "Save changes" : "Save + add another") + "</button></span></div></div>";
    h += '<div class="xp-h" style="font-size:11px;letter-spacing:.12em;text-transform:uppercase;color:' + GOLD + ';font-weight:700;margin:4px 4px 8px">Entered (' + list.length + ")</div><div class=\"qe-card\" style=\"padding:4px 14px\">";
    if (!list.length) h += '<div style="font-size:13px;color:' + SOFT + ';padding:10px 0">Nothing entered yet.</div>';
    list.slice().reverse().forEach(function (x) {
      h += '<div class="qe-it' + (x.done ? " done" : "") + '"><div class="qe-r">' + esc(x.rating || "–") + '</div><div class="t"><b>' + esc(x.tag || "No tag") + (x.group ? " · Group " + esc(x.group) : "") + "</b><small>" + esc(["Sire " + (x.sire || "—"), "Dam " + (x.damTag || "—")].join(" · ")) + "</small><small>" + esc(fmtD(iso(x.ts)) + (x.done ? (x.movedYear ? " · on Roster " + x.movedYear + " ✓" : " · moved ✓") : "")) + '</small></div><div class="qe-act">' + (x.done ? "" : '<button type="button" class="qe-gp" style="padding:7px 14px;font-size:13px" data-qa="send" data-id="' + esc(x.id) + '">Send to Roster</button>') + '' + (x.movedTo ? "" : '<button type="button" class="qe-op" data-qa="done" data-id="' + esc(x.id) + '">' + (x.done ? "Undo" : "Moved") + '</button>') + '<button type="button" class="qe-op" data-qa="edit" data-id="' + esc(x.id) + '">Edit</button><button type="button" class="qe-op" style="color:#8C4A4A;border-color:#E0B9B9" data-qa="del" data-id="' + esc(x.id) + '">✕</button></div></div>';
    });
    host.innerHTML = h + "</div></div>";
    host.__qf = f;
  }
  function qForm(host) { var v = {}; [].forEach.call(host.querySelectorAll("input[data-q]"), function (i) { v[i.getAttribute("data-q")] = i.value.trim(); }); var on = host.querySelector(".qe-rate button.on"); v.rating = on ? on.getAttribute("data-rate") : ""; return v; }
  document.addEventListener("click", function (ev) {
    var host = ev.target.closest && ev.target.closest("#gsc-qe-host"); if (!host) return;
    var f = host.getAttribute("data-farm"), rb = ev.target.closest("[data-rate]");
    if (rb) { [].forEach.call(host.querySelectorAll(".qe-rate button"), function (x) { x.classList.toggle("on", x === rb && !rb.classList.contains("on") ? true : false); }); if (!host.querySelector(".qe-rate button.on")) {} return; }
    var a = ev.target.closest("[data-qa]"); if (!a) return;
    var k = a.getAttribute("data-qa"), id = a.getAttribute("data-id"), list = qList(f);
    if (k === "save") {
      var v = qForm(host); if (!v.tag && !v.damTag && !v.sire) { qMsg = "Type at least a tag, sire or dam tag."; qRender(host); return; }
      if (qEdit && qEdit.id) { list = list.map(function (x) { return x.id === qEdit.id ? Object.assign({}, x, v) : x; }); qMsg = "Saved changes"; }
      else { list.push(Object.assign({ id: rid(), ts: Date.now(), done: false }, v)); qMsg = "Saved " + (v.tag || "lamb") + " ✓ — ready for the next one"; }
      qSave(f, list); var keep = { sire: v.sire, group: v.group }; qEdit = qEdit && qEdit.id ? null : { f: f, v: keep }; qRender(host);
      var first = host.querySelector('input[data-q="tag"]'); if (first) try { first.focus(); } catch (e2) {}
      return;
    }
    if (k === "send") {
      var q = list.filter(function (y) { return y.id === id; })[0]; if (!q) return;
      if (!window.gscOfSave) { qMsg = "Update the app, then try again."; qRender(host); return; }
      var d0 = farmData(f), yrs = (d0.years || []).slice(); (d0.roster || []).forEach(function (r) { if (r.year && yrs.indexOf(r.year) < 0) yrs.push(r.year); });
      var thisYr = String(new Date().getFullYear()), yr = yrs.indexOf(thisYr) >= 0 ? thisYr : (yrs.sort().reverse()[0] || thisYr);
      if (q.tag && (d0.roster || []).some(function (r) { return norm(r.farmTag) === norm(q.tag); }) && !window.confirm(q.tag + " is already on the Roster. Add it again?")) return;
      var note = [q.group ? "Group " + q.group : "", q.rating ? "Rating " + q.rating + "/10" : ""].filter(Boolean).join(" · ");
      var rec = { id: rid(), year: yr, farmTag: q.tag || "", sire: q.sire || "", dam: q.damTag || "", myNotes: note };
      window.gscOfSave(f, function (x) { x.roster = (x.roster || []).concat([rec]); if ((x.years || []).indexOf(yr) < 0) x.years = (x.years || []).concat([yr]); return x; });
      qSave(f, list.map(function (y) { return y.id === id ? Object.assign({}, y, { done: true, movedTo: rec.id, movedYear: yr }) : y; }));
      qMsg = "Sent " + (q.tag || "lamb") + " to Roster " + yr + " ✓"; qRender(host); return;
    }
    if (k === "cancel") { qEdit = null; qMsg = ""; qRender(host); return; }
    if (k === "edit") { var x = list.filter(function (y) { return y.id === id; })[0]; if (x) { qEdit = { f: f, id: id, v: x }; qMsg = ""; qRender(host); try { window.scrollTo(0, host.getBoundingClientRect().top + window.scrollY - 80); } catch (e3) {} } return; }
    if (k === "done") { qSave(f, list.map(function (y) { return y.id === id ? Object.assign({}, y, { done: !y.done }) : y; })); qRender(host); return; }
    if (k === "del") { if (!window.confirm("Delete this quick entry?")) return; qSave(f, list.filter(function (y) { return y.id !== id; })); qRender(host); return; }
  }, true);
  setInterval(function () { var host = document.getElementById("gsc-qe-host"); if (host && (!host.firstChild || host.__qf !== host.getAttribute("data-farm"))) { qEdit = null; qMsg = ""; qRender(host); } }, 300);
  // ---------- finding the roster rows ----------
  function cardWith(re) {
    var hs = document.querySelectorAll(".gx-body .gx-h, .gx-body h2, .gx-body h3");
    for (var i = 0; i < hs.length; i++) if (re.test(hs[i].textContent.trim())) { var c = hs[i]; for (var n = 0; n < 6 && c; n++) { c = c.parentElement; if (c && (c.querySelector(".space-y-2") || c.querySelector("table"))) return c; } }
    return null;
  }
  function exRows() {
    var mark = document.querySelector(".gx-body .gx-exh-mark"), card = mark ? cardWith(/^Exhibitors \(/) : null; if (!card) return [];
    var list = card.querySelector(".space-y-2"); if (!list) return [];
    return [].map.call(list.children, function (el) { return { el: el, id: fiberKey(el) }; }).filter(function (r) { return r.id && exById(r.id); });
  }
  function rowKey(el) { for (var k in el) if (k.indexOf("__reactFiber") === 0) { var f = el[k], n = 0; while (f && n < 3) { if (f.key != null) return String(f.key); f = f.return; n++; } } return null; }
  function sheepRows() {
    var card = cardWith(/^Sheep Roster \(/); if (!card) return [];
    var all = (SB() && SB().a) || [];
    return [].map.call(card.querySelectorAll("tbody > tr"), function (tr) {
      // v199: the app keys each row by the sheep's id, so a lamb with only a tag (no name) is found too
      var k = rowKey(tr), byKey = k && all.filter(function (x) { return x && x.id === k; })[0];
      if (byKey) return { el: tr, id: byKey.id };
      var cells = [].map.call(tr.querySelectorAll("td"), function (td) { return norm(td.textContent); });
      var s = all.filter(function (x) { return x && cells.indexOf(norm(sheepName(x))) >= 0; })[0];
      return { el: tr, id: s ? s.id : null };
    }).filter(function (r) { return r.id; });
  }
  function onRosterClick(e) {
    if (bypass || isSM() || document.documentElement.classList.contains("gsc-xp")) return;
    if (!/:roster$/.test(window.__gscTab || "") || !/^sl:/.test(window.__gscTab || "")) return;
    var t = e.target; if (!t.closest || !t.closest(".gx-body")) return;
    if (t.closest("input,select,textarea,label,a,td.gx-act[data-opts]")) return;
    var btn = t.closest("button");
    // exhibitors: tap the card or its View button
    var exr = exRows().filter(function (r) { return r.el.contains(t); })[0];
    if (exr) {
      if (btn && !/^view$/i.test(btn.textContent.trim())) return;
      e.preventDefault(); e.stopImmediatePropagation(); open("ex", exr.id); return;
    }
    // sheep roster: tap the row (buttons on the row keep working as they do now)
    if (btn) return;
    var sr = sheepRows().filter(function (r) { return r.el.contains(t); })[0];
    if (sr) { e.preventDefault(); e.stopImmediatePropagation(); open("lamb", sr.id); }
  }
  window.addEventListener("click", onRosterClick, true);
  // any bottom-bar tap, tab change or year change leaves the page
  document.addEventListener("click", function (e) { if (quietNav) return; if (e.target.closest && (e.target.closest("#gsc-nav") || e.target.closest(".gx-tabs") || e.target.closest(".gx-rootbar"))) { if (cur && cur.kind === "rec" && cur.id && cur.id.edit) editCancel(cur.id); if (lambEd) lambEditCancel(); closeAll(); } }, true);
  document.addEventListener("change", function (e) { if (e.target.closest && e.target.closest(".gx-hdr")) closeAll(); }, true);
  // keep the page fresh when data changes underneath (sync, other device)
  var lastSB = null;
  setInterval(function () { if (!cur || lambEd || (cur.kind === "rec" && cur.id && cur.id.edit)) return; var b = SB(); if (b && b !== lastSB) { lastSB = b; var ae = document.activeElement; if (!(ae && ae.closest && ae.closest("#gsc-xp") && ae.tagName === "INPUT")) render(); } if (isSM()) closeAll(); }, 700);

  window.gscOpenExPage = function (id) { return open("ex", id); };
  window.gscOpenLambPage = function (id) { return open("lamb", id); };
  window.gscXP = { recs: collFor, recKind: recKind, open: open, closeAll: closeAll, render: render, cur: function () { return cur; }, sheepAction: sheepAction, wts: wts, adg: adg, results: results, showOf: showOf, sheep: sheepById, sheepName: sheepName, tagOf: tagOf, targetDateOf: targetDateOf, iso: iso, matches: matches };
})();
