// groups.js — v146 group pills inside each part (spec: project doc claude/group-pills-spec.md)
// The bottom bar stays. Inside Show Lambs, Herd and Other Farms, the long tab row becomes a short
// row of group pills (Show Lambs: Today · Lambs · Data · Shows · More). Tap a group to go to the tab
// you last used in it; tap the selected group again for a menu of its tabs. The real tab buttons
// are only hidden, so every tab, field and screen works exactly as before.
// Also: each part's Today (Show Lambs, Herd), the Farms list, Today snapshot switches in each
// part's Settings, the Herd + Farms sections on the bottom-bar Today, and an "Overall" switch next
// to every Placing box (3rd vs 3rd Overall).
(function () {
  "use strict";
  if (window.__gscGroups) return; window.__gscGroups = true;
  var INK = "#1B1B1B", GOLD = "#B8963F", GOLD2 = "#E4CC96", GOLDD = "#8A6D27", CREAM = "#FAF8F3", LINE = "#E6DECB", SOFT = "#6B6457";
  var N = function () { return window.gscNav || null; };

  var GROUPS = {
    showbarn: [["today", "Summary", ["__today", "weekly"]], ["lambs", "Lambs", ["roster", "preroster"]], ["data", "Data", ["weights", "feeds", "exercise", "health"]], ["shows", "Shows", ["calendar", "results"]], ["more", "More", ["years"]]],
    herd: [["today", "Summary", ["__today"]], ["lambs", "Lambs", ["lambroster", "hsales"]], ["ewes", "Ewes", ["roster", "breeding", "lambing", "results"]], ["bucks", "Bucks", ["bucks", "refsires"]], ["other", "Other", ["hhealth", "soldewes", "notebook", "activity", "hsettings"]]],
    otherfarms: [["farms", "Farms", ["__farms"]], ["lambs", "Lambs", ["quick", "roster", "sales", "results"]], ["stock", "Ewes", ["ewes", "bucks"]], ["more", "More", ["notes", "settings"]], ["travels", "Travels", ["__travels"]]]
  };
  var VIRT = { __today: "Summary", __farms: "Farms", __travels: "Travels" };
  // v160: each part's Settings tab lives only under the bottom-bar Settings (owner phones)
  var SETT = { showbarn: "years", herd: "hsettings", otherfarms: "settings" };
  var settingsMode = false;
  // v177: simple.js (the "Lamb first" screens) hands its own pill groups and panels in here. Without simple.js, SIMP stays null and nothing changes.
  var SIMP = null, navAt = 0;
  function simpOn(r) { return !!(SIMP && !isSM() && SIMP.groups[r || root()]); }

  // ---------- small helpers ----------
  function mk(tag, id, html) { var e = document.createElement(tag); if (id) e.id = id; if (html != null) e.innerHTML = html; return e; }
  function esc(s) { return String(s == null ? "" : s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }
  function lsGet(k) { try { var v = localStorage.getItem("gsc:" + k); return v == null ? null : JSON.parse(v); } catch (e) { return null; } }
  function lsSet(k, v) { var s = JSON.stringify(v); try { if (window.storage && window.storage.set) window.storage.set(k, s); else localStorage.setItem("gsc:" + k, s); } catch (e) { try { localStorage.setItem("gsc:" + k, s); } catch (e2) {} } }
  function root() { var n = N(); return n ? n.activeRoot() : "showbarn"; }
  function inBarToday() { return document.documentElement.classList.contains("gsc-today"); }
  function isSM() { return !!window.__gscShowman; }
  function tabsEl() {
    var body = document.querySelector(".gx-body"); if (!body) return null;
    var t = body.querySelectorAll(".gx-tabs"); return t.length ? t[0] : null;
  }
  function tabBtns(te) { return te ? [].slice.call(te.querySelectorAll(":scope > button[data-tab]")) : []; }
  function activeTab(te) {
    var b = tabBtns(te);
    for (var i = 0; i < b.length; i++) if (b[i].style.fontWeight === "600") return b[i].getAttribute("data-tab");
    return b[0] ? b[0].getAttribute("data-tab") : null;
  }
  function labelOf(te, id) {
    if (VIRT[id]) return VIRT[id];
    var b = te && te.querySelector(':scope > button[data-tab="' + id + '"]'); if (!b) return id;
    var t = (b.textContent || "").trim(); return t.replace(/\s+/g, " ");
  }

  // ---------- state ----------
  var virt = {};   // root -> "__today" / "__farms" while that panel is open
  var openMenu = false;
  var LAST_K = "gx:grouplast";
  function lastGet(r, g) { var o = lsGet(LAST_K) || {}; return (o[r] || {})[g]; }
  function lastSet(r, g, t) { var o = lsGet(LAST_K) || {}; o[r] = o[r] || {}; o[r][g] = t; try { localStorage.setItem("gsc:" + LAST_K, JSON.stringify(o)); } catch (e) {} }

  function groupsFor(r, te) {
    var defs = GROUPS[r]; if (!defs) return null;
    var have = tabBtns(te).map(function (b) { return b.getAttribute("data-tab"); }), used = {};
    var out = defs.map(function (g) {
      var items = g[2].filter(function (id) {
        if (id === "__today") return true;
        if (id === "__farms" || id === "__travels" || SIMP && VIRT[id]) return true;
        if (!isSM() && id === SETT[r]) return false;
        return have.indexOf(id) >= 0;
      });
      items.forEach(function (id) { used[id] = 1; });
      return { id: g[0], label: g[1], items: items };
    });
    // any tab not in a group (new or renamed ids) joins the last group, so nothing is ever lost
    var extra = have.filter(function (id) { return !used[id] && (isSM() || id !== SETT[r]); });
    if (extra.length) { var home = out.filter(function (g) { return g.id === "more" || g.id === "other"; })[0] || out[out.length - 1]; home.items = home.items.concat(extra); }
    if (simpOn(r)) {
      // v179: the "Lamb first" buttons follow Settings: their own order and names, and Tab Order for the lists inside them
      var so = lsGet(r === "herd" ? "sheepwrld:herdTabOrder" : "sheepwrld:tabOrder"), pn = (lsGet("sheepwrld:tabnames") || {}).pill || {};
      if (Array.isArray(so) && so.length) out.forEach(function (g) {
        var real = g.items.filter(function (id) { return !VIRT[id]; }).sort(function (a, b) { return have.indexOf(a) - have.indexOf(b); }), k = 0;
        g.items = g.items.map(function (id) { return VIRT[id] ? id : real[k++]; });
      });
      out.forEach(function (g) { if (pn[g.id] && String(pn[g.id]).trim()) g.label = String(pn[g.id]); });
      var po = pillIds(r); out.sort(function (a, b) { return po.indexOf(a.id) - po.indexOf(b.id); });
    }
    return out.filter(function (g) { return g.items.length; });
  }
  var pendStart = {};
  function pillIds(r) {
    var ids = GROUPS[r].map(function (g) { return g[0]; }), o = (lsGet("sheepwrld:pillOrder") || {})[r];
    o = Array.isArray(o) ? o.filter(function (id, i) { return ids.indexOf(id) >= 0 && o.indexOf(id) === i; }) : [];
    return o.concat(ids.filter(function (id) { return o.indexOf(id) < 0; }));
  }
  function pills(r) { return simpOn(r) ? pillIds(r).map(function (id) { return GROUPS[r].filter(function (g) { return g[0] === id; })[0].slice(0, 2); }) : null; }
  function curItem(r, te) { return virt[r] || activeTab(te); }
  function groupOf(groups, item) { for (var i = 0; i < groups.length; i++) if (groups[i].items.indexOf(item) >= 0) return groups[i]; return null; }

  function goItem(r, te, id) {
    openMenu = false;
    var g = groupOf(groupsFor(r, te) || [], id); if (g && !simpOn(r)) lastSet(r, g.id, id);
    if (VIRT[id]) { virt[r] = id; draw(); try { window.scrollTo(0, 0); } catch (e) {} return; }
    virt[r] = null;
    var b = te && te.querySelector(':scope > button[data-tab="' + id + '"]');
    if (b) b.click();
    setTimeout(draw, 30);
    try { window.scrollTo(0, 0); } catch (e) {}
  }
  function tapGroup(r, te, gid) {
    var groups = groupsFor(r, te), g = groups.filter(function (x) { return x.id === gid; })[0]; if (!g) return;
    var cur = curItem(r, te), cg = groupOf(groups, cur);
    if (simpOn(r)) { goItem(r, te, g.items[0]); return; }
    if (cg && cg.id === gid) { if (g.items.length > 1) { openMenu = !openMenu; draw(); } return; }
    var last = lastGet(r, gid), pick = g.items.indexOf(last) >= 0 ? last : g.items[0];
    goItem(r, te, pick);
  }

  // ---------- the pill row ----------
  var CSS = [
    "html.gsc-gp-on .gx-tabs.gsc-gp-hide{display:none!important}",
    // v169: switching parts in Settings: hide the page under the buttons, and keep the top bar one height so nothing jumps
    "html.gsc-setsw .gx-body *{visibility:hidden!important}html.gsc-setsw #gsc-gp,html.gsc-setsw #gsc-gp *{visibility:visible!important}",
    "@media (max-width:767px){html.gsc-setmode .gx-hdr>.gx-hrow{min-height:44px}}",
    // v148: same look as the old tab buttons, one row that scrolls sideways on a phone
    "#gsc-gp{display:flex;gap:8px;flex-wrap:nowrap;overflow-x:auto;margin:0 0 24px;scrollbar-width:none;-webkit-overflow-scrolling:touch}",
    "#gsc-gp::-webkit-scrollbar{display:none}",
    "#gsc-gp button.gp{flex-shrink:0;white-space:nowrap;border:1px solid #DDD8CC;background:#FFFFFF;color:#555;border-radius:10px;padding:10px 12px;min-height:42px;font-family:inherit;font-size:14px;line-height:20px;font-weight:600;cursor:pointer;box-sizing:border-box}",
    "#gsc-gp .gp-set{align-self:center;flex-shrink:0;font-size:11px;letter-spacing:.14em;text-transform:uppercase;color:" + GOLD + ";font-weight:800;margin-right:2px}",
    "#gsc-gp button.gp.on{background:#1B1B1B;color:#D9C089;border-color:#B8963F;font-weight:800}",
    "@media (max-width:767px){#gsc-gp{gap:6px;margin:0 -10px 12px;padding:0 10px 2px}#gsc-gp button.gp{padding:6px 12px;min-height:38px}}",
    "#gsc-gpm{position:fixed;z-index:9990;background:#fff;border:1px solid " + LINE + ";border-radius:14px;box-shadow:0 12px 30px rgba(0,0,0,.18);overflow:hidden;min-width:210px;max-width:calc(100vw - 32px)}",
    "#gsc-gpm .k{font-size:10.5px;letter-spacing:.09em;text-transform:uppercase;color:" + GOLDD + ";font-weight:700;padding:10px 14px 6px}",
    "#gsc-gpm button{display:flex;justify-content:space-between;gap:12px;width:100%;background:#fff;border:0;border-top:1px solid #F1ECE1;padding:12px 14px;font:600 15px inherit;font-family:inherit;color:" + INK + ";text-align:left;cursor:pointer}",
    "#gsc-gpm button.on{background:#F3EEE2}#gsc-gpm button span{color:" + GOLDD + "}",
    "html.gsc-pt .gx-body > :not(#gsc-gp):not(#gsc-pt):not(.gx-tabs){display:none!important}",
    "html.gsc-smlf .gx-body > :not(#gsc-gp):not(#gsc-smlf):not(.gx-tabs){position:absolute!important;left:-10000px!important;top:0!important;width:360px!important;pointer-events:none!important}",
    "html.gsc-smlf .gx-body{position:relative}",
    "#gsc-smlf{margin:4px 0 16px}",
    "html.gsc-ptf #gsc-ofhost > :not(#gsc-gp):not(#gsc-pt):not(.gx-tabs){display:none!important}",
    "#gsc-pt{color:" + INK + ";padding-bottom:24px}#gsc-pt .gt-ttl{color:" + INK + "!important}",
    "#gsc-pt .gt-card{background:#fff;border:1px solid " + LINE + ";border-radius:16px;padding:12px 14px;margin-bottom:10px;cursor:pointer}",
    "#gsc-pt .gt-card .k,#gsc-today .gt-card .k{font-size:10.5px;letter-spacing:.08em;text-transform:uppercase;color:" + GOLDD + ";font-weight:700}",
    "#gsc-today .gt-card{background:#fff;border:1px solid " + LINE + ";border-radius:16px;padding:12px 14px;margin-bottom:10px;cursor:pointer;color:" + INK + "}",
    ".gt-sec{font-size:12px;letter-spacing:.12em;text-transform:uppercase;color:" + GOLD + ";font-weight:800;margin:22px 2px 8px;padding-top:12px;border-top:1px solid " + LINE + "}",
    ".gt-farm{display:flex;align-items:center;gap:12px;background:#fff;border:1px solid " + LINE + ";border-radius:14px;padding:12px 14px;margin-bottom:8px;cursor:pointer;width:100%;text-align:left;font:inherit;color:" + INK + "}",
    ".gt-farm img{width:44px;height:44px;object-fit:contain;border-radius:8px;flex-shrink:0}.gt-farm b{flex:1;min-width:0;font-size:16px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}",
    "#gsc-tcset{background:#fff;border:1px solid " + LINE + ";border-radius:14px;padding:14px;margin:0 0 16px;color:" + INK + "}",
    "#gsc-tcset h3{font-size:16px;font-weight:700;margin:0 0 4px}#gsc-tcset p{font-size:12.5px;color:" + SOFT + ";margin:0 0 8px}",
    "#gsc-tcset .tcr{display:flex;align-items:center;gap:6px;border-top:1px solid #F1EBDD;padding:4px 0}#gsc-tcset .tcr:first-of-type{border-top:0}",
    "#gsc-tcset label{display:flex;align-items:center;gap:10px;padding:6px 0;font-size:14px;cursor:pointer;flex:1;min-width:0}#gsc-tcset label span{min-width:0;overflow-wrap:anywhere}",
    "#gsc-tcset .tcr button{flex-shrink:0;width:34px;height:34px;border:1px solid " + GOLD + ";border-radius:10px;background:#fff;color:" + GOLDD + ";font-weight:700;font-size:15px;cursor:pointer}#gsc-tcset .tcr button:disabled{opacity:.35;cursor:default}",
    "#gsc-tcset details>summary{list-style:none;cursor:pointer;display:flex;align-items:center;justify-content:space-between;gap:10px}#gsc-tcset details>summary::-webkit-details-marker{display:none}",
    "#gsc-tcset .tcc>summary::after,#gsc-tcset .tcs>summary::after{content:'▾';font-size:14px;color:" + SOFT + ";transition:transform .15s}#gsc-tcset details:not([open])>summary::after{transform:rotate(-90deg)}",
    "#gsc-tcset .tcc>summary h3{margin:0}#gsc-tcset .tcc>p{margin-top:6px}",
    "#gsc-tcset .tcs{border:1px solid " + LINE + ";border-radius:12px;padding:0 12px;margin-top:10px}#gsc-tcset .tcs>summary{padding:11px 0;font-weight:700;font-size:14.5px}#gsc-tcset .tcs>summary em{font-style:normal;font-weight:500;font-size:12px;color:" + SOFT + ";margin-left:auto}",
    "#gsc-tcset .tcs[open]>summary{border-bottom:1px solid " + LINE + "}#gsc-tcset .tcs .tcr:first-of-type{border-top:0}",
    "#gsc-tcset input{width:20px;height:20px;accent-color:" + GOLD + ";margin:0}",
    ".gsc-ovr{margin-top:6px;border:1px solid #DDD8CC;background:#fff;color:#555;border-radius:999px;padding:4px 12px;font:600 12.5px inherit;font-family:inherit;cursor:pointer}",
    ".gsc-ovr.on{background:" + INK + ";color:" + GOLD2 + ";border-color:" + GOLD + "}",
    ".gsc-save-row{display:flex;justify-content:flex-end;margin-top:14px}",
    ".gsc-save-row button{min-width:120px;min-height:44px;padding:10px 22px;border:0;border-radius:999px;background:linear-gradient(180deg,#E4CC96,#B8963F);color:#1B1B1B;font-weight:700;font-size:15px;font-family:inherit;box-shadow:0 1px 3px rgba(0,0,0,.25);cursor:pointer}",
    "@media print{#gsc-gp,#gsc-gpm,#gsc-pt,.gsc-save-row{display:none!important}}"
  ].join("\n");
  var st = mk("style", "gsc-gp-css"); st.textContent = CSS; document.head.appendChild(st);

  function draw() {
    var r = root(), te = tabsEl(), body = document.querySelector(".gx-body");
    var gp = document.getElementById("gsc-gp");
    if (isSM()) { smDraw(r, te, body); return; }
    var ok = te && body && !inBarToday() && GROUPS[r];
    document.documentElement.classList.toggle("gsc-gp-on", !!ok);
    if (SIMP) SIMP.before(ok && !setTo ? r : null);
    if (!ok) {
      setMode(false);
      if (gp) gp.remove(); closeMenuEl(); setPT(null);
      [].forEach.call(document.querySelectorAll(".gsc-gp-hide"), function (x) { x.classList.remove("gsc-gp-hide"); });
      return;
    }
    if (!te.classList.contains("gsc-gp-hide")) te.classList.add("gsc-gp-hide");
    if (setTo) { setMode(true); setDrawRow(te, settingsRowHTML(setTo)); closeMenuEl(); setPT(null); return; } // v169: mid-switch in Settings
    var groups = groupsFor(r, te);
    if (virt[r] && !groupOf(groups, virt[r])) virt[r] = null;
    // v192: tapping the bottom button opens whichever top button is first, not always the old default
    if (pendStart[r] && SIMP && groups.length) {
      pendStart[r] = 0;
      var g0 = groups[0], id0 = g0.items[0];
      if (id0 && groupOf(groups, SIMP.start[r]) !== g0) {
        if (VIRT[id0]) virt[r] = id0; else { goItem(r, te, id0); return; }
      }
    }
    var cur = curItem(r, te), cg = groupOf(groups, cur);
    setMode(cur === SETT[r] && !virt[r] && settingsMode);
    // v160: on a Settings tab → a "Settings" row to switch parts; off it → never land on Settings by accident
    if (cur === SETT[r] && !virt[r]) {
      if (SIMP) SIMP.before(null);
      if (!settingsMode) { var fg = groups[0], now2 = Date.now(); if (fg && (!draw.__leave || now2 - draw.__leave > 600)) { draw.__leave = now2; var pick0 = lastGet(r, fg.id); goItem(r, te, fg.items.indexOf(pick0) >= 0 ? pick0 : fg.items[0]); } return; }
      setDrawRow(te, settingsRowHTML(r)); closeMenuEl(); setPT(null); return;
    }
    if (!gp) { gp = mk("div", "gsc-gp"); gp.addEventListener("click", function (e) { var b = e.target.closest("button[data-g]"); if (b) { e.stopPropagation(); tapGroup(root(), tabsEl(), b.getAttribute("data-g")); return; } var s = e.target.closest("button[data-set]"); if (s) { e.stopPropagation(); goSettings(s.getAttribute("data-set")); } }); }
    if (gp.parentNode !== te.parentNode || gp.nextSibling !== te) te.parentNode.insertBefore(gp, te);
    var sim = simpOn(r);
    if (SIMP) SIMP.head(sim ? r : null, te, gp, cur, cg, groups);
    var h = groups.map(function (g) {
      var on = cg && cg.id === g.id, lab = esc(g.label);
      if (!sim && on && g.items.length > 1) lab += cur === "__today" ? " ▾" : " · " + esc(labelOf(te, cur)) + " ▾";
      return '<button type="button" class="gp' + (on ? " on" : "") + '" data-g="' + g.id + '">' + lab + "</button>";
    }).join("");
    if (gp.__h !== h) { gp.innerHTML = h; gp.__h = h; var onb = gp.querySelector("button.gp.on"); if (onb && gp.scrollWidth > gp.clientWidth) { var l = onb.offsetLeft - 10; if (l < gp.scrollLeft || onb.offsetLeft + onb.offsetWidth > gp.scrollLeft + gp.clientWidth) gp.scrollLeft = Math.max(0, l); } }
    // menu
    if (!sim && openMenu && cg && cg.items.length > 1) drawMenu(gp, te, r, cg, cur); else closeMenuEl();
    // part panels (Today / Farms)
    setPT(virt[r] ? { r: r, id: virt[r], te: te } : null);
  }
  function setMode(on) { var c = document.documentElement.classList; if (c.contains("gsc-setmode") !== on) c.toggle("gsc-setmode", on); }
  function setDrawRow(te, h) {
    var gp = document.getElementById("gsc-gp");
    if (!gp) { gp = mk("div", "gsc-gp"); gp.addEventListener("click", function (e) { var b = e.target.closest("button[data-g]"); if (b) { e.stopPropagation(); tapGroup(root(), tabsEl(), b.getAttribute("data-g")); return; } var s = e.target.closest("button[data-set]"); if (s) { e.stopPropagation(); goSettings(s.getAttribute("data-set")); } }); }
    if (gp.parentNode !== te.parentNode || gp.nextSibling !== te) te.parentNode.insertBefore(gp, te);
    if (gp.__h !== h) { gp.innerHTML = h; gp.__h = h; }
  }
  function settingsRowHTML(r) {
    var parts = [["showbarn", "Show Lambs"], ["herd", "Herd"], ["otherfarms", "Other Farms"]];
    return '<span class="gp-set">Settings</span>' + parts.map(function (p) { return '<button type="button" class="gp' + (p[0] === r ? " on" : "") + '" data-set="' + p[0] + '">' + p[1] + "</button>"; }).join("");
  }
  // v169: the other part opens on its first tab before its Settings tab can be tapped. Until Settings is up, the
  // page under the buttons is hidden and the Settings row + bottom bar stay put, so the roster never flashes by.
  var setTo = null, setRun = 0;
  function goSettings(part) {
    settingsMode = true; virt = {}; openMenu = false;
    var run = ++setRun, t0 = Date.now(), de = document.documentElement;
    var settle = function () {
      if (run !== setRun) return;
      setTo = null; window.__gscSetTo = null; paint(); if (N()) N().render();
      de.classList.remove("gsc-setsw");
    };
    var go = function () {
      if (run !== setRun) return;
      var te = tabsEl(), b = root() === part && te ? te.querySelector(':scope > button[data-tab="' + SETT[part] + '"]') : null;
      if (b && activeTab(te) === SETT[part]) { settle(); return; }
      if (b) b.click();
      if (Date.now() - t0 < (root() === part && !te ? 300 : 1000)) setTimeout(go, 16); else settle(); // no farm yet = no tabs to wait for
    };
    setTo = part; window.__gscSetTo = part;
    if (root() !== part && N()) { de.classList.add("gsc-setsw"); N().goRoot(part); }
    paint(); setTimeout(go, 0);
    try { window.scrollTo(0, 0); } catch (e) {}
  }
  window.gscGoSettings = goSettings;
  function closeMenuEl() { var m = document.getElementById("gsc-gpm"); if (m) m.remove(); }
  function drawMenu(gp, te, r, g, cur) {
    var m = document.getElementById("gsc-gpm");
    if (!m) { m = mk("div", "gsc-gpm"); m.addEventListener("click", function (e) { var b = e.target.closest("button[data-i]"); if (!b) return; e.stopPropagation(); goItem(root(), tabsEl(), b.getAttribute("data-i")); }); }
    if (m.parentNode !== document.body) document.body.appendChild(m);
    var on = gp.querySelector("button.gp.on"), rc = (on || gp).getBoundingClientRect();
    m.style.left = Math.max(8, rc.left) + "px"; m.style.top = (rc.bottom + 6) + "px";
    var h = '<div class="k">' + esc(g.label) + "</div>" + g.items.map(function (id) { return '<button type="button" data-i="' + esc(id) + '"' + (id === cur ? ' class="on"' : "") + "><b style=\"font-weight:600\">" + esc(labelOf(te, id)) + "</b><span>" + (id === cur ? "✓" : "") + "</span></button>"; }).join("");
    if (m.__h !== h) { m.innerHTML = h; m.__h = h; }
    // keep it on screen
    var rr = m.getBoundingClientRect(); if (rr.right > window.innerWidth - 8) m.style.left = Math.max(8, window.innerWidth - 8 - rr.width) + "px";
  }
  window.addEventListener("scroll", function () { if (openMenu) { openMenu = false; closeMenuEl(); schedule(); } }, true);
  document.addEventListener("click", function (e) { if (!openMenu) return; if (e.target.closest && (e.target.closest("#gsc-gpm") || e.target.closest("#gsc-gp"))) return; openMenu = false; closeMenuEl(); draw(); }, true);


  // ---------- showman phones (v147): their groups ARE the bottom bar ----------
  var SMICON = {
    today: '<rect x="4" y="5" width="16" height="16" rx="2"/><path d="M4 10h16M8 3v4M16 3v4"/>',
    lambs: '<circle cx="12" cy="11" r="6"/><path d="M8 19l1-3M16 19l-1-3"/>',
    data: '<path d="M4 20V10M10 20V4M16 20v-7M21 20H3"/>',
    shows: '<path d="M8 4h8v5a4 4 0 0 1-8 0zM12 13v4M8 20h8"/>',
    more: '<circle cx="6" cy="12" r="1.6"/><circle cx="12" cy="12" r="1.6"/><circle cx="18" cy="12" r="1.6"/>'
  };
  var SMCSS = [
    "html.gsc-sm #gsc-nav{display:none!important}",
    "html.gsc-sm .gx-tabs.gsc-gp-hide{display:none!important}",
    "html.gsc-sm body{padding-bottom:calc(92px + env(safe-area-inset-bottom))!important}",
    "#gsc-smbar{position:fixed;left:50%;transform:translateX(-50%);bottom:calc(10px + env(safe-area-inset-bottom));z-index:9980;width:calc(100vw - 20px);max-width:460px;box-sizing:border-box;background:" + INK + ";border:1px solid " + GOLD + ";border-radius:999px;padding:5px;display:flex;gap:2px;box-shadow:0 8px 24px rgba(0,0,0,.28)}",
    "#gsc-smbar button{flex:1 1 0;min-width:0;background:none;border:0;color:#8F8A7E;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:2px;padding:6px 0 5px;border-radius:999px;font:600 10px -apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif;cursor:pointer}",
    "#gsc-smbar button.on{background:" + GOLD + ";color:" + INK + ";flex-grow:1.35}",
    "#gsc-smbar svg{width:22px;height:22px;fill:none;stroke:currentColor;stroke-width:1.9;stroke-linecap:round;stroke-linejoin:round}",
    "@media print{#gsc-smbar{display:none!important}}"
  ].join("\n");
  function smDraw(r, te, body) {
    var de = document.documentElement;
    if (!de.classList.contains("gsc-sm")) { de.classList.add("gsc-sm"); var s2 = mk("style", "gsc-sm-css"); s2.textContent = SMCSS; document.head.appendChild(s2); }
    var bar = document.getElementById("gsc-smbar"), gp = document.getElementById("gsc-gp");
    if (!te || !body || r !== "showbarn") { if (bar) bar.style.display = "none"; return; }
    if (!te.classList.contains("gsc-gp-hide")) te.classList.add("gsc-gp-hide");
    de.classList.add("gsc-gp-on");
    var groups = groupsFor(r, te);
    if (virt[r] && !groupOf(groups, virt[r])) virt[r] = null;
    var cur = curItem(r, te), cg = groupOf(groups, cur);
    if (!bar) {
      bar = mk("nav", "gsc-smbar"); bar.setAttribute("aria-label", "Main");
      bar.addEventListener("click", function (e) {
        var b = e.target.closest("button[data-g]"); if (!b) return;
        var r2 = root(), te2 = tabsEl(), gs = groupsFor(r2, te2), g = gs.filter(function (x) { return x.id === b.getAttribute("data-g"); })[0]; if (!g) return;
        var last = lastGet("sm", g.id), pick = g.items.indexOf(last) >= 0 ? last : g.items[0];
        smGo(r2, te2, g.id, pick);
      });
      document.body.appendChild(bar);
    }
    bar.style.display = "";
    var bh = groups.map(function (g) { return '<button type="button" data-g="' + g.id + '"' + (cg && cg.id === g.id ? ' class="on"' : "") + '><svg viewBox="0 0 24 24" aria-hidden="true">' + (SMICON[g.id] || SMICON.more) + "</svg><span>" + esc(g.label) + "</span></button>"; }).join("");
    if (bar.__h !== bh) { bar.innerHTML = bh; bar.__h = bh; }
    // the group's own tabs as a pill row at the top (only when it has more than one)
    if (cg && cg.items.length > 1) {
      if (!gp) { gp = mk("div", "gsc-gp"); gp.addEventListener("click", function (e) { var b = e.target.closest("button[data-i]"); if (!b) return; var r2 = root(), te2 = tabsEl(), g2 = groupOf(groupsFor(r2, te2), b.getAttribute("data-i")); smGo(r2, te2, g2 ? g2.id : "", b.getAttribute("data-i")); }); }
      if (gp.parentNode !== te.parentNode || gp.nextSibling !== te) te.parentNode.insertBefore(gp, te);
      var h = cg.items.map(function (id) { return '<button type="button" class="gp' + (id === cur ? " on" : "") + '" data-i="' + esc(id) + '">' + esc(id === "__today" ? "Summary" : labelOf(te, id)) + "</button>"; }).join("");
      if (gp.__h !== h) { gp.innerHTML = h; gp.__h = h; }
    } else if (gp) gp.remove();
    if (virt[r] === "__today") smToday(te); else setPT(null);
    smLambs(te, virt[r] ? null : cur);
  }
  // v184: the showman's Lambs tab in the Lamb-first look (read only; tapping a lamb opens its View pop-up)
  function smLambs(te, cur) {
    var de = document.documentElement, box = document.getElementById("gsc-smlf"), n = N();
    if (cur !== "roster" || !n || !te) { de.classList.remove("gsc-smlf"); if (box) box.remove(); return; }
    var host = te.parentNode;
    if (!box) {
      box = mk("div", "gsc-smlf"); box.setAttribute("data-gsc-noview", "");
      box.addEventListener("click", function (e) {
        var b = e.target.closest("[data-smlamb]"); if (!b) return;
        var nm = b.getAttribute("data-smlamb"), k = +b.getAttribute("data-k") || 0, hits = [];
        [].forEach.call(document.querySelectorAll(".gx-body table tr"), function (tr) {
          if (tr.querySelector("td.gx-act") && [].some.call(tr.querySelectorAll("td:not(.gx-act)"), function (c) { var t = String(c.textContent || "").trim(); return t === nm || t.indexOf(nm + " ") === 0 || t.indexOf(nm + "\n") === 0; })) hits.push(tr);
        });
        var tr = hits[k] || hits[0], ed = tr && [].filter.call(tr.querySelectorAll("td.gx-act button"), function (x) { return /^\s*(view|edit)\s*$/i.test(x.textContent || ""); });
        var pick = ed && (ed.filter(function (x) { return /edit/i.test(x.textContent); })[0] || ed[0]);
        if (pick && window.gscOpenView) window.gscOpenView(pick);
      });
    }
    if (box.parentNode !== host || box.previousSibling !== te) host.insertBefore(box, te.nextSibling);
    de.classList.add("gsc-smlf");
    var y = n.curYear(), d = n.yearData(y), all = (d.sheep || []).filter(Boolean), rt = lsGet("__smroot") || {}, pm = rt.perms || {};
    var showW = !(pm.weights === "hidden" && pm.weighday === "hidden") && !!(pm.weights || pm.weighday);
    var who = "My lambs", seen = {}, many = function (c) { return c + " lamb" + (c === 1 ? "" : "s"); };
    var md = function (v) { var t = n.dnum(v); if (t == null) return v || ""; var dt = new Date(t); return n.MON[dt.getMonth()] + " " + dt.getDate(); };
    var vw = rt.view || null; // v203: picked by the owner in Settings > Showmen > What Showmen See
    if (vw) all = all.filter(function (s) { return !smParts(s, vw, [], null, false).hide; });
    var rows = all.map(function (s) {
      var nm = n.sheepName(s), k = seen[nm] || 0; seen[nm] = k + 1;
      var w = showW ? n.wts(d, s.id) : [], lw = w[w.length - 1], a = showW ? n.adg(w) : null, out = s.inBarn === false || s.inBarn === "false";
      if (vw) {
        var P = smParts(s, vw, w, a, showW);
        return smRow(nm, k, P);
      }
      var sub = [showW ? (lw ? "Weighed " + md(lw.date) : "No weights yet") : "", out ? "not active" : ""].filter(Boolean).join(", ");
      return smRow(nm, k, { sub: sub, big: showW ? (lw ? lw.w + " lb" : "\u2014") : "", small: a != null ? (a >= 0 ? "+" : "") + a.toFixed(2) + " a day" : "" });
    }).join("");
    var h = '<div class="sl-sec"><b>' + esc(who) + "</b><span>" + many(all.length) + "</span></div>" +
      '<div class="sl-card">' + (rows || '<div class="sl-note">No lambs yet.</div>') + "</div>";
    if (box.__h !== h) { box.innerHTML = h; box.__h = h; }
  }
  // v203: My Lambs rows on showman phones follow Settings > Showmen > What Showmen See (view = those choices; w = weights, a = ADG)
  // v208: measure text so each value stays on one line (no wrapping inside a cell)
  var gtwC = null;
  function textW(t, font) { try { gtwC = gtwC || document.createElement("canvas").getContext("2d"); gtwC.font = font; return Math.ceil(gtwC.measureText(String(t || "")).width) + 2; } catch (e) { return String(t || "").length * 8; } }
  window.gscTextW = textW;
  // v208: showman row: name and the top fields on one line; whatever doesn't fit goes to the line under the name
  function smRow(nm, k, P) {
    var vw = Math.min(window.innerWidth || 390, 700), avail = vw - 20 - 32 - 24, F = '"GSC Inter", -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif';
    var top = [P.big, P.small].filter(Boolean), sub = P.sub ? [P.sub] : [], nameW = Math.min(textW(nm, "600 17px " + F), 150);
    var used = function () { return nameW + top.reduce(function (t, x, i) { return t + 14 + textW(x, (i ? "400 " : "700 ") + "15px " + F); }, 0); };
    while (top.length && used() > avail) sub.unshift(top.pop());
    return '<button type="button" class="sl-row smx" data-smlamb="' + esc(nm) + '" data-k="' + k + '"><span class="l"><span class="t1"><b>' + esc(nm) + "</b>" +
      top.map(function (x, i) { return '<span class="v' + (i ? "" : " big") + '">' + esc(x) + "</span>"; }).join("") + "</span>" +
      (sub.length ? "<small>" + sub.join(", ").split(", ").map(function (x) { return "<i>" + esc(x) + "</i>"; }).join(", ") + "</small>" : "") + '</span><i class="sl-ch" aria-hidden="true">›</i></button>';
  }
  window.gscSMRow = smRow;
  function smParts(s, view, w, a, showW) {
    var n = N(), d0 = { date: 1, active: 1, breed: 0, tag: 0, breeder: 0, sd: 0, sex: 0, age: 0, weight: 1, adg: 1, hideout: 0 }, o = Object.assign(d0, view || {});
    var list = function (arr, dflt) { arr = Array.isArray(arr) ? arr.filter(function (k) { return dflt.indexOf(k) >= 0; }) : []; dflt.forEach(function (k) { if (arr.indexOf(k) < 0) arr.push(k); }); return arr; };
    var md = function (v) { var t = n.dnum(v); if (t == null) return v || ""; var dt = new Date(t); return n.MON[dt.getMonth()] + " " + dt.getDate(); };
    var many = function (c, word) { return c + " " + word + (c === 1 ? "" : "s"); };
    var lw = w[w.length - 1], out = s.inBarn === false || s.inBarn === "false";
    var sire = String(s.sire || "").trim(), dam = String(s.dam || "").trim(), sd = sire && dam ? sire + " x " + dam : sire ? sire + " x ?" : dam ? "? x " + dam : "";
    var tg = s.tag || s.scrapie || s.rEar || s.lEar || "", bd = n.dnum(s.dob || s.birthdate), mo = bd == null ? null : Math.floor((Date.now() - bd) / 2629800000);
    var V = { date: showW ? (lw ? "Weighed " + md(lw.date) : "No weights yet") : "", breed: s.breed || "", tag: tg ? "Tag " + tg : "", breeder: s.breeder ? "Bred by " + s.breeder : "", sd: sd, sex: s.sex || "", age: mo != null && mo >= 0 ? (mo < 24 ? many(mo, "month") : many(Math.floor(mo / 12), "year")) : "", active: out ? "not active" : "" };
    var sub = list(o.order, ["date", "breed", "tag", "breeder", "sd", "sex", "age", "active"]).filter(function (k) { return o[k]; }).map(function (k) { return V[k]; }).filter(Boolean).join(", ");
    var R = { weight: showW ? (lw ? lw.w + " lb" : "\u2014") : "", adg: showW && a != null ? (a >= 0 ? "+" : "") + a.toFixed(2) + " a day" : "" }, rr = list(o.rorder, ["weight", "adg"]).filter(function (k) { return o[k] && R[k]; });
    if (Array.isArray(o.seq) && o.seq.indexOf("__u") >= 0 && window.gxDivSplit) { // v206: one order; fields above the "Under the name" line go on the right (2 fit), the rest under the name
      var A = Object.assign({}, V, R);
      var sp = window.gxDivSplit(window.gxDivAll(o.seq, ["date", "breed", "tag", "breeder", "sd", "sex", "age", "active", "weight", "adg"], []), o, A, 2);
      return { sub: sp.sub.filter(function (k) { return !(k === "weight" && !lw); }).map(function (k) { return k === "adg" ? "ADG " + A[k].replace(" a day", "") : A[k]; }).join(", "), big: sp.top[0] ? A[sp.top[0]] : "", small: sp.top[1] ? A[sp.top[1]] : "", hide: !!(o.hideout && out) };
    }
    return { sub: sub, big: rr[0] ? R[rr[0]] : "", small: rr[1] ? R[rr[1]] : "", hide: !!(o.hideout && out) };
  }
  window.gscSMParts = smParts;
  function smGo(r, te, gid, id) {
    if (gid) lastSet("sm", gid, id);
    if (id === "__today") { virt[r] = "__today"; draw(); try { window.scrollTo(0, 0); } catch (e) {} return; }
    virt[r] = null; setPT(null);
    var b = te && te.querySelector(':scope > button[data-tab="' + id + '"]'); if (b) b.click();
    setTimeout(draw, 30); try { window.scrollTo(0, 0); } catch (e) {}
  }
  function smToday(te) {
    var n = N(); if (!n) return;
    var de = document.documentElement; de.classList.add("gsc-pt");
    var host = te.parentNode, box = document.getElementById("gsc-pt");
    if (!box) { box = mk("div", "gsc-pt"); box.addEventListener("click", function (e) { var t = e.target.closest("[data-smgo]"); if (!t) return; var r2 = root(), te2 = tabsEl(), id = t.getAttribute("data-smgo"), g = groupOf(groupsFor(r2, te2), id); smGo(r2, te2, g ? g.id : "", id); }); }
    if (box.parentNode !== host) host.insertBefore(box, te.nextSibling);
    var y = n.curYear(), d = n.yearData(y), now = new Date(), t0v = n.today0();
    var lambs = n.barnSheep(d), due = n.dueList(y, d), nx = n.nextShow(y, d);
    var sm = window.__gscShowman || {}, who = sm.name || sm.showman || "";
    var h = '<div class="gt-day">' + "<span>" + n.DOW[now.getDay()] + ", " + n.MON[now.getMonth()] + " " + now.getDate() + "</span>" + n.yrTag(y) + '</div><div class="gt-ttl">Summary' + (who ? " · " + esc(who) : "") + "</div>";
    if (nx) { var dd = Math.round((n.dnum(nx.date) - t0v) / DAY); h += '<button type="button" class="gt-show" data-smgo="calendar"><div class="d"><b>' + dd + "</b><small>" + (dd === 1 ? "day" : "days") + '</small></div><div class="k">Next show</div><div class="n">' + esc(nx.name || "Show") + '</div><div class="s">' + n.fmtD(nx.date) + "</div></button>"; }
    else h += '<button type="button" class="gt-show" data-smgo="calendar"><div class="k">Next show</div><div class="n">Nothing on the calendar</div></button>';
    h += '<div class="gt-tiles"><button type="button" class="gt-tile" data-smgo="weights"><div class="k">Weigh-ins due</div><div class="v">' + due.length + '</div><div class="s">' + (due.length ? esc(due.slice(0, 3).map(function (x) { return n.sheepName(x.s); }).join(", ")) : "All weighed") + "</div></button></div>";
    h += '<div class="gt-h">My lambs</div>';
    var exAll = (lsGet("__smbase:" + y) || {}).exercise || {};
    if (!lambs.length) h += '<div class="gt-empty">No lambs yet.</div>';
    lambs.forEach(function (s) {
      var w = n.wts(d, s.id), lw = w[w.length - 1], a = n.adg(w), tw = num(s.targetWeight), tg = lw && tw != null ? tw - lw.w : null;
      var fl = ((d.feedLog || {})[s.id] || []).slice().sort(function (p, q) { return String(p.date).localeCompare(String(q.date)); }).pop();
      var feed = fl ? (fl.lines || []).map(function (l) { return (l.product && window.gscFeedShort ? window.gscFeedShort(l.product) : l.product) || l.type; }).filter(Boolean).join(", ") : "";
      var ex = (exAll[s.id] || []).slice().sort(function (p, q) { return String(p.date).localeCompare(String(q.date)) || (p.ts || 0) - (q.ts || 0); }).pop();
      var exs = ex ? (ex.lines || []).map(function (l) { return l.type; }).filter(Boolean).join(", ") : "";
      h += '<div class="gt-card" data-smgo="weights"><div style="display:flex;justify-content:space-between;gap:10px;align-items:baseline"><b style="font-size:16px;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap">' + esc(n.sheepName(s)) + '</b><span style="font-weight:700;white-space:nowrap">' + (lw ? lw.w + " lb" : "—") + "</span></div>" +
        '<div style="font-size:13px;color:' + SOFT + ';margin-top:3px">ADG ' + (a == null ? "—" : a.toFixed(2)) + (tg == null ? "" : " · " + (tg > 0 ? tg.toFixed(1) + " lb to target" : tg === 0 ? "at target" : (-tg).toFixed(1) + " lb over target")) + "</div>" +
        '<div style="font-size:13px;margin-top:6px"><span class="k">Feed</span> ' + esc(feed || "Not set") + "</div>" +
        '<div style="font-size:13px;margin-top:2px"><span class="k">Exercise</span> ' + esc(exs || "Not set") + "</div></div>";
    });
    if (box.__h !== h) { box.innerHTML = h; box.__h = h; }
  }
  // ---------- Today snapshot switches ----------
  var TC_K = "sheepwrld:todaycards";
  var TC = {
    sl: [["next", "Next show"], ["due", "Weigh-ins due"], ["adg", "Group ADG"], ["offpace", "Lambs off pace for target weight"], ["shows3", "Upcoming shows (next 3)"], ["gainers", "Top 3 gainers this week"], ["lost", "Lambs that lost weight"], ["recent", "Recent activity (last 30 days)"], ["weekly", "Weekly Report"], ["smpend", "Showmen entries waiting for approval"]],
    farms: [["sales", "Upcoming sales (Travels, next 60 days)"]],
    herd: [["due", "Ewes due to lamb"], ["births", "Recent births (last 30 days)"], ["tally", "Lambing tally this year (born, alive, M/F)"], ["sold", "Lambs sold this year + total $"], ["unsold", "Unsold lambs born this year"], ["open", "Ewes open / not bred this season"], ["recentwins", "Recent wins (last 30 days)"], ["bestwins", "Best wins (Grand, Reserve, Top 5 Overall)"]]
  };
  function tcOn(part, k) { var c = lsGet(TC_K) || {}; return !(c[part] && c[part][k] === false); }
  // v149: order picked in Settings (↑↓); anything new goes at the end
  function tcOrder(part) {
    var c = lsGet(TC_K) || {}, o = ((c.order || {})[part] || []).slice(), all = TC[part].map(function (x) { return x[0]; });
    o = o.filter(function (k) { return all.indexOf(k) >= 0; });
    all.forEach(function (k) { if (o.indexOf(k) < 0) o.push(k); });
    return o;
  }
  function tcMove(part, k, dir) {
    var o = tcOrder(part), i = o.indexOf(k), j = i + dir; if (i < 0 || j < 0 || j >= o.length) return;
    var t = o[i]; o[i] = o[j]; o[j] = t;
    var c = lsGet(TC_K) || {}; c.order = c.order || {}; c.order[part] = o; lsSet(TC_K, c);
  }
  // lay out cards in order; tiles that sit next to each other share a 2-across row
  function layout(items) {
    var h = "", run = [];
    var flush = function () { if (!run.length) return; h += '<div class="gt-tiles">' + run.join("") + "</div>"; run = []; };
    items.forEach(function (it) { if (!it || !it.html || /class="gt-empty"/.test(it.html)) return; if (it.tile) run.push(it.html); else { flush(); h += it.html; } });
    flush(); return h;
  }
  window.gscTodayOn = tcOn;

  // ---------- data for snapshots ----------
  function num(v) { var n = parseFloat(String(v == null ? "" : v).replace(/[^0-9.\-]/g, "")); return isFinite(n) ? n : null; }
  function dnum(s) { return N() ? N().dnum(s) : null; }
  function herd() { return lsGet("sheepwrld:herd") || {}; }
  var DAY = 864e5;
  function t0() { return N() ? N().today0() : Date.now(); }
  function fmtD(s) { return N() ? N().fmtD(s) : s; }
  function showDates() {
    // show name -> date, from every Show Lambs year (herd results have no date of their own)
    var out = {}, yrs = lsGet("sheepwrld:years") || [];
    yrs.forEach(function (y) { var d = lsGet("sheepwrld:showbarn:" + y) || {}; (d.shows || []).forEach(function (s) { if (s && s.name && s.date) out[String(s.name).trim().toLowerCase()] = s.date; }); });
    var ev = lsGet("sheepwrld:events") || {}; Object.keys(ev).forEach(function (y) { (ev[y] || []).forEach(function (e) { if (e && e.name && e.date && !out[String(e.name).trim().toLowerCase()]) out[String(e.name).trim().toLowerCase()] = e.date; }); });
    return out;
  }
  function rankOf(p) {
    p = String(p || "").toLowerCase();
    if (/\bgrand\b|\bsupreme\b/.test(p)) return 1;
    if (/\breserve\b/.test(p)) return 2;
    var m = /(\d+)\s*(st|nd|rd|th)?\s+overall/.exec(p); if (m && +m[1] <= 5) return 2 + +m[1];
    return 0;
  }
  function lambName(L, id) { var l = (L || []).filter(function (x) { return x.id === id; })[0]; return l ? (l.tag || l.name || "Lamb") + (l.dam ? " · out of " + l.dam : "") : "Lamb"; }
  function herdSnaps() {
    var H = herd(), now = t0(), out = {}, yr = new Date().getFullYear();
    out.due = (H.breeding || []).filter(function (b) { var t = dnum(b.expectedLambing); return t != null && !b.actualLambing && t >= now - 7 * DAY && t <= now + 45 * DAY; })
      .sort(function (a, b) { return dnum(a.expectedLambing) - dnum(b.expectedLambing); });
    out.births = (H.lambing || []).filter(function (l) { var t = dnum(l.dob); return t != null && t <= now + DAY && t >= now - 30 * DAY; });
    var sd = showDates(), res = (H.herdShowResults || []).map(function (r) { return Object.assign({ _d: sd[String(r.showName || "").trim().toLowerCase()] || r.date || "" }, r); });
    out.recentwins = res.filter(function (r) { var t = dnum(r._d); return r.placing && t != null && t <= now + DAY && t >= now - 30 * DAY; }).sort(function (a, b) { return dnum(b._d) - dnum(a._d); });
    out.bestwins = res.filter(function (r) { return rankOf(r.placing) > 0; }).sort(function (a, b) { return rankOf(a.placing) - rankOf(b.placing) || (dnum(b._d) || 0) - (dnum(a._d) || 0); }).slice(0, 5);
    out.L = H.lambing || [];
    // this lambing year = lambs born this calendar year
    var yearOf = function (s) { var t = dnum(s); return t == null ? null : new Date(t).getFullYear(); };
    var lambed = (H.breeding || []).filter(function (b) { return yearOf(b.actualLambing) === yr; });
    var sum = function (k) { return lambed.reduce(function (a, b) { return a + (num(b[k]) || 0); }, 0); };
    out.tally = { ewes: lambed.length, born: sum("carriedToTerm"), alive: sum("bornAlive"), m: sum("males"), f: sum("females") };
    var mine = out.L.filter(function (l) { return yearOf(l.dob) === yr; });
    var isSold = function (l) { return !!(String(l.soldTo || "").trim() || num(l.price)); };
    out.sold = mine.filter(isSold); out.soldTotal = out.sold.reduce(function (a, l) { return a + (num(l.price) || 0); }, 0);
    out.unsold = mine.filter(function (l) { return !isSold(l); });
    var bred = {}; (H.breeding || []).forEach(function (b) { var t = dnum(b.breedingDate); if (t != null && t >= now - 300 * DAY) [b.ewe, b.eweTag].forEach(function (k) { k = String(k || "").trim().toLowerCase(); if (k) bred[k] = 1; }); });
    var isBred = function (s) { return [s.name, s.rEar, s.lEar].some(function (k) { k = String(k || "").trim().toLowerCase(); return k && bred[k]; }); };
    out.open = (H.herdSheep || []).filter(function (s) { return /^ewe/i.test(s.sex || "Ewe") && s.active !== false && !isBred(s); });
    return out;
  }
  var isMale = function (l) { return /^(male|ram|wether|buck)/i.test(l.sex || ""); };
  function herdCards() {
    var s = herdSnaps(), names = function (arr, f, n) { n = n || 3; return arr.slice(0, n).map(f).join(", ") + (arr.length > n ? " +" + (arr.length - n) : ""); };
    var tile = function (go, k, v, sub) { return { tile: true, html: '<button type="button" class="gt-tile" data-hgo="' + go + '"><div class="k">' + k + '</div><div class="v">' + v + '</div><div class="s">' + sub + "</div></button>" }; };
    var list = function (title, arr, empty) {
      var h = '<div class="gt-h">' + title + "</div>";
      if (!arr.length) return { html: h + '<div class="gt-empty">' + empty + "</div>" };
      arr.forEach(function (r) { h += '<div class="gt-li" data-hgo="results"><div class="t"><b>' + esc(r.placing) + " · " + esc(lambName(s.L, r.lambId)) + "</b><small>" + esc(r.showName || "Show") + (r.showedAs ? " · " + esc(r.showedAs) : "") + '</small></div><div class="r">' + (r._d ? fmtD(r._d) : "") + "</div></div>"; });
      return { html: h };
    };
    var m = s.births.filter(isMale).length, um = s.unsold.filter(isMale).length, t = s.tally;
    return {
      due: tile("lambing", "Ewes due to lamb", s.due.length, s.due.length ? esc(names(s.due, function (b) { return b.ewe || b.eweTag; })) + " · first " + fmtD(s.due[0].expectedLambing) : "None in the next 45 days"),
      births: tile("lambing", "Born last 30 days", s.births.length, s.births.length ? m + " male · " + (s.births.length - m) + " female" : "No new lambs"),
      tally: tile("breeding", "Lambing " + new Date().getFullYear(), t.born, t.ewes ? t.alive + " alive · " + t.m + " M · " + t.f + " F · " + t.ewes + (t.ewes === 1 ? " ewe" : " ewes") : "No ewes lambed yet"),
      sold: tile("lambroster", "Sold this year", s.sold.length, s.sold.length ? "$" + Math.round(s.soldTotal).toLocaleString() + " total" : "None sold yet"),
      unsold: tile("lambroster", "Unsold lambs", s.unsold.length, s.unsold.length ? um + " male · " + (s.unsold.length - um) + " female" : "All sold"),
      open: tile("roster", "Ewes open", s.open.length, s.open.length ? esc(names(s.open, function (e) { return e.name || e.rEar || e.lEar; })) : "Every ewe has a breeding"),
      recentwins: list("Recent wins", s.recentwins.slice(0, 5), "No results in the last 30 days."),
      bestwins: list("Best wins", s.bestwins, "No Grand, Reserve or Top 5 Overall yet. Tap Overall next to a placing to mark one.")
    };
  }
  function herdHTML(withHead, skip) {
    var C = herdCards(), items = tcOrder("herd").filter(function (k) { return tcOn("herd", k) && !(skip && skip.herd[k]); }).map(function (k) { return C[k]; });
    var h = withHead ? '<div class="gt-sec">Herd</div>' : "";
    var b = items.length ? layout(items) : ""; if (withHead) return b ? h + b : ""; return h + (b || '<div class="gt-empty">' + (items.length ? "Nothing to show yet." : "All Herd snapshots are turned off in Herd Settings.") + "</div>");
  }
  // ---------- new Show Lambs snapshots ----------
  function slExtraCards(y, d) {
    var n = N(), lambs = n.barnSheep(d), now = t0(), out = {};
    var link = function (go, title, rows, empty) {
      var h = '<div class="gt-h">' + title + "</div>";
      if (!rows.length) return { html: h + '<div class="gt-empty">' + empty + "</div>" };
      rows.forEach(function (r) { h += '<div class="gt-li" data-sgo="' + go + '"><div class="t"><b>' + esc(r[0]) + "</b><small>" + esc(r[1]) + '</small></div><div class="r">' + esc(r[2] || "") + "</div></div>"; });
      return { html: h };
    };
    // off pace: still gaining slower than needed to make target by the target date
    var off = [];
    lambs.forEach(function (s) {
      var w = n.wts(d, s.id), lw = w[w.length - 1], pw = w[w.length - 2], tw = num(s.targetWeight), td = dnum(s.targetDate);
      if (!lw || tw == null || td == null) return;
      var days = Math.round((td - lw.t) / DAY), togo = tw - lw.w; if (days <= 0 || togo <= 0) return;
      var need = togo / days, rec = pw && lw.t > pw.t ? (lw.w - pw.w) / ((lw.t - pw.t) / DAY) : null;
      if (rec == null || rec < need) off.push([n.sheepName(s), "Needs " + need.toFixed(2) + " lb/day · gaining " + (rec == null ? "—" : rec.toFixed(2)), togo.toFixed(1) + " lb to go"]);
    });
    out.offpace = link("weights", "Off pace for target weight", off, "Every lamb with a target is on pace.");
    // next 3 shows
    var sh = (d.shows || []).filter(function (x) { var t = dnum(x.date); return t != null && t >= now; }).sort(function (a, b) { return dnum(a.date) - dnum(b.date); }).slice(0, 3);
    out.shows3 = link("calendar", "Upcoming shows", sh.map(function (x) { var dd = Math.round((dnum(x.date) - now) / DAY); return [x.name || "Show", fmtD(x.date) + (x.city ? " · " + x.city : ""), dd === 0 ? "today" : dd + (dd === 1 ? " day" : " days")]; }), "Nothing on the calendar.");
    // this week's gain (Sun–Sat) against the weight before the week
    var dt = new Date(now); var ws = now - dt.getDay() * DAY, gains = [], lost = [];
    lambs.forEach(function (s) {
      var w = n.wts(d, s.id), inW = w.filter(function (p) { return p.t >= ws - DAY / 2; }), before = w.filter(function (p) { return p.t < ws - DAY / 2; });
      if (inW.length && before.length) { var g = inW[inW.length - 1].w - before[before.length - 1].w; gains.push([s, g, inW[inW.length - 1].w]); }
      var lw = w[w.length - 1], pw = w[w.length - 2];
      if (lw && pw && lw.w < pw.w && now - lw.t <= 14 * DAY) lost.push([n.sheepName(s), "Down " + (pw.w - lw.w).toFixed(1) + " lb since " + fmtD(pw.date), lw.w + " lb"]);
    });
    gains.sort(function (a, b) { return b[1] - a[1]; });
    out.gainers = link("weights", "Top gainers this week", gains.filter(function (g) { return g[1] > 0; }).slice(0, 3).map(function (g) { return [n.sheepName(g[0]), "+" + g[1].toFixed(1) + " lb this week", g[2] + " lb"]; }), "No gains logged this week yet.");
    out.lost = link("weights", "Lost weight", lost, "No lamb lost weight at its last weigh-in (last 14 days).");
    // v202: showman entries waiting for your approval (owner phones that have showman codes)
    var smc = (lsGet("sheepwrld:showman") || {}).codes || {};
    if (!window.__gscShowman && Object.keys(smc).length) {
      var sp = lsGet("sheepwrld:showmanpending") || [], who = {};
      sp.forEach(function (x) { if (x && x.label) who[x.label] = 1; });
      var wn = Object.keys(who), ws = wn.slice(0, 2).join(", ") + (wn.length > 2 ? " +" + (wn.length - 2) : "");
      out.smpend = { tile: true, html: '<button type="button" class="gt-tile" data-smpend="1"><div class="k">Showmen waiting for approval</div><div class="v">' + sp.length + '</div><div class="s">' + (sp.length ? "From " + esc(ws) + " · tap to review" : "All caught up") + "</div></button>" };
    }
    return out;
  }
  // body of the bottom-bar Today (and Show Lambs Today): every part, in the order picked
  var bodyMode = "all";
  window.gscTodayBody = function (C, ctx, skip) { // skip: cards simple.js already shows at the top of Today
    var X = slExtraCards(ctx.y, ctx.d), W = weeklyHTML();
    var map = { next: C.next ? { html: C.next } : null, due: { tile: true, html: C.due }, adg: { tile: true, html: C.adg }, recent: { html: C.recent }, weekly: W ? { html: W } : null };
    Object.keys(X).forEach(function (k) { map[k] = X[k]; });
    var items = tcOrder("sl").filter(function (k) { return tcOn("sl", k) && !(skip && skip.sl[k]); }).map(function (k) { return map[k]; });
    // v166: a section with nothing in it stays off the screen
    var b = items.length ? layout(items) : "", h = b ? (bodyMode === "all" ? '<div class="gt-sec" style="border-top:0;margin-top:4px;padding-top:0">Show Lambs</div>' : "") + b : "";
    if (!b && bodyMode !== "all") h = '<div class="gt-empty">' + (items.length ? "Nothing to show yet." : "All Show Lambs snapshots are turned off in Show Lambs Settings.") + "</div>";
    if (bodyMode === "all") { var fh = farmsHTML(false), ss = salesSoonHTML(); h += herdHTML(true, skip) + (ss ? fh.replace('<div class="gt-sec">Other Farms</div>', '<div class="gt-sec">Other Farms</div>' + ss) : fh); if (ss && !fh) h += '<div class="gt-sec">Other Farms</div>' + ss; if (!h && !skip) h = '<div class="gt-empty">Nothing to show yet. Add lambs or a show and it will show up here.</div>'; }
    return h;
  };
  function weeklyHTML() {
    if (!N()) return "";
    var n = N(), y = n.curYear(), d = n.yearData(y), now = new Date(); now.setHours(12, 0, 0, 0);
    var ws = new Date(now.getTime() - now.getDay() * DAY), we = new Date(ws.getTime() + 6 * DAY), iso = function (x) { return x.getFullYear() + "-" + String(x.getMonth() + 1).padStart(2, "0") + "-" + String(x.getDate()).padStart(2, "0"); };
    var a = iso(ws), b = iso(we), lambs = n.barnSheep(d), weighed = 0, gains = [], flags = 0;
    lambs.forEach(function (s) {
      var w = n.wts(d, s.id), inW = w.filter(function (p) { return p.date >= a && p.date <= b; }), before = w.filter(function (p) { return p.date < a; });
      if (inW.length) { weighed++; var last = inW[inW.length - 1], prev = before[before.length - 1]; if (prev) { var g = last.w - prev.w; gains.push(g); if (g < 0) flags++; } }
      else if (!(window.gscWeighOff && window.gscWeighOff(y, s.id))) { var l = w[w.length - 1]; if (!l || (now.getTime() - l.t) / DAY >= 10) flags++; }
    });
    if (!lambs.length) return "";
    var avg = gains.length ? gains.reduce(function (p, c) { return p + c; }, 0) / gains.length : null;
    return '<div class="gt-card" data-sgo="weekly"><div style="display:flex;justify-content:space-between;align-items:center"><span class="k">Weekly Report · ' + fmtD(a) + "–" + fmtD(b) + '</span><span style="font-size:12.5px;font-weight:700;color:' + GOLDD + '">Open ›</span></div>' +
      '<div class="gt-tiles" style="margin-top:8px"><div><div class="s" style="font-size:12px;color:' + SOFT + '">Lambs weighed</div><div style="font-weight:700;font-size:20px">' + weighed + " of " + lambs.length + '</div></div><div><div class="s" style="font-size:12px;color:' + SOFT + '">Avg gain · Needs attention</div><div style="font-weight:700;font-size:20px">' + (avg == null ? "—" : (avg >= 0 ? "+" : "") + avg.toFixed(1) + " lb") + " · " + flags + "</div></div></div></div>";
  }
  function farmsHTML(full) {
    var list = lsGet("sheepwrld:otherfarms") || [], cur = "";
    try { cur = JSON.parse(localStorage.getItem("gsc:gx:ofcur") || '""'); } catch (e) {}
    var h = full ? '<div class="gt-ttl">Farms</div>' : '<div class="gt-sec">Other Farms</div>';
    if (!list.length && !full) return "";
    if (!list.length) return h + '<div class="gt-empty">No farms yet.</div>' + (full ? '<button type="button" class="gt-farm" data-fadd="1"><b>+ Add Farm</b></button>' : "");
    list.forEach(function (f) {
      var dd = lsGet("sheepwrld:of:" + f.id) || {}, n = (dd.roster || dd.lambs || []).length;
      h += '<button type="button" class="gt-farm" data-farm="' + esc(f.id) + '">' + (dd.logo ? '<img alt="" src="' + esc(dd.logo) + '">' : "") + "<b>" + esc(f.name || "Unnamed farm") + "</b>" + (f.id === cur && full ? '<span style="color:' + GOLDD + ';font-weight:700;font-size:13px">Open</span>' : '<span style="color:' + GOLDD + ';font-size:18px">›</span>') + "</button>";
    });
    if (full) h += '<button type="button" class="gt-farm" data-fadd="1" style="justify-content:center"><b style="flex:0 1 auto;color:' + GOLDD + '">+ Add Farm</b></button>';
    return h;
  }
  // extra sections on the bottom-bar Today (navbar.js calls these)


  // ---------- v160: Travels (Other Farms) — farms to visit, not tied to any one farm ----------
  var TRV_K = "sheepwrld:travels", TRV_SORT = "gx:trvsort";
  var VIA = ["Online", "On-farm", "Private treaty", "Consignment"], SALE_T = ["Online", "On-farm", "Consignment", "Private treaty", "Other"];
  function trvAll() { var a = lsGet(TRV_K); return Array.isArray(a) ? a : []; }
  function trvSave(a) { lsSet(TRV_K, a); var b = document.getElementById("gsc-pt"); if (b) b.__h = ""; schedule(); }
  function trvSort() { return localStorage.getItem(TRV_SORT) || "next"; }
  function isoToday() { var x = new Date(); return x.getFullYear() + "-" + String(x.getMonth() + 1).padStart(2, "0") + "-" + String(x.getDate()).padStart(2, "0"); }
  function nextSale(e) { var t = isoToday(); return (e.sales || []).filter(function (s) { return s.date && s.date >= t; }).sort(function (a, b) { return a.date.localeCompare(b.date); })[0] || null; }
  function miles(a, b) { if (a.lat == null || b.lat == null) return null; var R = 3958.8, r = Math.PI / 180, dl = (b.lat - a.lat) * r, dn = (b.lon - a.lon) * r, x = Math.sin(dl / 2) * Math.sin(dl / 2) + Math.cos(a.lat * r) * Math.cos(b.lat * r) * Math.sin(dn / 2) * Math.sin(dn / 2); return 2 * R * Math.asin(Math.sqrt(x)); }
  function stateOf(e) { if (e.state) return e.state; var m = /,\s*([A-Za-z]{2})\b[^,]*$/.exec(String(e.address || "")); return m ? m[1].toUpperCase() : ""; }
  var NEAR = 60;
  function clusters(list) {
    var geo = list.filter(function (e) { return e.lat != null; }), left = geo.slice(), out = [];
    while (left.length) {
      var seed = left.shift(), grp = [seed], grew = true;
      while (grew) { grew = false; for (var i = left.length - 1; i >= 0; i--) { if (grp.some(function (g) { var m = miles(g, left[i]); return m != null && m <= NEAR; })) { grp.push(left[i]); left.splice(i, 1); grew = true; } } }
      var cty = {}; grp.forEach(function (g) { var k = [g.county, stateOf(g)].filter(Boolean).join(", "); if (k) cty[k] = (cty[k] || 0) + 1; });
      var lab = Object.keys(cty).sort(function (a, b) { return cty[b] - cty[a]; })[0] || "";
      out.push({ label: lab ? "Around " + lab : "Close together", items: grp });
    }
    var rest = list.filter(function (e) { return e.lat == null; });
    if (rest.length) out.push({ label: "No map spot yet", items: rest, nogeo: true });
    return out;
  }
  // free map lookup (OpenStreetMap), one address at a time, only when the address changed
  var geoBusy = false;
  function geoQueue() {
    if (geoBusy || !navigator.onLine) return;
    var a = trvAll(), e = a.filter(function (x) { return String(x.address || "").trim() && x.geoAddr !== x.address && !(x.geoFail && x.geoFail === x.address); })[0];
    if (!e) return;
    geoBusy = true;
    fetch("https://nominatim.openstreetmap.org/search?format=json&addressdetails=1&limit=1&countrycodes=us&q=" + encodeURIComponent(e.address), { headers: { "Accept": "application/json" } })
      .then(function (r) { return r.json(); })
      .then(function (j) {
        var all = trvAll(), x = all.filter(function (y) { return y.id === e.id; })[0]; if (!x || x.address !== e.address) return;
        if (j && j[0]) { var ad = j[0].address || {}; x.lat = +j[0].lat; x.lon = +j[0].lon; x.county = String(ad.county || "").replace(/ County$/, " Co."); x.state = ST[(ad.state || "")] || ""; x.geoAddr = e.address; delete x.geoFail; }
        else { x.geoFail = e.address; delete x.lat; delete x.lon; x.geoAddr = ""; }
        trvSave(all);
      }).catch(function () {}).then(function () { setTimeout(function () { geoBusy = false; geoQueue(); }, 1200); });
  }
  var ST = { Alabama: "AL", Alaska: "AK", Arizona: "AZ", Arkansas: "AR", California: "CA", Colorado: "CO", Connecticut: "CT", Delaware: "DE", Florida: "FL", Georgia: "GA", Hawaii: "HI", Idaho: "ID", Illinois: "IL", Indiana: "IN", Iowa: "IA", Kansas: "KS", Kentucky: "KY", Louisiana: "LA", Maine: "ME", Maryland: "MD", Massachusetts: "MA", Michigan: "MI", Minnesota: "MN", Mississippi: "MS", Missouri: "MO", Montana: "MT", Nebraska: "NE", Nevada: "NV", "New Hampshire": "NH", "New Jersey": "NJ", "New Mexico": "NM", "New York": "NY", "North Carolina": "NC", "North Dakota": "ND", Ohio: "OH", Oklahoma: "OK", Oregon: "OR", Pennsylvania: "PA", "Rhode Island": "RI", "South Carolina": "SC", "South Dakota": "SD", Tennessee: "TN", Texas: "TX", Utah: "UT", Vermont: "VT", Virginia: "VA", Washington: "WA", "West Virginia": "WV", Wisconsin: "WI", Wyoming: "WY" };
  function trvCard(e, all) {
    var ns = nextSale(e), near = all.filter(function (o) { return o.id !== e.id; }).map(function (o) { return { o: o, m: miles(e, o) }; }).filter(function (x) { return x.m != null && x.m <= 75; }).sort(function (a, b) { return a.m - b.m; });
    var h = '<div class="trv-card" data-gsc-noview="1"><div class="trv-top"><b>' + esc(e.farm || "Unnamed farm") + '</b><button type="button" class="trv-ed" data-trv="edit" data-id="' + esc(e.id) + '">Edit</button></div>';
    if (e.address) h += '<a class="trv-addr" href="https://maps.apple.com/?q=' + encodeURIComponent(e.address) + '" target="_blank" rel="noopener">' + esc(e.address) + " ›</a>";
    var tags = (e.via || []).map(function (v) { return '<span class="trv-tag">' + esc(v) + "</span>"; }).join("");
    if (tags || e.breeds) h += '<div class="trv-meta">' + tags + (e.breeds ? '<span class="trv-br">' + esc(e.breeds) + "</span>" : "") + "</div>";
    var sales = (e.sales || []).slice().sort(function (a, b) { return String(a.date).localeCompare(String(b.date)); }), t = isoToday();
    if (sales.length) {
      h += '<div class="trv-sales">';
      sales.forEach(function (s) { var past = s.date && s.date < t; h += '<div class="trv-sale' + (past ? " past" : "") + '"><span class="d">' + (s.date ? fmtD(s.date) : "No date") + '</span><span class="n">' + esc([s.type, s.note].filter(Boolean).join(" · ") || "Sale") + "</span>" + (s.date && !past ? '<button type="button" data-trv="cal" data-id="' + esc(e.id) + '" data-sid="' + esc(s.id) + '">+ Calendar</button>' : "") + "</div>"; });
      h += "</div>";
    }
    if (near.length) {
      h += '<div class="trv-near"><span class="k">Nearby</span> ' + near.slice(0, 3).map(function (x) { return esc(x.o.farm || "Farm") + " · " + Math.round(x.m) + " mi"; }).join(" &nbsp;·&nbsp; ") + "</div>";
      if (ns) { var wk = near.map(function (x) { var s2 = (x.o.sales || []).filter(function (s) { if (!s.date) return false; var dd = Math.abs((dnum(s.date) - dnum(ns.date)) / DAY); return dd <= 4; })[0]; return s2 ? esc(x.o.farm || "Farm") + " " + fmtD(s2.date) + " (" + Math.round(x.m) + " mi)" : null; }).filter(Boolean);
        if (wk.length) h += '<div class="trv-near hot"><span class="k">Same trip</span> ' + wk.join(" &nbsp;·&nbsp; ") + "</div>"; }
    }
    return h + "</div>";
  }
  function travelsHTML() {
    var all = trvAll(), mode = trvSort(), list = all.slice();
    var sorts = [["next", "Next sale"], ["name", "Name"], ["loc", "Location"], ["state", "State"], ["added", "Newest"]];
    var h = '<div class="trv-head"><div class="gt-ttl" style="margin:0">Travels</div><button type="button" class="trv-add" data-trv="add">+ Add Farm</button></div>' +
      '<div class="trv-note">Farms to visit and their sale dates. The same list shows on every farm.</div>' +
      '<div class="trv-sort"><span>Sort</span>' + sorts.map(function (s) { return '<button type="button" data-trv="sort" data-v="' + s[0] + '"' + (s[0] === mode ? ' class="on"' : "") + ">" + s[1] + "</button>"; }).join("") + "</div>";
    if (!all.length) return h + '<div class="gt-empty">No farms yet. Tap + Add Farm.</div>';
    var byName = function (a, b) { return String(a.farm || "").localeCompare(String(b.farm || ""), void 0, { sensitivity: "base" }); };
    if (mode === "loc") { clusters(list).forEach(function (c) { h += '<div class="gt-sec">' + esc(c.label) + " · " + c.items.length + "</div>" + c.items.sort(byName).map(function (e) { return trvCard(e, all); }).join(""); }); return h; }
    if (mode === "state") { var g = {}; list.forEach(function (e) { var s = stateOf(e) || "No state"; (g[s] = g[s] || []).push(e); }); Object.keys(g).sort().forEach(function (s) { h += '<div class="gt-sec">' + esc(s) + " · " + g[s].length + "</div>" + g[s].sort(byName).map(function (e) { return trvCard(e, all); }).join(""); }); return h; }
    if (mode === "name") list.sort(byName);
    else if (mode === "added") list.sort(function (a, b) { return (b.added || 0) - (a.added || 0); });
    else list.sort(function (a, b) { var x = nextSale(a), y = nextSale(b); if (x && y) return x.date.localeCompare(y.date); if (x) return -1; if (y) return 1; return byName(a, b); });
    return h + list.map(function (e) { return trvCard(e, all); }).join("");
  }
  function salesSoonHTML() {
    if (!tcOn("farms", "sales")) return "";
    var t = isoToday(), lim = new Date(Date.now() + 60 * DAY), limS = lim.getFullYear() + "-" + String(lim.getMonth() + 1).padStart(2, "0") + "-" + String(lim.getDate()).padStart(2, "0"), rows = [];
    trvAll().forEach(function (e) { (e.sales || []).forEach(function (s) { if (s.date && s.date >= t && s.date <= limS) rows.push({ e: e, s: s }); }); });
    rows.sort(function (a, b) { return a.s.date.localeCompare(b.s.date); });
    var h = '<div class="gt-h">Upcoming sales (Travels)</div>';
    if (!rows.length) return "";
    rows.slice(0, 6).forEach(function (x) { var dd = Math.round((dnum(x.s.date) - t0()) / DAY); h += '<div class="gt-li" data-trvgo="1"><div class="t"><b>' + esc(x.e.farm || "Farm") + "</b><small>" + esc([x.s.type, x.s.note].filter(Boolean).join(" · ") || "Sale") + '</small></div><div class="r">' + fmtD(x.s.date) + (dd >= 0 ? " · " + (dd === 0 ? "today" : dd + "d") : "") + "</div></div>"; });
    return h;
  }
  // edit sheet
  function trvSheet(id) {
    var all = trvAll(), e = id ? all.filter(function (x) { return x.id === id; })[0] : null;
    var f = e ? JSON.parse(JSON.stringify(e)) : { id: "t" + Date.now().toString(36), farm: "", address: "", via: [], breeds: "", sales: [], added: Date.now() };
    var old = document.getElementById("gsc-trv-sheet"); if (old) old.remove();
    var ov = mk("div", "gsc-trv-sheet");
    var saleRow = function (s) { return '<div class="trv-srow" data-sid="' + esc(s.id) + '"><input type="date" data-k="date" value="' + esc(s.date || "") + '" aria-label="Sale date"><select data-k="type" aria-label="Sale type">' + SALE_T.map(function (t) { return "<option" + (t === (s.type || "Online") ? " selected" : "") + ">" + t + "</option>"; }).join("") + '</select><input data-k="note" placeholder="Note, e.g. Lot list out Feb 1" value="' + esc(s.note || "") + '"><button type="button" data-x="1" aria-label="Remove sale date">✕</button></div>'; };
    var other = (f.via || []).filter(function (v) { return VIA.indexOf(v) < 0; }).join(", ");
    ov.innerHTML = '<div class="trv-sh" role="dialog" aria-label="Travels farm"><div class="hd"><b>' + (e ? "Edit farm" : "Add farm") + '</b><button type="button" data-a="close" aria-label="Close">✕</button></div>' +
      '<label>Farm name<input data-f="farm" value="' + esc(f.farm) + '" placeholder="e.g. Petry Club Lambs"></label>' +
      '<label>Full address<textarea data-f="address" rows="2" placeholder="Street, town, state ZIP">' + esc(f.address) + "</textarea></label>" +
      '<div class="lb">Selling via</div><div class="trv-chips">' + VIA.map(function (v) { return '<button type="button" data-via="' + v + '"' + ((f.via || []).indexOf(v) >= 0 ? ' class="on"' : "") + ">" + v + "</button>"; }).join("") + '</div><input data-f="viaOther" value="' + esc(other) + '" placeholder="Other (type your own)">' +
      '<label>Breeds<input data-f="breeds" value="' + esc(f.breeds) + '" placeholder="e.g. Hampshire, Southdown"></label>' +
      '<div class="lb">Sale dates</div><div class="trv-slist">' + (f.sales || []).map(saleRow).join("") + '</div><button type="button" class="trv-more" data-a="addsale">+ Add sale date</button>' +
      '<div class="ft">' + (e ? '<button type="button" class="del" data-a="del">Delete</button>' : "<span></span>") + '<button type="button" class="sv" data-a="save">Save</button></div></div>';
    document.body.appendChild(ov);
    var q = function (s) { return ov.querySelector(s); };
    ov.addEventListener("click", function (ev) {
      var t = ev.target;
      if (t === ov) { ov.remove(); return; }
      var v = t.closest("[data-via]"); if (v) { v.classList.toggle("on"); return; }
      var x = t.closest("[data-x]"); if (x) { x.closest(".trv-srow").remove(); return; }
      var a = t.closest("[data-a]"); if (!a) return; var act = a.getAttribute("data-a");
      if (act === "close") ov.remove();
      else if (act === "addsale") { var w = mk("div"); w.innerHTML = saleRow({ id: "s" + Date.now().toString(36) }); q(".trv-slist").appendChild(w.firstChild); }
      else if (act === "del") { if (!confirm("Delete " + (f.farm || "this farm") + " from Travels?")) return; trvSave(trvAll().filter(function (y) { return y.id !== f.id; })); ov.remove(); }
      else if (act === "save") {
        f.farm = q('[data-f="farm"]').value.trim(); f.address = q('[data-f="address"]').value.trim(); f.breeds = q('[data-f="breeds"]').value.trim();
        f.via = [].map.call(ov.querySelectorAll("[data-via].on"), function (b) { return b.getAttribute("data-via"); }).concat(q('[data-f="viaOther"]').value.split(",").map(function (s) { return s.trim(); }).filter(Boolean));
        f.sales = [].map.call(ov.querySelectorAll(".trv-srow"), function (r) { return { id: r.getAttribute("data-sid"), date: r.querySelector('[data-k="date"]').value, type: r.querySelector('[data-k="type"]').value, note: r.querySelector('[data-k="note"]').value.trim() }; }).filter(function (s) { return s.date || s.note; });
        if (!f.farm) { alert("Add the farm name first."); return; }
        var cur = trvAll(), i = -1; cur.forEach(function (y, j) { if (y.id === f.id) i = j; });
        if (i >= 0) cur[i] = f; else cur.push(f);
        trvSave(cur); ov.remove(); setTimeout(geoQueue, 300);
      }
    });
    setTimeout(function () { var i = q('[data-f="farm"]'); if (i && !e) i.focus(); }, 50);
  }
  function trvClick(t) {
    var a = t.getAttribute("data-trv"), id = t.getAttribute("data-id");
    if (a === "add") trvSheet(null);
    else if (a === "edit") trvSheet(id);
    else if (a === "sort") { try { localStorage.setItem(TRV_SORT, t.getAttribute("data-v")); } catch (e) {} var b = document.getElementById("gsc-pt"); if (b) b.__h = ""; schedule(); }
    else if (a === "cal") { var e = trvAll().filter(function (x) { return x.id === id; })[0], s = e && (e.sales || []).filter(function (y) { return y.id === t.getAttribute("data-sid"); })[0]; if (e && s && window.gscIcs) window.gscIcs({ uid: "trv-" + e.id + "-" + s.id, title: (e.farm || "Farm") + " sale" + (s.type ? " (" + s.type + ")" : ""), date: s.date, location: e.address || "", notes: [s.note, e.breeds && "Breeds: " + e.breeds].filter(Boolean).join("\n") }); }
  }
  var TRVCSS = [
    ".trv-head{display:flex;justify-content:space-between;align-items:center;gap:10px;margin-bottom:4px}",
    ".trv-add,.trv-ed{border:1.5px solid " + GOLD + ";background:#fff;color:" + GOLDD + ";border-radius:999px;padding:6px 14px;font:700 13.5px inherit;font-family:inherit;cursor:pointer;white-space:nowrap}",
    ".trv-add{background:linear-gradient(180deg,#E4CC96,#B8963F);color:" + INK + ";border:0}",
    ".trv-note{font-size:12.5px;color:#C9C3B6;margin-bottom:10px}",
    ".trv-sort{display:flex;gap:6px;overflow-x:auto;scrollbar-width:none;margin-bottom:12px;align-items:center}.trv-sort::-webkit-scrollbar{display:none}",
    ".trv-sort span{font-size:11px;letter-spacing:.12em;text-transform:uppercase;color:" + GOLD + ";font-weight:800;flex-shrink:0}",
    ".trv-sort button{flex-shrink:0;border:1px solid #DDD8CC;background:#fff;color:#555;border-radius:999px;padding:5px 12px;font-weight:600;font-size:13px;font-family:inherit;cursor:pointer}",
    ".trv-sort button.on{background:" + INK + ";color:#D9C089;border-color:" + GOLD + "}",
    ".trv-card{background:#fff;border:1.5px solid #D9C089;border-radius:16px;padding:12px 14px;margin-bottom:10px;color:" + INK + "}",
    ".trv-top{display:flex;justify-content:space-between;align-items:center;gap:10px}.trv-top b{font-size:16px;min-width:0;overflow-wrap:anywhere}",
    ".trv-addr{display:block;margin-top:4px;font-size:13.5px;color:" + GOLDD + ";text-decoration:none;overflow-wrap:anywhere}",
    ".trv-meta{display:flex;flex-wrap:wrap;gap:6px;margin-top:8px;align-items:center}.trv-tag{font-size:12px;font-weight:700;background:#F6EEDB;border:1px solid #E4CC96;color:" + GOLDD + ";border-radius:999px;padding:2px 9px}.trv-br{font-size:13px;color:" + SOFT + "}",
    ".trv-sales{margin-top:8px;border-top:1px solid #EFE7D6}.trv-sale{display:flex;align-items:center;gap:10px;padding:7px 0;border-bottom:1px solid #F4EEE2;font-size:13.5px}.trv-sale .d{font-weight:700;min-width:62px}.trv-sale .n{flex:1;min-width:0;color:" + SOFT + ";overflow-wrap:anywhere}",
    ".trv-sale.past{opacity:.5}.trv-sale button{border:1px solid #DDD8CC;background:#fff;border-radius:999px;padding:3px 10px;font-size:12px;font-weight:700;color:" + GOLDD + ";cursor:pointer;flex-shrink:0}",
    ".trv-near{margin-top:8px;font-size:12.5px;color:" + SOFT + "}.trv-near .k,.trv-near.hot .k{font-size:10.5px;letter-spacing:.1em;text-transform:uppercase;font-weight:800;color:" + GOLDD + ";margin-right:4px}.trv-near.hot{color:" + INK + "}",
    "#gsc-trv-sheet{position:fixed;inset:0;z-index:9995;background:rgba(0,0,0,.55);display:flex;align-items:flex-end;justify-content:center}",
    ".trv-sh{background:#fff;color:" + INK + ";width:100%;max-width:560px;max-height:90vh;overflow-y:auto;border-radius:22px 22px 0 0;padding:14px 18px calc(24px + env(safe-area-inset-bottom));box-sizing:border-box;font-size:14px}",
    ".trv-sh .hd{display:flex;justify-content:space-between;align-items:center;margin-bottom:8px}.trv-sh .hd b{font-size:19px}.trv-sh .hd button{border:0;background:none;font-size:18px;color:" + SOFT + ";cursor:pointer}",
    ".trv-sh label,.trv-sh .lb{display:block;font-size:10.5px;letter-spacing:.1em;text-transform:uppercase;color:" + GOLDD + ";font-weight:700;margin:10px 0 4px}",
    ".trv-sh input,.trv-sh textarea,.trv-sh select{display:block;width:100%;box-sizing:border-box;margin-top:4px;border:1px solid #DDD8CC;border-radius:10px;padding:9px 11px;font-size:15px;font-family:inherit;color:" + INK + ";background:#fff;text-transform:none;letter-spacing:0;font-weight:400}",
    ".trv-chips{display:flex;flex-wrap:wrap;gap:6px;margin-bottom:6px}.trv-chips button{border:1px solid #DDD8CC;background:#fff;border-radius:999px;padding:6px 13px;font-weight:600;font-size:13.5px;font-family:inherit;cursor:pointer;color:" + INK + "}.trv-chips button.on{background:#E4CC96;border-color:" + GOLD + "}",
    ".trv-srow{display:grid;grid-template-columns:1fr 1fr auto;gap:6px;align-items:center;margin-bottom:8px;padding-bottom:8px;border-bottom:1px solid #F1ECE1}.trv-srow input[data-k=note]{grid-column:1 / 3}.trv-srow input,.trv-srow select{margin:0}",
    ".trv-srow button{border:0;background:none;color:#8C4A4A;font-size:16px;cursor:pointer;grid-row:1 / 3;grid-column:3}",
    ".trv-more{border:1px dashed " + GOLD + ";background:#fff;color:" + GOLDD + ";border-radius:10px;padding:8px;width:100%;font-weight:700;font-family:inherit;cursor:pointer}",
    ".trv-sh .ft{display:flex;justify-content:space-between;align-items:center;margin-top:16px;gap:10px}.trv-sh .sv{min-width:130px;min-height:44px;border:0;border-radius:999px;background:linear-gradient(180deg,#E4CC96,#B8963F);font-weight:800;font-size:15px;font-family:inherit;cursor:pointer}.trv-sh .del{border:0;background:none;color:#8C4A4A;font-weight:700;font-family:inherit;cursor:pointer}"
  ].join("\n");
  var stT = mk("style", "gsc-trv-css"); stT.textContent = TRVCSS; document.head.appendChild(stT);
  window.addEventListener("online", function () { setTimeout(geoQueue, 500); });

  // ---------- part panels ----------
  function setPT(p) {
    var de = document.documentElement, box = document.getElementById("gsc-pt");
    if (!p) { de.classList.remove("gsc-pt"); de.classList.remove("gsc-ptf"); if (box) box.remove(); return; }
    var host = p.te.parentNode;
    if (p.r === "otherfarms") { if (host.id !== "gsc-ofhost") host.id = "gsc-ofhost"; de.classList.add("gsc-ptf"); de.classList.remove("gsc-pt"); }
    else { de.classList.add("gsc-pt"); de.classList.remove("gsc-ptf"); }
    if (!box) { box = mk("div", "gsc-pt"); box.addEventListener("click", ptClick); }
    if (box.parentNode !== host) host.insertBefore(box, p.te.nextSibling);
    var h = "";
    if (SIMP && SIMP.panels[p.id]) h = SIMP.panels[p.id](p.te);
    else if (p.id === "__farms") h = farmsHTML(true);
    else if (p.id === "__travels") { h = travelsHTML(); setTimeout(geoQueue, 400); }
    else if (p.r === "herd") { var now = new Date(), n = N(); h = '<div class="gt-day">' + n.DOW[now.getDay()] + ", " + n.MON[now.getMonth()] + " " + now.getDate() + '</div><div class="gt-ttl">Herd Summary</div>' + herdHTML(false); }
    else h = slPanel();
    if (box.__h !== h) { box.innerHTML = h; box.__h = h; }
    if (SIMP && SIMP.panels[p.id]) SIMP.drawn(box, p.id);
  }
  function slPanel() {
    // the bottom-bar Today's Show Lambs part, built by navbar.js, plus the Weekly Report card
    var n = N(); if (!n) return "";
    bodyMode = "sl";
    var tmp = document.getElementById("gsc-today"), had = !!tmp, h = "";
    try {
      // build into a scratch box so the real Today is untouched
      var scratch = mk("div"); scratch.id = "gsc-today"; scratch.style.display = "none";
      if (had) tmp.id = "gsc-today-keep";
      var body = document.querySelector(".gx-body"); body.parentNode.insertBefore(scratch, body);
      window.gscRenderToday && window.gscRenderToday();
      h = scratch.innerHTML; scratch.remove();
    } finally { if (had) tmp.id = "gsc-today"; bodyMode = "all"; }
    return h.replace('<div class="gt-ttl">Today</div>', '<div class="gt-ttl">Show Lambs Summary</div>');
  }
  function ptClick(e) {
    if (SIMP && SIMP.click(e)) return;
    var tv = e.target.closest("[data-trv]"); if (tv) { e.preventDefault(); trvClick(tv); return; }
    if (e.target.closest(".trv-addr")) return;
    var t = e.target.closest("[data-go],[data-act],[data-hgo],[data-sgo],[data-farm],[data-fadd]"); if (!t) return;
    var r = root(), te = tabsEl();
    if (t.hasAttribute("data-farm")) { pickFarm(t.getAttribute("data-farm")); return; }
    if (t.hasAttribute("data-fadd")) { var fs0 = document.querySelector('select[aria-label="Farm"]'), ab = [].slice.call((fs0 && fs0.parentNode ? fs0.parentNode.querySelectorAll("button") : []).length ? fs0.parentNode.querySelectorAll("button") : document.querySelectorAll(".gx-hdr button, header button")).filter(function (b) { return /Add Farm/.test(b.textContent); })[0]; if (ab) ab.click(); return; }
    if (t.hasAttribute("data-sgo")) { goItem(r, te, t.getAttribute("data-sgo")); return; }
    if (t.hasAttribute("data-hgo")) { goItem(r, te, t.getAttribute("data-hgo")); return; }
    // Show Lambs tiles: same targets as the bottom-bar Today
    virt[r] = null; setPT(null);
    var box = document.getElementById("gsc-today");
    if (N() && N().todayClick) {
      // todayClick reads its lists from #gsc-today; rebuild them there first
      window.gscRenderToday && window.gscRenderToday();
      var k = t.getAttribute("data-go"), a = t.getAttribute("data-act");
      var fake = box && (k ? box.querySelector('[data-go="' + k + '"]') : box.querySelector('[data-act="' + a + '"]'));
      if (fake) N().todayClick({ target: fake });
    }
  }
  function pickFarm(id) {
    var sel = document.querySelector('select[aria-label="Farm"]');
    virt.otherfarms = null; draw();
    if (sel && sel.value !== id) {
      var set = Object.getOwnPropertyDescriptor(window.HTMLSelectElement.prototype, "value").set;
      set.call(sel, id); sel.dispatchEvent(new Event("change", { bubbles: true }));
    }
    setTimeout(function () { var te = tabsEl(), last = lastGet("otherfarms", "lambs") || "roster"; var b = te && te.querySelector(':scope > button[data-tab="' + last + '"]'); if (b) b.click(); draw(); }, 80);
  }
  // v202: the showmen tile opens Settings > Showmen > Waiting for Your Approval
  document.addEventListener("click", function (e) {
    var t = e.target.closest && e.target.closest("[data-smpend]"); if (!t) return;
    e.preventDefault(); e.stopPropagation();
    window.gscShowToday && window.gscShowToday(false);
    var nb = [].filter.call(document.querySelectorAll("#gsc-nav button"), function (b) { return /settings/i.test(b.textContent || ""); })[0]; if (nb) nb.click();
    var n = 0, step = 0, iv = setInterval(function () {
      if (++n > 40) { clearInterval(iv); return; }
      if (step === 0) { var g = document.querySelector('button[aria-label="Showmen"]'); if (g && g.offsetParent) { var grp = g.closest(".gx-setgrp"), bd = grp && grp.querySelector(".gx-setbody"); if (!bd || getComputedStyle(bd).display === "none") g.click(); step = 1; } return; }
      var h = [].filter.call(document.querySelectorAll(".gx-setslot > .gx-card > .gx-h"), function (x) { return /^waiting for your approval/i.test(String(x.textContent || "").trim()) && x.offsetParent; })[0];
      if (!h) return;
      clearInterval(iv);
      if (h.parentNode.getAttribute("data-gscfold") === "1") h.click();
      setTimeout(function () { h.scrollIntoView({ block: "start" }); }, 120);
    }, 150);
  }, true);
  window.addEventListener("gsc-smpend", function () { schedule(); if (window.gscRenderToday && document.getElementById("gsc-today") && document.getElementById("gsc-today").offsetParent) window.gscRenderToday(); });
  // bottom-bar Today: Herd / Farms parts are tappable too
  document.addEventListener("click", function (e) {
    var t = e.target.closest && e.target.closest("#gsc-today [data-hgo],#gsc-today [data-sgo],#gsc-today [data-farm]"); if (!t) return;
    e.stopPropagation();
    var go = t.getAttribute("data-hgo"), sg = t.getAttribute("data-sgo"), fm = t.getAttribute("data-farm");
    window.gscShowToday && window.gscShowToday(false);
    var r = go ? "herd" : sg ? "showbarn" : "otherfarms";
    N() && N().goRoot(r);
    setTimeout(function () { if (fm) pickFarm(fm); else goItem(r, tabsEl(), go || sg); }, 90);
  }, true);

  // ---------- Today snapshot switches card (in each part's Settings) ----------
  function drawTcSet() {
    var r = root(), te = tabsEl(), body = document.querySelector(".gx-body"), box = document.getElementById("gsc-tcset");
    var cur = te ? activeTab(te) : null, part = r === "showbarn" && cur === "years" ? "sl" : r === "herd" && cur === "hsettings" ? "herd" : r === "otherfarms" && cur === "settings" ? "farms" : null;
    if (!part || isSM() || inBarToday() || virt[r]) { if (box) box.remove(); return; }
    if (!box) {
      box = mk("div", "gsc-tcset");
      box.addEventListener("click", function (e) { if (e.target.closest("button[data-tcmv]")) { e.preventDefault(); tcMv = !tcMv; box.classList.toggle("mvon", tcMv); box.__h = ""; drawTcSet(); return; } var b = e.target.closest("button[data-mv]"); if (!b) return; e.preventDefault(); tcMove(b.getAttribute("data-p"), b.getAttribute("data-k"), +b.getAttribute("data-mv")); box.__h = ""; drawTcSet(); });
      box.addEventListener("change", function (e) { var i = e.target; if (!i || !i.hasAttribute("data-tc")) return; var p = i.getAttribute("data-p"), k = i.getAttribute("data-tc"), c = lsGet(TC_K) || {}; c[p] = c[p] || {}; if (i.checked) delete c[p][k]; else c[p][k] = false; lsSet(TC_K, c); box.__h = ""; drawTcSet(); });
      // v153: every section folds open/closed; remembered on this phone
      box.addEventListener("toggle", function (e) { var d = e.target; if (!d || !d.hasAttribute || !d.hasAttribute("data-fold")) return; var o = tcFold(), k = d.getAttribute("data-fold"); if (o[k] === d.open) return; o[k] = d.open; try { localStorage.setItem(TCF_K, JSON.stringify(o)); } catch (x) {} }, true); // v156: no redraw here (a redraw fires toggle again and looped)
    }
    // sits right after the Weigh-in Reminders card (which keeps its spot right under the tabs)
    var ws = document.getElementById("gsc-weighset"), prev = ws && ws.parentNode === te.parentNode ? ws : te;
    if (box.parentNode !== te.parentNode || box.previousSibling !== prev) te.parentNode.insertBefore(box, prev.nextSibling);
    // v153: both Show Lambs and Herd snapshots show in either Settings; this part's list comes first
    var parts = (part === "sl" ? ["sl", "herd"] : part === "farms" ? ["farms", "sl", "herd"] : ["herd", "sl"]).concat(part === "farms" ? [] : ["farms"]), fo = tcFold();
    var sec = function (p) {
      var lab = {}; TC[p].forEach(function (x) { lab[x[0]] = x[1]; });
      var ord = tcOrder(p), on = ord.filter(function (k) { return tcOn(p, k); }).length, key = "p:" + p, open = fo[key] != null ? fo[key] : p === part;
      return '<details class="tcs" data-fold="' + key + '"' + (open ? " open" : "") + '><summary><span>' + (p === "sl" ? "Show Lambs" : p === "farms" ? "Other Farms" : "Herd") + ' Today</span><em>' + on + " of " + ord.length + " on</em></summary>" +
        ord.map(function (k, i) { return '<div class="tcr"><label><input type="checkbox" data-p="' + p + '" data-tc="' + k + '"' + (tcOn(p, k) ? " checked" : "") + "><span>" + esc(lab[k]) + '</span></label><button type="button" data-p="' + p + '" data-k="' + k + '" data-mv="-1"' + (i === 0 ? " disabled" : "") + ' aria-label="Move up">↑</button><button type="button" data-p="' + p + '" data-k="' + k + '" data-mv="1"' + (i === ord.length - 1 ? " disabled" : "") + ' aria-label="Move down">↓</button></div>'; }).join("") + "</details>";
    };
    var all = fo.card == null ? true : fo.card;
    var h = '<details class="tcc" data-fold="card"' + (all ? " open" : "") + '><summary><h3>Today Snapshots</h3></summary><p>Check what shows on Today (the Today button at the bottom and each part\'s Summary). Tap a section to open or close it. Tap Reorder to change the order.</p><div class="tc-rb"><button type="button" data-tcmv="1">' + (tcMv ? "Done" : "Reorder") + "</button></div>" + parts.map(sec).join("") + "</details>";
    if (box.__h !== h) { box.innerHTML = h; box.__h = h; }
  }
  var tcMv = false; // v164: arrows show only after Reorder is tapped
  var TCF_K = "gx:tcfold";
  function tcFold() { try { return JSON.parse(localStorage.getItem(TCF_K) || "{}") || {}; } catch (e) { return {}; } }

  // ---------- "Overall" switch next to every Placing box ----------
  function labelText(inp) {
    var el = inp;
    for (var n = 0; n < 3; n++) { var p = el.parentElement; if (!p) break; var c = p.firstElementChild; if (c && c !== el && !c.contains(inp) && !/^(INPUT|SELECT|TEXTAREA|BUTTON)$/.test(c.tagName)) { var t = (c.textContent || "").trim(); if (t && t.length < 30) return t; } el = p; }
    return "";
  }
  function setVal(inp, v) { var s = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, "value").set; s.call(inp, v); inp.dispatchEvent(new Event("input", { bubbles: true })); }
  function drawOverall() {
    [].forEach.call(document.querySelectorAll(".gx-body input[type=text], .gx-body input:not([type]), .gx-v90-pop input:not([type]), .gx-v90-pop input[type=text]"), function (inp) {
      if (!/^placing$/i.test(labelText(inp))) return;
      var b = inp.__gscOvr;
      if (!b) {
        b = mk("button"); b.type = "button"; b.className = "gsc-ovr"; b.textContent = "Overall"; inp.__gscOvr = b;
        b.addEventListener("click", function (e) {
          e.preventDefault(); e.stopPropagation();
          var v = inp.value || "", on = /\boverall\b/i.test(v);
          setVal(inp, on ? v.replace(/\s*\boverall\b/ig, "").trim() : (v.trim() + " Overall").trim());
          drawOverall();
        });
      }
      if (b.previousSibling !== inp) inp.parentNode.insertBefore(b, inp.nextSibling);
      var on = /\boverall\b/i.test(inp.value || "");
      if (b.classList.contains("on") !== on) b.classList.toggle("on", on);
    });
  }
  document.addEventListener("input", function (e) { if (e.target && e.target.__gscOvr) drawOverall(); }, true);

  // ---------- v151: Save button at the bottom of an open row editor (Herd Roster ewes, Show Lambs roster…) ----------
  // Edits already save as you type; Save closes the editor (same as the row's Done) and brings you back to the row.
  function doneBtnOf(tr) {
    var bs = tr ? tr.querySelectorAll("td.gx-act button, td:last-child button") : [];
    for (var i = 0; i < bs.length; i++) if (/^\s*done\s*$/i.test(bs[i].textContent || "")) return bs[i];
    return null;
  }
  function drawSaveBtns() {
    [].forEach.call(document.querySelectorAll(".gx-body tr > td[colspan]"), function (td) {
      var tr = td.parentElement, row = tr && tr.previousElementSibling, done = doneBtnOf(row);
      var host = td.firstElementChild || td, have = host.querySelector(":scope > .gsc-save-row");
      if (!done || !td.querySelector("input, select, textarea")) { if (have) have.remove(); return; }
      if (have) { if (have !== host.lastElementChild) host.appendChild(have); return; }
      var wrap = mk("div"); wrap.className = "gsc-save-row";
      wrap.innerHTML = '<button type="button">Save</button>';
      wrap.firstChild.addEventListener("click", function (e) {
        e.preventDefault(); e.stopPropagation();
        var ae = document.activeElement; if (ae && ae.blur) ae.blur();
        var r2 = wrap.closest("tr") && wrap.closest("tr").previousElementSibling, b = doneBtnOf(r2); if (!b) return;
        var cell = b.closest("td"), had = cell && cell.hasAttribute("data-opts");
        if (had) cell.removeAttribute("data-opts");       // let the click reach the real Done button
        setTimeout(function () { b.click(); if (had && cell.isConnected) cell.setAttribute("data-opts", ""); setTimeout(function () { if (r2 && r2.isConnected && r2.scrollIntoView) r2.scrollIntoView({ block: "center", behavior: "smooth" }); }, 60); }, 30);
      });
      host.appendChild(wrap);
    });
  }

  // ---------- keep in step ----------
  var pend = false;
  // v161: Other Farms header — the farm dropdown + Add Farm stay (hidden) for the app to use; a slim "Viewing" line replaces them
  function drawFarmLine() {
    var sel = document.querySelector('select[aria-label="Farm"]'), box = sel && sel.parentNode, line = document.getElementById("gsc-farmline");
    if (!sel || root() !== "otherfarms" || isSM()) { if (line) line.remove(); if (box) box.classList.remove("gsc-fp-hide"); return; }
    if (!box.classList.contains("gsc-fp-hide")) box.classList.add("gsc-fp-hide");
    if (line) line.remove(); return; // v163: no farm line — switch farms from the Farms pill list
    if (!line) {
      line = mk("button", "gsc-farmline"); line.type = "button";
      line.addEventListener("click", function (e) { e.preventDefault(); var te = tabsEl(); if (te) tapGroup("otherfarms", te, "farms"); try { window.scrollTo(0, 0); } catch (x) {} });
    }
    if (line.parentNode !== box.parentNode || line.previousSibling !== box) box.parentNode.insertBefore(line, box.nextSibling);
    var o = sel.options[sel.selectedIndex], nm = o ? o.textContent : "", h = nm ? '<span class="k">Viewing</span><b>' + esc(nm) + '</b><span class="c">Switch ›</span>' : '<span class="k">No farm yet</span><span class="c">Add one ›</span>';
    if (line.__h !== h) { line.innerHTML = h; line.__h = h; }
  }
  var stF = mk("style", "gsc-farmline-css"); stF.textContent = ".gsc-fp-hide>select,.gsc-fp-hide>button{display:none!important}.gsc-fp-hide{min-height:0!important}#gsc-farmline{display:flex;align-items:baseline;gap:8px;width:100%;background:none;border:0;border-bottom:1px solid rgba(184,150,63,.35);padding:4px 2px 8px;font-family:inherit;cursor:pointer;text-align:left;color:#D9C089}#gsc-farmline .k{font-size:10.5px;letter-spacing:.14em;text-transform:uppercase;color:#9C978C;font-weight:700;flex-shrink:0}#gsc-farmline b{font-size:16px;font-weight:700;color:#D9C089;flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}#gsc-farmline .c{font-size:13px;color:#B8963F;font-weight:600;flex-shrink:0}"; document.head.appendChild(stF);
  function tick() { pend = false; paint(); }
  function paint() { try { drawFarmLine(); draw(); drawTcSet(); drawOverall(); drawSaveBtns(); } catch (e) { if (window.console) console.warn("groups", e); } }
  function schedule() { if (pend) return; pend = true; requestAnimationFrame(tick); }
  // a real tab tapped anywhere (search result, Today tile, tour) closes the part panel
  document.addEventListener("click", function (e) { var b = e.target.closest && e.target.closest(".gx-tabs > button[data-tab], .gx-rootbar button[data-root], #gsc-nav button"); if (b) { if (!(SIMP && !b.closest("#gsc-nav") && Date.now() - navAt < 450)) virt[root()] = null; if (b.closest("#gsc-nav")) { if (setTo) { setRun++; setTo = null; window.__gscSetTo = null; document.documentElement.classList.remove("gsc-setsw"); } virt = {}; settingsMode = /settings/i.test(b.textContent || ""); if (SIMP && !settingsMode) { navAt = Date.now(); Object.assign(virt, SIMP.start); for (var sk in SIMP.start) pendStart[sk] = 1; } setTimeout(schedule, 250); setTimeout(schedule, 600); } openMenu = false; schedule(); } }, true);
  function start() {
    tick();
    new MutationObserver(function (ms) {
      for (var i = 0; i < ms.length; i++) { var t = ms[i].target; if (t && t.closest && (t.closest("#gsc-gp") || t.closest("#gsc-pt") || t.closest("#gsc-tcset") || t.closest("#gsc-gpm"))) continue; schedule(); return; }
    }).observe(document.body, { childList: true, subtree: true, attributes: true, attributeFilter: ["style"] });
    // leaving the bottom-bar Today only flips a class on <html>; redraw when it does
    new MutationObserver(schedule).observe(document.documentElement, { attributes: true, attributeFilter: ["class"] });
    window.addEventListener("storage", schedule);
  }
  window.gscGroups = { groupsFor: groupsFor, pills: pills, pillGroups: function (r) { return simpOn(r) ? pillIds(r).map(function (id) { return GROUPS[r].filter(function (g) { return g[0] === id; })[0]; }) : null; }, draw: schedule, rankOf: rankOf, herdSnaps: herdSnaps,
    simple: function (cfg) { SIMP = cfg; Object.assign(GROUPS, cfg.groups); Object.assign(VIRT, cfg.virt); Object.assign(virt, cfg.start); schedule(); },
    go: function (r, id) { goItem(r, tabsEl(), id); }, cur: function () { var r = root(); return curItem(r, tabsEl()); }, tcOn: tcOn, label: labelOf, tabs: tabsEl };
  if (document.body) start(); else document.addEventListener("DOMContentLoaded", start);
})();

