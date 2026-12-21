/* v198 "simpler" tidy-ups. Look and layout only: it hides, moves or folds things the app already shows.
   It never reads or writes saved records. Every hidden button stays in the page and is pressed for real
   from the ••• menus, so the app's own Edit / Delete / Rename steps (and their "are you sure?") run as before.
   Remove the <script src="./tidy.js"> line in index.html to undo all of it. */
(function () {
  "use strict";
  var busy = false, queued = false;
  function txt(e) { return String((e && e.textContent) || "").replace(/\s+/g, " ").trim(); }
  function body() { return document.querySelector(".gx-body"); }
  function inSettings(e) { return !!e.closest(".gx-setshell,#gsc-tcset,[class*='gx-set']"); }

  // ---------- one small bottom menu (same look as the app's own) ----------
  function menu(title, items) {
    var old = document.getElementById("gx-tsheet"); if (old) old.remove();
    var b = document.createElement("div"); b.id = "gx-tsheet"; b.setAttribute("data-gsc-noview", "1");
    var h = '<div class="sl-veil" data-t="close"></div><div class="gx-tsh" role="dialog" aria-label="' + title.replace(/"/g, "") + '"><div class="sl-h1">' + title.replace(/</g, "&lt;") + "</div>";
    items.forEach(function (it, i) { h += '<button type="button" class="gx-topt' + (it.red ? " red" : "") + (it.on ? " on" : "") + '" data-i="' + i + '">' + it.label.replace(/</g, "&lt;") + "</button>"; });
    b.innerHTML = h + '<button type="button" class="gx-tcancel" data-t="close">Cancel</button></div>';
    b.addEventListener("click", function (e) {
      var o = e.target.closest("[data-i]"), c = e.target.closest("[data-t=close]");
      if (!o && !c) return;
      e.stopPropagation(); b.remove();
      if (o) { var it = items[+o.getAttribute("data-i")]; setTimeout(function () { try { it.go(); } catch (x) {} }, 30); }
    });
    document.body.appendChild(b);
  }
  function dots(label) {
    var d = document.createElement("button"); d.type = "button"; d.className = "gx-tdots"; d.setAttribute("aria-label", label || "More"); d.textContent = "•••"; return d;
  }

  // 2. long explanations fold into a small "ⓘ" line; tap to read
  function notes(root) {
    root.querySelectorAll(".text-neutral-400,.text-neutral-500,.trv-note,[style*='color: rgb(233, 224, 203)']").forEach(function (e) {
      if (e.__gxn || e.closest("[data-gk=well],table,button,.sl-ws,.trv-card,.gt-farm,[data-gk=card] [data-gk=card]") || inSettings(e)) return;
      if ([].some.call(e.children, function (c) { return !/^(B|I|EM|STRONG|A|BR|SPAN|SMALL)$/.test(c.tagName); })) return;
      var t = txt(e); if (t.length < 70 || /\d+ ?lbs?\b|ADG/.test(t)) return;
      e.__gxn = 1; e.classList.add("gx-tnote");
      var k = document.createElement("button"); k.type = "button"; k.className = "gx-tinfo"; k.textContent = "ⓘ About this";
      k.addEventListener("click", function () { var on = e.classList.toggle("gx-open"); k.textContent = on ? "ⓘ Hide" : "ⓘ About this"; });
      e.parentNode.insertBefore(k, e);
    });
  }

  // 3. a box title that only repeats the button you tapped is hidden; "· Tap one to open" is dropped
  function titles(root) {
    var on = [].map.call(document.querySelectorAll(".gx-tabs [data-gk=ink],#gsc-gp .gp.on,.gx-body .gp.on,#gsl-sub .on,#gsl-sub [aria-selected=true]"), function (b) { return txt(b).replace(/[▾›]/g, "").toLowerCase(); });
    root.querySelectorAll(".gx-card .gx-h").forEach(function (h) {
      if (h.__gxt) return; var t = txt(h).replace(/\(\d+\)/g, "").trim().toLowerCase(); if (!t) return;
      if (on.some(function (o) { return o === t || o.split(" · ").indexOf(t) >= 0 || o.slice(-t.length - 1) === " " + t; })) { h.__gxt = 1; h.classList.add("gx-tsame"); }
    });
    var w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, null), n;
    while ((n = w.nextNode())) if (/·\s*tap (one|a \w+) to open/i.test(n.nodeValue)) n.nodeValue = n.nodeValue.replace(/\s*·\s*tap (one|a \w+) to open/i, "");
  }

  // 5. number boxes with nothing in them yet are hidden
  function tiles(root) {
    root.querySelectorAll("[data-gk=card]").forEach(function (c) {
      if (c.children.length > 4 || c.querySelector("button,input,select,[data-gk=card]")) return;
      var vals = [].map.call(c.children, txt);
      c.classList.toggle("gx-tempty", vals.some(function (v) { return /^—\s*(lbs?|lb\/day)?$/.test(v); }));
    });
  }

  // 6. rows with View / edit / delete: tap the row to view it, ••• for the rest
  function rows(root) {
    root.querySelectorAll("button[title^='View everything']").forEach(function (v) {
      var row = v.closest("[data-gk=well],.p-3"); if (!row || row.__gxr || inSettings(row)) return;
      var grp = v.parentElement, btns = [].filter.call(grp.children, function (b) { return b.tagName === "BUTTON" && !/^Move /.test(b.title || ""); });
      if (btns.length < 2) return; row.__gxr = 1; row.classList.add("gx-trow");
      btns.forEach(function (b) { b.classList.add("gx-thide"); });
      var d = dots("More for this row"); grp.appendChild(d);
      d.addEventListener("click", function (e) {
        e.stopPropagation();
        var first = [].filter.call(row.querySelectorAll("span,b,div"), function (x) { return !x.children.length && txt(x); })[0], name = txt(first) || "This record";
        menu(name.slice(0, 60), btns.map(function (b, i) {
          var lab = i === 0 ? "View" : (i === btns.length - 1 && btns.length > 2) ? "Delete" : "Edit";
          return { label: lab, red: lab === "Delete", go: function () { b.click(); } };
        }));
      });
      row.addEventListener("click", function (e) { if (e.target.closest("button,a,input,select")) return; v.click(); });
    });
  }

  // 7. side actions (Rename, Delete, Import, Edit Sale) fold into one ••• next to the gold button
  var SIDE = /^(Rename|Delete|Edit Sale|Import PDF \/ Photos|Import Ewe PDF \/ Photos|Import Animals from PDF \/ Photos)$/;
  function actions(root) {
    var seen = new Map();
    root.querySelectorAll("button").forEach(function (b) {
      if (b.__gxa || !SIDE.test(txt(b)) || b.closest("[data-gk=well],table,.trv-card,.gt-farm,[role=dialog],#gx-tsheet,.gx-trow") || inSettings(b)) return;
      var box = b.closest(".gx-card,[data-gk=card]") || b.parentElement;
      if (!seen.has(box)) seen.set(box, []); seen.get(box).push(b);
    });
    seen.forEach(function (list, box) {
      list.forEach(function (b) { b.__gxa = 1; b.classList.add("gx-thide"); });
      var gold = box.querySelector("button[data-gk=gold]:not(.gx-thide)"), d = dots("More actions");
      d.classList.add("gx-tdots-act");
      var at = gold && gold.parentElement ? gold : list[0];
      at.parentElement.insertBefore(d, gold ? gold : list[0]);
      d.addEventListener("click", function (e) { e.stopPropagation(); menu("More", list.map(function (b) { var t = txt(b); return { label: t, red: t === "Delete", go: function () { b.click(); } }; })); });
    });
  }

  // 8. breed chips fold into the search box as one "All breeds ▾" button (hidden when there is only one breed)
  function breeds(root) {
    root.querySelectorAll(".flex.gap-1\\.5.mb-3.flex-wrap").forEach(function (row) {
      var chips = [].filter.call(row.children, function (b) { return b.tagName === "BUTTON"; });
      if (!chips.length || txt(chips[0]) !== "All") return;
      var srch = row.nextElementSibling && row.nextElementSibling.querySelector("input"); if (!srch) return;
      row.classList.add("gx-thide");
      var wrap = srch.parentElement; wrap.classList.add("gx-tsrch");
      if (/^Search tag, name, nickname or sire/.test(srch.placeholder || "")) srch.placeholder = "Search tag, name or sire";
      var btn = wrap.querySelector(".gx-tbreed"), cur = chips.filter(function (b) { return b.getAttribute("data-gk") === "gold"; })[0] || chips[0];
      if (chips.length <= 2) { if (btn) btn.remove(); return; }
      if (!btn) { btn = document.createElement("button"); btn.type = "button"; btn.className = "gx-tbreed"; wrap.appendChild(btn); }
      var lab = txt(cur) === "All" ? "All breeds" : txt(cur); if (btn.__l !== lab) { btn.textContent = lab + " ▾"; btn.__l = lab; }
      btn.onclick = function (e) { e.stopPropagation(); menu("Breed", chips.map(function (b) { var t = txt(b); return { label: t === "All" ? "All breeds" : t, on: b === cur, go: function () { b.click(); } }; })); };
    });
  }

  // 4. the "Synced" bubble only shows when something is wrong
  function pill() {
    var p = document.getElementById("gsc-sync-pill"); if (!p) return;
    p.classList.toggle("gx-tquiet", /^(Synced|Syncing…?)$/.test(txt(p)));
  }

  // 1. the gold + button slides away while scrolling down, back when scrolling up or at the end
  var lastY = 0;
  window.addEventListener("scroll", function () {
    var y = window.scrollY || 0, end = y + window.innerHeight >= document.documentElement.scrollHeight - 40;
    document.documentElement.classList.toggle("gx-fabaway", y > lastY + 4 && y > 120 && !end);
    if (y < lastY - 4 || end) document.documentElement.classList.remove("gx-fabaway");
    lastY = y;
  }, { passive: true });

  function run() {
    queued = false; var r = body(); pill(); if (!r) return; busy = true;
    try { notes(r); titles(r); tiles(r); rows(r); actions(r); breeds(r); } catch (e) { if (window.console) console.warn("tidy", e); }
    setTimeout(function () { busy = false; }, 0);
  }
  function later() { if (busy || queued) return; queued = true; requestAnimationFrame(run); }
  new MutationObserver(later).observe(document.documentElement, { childList: true, subtree: true, characterData: true });
  if (document.readyState !== "loading") later(); else document.addEventListener("DOMContentLoaded", later);
})();
