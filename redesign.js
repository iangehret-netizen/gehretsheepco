// redesign.js — v111 navigation + visual layer (approved design options 1,2,3,4,5,6,7,8,10,12,13,14).
// Sits on top of the app: every original button, form and setting stays in the page and still works.
// To turn the whole layer off, remove the <script src="./redesign.js"> line from index.html.
(function () {
  "use strict";
  if (window.__gscRedesign) return; window.__gscRedesign = true;

  // ---------- colors / helpers ----------
  var INK = "#1B1B1B", GOLD = "#B8963F", GOLD2 = "#E4CC96", GOLDD = "#9A7A2E", CREAM = "#FAF8F3", CREAM2 = "#F3EEE3", LINE = "#E4CC96", SOFT = "#6B6457", MUTE = "#A39C8C";
  var PAL = ["#E53935", "#1E88E5", "#43A047", "#FB8C00", "#8E24AA", "#00ACC1"];
  var SHEEP = "M544,20 L538,15 L526,11 L462,9 L456,11 L441,26 L438,26 L416,15 L408,16 L402,19 L401,26 L404,35 L414,45 L420,48 L437,51 L442,56 L443,60 L440,99 L435,131 L430,142 L420,150 L338,162 L157,180 L143,185 L133,199 L112,238 L101,263 L99,276 L100,317 L97,325 L86,338 L51,362 L38,376 L31,403 L18,474 L18,483 L21,489 L42,505 L63,517 L88,517 L103,515 L111,510 L115,492 L122,419 L127,396 L133,384 L184,324 L194,315 L202,316 L241,337 L254,340 L264,340 L269,344 L273,344 L408,300 L417,299 L420,302 L422,309 L422,461 L427,474 L434,480 L441,483 L462,486 L471,493 L482,497 L498,497 L509,494 L511,490 L494,299 L495,276 L499,267 L507,257 L510,235 L510,204 L502,150 L499,85 L503,77 L546,38 L547,26Z";
  function sheepSvg(sz) { return '<svg viewBox="-20 -20 616 572" width="' + (sz || 24) + '" height="' + (sz || 24) + '" fill="currentColor" aria-hidden="true"><path d="' + SHEEP + '"/></svg>'; }
  var IC = {
    today: '<path d="M3 10.5 12 3l9 7.5V20a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z"/>',
    herd: '<path d="M3 21V10l9-6 9 6v11z"/><path d="M9 21v-6h6v6"/><path d="M3 10h18"/>',
    farms: '<path d="M12 21s-7-6.2-7-11a7 7 0 0 1 14 0c0 4.8-7 11-7 11z"/><circle cx="12" cy="10" r="2.5"/>',
    settings: '<path d="M12.22 2h-.44a2 2 0 0 0-2 2v.18a2 2 0 0 1-1 1.73l-.43.25a2 2 0 0 1-2 0l-.15-.08a2 2 0 0 0-2.73.73l-.22.38a2 2 0 0 0 .73 2.73l.15.1a2 2 0 0 1 1 1.72v.51a2 2 0 0 1-1 1.74l-.15.09a2 2 0 0 0-.73 2.73l.22.38a2 2 0 0 0 2.73.73l.15-.08a2 2 0 0 1 2 0l.43.25a2 2 0 0 1 1 1.73V20a2 2 0 0 0 2 2h.44a2 2 0 0 0 2-2v-.18a2 2 0 0 1 1-1.73l.43-.25a2 2 0 0 1 2 0l.15.08a2 2 0 0 0 2.73-.73l.22-.39a2 2 0 0 0-.73-2.73l-.15-.08a2 2 0 0 1-1-1.74v-.5a2 2 0 0 1 1-1.74l.15-.09a2 2 0 0 0 .73-2.73l-.22-.38a2 2 0 0 0-2.73-.73l-.15.08a2 2 0 0 1-2 0l-.43-.25a2 2 0 0 1-1-1.73V4a2 2 0 0 0-2-2z"/><circle cx="12" cy="12" r="3"/>',
    weights: '<path d="M12 3v18"/><path d="M5 7h14"/><path d="M5 7l-3 7a3 3 0 0 0 6 0z"/><path d="M19 7l-3 7a3 3 0 0 0 6 0z"/><path d="M8 21h8"/>',
    feeds: '<path d="M5 8h14l-1.5 12h-11z"/><path d="M8 8a4 4 0 0 1 8 0"/>',
    exercise: '<path d="M22 12h-4l-3 9L9 3l-3 9H2"/>',
    health: '<path d="M12 21s-8-5-8-11a5 5 0 0 1 8-4 5 5 0 0 1 8 4c0 6-8 11-8 11z"/><path d="M12 9v5M9.5 11.5h5"/>',
    calendar: '<rect x="4" y="5" width="16" height="16" rx="2"/><path d="M4 10h16M8 3v4M16 3v4"/>',
    results: '<path d="M8 21h8M12 17v4"/><path d="M7 4h10v5a5 5 0 0 1-10 0z"/><path d="M7 6H4a3 3 0 0 0 3 4M17 6h3a3 3 0 0 1-3 4"/>',
    report: '<path d="M14 3H6v18h12V7z"/><path d="M14 3v4h4M9 13h6M9 17h6"/>',
    sales: '<path d="M3 12V3h9l9 9-9 9z"/><circle cx="7.5" cy="7.5" r="1.5"/>',
    breeding: '<path d="M12 21s-8-5-8-11a5 5 0 0 1 8-4 5 5 0 0 1 8 4c0 6-8 11-8 11z"/>',
    notebook: '<path d="M5 3h12a2 2 0 0 1 2 2v16H7a2 2 0 0 1-2-2z"/><path d="M9 7h6M9 11h6"/>',
    log: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
    search: '<circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/>',
    grid: '<rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/>',
    plus: '<path d="M12 5v14M5 12h14"/>',
    farm: '<path d="M3 21V10l9-6 9 6v11z"/><path d="M9 21v-6h6v6"/>',
    records: '<path d="M14 3H6v18h12V7z"/><path d="M14 3v4h4"/>',
    data: '<ellipse cx="12" cy="5" rx="8" ry="3"/><path d="M4 5v14c0 1.7 3.6 3 8 3s8-1.3 8-3V5"/><path d="M4 12c0 1.7 3.6 3 8 3s8-1.3 8-3"/>'
  };
  function icon(k, sz) {
    if (k === "sheep") return sheepSvg(sz);
    return '<svg viewBox="0 0 24 24" width="' + (sz || 24) + '" height="' + (sz || 24) + '" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + (IC[k] || IC.grid) + '</svg>';
  }
  function esc(s) { return String(s == null ? "" : s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }
  function mk(tag, cls, html) { var e = document.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; return e; }
  var PFX = (function () { try { for (var i = 0; i < localStorage.length; i++) { var k = localStorage.key(i); var m = /^(.*)sheepwrld:years$/.exec(k); if (m) return m[1]; } } catch (e) {} return "gsc:"; })();
  function lsGet(k) { try { var v = localStorage.getItem(PFX + k); return v == null ? null : JSON.parse(v); } catch (e) { return null; } }
  function pref(k, d) { try { var v = localStorage.getItem("gsc-rd:" + k); return v == null ? d : JSON.parse(v); } catch (e) { return d; } }
  function setPref(k, v) { try { localStorage.setItem("gsc-rd:" + k, JSON.stringify(v)); } catch (e) {} }
  function norm(s) { return String(s || "").toLowerCase().replace(/\s+/g, " ").trim(); }
  function num(v) { var n = parseFloat(String(v == null ? "" : v).replace(/[^0-9.\-]/g, "")); return isFinite(n) ? n : null; }
  function dnum(s) {
    if (!s) return null; s = String(s).trim();
    var m = /^(\d{4})-(\d{1,2})-(\d{1,2})/.exec(s); if (m) return new Date(+m[1], +m[2] - 1, +m[3], 12).getTime();
    m = /^(\d{1,2})[\/\-.](\d{1,2})[\/\-.](\d{2,4})/.exec(s); if (m) { var y = +m[3]; if (y < 100) y += 2000; return new Date(y, +m[1] - 1, +m[2], 12).getTime(); }
    var t = Date.parse(s); return isFinite(t) ? t : null;
  }
  var DAY = 864e5;
  function today0() { var d = new Date(); d.setHours(12, 0, 0, 0); return d.getTime(); }
  function fmtD(s) { var t = dnum(s); if (t == null) return s || ""; var d = new Date(t); return (d.getMonth() + 1) + "/" + d.getDate() + "/" + String(d.getFullYear()).slice(2); }
  var MON = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
  function money(n) { return "$" + Math.round(n).toLocaleString(); }
  function curYear() { return window.__gscYear || String(new Date().getFullYear()); }
  function yearData(y) { return lsGet("sheepwrld:showbarn:" + (y || curYear())) || {}; }
  function years() { return (lsGet("sheepwrld:years") || []).filter(function (y) { return y !== "All Time"; }); }
  function herd() { return lsGet("sheepwrld:herd") || {}; }
  function tabKey() { return window.__gscTab || ""; }
  function fib(el) { if (!el) return null; for (var k in el) if (k.indexOf("__reactFiber") === 0) return el[k]; return null; }
  function rowKey(el, idx) { var g = fib(el), s = 0; while (g && s < 6) { if (g.key != null && (!idx || idx[g.key])) return g.key; g = g.return; s++; if (g && typeof g.type === "string") break; } return null; }
  function isSM() { return !!window.__gscShowman; }

  // ---------- where am I ----------
  var ROOTS = { showbarn: { label: "Show Lambs", sec: "sl" }, herd: { label: "Herd View", sec: "hd" }, otherfarms: { label: "Other Farms", sec: "of" } };
  function rootBtn(r) { return document.querySelector('.gx-rootbar button[data-root="' + r + '"]'); }
  function isActiveBtn(b) { var s = (b.getAttribute("style") || ""); return /background:\s*rgb\(184, 150, 63\)/.test(s) || /background:\s*rgb\(27, 27, 27\)/.test(s) || /font-weight:\s*(6|7)00/.test(s); }
  function activeRoot() { var bs = document.querySelectorAll(".gx-rootbar button[data-root]"); for (var i = 0; i < bs.length; i++) if (/background:\s*rgb\(184, 150, 63\)/.test(bs[i].getAttribute("style") || "")) return bs[i].getAttribute("data-root"); return "showbarn"; }
  function tabBtns() { return [].slice.call(document.querySelectorAll(".gx-body .gx-tabs > button")); }
  function activeTabBtn() { var b = tabBtns(); for (var i = 0; i < b.length; i++) if (/background:\s*rgb\((27, 27, 27|184, 150, 63)\)/.test(b[i].getAttribute("style") || "")) return b[i]; return null; }
  function tabLabel() { var b = activeTabBtn(); return b ? b.textContent.trim() : ""; }
  function isSettingsTab() { return /^settings$/i.test(tabLabel()); }
  function goRoot(r) { var b = rootBtn(r); if (b) b.click(); }
  function goTab(label) { var b = tabBtns().filter(function (x) { return x.textContent.trim() === label; })[0]; if (b) { b.click(); return true; } return false; }
  function setYear(y) {
    var sel = document.querySelector(".gx-hdr select"); if (!sel || sel.value === y) return;
    if (![].some.call(sel.options, function (o) { return o.value === y; })) return;
    var setter = Object.getOwnPropertyDescriptor(HTMLSelectElement.prototype, "value").set; setter.call(sel, y);
    sel.dispatchEvent(new Event("change", { bubbles: true }));
  }
  function later(fn, ms) { setTimeout(fn, ms || 60); }

  // ---------- CSS ----------
  var css = [
    "html,body{max-width:100%;overflow-x:clip;overscroll-behavior-x:none;touch-action:pan-x pan-y;-webkit-text-size-adjust:100%;text-size-adjust:100%}",
    "body{padding-bottom:calc(66px + env(safe-area-inset-bottom))}",
    ".gx-rootbar{display:none!important}",
    "#gsc-update-banner{bottom:calc(76px + env(safe-area-inset-bottom))!important}",
    "#gsc-sync-pill{bottom:calc(72px + env(safe-area-inset-bottom))!important}",
    // bottom bar
    "#rd-bar{position:fixed;left:0;right:0;bottom:0;z-index:9980;background:#141414;border-top:1px solid #2a2a2a;display:flex;justify-content:space-around;align-items:stretch;padding:6px 4px calc(6px + env(safe-area-inset-bottom));box-sizing:border-box;max-width:100vw}",
    "#rd-bar button{flex:1 1 0;min-width:0;background:none;border:0;color:#8F8A7E;display:flex;flex-direction:column;align-items:center;gap:3px;padding:6px 2px;border-radius:12px;font:600 10.5px -apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif;letter-spacing:.01em;cursor:pointer}",
    "#rd-bar button svg{width:24px;height:24px;flex-shrink:0}",
    "#rd-bar button span{white-space:nowrap;overflow:hidden;text-overflow:ellipsis;max-width:100%}",
    "#rd-bar button.on{color:" + GOLD2 + ";background:#3A3427}",
    // back bar
    // ===== mockup theme: cream page, compact dark header, pill tabs, serif page titles =====
    "html:not(.rd-off){background:" + INK + "!important}",
    "html:not(.rd-off) body{background:" + INK + "!important}",
    "html:not(.rd-off) #root > div.min-h-screen{background:" + CREAM + "!important}",
    "html:not(.rd-off) .gx-hdr{background:" + INK + ";box-shadow:0 0 0 100vmax " + INK + ";clip-path:inset(0 -100vmax);padding-bottom:14px!important;max-width:none!important}",
    "html:not(.rd-off) .gx-hdr > .flex.items-start{max-width:72rem;margin:0 auto;gap:10px!important}",
    "html:not(.rd-off) .gx-hdr .text-xs.uppercase{display:none!important}",
    // solid black band behind the clock/battery (taller than the status bar so the iPhone's edge blur only ever sees black)
    "html:not(.rd-off) body::before{height:calc(env(safe-area-inset-top) + 26px)!important;background:" + INK + "!important;z-index:9985!important}",
    "html:not(.rd-off) .gx-hdr{padding-top:calc(env(safe-area-inset-top) + 30px)!important}",
    // header centred: logo + name, then the year picker
    "html:not(.rd-off) .gx-hdr > .flex.items-start{flex-direction:column!important;align-items:center!important;text-align:center}",
    "html:not(.rd-off) .gx-hdr > .flex.items-start > div{width:100%;display:flex;flex-direction:column;align-items:center}",
    "html:not(.rd-off) .gx-hdr h1{justify-content:center!important}",
    "html:not(.rd-off) .gx-hdr > .flex.items-start > div:last-child{align-items:center!important}",
    "html:not(.rd-off) .gx-hdr > .flex.items-start > div:last-child > div{justify-content:center!important;max-width:520px}",
    // page title centred
    "#rd-ptitle{text-align:center}",
    "html:not(.rd-off) .gx-hdr h1{font-size:22px!important;line-height:1.2!important}",
    "html:not(.rd-off) .gx-hdr h1 img{height:34px!important;margin-right:10px!important}",
    "html:not(.rd-off) .gx-hdr select,html:not(.rd-off) .gx-hdr button{min-height:36px!important;border-radius:999px!important;font-size:14px!important;padding-top:6px!important;padding-bottom:6px!important}",
    "html:not(.rd-off) .gx-hdr select{padding-left:14px!important}",
    "html:not(.rd-off) .gx-body{padding-top:14px!important}",
    "html:not(.rd-off) .gx-body > .gx-tabs{flex-wrap:nowrap!important;overflow-x:auto;scrollbar-width:none;gap:6px!important;margin-bottom:14px!important;padding-bottom:2px}",
    "html:not(.rd-off) .gx-body > .gx-tabs::-webkit-scrollbar{display:none}",
    "html:not(.rd-off) .gx-body > .gx-tabs > button{flex-shrink:0;min-height:34px!important;padding:6px 14px!important;border-radius:999px!important;background:#fff!important;border:1px solid " + GOLD2 + "!important;color:" + GOLDD + "!important;font-size:13.5px!important;font-weight:600!important;box-shadow:none!important;white-space:nowrap}",
    "html:not(.rd-off) .gx-body > .gx-tabs > button[style*='background: rgb(27, 27, 27)']{background:" + GOLD + "!important;border-color:" + GOLD + "!important;color:" + INK + "!important}",
    "html:not(.rd-off) .gx-body > .gx-tabs > button.rd-allbtn{background:" + INK + "!important;color:" + GOLD2 + "!important;border-color:" + INK + "!important}",
    "#rd-ptitle{margin:0 0 10px}",
    "#rd-ptitle h2{font-family:'Playfair Display',Georgia,serif;font-size:27px;font-weight:600;color:" + INK + ";margin:0;line-height:1.15}",
    "#rd-ptitle div{font-size:13px;color:" + SOFT + ";margin-top:3px}",
    "html.rd-off #rd-ptitle{display:none}",
    // ===== pop-ups and forms in the same style =====
    // every pop-up (record pop-ups, View, trees, sibs, Add/Edit forms) slides up from the bottom on phones
    "@keyframes rdUp{from{transform:translateY(40px);opacity:.4}to{transform:none;opacity:1}}",
    "@media (max-width:760px){" +
      "html:not(.rd-off) #gsc-v90-pop,html:not(.rd-off) #gsc-view-pop,html:not(.rd-off) .gx-modal-wrap{align-items:flex-end!important;padding:40px 0 0!important}" +
      "html:not(.rd-off) #gsc-v90-pop > div,html:not(.rd-off) #gsc-view-pop > div,html:not(.rd-off) .gx-modal-wrap > .gx-modal{max-width:100%!important;width:100%!important;border:0!important;border-radius:22px 22px 0 0!important;margin-top:auto!important;padding:22px 16px calc(22px + env(safe-area-inset-bottom))!important;background:" + CREAM + "!important;box-shadow:0 -10px 34px rgba(0,0,0,.3)!important;position:relative;animation:rdUp .2s ease-out;box-sizing:border-box}" +
      "html:not(.rd-off) #gsc-v90-pop > div::before,html:not(.rd-off) #gsc-view-pop > div::before,html:not(.rd-off) .gx-modal-wrap > .gx-modal::before{content:'';position:absolute;top:8px;left:50%;width:40px;height:5px;margin-left:-20px;border-radius:3px;background:#D8D0BE}" +
    "}",
    "html:not(.rd-off) #gsc-v90-pop > div,html:not(.rd-off) #gsc-view-pop > div,html:not(.rd-off) .gx-modal-wrap > .gx-modal{border-radius:18px;border-color:" + GOLD2 + "!important}",
    // fields: same rounded white boxes everywhere, 16px text so iPhone never zooms in
    "html:not(.rd-off) .gx-body input:not([type=checkbox]):not([type=radio]):not([type=range]):not([type=file]):not([type=color]),html:not(.rd-off) .gx-body select,html:not(.rd-off) .gx-body textarea,html:not(.rd-off) .gx-modal input:not([type=checkbox]):not([type=radio]):not([type=range]):not([type=file]):not([type=color]),html:not(.rd-off) .gx-modal select,html:not(.rd-off) .gx-modal textarea,html:not(.rd-off) #gsc-v90-pop input:not([type=checkbox]):not([type=radio]),html:not(.rd-off) #gsc-v90-pop select,html:not(.rd-off) #gsc-v90-pop textarea{border:1px solid " + GOLD2 + "!important;border-radius:12px!important;background-color:#fff!important;font-size:16px!important;min-height:42px;box-sizing:border-box;color:" + INK + "}",
    "html:not(.rd-off) .gx-body textarea,html:not(.rd-off) .gx-modal textarea{min-height:84px}",
    "html:not(.rd-off) .gx-modal-wrap{z-index:9993!important}",
    "html:not(.rd-off) .gx-body input[type=date],html:not(.rd-off) .gx-modal input[type=date],html:not(.rd-off) .gx-body input[type=time]{min-width:9.5em!important;flex:1 1 auto}",
    // phone forms: one field per line so labels never squash together
    "@media (max-width:640px){html:not(.rd-off) .gx-body .grid:has(input:not([type=checkbox]),select,textarea),html:not(.rd-off) .gx-modal .grid:has(input:not([type=checkbox]),select,textarea){grid-template-columns:minmax(0,1fr)!important}html:not(.rd-off) .gx-body .grid:has(input:not([type=checkbox]),select,textarea) > *,html:not(.rd-off) .gx-modal .grid:has(input:not([type=checkbox]),select,textarea) > *{grid-column:1 / -1!important}}",
    "html:not(.rd-off) .gx-body input:focus,html:not(.rd-off) .gx-body select:focus,html:not(.rd-off) .gx-body textarea:focus,html:not(.rd-off) .gx-modal input:focus,html:not(.rd-off) .gx-modal select:focus,html:not(.rd-off) .gx-modal textarea:focus{outline:none!important;border-color:" + GOLD + "!important;box-shadow:0 0 0 3px rgba(184,150,63,.18)!important}",
    "html:not(.rd-off) .gx-body input[type=checkbox],html:not(.rd-off) .gx-modal input[type=checkbox]{accent-color:" + GOLD + ";width:18px;height:18px}",
    // inside cards: cream sub-blocks become white cards with a gold edge, like the mockups
    "html:not(.rd-off) .gx-body .gx-card [style*='background: rgb(250, 248, 243)'][style*='border-radius']:not(button):not(td):not(tr){background:#fff!important;border:1px solid " + GOLD2 + "!important}",
    "html:not(.rd-off) .gx-modal [style*='background: rgb(250, 248, 243)'][style*='border-radius']:not(button){background:#fff!important;border:1px solid " + GOLD2 + "!important}",
    "html:not(.rd-off) .gx-body button[style*='background: rgb(27, 27, 27)']:not(.rd-allbtn),html:not(.rd-off) .gx-body button[style*='border-radius: 999px'][style*='background: rgb(247, 239, 221)']{background:" + GOLD + "!important;color:" + INK + "!important;border-color:" + GOLD + "!important}",
    "html:not(.rd-off) .gx-body button.w-full.text-left:not(.p-3):not(.rd-tile){border:1px solid " + GOLD2 + "!important;border-radius:12px!important;margin-bottom:6px;background-color:#fff}",
    "html:not(.rd-off) .gx-body button.w-full.text-left:not(.p-3)[style*='background: rgb(250, 248, 243)'][style*='font-weight: 600']{background:#FBF3DF!important;border-color:" + GOLD + "!important}",
    "html.rd-backon #rd-ptitle{display:none}",
    // back bar (option 4 mockup)
    "#rd-back{position:sticky;top:calc(env(safe-area-inset-top) + 26px);z-index:40;display:flex;align-items:center;gap:10px;background:#fff;border-bottom:1px solid " + GOLD2 + ";padding:8px 14px;min-height:52px;box-sizing:border-box;max-width:100%;overflow:hidden}",
    "#rd-back.rd-hide{display:none}",
    "#rd-back button.rd-bk{flex-shrink:0;width:32px;height:32px;border-radius:50%;background:" + CREAM2 + ";border:0;color:" + GOLDD + ";font-size:22px;line-height:1;display:flex;align-items:center;justify-content:center;padding:0 0 2px;cursor:pointer}",
    "#rd-back .rd-path{min-width:0;flex:1;overflow:hidden}",
    "#rd-back .rd-path small{display:block;font-size:11.5px;color:" + MUTE + ";white-space:nowrap;overflow:hidden;text-overflow:ellipsis}",
    "#rd-back .rd-path b{display:block;font-size:16px;font-weight:700;color:" + INK + ";white-space:nowrap;overflow:hidden;text-overflow:ellipsis}",
    "html.rd-today .gx-body{display:none!important}",
    "#rd-today{background:" + CREAM + ";padding:14px max(16px, calc((100% - 72rem) / 2 + 16px)) 28px;box-sizing:border-box;min-height:70vh}",
    "html:not(.rd-today) #rd-today{display:none!important}",
    ".rd-tday{font-size:13px;color:" + SOFT + "}",
    ".rd-ttl{font-family:'Playfair Display',Georgia,serif;font-size:27px;font-weight:600;color:" + INK + ";margin:0 0 12px;line-height:1.15}",
    "#rd-today .rd-card{background:none;border:0;padding:0}",
    "#rd-today .rd-card .rd-li{background:#fff;border:1px solid " + LINE + "!important;border-radius:14px;padding:10px 14px;margin-bottom:8px}",
    "#rd-today .rd-card .rd-li .rd-dot{display:none}",
    // tiles
    ".rd-tiles{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px}",
    ".rd-tile{background:#fff;border:1px solid " + LINE + ";border-radius:16px;padding:12px 13px;min-width:0;text-align:left;cursor:pointer;font:inherit;color:" + INK + "}",
    ".rd-tile .k{font-size:10px;letter-spacing:.08em;text-transform:uppercase;color:" + GOLDD + ";font-weight:700}",
    ".rd-tile .v{font-size:23px;font-weight:700;line-height:1.15;margin-top:4px;overflow-wrap:anywhere;color:" + INK + "}",
    ".rd-tile .s{font-size:12px;color:" + SOFT + ";margin-top:2px;overflow-wrap:anywhere}",
    ".rd-h{font-size:11px;letter-spacing:.12em;text-transform:uppercase;color:" + GOLDD + ";font-weight:700;margin:18px 2px 8px}",
    ".rd-card{background:#fff;border:1px solid " + LINE + ";border-radius:16px;padding:4px 14px;box-sizing:border-box;max-width:100%}",
    ".rd-li{display:flex;align-items:center;gap:10px;padding:11px 0;border-bottom:1px solid #F1EBDD;min-width:0;cursor:pointer}",
    ".rd-li:last-child{border-bottom:0}",
    ".rd-li .t{flex:1;min-width:0}",
    ".rd-li .t b{display:block;font-size:15px;color:" + INK + ";overflow:hidden;text-overflow:ellipsis;white-space:nowrap}",
    ".rd-li .t small{display:block;font-size:12px;color:" + SOFT + ";overflow:hidden;text-overflow:ellipsis;white-space:nowrap}",
    ".rd-li .r{font-size:12px;color:" + MUTE + ";flex-shrink:0;text-align:right}",
    ".rd-dot{width:9px;height:9px;border-radius:50%;flex-shrink:0}",
    ".rd-res .rd-li{padding-right:20px;position:relative}",
    ".rd-res .rd-li::after{content:'\\203A';position:absolute;right:2px;top:50%;transform:translateY(-50%);color:#C9BFA8;font-size:20px}",
    ".rd-empty{font-size:13px;color:" + MUTE + ";padding:14px 2px;text-align:center}",
    // all-grid button in the sub-tab row
    ".gx-tabs > button.rd-allbtn{display:inline-flex;align-items:center;gap:6px;background:" + INK + ";color:" + GOLD2 + ";border:1px solid " + GOLD + ";border-radius:10px;font-weight:700;flex-shrink:0}",
    ".gx-tabs > button.rd-allbtn svg{width:16px;height:16px}",
    // sheets
    ".rd-bd{position:fixed;inset:0;background:rgba(0,0,0,.42);z-index:9994}",
    ".rd-sheet{position:fixed;left:0;right:0;bottom:0;z-index:9995;background:" + CREAM + ";border-radius:22px 22px 0 0;max-height:88vh;overflow-y:auto;overflow-x:hidden;padding:8px 16px calc(18px + env(safe-area-inset-bottom));box-sizing:border-box;box-shadow:0 -10px 34px rgba(0,0,0,.3);max-width:640px;margin:0 auto;-webkit-overflow-scrolling:touch}",
    ".rd-grab{width:40px;height:5px;border-radius:3px;background:#D8D0BE;margin:2px auto 10px}",
    ".rd-search{display:flex;align-items:center;gap:8px;background:#fff;border:1px solid " + LINE + ";border-radius:14px;padding:0 12px;color:" + MUTE + "}",
    ".rd-search input{flex:1;min-width:0;border:0;outline:0;background:none;font-size:16px;padding:12px 0;color:" + INK + "}",
    ".rd-grid{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:9px}",
    ".rd-gt{background:#fff;border:1px solid " + LINE + ";border-radius:14px;padding:13px 4px 10px;display:flex;flex-direction:column;align-items:center;gap:6px;font:600 12px/1.2 -apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif;color:" + INK + ";min-width:0;cursor:pointer;text-align:center}",
    ".rd-gt svg{color:" + GOLD + "}",
    ".rd-gt span{max-width:100%;overflow-wrap:anywhere}",
    ".rd-gt.on{background:" + GOLD + ";color:" + INK + ";border-color:" + GOLD + "}",
    ".rd-gt.on svg{color:" + INK + "}",
    ".rd-qa{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:8px}",
    ".rd-sttl{font-family:'Playfair Display',Georgia,serif;font-size:22px;font-weight:600;color:" + INK + ";margin:2px 2px 10px}",
    ".rd-qhead{display:flex;justify-content:space-between;align-items:center;margin:14px 2px 6px}",
    ".rd-qhead button{background:none;border:0;color:" + GOLDD + ";font-size:12.5px;font-weight:600;padding:0}",
    ".rd-qa::-webkit-scrollbar{display:none}",
    ".rd-qa button{display:flex;align-items:center;justify-content:center;background:" + GOLD + ";color:" + INK + ";border:0;border-radius:12px;padding:12px 4px;font-weight:700;font-size:14px;min-width:0;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}",
    ".rd-qa button svg{width:16px;height:16px}",
    ".rd-grp{font-size:10.5px;letter-spacing:.1em;text-transform:uppercase;color:" + GOLDD + ";font-weight:700;margin:14px 2px 6px}",
    // profile
    "#rd-prof{position:fixed;inset:0;z-index:9990;background:" + CREAM + ";overflow-y:auto;overflow-x:hidden;-webkit-overflow-scrolling:touch;padding-bottom:calc(30px + env(safe-area-inset-bottom))}",
    "#rd-prof .rd-ph{background:" + INK + ";color:#fff;padding:calc(8px + env(safe-area-inset-top)) 12px 0;text-align:center;position:sticky;top:0;z-index:3}",
    "#rd-prof .rd-ptop{display:flex;justify-content:space-between;align-items:center;min-height:36px}",
    "#rd-prof .rd-ptop button{background:none;border:0;color:" + GOLD2 + ";font-size:28px;line-height:1;padding:2px 10px;min-width:44px;min-height:36px;cursor:pointer}",
    "#rd-prof .rd-ptop button.dots{font-size:22px;letter-spacing:2px;font-weight:700}",
    "#rd-prof .rd-nm{font-family:'Playfair Display',Georgia,serif;font-size:34px;font-weight:600;line-height:1.1;margin:2px 8px 0;overflow-wrap:anywhere}",
    "#rd-prof .rd-tag{color:" + GOLD2 + ";font-size:15px;letter-spacing:.03em;margin-top:6px;overflow-wrap:anywhere}",
    "#rd-prof .rd-pchips{display:flex;flex-wrap:wrap;justify-content:center;gap:8px;margin:12px 6px 4px}",
    "#rd-prof .rd-pchips span{border:1px solid #8C7440;color:" + GOLD2 + ";border-radius:999px;padding:4px 13px;font-size:13px;max-width:100%;overflow-wrap:anywhere}",
    "#rd-prof .rd-ptabs{display:flex;gap:2px;overflow-x:auto;scrollbar-width:none;margin:8px -12px 0;padding:0 8px;justify-content:flex-start}",
    "#rd-prof .rd-ptabs::-webkit-scrollbar{display:none}",
    "#rd-prof .rd-ptabs button{flex-shrink:0;background:none;border:0;border-bottom:3px solid transparent;color:#8F8A7E;padding:10px 9px 9px;font-size:15px;font-weight:600;cursor:pointer}",
    "#rd-prof .rd-ptabs button.on{color:" + GOLD2 + ";border-bottom-color:" + GOLD + "}",
    "@media (min-width:480px){#rd-prof .rd-ptabs{justify-content:center}}",
    ".rd-pcard{display:block;width:100%;text-align:left;background:#fff;border:1px solid " + LINE + ";border-radius:16px;padding:12px 14px;margin-top:10px;box-sizing:border-box;position:relative;font:inherit;color:" + INK + "}",
    ".rd-pcard .k{font-size:10.5px;letter-spacing:.1em;text-transform:uppercase;color:" + GOLDD + ";font-weight:700}",
    ".rd-pcard .v{font-size:16.5px;font-weight:700;margin-top:4px;overflow-wrap:anywhere;padding-right:16px}",
    ".rd-pcard .s{font-size:13px;color:" + SOFT + ";margin-top:2px;overflow-wrap:anywhere;padding-right:16px}",
    ".rd-pcard.go::after{content:'\\203A';position:absolute;right:14px;top:50%;transform:translateY(-50%);color:#C9BFA8;font-size:22px}",
    ".rd-pbody{padding:6px 16px 10px;max-width:720px;margin:0 auto;box-sizing:border-box}",
    ".rd-acts{display:flex;flex-wrap:wrap;gap:8px;padding:12px 16px 0;max-width:720px;margin:0 auto;box-sizing:border-box}",
    ".rd-acts button{border:1px solid #D9C089;background:#fff;color:" + GOLDD + ";border-radius:999px;padding:8px 15px;font-weight:700;font-size:13.5px;display:inline-flex;align-items:center;gap:6px}",
    ".rd-acts button.pri{background:linear-gradient(180deg," + GOLD2 + "," + GOLD + ");color:" + INK + ";border:0}",
    ".rd-acts button.del{color:#B23A3A;border-color:#E0B4B4}",
    ".rd-acts button svg{width:15px;height:15px}",
    ".rd-kv{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:8px}",
    ".rd-kv div{background:#fff;border:1px solid #EFE6D2;border-radius:12px;padding:8px 10px;min-width:0}",
    ".rd-kv small{display:block;font-size:10px;letter-spacing:.07em;text-transform:uppercase;color:" + GOLDD + ";font-weight:700}",
    ".rd-kv span{display:block;font-size:14.5px;color:" + INK + ";font-weight:600;overflow-wrap:anywhere;margin-top:1px}",
    // rows (option 8)
    ".rd-rowsimple td.gx-act{display:none!important}",
    ".rd-sub{display:block;font-size:11.5px;color:" + MUTE + ";font-weight:400;margin-top:1px;white-space:normal;line-height:1.25}",
    ".rd-chip{display:inline-block;margin-left:6px;padding:1px 8px;border-radius:999px;border:1px solid " + GOLD + ";color:" + GOLDD + ";font-size:10.5px;font-weight:700;vertical-align:1px;background:#FBF6E9;white-space:nowrap}",
    ".rd-rowsimple tbody tr{cursor:pointer}",
    // fold-up years (option 10)
    ".rd-fold-hide{display:none!important}",
    ".rd-yh{cursor:pointer;user-select:none;-webkit-user-select:none}",
    ".rd-yhbox{display:flex!important;align-items:center;gap:8px;border-radius:12px;padding:10px 12px!important;background:" + INK + ";color:" + GOLD2 + "!important;margin:4px 0 8px;border:1px solid " + INK + "}",
    ".rd-yh.rd-closed .rd-yhbox,.rd-yhbox.rd-closed{background:#fff;color:" + INK + "!important;border-color:" + GOLD2 + "}",
    ".rd-yhbox,.rd-yhbox *{text-transform:none!important;letter-spacing:0!important}",
    ".rd-yhbox{font-family:'Playfair Display',Georgia,serif!important;font-size:17px!important;font-weight:600!important}",
    ".rd-yhbox .rd-ycount{flex:1;text-align:right;color:inherit!important;opacity:.85;font:500 12px -apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif!important;margin:0}",
    ".rd-yhbox .rd-ycar{order:9;width:auto;font-family:sans-serif}",
    ".rd-yh .rd-ycar{display:inline-block;width:14px;color:" + GOLD + ";font-weight:700;transition:transform .15s}",
    ".rd-yh.rd-closed .rd-ycar{transform:rotate(-90deg)}",
    ".rd-ycount{font-weight:500;color:" + MUTE + ";text-transform:none;letter-spacing:0;margin-left:6px;font-size:11.5px}",
    ".rd-foldbar{display:flex;gap:8px;justify-content:flex-end;margin:0 0 8px}",
    ".rd-foldbar button{border:1px solid #DDD8CC;background:#fff;color:" + SOFT + ";border-radius:999px;padding:4px 12px;font-size:12px;font-weight:600}",
    // weights + calendar cards
    ".rd-wcard{background:#fff;border:1px solid " + LINE + ";border-radius:16px;padding:14px;margin-bottom:16px;box-sizing:border-box;max-width:100%;overflow:hidden}",
    "#rd-wpanel,#rd-cal{background:none;border:0;padding:0}",
    ".rd-chartcard{background:#fff;border:1px solid " + LINE + ";border-radius:14px;padding:12px;margin-top:4px}",
    ".rd-chartwrap{position:relative}",
    ".rd-pcard .rd-ptree{overflow-x:auto}",
    ".rd-drows{margin-top:4px}",
    ".rd-drows > div{display:flex;gap:12px;padding:7px 0;border-bottom:1px solid " + CREAM2 + ";align-items:baseline}",
    ".rd-drows > div:last-child{border-bottom:0}",
    ".rd-drows span{flex:0 0 38%;font-size:11px;letter-spacing:.08em;text-transform:uppercase;color:" + GOLDD + ";font-weight:700}",
    ".rd-drows b{flex:1;min-width:0;font-size:15px;font-weight:500;color:" + INK + ";overflow-wrap:anywhere}",
    ".rd-tip{position:absolute;display:none;align-items:center;gap:6px;background:" + INK + ";color:#fff;font-size:12.5px;font-weight:600;padding:5px 10px;border-radius:10px;white-space:nowrap;pointer-events:none;z-index:5;box-shadow:0 4px 12px rgba(0,0,0,.25)}",
    ".rd-tip.on{display:inline-flex}",
    ".rd-legend{display:flex;flex-wrap:wrap;gap:4px 12px;margin-top:6px;font-size:12px;color:" + INK + "}",
    ".rd-legend span{display:inline-flex;align-items:center;gap:5px}",
    ".rd-legend i{font-style:normal;color:" + SOFT + "}",
    ".rd-hist{margin-top:4px}",
    ".rd-hist div{display:flex;justify-content:space-between;padding:8px 2px;border-bottom:1px solid " + CREAM2 + ";font-size:14.5px}",
    ".rd-hist div span:first-child{color:" + SOFT + "}",
    ".rd-hist div span:last-child{font-weight:600;color:" + INK + "}",
    ".rd-chips{display:flex;gap:6px;overflow-x:auto;padding-bottom:4px;scrollbar-width:none}",
    ".rd-chips::-webkit-scrollbar{display:none}",
    ".rd-chips button{flex-shrink:0;display:inline-flex;align-items:center;gap:6px;border:1px solid #DDD8CC;background:#fff;color:#444;border-radius:999px;padding:6px 12px;font-size:13px;font-weight:600}",
    ".rd-chips button.on{background:" + GOLD + ";color:" + INK + ";border-color:" + GOLD + "}",
    ".rd-chips button{border-color:" + GOLD2 + "!important;color:" + GOLDD + "!important}",
    ".rd-chips button.on{color:" + INK + "!important}",
    ".rd-big{display:block;width:100%;margin-top:12px;border:0;border-radius:999px;padding:14px;font-size:16px;font-weight:700;color:" + INK + ";background:" + GOLD + "}",
    ".rd-classic{background:none;border:0;color:" + GOLDD + ";font-size:12px;font-weight:600;padding:6px 0 0;text-decoration:underline}",
    "html.rd-noclassic .rd-oldchart{display:none!important}",
    ".rd-calhead{display:flex;justify-content:space-between;align-items:center;margin:0 2px 10px;font-size:12.5px;color:" + SOFT + "}",
    ".rd-calhead button{border:1px solid " + GOLD2 + ";background:#fff;color:" + GOLDD + ";border-radius:999px;padding:5px 12px;font-size:12.5px;font-weight:600}",
    ".rd-ev{display:flex;gap:10px;margin-bottom:12px;min-width:0}",
    ".rd-db{flex:0 0 46px;height:52px;border-radius:11px;display:flex;flex-direction:column;align-items:center;justify-content:center;background:#fff;border:1px solid " + GOLD2 + "}",
    ".rd-db small{font-size:10px;font-weight:700;color:" + GOLDD + ";letter-spacing:.05em}",
    ".rd-db b{font-size:20px;font-weight:700;color:" + INK + ";line-height:1.1}",
    ".rd-db.on{background:" + INK + ";border-color:" + INK + "}",
    ".rd-db.on small{color:" + GOLD2 + "}",
    ".rd-db.on b{color:#fff}",
    ".rd-evc{flex:1;min-width:0;background:#fff;border:1px solid " + GOLD2 + ";border-radius:14px;padding:10px 12px}",
    ".rd-evh{display:flex;justify-content:space-between;gap:8px;align-items:flex-start}",
    ".rd-evh b{font-size:15.5px;color:" + INK + ";overflow-wrap:anywhere}",
    ".rd-evs{display:block;font-size:12px;color:" + SOFT + ";margin-top:1px}",
    ".rd-cd{flex-shrink:0;font-size:11px;font-weight:600;border-radius:999px;padding:2px 8px;background:" + CREAM2 + ";color:" + SOFT + ";white-space:nowrap}",
    ".rd-cd.on{background:#FBF3DF;color:#8C6A1E}",
    ".rd-show{border-top:1px solid " + CREAM2 + ";margin-top:8px;padding-top:7px;cursor:pointer}",
    ".rd-sn{display:flex;justify-content:space-between;gap:8px;font-size:13.5px;font-weight:600;color:" + INK + "}",
    ".rd-sn small{font-size:11.5px;font-weight:400;color:" + SOFT + ";text-align:right}",
    ".rd-names{display:flex;flex-wrap:wrap;gap:4px;margin-top:5px}",
    ".rd-names span{font-size:11.5px;color:#6B5A33;background:" + CREAM2 + ";border-radius:999px;padding:2px 8px}",
    // settings (option 14)
    "html.rd-sethome .gx-setshell > *:not(#rd-sethome){display:none!important}",
    "html.rd-setpage .gx-setshell > *:not(.rd-setcur):not(#rd-setpage){display:none!important}",
    "html.rd-setpage .gx-setshell > .rd-setcur > button:first-child{display:none!important}",
    "html.rd-setpage .gx-setshell > .rd-setcur > .gx-setbody{display:flex!important;padding:0!important}",
    "html.rd-setpage .gx-setshell > .rd-setcur{border:0!important;background:none!important;box-shadow:none!important;padding:0!important}",
    "html.rd-setpage .gx-setslot:not(.rd-setcur-slot){display:none!important}",
    "html.rd-setpage.rd-setown .gx-setshell > .rd-setcur{display:none!important}",
    ".rd-sgrp{background:#fff;border:1px solid " + LINE + ";border-radius:14px;margin-bottom:6px;overflow:hidden}",
    ".rd-sgh{font-size:11px;letter-spacing:.1em;text-transform:uppercase;color:" + GOLDD + ";font-weight:700;margin:14px 4px 6px}",
    ".rd-sib{flex:0 0 28px!important;width:28px;height:28px;border-radius:8px;background:" + CREAM2 + ";display:flex;align-items:center;justify-content:center;color:" + GOLDD + "}",
    ".rd-sgh svg{width:18px;height:18px;color:" + GOLD + "}",
    ".rd-srow{display:flex;align-items:center;gap:11px;width:100%;background:none;border:0;border-top:1px solid " + CREAM2 + ";padding:10px 12px;text-align:left;font-size:14.5px;font-weight:500;color:" + INK + ";cursor:pointer}",
    ".rd-srow:first-child{border-top:0}",
    ".rd-srow span{flex:1;min-width:0;overflow-wrap:anywhere}",
    ".rd-srow i{font-style:normal;color:#C9BFA8;font-size:18px}",
    ".rd-spg-h{display:flex;align-items:center;gap:6px;margin:0 0 10px;color:" + GOLDD + ";font-size:13px}",
    ".rd-spg-h button{background:none;border:0;color:" + GOLDD + ";font-size:26px;line-height:1;padding:0 6px 2px 0}",
    ".rd-spg-h b{color:" + INK + ";font-size:16px}",
    ".rd-own{background:#fff;border:1px solid " + LINE + ";border-radius:16px;padding:16px}",
    ".rd-own label{display:flex;align-items:center;gap:10px;padding:8px 0;font-size:15px;color:" + INK + "}",
    ".rd-own input[type=checkbox]{width:20px;height:20px;accent-color:" + GOLD + "}",
    ".rd-own input[type=number]{width:80px;font-size:16px;padding:6px 8px;border:1px solid " + LINE + ";border-radius:10px}",
    "html.rd-hidesearch .rd-tabsearch{display:none!important}",
    "@media (max-width:900px){" +
      "html .gx-body table.rd-cards,html .gx-body table.rd-cards > tbody{display:block!important;width:100%!important;min-width:0!important;table-layout:auto!important;border:0!important}" +
      "html .gx-body table.rd-cards > colgroup{display:none!important}" +
      "html .gx-body table.rd-cards > thead{display:block!important}" +
      "html .gx-body table.rd-cards > thead > tr{display:flex!important;justify-content:flex-end;border:0!important}" +
      "html .gx-body table.rd-cards > thead > tr > th{display:none!important}" +
      "html .gx-body table.rd-cards > thead > tr > th.gx-colbtn{display:block!important;border:0!important;padding:0 0 6px!important;font-size:11px!important}" +
      "html .gx-body table.rd-cards > tbody > tr.rd-card-row{display:flex!important;flex-wrap:wrap;align-items:center;gap:3px 12px;background:#fff;border:1px solid " + LINE + "!important;border-radius:14px;padding:11px 34px 11px 14px;margin:0 0 8px;position:relative;box-sizing:border-box;width:100%;min-height:52px}" +
      "html .gx-body table.rd-cards:not(.rd-reorder):not(.rd-full) > tbody > tr.rd-card-row > td:not(.rd-namecell){display:none!important}" +
      "html .gx-body table.rd-cards.rd-full > tbody > tr.rd-card-row > td.gx-act{display:none!important}" +
      "html .gx-body table.rd-cards.rd-full > tbody > tr.rd-card-row > td.rd-namecell{padding-right:0!important}" +
      "html .gx-body table.rd-cards.rd-full > tbody > tr.rd-card-row.rd-hasmove{padding-left:38px!important}" +
      "html .gx-body table.rd-cards:not(.rd-reorder) > tbody > tr.rd-card-row.rd-hasmove{padding-left:14px}" +
      "html .gx-body table.rd-cards > tbody > tr.rd-card-row > td.rd-namecell{padding-right:66px!important}" +
      "html .gx-body table.rd-cards > tbody > tr.rd-card-row > td.rd-namecell .rd-tg{font-size:12.5px!important;font-weight:400!important;color:" + MUTE + "!important;margin-left:6px}" +
      "html .gx-body table.rd-cards > tbody > tr.rd-card-row > td.rd-namecell .rd-chip,html .gx-body table.rd-cards > tbody > tr.rd-card-row > td.rd-namecell .rd-wt{position:absolute;right:30px;top:50%;transform:translateY(-50%);float:none;margin:0}" +
      "html .gx-body table.rd-cards > tbody > tr.rd-card-row.rd-hasmove{padding-left:38px}" +
      "html .gx-body table.rd-cards > tbody > tr.rd-card-row::after{content:'\\203A';position:absolute;right:12px;top:50%;transform:translateY(-50%);color:#C9BFA8;font-size:24px;line-height:1}" +
      "html .gx-body table.rd-cards > tbody > tr.rd-card-row > td{display:block!important;border:0!important;padding:0!important;width:auto!important;min-width:0!important;max-width:100%;background:none!important;text-align:left!important}" +
      "html .gx-body table.rd-cards > tbody > tr.rd-card-row > td,html .gx-body table.rd-cards > tbody > tr.rd-card-row > td *{white-space:normal!important;font-size:12.5px!important;line-height:1.3!important}" +
      "html .gx-body table.rd-cards > tbody > tr.rd-card-row > td:not(.rd-namecell){color:" + SOFT + "}" +
      "html .gx-body table.rd-cards > tbody > tr.rd-card-row > td:not(.rd-namecell)[data-rd-lab]::before{content:attr(data-rd-lab) ' ';color:" + MUTE + ";font-size:10.5px;text-transform:uppercase;letter-spacing:.04em;font-weight:600}" +
      "html .gx-body table.rd-cards > tbody > tr.rd-card-row > td.rd-namecell{flex:1 1 100%;order:-1}" +
      "html .gx-body table.rd-cards > tbody > tr.rd-card-row > td.rd-namecell > *:not(.rd-sub):not(.rd-chip):not(.rd-wt):not(.rd-tg){font-size:16.5px!important;font-weight:700!important;color:" + INK + "!important;display:inline}" +
      "html .gx-body table.rd-cards > tbody > tr.rd-card-row > td.rd-namecell{font-size:16.5px!important;font-weight:700!important;color:" + INK + "!important}" +
      "html .gx-body table.rd-cards > tbody > tr.rd-card-row > td.rd-namecell .rd-sub{font-size:12px!important;font-weight:400!important;color:" + MUTE + "!important}" +
      "html .gx-body table.rd-cards > tbody > tr.rd-card-row > td.rd-namecell .rd-chip{font-size:10.5px!important}" +
      "html .gx-body table.rd-cards > tbody > tr.rd-card-row > td.rd-namecell .rd-wt{font-size:13px!important;font-weight:700!important;color:" + SOFT + "!important;margin-left:8px}" +
      "html .gx-body table.rd-cards > tbody > tr.rd-card-row > td.rd-movecell{position:absolute!important;left:8px;top:50%;transform:translateY(-50%);display:flex!important;flex-direction:column;gap:2px}" +
      "html .gx-body table.rd-cards > tbody > tr.rd-card-row > td.rd-movecell::before{content:none!important}" +
      "html .gx-body table.rd-cards > tbody > tr.rd-card-row > td.rd-emptycell{display:none!important}" +
      "html .gx-body table.rd-cards > tbody > tr.rd-card-row > td.gx-act{display:none!important}" +
      "html .gx-body table.rd-cards > tbody > tr:not(.rd-card-row){display:block!important;border:0!important}" +
      "html .gx-body table.rd-cards > tbody > tr:not(.rd-card-row) > td{display:block!important;border:0!important;padding:14px 2px 6px!important;background:none!important}" +
      "html .gx-body table.rd-cards > tbody > tr.rd-yh{margin:6px 0 8px!important}" +
      "html .gx-body table.rd-cards > tbody > tr.rd-card-row.rd-haschips{margin-bottom:0!important;border-bottom:0!important;border-radius:14px 14px 0 0!important;padding-bottom:6px!important}" +
      "html .gx-body table.rd-cards > tbody > tr.rd-chiprow.rd-chiprow{display:block!important;background:#fff;border:1px solid " + GOLD2 + "!important;border-top:0!important;border-radius:0 0 14px 14px;margin:0 0 8px!important}" +
      "html .gx-body table.rd-cards > tbody > tr.rd-chiprow.rd-chiprow > td{display:block!important;padding:0 14px 10px!important;border:0!important;background:none!important}" +
      "html .gx-body table.rd-cards > tbody > tr.rd-chiprow.rd-chiprow > td *{font-size:12px!important}" +
      "html .gx-body table.rd-cards > tbody > tr.rd-yh > td{padding:0!important}" +
    "}",
    // exhibitor rows: tap the row, no View / More buttons
    ".rd-exrow{cursor:pointer;position:relative;padding-right:34px!important}",
    ".rd-exrow::after{content:'\\203A';position:absolute;right:14px;top:50%;transform:translateY(-50%);color:#C9BFA8;font-size:24px;line-height:1}",
    ".rd-exacts{display:none!important}",
    ".rd-lacts{display:none!important}",
    ".rd-rowacts{display:none!important}",
    ".rd-taprow{cursor:pointer;position:relative;padding-right:30px!important;background:#fff!important;border:1px solid " + GOLD2 + "!important;border-radius:14px!important}",
    ".rd-taprow::after{content:'\\203A';position:absolute;right:12px;top:50%;transform:translateY(-50%);color:#C9BFA8;font-size:24px;line-height:1}",
    // folded rows stay hidden even in card layout
    "html .gx-body table.rd-cards > tbody > tr.rd-fold-hide,html .gx-body .rd-fold-hide{display:none!important}",
    // plain list buttons (Results dams, Lambing dams) look like the mockup cards
    "html:not(.rd-off) .gx-body .gx-card button.w-full.text-left.p-3{background:#fff!important;border:1px solid " + GOLD2 + "!important;border-radius:14px!important;position:relative;padding-right:34px!important}",
    "html:not(.rd-off) .gx-body .gx-card button.w-full.text-left.p-3::after{content:'\\203A';position:absolute;right:12px;top:50%;transform:translateY(-50%);color:#C9BFA8;font-size:22px;line-height:1}",
    ".rd-lcard{cursor:pointer;position:relative;padding:10px 30px 10px 12px!important;margin-bottom:8px!important;background:#fff!important;border:1px solid " + GOLD2 + "!important;border-radius:14px!important}",
    ".rd-lcard::after{content:'\\203A';position:absolute;right:10px;top:50%;transform:translateY(-50%);color:#C9BFA8;font-size:24px;line-height:1}",
    ".rd-exhead{cursor:pointer;user-select:none;-webkit-user-select:none}",
    ".rd-exhead .rd-ycar{display:inline-block;width:16px;color:" + GOLD + ";font-weight:700;transition:transform .15s}",
    ".rd-exhead.rd-closed .rd-ycar{transform:rotate(-90deg)}",
    "#rd-bar{justify-content:center}#rd-bar button{max-width:150px}",
    "@media (max-width:360px){#rd-bar button{font-size:9.5px;letter-spacing:0;padding:6px 0}#rd-bar button svg{width:22px;height:22px}}",
    "html.rd-off #rd-bar,html.rd-off #rd-back,html.rd-off .rd-allbtn{display:none!important}html.rd-off .gx-rootbar{display:flex!important}html.rd-off body{padding-bottom:0}",
    "@media (min-width:900px){.rd-tiles{grid-template-columns:repeat(4,minmax(0,1fr))}.rd-grid{grid-template-columns:repeat(4,minmax(0,1fr))}}"
  ].join("\n");
  var st = document.createElement("style"); st.id = "rd-css"; st.textContent = css; document.head.appendChild(st);
  document.documentElement.classList.add("rd-hidesearch", "rd-noclassic");
  // no pinch / double-tap zoom (iOS ignores the viewport flag on its own)
  ["gesturestart", "gesturechange", "gestureend"].forEach(function (t) { document.addEventListener(t, function (e) { e.preventDefault(); }, { passive: false }); });
  document.addEventListener("touchmove", function (e) { if (e.touches && e.touches.length > 1) e.preventDefault(); }, { passive: false });

  // ---------- settings values ----------
  function weighEvery() { var n = +pref("weighDays", 14); return n > 0 ? n : 14; }
  var QA = {
    weigh: { short: "Weigh-in", label: "Weigh-in", icon: "weights", tab: "Weights", inline: "weights", sec: "sl" },
    feed: { short: "Feed", label: "Feed", icon: "feeds", tab: "Feeds", inline: "feeds", sec: "sl" },
    exercise: { short: "Exercise", label: "Exercise", icon: "exercise", tab: "Exercise", inline: "exercise", sec: "sl" },
    health: { short: "Health", label: "Health record", icon: "health", tab: "Health Records", inline: "health", sec: "sl" },
    result: { short: "Result", label: "Show result", icon: "results", tab: "Show Results", sec: "sl" },
    lambing: { short: "Lamb", label: "Lambing record", icon: "sheep", tab: "Lambing Records", sec: "hd" },
    breeding: { short: "Breeding", label: "Breeding record", icon: "breeding", tab: "Breeding Records", sec: "hd" }
  };
  function qaOn() { var v = pref("quick", null); return Array.isArray(v) ? v : ["weigh", "feed", "health", "lambing"]; }

  // ---------- data: lambs, weights ----------
  function barnSheep(d) {
    var all = (d.sheep || []).filter(Boolean), inb = all.filter(function (s) { return s.inBarn !== false && s.inBarn !== "false" && !s.sold && !s.removed; });
    return inb.length ? inb : all;
  }
  function wts(d, id) {
    return ((d.weights || {})[id] || []).map(function (w) { return { t: dnum(w.date), w: num(w.weight), date: w.date }; })
      .filter(function (x) { return x.t != null && x.w != null; }).sort(function (a, b) { return a.t - b.t; });
  }
  function adg(list, upto) {
    var l = upto ? list.filter(function (x) { return x.t <= upto; }) : list;
    if (l.length < 2) return null; var a = l[0], b = l[l.length - 1]; var dd = (b.t - a.t) / DAY; return dd > 0 ? (b.w - a.w) / dd : null;
  }
  function colorOf(d, s) { var all = d.sheep || []; var i = all.indexOf(s); return s.color || PAL[(i < 0 ? 0 : i) % PAL.length]; }
  function sheepName(s) { return s.name || s.nickname || s.lEar || s.rEar || s.tag || "Lamb"; }
  function tagOf(r) { return r.lEar || r.rEar || r.tag || r.farmTag || r.scrapie || ""; }
  function eventsOf(y) { return ((lsGet("sheepwrld:events") || {})[y || curYear()]) || []; }
  function showLambIds(d, show) {
    var ids = (show.attendees || []).concat(show.sheepIds || []);
    if (show.eventId && !(show.attendees && show.attendees.length)) { var ev = eventsOf().filter(function (e) { return e.id === show.eventId; })[0]; if (ev) ids = ids.concat(ev.going || []); }
    var seen = {}; return ids.filter(function (x) { if (seen[x]) return false; seen[x] = 1; return true; });
  }
  function upcomingShows(d) {
    var t0 = today0(), ev = {}; eventsOf().forEach(function (e) { ev[e.id] = e; });
    return (d.shows || []).filter(function (s) { var t = dnum(s.date); return t != null && t >= t0; }).sort(function (a, b) { return a.date.localeCompare(b.date); });
  }
  function weighStatus(d) {
    var every = weighEvery(), t0 = today0(), due = [], late = [];
    barnSheep(d).forEach(function (s) {
      var l = wts(d, s.id), last = l.length ? l[l.length - 1].t : null;
      var days = last == null ? null : Math.round((t0 - last) / DAY);
      if (last == null || days >= every) due.push({ s: s, days: days });
      if (last != null && days >= every + 7) late.push({ s: s, why: days + " days since last weigh-in" });
    });
    return { due: due, late: late };
  }
  function paceIssues(d) {
    var out = [];
    barnSheep(d).forEach(function (s) {
      var tw = num(s.targetWeight), td = dnum(s.targetDate); if (tw == null || td == null || td < today0()) return;
      var l = wts(d, s.id); if (l.length < 2) return; var g = adg(l); if (g == null) return;
      var last = l[l.length - 1], proj = last.w + g * (td - last.t) / DAY;
      if (Math.abs(proj - tw) >= 5) out.push({ s: s, why: "On pace for " + Math.round(proj) + " lb (target " + tw + ")" });
    });
    return out;
  }

  // ---------- history (option 4) ----------
  var hist = [], cur = null, navLock = false;
  function state() {
    if (document.documentElement.classList.contains("rd-today")) return { today: 1 };
    return { root: activeRoot(), tab: tabLabel(), year: curYear() };
  }
  function same(a, b) { return a && b && a.today === b.today && a.root === b.root && a.tab === b.tab; }
  function track() {
    var s = state(); if (same(s, cur)) return;
    if (cur && !navLock) { hist.push(cur); if (hist.length > 40) hist.shift(); }
    cur = s; renderBack(); renderBar();
  }
  function restore(s) {
    navLock = true;
    if (s.today) { showToday(true); }
    else {
      showToday(false);
      if (activeRoot() !== s.root) goRoot(s.root);
      later(function () { if (s.tab && tabLabel() !== s.tab) goTab(s.tab); }, 40);
    }
    later(function () { navLock = false; cur = state(); renderBack(); renderBar(); }, 160);
  }
  function goBack() {
    drilled = false;
    if (closeTop()) return;
    if (setPage) { closeSetPage(); return; }
    var p = hist.pop(); if (!p) { if (!document.documentElement.classList.contains("rd-today")) { showToday(true); } return; }
    restore(p);
  }
  window.gscRdBack = goBack;

  // overlays close first
  var stack = [];
  function pushLayer(close) { stack.push(close); }
  function closeTop() { var f = stack.pop(); if (f) { f(); return true; } return false; }

  // ---------- bottom bar (option 1) ----------
  var lastSec = "showbarn", drilled = false;
  function renderBar() {
    var bar = document.getElementById("rd-bar");
    if (!bar) {
      bar = mk("nav"); bar.id = "rd-bar"; bar.setAttribute("aria-label", "Main");
      [["today", "Today", icon("today")], ["showbarn", "Show Lambs", sheepSvg(24)], ["herd", "Herd", icon("herd")], ["otherfarms", "Farms", icon("farms")], ["settings", "Settings", icon("settings")]].forEach(function (a) {
        var b = mk("button", "", a[2] + "<span>" + a[1] + "</span>"); b.type = "button"; b.setAttribute("data-k", a[0]);
        b.addEventListener("click", function () { barTap(a[0]); });
        bar.appendChild(b);
      });
      document.body.appendChild(bar);
    }
    [].forEach.call(bar.children, function (b) { var r = b.getAttribute("data-k"); if (r === "herd" || r === "otherfarms" || r === "showbarn") { var has = !!rootBtn(r) || !document.querySelector(".gx-rootbar"); b.style.display = has ? "" : "none"; } });
    var k = document.documentElement.classList.contains("rd-today") ? "today" : isSettingsTab() ? "settings" : activeRoot();
    [].forEach.call(bar.children, function (b) { b.classList.toggle("on", b.getAttribute("data-k") === k); });
  }
  function barTap(k) {
    drilled = false;
    while (closeTop()) {}
    if (setPage) closeSetPage(true);
    if (k === "today") { showToday(true); track(); return; }
    showToday(false);
    if (k === "settings") {
      var r = activeRoot(); if (r === "otherfarms") r = lastSec;
      if (activeRoot() !== r) goRoot(r);
      later(function () { goTab("Settings"); track(); }, 50);
      return;
    }
    if (activeRoot() === k && isSettingsTab()) { var first = tabBtns().filter(function (b) { return !b.classList.contains("rd-allbtn"); })[0]; if (first) first.click(); }
    else goRoot(k);
    if (k !== "otherfarms") lastSec = k;
    later(track, 60);
  }

  // ---------- back bar ----------
  function renderBack() {
    var body = document.querySelector(".gx-body"); if (!body || !body.parentNode) return;
    var bb = document.getElementById("rd-back");
    if (!bb) { bb = mk("div"); bb.id = "rd-back"; bb.innerHTML = '<button type="button" class="rd-bk" aria-label="Back">‹</button><div class="rd-path"></div>'; bb.firstChild.addEventListener("click", goBack); }
    var td = document.getElementById("rd-today");
    var anchor = td && td.parentNode === body.parentNode ? td : body;
    if (bb.nextSibling !== anchor || bb.parentNode !== body.parentNode) body.parentNode.insertBefore(bb, anchor);
    var today = document.documentElement.classList.contains("rd-today"), parts;
    if (today) parts = ["Home", "Today"];
    else { var r = ROOTS[activeRoot()] || ROOTS.showbarn; parts = [r.label]; var t = tabLabel(); if (t) parts.push(t); if (setPage) parts.push(setPage.title); }
    var html = "<small>" + esc(parts.slice(0, -1).join(" › ")) + "</small><b>" + esc(parts[parts.length - 1]) + "</b>";
    var path = bb.querySelector(".rd-path"); if (path.innerHTML !== html) path.innerHTML = html;
    // shown when you drilled in (a Settings page) or came here from another section / Today
    var show = !!setPage || (drilled && !today);
    if (bb.classList.contains("rd-hide") === show) bb.classList.toggle("rd-hide", !show);
    document.documentElement.classList.toggle("rd-backon", show);
  }
  // serif page title above the sub-tabs, like the mockups
  function pageTitle() {
    var body = document.querySelector(".gx-body"); if (!body) return;
    var tabs = body.querySelector(":scope > .gx-tabs"), anchor = tabs || body.firstElementChild;
    var pt = document.getElementById("rd-ptitle");
    if (!pt) { pt = mk("div"); pt.id = "rd-ptitle"; }
    if (anchor === pt) anchor = pt.nextElementSibling;
    if (pt.parentNode !== body || pt.nextSibling !== anchor) body.insertBefore(pt, anchor || null);
    if (!tabs) tabs = body.querySelector(".gx-tabs");
    var r = activeRoot(), tl = tabs ? tabLabel() : "", title = tl || (ROOTS[r] || ROOTS.showbarn).label, sub = "";
    if (r === "showbarn") {
      var d = yearData(), n = barnSheep(d).length;
      if (tl === "Roster" || !tl) { title = "Show Lambs"; sub = curYear() + " · " + n + (n === 1 ? " lamb" : " lambs"); }
      else if (tl === "Weights") sub = n + (n === 1 ? " lamb" : " lambs") + " · tap a lamb to see her alone";
      else sub = "Show Lambs · " + curYear();
    } else if (r === "herd") {
      var H = herd(), ew = (H.herdSheep || []).filter(function (x) { return !/ram|buck|wether/i.test(x.sex || ""); }).length, bk = (lsGet("sheepwrld:bucks") || []).length;
      if (tl === "Roster" || !tl) { title = "Herd Roster"; sub = ew + (ew === 1 ? " ewe" : " ewes") + (bk ? " · " + bk + (bk === 1 ? " buck" : " bucks") : "") + " · tap a ewe to open her page"; }
      else sub = "Herd View";
    } else {
      var fsel = document.querySelector(".gx-hdr select"), farm = fsel && fsel.selectedOptions && fsel.selectedOptions[0] ? fsel.selectedOptions[0].textContent.trim() : "";
      if (tl && farm) { title = tl === "Roster" ? farm : tl; sub = tl === "Roster" ? "Other Farms" : farm; }
      else { title = "Other Farms"; sub = "Each farm keeps its own roster, sales, ewes and results"; }
    }
    var html = "<h2>" + esc(title) + "</h2>" + (sub ? "<div>" + esc(sub) + "</div>" : "");
    if (pt.innerHTML !== html) pt.innerHTML = html;
  }
  // swipe right from the left edge = back
  var sx = null, sy = 0, st0 = 0;
  document.addEventListener("touchstart", function (e) { var t = e.touches[0]; if (e.touches.length === 1 && t.clientX < 28) { sx = t.clientX; sy = t.clientY; st0 = Date.now(); } else sx = null; }, { passive: true });
  document.addEventListener("touchend", function (e) {
    if (sx == null) return; var t = e.changedTouches[0], dx = t.clientX - sx, dy = Math.abs(t.clientY - sy); sx = null;
    if (dx > 70 && dy < 50 && Date.now() - st0 < 700) goBack();
  }, { passive: true });

  // ---------- Today (option 2) ----------
  function showToday(on) {
    document.documentElement.classList.toggle("rd-today", !!on);
    if (on) renderToday();
    renderBar(); renderBack();
    if (on) try { window.scrollTo(0, 0); } catch (e) {}
  }
  function renderToday() {
    var body = document.querySelector(".gx-body"); if (!body) return;
    var box = document.getElementById("rd-today");
    if (!box) { box = mk("div"); box.id = "rd-today"; }
    if (box.parentNode !== body.parentNode || box.nextSibling !== body) body.parentNode.insertBefore(box, body);
    var y = curYear(), d = yearData(y), ws = weighStatus(d), up = upcomingShows(d), t0 = today0();
    // group ADG now vs a week ago
    var g = [], g7 = [];
    barnSheep(d).forEach(function (s) { var l = wts(d, s.id), a = adg(l), b = adg(l, t0 - 7 * DAY); if (a != null) g.push(a); if (b != null) g7.push(b); });
    var avg = function (a) { return a.length ? a.reduce(function (x, y2) { return x + y2; }, 0) / a.length : null; };
    var ga = avg(g), gb = avg(g7);
    var need = [], nmap = {};
    ws.late.concat(paceIssues(d)).forEach(function (x) { var k = x.s.id; if (!nmap[k]) { nmap[k] = { s: x.s, why: [] }; need.push(nmap[k]); } nmap[k].why.push(x.why); });
    need.forEach(function (x) { x.why = x.why.join(" · "); });
    var nx = up[0], nxDays = nx ? Math.round((dnum(nx.date) - t0) / DAY) : null;
    var now = new Date(), DOW = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
    var h = '<div class="rd-tday">' + DOW[now.getDay()] + ", " + MON[now.getMonth()] + " " + now.getDate() + '</div><h2 class="rd-ttl">Today on the farm</h2><div class="rd-tiles">';
    h += tile("due", "Weigh-ins due", ws.due.length, ws.due.length ? ws.due.slice(0, 3).map(function (x) { return sheepName(x.s); }).join(", ") + (ws.due.length > 3 ? " +" + (ws.due.length - 3) : "") : "Every " + weighEvery() + " days");
    h += tile("show", "Next show", nx ? (nxDays === 0 ? "Today" : nxDays + (nxDays === 1 ? " day" : " days")) : "—", nx ? esc(nx.name || "Show") + " · " + fmtD(nx.date) : "Nothing on the calendar");
    h += tile("adg", "Group ADG", ga == null ? "—" : ga.toFixed(2), ga == null ? "Need 2 weigh-ins" : "lb/day" + (gb != null ? " · " + (ga - gb >= 0 ? "+" : "") + (ga - gb).toFixed(2) + " vs last week" : ""));
    h += tile("need", "Needs attention", need.length, need.length ? need.slice(0, 2).map(function (x) { return sheepName(x.s); }).join(", ") + (need.length > 2 ? " +" + (need.length - 2) : "") : "All good");
    h += "</div>";
    if (need.length) {
      h += '<div class="rd-h">Needs attention</div><div class="rd-card">';
      need.forEach(function (x) { h += '<div class="rd-li" data-sl="' + esc(x.s.id) + '"><span class="rd-dot" style="background:' + colorOf(d, x.s) + '"></span><div class="t"><b>' + esc(sheepName(x.s)) + "</b><small>" + esc(x.why) + "</small></div></div>"; });
      h += "</div>";
    }
    h += '<div class="rd-h">Recent activity</div><div class="rd-card">';
    var acts = recent(y, d);
    if (!acts.length) h += '<div class="rd-empty">Nothing logged yet for ' + esc(y) + ".</div>";
    acts.slice(0, 10).forEach(function (a) { h += '<div class="rd-li" ' + a.attr + '><span class="rd-dot" style="background:' + a.c + '"></span><div class="t"><b>' + esc(a.title) + "</b><small>" + esc(a.sub) + '</small></div><div class="r">' + fmtD(a.date) + "</div></div>"; });
    h += "</div>";
    box.innerHTML = h;
    box.onclick = function (e) {
      var t = e.target.closest("[data-tile],[data-sl],[data-hd]"); if (!t) return;
      var k = t.getAttribute("data-tile");
      if (k === "due" || k === "adg") { navTo("showbarn", "Weights"); return; }
      if (k === "show") { navTo("showbarn", "Show Calendar"); return; }
      if (k === "need") { var c = box.querySelector(".rd-card"); if (c) c.scrollIntoView({ behavior: "smooth", block: "start" }); return; }
      if (t.hasAttribute("data-sl")) { var s = (d.sheep || []).filter(function (x) { return String(x.id) === t.getAttribute("data-sl"); })[0]; if (s) openProfile({ kind: "sl", rec: s, year: y }); return; }
      if (t.hasAttribute("data-hd")) { var p = t.getAttribute("data-hd").split("|"); var r = findHerd(p[0], p[1]); if (r) openProfile({ kind: "hd", coll: p[0], rec: r }); }
    };
  }
  function tile(k, label, v, s) { return '<button type="button" class="rd-tile" data-tile="' + k + '"><div class="k">' + esc(label) + '</div><div class="v">' + esc(String(v)) + '</div><div class="s">' + s + "</div></button>"; }
  function recent(y, d) {
    var out = [], byId = {}; (d.sheep || []).forEach(function (s) { byId[s.id] = s; });
    Object.keys(d.weights || {}).forEach(function (id) { var s = byId[id]; if (!s) return; (d.weights[id] || []).forEach(function (w) { if (w.date) out.push({ date: w.date, title: sheepName(s) + " weighed " + w.weight + " lb", sub: "Weigh-in", c: colorOf(d, s), attr: 'data-sl="' + esc(id) + '"' }); }); });
    Object.keys(d.feedLog || {}).forEach(function (id) { var s = byId[id]; if (!s) return; (d.feedLog[id] || []).forEach(function (f) { if (f.date) out.push({ date: f.date, title: sheepName(s) + " — feed changed", sub: (f.lines || []).map(function (l) { return feedName(l.product) + (l.lbs ? " " + l.lbs + " lb" : ""); }).join(", ") || "Feed", c: colorOf(d, s), attr: 'data-sl="' + esc(id) + '"' }); }); });
    Object.keys(d.records || {}).forEach(function (id) { var s = byId[id]; if (!s) return; (d.records[id] || []).forEach(function (r) { if (r.date) out.push({ date: r.date, title: sheepName(s) + " — health", sub: r.product || r.treatment || r.notes || "Health record", c: colorOf(d, s), attr: 'data-sl="' + esc(id) + '"' }); }); });
    (d.showResults || []).forEach(function (r) { var s = byId[r.sheepId]; if (!s) return; var sh = (d.shows || []).filter(function (x) { return x.id === r.showId || x.name === r.showName; })[0]; out.push({ date: (sh && sh.date) || r.date || "", title: sheepName(s) + " — " + (r.placing || r.showedAs || "result"), sub: r.showName || (sh && sh.name) || "Show result", c: colorOf(d, s), attr: 'data-sl="' + esc(r.sheepId) + '"' }); });
    var H = herd();
    (H.lambing || []).forEach(function (l) { if (l.dob && String(l.dob).slice(0, 4) === String(y).replace(/\D/g, "").slice(0, 4)) out.push({ date: l.dob, title: (l.nickname || l.name || l.tag || "Lamb") + " born", sub: "Out of " + (l.dam || "?") + (l.sire ? " × " + l.sire : ""), c: GOLD, attr: 'data-hd="Lambing Record|' + esc(l.id) + '"' }); });
    (H.breeding || []).forEach(function (b) { if (b.breedingDate && String(b.breedingDate).slice(0, 4) === String(y).replace(/\D/g, "").slice(0, 4)) out.push({ date: b.breedingDate, title: (b.ewe || "Ewe") + " bred", sub: b.buck ? "To " + b.buck : "Breeding", c: GOLD, attr: "" }); });
    return out.filter(function (a) { return dnum(a.date) != null && dnum(a.date) <= today0() + DAY; }).sort(function (a, b) { return String(b.date).localeCompare(String(a.date)); });
  }
  function feedName(p) { try { return (window.gscFeedShort && window.gscFeedShort(p)) || p || ""; } catch (e) { return p || ""; } }
  function navTo(root, tab, then) {
    drilled = true;
    while (closeTop()) {}
    showToday(false);
    if (activeRoot() !== root) goRoot(root);
    later(function () { if (tab && tabLabel() !== tab) goTab(tab); track(); if (then) later(then, 120); }, 60);
  }

  // ---------- herd lookups ----------
  function collList(coll) {
    var H = herd();
    return { "Herd Roster": H.herdSheep, "Sold / Removed": H.soldEwes, "Lambing Record": H.lambing, "Buck": lsGet("sheepwrld:bucks"), "Lamb Roster": (lsGet("sheepwrld:of:gehret") || {}).roster }[coll] || [];
  }
  function findHerd(coll, id) { return collList(coll).filter(function (r) { return String(r.id) === String(id); })[0] || null; }
  var COLL_TAB = { "Herd Roster": "Roster", "Sold / Removed": "Sold / Removed", "Lambing Record": "Lambing Records", "Buck": "Bucks", "Lamb Roster": "Lamb Roster" };
  function herdName(r) { return r.name || r.nickname || r.tag || r.farmTag || r.rEar || r.lEar || "Record"; }

  // ---------- Jump sheet (options 3, 5, 7) ----------
  var TABICON = { "Roster": "sheep", "Bucks": "sheep", "Lamb Roster": "sheep", "Lambing Records": "sheep", "Sold / Removed": "sheep", "Ref. Sires": "sheep", "Weights": "weights", "Feeds": "feeds", "Exercise": "exercise", "Health Records": "health", "Health": "health", "Show Calendar": "calendar", "Show Results": "results", "Results": "results", "Weekly Report": "report", "Settings": "settings", "Sales": "sales", "Breeding Records": "breeding", "Barn Notebook": "notebook", "Activity Log": "log" };
  function openJump() {
    while (closeTop()) {}
    var bd = mk("div", "rd-bd"), sh = mk("div", "rd-sheet"); sh.setAttribute("data-gsc-noview", "");
    var close = function () { bd.remove(); sh.remove(); };
    bd.onclick = function () { closeTop(); };
    pushLayer(close);
    var tabs = tabBtns().filter(function (b) { return !b.classList.contains("rd-allbtn"); });
    var curT = tabLabel();
    var h = '<div class="rd-grab"></div><h2 class="rd-sttl">Jump to a section</h2><div class="rd-search">' + icon("search", 18) + '<input type="search" placeholder="Search everything" autocomplete="off" enterkeyhint="search"></div>';
    var qa = isSM() ? [] : qaOn().filter(function (k) { return QA[k]; });
    if (qa.length) { h += '<div class="rd-qhead"><span class="rd-grp" style="margin:0">Quick add</span><button type="button" data-qset="1">Edit in Settings</button></div><div class="rd-qa">'; qa.forEach(function (k) { h += '<button type="button" data-qa="' + k + '">+ ' + esc(QA[k].short || QA[k].label) + "</button>"; }); h += "</div>"; }
    h += '<div class="rd-res"></div><div class="rd-tilesbox"><div class="rd-grp">Sections · ' + esc((ROOTS[activeRoot()] || ROOTS.showbarn).label) + '</div><div class="rd-grid">';
    tabs.forEach(function (b, i) { var t = b.textContent.trim(); h += '<button type="button" class="rd-gt' + (t === curT ? " on" : "") + '" data-ti="' + i + '">' + icon(TABICON[t] || "grid", 26) + "<span>" + esc(t) + "</span></button>"; });
    h += "</div></div>";
    sh.innerHTML = h;
    document.body.appendChild(bd); document.body.appendChild(sh);
    var inp = sh.querySelector("input"), res = sh.querySelector(".rd-res"), tilesBox = sh.querySelector(".rd-tilesbox");
    inp.addEventListener("input", function () { var q = inp.value.trim(); tilesBox.style.display = q ? "none" : ""; res.innerHTML = q ? searchHtml(q) : ""; });
    sh.addEventListener("click", function (e) {
      var t = e.target.closest("[data-ti],[data-qa],[data-go],[data-qset]"); if (!t) return;
      if (t.hasAttribute("data-qset")) { closeTop(); var r0 = activeRoot(); if (r0 === "otherfarms") r0 = lastSec; navTo(r0, "Settings", function () { var sr = [].filter.call(document.querySelectorAll("#rd-sethome .rd-srow"), function (b) { return /quick add/i.test(b.textContent); })[0]; if (sr) sr.click(); }); return; }
      if (t.hasAttribute("data-ti")) { closeTop(); var b = tabs[+t.getAttribute("data-ti")]; if (b) { b.click(); later(track, 60); } return; }
      if (t.hasAttribute("data-qa")) { var k = t.getAttribute("data-qa"); closeTop(); quickAdd(k); return; }
      if (t.hasAttribute("data-go")) { closeTop(); goResult(t.getAttribute("data-go")); }
    });
  }
  window.gscRdJump = openJump;
  // search everything
  var RESULTS = [];
  function searchHtml(q) {
    var nq = norm(q), groups = {}, order = [];
    RESULTS = [];
    function add(g, title, sub, go) { if (!groups[g]) { groups[g] = []; order.push(g); } if (groups[g].length >= 12) return; RESULTS.push(go); groups[g].push('<div class="rd-li" data-go="' + (RESULTS.length - 1) + '"><div class="t"><b>' + esc(title) + "</b><small>" + esc(sub) + "</small></div></div>"); }
    function hit() { for (var i = 0; i < arguments.length; i++) if (arguments[i] != null && norm(arguments[i]).indexOf(nq) >= 0) return true; return false; }
    years().forEach(function (y) {
      var d = yearData(y);
      (d.sheep || []).forEach(function (s) { if (hit(s.name, s.nickname, s.lEar, s.rEar, s.tag, s.showman, s.sire, s.dam)) add("Show Lambs", sheepName(s), [y, tagOf(s), s.showman].filter(Boolean).join(" · "), { k: "sl", y: y, id: s.id }); });
      (d.shows || []).forEach(function (s) { if (hit(s.name, s.city, s.judge)) add("Shows", s.name || "Show", [y, fmtD(s.date), s.city].filter(Boolean).join(" · "), { k: "show", y: y, id: s.id }); });
    });
    ["Herd Roster", "Buck", "Lamb Roster", "Lambing Record", "Sold / Removed"].forEach(function (c) {
      var lab = { "Herd Roster": "Herd", "Buck": "Bucks", "Lamb Roster": "Lamb Roster", "Lambing Record": "Lambing Records", "Sold / Removed": "Sold / Removed" }[c];
      (collList(c) || []).forEach(function (r) { if (hit(r.name, r.nickname, r.tag, r.farmTag, r.rEar, r.lEar, r.sire, r.dam, r.soldTo)) add(lab, herdName(r), [tagOf(r) !== herdName(r) ? tagOf(r) : "", r.sire && r.dam ? r.sire + " × " + r.dam : r.dam ? "Out of " + r.dam : ""].filter(Boolean).join(" · "), { k: "hd", coll: c, id: r.id }); });
    });
    var H = herd();
    (H.breeding || []).forEach(function (b) { if (hit(b.ewe, b.eweTag, b.buck)) add("Breeding Records", (b.ewe || "Ewe") + " × " + (b.buck || "?"), fmtD(b.breedingDate), { k: "tab", root: "herd", tab: "Breeding Records" }); });
    (H.herdShowResults || []).forEach(function (r) { if (hit(r.name, r.tag, r.show, r.placing)) add("Results", r.name || r.tag || "Result", [r.show, r.placing].filter(Boolean).join(" · "), { k: "tab", root: "herd", tab: "Results" }); });
    var tabsHit = tabBtns().filter(function (b) { return !b.classList.contains("rd-allbtn") && norm(b.textContent).indexOf(nq) >= 0; });
    tabsHit.forEach(function (b) { add("Sections", b.textContent.trim(), (ROOTS[activeRoot()] || {}).label || "", { k: "tab", root: activeRoot(), tab: b.textContent.trim() }); });
    if (!order.length) return '<div class="rd-empty">Nothing found for “' + esc(q) + "”.</div>";
    return order.map(function (g) { return '<div class="rd-grp">' + esc(g) + '</div><div class="rd-card">' + groups[g].join("") + "</div>"; }).join("");
  }
  function goResult(i) {
    var r = RESULTS[+i]; if (!r) return;
    if (r.k === "sl") { var s = (yearData(r.y).sheep || []).filter(function (x) { return String(x.id) === String(r.id); })[0]; if (s) openProfile({ kind: "sl", rec: s, year: r.y }); return; }
    if (r.k === "hd") { var h = findHerd(r.coll, r.id); if (h) openProfile({ kind: "hd", coll: r.coll, rec: h }); return; }
    if (r.k === "show") { setYear(r.y); navTo("showbarn", "Show Calendar", function () { var sh = (yearData(r.y).shows || []).filter(function (x) { return x.id === r.id; })[0]; if (sh && window.gscV90OpenRec) window.gscV90OpenRec("show", sh); }); return; }
    if (r.k === "tab") navTo(r.root, r.tab);
  }
  // quick add: which sheep first
  function quickAdd(k) {
    var a = QA[k]; if (!a) return;
    var list = [];
    if (a.sec === "sl") { var d = yearData(); list = barnSheep(d).map(function (s) { var l = wts(d, s.id); return { id: s.id, name: sheepName(s), sub: [tagOf(s), s.showman].filter(Boolean).join(" · "), c: colorOf(d, s), r: l.length ? "last " + l[l.length - 1].w + " lb" : "" }; }); }
    else list = (herd().herdSheep || []).filter(function (r) { return !/ram|buck|wether/i.test(r.sex || ""); }).map(function (r) { return { id: r.id, name: herdName(r), sub: [r.rEar || r.lEar || r.tag, r.breed].filter(Boolean).join(" · "), c: GOLD }; });
    var bd = mk("div", "rd-bd"), sh = mk("div", "rd-sheet"); sh.setAttribute("data-gsc-noview", "");
    var close = function () { bd.remove(); sh.remove(); }; pushLayer(close); bd.onclick = function () { closeTop(); };
    var h = '<div class="rd-grab"></div><h2 class="rd-sttl">Which sheep?</h2><div style="font-size:12.5px;color:' + SOFT + ';margin:-6px 2px 8px">' + esc(a.label) + '</div><div class="rd-card">';
    if (!list.length) h += '<div class="rd-empty">No sheep in ' + esc(a.sec === "sl" ? curYear() : "the Herd Roster") + ".</div>";
    list.forEach(function (x) { h += '<div class="rd-li" data-id="' + esc(x.id) + '"><span class="rd-dot" style="background:' + x.c + '"></span><div class="t"><b>' + esc(x.name) + "</b><small>" + esc(x.sub) + '</small></div><div class="r">' + esc(x.r || "") + "</div></div>"; });
    if (a.sec === "sl" && k === "weigh" && list.length > 1) h += '</div><button type="button" class="rd-big" data-all="1">Weigh the whole barn (Weigh Day)</button>'; else h += "</div>";
    sh.innerHTML = h; document.body.appendChild(bd); document.body.appendChild(sh);
    sh.addEventListener("click", function (e) {
      var all = e.target.closest("[data-all]"); if (all) { closeTop(); navTo("showbarn", "Weights", function () { clickText(".gx-body button", "Weigh Day"); }); return; }
      var t = e.target.closest("[data-id]"); if (!t) return; var id = t.getAttribute("data-id"); closeTop();
      var x = list.filter(function (q) { return String(q.id) === id; })[0];
      if (a.inline) { navTo("showbarn", a.tab, function () { openInline(a.inline, id); }); return; }
      if (k === "lambing") { navTo("herd", a.tab, function () { var b = findBtnStarts(".gx-body button", x && x.name); if (b) b.click(); }); return; }
      navTo(a.sec === "sl" ? "showbarn" : "herd", a.tab, function () { var b = findAddBtn(); if (b) b.click(); });
    });
  }
  function clickText(sel, t) { var b = [].slice.call(document.querySelectorAll(sel)).filter(function (x) { return x.textContent.trim() === t; })[0]; if (b) b.click(); return !!b; }
  function findBtnStarts(sel, t) { if (!t) return null; return [].slice.call(document.querySelectorAll(sel)).filter(function (x) { return x.textContent.trim().indexOf(t) === 0; })[0] || null; }
  function findAddBtn() { return [].slice.call(document.querySelectorAll(".gx-body .gx-card button")).filter(function (x) { return /^\+?\s*(add|new)\b/i.test(x.textContent.trim()) || (x.querySelector("svg.lucide-plus") && x.textContent.trim().length < 20); })[0] || null; }
  // open the original inline panel (Weights / Feeds / Health / Exercise) for one lamb
  function openInline(tab, id) {
    var idx = window.gscV90Index ? window.gscV90Index() : null;
    var el = findRowEl(id, idx);
    if (el && window.gscV90Edit) { window.gscV90Edit({ key: id, el: el }, idx); return true; }
    return false;
  }
  function findRowEl(id, idx) {
    var body = document.querySelector(".gx-body"); if (!body) return null;
    var els = body.querySelectorAll("tr, button.w-full, div");
    for (var i = 0; i < els.length; i++) { var k = rowKey(els[i], idx); if (k != null && String(k) === String(id)) return els[i]; }
    return null;
  }

  // ---------- profile (option 6) ----------
  function actLabel(b) {
    var t = (b.innerText || b.textContent || "").replace(/\s+/g, " ").trim();
    if (t === "⧉") return "Copy";
    if (t) return t;
    var s = b.querySelector("svg"), c = s ? (s.getAttribute("class") || "") : "";
    if (/pencil/.test(c)) return "Edit"; if (/trash/.test(c)) return "Delete"; if (/copy/.test(c)) return "Copy"; if (/calendar/.test(c)) return "Add to Calendar";
    return (b.title || "Action").replace(/\s+[—-].*$/, "");
  }
  function rowActions(el) {
    if (!el) return [];
    var cells = el.tagName === "TR" ? el.querySelectorAll("td.gx-act button, td:last-child button") : (el.querySelector(".rd-lacts") ? el.querySelectorAll(".rd-lacts button") : el.querySelectorAll("button"));
    var seen = [], out = [];
    [].forEach.call(cells, function (b) {
      if (seen.indexOf(b) >= 0) return; seen.push(b);
      if (/Move (up|down)/.test(b.title || "")) return;
      var l = actLabel(b); if (!l || /^[↑↓]$/.test(l)) return;
      if (out.some(function (o) { return o.label === l; })) return;
      out.push({ label: l, btn: b });
    });
    return out;
  }
  function profTabs(p) {
    var r = p.rec, out = ["Overview"];
    if (p.kind === "sl") {
      var d = yearData(p.year);
      if (wts(d, r.id).length) out.push("Weights");
      if (((d.feedLog || {})[r.id] || []).length) out.push("Feed");
    }
    if (showsFor(p).length) out.push("Shows");
    out.push("Pedigree");
    if (lambsFor(p).length) out.push("Lambs");
    return out;
  }
  function showsFor(p) {
    var r = p.rec, out = [];
    if (p.kind === "sl") {
      var d = yearData(p.year);
      (d.shows || []).forEach(function (s) { if (showLambIds(d, s).indexOf(r.id) >= 0) { var res = (d.showResults || []).filter(function (x) { return x.sheepId === r.id && (x.showId === s.id || x.showName === s.name); })[0]; out.push({ date: s.date, name: s.name, place: res ? res.placing || res.showedAs : "", where: [s.city, s.state].filter(Boolean).join(", ") }); } });
      (d.showResults || []).forEach(function (x) { if (x.sheepId === r.id && !out.some(function (o) { return o.name === x.showName; })) out.push({ date: x.date || "", name: x.showName || "Show", place: x.placing || x.showedAs || "" }); });
    } else {
      var key = norm(r.name), tg = norm(tagOf(r));
      (herd().herdShowResults || []).forEach(function (x) { if ((key && norm(x.name) === key) || (tg && norm(x.tag) === tg)) out.push({ date: x.date || x.year || "", name: x.show || "Show", place: x.placing || "" }); });
      years().forEach(function (y) {
        var d = yearData(y);
        (d.sheep || []).forEach(function (s) {
          if (!((tg && [s.lEar, s.rEar, s.tag].some(function (v) { return norm(v) === tg; })) || (key && norm(s.name) === key))) return;
          (d.showResults || []).forEach(function (x) { if (x.sheepId === s.id) out.push({ date: x.date || y, name: (x.showName || "Show") + " (" + y + ")", place: x.placing || x.showedAs || "" }); });
          if (!(d.showResults || []).some(function (x) { return x.sheepId === s.id; })) out.push({ date: y, name: "Shown in " + y, place: s.showman ? "by " + s.showman : "" });
        });
      });
    }
    return out.sort(function (a, b) { return String(b.date).localeCompare(String(a.date)); });
  }
  function lambsFor(p) {
    if (p.kind !== "hd") return [];
    var r = p.rec, key = norm(r.name), tg = norm(tagOf(r)); if (!key && !tg) return [];
    var ram = /ram|buck/i.test(r.sex || "") || p.coll === "Buck";
    return (herd().lambing || []).filter(function (l) { return ram ? norm(l.sire) === key : (norm(l.dam) === key || (tg && norm(l.damTag) === tg)); })
      .sort(function (a, b) { return String(b.dob || "").localeCompare(String(a.dob || "")); });
  }
  function statusOf(r) {
    if (/ram|buck|wether/i.test(r.sex || "")) return "";
    var key = norm(r.name); if (!key) return "";
    var H = herd(), br = (H.breeding || []).filter(function (b) { return norm(b.ewe) === key || (b.eweTag && norm(b.eweTag) === norm(tagOf(r))); }).map(function (b) { return dnum(b.breedingDate); }).filter(Boolean).sort().pop();
    var lb = (H.lambing || []).filter(function (l) { return norm(l.dam) === key; }).map(function (l) { return dnum(l.dob); }).filter(Boolean).sort().pop();
    if (br && (!lb || br > lb)) return today0() - br < 175 * DAY ? "Bred" : "Open";
    if (lb && today0() - lb < 150 * DAY) return "Lambed";
    return "Open";
  }
  var PROF = null;
  function openProfile(p) {
    while (closeTop()) {}
    PROF = p; p.tab = p.tab || "Overview";
    var box = document.getElementById("rd-prof"); if (box) box.remove();
    box = mk("div"); box.id = "rd-prof"; box.setAttribute("data-gsc-noview", "");
    document.body.appendChild(box);
    document.documentElement.style.overflow = "hidden";
    pushLayer(function () { box.remove(); PROF = null; document.documentElement.style.overflow = ""; });
    drawProfile();
    return true;
  }
  window.gscRdProfile = openProfile;
  function drawProfile() {
    var p = PROF, box = document.getElementById("rd-prof"); if (!p || !box) return;
    var r = p.rec, nm = p.kind === "sl" ? sheepName(r) : herdName(r), tg = tagOf(r);
    var chips = [];
    if (r.sex) chips.push(r.sex);
    if (r.showman || r.showedBy) chips.push("Showman: " + (r.showman || r.showedBy));
    if (p.kind === "hd" && p.coll === "Herd Roster") { var stt = statusOf(r); if (stt) chips.push(stt); }
    if (p.kind === "hd" && p.coll === "Sold / Removed") chips.push("Sold / Removed");
    var tabs = profTabs(p); if (tabs.indexOf(p.tab) < 0) p.tab = "Overview";
    var acts = p.hit ? rowActions(p.hit.el) : []; p._acts = acts;
    var h = '<div class="rd-ph"><div class="rd-ptop"><button type="button" data-x="back" aria-label="Back">‹</button><button type="button" class="dots" data-x="menu" aria-label="Actions">···</button></div>';
    h += '<div class="rd-nm">' + esc(nm) + "</div>";
    if (tg && tg !== nm) h += '<div class="rd-tag">' + esc(tg) + "</div>";
    if (chips.length) h += '<div class="rd-pchips">' + chips.map(function (c) { return "<span>" + esc(c) + "</span>"; }).join("") + "</div>";
    h += '<div class="rd-ptabs">' + tabs.map(function (t) { return '<button type="button" data-t="' + t + '"' + (t === p.tab ? ' class="on"' : "") + ">" + t + "</button>"; }).join("") + "</div></div>";
    h += '<div class="rd-pbody"></div>';
    box.innerHTML = h;
    fillProfTab(p, box.querySelector(".rd-pbody"));
    box.onclick = function (e) {
      var py = e.target.closest("[data-py]");
      if (py) { var pc = pref("pfold", {}), yk = py.getAttribute("data-py"); if (pc[yk]) delete pc[yk]; else pc[yk] = 1; setPref("pfold", pc); drawProfile(); return; }
      var t = e.target.closest("[data-x],[data-t],[data-lamb],[data-tree]"); if (!t) return;
      var x = t.getAttribute("data-x");
      if (x === "back") { closeTop(); return; }
      if (x === "menu") { profMenu(p); return; }
      if (t.hasAttribute("data-t")) { p.tab = t.getAttribute("data-t"); drawProfile(); try { box.scrollTop = 0; } catch (er) {} return; }
      if (t.hasAttribute("data-lamb")) { var l = findHerd("Lambing Record", t.getAttribute("data-lamb")); if (l) { closeTop(); openProfile({ kind: "hd", coll: "Lambing Record", rec: l }); } return; }
      if (t.hasAttribute("data-tree")) { var n = t.getAttribute("data-tree"); closeTop(); later(function () { window.gscOpenTree && window.gscOpenTree(n); }); }
    };
  }
  // the ··· menu holds every action that used to sit on the row
  function profMenu(p) {
    var acts = p._acts || [], bd = mk("div", "rd-bd"), sh = mk("div", "rd-sheet"); sh.setAttribute("data-gsc-noview", ""); sh.style.zIndex = "9997"; bd.style.zIndex = "9996";
    var close = function () { bd.remove(); sh.remove(); }; pushLayer(close); bd.onclick = function () { closeTop(); };
    var h = '<div class="rd-grab"></div><div class="rd-acts" style="padding:4px 0 6px">';
    var hasEdit = acts.some(function (a) { return /^edit$/i.test(a.label); });
    if (p.hit && !hasEdit && !isSM()) h += '<button type="button" class="pri" data-x="edit">Edit</button>';
    acts.forEach(function (a, i) { h += '<button type="button" class="' + (/^edit$/i.test(a.label) ? "pri" : /delete|remove/i.test(a.label) ? "del" : "") + '" data-a="' + i + '">' + esc(a.label) + "</button>"; });
    if (p.hit) h += '<button type="button" data-x="details">All details</button>';
    else h += '<button type="button" class="pri" data-x="open">Open in ' + esc(p.kind === "sl" ? "Roster" : (COLL_TAB[p.coll] || "Herd")) + "</button>";
    sh.innerHTML = h + "</div>";
    document.body.appendChild(bd); document.body.appendChild(sh);
    sh.onclick = function (e) {
      var t = e.target.closest("[data-x],[data-a]"); if (!t) return;
      var x = t.getAttribute("data-x");
      closeTop(); closeTop(); // the menu, then the profile
      if (t.hasAttribute("data-a")) { var a = acts[+t.getAttribute("data-a")]; if (a) later(function () { fire(a.btn); }, 30); return; }
      if (x === "edit") later(function () { window.gscV90Edit && window.gscV90Edit(p.hit, p.idx); }, 30);
      if (x === "details") later(function () { window.gscV90Open && window.gscV90Open(p.hit, p.idx); }, 30);
      if (x === "open") openAtRow(p);
    };
  }
  function fire(btn) {
    // row buttons may sit in the hidden action cell or behind the phone Options pill
    var td = btn.closest("td[data-opts]"); if (td) td.removeAttribute("data-opts");
    try { window.__gscRdPass = 1; btn.click(); } finally { window.__gscRdPass = 0; if (td) td.setAttribute("data-opts", ""); }
  }
  function openAtRow(p) {
    var root = p.kind === "sl" ? "showbarn" : "herd", tab = p.kind === "sl" ? "Roster" : (COLL_TAB[p.coll] || "Roster");
    if (p.kind === "sl" && p.year) setYear(p.year);
    navTo(root, tab, function () {
      var idx = window.gscV90Index ? window.gscV90Index() : null, el = findRowEl(p.rec.id, idx);
      if (el) { try { el.scrollIntoView({ block: "center" }); } catch (e) {} openProfile({ kind: p.kind, coll: p.coll, rec: p.rec, year: p.year, hit: { key: p.rec.id, el: el }, idx: idx }); }
    });
  }
  function kv(pairs) { return '<div class="rd-kv">' + pairs.filter(function (x) { return x[1] != null && x[1] !== ""; }).map(function (x) { return "<div><small>" + esc(x[0]) + "</small><span>" + esc(x[1]) + "</span></div>"; }).join("") + "</div>"; }
  function fillProfTab(p, pb) {
    var r = p.rec, t = p.tab, h = "";
    if (t === "Overview") {
      var sh = showsFor(p), best = bestPlace(sh), tiles = [];
      function pcard(k, v, sub, go) { return '<button type="button" class="rd-pcard' + (go ? " go" : "") + '"' + (go ? ' data-t="' + go + '"' : "") + '><div class="k">' + esc(k) + '</div><div class="v">' + esc(v) + "</div>" + (sub ? '<div class="s">' + esc(sub) + "</div>" : "") + "</button>"; }
      if (p.kind === "sl") {
        var d = yearData(p.year), l = wts(d, r.id), last = l[l.length - 1], g = adg(l), tw = num(r.targetWeight);
        var tsub = r.targetDate ? fmtLong(r.targetDate) : "";
        if (last && tw != null) tsub = (last.w >= tw ? Math.round(last.w - tw) + " lb over" : Math.round(tw - last.w) + " lb to go") + (tsub ? " · " + tsub : "");
        tiles = [["Current", last ? last.w + " lb" : "—", last ? "Weighed " + fmtLong(last.date) : "No weigh-ins yet", "Weights"],
          ["Avg daily gain", g != null ? g.toFixed(2) : "—", "lb/day overall", "Weights"],
          ["Show target", tw != null ? tw + " lb" : "—", tsub || "No target set", ""],
          ["Shows", String(sh.length), best ? "Best: " + best : (sh.length ? "" : "None yet"), sh.length ? "Shows" : ""]];
      } else {
        var born = r.birthdate || r.dob, lb = lambsFor(p), age = born ? Math.floor((today0() - dnum(born)) / (365.25 * DAY)) : null;
        tiles = [["Born", born ? fmtLong(born) : "—", age != null && age >= 0 ? (age === 0 ? "Under a year" : age + (age === 1 ? " year old" : " years old")) : "", ""],
          [p.coll === "Herd Roster" ? "Status" : "Breed", p.coll === "Herd Roster" ? (statusOf(r) || "—") : (r.breed || "—"), p.coll === "Herd Roster" ? (r.breed || "") : "", ""],
          ["Lambs", String(lb.length), lb.length ? lb.filter(function (x) { return /f|ewe/i.test(x.sex || ""); }).length + " ewe · " + lb.filter(function (x) { return !/f|ewe/i.test(x.sex || ""); }).length + " ram" : "None on record", lb.length ? "Lambs" : ""],
          ["Shows", String(sh.length), best ? "Best: " + best : (sh.length ? "" : "None yet"), sh.length ? "Shows" : ""]];
      }
      h = '<div class="rd-tiles">' + tiles.map(function (x) { return '<button type="button" class="rd-tile"' + (x[3] ? ' data-t="' + x[3] + '"' : "") + '><div class="k">' + esc(x[0]) + '</div><div class="v">' + esc(x[1]) + '</div><div class="s">' + esc(x[2]) + "</div></button>"; }).join("") + "</div>";
      if (p.kind === "sl") {
        var fl = (((yearData(p.year).feedLog || {})[r.id]) || []).slice().sort(function (a, b) { return String(b.date).localeCompare(String(a.date)); })[0];
        if (fl) {
          var ln = fl.lines || [], main = ln.filter(function (x) { return !x.type || /feed/i.test(x.type); }), rest = ln.filter(function (x) { return x.type && !/feed/i.test(x.type); });
          if (!main.length) { main = ln.slice(0, 2); rest = ln.slice(2); }
          var fmtL = function (x) { return feedName(x.product) + (x.lbs ? " " + x.lbs + (/[a-z]/i.test(String(x.lbs)) ? "" : " lb") : ""); };
          h += pcard("Feed", main.map(fmtL).join(" · "), rest.map(fmtL).join(" · "), "Feed");
        }
      }
      if (p.kind === "hd") {
        // everything from the old "View" pop-up, in the page's card style
        h += '<div class="rd-pcard"><div class="rd-ptree"></div></div>';
        var LBL = { name: "Name", nickname: "Name", sex: "Sex", breed: "Breed", sire: "Sire", dam: "Dam", birthdate: "Birthdate", dob: "Birthdate", breeder: "Breeder", notes: "Notes", lEar: "L Ear", rEar: "R Ear", tag: "Tag", farmTag: "Farm tag", scrapie: "Scrapie", born: "Born", birthType: "Born", ownedWith: "Owned with", soldTo: "Sold to", price: "Price", finalPrice: "Price", soldDate: "Sold", color: "Color", status: "Status", purchasedFrom: "Purchased from", registration: "Registration", reg: "Registration" };
        var rows = [], seenL = {};
        Object.keys(r).forEach(function (k) {
          var v = r[k]; if (v == null || v === "" || typeof v === "object" || /^(id|_.*|key|order|sort|color2|inBarn|active)$/i.test(k)) return;
          if (typeof v === "boolean") return;
          var l = LBL[k] || k.replace(/([A-Z])/g, " $1").replace(/^./, function (c) { return c.toUpperCase(); });
          if (seenL[l]) return; seenL[l] = 1;
          if (/date|dob/i.test(k)) v = fmtD(v);
          rows.push([l, String(v)]);
        });
        h += '<div class="rd-pcard"><div class="k">Details</div><div class="rd-drows">' + rows.map(function (x) { return "<div><span>" + esc(x[0]) + "</span><b>" + esc(x[1]) + "</b></div>"; }).join("") + "</div></div>";
        // most recent breeding and lamb
        var key = norm(r.name), H = herd();
        var br = (H.breeding || []).filter(function (b) { return norm(b.ewe) === key; }).sort(function (a2, b2) { return String(b2.breedingDate || "").localeCompare(String(a2.breedingDate || "")); })[0];
        var lb0 = lambsFor(p)[0];
        if (br || lb0) {
          h += '<div class="rd-pcard"><div class="k">Most recent</div><div class="rd-drows">' +
            (br ? "<div><span>Bred</span><b>" + esc(fmtD(br.breedingDate) + (br.buck ? " to " + br.buck : "")) + "</b></div>" : "") +
            (lb0 ? '<div data-lamb="' + esc(lb0.id) + '" style="cursor:pointer"><span>Lamb</span><b>' + esc([lb0.nickname || lb0.name || lb0.tag, lb0.dob ? fmtD(lb0.dob) : ""].filter(Boolean).join(" · ")) + " ›</b></div>" : "") + "</div></div>";
        }
      } else {
        if (r.sire || r.dam) {
          var damRec = r.dam ? ((herd().herdSheep || []).concat(herd().soldEwes || []).filter(function (x) { return norm(x.name) === norm(r.dam); })[0]) : null;
          var dsub = damRec && (damRec.sire || damRec.dam) ? "Dam: " + [damRec.sire || "?", damRec.dam || "?"].join(" × ") : "";
          h += pcard("Pedigree", [r.sire || "?", r.dam || "?"].join(" × "), dsub, "Pedigree");
        }
        var extra = [["Breed", r.breed], ["Breeder", r.breeder]].filter(function (x) { return x[1]; });
        if (extra.length) h += '<div style="margin-top:10px">' + kv(extra) + "</div>";
        if (r.notes) h += pcard("Notes", "", "", "").replace('<div class="v"></div>', '<div class="s" style="white-space:pre-wrap">' + esc(r.notes) + "</div>");
      }
    } else if (t === "Weights") {
      var d2 = yearData(p.year);
      var host = mk("div"); pb.appendChild(host);
      drawWeightPanel(host, d2, r.id, { inProfile: true, year: p.year });
      return;
    } else if (t === "Feed") {
      var fl = (((yearData(p.year).feedLog || {})[r.id]) || []).slice().sort(function (a, b) { return String(b.date).localeCompare(String(a.date)); });
      h = '<div class="rd-card">' + fl.map(function (f, i) { return '<div class="rd-li" style="cursor:default"><div class="t"><b>' + (i === 0 ? "Current · " : "") + fmtD(f.date) + "</b><small style=\"white-space:normal\">" + esc((f.lines || []).map(function (x) { return feedName(x.product) + (x.lbs ? " — " + x.lbs + " lb" : "") + (x.type && x.type !== "Feed" ? " (" + x.type + ")" : ""); }).join(" · ")) + "</small></div></div>"; }).join("") + "</div>";
    } else if (t === "Shows") {
      h = '<div class="rd-card">' + showsFor(p).map(showRow).join("") + "</div>";
    } else if (t === "Pedigree") {
      var tree = null;
      try { if (r.name && window.gscTreeBracket) tree = window.gscTreeBracket(r); } catch (e) {}
      if (tree) { pb.appendChild(tree); return; }
      h = kv([["Sire", r.sire || "—"], ["Dam", r.dam || "—"]]);
      if (r.sire || r.dam) h += '<div class="rd-acts" style="padding:10px 0 0">' + (r.sire ? '<button type="button" data-tree="' + esc(r.sire) + '">Sire’s tree</button>' : "") + (r.dam ? '<button type="button" data-tree="' + esc(r.dam) + '">Dam’s tree</button>' : "") + "</div>";
    } else if (t === "Lambs") {
      var lb2 = lambsFor(p), sold = lb2.filter(function (x) { return x.soldTo || num(x.price); }), tot = sold.reduce(function (a, x) { return a + (num(x.price) || 0); }, 0);
      h = kv([["Lambs", String(lb2.length)], ["Ewe lambs", String(lb2.filter(function (x) { return /f|ewe/i.test(x.sex || ""); }).length)], ["Sold", String(sold.length)], ["Sold total", tot ? money(tot) : ""]]);
      var yrs = {}, yl = [];
      lb2.forEach(function (x) { var y = (/(19|20)\d{2}/.exec(String(x.dob || x.birthdate || "")) || [])[0] || "No date"; if (!yrs[y]) { yrs[y] = []; yl.push(y); } yrs[y].push(x); });
      yl.sort(function (a, b) { return a === "No date" ? 1 : b === "No date" ? -1 : b.localeCompare(a); });
      var pclosed = pref("pfold", {});
      h += yl.map(function (y) {
        var g = yrs[y], gs = g.filter(function (x) { return x.soldTo || num(x.price); }), gt = gs.reduce(function (a, x) { return a + (num(x.price) || 0); }, 0), cl = !!pclosed[y];
        return '<div class="rd-yhbox' + (cl ? " rd-closed" : "") + '" data-py="' + esc(y) + '" style="margin-top:12px;cursor:pointer"><span>' + esc(y) + '</span><span class="rd-ycount">' + g.length + (g.length === 1 ? " lamb" : " lambs") + (gt ? " · " + money(gt) + " sold" : "") + '</span><span class="rd-ycar">▾</span></div>' + (cl ? "" : '<div class="rd-card">' + g.map(function (x) {
        return '<div class="rd-li" data-lamb="' + esc(x.id) + '"><div class="t"><b>' + esc(x.nickname || x.name || x.tag || "Lamb") + "</b><small>" + esc([x.tag && (x.nickname || x.name) ? x.tag : "", x.sex, x.dob ? fmtD(x.dob) : "", (/ram|buck/i.test(r.sex || "") ? (x.dam ? "Out of " + x.dam : "") : (x.sire ? "By " + x.sire : ""))].filter(Boolean).join(" · ")) + '</small></div><div class="r">' + esc(x.soldTo ? (x.price || "Sold") : "") + "</div></div>";
      }).join("") + "</div>");
      }).join("");
    }
    pb.innerHTML = h;
    var pt = pb.querySelector(".rd-ptree");
    if (pt) { var tree = null; try { if (r.name && window.gscTreeBracket) tree = window.gscTreeBracket(r); } catch (e) {} if (tree) { tree.style.margin = "6px 0 0"; pt.appendChild(tree); } else pt.innerHTML = '<div class="k">Pedigree</div><div class="v">' + esc([r.sire || "?", r.dam || "?"].join(" × ")) + "</div>"; }
  }
  function fmtLong(sv) { var t = dnum(sv); if (t == null) return sv || ""; var d = new Date(t); return MON[d.getMonth()] + " " + d.getDate() + (d.getFullYear() !== new Date().getFullYear() ? ", " + d.getFullYear() : ""); }
  function bestPlace(sh) {
    var best = null, bn = 1e9;
    sh.forEach(function (x) { var m = /(\d+)/.exec(x.place || ""); var n = /champion/i.test(x.place || "") ? 0 : m ? +m[1] : null; if (n != null && n < bn) { bn = n; best = x.place; } });
    return best;
  }
  function showRow(s) { return '<div class="rd-li" style="cursor:default"><div class="t"><b>' + esc(s.name) + "</b><small>" + esc([s.date && /\d{4}-\d/.test(s.date) ? fmtD(s.date) : s.date, s.where].filter(Boolean).join(" · ")) + '</small></div><div class="r" style="color:' + INK + ';font-weight:700">' + esc(s.place || "") + "</div></div>"; }

  // taps the app should handle itself (Results: a dam opens her lambs' results)
  window.gscRdSkip = function (hit, idx, t) { return tabKey() === "hd:results"; };
  // v90 asks first whether a tap should open a profile
  window.gscProfile = function (hit, idx) {

    var exr = hit.el && hit.el.closest ? hit.el.closest(".rd-exrow") : null;
    if (!exr && hit.el && hit.el.querySelector) { var inner = hit.el.querySelectorAll(".rd-exrow"); if (inner.length === 1) exr = inner[0]; }
    if (exr) { var bx = exr.querySelector(".rd-exacts"); if (bx) { exSheet(exr, bx); return true; } }
    var tr0 = hit.el && hit.el.closest ? hit.el.closest("table.rd-full tr.rd-card-row") : null;
    if (tr0) { rowSheet(tr0, rowActions(tr0)); return true; }
    var dr = hit.el && hit.el.closest ? (hit.el.closest(".rd-taprow") || (hit.el.classList && hit.el.classList.contains("rd-taprow") ? hit.el : null)) : null;
    if (!dr && hit.el && hit.el.querySelectorAll) { var inr = hit.el.querySelectorAll(".rd-taprow"); if (inr.length === 1) dr = inr[0]; }
    if (dr) { rowSheet(dr, divActs(dr)); return true; }
    var it = idx && idx[hit.key]; if (!it) return false;
    var tk = tabKey(), tab = tk.split(":")[1] || "", sec = tk.split(":")[0];
    if (sec === "sl" && tab === "roster" && it.type === "sheep") return openProfile({ kind: "sl", rec: it.rec, year: curYear(), hit: hit, idx: idx });
    if (sec === "hd") {
      var ok = ["Herd Roster", "Sold / Removed", "Buck", "Lamb Roster", "Lambing Record"];
      if (ok.indexOf(it.coll) < 0) return false;
      if (tab === "lambing" && it.coll === "Herd Roster") return false; // her babies pop-up stays
      if (/sales|breeding|results|health|notebook|activity/.test(tab)) return false;
      return openProfile({ kind: "hd", coll: it.coll, rec: it.rec, hit: hit, idx: idx });
    }
    return false;
  };

  // ---------- rows (option 8) + fold-up years (option 10) ----------
  var SIMPLE_TABS = /^(sl:roster|hd:roster|hd:bucks|hd:sold|hd:soldewes|hd:lambing)$/;
  var FULL_TABS = /^(hd:breeding|hd:hsales|hd:results|hd:hhealth|sl:results|sl:health|sl:calendar)$/;
  function decorateRows() {
    var tk = tabKey(), body = document.querySelector(".gx-body"); if (!body) return;
    var idx = null;
    [].forEach.call(body.querySelectorAll("table"), function (t) {
      var on = SIMPLE_TABS.test(tk) && !t.closest("[data-gsc-noview]");
      if (t.classList.contains("rd-rowsimple") !== on) t.classList.toggle("rd-rowsimple", on);
      var full = !on && FULL_TABS.test(tk) && !t.closest("[data-gsc-noview]");
      if (t.classList.contains("rd-full") !== full) t.classList.toggle("rd-full", full);
      if (full) { fullRows(t); return; }
      if (!on) return;
      if (!idx) idx = window.gscV90Index ? window.gscV90Index() : {};
      [].forEach.call(t.querySelectorAll("tbody > tr"), function (tr) {
        if (tr.children.length < 2 || tr.classList.contains("rd-yh")) {
          [].forEach.call(tr.querySelectorAll(".rd-sub,.rd-chip"), function (x) { x.remove(); });
          // a chip row (Quad, Half Sib…) belongs to the lamb card right above it
          var prevTr = tr.previousElementSibling, chip = !tr.classList.contains("rd-yh") && !!prevTr && prevTr.classList.contains("rd-card-row") && !YRE.test(labelText(tr));
          if (tr.classList.contains("rd-chiprow") !== chip) tr.classList.toggle("rd-chiprow", chip);
          if (prevTr && prevTr.classList.contains("rd-card-row") && prevTr.classList.contains("rd-haschips") !== chip) prevTr.classList.toggle("rd-haschips", chip);
          return;
        }
        if (tr.querySelector("input,select,textarea")) return;
        var k = rowKey(tr, idx); if (k == null || !idx[k]) return;
        var r = idx[k].rec, cell = nameCell(tr); if (!cell) return;
        cardRow(t, tr, cell, r, tk);
        var want = r.sire && r.dam ? r.sire + " × " + r.dam : r.sire ? "By " + r.sire : r.dam ? "Out of " + r.dam : "";
        if (tk === "hd:lambing") want = "";
        var sub = cell.querySelector(".rd-sub");
        if (want) { if (!sub) { sub = mk("span", "rd-sub"); cell.appendChild(sub); } if (sub.textContent !== want) sub.textContent = want; }
        else if (sub) sub.remove();
        var chipTxt = tk === "hd:roster" && idx[k].coll === "Herd Roster" ? statusOf(r) : "";
        var chip = cell.querySelector(".rd-chip");
        if (chipTxt) { if (!chip) { chip = mk("span", "rd-chip"); var first = cell.firstElementChild && !cell.firstElementChild.classList.contains("rd-sub") ? cell.firstElementChild : null; if (first && first.nextSibling) cell.insertBefore(chip, first.nextSibling); else if (first) cell.appendChild(chip); else cell.insertBefore(chip, sub || null); } if (chip.textContent !== chipTxt) chip.textContent = chipTxt; }
        else if (chip) chip.remove();
      });
    });
  }
  // other tables (Breeding Records…): every column as a labelled card, tap for the row's buttons
  function fullRows(t) {
    if (!t.classList.contains("rd-cards")) t.classList.add("rd-cards");
    var labs = t.__rdLabs; if (!labs || t.__rdLabsAt !== t.querySelector("thead")) { labs = t.__rdLabs = headLabels(t); t.__rdLabsAt = t.querySelector("thead"); }
    [].forEach.call(t.querySelectorAll("tbody > tr"), function (tr) {
      if (tr.children.length < 2 || tr.querySelector("input,select,textarea")) return;
      if (!tr.classList.contains("rd-card-row")) tr.classList.add("rd-card-row");
      var cell = nameCell(tr), hm = !!tr.querySelector("button[title^='Move']");
      if (tr.classList.contains("rd-hasmove") !== hm) tr.classList.toggle("rd-hasmove", hm);
      [].forEach.call(tr.children, function (td, i) {
        var isName = td === cell, isMove = !!td.querySelector("button[title^='Move']");
        if (td.classList.contains("rd-namecell") !== isName) td.classList.toggle("rd-namecell", isName);
        if (td.classList.contains("rd-movecell") !== isMove) td.classList.toggle("rd-movecell", isMove);
        var empty = !isName && !isMove && !td.classList.contains("gx-act") && !(td.textContent || "").replace(/[—\-\s]/g, "") && !td.querySelector("button,input,select,img,svg");
        if (td.classList.contains("rd-emptycell") !== empty) td.classList.toggle("rd-emptycell", empty);
        var lab = isName || isMove ? "" : (labs[i] || "");
        if ((td.getAttribute("data-rd-lab") || "") !== lab) { if (lab) td.setAttribute("data-rd-lab", lab); else td.removeAttribute("data-rd-lab"); }
      });
      if (!tr.__rdTap) { tr.__rdTap = 1; tr.addEventListener("click", function (e) { if (e.target.closest("button,a,input,select")) return; e.preventDefault(); e.stopPropagation(); rowSheet(tr, rowActions(tr)); }); }
    });
  }
  // a bottom sheet with a row's own buttons (View, Edit, Delete, + Calendar…)
  function rowSheet(row, acts, extra) {
    while (closeTop()) {}
    var leaf = [].filter.call(row.querySelectorAll("*"), function (x) { return !x.childElementCount && (x.textContent || "").trim() && !x.closest(".rd-rowacts,td.gx-act") && !/^[↑↓]$/.test(x.textContent.trim()); })[0];
    var name = ((leaf || row).textContent || "").replace(/\s+/g, " ").trim().slice(0, 70);
    var bd = mk("div", "rd-bd"), sh = mk("div", "rd-sheet"); sh.setAttribute("data-gsc-noview", "");
    pushLayer(function () { bd.remove(); sh.remove(); }); bd.onclick = function () { closeTop(); };
    var h = '<div class="rd-grab"></div><div class="rd-grp" style="margin-top:2px">' + esc(name) + '</div><div class="rd-acts" style="padding:4px 0 6px">';
    acts.forEach(function (a, i) { h += '<button type="button" class="' + (/^view$/i.test(a.label) ? "pri" : /delete|remove/i.test(a.label) ? "del" : "") + '" data-i="' + i + '">' + esc(a.label) + "</button>"; });
    if (!acts.length) h += '<div class="rd-empty">No actions on this row.</div>';
    sh.innerHTML = h + "</div>"; document.body.appendChild(bd); document.body.appendChild(sh);
    sh.onclick = function (e) { var b = e.target.closest("[data-i]"); if (!b) return; var a = acts[+b.getAttribute("data-i")]; closeTop(); if (a) later(function () { fire(a.btn); }, 30); };
  }
  // card rows built from divs (Show Results, the Show Calendar list…): tap the row, buttons go in a sheet
  function divRows() {
    var tk = tabKey(); if (!FULL_TABS.test(tk)) return;
    var body = document.querySelector(".gx-body"); if (!body) return;
    [].forEach.call(body.querySelectorAll("button"), function (v) {
      if (!/^View$/.test((v.textContent || "").trim()) || v.closest("table,.rd-sheet,#rd-prof,#rd-cal,#rd-wpanel,.rd-exacts,.rd-lacts")) return;
      var grp = v.parentElement; if (!grp || grp === body) return;
      // the group can be split over two wrappers (View + pencil/trash on two lines)
      var row = grp.parentElement; if (!row) return;
      if (row.querySelectorAll("button").length > 12) return;
      if (!grp.classList.contains("rd-rowacts")) grp.classList.add("rd-rowacts");
      [].forEach.call(row.children, function (c) { if (c !== grp && c.tagName !== "BUTTON" && c.querySelector && c.querySelector("svg.lucide-pencil,svg.lucide-trash-2,svg.lucide-trash") && !c.textContent.replace(/[^A-Za-z]/g, "")) c.classList.add("rd-rowacts"); });
      if (!row.classList.contains("rd-taprow")) row.classList.add("rd-taprow");
      if (!row.__rdTap) { row.__rdTap = 1; row.addEventListener("click", function (e) { if (e.target.closest("button,a,input,select")) return; e.preventDefault(); e.stopPropagation(); rowSheet(row, divActs(row)); }); }
    });
  }
  function divActs(row) {
    var out = [];
    [].forEach.call(row.querySelectorAll(".rd-rowacts button"), function (b) { if (/Move (up|down)/.test(b.title || "")) return; var l = actLabel(b); if (!l || /^[↑↓]$/.test(l) || out.some(function (o) { return o.label === l; })) return; out.push({ label: l, btn: b }); });
    return out;
  }
  window.gscRdPillMenu = function (box) {
    if (!box) return false;
    var acts = [].map.call(box.querySelectorAll("button"), function (b) { var t = (b.textContent || "").trim(); return { label: t === "\u2715" ? "Delete" : t, btn: b }; });
    var card = box.closest(".gx-card, [class*='rounded']") || box.parentNode.parentNode;
    rowSheet(box.parentNode.parentNode || card, acts); return true;
  };
  function headLabels(t) {
    var ths = t.querySelectorAll("thead > tr:last-child > th"), out = [];
    [].forEach.call(ths, function (th) { var n = +th.getAttribute("colspan") || 1; var l = (th.textContent || "").replace(/\s+/g, " ").trim(); for (var i = 0; i < n; i++) out.push(th.classList.contains("gx-colbtn") ? "" : l); });
    return out;
  }
  function cardRow(t, tr, cell, r, tk) {
    if (!t.classList.contains("rd-cards")) t.classList.add("rd-cards");
    if (!tr.classList.contains("rd-card-row")) tr.classList.add("rd-card-row");
    var labs = t.__rdLabs; if (!labs || t.__rdLabsAt !== t.querySelector("thead")) { labs = t.__rdLabs = headLabels(t); t.__rdLabsAt = t.querySelector("thead"); }
    var hasMove = false;
    [].forEach.call(tr.children, function (td, i) {
      var isName = td === cell, isMove = !!td.querySelector("button[title^='Move']");
      if (isMove) hasMove = true;
      if (td.classList.contains("rd-namecell") !== isName) td.classList.toggle("rd-namecell", isName);
      if (td.classList.contains("rd-movecell") !== isMove) td.classList.toggle("rd-movecell", isMove);
      var empty = !isName && !isMove && !td.classList.contains("gx-act") && !(td.textContent || "").replace(/[—\-\s]/g, "") && !td.querySelector("button,input,select,img,svg");
      if (td.classList.contains("rd-emptycell") !== empty) td.classList.toggle("rd-emptycell", empty);
      var lab = isName || isMove ? "" : (labs[i] || "");
      if ((td.getAttribute("data-rd-lab") || "") !== lab) { if (lab) td.setAttribute("data-rd-lab", lab); else td.removeAttribute("data-rd-lab"); }
    });
    if (tr.classList.contains("rd-hasmove") !== hasMove) tr.classList.toggle("rd-hasmove", hasMove);
    // latest weight on the right for show lambs (like the mockup)
    var wt = "";
    if (tk === "sl:roster") { var l = wts(yearData(), r.id); if (l.length) wt = l[l.length - 1].w + " lb"; }
    var w = cell.querySelector(".rd-wt");
    if (wt) { if (!w) { w = mk("span", "rd-wt"); cell.insertBefore(w, cell.firstChild); } if (w.textContent !== wt) w.textContent = wt; }
    else if (w) w.remove();
    // grey tag beside the name (unless the cell already shows it)
    var tgv = tagOf(r), tgEl = cell.querySelector(".rd-tg"), base = (cell.textContent || "").replace(tgEl ? tgEl.textContent : "", "");
    var wantTg = tgv && base.indexOf(tgv) < 0 && tk !== "hd:lambing" ? tgv : "";
    if (wantTg) { if (!tgEl) { tgEl = mk("span", "rd-tg"); var sub = cell.querySelector(".rd-sub,.rd-chip"); cell.insertBefore(tgEl, sub || null); } if (tgEl.textContent !== wantTg) tgEl.textContent = wantTg; }
    else if (tgEl) tgEl.remove();
    // reorder mode keeps the arrows and every column
    var card = t.closest(".gx-card"), ro = !!(card && [].some.call(card.querySelectorAll("button"), function (b) { return /^Done$/.test((b.textContent || "").trim()); }));
    if (t.classList.contains("rd-reorder") !== ro) t.classList.toggle("rd-reorder", ro);
  }
  function nameCell(tr) {
    var tds = tr.children;
    for (var i = 0; i < tds.length; i++) { var td = tds[i]; if (td.classList.contains("gx-act")) continue; if (td.querySelector("button[title^='Move']")) continue; var tx = (td.textContent || "").trim(); if (tx && !/^[—-]$/.test(tx)) return td; }
    return null;
  }
  var YRE = /^(?:Born\s+)?((?:Fall\s+|Spring\s+)?(?:19|20)\d{2})$/i;
  function foldYears() {
    var body = document.querySelector(".gx-body"); if (!body) return;
    var tk = tabKey(); if (/settings|lambroster|:years$/.test(tk)) return; // v126: Show Lambs Settings (Manage Years rows read "2025")
    var heads = [];
    // table header rows: a single wide cell that reads "Born 2021" / "2026"
    [].forEach.call(body.querySelectorAll("tbody > tr"), function (tr) {
      if (tr.children.length !== 1) return; var td = tr.children[0]; if ((+td.getAttribute("colspan") || 1) < 2) return;
      var lab = labelText(td); if (lab && YRE.test(lab)) heads.push({ el: tr, label: lab, kind: "tr" });
    });
    // div lists: a small heading div that reads "Born 2021"
    [].forEach.call(body.querySelectorAll("div"), function (dv) {
      if (dv.closest("table") || dv.closest("#rd-wpanel,#rd-cal,.rd-foldbar")) return;
      var own = [].filter.call(dv.children, function (c) { return !c.classList.contains("rd-ycar") && !c.classList.contains("rd-ycount"); });
      if (own.length > 1) return;
      var lab = labelText(dv); if (!lab || !YRE.test(lab)) return;
      if (own.length === 1 && own[0].tagName !== "SPAN") return;
      if (!dv.nextElementSibling) return;
      if (dv.parentElement && dv.parentElement.children.length < 2) return;
      heads.push({ el: dv, label: lab, kind: "div" });
    });
    if (!heads.length) return;
    var key = "fold:" + tk + ":", closed = pref("fold", {});
    var hidx = window.gscV90Index ? window.gscV90Index() : {};
    var groups = {};
    heads.forEach(function (hd) {
      var el = hd.el, isClosed = !!closed[key + hd.label];
      if (!el.classList.contains("rd-yh")) {
        el.classList.add("rd-yh");
        el.__rdToggle = function () { var c = pref("fold", {}); var k2 = key + hd.label; if (c[k2]) delete c[k2]; else c[k2] = 1; setPref("fold", c); foldYears(); };
      }
      el.classList.toggle("rd-closed", isClosed);
      // members: following siblings until the next header
      var mem = [], n = el.nextElementSibling;
      while (n && !YRE.test(labelOf(n, hd.kind) || "")) { if (!n.classList.contains("rd-foldbar")) mem.push(n); n = n.nextElementSibling; }
      mem.forEach(function (m) { if (m.classList.contains("rd-fold-hide") !== isClosed) m.classList.toggle("rd-fold-hide", isClosed); });
      // counts + sold total
      var cnt = 0, sold = 0, tot = 0;
      mem.forEach(function (m) {
        var k = rowKey(m, hidx); var r = k != null && hidx[k] ? hidx[k].rec : null;
        if (hd.kind === "tr") { if (m.querySelector("td") && m.children.length > 1) cnt++; }
        else cnt++;
        if (r && (r.soldTo || num(r.price) || r.sold)) { sold++; tot += num(r.price || r.finalPrice) || 0; }
      });
      var tgt = el;
      if (hd.kind === "tr") { tgt = hd.el.querySelector("td"); [].forEach.call(hd.el.querySelectorAll("td div"), function (dv) { if (labelText(dv) === hd.label) tgt = dv; }); [].forEach.call(hd.el.querySelectorAll("td div"), function (dv) { if (dv !== tgt && !labelText(dv)) [].forEach.call(dv.querySelectorAll(".rd-ycar,.rd-ycount"), function (x) { x.remove(); }); }); }
      if (!tgt.classList.contains("rd-yhbox")) tgt.classList.add("rd-yhbox");
      if (tgt.classList.contains("rd-closed") !== isClosed) tgt.classList.toggle("rd-closed", isClosed);
      var ct = tgt.querySelector(".rd-ycount"), car = tgt.querySelector(".rd-ycar");
      if (!car) { car = mk("span", "rd-ycar", "▾"); tgt.insertBefore(car, tgt.firstChild); }
      var txt = cnt + (cnt === 1 ? " item" : " items") + (sold ? " · " + sold + " sold" + (tot ? " · " + money(tot) : "") : "");
      if (/lambing/.test(tk) && hd.kind === "div") {
        var dams = mem.map(function (m) { var sp = m.querySelector("span"); return sp ? norm((sp.firstChild && sp.firstChild.nodeType === 3 ? sp.firstChild.textContent : sp.textContent).replace(/Sold$/, "")) : ""; }).filter(Boolean);
        var yy = (/(19|20)\d{2}/.exec(hd.label) || [])[0];
        var lm = (herd().lambing || []).filter(function (x) { return dams.indexOf(norm(x.dam)) >= 0 && (!yy || String(x.dob || x.birthdate || "").indexOf(yy) >= 0 || (dnum(x.dob) && new Date(dnum(x.dob)).getFullYear() === +yy)); }), ls = lm.filter(function (x) { return x.soldTo || num(x.price); }), lt = ls.reduce(function (a, x) { return a + (num(x.price) || 0); }, 0);
        txt = cnt + (cnt === 1 ? " dam" : " dams") + " · " + lm.length + (lm.length === 1 ? " lamb" : " lambs") + (lt ? " · " + money(lt) + " sold" : "");
      }
      if (/roster|bucks|sold/.test(tk) && hd.kind === "tr") txt = cnt + (cnt === 1 ? " head" : " head") + (sold ? " · " + sold + " sold" + (tot ? " · " + money(tot) : "") : "");
      if (!ct) { ct = mk("span", "rd-ycount"); tgt.appendChild(ct); } else if (ct.nextSibling) tgt.appendChild(ct);
      if (car.previousSibling) tgt.insertBefore(car, tgt.firstChild);
      if (ct.textContent !== txt) ct.textContent = txt;
      var host = hd.kind === "tr" ? el.closest("table") : el.parentElement;
      if (host && !groups[hd.kind + (host.__rdid || (host.__rdid = Math.random()))]) groups[hd.kind + host.__rdid] = { host: host, kind: hd.kind, labels: [] };
      if (host) groups[hd.kind + host.__rdid].labels.push(hd.label);
    });
    Object.keys(groups).forEach(function (g) {
      var G = groups[g]; if (G.labels.length < 2) return;
      var anchor = G.kind === "tr" ? G.host : G.host.querySelector(".rd-yh");
      if (!anchor || !anchor.parentNode) return;
      var prev = anchor.previousElementSibling;
      if (prev && prev.classList.contains("rd-foldbar")) return;
      var fb = mk("div", "rd-foldbar", '<button type="button" data-f="open">Expand all</button><button type="button" data-f="close">Collapse all</button>');
      fb.addEventListener("click", function (e) {
        var b = e.target.closest("[data-f]"); if (!b) return; e.stopPropagation();
        var c = pref("fold", {}); G.labels.forEach(function (l) { if (b.getAttribute("data-f") === "close") c[key + l] = 1; else delete c[key + l]; }); setPref("fold", c); foldYears();
      });
      anchor.parentNode.insertBefore(fb, anchor);
    });
  }
  // window capture runs before the app's own tap handlers, so a year header only folds
  window.addEventListener("click", function (e) {
    var h = e.target && e.target.closest && e.target.closest(".rd-yh");
    if (!h || !h.__rdToggle || e.target.closest("button:not(.rd-yh), input, select, a")) return;
    e.preventDefault(); e.stopPropagation(); e.stopImmediatePropagation(); h.__rdToggle();
  }, true);
  function labelText(el) { var c = el.cloneNode(true); [].forEach.call(c.querySelectorAll(".rd-ycount,.rd-ycar"), function (x) { x.remove(); }); return (c.textContent || "").replace(/\s+/g, " ").trim(); }
  function labelOf(n, kind) {
    if (kind === "tr") { if (n.children.length !== 1) return ""; return labelText(n.children[0]); }
    var own = [].filter.call(n.children, function (c) { return !c.classList.contains("rd-ycar") && !c.classList.contains("rd-ycount"); });
    if (own.length > 1) return ""; return labelText(n);
  }

  // ---------- Weights (option 12) ----------
  var wSel = "all";
  function weightsPanel() {
    if (tabKey() !== "sl:weights") return;
    var body = document.querySelector(".gx-body"); if (!body) return;
    var tabs = body.querySelector(".gx-tabs"); var content = tabs && tabs.nextElementSibling; if (!content) return;
    // mark the old chart + its toggle chips as "classic" (kept, folded away)
    var chart = content.querySelector(".recharts-responsive-container");
    if (chart) { var holder = chart.closest("div.w-full") || chart.parentElement; if (holder && !holder.classList.contains("rd-oldchart")) holder.classList.add("rd-oldchart"); var chips = holder && holder.previousElementSibling; if (chips && chips.querySelector("button") && !chips.classList.contains("rd-oldchart")) chips.classList.add("rd-oldchart"); }
    var p = document.getElementById("rd-wpanel");
    if (!p) { p = mk("div", "rd-wcard"); p.id = "rd-wpanel"; }
    if (p.parentNode !== content || content.firstElementChild !== p) content.insertBefore(p, content.firstElementChild);
    var sig = curYear() + "|" + wSel + "|" + JSON.stringify((yearData().weights || {})).length + "|" + (content.clientWidth || 0);
    if (p.__sig === sig) return; p.__sig = sig;
    drawWeightPanel(p, yearData(), wSel, { year: curYear() });
  }
  function drawWeightPanel(host, d, sel, opt) {
    opt = opt || {};
    var lambs = (d.sheep || []).filter(function (s) { return s && wts(d, s.id).length; });
    var single = sel !== "all" ? (d.sheep || []).filter(function (s) { return String(s.id) === String(sel); })[0] : null;
    if (sel !== "all" && !single) { sel = "all"; wSel = "all"; }
    var h = "";
    if (!opt.inProfile) {
      h += '<div class="rd-chips"><button type="button" data-w="all" class="' + (sel === "all" ? "on" : "") + '">All</button>';
      lambs.forEach(function (s) { h += '<button type="button" data-w="' + esc(s.id) + '" class="' + (String(sel) === String(s.id) ? "on" : "") + '"><span class="rd-dot" style="background:' + colorOf(d, s) + '"></span>' + esc(sheepName(s)) + "</button>"; });
      h += "</div>";
    }
    var wdt = Math.max(240, Math.min(900, ((host.clientWidth || (document.documentElement.clientWidth - 40) || 320)) - 26));
    if (!single) {
      var grpAvgNow = avgLatest(d, lambs), gl = lambs.map(function (s) { return adg(wts(d, s.id)); }).filter(function (x) { return x != null; }), gADG = gl.length ? gl.reduce(function (x, y) { return x + y; }, 0) / gl.length : null;
      h += '<div class="rd-chartcard">' + chartSvg(d, lambs, false, wdt, lambs) + '<div class="rd-legend">' + lambs.map(function (s) { var l = wts(d, s.id); return '<span><span class="rd-dot" style="background:' + colorOf(d, s) + '"></span>' + esc(sheepName(s)) + " <i>" + l[l.length - 1].w + "</i></span>"; }).join("") + "</div></div>";
      h += '<div class="rd-tiles" style="margin-top:10px">' + tile("x", "Group avg", grpAvgNow == null ? "—" : (Math.round(grpAvgNow * 10) / 10) + " lb", lambs.length + " lambs · latest weigh-ins") + tile("x", "Group ADG", gADG == null ? "—" : gADG.toFixed(2), "lb/day overall") + "</div>";
      if (!opt.inProfile) h += '<button type="button" class="rd-big" data-log="1">+ Log weigh-in</button>';
    } else {
      var l = wts(d, single.id), last = l[l.length - 1], prev = l[l.length - 2], g = adg(l), tw = num(single.targetWeight);
      var ch = prev ? last.w - prev.w : null;
      h += '<div class="rd-chartcard"><div style="display:flex;align-items:baseline;gap:8px;flex-wrap:wrap"><span style="font-size:25px;font-weight:700;color:' + INK + '">' + (last ? last.w + " lb" : "—") + "</span>" + (ch != null ? '<span style="font-size:12.5px;color:' + (ch < 0 ? "#8C4A4A" : "#4A6C4A") + '">' + (ch < 0 ? "▼ " : "▲ ") + Math.abs(Math.round(ch * 10) / 10) + " lb since " + fmtLong(prev.date) + "</span>" : "") + "</div>";
      h += '<div style="font-size:12px;color:' + SOFT + ';margin-bottom:6px">' + (tw != null ? "Target " + tw + " lb" + (single.targetDate ? " by " + fmtLong(single.targetDate) : "") : "No target set") + "</div>";
      h += chartSvg(d, [single], true, wdt, lambs) + "</div>";
      var since = last ? Math.round((today0() - last.t) / DAY) : null, rate = prev && last ? (last.w - prev.w) / Math.max(1, (last.t - prev.t) / DAY) : null;
      h += '<div class="rd-tiles" style="margin-top:10px">' + tile("x", "Avg daily gain", g == null ? "—" : g.toFixed(2) + " lb", "lb/day overall") + tile("x", "Since last", rate == null ? "—" : (rate >= 0 ? "" : "−") + Math.abs(rate).toFixed(2) + " lb", since == null ? "" : since + (since === 1 ? " day" : " days") + " since weigh-in") + "</div>";
      var hs = l.slice().reverse();
      h += '<div class="rd-grp">History</div><div class="rd-hist">' + hs.map(function (x) { return "<div><span>" + fmtLong(x.date) + "</span><span>" + x.w + " lb</span></div>"; }).join("") + "</div>";
      if (!opt.inProfile) h += '<button type="button" class="rd-big" data-log="1">+ Log weigh-in</button>';
    }
    if (!opt.inProfile) h += '<button type="button" class="rd-classic" data-classic="1">' + (document.documentElement.classList.contains("rd-noclassic") ? "Show the classic chart" : "Hide the classic chart") + "</button>";
    host.innerHTML = h;
    host.onclick = function (e) {
      var t = e.target.closest("[data-w],[data-log],[data-classic]"); if (!t) return;
      if (t.hasAttribute("data-w")) { wSel = t.getAttribute("data-w"); host.__sig = ""; drawWeightPanel(host, d, wSel, opt); return; }
      if (t.hasAttribute("data-classic")) { document.documentElement.classList.toggle("rd-noclassic"); host.__sig = ""; drawWeightPanel(host, d, wSel, opt); return; }
      if (t.hasAttribute("data-log")) {
        if (single) { if (!openInline("weights", single.id)) quickAdd("weigh"); }
        else if (!clickText(".gx-body button", "Weigh Day")) quickAdd("weigh");
      }
    };
  }
  function avgLatest(d, lambs) { var a = lambs.map(function (s) { var l = wts(d, s.id); return l.length ? l[l.length - 1].w : null; }).filter(function (x) { return x != null; }); return a.length ? a.reduce(function (x, y) { return x + y; }, 0) / a.length : null; }
  function interp(l, t) { if (!l.length || t < l[0].t || t > l[l.length - 1].t) return null; for (var i = 1; i < l.length; i++) if (t <= l[i].t) { var a = l[i - 1], b = l[i]; return b.t === a.t ? b.w : a.w + (b.w - a.w) * (t - a.t) / (b.t - a.t); } return l[l.length - 1].w; }
  function chartSvg(d, shown, single, W, all) {
    var H = 230, padL = 38, padR = 10, padT = 12, padB = 26;
    var lines = shown.map(function (s) { return { s: s, l: wts(d, s.id), c: colorOf(d, s) }; }).filter(function (x) { return x.l.length; });
    if (!lines.length) return '<div class="rd-empty">No weigh-ins yet.</div>';
    var tMin = Infinity, tMax = -Infinity, yMin = Infinity, yMax = -Infinity;
    lines.forEach(function (x) { x.l.forEach(function (p) { tMin = Math.min(tMin, p.t); tMax = Math.max(tMax, p.t); yMin = Math.min(yMin, p.w); yMax = Math.max(yMax, p.w); }); });
    // group average line across all lambs, over the shown x range
    var groupL = all.map(function (s) { return wts(d, s.id); }).filter(function (l) { return l.length > 1; });
    var dates = []; groupL.forEach(function (l) { l.forEach(function (p) { if (p.t >= tMin && p.t <= tMax && dates.indexOf(p.t) < 0) dates.push(p.t); }); }); dates.sort(function (a, b) { return a - b; });
    var avgPts = dates.map(function (t) { var v = groupL.map(function (l) { return interp(l, t); }).filter(function (x) { return x != null; }); return v.length ? { t: t, w: v.reduce(function (a, b) { return a + b; }, 0) / v.length } : null; }).filter(Boolean);
    if (!single) avgPts = avgPts.length > 1 ? avgPts : [];
    avgPts.forEach(function (p) { yMin = Math.min(yMin, p.w); yMax = Math.max(yMax, p.w); });
    var tgt = single ? num(shown[0].targetWeight) : null;
    if (tgt != null) { yMin = Math.min(yMin, tgt); yMax = Math.max(yMax, tgt); }
    if (tMax === tMin) { tMin -= 3 * DAY; tMax += 3 * DAY; }
    var span = yMax - yMin || 10; yMin = Math.floor((yMin - span * 0.08) / 5) * 5; yMax = Math.ceil((yMax + span * 0.08) / 5) * 5;
    var X = function (t) { return padL + (W - padL - padR) * (t - tMin) / (tMax - tMin); }, Y = function (w) { return padT + (H - padT - padB) * (1 - (w - yMin) / (yMax - yMin)); };
    var s = '<div class="rd-chartwrap"><svg class="rd-svg" viewBox="0 0 ' + W + " " + H + '" width="100%" height="' + H + '" style="display:block;max-width:100%;touch-action:pan-y" font-family="-apple-system,Segoe UI,Roboto,sans-serif">';
    var step = niceStep((yMax - yMin) / 4);
    for (var v = Math.ceil(yMin / step) * step; v <= yMax; v += step) s += '<line x1="' + padL + '" x2="' + (W - padR) + '" y1="' + Y(v).toFixed(1) + '" y2="' + Y(v).toFixed(1) + '" stroke="#EFE8D8"/><text x="' + (padL - 6) + '" y="' + (Y(v) + 4).toFixed(1) + '" font-size="10.5" fill="#A39C8C" text-anchor="end">' + v + "</text>";
    var nT = Math.max(2, Math.min(5, Math.floor(W / 90)));
    for (var i = 0; i < nT; i++) { var tt = tMin + (tMax - tMin) * i / (nT - 1), dd = new Date(tt); s += '<text x="' + X(tt).toFixed(1) + '" y="' + (H - 7) + '" font-size="10.5" fill="#A39C8C" text-anchor="' + (i === 0 ? "start" : i === nT - 1 ? "end" : "middle") + '">' + MON[dd.getMonth()] + " " + dd.getDate() + "</text>"; }
    if (tgt != null) s += '<line x1="' + padL + '" x2="' + (W - padR) + '" y1="' + Y(tgt).toFixed(1) + '" y2="' + Y(tgt).toFixed(1) + '" stroke="' + GOLD + '" stroke-width="1.6"/><text x="' + (padL + 4) + '" y="' + (Y(tgt) - 5).toFixed(1) + '" font-size="10.5" fill="' + GOLDD + '" font-weight="700" text-anchor="start">Target ' + tgt + "</text>";
    if (avgPts.length > 1) s += '<polyline fill="none" stroke="#8F8A7E" stroke-width="1.6" stroke-dasharray="5 4" points="' + avgPts.map(function (p) { return X(p.t).toFixed(1) + "," + Y(p.w).toFixed(1); }).join(" ") + '"/>';
    lines.forEach(function (x) {
      s += '<polyline fill="none" stroke="' + x.c + '" stroke-width="' + (single ? 2.8 : 2.2) + '" stroke-linejoin="round" stroke-linecap="round" points="' + x.l.map(function (p) { return X(p.t).toFixed(1) + "," + Y(p.w).toFixed(1); }).join(" ") + '"/>';
      x.l.forEach(function (p) { s += '<circle cx="' + X(p.t).toFixed(1) + '" cy="' + Y(p.w).toFixed(1) + '" r="' + (single ? 3.6 : 2.6) + '" fill="#fff" stroke="' + x.c + '" stroke-width="2"/>'; });
    });
    lines.forEach(function (x) { x.l.forEach(function (p) { s += '<circle class="rd-hp" cx="' + X(p.t).toFixed(1) + '" cy="' + Y(p.w).toFixed(1) + '" r="9" fill="transparent" data-c="' + x.c + '" data-tip="' + esc((single ? "" : sheepName(x.s) + " · ") + fmtLong(p.date) + " · " + p.w + " lb") + '"/>'; }); });
    s += '</svg><div class="rd-tip"></div></div>';
    if (avgPts.length > 1 || tgt != null) s += '<div style="display:flex;gap:14px;flex-wrap:wrap;font-size:11.5px;color:' + SOFT + ';margin-top:4px">' + (avgPts.length > 1 ? '<span><svg width="20" height="6"><line x1="0" x2="20" y1="3" y2="3" stroke="#8F8A7E" stroke-width="1.6" stroke-dasharray="5 4"/></svg> Group average</span>' : "") + (tgt != null ? '<span><svg width="20" height="6"><line x1="0" x2="20" y1="3" y2="3" stroke="' + GOLD + '" stroke-width="1.6"/></svg> Target</span>' : "") + "</div>";
    return s;
  }
  // tap / hover a chart to see the date and weight
  function chartTip(e) {
    var svg = e.target && e.target.closest ? e.target.closest("svg.rd-svg") : null;
    var tips = document.querySelectorAll(".rd-tip.on"); [].forEach.call(tips, function (t) { if (!svg || !svg.parentNode.contains(t)) t.classList.remove("on"); });
    if (!svg) return;
    var pts = svg.querySelectorAll(".rd-hp"), best = null, bd = 1e9, cx = e.clientX, cy = e.clientY;
    [].forEach.call(pts, function (c) { var r = c.getBoundingClientRect(), dx = r.left + r.width / 2 - cx, dy = r.top + r.height / 2 - cy, d = dx * dx + dy * dy * 0.35; if (d < bd) { bd = d; best = c; } });
    if (!best) return;
    var tip = svg.parentNode.querySelector(".rd-tip"), wr = svg.parentNode.getBoundingClientRect(), br = best.getBoundingClientRect();
    tip.innerHTML = '<span class="rd-dot" style="background:' + best.getAttribute("data-c") + '"></span>' + esc(best.getAttribute("data-tip"));
    tip.classList.add("on");
    var x = br.left + br.width / 2 - wr.left, tw = tip.offsetWidth || 140;
    tip.style.left = Math.max(0, Math.min(wr.width - tw, x - tw / 2)) + "px";
    tip.style.top = Math.max(0, br.top - wr.top - 34) + "px";
  }
  document.addEventListener("pointermove", function (e) { if (e.pointerType === "mouse") chartTip(e); }, { passive: true });
  document.addEventListener("pointerdown", chartTip, { passive: true });
  function niceStep(x) { var p = Math.pow(10, Math.floor(Math.log10(x || 1))), m = x / p; return (m <= 1 ? 1 : m <= 2 ? 2 : m <= 5 ? 5 : 10) * p; }

  // ---------- Show Calendar timeline (option 13) ----------
  var showPast = false;
  function calendarPanel() {
    if (tabKey() !== "sl:calendar") return;
    var body = document.querySelector(".gx-body"); if (!body) return;
    var tabs = body.querySelector(".gx-tabs"); var content = tabs && tabs.nextElementSibling; if (!content) return;
    var p = document.getElementById("rd-cal");
    if (!p) { p = mk("div", "rd-wcard"); p.id = "rd-cal"; }
    if (p.parentNode !== content || content.firstElementChild !== p) content.insertBefore(p, content.firstElementChild);
    var d = yearData(), evs = eventsOf(), sig = curYear() + "|" + showPast + "|" + JSON.stringify(d.shows || []).length + "|" + JSON.stringify(evs).length;
    if (p.__sig === sig) return; p.__sig = sig;
    var byId = {}; (d.sheep || []).forEach(function (s) { byId[s.id] = s; });
    var items = [];
    evs.forEach(function (ev) { var sh = (d.shows || []).filter(function (s) { return s.eventId === ev.id; }).sort(function (a, b) { return String(a.date).localeCompare(String(b.date)); }); var dt = (sh[0] && sh[0].date) || ev.weighDate || ev.date || ""; items.push({ ev: ev, shows: sh, date: dt, end: (sh[sh.length - 1] && sh[sh.length - 1].date) || dt }); });
    (d.shows || []).filter(function (s) { return !s.eventId || !evs.some(function (e) { return e.id === s.eventId; }); }).forEach(function (s) { items.push({ ev: null, shows: [s], date: s.date || "", end: s.date || "" }); });
    items.sort(function (a, b) { return String(a.date).localeCompare(String(b.date)); });
    var t0 = today0(), up = items.filter(function (x) { var t = dnum(x.end); return t == null || t >= t0; }), past = items.filter(function (x) { var t = dnum(x.end); return t != null && t < t0; });
    function block(x, first) {
      var t = dnum(x.date), dd = t != null ? new Date(t) : null, days = t != null ? Math.round((t - t0) / DAY) : null;
      var name = x.ev ? (x.ev.name || "Event") : (x.shows[0].name || "Show");
      var s0 = x.shows[0] || {}, where = [x.ev && x.ev.city || s0.city, x.ev && x.ev.state || s0.state].filter(Boolean).join(", ");
      var wi = x.ev && (x.ev.weighDate || x.ev.weighTime) ? "weigh-in " + [x.ev.weighDate ? fmtLong(x.ev.weighDate) : "", x.ev.weighTime || ""].filter(Boolean).join(" ") : "";
      var cd = days == null ? "" : days < 0 ? "" : days === 0 ? "Today" : days === 1 ? "Tomorrow" : "in " + days + " days";
      var h = '<div class="rd-ev"><div class="rd-db' + (first ? " on" : "") + '"><small>' + (dd ? MON[dd.getMonth()].toUpperCase() : "—") + "</small><b>" + (dd ? dd.getDate() : "?") + '</b></div><div class="rd-evc"><div class="rd-evh"><b>' + esc(name) + "</b>" + (cd ? '<span class="rd-cd' + (first ? " on" : "") + '">' + cd + "</span>" : "") + '</div><small class="rd-evs">' + esc([where, wi].filter(Boolean).join(" · ") || (t != null ? fmtLong(x.date) : "No date yet")) + "</small>";
      x.shows.forEach(function (s) {
        var ids = showLambIds(d, s);
        h += '<div class="rd-show" data-show="' + esc(s.id) + '"><div class="rd-sn"><span>' + esc(x.ev ? (s.showType || s.name || "Show") : "Show") + (s.ring ? " · Ring " + esc(s.ring) : "") + "</span><small>" + esc([x.ev ? fmtLong(s.date) : "", s.judge ? "Judge " + s.judge : ""].filter(Boolean).join(" · ")) + "</small></div>";
        if (ids.length) h += '<div class="rd-names">' + ids.map(function (id) { var sh = byId[id]; return sh ? "<span>" + esc(sheepName(sh)) + "</span>" : ""; }).join("") + "</div>";
        h += "</div>";
      });
      if (x.ev && !x.shows.length) h += '<div class="rd-show" data-event="' + esc(x.ev.id) + '"><div class="rd-sn"><small>No shows added to this event yet</small></div></div>';
      return h + "</div></div>";
    }
    var h = '<div class="rd-calhead"><span>' + (showPast ? "Past shows" : "Upcoming") + "</span>" + (past.length ? '<button type="button" data-past="1">' + (showPast ? "Upcoming" : "Past shows (" + past.length + ")") + "</button>" : "") + "</div>";
    var list = showPast ? past.slice().reverse() : up;
    h += list.length ? list.map(function (x, i) { return block(x, !showPast && i === 0); }).join("") : '<div class="rd-empty">' + (showPast ? "No past shows." : "No upcoming shows for " + esc(curYear()) + ".") + "</div>";
    p.innerHTML = h;
    p.onclick = function (e) {
      var t = e.target.closest("[data-past],[data-show],[data-event]"); if (!t) return;
      if (t.hasAttribute("data-past")) { showPast = !showPast; p.__sig = ""; calendarPanel(); return; }
      if (t.hasAttribute("data-show")) { var s = (yearData().shows || []).filter(function (x) { return x.id === t.getAttribute("data-show"); })[0]; if (s && window.gscV90OpenRec) window.gscV90OpenRec("show", s); return; }
      if (t.hasAttribute("data-event")) { var ev = eventsOf().filter(function (x) { return x.id === t.getAttribute("data-event"); })[0]; if (ev && window.gscV90OpenRec) window.gscV90OpenRec("event", ev); }
    };
  }

  // ---------- Settings (option 14) ----------
  var setPage = null;
  var GROUPS = [
    { k: "Farm", icon: "farm", re: /showman|approval|new from|needs attention|exhibitor|brand|logo|farm|scrapie|when the app opens|tour|hide or delete|app section|year bar|manage years|colou?r/i },
    { k: "Records", icon: "records", re: /feed|breed|health|buck|lambing|tag or name|fields on|tab order|section order|weigh|quick|sire|lamb roster|show|result|exercise/i },
    { k: "Data", icon: "data", re: /pdf|excel|import|duplicate|backup|restore|export|sync|storage|reset|delete all|activity log/i }
  ];
  function setIcon(t) {
    var m = [[/scrapie|tag/i, "sales"], [/showman|exhibitor|approval|new from/i, "farms"], [/feed/i, "feeds"], [/health/i, "health"], [/breed|buck|sire|lamb|tag or name/i, "sheep"], [/field|column|tab order|section order|hide/i, "grid"], [/year/i, "calendar"], [/weigh|quick/i, "weights"], [/pdf|excel|export|import|backup|duplicate/i, "report"], [/sync|cloud/i, "data"], [/log|activity/i, "log"], [/tour|help|open/i, "today"], [/brand|logo|colou?r|farm/i, "farm"]];
    for (var i = 0; i < m.length; i++) if (m[i][0].test(t)) return m[i][1];
    return "settings";
  }
  function slotTitle(slot) { var h = slot.querySelector(".gx-h"); var t = h ? (h.textContent || "").replace(/\s+/g, " ").trim() : ""; return t || ""; }
  function groupOf(t) {
    if (/^(app section order|tab order|fields on each tab|lambing records: tag or name first)$/i.test(t)) return "Records";
    if (/pdf|excel|import|duplicate|backup|restore|manage years|year bar/i.test(t)) return "Data";
    for (var i = 0; i < GROUPS.length; i++) if (GROUPS[i].re.test(t)) return GROUPS[i].k;
    return "Records";
  }
  function settingsHome() {
    var shell = document.querySelector(".gx-body .gx-setshell");
    var de = document.documentElement;
    if (!shell || !isSettingsTab()) { de.classList.remove("rd-sethome", "rd-setpage", "rd-setown"); if (setPage && !shell) setPage = null; return; }
    if (setPage) { applySetPage(shell); return; }
    de.classList.add("rd-sethome"); de.classList.remove("rd-setpage", "rd-setown");
    var slots = [].slice.call(shell.querySelectorAll(".gx-setslot"));
    var rows = { Farm: [], Records: [], Data: [] };
    slots.forEach(function (s, i) { var t = slotTitle(s); if (!t) { var sub = s.querySelector(".text-neutral-400"); t = sub ? (sub.textContent || "").trim().slice(0, 40) : "Setting " + (i + 1); } rows[groupOf(t)].push({ i: i, t: t }); });
    rows.Records.push({ i: -1, t: "Weigh-in reminders & quick add" });
    var home = document.getElementById("rd-sethome");
    var sig = slots.length + "|" + slots.map(slotTitle).join("|");
    if (home && home.parentNode === shell && home.__sig === sig && shell.firstElementChild === home) return;
    if (!home) { home = mk("div"); home.id = "rd-sethome"; }
    home.__sig = sig;
    var h = "";
    GROUPS.forEach(function (g) {
      if (!rows[g.k].length) return;
      h += '<div class="rd-sgh">' + esc(g.k) + '</div><div class="rd-sgrp">';
      rows[g.k].forEach(function (r) { h += '<button type="button" class="rd-srow" data-si="' + r.i + '" data-st="' + esc(r.t) + '"><span class="rd-sib">' + icon(setIcon(r.t), 17) + "</span><span>" + esc(r.t) + "</span><i>›</i></button>"; });
      h += "</div>";
    });
    home.innerHTML = h;
    home.onclick = function (e) { var b = e.target.closest("[data-si]"); if (!b) return; openSetPage(+b.getAttribute("data-si"), b.getAttribute("data-st")); };
    shell.insertBefore(home, shell.firstChild);
  }
  function openSetPage(i, title) {
    setPage = { i: i, title: title };
    var shell = document.querySelector(".gx-body .gx-setshell"); if (shell) applySetPage(shell);
    renderBack(); try { window.scrollTo(0, 0); } catch (e) {}
  }
  function applySetPage(shell) {
    var de = document.documentElement; de.classList.remove("rd-sethome"); de.classList.add("rd-setpage");
    de.classList.toggle("rd-setown", setPage.i < 0);
    var slots = [].slice.call(shell.querySelectorAll(".gx-setslot"));
    slots.forEach(function (s, j) { var on = j === setPage.i; s.classList.toggle("rd-setcur-slot", on); var g = s.closest(".gx-setgrp"); if (g && on) g.classList.add("rd-setcur"); });
    [].forEach.call(shell.querySelectorAll(".gx-setgrp"), function (g) { if (!g.querySelector(".rd-setcur-slot")) g.classList.remove("rd-setcur"); });
    var pg = document.getElementById("rd-setpage");
    if (!pg) { pg = mk("div"); pg.id = "rd-setpage"; }
    if (pg.parentNode !== shell || shell.firstElementChild !== pg) shell.insertBefore(pg, shell.firstChild);
    var key = setPage.i + "|" + setPage.title;
    if (pg.__k !== key) {
      pg.__k = key;
      pg.innerHTML = setPage.i < 0 ? ownSettings() : "";
      if (setPage.i < 0) wireOwn(pg);
    }
  }
  function closeSetPage(silent) {
    setPage = null;
    var de = document.documentElement; de.classList.remove("rd-setpage", "rd-setown");
    var pg = document.getElementById("rd-setpage"); if (pg) pg.remove();
    [].forEach.call(document.querySelectorAll(".rd-setcur,.rd-setcur-slot"), function (x) { x.classList.remove("rd-setcur", "rd-setcur-slot"); });
    if (!silent) { settingsHome(); renderBack(); }
  }
  function ownSettings() {
    var h = '<div class="rd-own"><div class="rd-grp" style="margin-top:0">Weigh-in reminder</div><label>Weigh-in due every <input type="number" min="1" max="90" inputmode="numeric" data-o="days" value="' + weighEvery() + '"> days after the last one</label>';
    h += '<div class="rd-grp">Quick-add actions</div><div style="font-size:12px;color:' + MUTE + ';margin-bottom:4px">These show in the “All” grid under search.</div>';
    var on = qaOn();
    Object.keys(QA).forEach(function (k) { h += '<label><input type="checkbox" data-qk="' + k + '"' + (on.indexOf(k) >= 0 ? " checked" : "") + "> " + esc(QA[k].label) + "</label>"; });
    h += '<div class="rd-grp">Section order</div><div style="font-size:13px;color:' + SOFT + '">The “All” grid follows the Tab Order setting (Records › Tab Order).</div></div>';
    return h;
  }
  function wireOwn(pg) {
    pg.addEventListener("change", function (e) {
      var t = e.target;
      if (t.getAttribute("data-o") === "days") { var n = Math.max(1, Math.min(90, parseInt(t.value, 10) || 14)); t.value = n; setPref("weighDays", n); }
      if (t.hasAttribute("data-qk")) { var on = []; [].forEach.call(pg.querySelectorAll("[data-qk]"), function (c) { if (c.checked) on.push(c.getAttribute("data-qk")); }); setPref("quick", on); }
    });
  }

  // ---------- "All" button + tab-search hiding ----------
  function allButton() {
    var tabs = document.querySelector(".gx-body .gx-tabs"); if (!tabs) return;
    var b = tabs.querySelector(".rd-allbtn");
    if (!b) { b = mk("button", "rd-allbtn px-3 py-2.5 text-sm min-h-[42px]", icon("grid", 16) + "All"); b.type = "button"; b.setAttribute("aria-label", "All sections and search"); b.addEventListener("click", function (e) { e.preventDefault(); e.stopPropagation(); openJump(); }); }
    if (tabs.lastElementChild !== b) tabs.appendChild(b);
  }
  function markSearches() {
    [].forEach.call(document.querySelectorAll(".gx-body input[placeholder]"), function (i) {
      if (!/^search/i.test(i.getAttribute("placeholder") || "") || i.value) return;
      var pe = i.parentElement, lab = pe && pe.children.length === 2 && pe.lastElementChild === i && !pe.firstElementChild.querySelector("input,select,button,textarea");
      var w = pe && (pe.children.length === 1 || lab) ? pe : i; // v126: hide the "Search" label with its box
      if (!w.classList.contains("rd-tabsearch")) w.classList.add("rd-tabsearch");
    });
  }

  // ---------- exhibitor rows (option 8): tap the row, actions in a sheet ----------
  function exhibitorRows() {
    if (tabKey() !== "sl:roster") return;
    var body = document.querySelector(".gx-body"); if (!body) return;
    [].forEach.call(body.querySelectorAll("div[data-gsc-noview]"), function (box) {
      var view = box.querySelector(":scope > button"); if (!view || !/View/.test(view.textContent || "")) return;
      var row = box.parentElement; if (!row || row.closest("table")) return;
      if (!box.classList.contains("rd-exacts")) box.classList.add("rd-exacts");
      if (!row.classList.contains("rd-exrow")) {
        row.classList.add("rd-exrow");
        row.addEventListener("click", function (e) {
          if (e.target.closest("button,a,input,select,.rd-exacts")) return;
          e.preventDefault(); e.stopPropagation(); exSheet(row, box);
        });
      }
    });
    exFold(body);
    rosterFold(body);
  }
  function exSheet(row, box) {
    var leaf = [].filter.call(row.querySelectorAll("*"), function (x) { return !x.childElementCount && (x.textContent || "").trim() && !x.closest(".rd-exacts"); })[0];
    var name = ((leaf || row).textContent || "").replace(/\s+/g, " ").trim().slice(0, 60);
    var btns = box.querySelectorAll(":scope > button"), view = btns[0], more = btns[1];
    var opened = false;
    if (more) { more.click(); opened = true; }
    later(function () {
      var items = [].slice.call(box.querySelectorAll("[role=menuitem]"));
      var bd = mk("div", "rd-bd"), sh = mk("div", "rd-sheet"); sh.setAttribute("data-gsc-noview", "");
      var chosen = false;
      var close = function () { bd.remove(); sh.remove(); if (opened && !chosen && box.querySelector("[role=menu]") && more) more.click(); };
      pushLayer(close); bd.onclick = function () { closeTop(); };
      var h = '<div class="rd-grab"></div><div class="rd-grp" style="margin-top:2px">' + esc(name) + '</div><div class="rd-acts" style="padding:4px 0 6px"><button type="button" class="pri" data-i="v">View</button>';
      items.forEach(function (it, i) { h += '<button type="button" class="' + (/delete|remove/i.test(it.textContent) ? "del" : "") + '" data-i="' + i + '">' + esc(it.textContent.trim()) + "</button>"; });
      sh.innerHTML = h + "</div>";
      document.body.appendChild(bd); document.body.appendChild(sh);
      sh.onclick = function (e) {
        var b = e.target.closest("[data-i]"); if (!b) return; var i = b.getAttribute("data-i"); chosen = true; closeTop();
        if (i === "v") { if (opened && box.querySelector("[role=menu]") && more) more.click(); later(function () { view.click(); }, 30); return; }
        var it = items[+i]; if (it) later(function () { it.click(); }, 30);
      };
    }, 40);
  }
  // Lambing "All Lambs" cards: tap the card for her page, buttons move onto the page
  function lambCards() {
    if (tabKey() !== "hd:lambing") return;
    var body = document.querySelector(".gx-body"); if (!body) return;
    var idx = null;
    [].forEach.call(body.querySelectorAll("button"), function (b) {
      if (b.closest("table,.rd-sheet,#rd-prof,[data-gsc-noview]") || !/^Edit$/.test((b.textContent || "").trim())) return;
      var acts = b.parentElement; if (!acts || acts.classList.contains("rd-lacts")) return;
      if (!idx) idx = window.gscV90Index ? window.gscV90Index() : {};
      var card = acts, k = null;
      for (var i = 0; i < 6 && card && card !== body; i++) { k = rowKey(card, idx); if (k != null && idx[k] && idx[k].coll === "Lambing Record") break; card = card.parentElement; k = null; }
      if (k == null || !card) return;
      acts.classList.add("rd-lacts"); card.classList.add("rd-lcard");
      if (!card.__rdTap) {
        card.__rdTap = 1;
        card.addEventListener("click", function (e) {
          if (e.target.closest("button,a,input,select")) return;
          var ix = window.gscV90Index ? window.gscV90Index() : {}, it = ix[k]; if (!it) return;
          e.preventDefault(); e.stopPropagation();
          openProfile({ kind: "hd", coll: it.coll, rec: it.rec, hit: { key: k, el: card }, idx: ix });
        });
      }
    });
  }
  // Exhibitors card folds up (starts folded, remembered)
  function rosterFold(body) {
    if (tabKey() !== "sl:roster") return;
    var t = body.querySelector("table.rd-cards"), card = t && t.closest(".gx-card"); if (!card) return;
    var head = card.firstElementChild; if (!head || head.contains(t)) return;
    var closed = pref("slRosterClosed", false);
    if (!head.classList.contains("rd-exhead")) {
      head.classList.add("rd-exhead");
      var tl = head.querySelector("h1,h2,h3,.gx-h,div,span") || head;
      tl.insertBefore(mk("span", "rd-ycar", "▾"), tl.firstChild);
      head.addEventListener("click", function (e) { if (e.target.closest("button")) return; setPref("slRosterClosed", !pref("slRosterClosed", false)); rosterFold(body); });
    }
    if (head.classList.contains("rd-closed") !== closed) head.classList.toggle("rd-closed", closed);
    [].forEach.call(card.children, function (c) { if (c !== head && c.classList.contains("rd-fold-hide") !== closed) c.classList.toggle("rd-fold-hide", closed); });
  }
  function exFold(body) {
    [].forEach.call(body.querySelectorAll(".gx-card"), function (card) {
      if (!card.querySelector(".rd-exrow")) return;
      var head = card.firstElementChild; if (!head) return;
      var closed = pref("exClosed", true);
      if (!head.classList.contains("rd-exhead")) {
        head.classList.add("rd-exhead");
        var tl = head.querySelector("h1,h2,h3,.gx-h,div,span") || head;
        var car = mk("span", "rd-ycar", "▾"); tl.insertBefore(car, tl.firstChild);
        head.addEventListener("click", function (e) { if (e.target.closest("button")) return; setPref("exClosed", !pref("exClosed", true)); exFold(body); });
      }
      head.classList.toggle("rd-closed", closed);
      [].forEach.call(card.children, function (c) { if (c !== head && c.classList.contains("rd-fold-hide") !== closed) c.classList.toggle("rd-fold-hide", closed); });
    });
  }

  // ---------- main loop ----------
  var busy = false, queued = false;
  function tick() {
    if (busy) { queued = true; return; } busy = true;
    try {
      if (!document.querySelector(".gx-body")) return;
      var off = false; document.documentElement.classList.toggle("rd-off", off);
      if (off) { document.documentElement.classList.remove("rd-today", "rd-hidesearch", "rd-sethome", "rd-setpage", "rd-noclassic"); return; }
      if (!document.documentElement.classList.contains("rd-hidesearch")) document.documentElement.classList.add("rd-hidesearch");
      var r = activeRoot(); if (r !== "otherfarms") lastSec = r;
      track(); renderBar(); renderBack();
      if (document.documentElement.classList.contains("rd-today")) { var td = document.getElementById("rd-today"), body = document.querySelector(".gx-body"); if (!td || td.nextSibling !== body) renderToday(); }
      allButton(); markSearches(); pageTitle();
      decorateRows(); foldYears(); exhibitorRows(); lambCards(); divRows();
      weightsPanel(); calendarPanel(); settingsHome();
      if (PROF && !document.getElementById("rd-prof")) PROF = null;
    } catch (e) { if (window.console) console.error("[GSC redesign]", e); }
    finally { busy = false; if (queued) { queued = false; sched(); } }
  }
  var q = 0;
  function sched() { if (q) return; q = 1; requestAnimationFrame(function () { q = 0; tick(); }); }
  new MutationObserver(function (ms) {
    for (var i = 0; i < ms.length; i++) { var t = ms[i].target; if (t.nodeType === 1 && (t.id === "rd-bar" || (t.closest && t.closest("#rd-bar,#rd-back,#rd-today,#rd-prof,#rd-wpanel,#rd-cal,#rd-sethome,#rd-setpage,.rd-sheet")))) continue; sched(); return; }
  }).observe(document.documentElement, { childList: true, subtree: true, characterData: true });
  document.addEventListener("click", function (e) {
    // leaving Today when the year picker or header is used keeps Today; tapping a sub-tab leaves any open Settings page
    var t = e.target.closest && e.target.closest(".gx-tabs > button:not(.rd-allbtn)");
    if (t && setPage) closeSetPage(true);
    if (t) drilled = false;
    later(sched, 30);
  }, true);
  document.addEventListener("change", function (e) { if (e.target.closest && e.target.closest(".gx-hdr select")) later(function () { if (document.documentElement.classList.contains("rd-today")) renderToday(); sched(); }, 60); }, true);
  addEventListener("resize", function () { var p = document.getElementById("rd-wpanel"); if (p) p.__sig = ""; sched(); });
  addEventListener("storage", sched);
  window.gscRdRefresh = function () { var p = document.getElementById("rd-wpanel"); if (p) p.__sig = ""; var c = document.getElementById("rd-cal"); if (c) c.__sig = ""; sched(); };
  // "When the App Opens: Today"
  (function openToday() {
    var tries = 0;
    (function wait() {
      if (document.querySelector(".gx-body")) { var pf = lsGet("sheepwrld:prefs") || {}; if (pf.openToday && !isSM()) { showToday(true); later(track, 50); } return; }
      if (++tries < 80) setTimeout(wait, 100);
    })();
  })();
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", sched); else sched();
})();