// v185: every card inside an open Settings group folds on its own. Tap the gold title to open or close it.
// Cards start folded; each card's open/closed is remembered on this phone (settings display only, never records).
(function () {
  "use strict";
  var K = "gx:cardfold";
  function get() { try { return JSON.parse(localStorage.getItem(K) || "{}") || {}; } catch (e) { return {}; } }
  function keyOf(card, h) {
    var grp = card.closest(".gx-setgrp"), g = grp && grp.querySelector(".gx-h, button, summary");
    return String((g && g.textContent) || "").trim().replace(/\s*\d[\s\S]*$/, "").slice(0, 40) + "|" + String(h.textContent || "").trim().replace(/\s*\(\d+\)\s*$/, "");
  }
  function paint() {
    var st = get();
    // v186: What You See replaces Tab Order (same settings), so hide the old card next to it
    [].forEach.call(document.querySelectorAll(".gx-setbody"), function (bd) {
      var cards = [].slice.call(bd.querySelectorAll(".gx-setslot > .gx-card > .gx-h:first-child")), see = cards.some(function (h) { return /^what you see$/i.test(String(h.textContent || "").trim()); });
      cards.forEach(function (h) { var slot = h.parentNode.parentNode, hide = see && /^tab order$/i.test(String(h.textContent || "").trim()); if ((slot.style.display === "none") !== hide) slot.style.display = hide ? "none" : ""; });
    });
    [].forEach.call(document.querySelectorAll(".gx-setbody .gx-setslot > .gx-card"), function (card) {
      var h = card.firstElementChild; if (!h || !h.classList.contains("gx-h")) return;
      var k = keyOf(card, h), open = st[k] === 1;
      if (h.getAttribute("data-gscfh") !== "1") { h.setAttribute("data-gscfh", "1"); h.setAttribute("role", "button"); h.setAttribute("tabindex", "0"); }
      if (card.getAttribute("data-gscfold") !== (open ? "0" : "1")) card.setAttribute("data-gscfold", open ? "0" : "1");
      if (h.getAttribute("aria-expanded") !== String(open)) h.setAttribute("aria-expanded", String(open));
      h.__gscKey = k;
    });
  }
  function flip(h) {
    var st = get(), k = h.__gscKey; if (!k) return;
    if (st[k] === 1) delete st[k]; else st[k] = 1;
    try { localStorage.setItem(K, JSON.stringify(st)); } catch (e) {}
    paint();
  }
  document.addEventListener("click", function (e) {
    var h = e.target.closest && e.target.closest('[data-gscfh="1"]'); if (!h || e.target.closest("button, a, input, select, label")) return;
    e.preventDefault(); flip(h);
  }, true);
  document.addEventListener("keydown", function (e) {
    if (e.key !== "Enter" && e.key !== " ") return;
    var h = e.target && e.target.getAttribute && e.target.getAttribute("data-gscfh") === "1" ? e.target : null; if (!h) return;
    e.preventDefault(); flip(h);
  });
  var css = document.createElement("style");
  css.textContent =
    '.gx-setslot > .gx-card[data-gscfold="1"] > :not(:first-child){display:none!important}' +
    '.gx-setslot > .gx-card[data-gscfold="1"] > .gx-h{margin-bottom:0!important}' +
    '.gx-setslot > .gx-card > .gx-h[data-gscfh="1"]{cursor:pointer;min-height:28px;user-select:none;-webkit-user-select:none}' +
    '.gx-setslot > .gx-card > .gx-h[data-gscfh="1"]::after{content:"▾";margin-left:auto;font-size:14px;opacity:.8}' +
    '.gx-setslot > .gx-card[data-gscfold="1"] > .gx-h[data-gscfh="1"]::after{content:"▸"}' +
    '.gx-setslot > .gx-card[data-gscfold="1"]{padding-top:14px!important;padding-bottom:14px!important}';
  (document.head || document.documentElement).appendChild(css);
  var q = 0;
  new MutationObserver(function () { if (q) return; q = 1; requestAnimationFrame(function () { q = 0; paint(); }); })
    .observe(document.documentElement, { childList: true, subtree: true });
})();

