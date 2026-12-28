/* v222: ewe profiles. Breeding records, lambing records and Lamb Roster lambs are tied to the ewe's
   Herd Roster profile by a hidden id (eweId / damId). Typed names and tags are never erased: the link is
   added next to them. When a ewe's name or ear tag is changed in the Herd Roster, records tied to her that
   still show the old name/tag are updated to match. Records that can't be matched to exactly one ewe are
   listed (pill on the Herd tabs) so they can be picked by hand. A copy of the herd and Lamb Roster files is
   kept on this phone before the first link is ever added. */
(function () {
  "use strict";
  var LS = "gsc:", HK = "sheepwrld:herd", RK = "sheepwrld:of:gehret";
  function isSM() { return !!window.__gscShowman; }
  function get(k) { try { var v = localStorage.getItem(LS + k); return v == null ? null : JSON.parse(v); } catch (e) { return null; } }
  function put(k, v) { var s = JSON.stringify(v); try { if (window.storage && window.storage.set) window.storage.set(k, s); else localStorage.setItem(LS + k, s); } catch (e) { try { localStorage.setItem(LS + k, s); } catch (e2) {} } if (window.gxExtSet && k !== HK) { try { window.gxExtSet(k, v); } catch (e) {} } }
  function norm(s) { return String(s == null ? "" : s).toLowerCase().replace(/\s+/g, " ").trim(); }
  function esc(s) { return String(s == null ? "" : s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }
  function isRam(x) { return /ram|buck|wether/i.test(x.sex || "") || (/male/i.test(x.sex || "") && !/female/i.test(x.sex || "")); }
  function ewes(H) { return (H.herdSheep || []).concat(H.soldEwes || []).filter(function (x) { return x && x.id && !isRam(x); }); }
  function keysOf(x) { return [x.name, x.nickname, x.tag, x.farmTag, x.scrapieTag, x.rEar, x.lEar].map(norm).filter(Boolean); }
  function tagOf(x) { return x.farmTag || x.tag || x.rEar || x.lEar || x.scrapieTag || ""; }
  function find(list, vals) {
    var hit = null, bad = false;
    vals.map(norm).filter(Boolean).forEach(function (v) {
      var m = list.filter(function (e) { return keysOf(e).indexOf(v) >= 0; });
      if (m.length > 1) bad = true;
      else if (m.length === 1) { if (hit && hit.id !== m[0].id) bad = true; else hit = m[0]; }
    });
    return bad ? null : hit;
  }
  function byId(list, id) { for (var i = 0; i < list.length; i++) if (list[i].id === id) return list[i]; return null; }

  // ---------- one pass: add missing links, keep renamed ewes in step ----------
  function pass(dry) {
    var H = get(HK), R = get(RK);
    if (!H) return { unmatched: [], changed: false };
    var E = ewes(H), hc = false, rc = false, un = [];
    var names = get("__ewenames") || {}, firstNames = !Object.keys(names).length;
    // a) rename / re-tag follow-through (only records tied by id that still show the old value)
    E.forEach(function (e) {
      var p = names[e.id], nm = e.name || e.nickname || "", tg = tagOf(e);
      if (p && !dry) {
        var fix = function (rec, nf, tf) {
          var c = false;
          if (p.name && nm && norm(p.name) !== norm(nm) && norm(rec[nf]) === norm(p.name)) { rec[nf] = nm; c = true; }
          if (tf && p.tag && tg && norm(p.tag) !== norm(tg) && norm(rec[tf]) === norm(p.tag)) { rec[tf] = tg; c = true; }
          return c;
        };
        (H.breeding || []).forEach(function (b) { if (b.eweId === e.id && fix(b, "ewe", "eweTag")) hc = true; });
        (H.lambing || []).forEach(function (l) { if (l.damId === e.id && fix(l, "dam", "damTag")) hc = true; });
        ((R && R.roster) || []).forEach(function (l) { if (l.damId === e.id && fix(l, "dam", "damTag")) rc = true; });
      }
      names[e.id] = { name: nm, tag: tg };
    });
    // b) add links that are missing
    (H.breeding || []).forEach(function (b) {
      if (b.eweId && byId(E, b.eweId)) return;
      if (!norm(b.ewe) && !norm(b.eweTag)) return;
      var m = find(E, [b.ewe, b.eweTag]);
      if (m) { if (!dry) { b.eweId = m.id; hc = true; } }
      else un.push({ kind: "breeding", id: b.id, text: [b.ewe, b.eweTag].filter(Boolean).join(" · "), sub: "Bred " + (b.breedingDate || "?") + (b.buck ? " to " + b.buck : "") });
    });
    (H.lambing || []).forEach(function (l) {
      if (l.damId && byId(E, l.damId)) return;
      if (!norm(l.dam) && !norm(l.damTag)) return;
      var m = find(E, [l.dam, l.damTag]);
      if (m) { if (!dry) { l.damId = m.id; hc = true; } }
      else un.push({ kind: "lambing", id: l.id, text: [l.dam, l.damTag].filter(Boolean).join(" · "), sub: "Lamb " + (l.tag || l.nickname || "") + (l.dob ? " born " + l.dob : "") });
    });
    ((R && R.roster) || []).forEach(function (l) {
      if (!l || (l.damId && byId(E, l.damId))) return;
      var from = l.fromLambing && byId(H.lambing || [], l.fromLambing);
      var m = from && from.damId && byId(E, from.damId);
      if (!m && (norm(l.dam) || norm(l.damTag))) m = find(E, [l.dam, l.damTag]);
      if (m) { if (!dry) { l.damId = m.id; rc = true; } }
      // Lamb Roster dams that aren't in the Herd Roster are normal (other farms' ewes), so they aren't listed
    });
    if (!dry) {
      if ((hc || rc) && !localStorage.getItem(LS + "__prelinkbackup")) {
        try { localStorage.setItem(LS + "__prelinkbackup", JSON.stringify({ ts: Date.now(), herd: localStorage.getItem(LS + HK), roster: localStorage.getItem(LS + RK) })); } catch (e) {}
      }
      if (hc) put(HK, H);
      if (rc) put(RK, R);
      try { localStorage.setItem(LS + "__ewenames", JSON.stringify(names)); } catch (e) {}
      if (hc || rc) { try { window.dispatchEvent(new Event("gsc-reload-herd")); } catch (e) {} }
    }
    return { unmatched: un, changed: hc || rc, first: firstNames };
  }

  // ---------- hand-pick sheet ----------
  function pickSheet() {
    var H = get(HK) || {}, E = ewes(H).slice().sort(function (a, b) { return norm(a.name || a.nickname).localeCompare(norm(b.name || b.nickname)); });
    var un = pass(true).unmatched, old = document.getElementById("gsl-sheet"); if (old) old.remove();
    var opts = '<option value="">Pick her\u2026</option>' + E.map(function (e) { return '<option value="' + esc(e.id) + '">' + esc((e.name || e.nickname || "Unnamed") + (tagOf(e) ? " \u00b7 " + tagOf(e) : "")) + "</option>"; }).join("") + '<option value="__none">Not one of my ewes</option>';
    var el = document.createElement("div"); el.id = "gsl-sheet"; el.className = "sl-sheet";
    el.setAttribute("style", "position:fixed;inset:0;z-index:2147483000;background:rgba(0,0,0,.55);display:flex;align-items:flex-end;justify-content:center");
    var rows = un.map(function (u, i) {
      return '<div style="padding:10px 0;border-top:1px solid #EEE9DD"><div style="font:700 15px Inter,system-ui;color:#1B1B1B">' + esc(u.text) + '</div><div style="font:13px Inter,system-ui;color:#6B6457;margin:2px 0 6px">' + esc((u.kind === "breeding" ? "Breeding record \u00b7 " : "Lambing record \u00b7 ") + u.sub) + '</div><select data-i="' + i + '" style="width:100%;padding:10px;border:1px solid #CFC5AE;border-radius:12px;background:#FFF;font:15px Inter,system-ui;color:#1B1B1B">' + opts + "</select></div>";
    }).join("");
    el.innerHTML = '<div style="background:#FFFFFF;width:100%;max-width:520px;max-height:86vh;overflow:auto;border-radius:22px 22px 0 0;padding:18px 18px calc(18px + env(safe-area-inset-bottom))">' +
      '<div style="font:800 20px Inter,system-ui;color:#1B1B1B">Pick the ewe</div><div style="font:14px Inter,system-ui;color:#6B6457;margin:4px 0 8px">These records name a ewe the app couldn\u2019t match to one Herd Roster profile. Pick her so the record shows on her page. The name you typed stays as it is.</div>' +
      (rows || '<div style="font:15px Inter,system-ui;color:#6B6457;padding:12px 0">Every record is tied to a ewe.</div>') +
      '<div style="display:flex;gap:10px;margin-top:14px"><button type="button" data-x="close" style="flex:1;padding:12px;border:1px solid #CFC5AE;border-radius:999px;background:#FFF;font:700 15px Inter,system-ui;color:#1B1B1B">Close</button>' + (rows ? '<button type="button" data-x="save" style="flex:1;padding:12px;border:0;border-radius:999px;background:#B8963F;font:800 15px Inter,system-ui;color:#1B1B1B">Save</button>' : "") + "</div></div>";
    el.addEventListener("click", function (ev) {
      var t = ev.target.closest("[data-x]"); if (ev.target === el) { el.remove(); return; } if (!t) return;
      if (t.getAttribute("data-x") === "close") { el.remove(); return; }
      var H2 = get(HK); if (!H2) return; var n = 0, skip = get("__linkskip") || {};
      [].forEach.call(el.querySelectorAll("select[data-i]"), function (s) {
        var u = un[+s.getAttribute("data-i")], v = s.value; if (!u || !v) return;
        if (v === "__none") { skip[u.kind + ":" + u.id] = 1; n++; return; }
        var list = u.kind === "breeding" ? H2.breeding : H2.lambing, r = byId(list || [], u.id); if (!r) return;
        r[u.kind === "breeding" ? "eweId" : "damId"] = v; n++;
      });
      try { localStorage.setItem(LS + "__linkskip", JSON.stringify(skip)); } catch (e) {}
      if (n) { if (!localStorage.getItem(LS + "__prelinkbackup")) { try { localStorage.setItem(LS + "__prelinkbackup", JSON.stringify({ ts: Date.now(), herd: localStorage.getItem(LS + HK), roster: localStorage.getItem(LS + RK) })); } catch (e) {} } put(HK, H2); try { window.dispatchEvent(new Event("gsc-reload-herd")); } catch (e) {} }
      el.remove(); tick(true);
    });
    document.body.appendChild(el);
  }

  // ---------- pill on the Herd tabs when something needs picking ----------
  function shown() { var sk = get("__linkskip") || {}; return pass(true).unmatched.filter(function (u) { return !sk[u.kind + ":" + u.id]; }); }
  function pill() {
    var tab = window.__gscTab || "", el = document.getElementById("gsc-link-pill");
    var on = !isSM() && /^hd:(breeding|lambing|roster)$/.test(tab) && !document.documentElement.classList.contains("gsc-xp") && ![].some.call(document.querySelectorAll("button"), function (b) { return b.offsetParent !== null && /^(save|save changes|save record)$/i.test((b.textContent || "").trim()); }) && ![].some.call(document.querySelectorAll(".fixed.inset-0, #gsc-view-pop, #gsl-sheet"), function (m) { return m.offsetParent !== null || getComputedStyle(m).position === "fixed"; }), n = on ? shown().length : 0;
    if (!n) { if (el) el.remove(); return; }
    if (!el) {
      el = document.createElement("button"); el.type = "button"; el.id = "gsc-link-pill";
      el.setAttribute("style", "position:fixed;left:50%;transform:translateX(-50%);bottom:calc(96px + env(safe-area-inset-bottom));z-index:60;padding:10px 16px;border:0;border-radius:999px;background:#B8963F;color:#1B1B1B;font:800 14px Inter,system-ui;box-shadow:0 6px 18px rgba(0,0,0,.35);white-space:nowrap");
      el.addEventListener("click", pickSheet); document.body.appendChild(el);
    }
    el.textContent = n + (n === 1 ? " record needs" : " records need") + " a ewe \u00b7 Pick";
  }

  // ---------- v225: Quick Lamb (Lamb Roster): pick the dam, her breeding fills the sire ----------
  function lastBred(H, e) {
    return (H.breeding || []).filter(function (b) { return b.eweId === e.id; }).sort(function (a, b) { return String(b.rebreedDate || b.breedingDate || "").localeCompare(String(a.rebreedDate || a.breedingDate || "")); })[0] || null;
  }
  function sireOf(b) { return b ? ((b.rebreedDate && b.rebreedBuck) ? b.rebreedBuck : b.buck) || "" : ""; }
  function quickSheet() {
    var H = get(HK) || {}, E = (H.herdSheep || []).filter(function (x) { return x && x.id && !isRam(x) && x.active !== false; }).sort(function (a, b) { return norm(a.name || a.nickname).localeCompare(norm(b.name || b.nickname)); });
    var old = document.getElementById("gsl-sheet"); if (old) old.remove();
    var F = "width:100%;padding:10px;border:1px solid #CFC5AE;border-radius:12px;background:#FFF;font:15px Inter,system-ui;color:#1B1B1B;box-sizing:border-box";
    var L = "font:700 12px Inter,system-ui;color:#6B6457;text-transform:uppercase;letter-spacing:.06em;margin:10px 0 4px";
    var el = document.createElement("div"); el.id = "gsl-sheet"; el.className = "sl-sheet";
    el.setAttribute("style", "position:fixed;inset:0;z-index:2147483000;background:rgba(0,0,0,.55);display:flex;align-items:flex-end;justify-content:center");
    var today = new Date(), td = today.getFullYear() + "-" + String(today.getMonth() + 1).padStart(2, "0") + "-" + String(today.getDate()).padStart(2, "0");
    el.innerHTML = '<div style="background:#FFFFFF;width:100%;max-width:520px;max-height:90vh;overflow:auto;border-radius:22px 22px 0 0;padding:18px 18px calc(18px + env(safe-area-inset-bottom))">' +
      '<div style="font:800 20px Inter,system-ui;color:#1B1B1B">Quick Lamb</div><div style="font:14px Inter,system-ui;color:#6B6457;margin:4px 0 2px">Pick the dam. Her breeding record fills in the sire, and the lamb goes into Lambing and the Lamb Roster.</div>' +
      '<div style="' + L + '">Dam</div><select data-q="dam" style="' + F + '"><option value="">Pick her\u2026</option>' + E.map(function (e) { return '<option value="' + esc(e.id) + '">' + esc((e.name || e.nickname || "Unnamed") + (tagOf(e) ? " \u00b7 " + tagOf(e) : "")) + "</option>"; }).join("") + "</select>" +
      '<div data-q="info" style="font:13px Inter,system-ui;color:#6B6457;margin-top:6px"></div>' +
      '<div style="' + L + '">Tag</div><input data-q="tag" style="' + F + '" inputmode="numeric">' +
      '<div style="' + L + '">Nickname</div><input data-q="nickname" style="' + F + '">' +
      '<div style="' + L + '">Sex</div><select data-q="sex" style="' + F + '"><option value="Female">Ewe lamb</option><option value="Male">Ram lamb</option></select>' +
      '<div style="' + L + '">Birth date</div><input data-q="dob" type="date" value="' + td + '" style="' + F + '">' +
      '<div style="' + L + '">Sire</div><input data-q="sire" style="' + F + '">' +
      '<div data-q="msg" style="font:600 14px Inter,system-ui;color:#8C4A4A;margin-top:8px"></div>' +
      '<div style="display:flex;gap:10px;margin-top:14px"><button type="button" data-x="close" style="flex:1;padding:12px;border:1px solid #CFC5AE;border-radius:999px;background:#FFF;font:700 15px Inter,system-ui;color:#1B1B1B">Close</button><button type="button" data-x="save" style="flex:1;padding:12px;border:0;border-radius:999px;background:#B8963F;font:800 15px Inter,system-ui;color:#1B1B1B">Save lamb</button></div></div>';
    var q = function (k) { return el.querySelector('[data-q="' + k + '"]'); };
    q("dam").addEventListener("change", function () {
      var e = byId(E, q("dam").value), b = e && lastBred(get(HK) || {}, e), info = q("info");
      if (!e) { info.textContent = ""; return; }
      if (b) { info.textContent = "Her latest breeding: " + (b.rebreedDate ? "re-bred " + b.rebreedDate : "bred " + (b.breedingDate || "?")) + (sireOf(b) ? " to " + sireOf(b) : "") + (b.via ? " (" + b.via + ")" : ""); if (!q("sire").value || q("sire").getAttribute("data-auto")) { q("sire").value = sireOf(b); q("sire").setAttribute("data-auto", "1"); } }
      else info.textContent = "No breeding record for her yet. Type the sire.";
    });
    q("sire").addEventListener("input", function () { q("sire").removeAttribute("data-auto"); });
    el.addEventListener("click", function (ev) {
      var t = ev.target.closest("[data-x]"); if (ev.target === el) { el.remove(); return; } if (!t) return;
      if (t.getAttribute("data-x") === "close") { el.remove(); return; }
      var H2 = get(HK) || {}, e = byId(ewes(H2), q("dam").value);
      if (!e) { q("msg").textContent = "Pick the dam first."; return; }
      if (!q("tag").value.trim() && !q("nickname").value.trim()) { q("msg").textContent = "Give the lamb a tag or nickname."; return; }
      var b = lastBred(H2, e), id = "ql" + Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
      var lamb = { id: id, tag: q("tag").value.trim(), nickname: q("nickname").value.trim(), sex: q("sex").value, sire: q("sire").value.trim(), dam: e.name || e.nickname || "", damTag: tagOf(e), dob: q("dob").value, soldTo: "", price: "", showedBy: "", notes: "", lineage: "", breedingId: b ? b.id : "", damId: e.id };
      H2.lambing = (H2.lambing || []).concat([lamb]);
      if (b) {
        var mine = H2.lambing.filter(function (l) { return l.breedingId === b.id; }), qf = b.__qe || {};
        if (!String(b.actualLambing || "").trim() && lamb.dob) { b.actualLambing = lamb.dob; qf.actualLambing = 1; }
        [["bornAlive", mine.length], ["males", mine.filter(function (l) { return /^male$/i.test(l.sex); }).length], ["females", mine.filter(function (l) { return /^female$/i.test(l.sex); }).length]].forEach(function (c) {
          if (!String(b[c[0]] == null ? "" : b[c[0]]).trim() || qf[c[0]]) { b[c[0]] = String(c[1]); qf[c[0]] = 1; }
        });
        b.__qe = qf;
      }
      put(HK, H2); try { window.dispatchEvent(new Event("gsc-reload-herd")); } catch (e2) {}
      el.remove(); toast((lamb.tag || lamb.nickname) + " added out of " + (e.name || e.nickname));
    });
    document.body.appendChild(el);
  }
  function toast(t) { var d = document.createElement("div"); d.textContent = t; d.setAttribute("style", "position:fixed;left:50%;top:calc(14px + env(safe-area-inset-top));transform:translateX(-50%);z-index:2147483001;background:#1B1B1B;color:#FBF5E6;padding:10px 16px;border-radius:999px;font:700 14px Inter,system-ui;box-shadow:0 6px 18px rgba(0,0,0,.4)"); document.body.appendChild(d); setTimeout(function () { d.remove(); }, 2600); }
  function quickBtn() {
    var el = document.getElementById("gsc-quick-lamb"), on = !isSM() && window.__gscTab === "hd:lambroster" && !document.documentElement.classList.contains("gsc-xp") && !document.getElementById("gsl-sheet") && ![].some.call(document.querySelectorAll("button"), function (b) { return b.offsetParent !== null && /^(save|save changes)$/i.test((b.textContent || "").trim()); });
    if (!on) { if (el) el.remove(); return; }
    if (el) return;
    el = document.createElement("button"); el.type = "button"; el.id = "gsc-quick-lamb"; el.textContent = "+ Quick Lamb";
    el.setAttribute("style", "position:fixed;right:16px;bottom:calc(96px + env(safe-area-inset-bottom));z-index:60;padding:12px 18px;border:0;border-radius:999px;background:linear-gradient(180deg,#E4CC96,#B8963F);color:#1B1B1B;font:800 15px Inter,system-ui;box-shadow:0 6px 18px rgba(0,0,0,.4)");
    el.addEventListener("click", quickSheet); document.body.appendChild(el);
  }

  // ---------- breeding form: picking the ewe fills her tag and the link ----------
  window.gscLink = {
    pick: function (name, rec) {
      var H = get(HK) || {}, E = ewes(H), m = E.filter(function (e) { return (e.name || "Unnamed") === name; });
      if (m.length !== 1) return { eweId: "" };
      var o = { eweId: m[0].id }; if (!norm(rec && rec.eweTag) && tagOf(m[0])) o.eweTag = tagOf(m[0]);
      return o;
    },
    eweFor: function (rec) { var H = get(HK) || {}, E = ewes(H), id = rec && (rec.eweId || rec.damId); return id ? byId(E, id) : null; },
    unmatched: function () { return shown(); },
    openPicker: pickSheet, quick: quickSheet,
    run: function () { return pass(false); }
  };

  var lastH = null, lastR = null;
  function busy() { var a = document.activeElement; return a && /^(INPUT|SELECT|TEXTAREA)$/.test(a.tagName); }
  function tick(force) {
    if (isSM()) return;
    var h = localStorage.getItem(LS + HK), r = localStorage.getItem(LS + RK);
    if (force || h !== lastH || r !== lastR) {
      if (!busy()) { pass(false); lastH = localStorage.getItem(LS + HK); lastR = localStorage.getItem(LS + RK); }
    }
    pill(); quickBtn();
  }
  var pc = null; function pillSoon() { if (pc) return; pc = setTimeout(function () { pc = null; pill(); quickBtn(); }, 120); }
  setTimeout(function () { tick(true); setInterval(tick, 2500); try { new MutationObserver(pillSoon).observe(document.documentElement, { attributes: true, attributeFilter: ["class"] }); new MutationObserver(pillSoon).observe(document.body, { childList: true }); } catch (e) {} document.addEventListener("click", function () { setTimeout(function () { pill(); quickBtn(); }, 300); }, true); }, 3000);
})();
