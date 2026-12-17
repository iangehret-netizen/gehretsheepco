/* v159: Club app feed — Petry Club Lambs and Gehret Stickley Livestock flow into an Other Farm here.
   One way only: this app signs in to each club app's Firebase with the read-only login
   ian+gehretreader@gmail.com and only reads. Nothing is ever written to their apps, and nothing on their side
   shows or notifies. No approvals: each check replaces the linked farm's Ewes, Roster and Sales with theirs,
   keeping your own My Notes / My Price (and ewe babies) by record id.
   Settings live in sheepwrld:clubfeed (synced on your devices): { petry:{on,farm,lastOk,lastErr}, stickley:{...} }.
   The reader passcode is asked once per device per club app (Firebase keeps that device signed in). */
(function () {
  var P = "gsc:", KEY = "sheepwrld:clubfeed", READER = "ian+gehretreader@gmail.com", EVERY = 5 * 60 * 1000;
  var SRC = [
    { id: "petry", name: "Petry Club Lambs", coll: "petry_sync", of: "sheepwrld:of:petry",
      cfg: { apiKey: "AIzaSyCaw0zLhU8TrgoPbpp8UUjb2mI3JkbmS9E", authDomain: "petry-club-lambs.firebaseapp.com", projectId: "petry-club-lambs", storageBucket: "petry-club-lambs.firebasestorage.app", messagingSenderId: "31545090358", appId: "1:31545090358:web:44f8dca8a0f7c771465397" } },
    { id: "stickley", name: "Gehret Stickley Livestock", coll: "gsl_sync", of: "sheepwrld:of:stickley",
      cfg: { apiKey: "AIzaSyBJtqx43RwQjMzBBN7fZxUAPNZ1AlY55WY", authDomain: "gehret-stickley-livestock.firebaseapp.com", projectId: "gehret-stickley-livestock", storageBucket: "gehret-stickley-livestock.firebasestorage.app", messagingSenderId: "1013331047640", appId: "1:1013331047640:web:6f39eb1540b94645a353ad" } },
    { id: "wallen", name: "Wallen Club Lambs", wf: true } // v170: the Wallen feed itself runs in bundle.js (sheepwrld:wlfeed); this card only shows and steers it
  ];
  var OWN = { ewe: ["myNotes", "babies"], roster: ["myNotes"], lot: ["myPrice", "myNotes"] };
  function srcById(id) { for (var i = 0; i < SRC.length; i++) if (SRC[i].id === id) return SRC[i]; return null; }
  function lsGet(k) { try { return JSON.parse(localStorage.getItem(P + k) || "null"); } catch (e) { return null; } }
  function lsSet(k, v) { var s = JSON.stringify(v); try { if (window.storage && window.storage.set) window.storage.set(k, s); else localStorage.setItem(P + k, s); } catch (e) {} try { localStorage.setItem(P + k, s); } catch (e) {} }
  function cfgAll() { var v = lsGet(KEY); return v && typeof v === "object" ? v : {}; }
  var wfErr = "";
  function wfCfg() {
    var W = window.gscWf; if (!W) return {};
    var s = W.st(), u = W.ui(), on = !!(s.on && s.farm);
    return { on: on, farm: s.farm, lastOk: s.lastOk, needPass: on && !!u.needPass, busy: !!u.checking, counts: on && s.loaded ? W.counts(s.farm) : null,
      lastErr: wfErr || (s.lastErr && (!s.lastOk || s.lastErrAt > s.lastOk) ? s.lastErr : "") };
  }
  function cfgOf(id) { return id === "wallen" ? wfCfg() : cfgAll()[id] || {}; }
  function cfgSet(id, patch) { var c = cfgAll(); c[id] = Object.assign({}, c[id] || {}, patch); lsSet(KEY, c); }
  function srcForFarm(fid) { for (var i = 0; i < SRC.length; i++) { var c = cfgOf(SRC[i].id); if (c.on && c.farm === fid) return SRC[i]; } return null; }
  window.gscFeedFarm = function (fid) { return !!srcForFarm(fid); };
  function esc(s) { return String(s == null ? "" : s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }
  function ago(t) { if (!t) return "never"; var m = Math.round((Date.now() - t) / 60000); if (m < 1) return "just now"; if (m < 60) return m + " min ago"; var h = Math.round(m / 60); if (h < 24) return h + " hr ago"; return new Date(t).toLocaleDateString(); }

  // ---------- a separate, read-only Firebase connection per club app ----------
  var FB = {};
  function app(s) {
    var F = window.__fb; if (!F) throw new Error("The sync library didn't load — check your connection.");
    if (!FB[s.id]) { var a = F.initializeApp(s.cfg, "clubfeed-" + s.id); FB[s.id] = { auth: F.getAuth(a), db: F.initializeFirestore(a, {}) }; }
    return FB[s.id];
  }
  function user(s) {
    var a = app(s).auth; if (a.currentUser) return Promise.resolve(a.currentUser);
    return new Promise(function (res) { var done = false, un = null; try { un = window.__fb.onAuthStateChanged(a, function (u) { if (done) return; done = true; try { un && un(); } catch (e) {} res(u || null); }); } catch (e) { res(null); } setTimeout(function () { if (!done) { done = true; res(a.currentUser || null); } }, 5000); });
  }
  function readDoc(s, key) {
    var F = window.__fb;
    return F.getDoc(F.doc(app(s).db, s.coll, key)).then(function (d) { if (!d || !d.exists()) return null; var v = d.data(); if (!v || v.deleted || v.value == null) return null; try { return typeof v.value === "string" ? JSON.parse(v.value) : v.value; } catch (e) { return null; } });
  }

  // ---------- their records shaped like an Other Farm (same shape as the Wallen feed) ----------
  function eweOf(x, sold) {
    var notes = [sold ? "Sold / Removed" : "", !sold && x.active === false ? "Out" : "", x.dam ? "Dam: " + x.dam : "", x.notes || ""].filter(Boolean).join("\n");
    var tag = String(x.name || x.rEar || x.lEar || "").trim();
    return { id: String(x.id), tag: tag, name: "", nickname: x.nickname || "", breed: x.breed || "", sire: x.sire || "", damSire: x.damSire || "", dob: x.birthdate || "", notes: notes, babies: [] };
  }
  function keepOwn(list, old, kind) {
    var by = {}; (old || []).forEach(function (o) { if (o && o.id != null) by[o.id] = o; });
    return list.map(function (r) { var o = by[r.id]; if (!o) return r; var c = Object.assign({}, r); (OWN[kind] || []).forEach(function (f) { if (o[f] !== undefined && o[f] !== "" && !(Array.isArray(o[f]) && !o[f].length)) c[f] = o[f]; }); return c; });
  }
  var busy = {};
  async function check(s, force) {
    if (s.wf) { if (force && window.gscWf) window.gscWf.check(); return; } // Wallen checks itself when its farm opens
    var c = cfgOf(s.id), fid = c.farm;
    if (!c.on || !fid || busy[s.id]) return;
    if (!force && c.lastOk && Date.now() - c.lastOk < EVERY) return;
    busy[s.id] = 1; ui();
    try {
      var u = await user(s); if (!u) { cfgSet(s.id, { needPass: true }); return; }
      var herd = await readDoc(s, "sheepwrld:herd"), of = await readDoc(s, s.of);
      if (!herd && !of) throw new Error("Nothing came back from " + s.name + " yet.");
      var nowC = cfgOf(s.id); if (!nowC.on || nowC.farm !== fid) return; // v178: the link was changed while we were reading, so don't write to the old farm
      herd = herd || {}; of = of || {};
      var seen = {}, ewes = [];
      (herd.herdSheep || []).map(function (x) { return [x, 0]; }).concat((herd.soldEwes || []).map(function (x) { return [x, 1]; })).forEach(function (z) {
        var x = z[0]; if (!x || seen[x.id] || (x.sex && !/^ewe/i.test(x.sex)) || !String(x.name || x.rEar || x.lEar || "").trim()) return; seen[x.id] = 1; ewes.push(eweOf(x, z[1]));
      });
      var roster = (of.roster || []).filter(function (r) { return r && r.id; }).map(function (r) { var x = Object.assign({}, r); delete x.lsync; return x; });
      var sales = (of.sales || []).filter(function (x) { return x && x.id; }).map(function (x) { return JSON.parse(JSON.stringify(x)); });
      if (!window.gscOfSave) throw new Error("Open Other Farms once, then try again.");
      window.gscOfSave(fid, function (x) {
        x.ewes = keepOwn(ewes, x.ewes, "ewe");
        x.roster = keepOwn(roster, x.roster, "roster");
        var oldLots = {}; (x.sales || []).forEach(function (sa) { oldLots[sa.id] = sa.lots || []; });
        x.sales = sales.map(function (sa) { sa.lots = keepOwn(sa.lots || [], oldLots[sa.id], "lot"); return sa; });
        var ys = (x.years || []).slice(); (of.years || []).concat(roster.map(function (r) { return r.year; })).forEach(function (y) { if (y && ys.indexOf(y) < 0) ys.push(y); }); x.years = ys;
        return x;
      });
      cfgSet(s.id, { lastOk: Date.now(), lastErr: "", needPass: false, counts: [ewes.length, roster.length, sales.reduce(function (a, x) { return a + (x.lots || []).length; }, 0)] });
    } catch (e) {
      var code = e && e.code || "", msg = /permission|unauth/i.test(code) ? s.name + " said no — the reader login or that app's Firebase rules need a look." : /network|unavailable/i.test(code) || navigator.onLine === false ? "Couldn't reach " + s.name + " — no signal?" : (e && e.message) || "Couldn't reach " + s.name + ".";
      cfgSet(s.id, { lastErr: msg, lastErrAt: Date.now(), needPass: /permission|unauth/i.test(code) || cfgOf(s.id).needPass });
    } finally { busy[s.id] = 0; ui(); }
  }
  function checkAll(force) { SRC.forEach(function (s) { if (!s.wf) check(s, force); }); }

  // ---------- v178: which app is this farm syncing from? Shown on the farm's own pages, with a fix if it's the wrong one ----------
  var PAT = { petry: /petry/i, stickley: /stickley/i, wallen: /wallen/i };
  function farmById(id) { return farms().filter(function (f) { return f.id === id; })[0] || null; }
  function rightSrc(fid) { var n = (farmById(fid) || {}).name || "", hit = SRC.filter(function (s) { return PAT[s.id].test(n); }); return hit.length === 1 ? hit[0] : null; }
  function switchSrc(fid) {
    var want = rightSrc(fid), f = farmById(fid); if (!want || !f) return;
    if (want.wf && !window.gscWf) return;
    var wrong = SRC.filter(function (s) { var c = cfgOf(s.id); return s.id !== want.id && c.on && c.farm === fid; }); if (!wrong.length) return;
    var homeOf = function (s) { return farms().filter(function (x) { var r = rightSrc(x.id); return r && r.id === s.id; })[0]; }, homes = wrong.filter(function (s) { return !s.wf; }).map(homeOf).filter(Boolean);
    if (!confirm("Switch " + f.name + " to the " + want.name + " app?\n\nThe Ewes, Roster lambs and Sale lots showing here now came from " + wrong.map(function (s) { return s.name; }).join(" and ") + ". They get replaced with the ones in the " + want.name + " app." + homes.map(function (x) { return " " + x.name + " gets its own app's lambs, ewes and sales the same way."; }).join("") + "\n\nA backup copy is saved on this device first. Your Notes, Results, Bucks and the logo stay.")) return;
    try { [fid].concat(homes.map(function (x) { return x.id; })).forEach(function (id) { localStorage.setItem(P + "backup:feedswitch:" + id + ":" + Date.now(), localStorage.getItem(P + "sheepwrld:of:" + id) || ""); }); }
    catch (e) { alert("Couldn't save the backup copy, so nothing was changed."); return; }
    wrong.forEach(function (s) {
      if (s.wf) { window.gscWf.off(); return; }
      var home = homeOf(s);
      cfgSet(s.id, home ? { on: true, farm: home.id, lastOk: 0, lastErr: "" } : { on: false });
      if (home) check(s, true);
    });
    if (want.wf) window.gscWf.on(fid); else { cfgSet(want.id, { on: true, farm: fid, lastOk: 0, lastErr: "" }); check(want, true); }
    if (box) box.__h = ""; ui();
  }
  function line() {
    var have = document.getElementById("gsc-feedline"), fid = curFarm(), te = document.querySelector(".gx-body .gx-tabs");
    var show = fid && te && !window.__gscShowman && /^of:(roster|ewes|sales)$/.test(String(window.__gscTab || "")), linked = show && srcForFarm(fid);
    if (!linked) { if (have) have.remove(); return; }
    var want = rightSrc(fid), bad = want && SRC.some(function (s) { var c = cfgOf(s.id); return s.id !== want.id && c.on && c.farm === fid; }), c = cfgOf(linked.id);
    if (!have) {
      have = document.createElement("div"); have.id = "gsc-feedline"; have.setAttribute("data-gsc-noview", "");
      have.addEventListener("click", function (e) { if (e.target.closest("button")) { e.preventDefault(); switchSrc(curFarm()); } });
    }
    if (have.parentNode !== te.parentNode || have.previousElementSibling !== te) te.parentNode.insertBefore(have, te.nextSibling);
    var h = bad ? "<b>This page is syncing from " + esc(linked.name) + ", not from " + esc(want.name) + '.</b><button type="button">Switch to the ' + esc(want.name) + " app</button>"
      : "Syncing from the " + esc(linked.name) + " app · " + (c.needPass ? "needs its passcode in this farm's Settings" : c.lastErr ? "last try didn't work: " + esc(c.lastErr) : "updated " + ago(c.lastOk));
    have.className = bad ? "bad" : ""; if (have.__h !== h) { have.innerHTML = h; have.__h = h; }
  }

  // ---------- Settings card on the farm's Settings tab ----------
  function farms() { var l = lsGet("sheepwrld:otherfarms"); return Array.isArray(l) ? l : []; }
  function curFarm() { return window.__gscOfId || null; }
  function onFarmSettings() { return String(window.__gscTab || "") === "of:settings" && !!curFarm(); }
  var box = null;
  function ui() {
    try { line(); } catch (e) {}
    var have = document.getElementById("gsc-clubfeed");
    if (!onFarmSettings()) { if (have) have.remove(); return; }
    var te = document.querySelector(".gx-body .gx-tabs"); if (!te) return;
    if (!have) {
      box = document.createElement("div"); box.id = "gsc-clubfeed"; box.setAttribute("data-gsc-noview", "");
      box.style.cssText = "background:#fff;border:1px solid #DDD8CC;border-radius:16px;padding:14px 16px;margin:0 0 14px;color:#1B1B1B;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif;box-sizing:border-box;max-width:100%";
      box.addEventListener("change", function (e) {
        var t = e.target; if (!t || t.id !== "gcf-src") return; var fid = curFarm(), v = t.value;
        var W = window.gscWf, ws = W ? W.st() : {}; wfErr = "";
        if (v === "wallen") {
          if (!W) { box.__h = ""; ui(); return; }
          var fm = farms().filter(function (f) { return f.id === fid; })[0] || {}, n = W.counts(fid) || [0, 0, 0], was = ws.on && ws.farm && ws.farm !== fid;
          if (!(ws.farm === fid && ws.loaded) && !confirm("Link " + (fm.name || "this farm") + " to the Wallen app?\n\nThe first update replaces this farm's Ewes (" + n[0] + "), Roster lambs (" + n[1] + ") and Sale lots (" + n[2] + ") with the ones in the Wallen app. Your My Notes and My Price on matching records stay, and so do Notes, Results, Bucks and the logo." + (was ? "\n\nThe feed moves here from the farm it's on now." : ""))) { box.__h = ""; ui(); return; }
          SRC.forEach(function (s) { if (!s.wf) { var c = cfgOf(s.id); if (c.farm === fid && c.on) cfgSet(s.id, { on: false }); } });
          W.on(fid); box.__h = ""; ui(); return;
        }
        if (ws.on && ws.farm === fid) W.off();
        SRC.forEach(function (s) { if (s.wf) return; var c = cfgOf(s.id); if (s.id === v) cfgSet(s.id, { on: true, farm: fid, lastOk: 0 }); else if (c.farm === fid && c.on) cfgSet(s.id, { on: false }); });
        box.__h = ""; ui(); if (v) check(srcById(v), true);
      });
      box.addEventListener("click", function (e) {
        var b = e.target.closest("button[data-a]"); if (!b) return; e.preventDefault();
        var s = srcById(b.getAttribute("data-s")); if (!s) return;
        if (b.getAttribute("data-a") === "now") { check(s, true); return; }
        if (b.getAttribute("data-a") === "pass") {
          var inp = box.querySelector("#gcf-pass"), pw = inp && inp.value; if (!pw) return; b.disabled = true; inp.blur();
          if (s.wf) { window.gscWf.unlock(pw.trim()).then(function () { wfErr = ""; box.__h = ""; ui(); }).catch(function () { wfErr = "That passcode didn't work for " + s.name + "."; box.__h = ""; ui(); }); return; }
          window.__fb.signInWithEmailAndPassword(app(s).auth, READER, pw).then(function () { cfgSet(s.id, { needPass: false, lastErr: "" }); box.__h = ""; check(s, true); })
            .catch(function () { cfgSet(s.id, { lastErr: "That passcode didn't work for " + s.name + "." }); box.__h = ""; ui(); });
        }
      });
    }
    var b2 = have || box;
    if (b2.parentNode !== te.parentNode) te.parentNode.insertBefore(b2, te.nextSibling);
    var fid = curFarm(), linked = srcForFarm(fid), c = linked ? cfgOf(linked.id) : {};
    var opts = '<option value="">Off — not linked</option>' + SRC.map(function (s) {
      var o = cfgOf(s.id), elsewhere = o.on && o.farm && o.farm !== fid, fn = elsewhere ? (farms().filter(function (f) { return f.id === o.farm; })[0] || {}).name : "";
      return '<option value="' + s.id + '"' + (linked && linked.id === s.id ? " selected" : "") + ">" + esc(s.name) + (elsewhere ? " (now on " + esc(fn || "another farm") + ")" : "") + "</option>"; }).join("");
    var h = '<div style="font-size:17px;font-weight:700;margin-bottom:4px">Club App Feed</div>' +
      '<div style="font-size:13px;color:#6B6457;margin-bottom:10px">Link this farm to one of your club apps. Its Ewes, Roster and Sales update here on their own (one way — nothing goes back, and they aren\'t told). My Notes and My Price are yours and stay.</div>' +
      '<select id="gcf-src" style="width:100%;max-width:100%;box-sizing:border-box;font-size:16px;padding:10px 12px;border:1px solid #DDD8CC;border-radius:10px;background:#fff">' + opts + "</select>";
    if (linked) {
      h += '<div style="font-size:13px;margin-top:10px;color:#1B1B1B">' + (busy[linked.id] || c.busy ? "Checking " + esc(linked.name) + "…" : "Updated from " + esc(linked.name) + " " + ago(c.lastOk)) +
        (c.counts ? ' · <span style="color:#6B6457">' + c.counts[0] + " ewes · " + c.counts[1] + " roster lambs · " + c.counts[2] + " sale lots</span>" : "") + "</div>";
      if (c.lastErr) h += '<div style="font-size:13px;margin-top:6px;color:#8C4A4A">' + esc(c.lastErr) + "</div>";
      if (c.needPass) h += '<div style="display:flex;gap:8px;margin-top:10px;flex-wrap:wrap"><input id="gcf-pass" type="password" autocomplete="off" placeholder="Reader passcode for ' + esc(linked.name) + '" style="flex:1;min-width:0;font-size:16px;padding:10px 12px;border:1px solid #DDD8CC;border-radius:10px"><button type="button" data-a="pass" data-s="' + linked.id + '" style="padding:10px 16px;border-radius:999px;border:0;background:linear-gradient(180deg,#E4CC96,#B8963F);color:#1B1B1B;font-weight:700">Unlock</button></div>';
      h += '<div style="margin-top:10px"><button type="button" data-a="now" data-s="' + linked.id + '" style="padding:9px 16px;border-radius:999px;border:1px solid #B8963F;background:#fff;color:#1B1B1B;font-weight:600">Check now</button>' +
        '<span style="font-size:12px;color:#6B6457;margin-left:10px">Updates on its own each time you open the app. ' + (linked.wf ? "Wallen\'s records are view-only here." : "Edits to their records here get replaced.") + '</span></div>';
    }
    if (b2.__h !== h && !(document.activeElement && document.activeElement.id === "gcf-pass" && b2.contains(document.activeElement))) { var keepPw = b2.querySelector && b2.querySelector("#gcf-pass"), pv = keepPw ? keepPw.value : ""; b2.innerHTML = h; b2.__h = h; var np = b2.querySelector("#gcf-pass"); if (np && pv) np.value = pv; }
  }

  // ---------- when it checks: app start, opening a linked farm, then every 5 minutes while open ----------
  var t = null, lastFarm = null;
  new MutationObserver(function () {
    if (t) return; t = setTimeout(function () {
      t = null; ui();
      var f = curFarm(); if (f !== lastFarm) { lastFarm = f; var s = f && srcForFarm(f); if (s) check(s, false); }
    }, 300);
  }).observe(document.documentElement, { childList: true, subtree: true });
  window.addEventListener("storage", function (e) { if (e.key === P + KEY) { if (box) box.__h = ""; ui(); } });
  // v163: every time the app opens (or comes back to the front), Petry, Stickley and Wallen all update together — no buttons
  function autoLink() {
    var fs = farms(), c = cfgAll(), pat = { petry: /petry/i, stickley: /stickley/i };
    SRC.forEach(function (s) { if (s.wf || c[s.id] && c[s.id].farm) return; var f = fs.filter(function (x) { return pat[s.id].test(x.name || ""); })[0]; if (f) cfgSet(s.id, { on: true, farm: f.id, lastOk: 0 }); });
  }
  if (window.gscWf) window.gscWf.sub(function () { setTimeout(ui, 0); });
  var lastOpen = 0, hiddenAt = 0;
  function onOpen() { lastOpen = Date.now(); try { autoLink(); } catch (e) {} checkAll(true); if (window.gscWfCheck) window.gscWfCheck(); }
  setTimeout(onOpen, 4000);
  document.addEventListener("visibilitychange", function () {
    if (document.visibilityState === "hidden") { hiddenAt = Date.now(); return; }
    if (hiddenAt && Date.now() - hiddenAt > 30000 && Date.now() - lastOpen > 30000) onOpen();
  });
})();