// v207: showman tour. Same look as the owner's App Tour (dimmed screen, gold spotlight, white card with Next / Back / Skip).
// Shows on its own the first time a showman opens the app with their code on a phone; replay from More > Take the tour again.
(function () {
  var SM = window.__gscShowman;
  if (!SM || !SM.h) return;
  var KEY = "gsc-smtour-done:" + String(SM.h).slice(0, 12); // not under "gsc:", so it isn't wiped and is per code
  function nav(g) { return document.querySelector('#gsc-smbar button[data-g="' + g + '"]'); }
  function go(g) { var b = nav(g); if (b && !b.classList.contains("on")) b.click(); }
  function name() { try { var r = JSON.parse(localStorage.getItem("gsc:__smroot") || "{}"); return r.label || ""; } catch (e) { return ""; } }
  var STEPS = [
    { t: "Welcome!", x: function () { return "This is your showman view of Gehret Sheep Co" + (name() ? " for " + name() : "") + ". Want a quick tour? It shows where everything is, one step at a time. Tap Next to go on or Skip any time."; }, intro: 1 },
    { t: "My Lambs", x: "Your lambs for the year. Tap a lamb to see its details, add a weight, feed, exercise or health record.", g: "lambs", el: function () { return document.getElementById("gsc-smlf") || nav("lambs"); } },
    { t: "Pick the year", x: "Switch show years here.", g: "lambs", el: function () { var s = document.querySelector("#root select"); return s && s.offsetParent ? s : null; } },
    { t: "Summary", x: "Your next show, which lambs are due to be weighed, and a quick look at each lamb. The Weekly Report is here too.", g: "today", el: function () { return nav("today"); } },
    { t: "Data", x: "Weights, Feeds, Exercise and Health. Add a weigh-in here and watch each lamb\u2019s gain on the graph.", g: "data", el: function () { return nav("data"); } },
    { t: "Shows", x: "The show calendar (only shows your lambs are entered in) and your show results.", g: "shows", el: function () { return nav("shows"); } },
    { t: "More", x: "Make a PDF or Excel file of your records, see what\u2019s waiting to send, or replay this tour.", g: "more", el: function () { return nav("more"); } },
    { t: "How your entries work", x: "Anything you add or change is sent to Gehret Sheep Co on its own, a moment after you save. If there\u2019s no signal, it sends as soon as there is. It goes into the farm\u2019s records as soon as Gehret Sheep Co\u2019s app gets it. You can fix or delete only entries you made." },
    { t: "That\u2019s the tour", x: "Replay it any time from More \u2192 Take the tour again.", end: 1 }
  ];
  var ix = 0, box = null, iv = null;
  function el(s) { try { return s.el ? s.el() : null; } catch (e) { return null; } }
  function close() { try { localStorage.setItem(KEY, "1"); } catch (e) {} if (box) box.remove(); box = null; clearInterval(iv); go("lambs"); try { window.scrollTo(0, 0); } catch (e) {} }
  function esc(t) { return String(t).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }
  function draw() {
    var s = STEPS[ix], e = el(s), r = e ? e.getBoundingClientRect() : null, vw = window.innerWidth, vh = window.innerHeight, pad = 6;
    if (r && !r.width) r = null;
    var below = !r || r.bottom + 230 < vh, top = !r ? Math.max(80, vh / 2 - 120) : below ? r.bottom + pad + 12 : Math.max(12, r.top - pad - 12 - 220);
    var total = STEPS.filter(function (x) { return !x.intro && !x.end; }).length, num = STEPS.slice(0, ix + 1).filter(function (x) { return !x.intro && !x.end; }).length;
    var txt = typeof s.x === "function" ? s.x() : s.x;
    box.innerHTML = '<div class="smt-block"></div>' +
      (r ? '<div class="smt-spot" style="left:' + (r.left - pad) + "px;top:" + (r.top - pad) + "px;width:" + (r.width + pad * 2) + "px;height:" + (r.height + pad * 2) + 'px"></div>' : '<div class="smt-dim"></div>') +
      '<div class="smt-card" style="top:' + top + 'px"><div class="smt-hd"><b>' + esc(s.t) + "</b>" + (s.intro || s.end ? "" : "<span>Step " + num + " of " + total + "</span>") + "</div><p>" + esc(txt) + '</p><div class="smt-ft">' +
      (s.end ? "<span></span>" : '<button type="button" class="smt-skip">' + (s.intro ? "No thanks" : "Skip tour") + "</button>") +
      "<div>" + (ix > 0 && !s.intro ? '<button type="button" class="smt-back">Back</button>' : "") + '<button type="button" class="smt-next">' + (s.intro ? "Start tour" : s.end ? "Done" : "Next") + "</button></div></div></div>";
  }
  function show(i) {
    ix = i; var s = STEPS[ix]; if (s.g) go(s.g);
    setTimeout(function () { var e = el(s); if (e) try { e.scrollIntoView({ block: "center", behavior: "instant" }); } catch (x) {} if (box) draw(); }, s.g ? 400 : 0);
    if (box) draw();
  }
  function start() {
    if (box) return;
    box = document.createElement("div"); box.id = "gsc-smtour"; box.setAttribute("role", "dialog"); box.setAttribute("aria-label", "Showman tour");
    box.addEventListener("click", function (e) {
      var t = e.target.closest("button"); e.stopPropagation(); if (!t) return;
      if (t.classList.contains("smt-skip")) close();
      else if (t.classList.contains("smt-back")) { if (ix > 0) show(ix - 1); }
      else if (t.classList.contains("smt-next")) { if (ix + 1 >= STEPS.length) close(); else show(ix + 1); }
    });
    document.body.appendChild(box); show(0);
    iv = setInterval(function () { if (box) draw(); }, 500);
  }
  window.gscSMTour = function () { try { localStorage.removeItem(KEY); } catch (e) {} start(); };
  var css = document.createElement("style");
  css.textContent = "#gsc-smtour{position:fixed;inset:0;z-index:10040}" +
    "#gsc-smtour .smt-block{position:fixed;inset:0}" +
    "#gsc-smtour .smt-dim{position:fixed;inset:0;background:rgba(0,0,0,.55);pointer-events:none}" +
    "#gsc-smtour .smt-spot{position:fixed;border-radius:12px;box-shadow:0 0 0 9999px rgba(0,0,0,.55);border:2px solid #C9A961;pointer-events:none;transition:all .2s}" +
    "#gsc-smtour .smt-card{position:fixed;left:12px;right:12px;max-width:460px;margin:0 auto;background:#FFFFFF;border:1px solid #E6DFCF;border-radius:14px;padding:16px;box-shadow:0 8px 24px rgba(0,0,0,.35)}" +
    "#gsc-smtour .smt-hd{display:flex;align-items:center;justify-content:space-between;gap:8px;margin-bottom:4px}" +
    "#gsc-smtour .smt-hd b{font-family:'Playfair Display',serif;font-size:18px;font-weight:600;color:#15120B}" +
    "#gsc-smtour .smt-hd span{font-size:11px;color:#8a857a}" +
    "#gsc-smtour p{font-size:14px;line-height:1.45;color:#333;margin:0 0 12px}" +
    "#gsc-smtour .smt-ft{display:flex;align-items:center;justify-content:space-between;gap:8px}#gsc-smtour .smt-ft>div{display:flex;gap:8px}" +
    "#gsc-smtour .smt-skip{background:none;border:0;color:#6B6457;font-size:14px;padding:8px 4px}" +
    "#gsc-smtour .smt-back{background:#fff;border:1px solid #D9D2C2;color:#15120B;border-radius:999px;padding:8px 16px;font-size:14px;font-weight:600}" +
    "#gsc-smtour .smt-next{background:linear-gradient(180deg,#F0DDAE,#C6A34C);border:0;color:#15120B;border-radius:999px;padding:8px 18px;font-size:14px;font-weight:700}";
  (document.head || document.documentElement).appendChild(css);
  var tries = 0;
  (function wait() {
    var done = null; try { done = localStorage.getItem(KEY); } catch (e) {}
    if (done) return;
    var cov = document.getElementById("gsc-cover-open"); if (nav("lambs") && !(cov && cov.offsetParent) && document.getElementById("gsc-smlf")) { setTimeout(start, 600); return; }
    if (++tries < 60) setTimeout(wait, 700);
  })();
})();
