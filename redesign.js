// redesign.js — v111 navigation + visual layer (approved design options 1,2,3,4,5,6,7,8,10,12,13,14).
// Sits on top of the app: every original button, form and setting stays in the page and still works.
// To turn the whole layer off, remove the <script src="./redesign.js"> line from index.html.
(function () {
  "use strict";
  if (window.__gscRedesign) return; window.__gscRedesign = true;

  // ---------- colors / helpers ----------
  var INK = "#1B1B1B", GOLD = "#B8963F", GOLD2 = "#E4CC96", GOLDD = "#9A7A2E", CREAM = "#FAF8F3", LINE = "#E4CC96", SOFT = "#6B6457", MUTE = "#A39C8C";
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
  function dnum(s) { if (!s) return null; var t = Date.parse(String(s).slice(0, 10) + "T12:00:00"); return isFinite(t) ? t : null; }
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
  function activeTabBtn() { var b = tabBtns(); for (var i = 0; i < b.length; i++) if (/background:\s*rgb\(27, 27, 27\)/.test(b[i].getAttribute("style") || "")) return b[i]; return null; }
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
    "#rd-back{position:sticky;top:env(safe-area-inset-top);z-index:40;display:flex;align-items:center;gap:6px;background:rgba(250,248,243,.97);border-bottom:1px solid #EFE6D2;box-shadow:0 calc(-1 * env(safe-area-inset-top)) 0 0 #1B1B1B;padding:8px 14px;margin:0;min-height:44px;box-sizing:border-box;max-width:100%;overflow:hidden;-webkit-backdrop-filter:blur(6px);backdrop-filter:blur(6px)}",
    "#rd-back button.rd-bk{background:none;border:0;color:" + GOLDD + ";font-size:26px;line-height:1;padding:0 6px 2px 0;cursor:pointer;flex-shrink:0}",
    "#rd-back .rd-path{min-width:0;flex:1;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;font-size:13px;color:" + MUTE + "}",
    "#rd-back .rd-path b{color:" + INK + ";font-weight:700;font-size:15px}",
    "#rd-back .rd-path i{font-style:normal;margin:0 5px;color:#CFC6B2}",
    "html.rd-today .gx-body{display:none!important}",
    "#rd-today{background:" + CREAM + ";padding:14px max(16px, calc((100% - 72rem) / 2 + 16px)) 28px;box-sizing:border-box;min-height:70vh}",
    "html:not(.rd-today) #rd-today{display:none!important}",
    // tiles
    ".rd-tiles{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px}",
    ".rd-tile{background:#fff;border:1px solid " + LINE + ";border-radius:16px;padding:12px 13px;min-width:0;text-align:left;cursor:pointer;font:inherit;color:" + INK + "}",
    ".rd-tile .k{font-size:10px;letter-spacing:.08em;text-transform:uppercase;color:" + GOLDD + ";font-weight:700}",
    ".rd-tile .v{font-family:'Playfair Display',serif;font-size:26px;font-weight:600;line-height:1.15;margin-top:4px;overflow-wrap:anywhere}",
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
    ".rd-gt.on{background:#3A3427;color:" + GOLD2 + ";border-color:#3A3427}",
    ".rd-qa{display:flex;gap:8px;overflow-x:auto;padding-bottom:2px;-webkit-overflow-scrolling:touch;scrollbar-width:none}",
    ".rd-qa::-webkit-scrollbar{display:none}",
    ".rd-qa button{flex-shrink:0;display:inline-flex;align-items:center;gap:6px;background:linear-gradient(180deg," + GOLD2 + "," + GOLD + ");color:" + INK + ";border:0;border-radius:999px;padding:9px 14px;font-weight:700;font-size:13.5px}",
    ".rd-qa button svg{width:16px;height:16px}",
    ".rd-grp{font-size:10.5px;letter-spacing:.1em;text-transform:uppercase;color:" + GOLDD + ";font-weight:700;margin:14px 2px 6px}",
    // profile
    "#rd-prof{position:fixed;inset:0;z-index:9990;background:" + CREAM + ";overflow-y:auto;overflow-x:hidden;-webkit-overflow-scrolling:touch;padding-bottom:calc(30px + env(safe-area-inset-bottom))}",
    "#rd-prof .rd-ph{background:" + INK + ";color:#fff;padding:calc(10px + env(safe-area-inset-top)) 16px 16px}",
    "#rd-prof .rd-ph .bk{display:flex;align-items:center;gap:6px;color:" + GOLD2 + ";font-size:13px;min-width:0}",
    "#rd-prof .rd-ph .bk button{background:none;border:0;color:" + GOLD2 + ";font-size:26px;line-height:1;padding:0 6px 2px 0}",
    "#rd-prof .rd-ph .bk span{white-space:nowrap;overflow:hidden;text-overflow:ellipsis;min-width:0}",
    "#rd-prof .rd-nm{font-family:'Playfair Display',serif;font-size:28px;font-weight:600;margin-top:10px;line-height:1.15;overflow-wrap:anywhere}",
    "#rd-prof .rd-meta{display:flex;flex-wrap:wrap;gap:6px 14px;margin-top:6px;font-size:13px;color:#CFC6B2}",
    "#rd-prof .rd-meta b{color:" + GOLD2 + ";font-weight:600}",
    ".rd-ptabs{display:flex;gap:6px;overflow-x:auto;padding:12px 16px 4px;scrollbar-width:none;position:sticky;top:0;background:" + CREAM + ";z-index:2}",
    ".rd-ptabs::-webkit-scrollbar{display:none}",
    ".rd-ptabs button{flex-shrink:0;border:1px solid #DDD8CC;background:#fff;color:#555;border-radius:999px;padding:7px 14px;font-size:13.5px;font-weight:600}",
    ".rd-ptabs button.on{background:" + INK + ";color:" + GOLD2 + ";border-color:" + GOLD + "}",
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
    ".rd-yh .rd-ycar{display:inline-block;width:14px;color:" + GOLD + ";font-weight:700;transition:transform .15s}",
    ".rd-yh.rd-closed .rd-ycar{transform:rotate(-90deg)}",
    ".rd-ycount{font-weight:500;color:" + MUTE + ";text-transform:none;letter-spacing:0;margin-left:6px;font-size:11.5px}",
    ".rd-foldbar{display:flex;gap:8px;justify-content:flex-end;margin:0 0 8px}",
    ".rd-foldbar button{border:1px solid #DDD8CC;background:#fff;color:" + SOFT + ";border-radius:999px;padding:4px 12px;font-size:12px;font-weight:600}",
    // weights + calendar cards
    ".rd-wcard{background:#fff;border:1px solid " + LINE + ";border-radius:16px;padding:14px;margin-bottom:16px;box-sizing:border-box;max-width:100%;overflow:hidden}",
    ".rd-chips{display:flex;gap:6px;overflow-x:auto;padding-bottom:4px;scrollbar-width:none}",
    ".rd-chips::-webkit-scrollbar{display:none}",
    ".rd-chips button{flex-shrink:0;display:inline-flex;align-items:center;gap:6px;border:1px solid #DDD8CC;background:#fff;color:#444;border-radius:999px;padding:6px 12px;font-size:13px;font-weight:600}",
    ".rd-chips button.on{background:" + INK + ";color:" + GOLD2 + ";border-color:" + GOLD + "}",
    ".rd-big{display:block;width:100%;margin-top:12px;border:0;border-radius:14px;padding:14px;font-size:16px;font-weight:800;color:" + INK + ";background:linear-gradient(180deg," + GOLD2 + "," + GOLD + ")}",
    ".rd-classic{background:none;border:0;color:" + GOLDD + ";font-size:12px;font-weight:600;padding:6px 0 0;text-decoration:underline}",
    "html.rd-noclassic .rd-oldchart{display:none!important}",
    ".rd-ev{display:flex;gap:12px;padding:12px 0;border-bottom:1px solid #F1EBDD;min-width:0}",
    ".rd-ev:last-child{border-bottom:0}",
    ".rd-db{width:50px;flex-shrink:0;border-radius:12px;background:" + INK + ";color:#fff;text-align:center;padding:6px 0;align-self:flex-start}",
    ".rd-db small{display:block;font-size:10px;letter-spacing:.1em;color:" + GOLD2 + ";font-weight:700}",
    ".rd-db b{display:block;font-family:'Playfair Display',serif;font-size:21px;line-height:1.1}",
    ".rd-ev .t{flex:1;min-width:0}",
    ".rd-ev .t > b{font-size:15.5px;color:" + INK + ";display:block;overflow-wrap:anywhere}",
    ".rd-ev .t > small{display:block;font-size:12px;color:" + SOFT + "}",
    ".rd-cd{display:inline-block;margin-top:3px;font-size:11px;font-weight:700;color:" + GOLDD + ";background:#FBF6E9;border:1px solid " + LINE + ";border-radius:999px;padding:1px 8px}",
    ".rd-show{margin-top:8px;padding:8px 10px;background:" + CREAM + ";border-radius:10px;cursor:pointer}",
    ".rd-show b{font-size:13.5px;color:" + INK + "}",
    ".rd-show small{font-size:11.5px;color:" + SOFT + ";margin-left:6px}",
    ".rd-names{display:flex;flex-wrap:wrap;gap:4px;margin-top:5px}",
    ".rd-names span{font-size:11.5px;font-weight:600;color:" + INK + ";background:#fff;border:1px solid #E7DFCC;border-radius:999px;padding:1px 8px}",
    // settings (option 14)
    "html.rd-sethome .gx-setshell > *:not(#rd-sethome){display:none!important}",
    "html.rd-setpage .gx-setshell > *:not(.rd-setcur):not(#rd-setpage){display:none!important}",
    "html.rd-setpage .gx-setshell > .rd-setcur > button:first-child{display:none!important}",
    "html.rd-setpage .gx-setshell > .rd-setcur > .gx-setbody{display:flex!important;padding:0!important}",
    "html.rd-setpage .gx-setshell > .rd-setcur{border:0!important;background:none!important;box-shadow:none!important;padding:0!important}",
    "html.rd-setpage .gx-setslot:not(.rd-setcur-slot){display:none!important}",
    "html.rd-setpage.rd-setown .gx-setshell > .rd-setcur{display:none!important}",
    ".rd-sgrp{background:#fff;border:1px solid " + LINE + ";border-radius:16px;margin-bottom:14px;overflow:hidden}",
    ".rd-sgh{display:flex;align-items:center;gap:10px;padding:12px 14px 6px;font-size:11px;letter-spacing:.12em;text-transform:uppercase;color:" + GOLDD + ";font-weight:700}",
    ".rd-sgh svg{width:18px;height:18px;color:" + GOLD + "}",
    ".rd-srow{display:flex;align-items:center;gap:10px;width:100%;background:none;border:0;border-top:1px solid #F1EBDD;padding:13px 14px;text-align:left;font-size:15px;font-weight:600;color:" + INK + ";cursor:pointer}",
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
      "html .gx-body table.rd-cards > tbody > tr.rd-card-row{display:flex!important;flex-wrap:wrap;align-items:center;gap:3px 12px;background:#fff;border:1px solid " + LINE + "!important;border-radius:14px;padding:11px 34px 11px 14px;margin:0 0 8px;position:relative;box-sizing:border-box;width:100%}" +
      "html .gx-body table.rd-cards > tbody > tr.rd-card-row.rd-hasmove{padding-left:38px}" +
      "html .gx-body table.rd-cards > tbody > tr.rd-card-row::after{content:'\\203A';position:absolute;right:12px;top:50%;transform:translateY(-50%);color:#C9BFA8;font-size:24px;line-height:1}" +
      "html .gx-body table.rd-cards > tbody > tr.rd-card-row > td{display:block!important;border:0!important;padding:0!important;width:auto!important;min-width:0!important;max-width:100%;background:none!important;text-align:left!important}" +
      "html .gx-body table.rd-cards > tbody > tr.rd-card-row > td,html .gx-body table.rd-cards > tbody > tr.rd-card-row > td *{white-space:normal!important;font-size:12.5px!important;line-height:1.3!important}" +
      "html .gx-body table.rd-cards > tbody > tr.rd-card-row > td:not(.rd-namecell){color:" + SOFT + "}" +
      "html .gx-body table.rd-cards > tbody > tr.rd-card-row > td:not(.rd-namecell)[data-rd-lab]::before{content:attr(data-rd-lab) ' ';color:" + MUTE + ";font-size:10.5px;text-transform:uppercase;letter-spacing:.04em;font-weight:600}" +
      "html .gx-body table.rd-cards > tbody > tr.rd-card-row > td.rd-namecell{flex:1 1 100%;order:-1}" +
      "html .gx-body table.rd-cards > tbody > tr.rd-card-row > td.rd-namecell > *:first-child,html .gx-body table.rd-cards > tbody > tr.rd-card-row > td.rd-namecell > span:not(.rd-sub):not(.rd-chip):not(.rd-wt){font-size:16.5px!important;font-weight:700!important;color:" + INK + "!important}" +
      "html .gx-body table.rd-cards > tbody > tr.rd-card-row > td.rd-namecell .rd-sub{font-size:12px!important;font-weight:400!important;color:" + MUTE + "!important}" +
      "html .gx-body table.rd-cards > tbody > tr.rd-card-row > td.rd-namecell .rd-chip{font-size:10.5px!important}" +
      "html .gx-body table.rd-cards > tbody > tr.rd-card-row > td.rd-namecell .rd-wt{float:right;font-size:13px!important;font-weight:700!important;color:" + SOFT + "!important;margin-left:8px}" +
      "html .gx-body table.rd-cards > tbody > tr.rd-card-row > td.rd-movecell{position:absolute!important;left:8px;top:50%;transform:translateY(-50%);display:flex!important;flex-direction:column;gap:2px}" +
      "html .gx-body table.rd-cards > tbody > tr.rd-card-row > td.rd-movecell::before{content:none!important}" +
      "html .gx-body table.rd-cards > tbody > tr.rd-card-row > td.rd-emptycell{display:none!important}" +
      "html .gx-body table.rd-cards > tbody > tr.rd-card-row > td.gx-act{display:none!important}" +
      "html .gx-body table.rd-cards > tbody > tr:not(.rd-card-row){display:block!important;border:0!important}" +
      "html .gx-body table.rd-cards > tbody > tr:not(.rd-card-row) > td{display:block!important;border:0!important;padding:14px 2px 6px!important;background:none!important}" +
      "html .gx-body table.rd-cards > tbody > tr.rd-yh > td *{font-size:12px!important}" +
    "}",
    // exhibitor rows: tap the row, no View / More buttons
    ".rd-exrow{cursor:pointer;position:relative;padding-right:34px!important}",
    ".rd-exrow::after{content:'\\203A';position:absolute;right:14px;top:50%;transform:translateY(-50%);color:#C9BFA8;font-size:24px;line-height:1}",
    ".rd-exacts{display:none!important}",
    ".rd-lacts{display:none!important}",
    ".rd-lcard{cursor:pointer;position:relative;padding-right:30px!important}",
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
    weigh: { label: "Weigh-in", icon: "weights", tab: "Weights", inline: "weights", sec: "sl" },
    feed: { label: "Feed", icon: "feeds", tab: "Feeds", inline: "feeds", sec: "sl" },
    exercise: { label: "Exercise", icon: "exercise", tab: "Exercise", inline: "exercise", sec: "sl" },
    health: { label: "Health record", icon: "health", tab: "Health Records", inline: "health", sec: "sl" },
    result: { label: "Show result", icon: "results", tab: "Show Results", sec: "sl" },
    lambing: { label: "Lambing record", icon: "sheep", tab: "Lambing Records", sec: "hd" },
    breeding: { label: "Breeding record", icon: "breeding", tab: "Breeding Records", sec: "hd" }
  };
  function qaOn() { var v = pref("quick", null); return Array.isArray(v) ? v : ["weigh", "feed", "health", "lambing"]; }

  // ---------- data: lambs, weights ----------
  function barnSheep(d) { return (d.sheep || []).filter(function (s) { return s && s.inBarn !== false && !s.sold && !s.removed; }); }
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
  var lastSec = "showbarn";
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
    var k = document.documentElement.classList.contains("rd-today") ? "today" : isSettingsTab() ? "settings" : activeRoot();
    [].forEach.call(bar.children, function (b) { b.classList.toggle("on", b.getAttribute("data-k") === k); });
  }
  function barTap(k) {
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
    var parts;
    if (document.documentElement.classList.contains("rd-today")) parts = ["Today"];
    else { var r = ROOTS[activeRoot()] || ROOTS.showbarn; parts = [r.label]; var t = tabLabel(); if (t) parts.push(t); if (setPage) parts.push(setPage.title); }
    var html = parts.map(function (p, i) { return i === parts.length - 1 ? "<b>" + esc(p) + "</b>" : esc(p); }).join("<i>›</i>");
    var path = bb.querySelector(".rd-path"); if (path.innerHTML !== html) path.innerHTML = html;
    bb.firstChild.style.visibility = (hist.length || !document.documentElement.classList.contains("rd-today")) ? "visible" : "hidden";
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
    var h = '<div class="rd-tiles">';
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
    var h = '<div class="rd-grab"></div><div class="rd-search">' + icon("search", 18) + '<input type="search" placeholder="Search every sheep, show and record…" autocomplete="off" enterkeyhint="search"></div>';
    var qa = qaOn().filter(function (k) { return QA[k]; });
    if (qa.length) { h += '<div class="rd-grp">Quick add</div><div class="rd-qa">'; qa.forEach(function (k) { h += '<button type="button" data-qa="' + k + '">' + icon(QA[k].icon, 16) + esc(QA[k].label) + "</button>"; }); h += "</div>"; }
    h += '<div class="rd-res"></div><div class="rd-tilesbox"><div class="rd-grp">' + esc((ROOTS[activeRoot()] || ROOTS.showbarn).label) + '</div><div class="rd-grid">';
    tabs.forEach(function (b, i) { var t = b.textContent.trim(); h += '<button type="button" class="rd-gt' + (t === curT ? " on" : "") + '" data-ti="' + i + '">' + icon(TABICON[t] || "grid", 26) + "<span>" + esc(t) + "</span></button>"; });
    h += "</div></div>";
    sh.innerHTML = h;
    document.body.appendChild(bd); document.body.appendChild(sh);
    var inp = sh.querySelector("input"), res = sh.querySelector(".rd-res"), tilesBox = sh.querySelector(".rd-tilesbox");
    inp.addEventListener("input", function () { var q = inp.value.trim(); tilesBox.style.display = q ? "none" : ""; res.innerHTML = q ? searchHtml(q) : ""; });
    sh.addEventListener("click", function (e) {
      var t = e.target.closest("[data-ti],[data-qa],[data-go]"); if (!t) return;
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
    if (a.sec === "sl") { var d = yearData(); list = barnSheep(d).map(function (s) { return { id: s.id, name: sheepName(s), sub: [tagOf(s), s.showman].filter(Boolean).join(" · "), c: colorOf(d, s) }; }); }
    else list = (herd().herdSheep || []).filter(function (r) { return !/ram|buck|wether/i.test(r.sex || ""); }).map(function (r) { return { id: r.id, name: herdName(r), sub: [r.rEar || r.lEar || r.tag, r.breed].filter(Boolean).join(" · "), c: GOLD }; });
    var bd = mk("div", "rd-bd"), sh = mk("div", "rd-sheet"); sh.setAttribute("data-gsc-noview", "");
    var close = function () { bd.remove(); sh.remove(); }; pushLayer(close); bd.onclick = function () { closeTop(); };
    var h = '<div class="rd-grab"></div><div class="rd-grp" style="margin-top:2px">' + esc(a.label) + ' — which sheep?</div><div class="rd-card">';
    if (!list.length) h += '<div class="rd-empty">No sheep in ' + esc(a.sec === "sl" ? curYear() : "the Herd Roster") + ".</div>";
    list.forEach(function (x) { h += '<div class="rd-li" data-id="' + esc(x.id) + '"><span class="rd-dot" style="background:' + x.c + '"></span><div class="t"><b>' + esc(x.name) + "</b><small>" + esc(x.sub) + "</small></div></div>"; });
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
    var path = p.kind === "sl" ? "Show Lambs › " + (p.year || curYear()) : "Herd View › " + (COLL_TAB[p.coll] || p.coll || "");
    var meta = [];
    if (tg && tg !== nm) meta.push("Tag <b>" + esc(tg) + "</b>");
    if (r.sex) meta.push(esc(r.sex));
    if (r.showman || r.showedBy) meta.push("Showman <b>" + esc(r.showman || r.showedBy) + "</b>");
    if (p.kind === "hd") { var stt = p.coll === "Herd Roster" ? statusOf(r) : ""; if (stt) meta.push("<b>" + stt + "</b>"); }
    var tabs = profTabs(p); if (tabs.indexOf(p.tab) < 0) p.tab = "Overview";
    var h = '<div class="rd-ph"><div class="bk"><button type="button" data-x="back" aria-label="Back">‹</button><span>' + esc(path) + "</span></div>";
    h += '<div class="rd-nm">' + esc(nm) + '</div><div class="rd-meta">' + (meta.join("<span>·</span>") || "&nbsp;") + "</div></div>";
    // actions
    h += '<div class="rd-acts">';
    var acts = p.hit ? rowActions(p.hit.el) : [];
    p._acts = acts;
    var hasEdit = acts.some(function (a) { return /^edit$/i.test(a.label); });
    if (p.hit && !hasEdit) h += '<button type="button" class="pri" data-x="edit">Edit</button>';
    acts.forEach(function (a, i) { h += '<button type="button" class="' + (/^edit$/i.test(a.label) ? "pri" : /delete|remove/i.test(a.label) ? "del" : "") + '" data-a="' + i + '">' + esc(a.label) + "</button>"; });
    if (p.hit) h += '<button type="button" data-x="details">All details</button>';
    if (!p.hit) h += '<button type="button" class="pri" data-x="open">Open in ' + esc(p.kind === "sl" ? "Roster" : (COLL_TAB[p.coll] || "Herd")) + "</button>";
    h += "</div>";
    h += '<div class="rd-ptabs">' + tabs.map(function (t) { return '<button type="button" data-t="' + t + '"' + (t === p.tab ? ' class="on"' : "") + ">" + t + "</button>"; }).join("") + "</div>";
    h += '<div class="rd-pbody"></div>';
    box.innerHTML = h;
    var pb = box.querySelector(".rd-pbody");
    fillProfTab(p, pb);
    box.onclick = function (e) {
      var t = e.target.closest("[data-x],[data-a],[data-t],[data-lamb],[data-tree]"); if (!t) return;
      var x = t.getAttribute("data-x");
      if (x === "back") { closeTop(); return; }
      if (t.hasAttribute("data-t")) { p.tab = t.getAttribute("data-t"); drawProfile(); return; }
      if (t.hasAttribute("data-lamb")) { var l = findHerd("Lambing Record", t.getAttribute("data-lamb")); if (l) { closeTop(); openProfile({ kind: "hd", coll: "Lambing Record", rec: l }); } return; }
      if (t.hasAttribute("data-tree")) { var n = t.getAttribute("data-tree"); closeTop(); later(function () { window.gscOpenTree && window.gscOpenTree(n); }); return; }
      if (t.hasAttribute("data-a")) { var a = p._acts[+t.getAttribute("data-a")]; closeTop(); if (a) later(function () { fire(a.btn); }, 30); return; }
      if (x === "edit") { var hit = p.hit, idx = p.idx; closeTop(); later(function () { window.gscV90Edit && window.gscV90Edit(hit, idx); }, 30); return; }
      if (x === "details") { var hit2 = p.hit, idx2 = p.idx; closeTop(); later(function () { window.gscV90Open && window.gscV90Open(hit2, idx2); }, 30); return; }
      if (x === "open") { var pp = p; closeTop(); openAtRow(pp); }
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
      var pairs = [];
      if (p.kind === "sl") {
        var d = yearData(p.year), l = wts(d, r.id), last = l[l.length - 1], g = adg(l);
        pairs = [["Breed", r.breed], ["Sire", r.sire], ["Dam", r.dam], ["Breeder", r.breeder], ["Current weight", last ? last.w + " lb" : ""], ["ADG", g != null ? g.toFixed(2) + " lb/day" : ""], ["Target", r.targetWeight ? r.targetWeight + " lb" + (r.targetDate ? " by " + fmtD(r.targetDate) : "") : ""], ["Last weigh-in", last ? fmtD(last.date) : ""], ["Year", p.year]];
      } else {
        pairs = [["Breed", r.breed], ["Sire", r.sire], ["Dam", r.dam], ["Born", r.birthdate || r.dob ? fmtD(r.birthdate || r.dob) : ""], ["Status", p.coll === "Herd Roster" ? statusOf(r) : ""], ["Breeder", r.breeder], ["Sold to", r.soldTo], ["Price", r.price || r.finalPrice], ["Owned with", r.ownedWith], ["Notes", r.notes]];
        var lb = lambsFor(p); if (lb.length) pairs.push(["Lambs on record", String(lb.length)]);
      }
      h = kv(pairs);
      var sh = showsFor(p); if (sh.length) h += '<div class="rd-h">Latest show</div><div class="rd-card">' + showRow(sh[0]) + "</div>";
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
      h += '<div class="rd-card" style="margin-top:10px">' + lb2.map(function (x) {
        return '<div class="rd-li" data-lamb="' + esc(x.id) + '"><div class="t"><b>' + esc(x.nickname || x.name || x.tag || "Lamb") + "</b><small>" + esc([x.tag && (x.nickname || x.name) ? x.tag : "", x.sex, x.dob ? fmtD(x.dob) : "", (/ram|buck/i.test(r.sex || "") ? (x.dam ? "Out of " + x.dam : "") : (x.sire ? "By " + x.sire : ""))].filter(Boolean).join(" · ")) + '</small></div><div class="r">' + esc(x.soldTo ? (x.price || "Sold") : "") + "</div></div>";
      }).join("") + "</div>";
    }
    pb.innerHTML = h;
  }
  function showRow(s) { return '<div class="rd-li" style="cursor:default"><div class="t"><b>' + esc(s.name) + "</b><small>" + esc([s.date && /\d{4}-\d/.test(s.date) ? fmtD(s.date) : s.date, s.where].filter(Boolean).join(" · ")) + '</small></div><div class="r" style="color:' + INK + ';font-weight:700">' + esc(s.place || "") + "</div></div>"; }

  // v90 asks first whether a tap should open a profile
  window.gscProfile = function (hit, idx) {
    if (isSM()) return false;
    var exr = hit.el && hit.el.closest ? hit.el.closest(".rd-exrow") : null;
    if (!exr && hit.el && hit.el.querySelector) { var inner = hit.el.querySelectorAll(".rd-exrow"); if (inner.length === 1) exr = inner[0]; }
    if (exr) { var bx = exr.querySelector(".rd-exacts"); if (bx) { exSheet(exr, bx); return true; } }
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
  var SIMPLE_TABS = /^(sl:roster|hd:roster|hd:bucks|hd:sold|hd:lambing)$/;
  function decorateRows() {
    var tk = tabKey(), body = document.querySelector(".gx-body"); if (!body) return;
    var idx = null;
    [].forEach.call(body.querySelectorAll("table"), function (t) {
      var on = SIMPLE_TABS.test(tk) && !isSM() && !t.closest("[data-gsc-noview]");
      if (t.classList.contains("rd-rowsimple") !== on) t.classList.toggle("rd-rowsimple", on);
      if (!on) return;
      if (!idx) idx = window.gscV90Index ? window.gscV90Index() : {};
      [].forEach.call(t.querySelectorAll("tbody > tr"), function (tr) {
        if (tr.children.length < 2 || tr.classList.contains("rd-yh")) { [].forEach.call(tr.querySelectorAll(".rd-sub,.rd-chip"), function (x) { x.remove(); }); return; }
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
  }
  function nameCell(tr) {
    var tds = tr.children;
    for (var i = 0; i < tds.length; i++) { var td = tds[i]; if (td.classList.contains("gx-act")) continue; if (td.querySelector("button[title^='Move']")) continue; var tx = (td.textContent || "").trim(); if (tx && !/^[—-]$/.test(tx)) return td; }
    return null;
  }
  var YRE = /^(?:Born\s+)?((?:Fall\s+|Spring\s+)?(?:19|20)\d{2})$/i;
  function foldYears() {
    var body = document.querySelector(".gx-body"); if (!body) return;
    var tk = tabKey(); if (/settings|lambroster/.test(tk)) return;
    var heads = [];
    // table header rows: a single wide cell that reads "Born 2021" / "2026"
    [].forEach.call(body.querySelectorAll("tbody > tr"), function (tr) {
      if (tr.children.length !== 1) return; var td = tr.children[0]; if ((+td.getAttribute("colspan") || 1) < 2) return;
      var lab = labelText(td); if (lab && YRE.test(lab)) heads.push({ el: tr, label: lab, kind: "tr" });
    });
    // div lists: a small heading div that reads "Born 2021"
    [].forEach.call(body.querySelectorAll("div"), function (dv) {
      if (dv.closest("table") || dv.closest("#rd-wpanel,#rd-cal,.rd-foldbar")) return;
      if (dv.children.length > 1) return;
      var lab = labelText(dv); if (!lab || !YRE.test(lab)) return;
      if (dv.children.length === 1 && dv.children[0].tagName !== "SPAN" && !dv.children[0].classList.contains("rd-ycar")) return;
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
      var ct = tgt.querySelector(".rd-ycount"), car = tgt.querySelector(".rd-ycar");
      if (!car) { car = mk("span", "rd-ycar", "▾"); tgt.insertBefore(car, tgt.firstChild); }
      var txt = cnt + (cnt === 1 ? " item" : " items") + (sold ? " · " + sold + " sold" + (tot ? " · " + money(tot) : "") : "");
      if (/lambing/.test(tk) && hd.kind === "div") txt = cnt + (cnt === 1 ? " ewe" : " ewes");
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
    if (n.children.length > 1) return ""; return labelText(n);
  }

  // ---------- Weights (option 12) ----------
  var wSel = "all";
  function weightsPanel() {
    if (tabKey() !== "sl:weights" || isSM()) return;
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
    var lambs = barnSheep(d).filter(function (s) { return wts(d, s.id).length; });
    if (opt.inProfile) lambs = (d.sheep || []).filter(function (s) { return wts(d, s.id).length; });
    var single = sel !== "all" ? (d.sheep || []).filter(function (s) { return String(s.id) === String(sel); })[0] : null;
    if (sel !== "all" && !single) { sel = "all"; wSel = "all"; }
    var h = "";
    if (!opt.inProfile) {
      h += '<div class="rd-chips"><button type="button" data-w="all" class="' + (sel === "all" ? "on" : "") + '">All</button>';
      lambs.forEach(function (s) { h += '<button type="button" data-w="' + esc(s.id) + '" class="' + (String(sel) === String(s.id) ? "on" : "") + '"><span class="rd-dot" style="background:' + colorOf(d, s) + '"></span>' + esc(sheepName(s)) + "</button>"; });
      h += "</div>";
    }
    // tiles
    var grpAvgNow = avgLatest(d, lambs), gADG = (function () { var a = lambs.map(function (s) { return adg(wts(d, s.id)); }).filter(function (x) { return x != null; }); return a.length ? a.reduce(function (x, y) { return x + y; }, 0) / a.length : null; })();
    h += '<div class="rd-tiles" style="margin:10px 0">';
    if (!single) {
      h += tile("x", "Group average", grpAvgNow == null ? "—" : Math.round(grpAvgNow) + " lb", lambs.length + " lambs · latest weigh-ins");
      h += tile("x", "Group ADG", gADG == null ? "—" : gADG.toFixed(2), "lb/day, first to last weigh-in");
    } else {
      var l = wts(d, single.id), last = l[l.length - 1], prev = l[l.length - 2], g = adg(l);
      var since = last ? Math.round((today0() - last.t) / DAY) : null;
      h += tile("x", "Current weight", last ? last.w + " lb" : "—", prev ? (last.w - prev.w >= 0 ? "+" : "") + (last.w - prev.w) + " lb since " + fmtD(prev.date) : "First weigh-in");
      h += tile("x", "ADG", g == null ? "—" : g.toFixed(2), "lb/day overall");
      h += tile("x", "Since last", since == null ? "—" : since + (since === 1 ? " day" : " days"), prev && last ? (((last.w - prev.w) / Math.max(1, (last.t - prev.t) / DAY)).toFixed(2) + " lb/day last stretch") : "");
      var tw = num(single.targetWeight);
      var tsub = single.targetDate ? "by " + fmtD(single.targetDate) : "No target date";
      if (last && tw != null) { if (last.w >= tw) tsub += " · " + Math.round(last.w - tw) + " lb over"; else if (dnum(single.targetDate) > today0()) tsub += " · needs " + ((tw - last.w) / Math.max(1, (dnum(single.targetDate) - last.t) / DAY)).toFixed(2) + "/day"; }
      h += tile("x", "Target", tw == null ? "—" : tw + " lb", tsub);
    }
    h += "</div>";
    h += '<div class="rd-chart"></div>';
    if (single) {
      var hist2 = wts(d, single.id).slice().reverse();
      h += '<div class="rd-card" style="margin-top:10px">' + hist2.map(function (x, i) { var nx = hist2[i + 1]; return '<div class="rd-li" style="cursor:default"><div class="t"><b>' + x.w + ' lb</b><small>' + fmtD(x.date) + "</small></div><div class=\"r\">" + (nx ? (x.w - nx.w >= 0 ? "+" : "") + (x.w - nx.w) + " lb" : "") + "</div></div>"; }).join("") + "</div>";
    }
    if (!opt.inProfile) {
      h += '<button type="button" class="rd-big" data-log="1">+ Log weigh-in</button>';
      h += '<button type="button" class="rd-classic" data-classic="1">' + (document.documentElement.classList.contains("rd-noclassic") ? "Show the classic chart" : "Hide the classic chart") + "</button>";
    }
    host.innerHTML = h;
    var ch = host.querySelector(".rd-chart");
    var wdt = Math.max(260, Math.min(900, (host.clientWidth || (document.documentElement.clientWidth - 64) || 320) - (opt.inProfile ? 0 : 0)));
    ch.innerHTML = chartSvg(d, single ? [single] : lambs, !!single, wdt, lambs);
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
    var s = '<svg viewBox="0 0 ' + W + " " + H + '" width="100%" height="' + H + '" style="display:block;max-width:100%" font-family="-apple-system,Segoe UI,Roboto,sans-serif">';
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
    s += "</svg>";
    if (avgPts.length > 1 || tgt != null) s += '<div style="display:flex;gap:14px;flex-wrap:wrap;font-size:11.5px;color:' + SOFT + ';margin-top:4px">' + (avgPts.length > 1 ? '<span><svg width="20" height="6"><line x1="0" x2="20" y1="3" y2="3" stroke="#8F8A7E" stroke-width="1.6" stroke-dasharray="5 4"/></svg> Group average</span>' : "") + (tgt != null ? '<span><svg width="20" height="6"><line x1="0" x2="20" y1="3" y2="3" stroke="' + GOLD + '" stroke-width="1.6"/></svg> Target</span>' : "") + "</div>";
    return s;
  }
  function niceStep(x) { var p = Math.pow(10, Math.floor(Math.log10(x || 1))), m = x / p; return (m <= 1 ? 1 : m <= 2 ? 2 : m <= 5 ? 5 : 10) * p; }

  // ---------- Show Calendar timeline (option 13) ----------
  var showPast = false;
  function calendarPanel() {
    if (tabKey() !== "sl:calendar" || isSM()) return;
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
    function block(x) {
      var t = dnum(x.date), dd = t != null ? new Date(t) : null, days = t != null ? Math.round((t - t0) / DAY) : null;
      var name = x.ev ? (x.ev.name || "Event") : (x.shows[0].name || "Show");
      var s0 = x.shows[0] || {}, where = [x.ev && x.ev.city || s0.city, x.ev && x.ev.state || s0.state].filter(Boolean).join(", ");
      var h = '<div class="rd-ev"><div class="rd-db"><small>' + (dd ? MON[dd.getMonth()].toUpperCase() : "—") + "</small><b>" + (dd ? dd.getDate() : "?") + '</b></div><div class="t"><b>' + esc(name) + "</b><small>" + esc(where || (t != null ? fmtD(x.date) : "No date yet")) + "</small>";
      if (days != null && days >= 0) h += '<span class="rd-cd">' + (days === 0 ? "Today" : days === 1 ? "Tomorrow" : "in " + days + " days") + "</span>";
      x.shows.forEach(function (s) {
        var ids = showLambIds(d, s);
        h += '<div class="rd-show" data-show="' + esc(s.id) + '">' + (x.ev ? "<b>" + esc(s.name || "Show") + "</b>" : "") + '<small' + (x.ev ? "" : ' style="margin:0"') + ">" + esc([fmtD(s.date), s.judge ? "Judge: " + s.judge : ""].filter(Boolean).join(" · ") || "Details") + "</small>";
        if (ids.length) h += '<div class="rd-names">' + ids.map(function (id) { var sh = byId[id]; return sh ? "<span>" + esc(sheepName(sh)) + "</span>" : ""; }).join("") + "</div>";
        h += "</div>";
      });
      if (x.ev && !x.shows.length) h += '<div class="rd-show" data-event="' + esc(x.ev.id) + '"><small style="margin:0">No shows added to this event yet</small></div>';
      return h + "</div></div>";
    }
    var h = '<div class="rd-h" style="margin-top:0">Coming up</div>';
    h += up.length ? up.map(block).join("") : '<div class="rd-empty">No upcoming shows for ' + esc(curYear()) + ".</div>";
    if (past.length) { h += '<button type="button" class="rd-classic" data-past="1">' + (showPast ? "Hide past shows" : "Past shows (" + past.length + ")") + "</button>"; if (showPast) h += past.slice().reverse().map(block).join(""); }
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
    if (!shell || !isSettingsTab() || isSM()) { de.classList.remove("rd-sethome", "rd-setpage", "rd-setown"); if (setPage && !shell) setPage = null; return; }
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
      h += '<div class="rd-sgrp"><div class="rd-sgh">' + icon(g.icon, 18) + esc(g.k) + "</div>";
      rows[g.k].forEach(function (r) { h += '<button type="button" class="rd-srow" data-si="' + r.i + '" data-st="' + esc(r.t) + '"><span>' + esc(r.t) + "</span><i>›</i></button>"; });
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
      pg.innerHTML = '<div class="rd-spg-h"><button type="button" aria-label="Back">‹</button><span>All settings</span></div>' + (setPage.i < 0 ? ownSettings() : "");
      pg.querySelector(".rd-spg-h button").onclick = function () { closeSetPage(); };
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
      var w = i.parentElement && i.parentElement.children.length === 1 ? i.parentElement : i;
      if (!w.classList.contains("rd-tabsearch")) w.classList.add("rd-tabsearch");
    });
  }

  // ---------- exhibitor rows (option 8): tap the row, actions in a sheet ----------
  function exhibitorRows() {
    if (tabKey() !== "sl:roster" || isSM()) return;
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
    if (tabKey() !== "hd:lambing" || isSM()) return;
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
      var off = isSM(); document.documentElement.classList.toggle("rd-off", off);
      if (off) { document.documentElement.classList.remove("rd-today", "rd-hidesearch", "rd-sethome", "rd-setpage", "rd-noclassic"); return; }
      if (!document.documentElement.classList.contains("rd-hidesearch")) document.documentElement.classList.add("rd-hidesearch");
      var r = activeRoot(); if (r !== "otherfarms") lastSec = r;
      track(); renderBar(); renderBack();
      if (document.documentElement.classList.contains("rd-today")) { var td = document.getElementById("rd-today"), body = document.querySelector(".gx-body"); if (!td || td.nextSibling !== body) renderToday(); }
      allButton(); markSearches();
      decorateRows(); foldYears(); exhibitorRows(); lambCards();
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
    later(sched, 30);
  }, true);
  document.addEventListener("change", function (e) { if (e.target.closest && e.target.closest(".gx-hdr select")) later(function () { if (document.documentElement.classList.contains("rd-today")) renderToday(); sched(); }, 60); }, true);
  addEventListener("resize", function () { var p = document.getElementById("rd-wpanel"); if (p) p.__sig = ""; sched(); });
  addEventListener("storage", sched);
  window.gscRdRefresh = function () { var p = document.getElementById("rd-wpanel"); if (p) p.__sig = ""; var c = document.getElementById("rd-cal"); if (c) c.__sig = ""; sched(); };
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", sched); else sched();
})();
