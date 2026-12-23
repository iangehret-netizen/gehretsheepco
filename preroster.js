// preroster.js — v141 Show Lambs > PreRoster tab (owner only).
// Spec: project doc claude/sire-dropdown-preroster-spec.md
//
// A planning copy of the Roster for each year tab: every Roster exhibitor shows up here on
// its own (one way: nothing here ever goes back to the Roster or any other tab). For each
// exhibitor you type Number of Males and Number of Females; Number of Sheep adds itself up and
// one lamb card is made per sheep. Each card is named from breed + sex ("Hampshire Wether",
// numbered when the same breed + sex repeats) and has Breed, Budget, Help Finding (Yes/No +
// notes) and Likely Breeders. Exhibitors added here stay in PreRoster only.
// Data: sheepwrld:preroster = { [year]: { rows: { [exhibitorId]: {males, females, lambs:[...]}}, extra: [{id, name}] } }
(function () {
  "use strict";
  var KEY = "sheepwrld:preroster";
  function rid() { return Math.random().toString(36).slice(2, 10); }
  function clone(o) { return JSON.parse(JSON.stringify(o)); }
  function norm(s) { return String(s == null ? "" : s).trim().toLowerCase(); }
  function lsGet(k) { try { var v = localStorage.getItem("gsc:" + k); return v == null ? null : JSON.parse(v); } catch (e) { return null; } }
  function int(v) { var n = parseInt(v, 10); return isNaN(n) || n < 0 ? 0 : Math.min(n, 30); }

  // card names: "Hampshire Wether", numbered when the same breed + sex repeats for that exhibitor
  function lambNames(lambs) {
    var tot = {}, seen = {};
    lambs.forEach(function (l) { var k = norm(l.breed) + "|" + l.sex; tot[k] = (tot[k] || 0) + 1; });
    return lambs.map(function (l) {
      var k = norm(l.breed) + "|" + l.sex; seen[k] = (seen[k] || 0) + 1;
      var base = [String(l.breed || "").trim(), l.sex].filter(Boolean).join(" ");
      return tot[k] > 1 ? base + " " + seen[k] : base;
    });
  }
  function isBlank(l) { return !String(l.breed || "").trim() && !String(l.budget || "").trim() && !l.help && !String(l.helpNotes || "").trim() && !String(l.breeders || "").trim(); }

  // ---- PDF: one row per lamb, grouped under each exhibitor ----
  function money(v) { var s = String(v == null ? "" : v).trim(); if (!s) return ""; var n = parseFloat(s.replace(/[$,\s]/g, "")); return /^\$?[\d,]+(\.\d+)?$/.test(s.replace(/\s/g, "")) && isFinite(n) ? "$" + n.toLocaleString("en-US", { maximumFractionDigits: 2 }) : s; }
  function prPdf(year, people, rowsBy) {
    var go = function () {
      var J = window.jspdf && window.jspdf.jsPDF; if (!J) { alert("Couldn't open the PDF maker. Check your signal and try again."); return; }
      var doc = new J({ unit: "pt", format: "letter", orientation: "landscape" }), W = 792, H = 612, M = 36, y = M;
      var cols = [["Lamb", 120], ["Breed", 100], ["Budget", 70], ["Help Finding", 82], ["Help Notes", 178], ["Likely Breeders", 170]];
      var x0 = M + 0, xs = []; cols.reduce(function (x, c) { xs.push(x); return x + c[1]; }, x0);
      var page = function () { doc.addPage(); y = M; head(); };
      var head = function () {
        doc.setFillColor(27, 27, 27); doc.rect(M, y, W - 2 * M, 22, "F"); doc.setTextColor(228, 204, 150); doc.setFont("helvetica", "bold"); doc.setFontSize(9);
        cols.forEach(function (c, i) { doc.text(c[0].toUpperCase(), xs[i] + 6, y + 14); }); y += 26; doc.setTextColor(27, 27, 27);
      };
      doc.setFont("helvetica", "bold"); doc.setFontSize(18); doc.setTextColor(27, 27, 27); doc.text("PreRoster " + year, M, y + 14);
      doc.setFont("helvetica", "normal"); doc.setFontSize(9); doc.setTextColor(107, 100, 87); doc.text("Gehret Sheep Co · printed " + new Date().toLocaleDateString(), W - M, y + 14, { align: "right" }); y += 30;
      head();
      people.forEach(function (e) {
        var r = rowsBy[e.id] || {}, lam = r.lambs || [], names = lambNames(lam), m = lam.filter(function (l) { return l.sex !== "Ewe"; }).length;
        if (y + 40 > H - M) page();
        doc.setFillColor(243, 238, 226); doc.rect(M, y, W - 2 * M, 20, "F");
        doc.setFont("helvetica", "bold"); doc.setFontSize(11); doc.setTextColor(27, 27, 27); doc.text(e.name + (e.sub && e.sub !== "PreRoster only" ? "  ·  " + e.sub : ""), M + 6, y + 14);
        doc.setFont("helvetica", "normal"); doc.setFontSize(9.5);
        var right = lam.length + (lam.length === 1 ? " sheep" : " sheep") + " (" + m + " wether" + (m === 1 ? "" : "s") + ", " + (lam.length - m) + " ewe" + (lam.length - m === 1 ? "" : "s") + ")" + (String(r.budget || "").trim() ? "   ·   Total budget " + money(r.budget) : "");
        doc.text(right, W - M - 6, y + 14, { align: "right" }); y += 22;
        if (!lam.length) { doc.setTextColor(107, 100, 87); doc.text("No lambs listed yet.", xs[0] + 6, y + 11); doc.setTextColor(27, 27, 27); y += 18; return; }
        lam.forEach(function (l, i) {
          var cells = [names[i] || l.sex, l.breed || "", money(l.budget), l.help === true ? "Yes" : l.help === false ? "No" : "", l.helpNotes || "", l.breeders || ""];
          var wrapped = cells.map(function (t, j) { return doc.splitTextToSize(String(t), cols[j][1] - 10); });
          var lines = Math.max.apply(null, wrapped.map(function (w) { return w.length || 1; })), rh = 8 + lines * 11;
          if (y + rh > H - M) page();
          wrapped.forEach(function (w, j) { doc.text(w, xs[j] + 6, y + 12); });
          doc.setDrawColor(230, 222, 203); doc.line(M, y + rh, W - M, y + rh); y += rh + 2;
        });
        y += 6;
      });
      doc.save("PreRoster " + String(year).replace(/[^A-Za-z0-9 ]/g, "") + ".pdf");
    };
    if (window.jspdf) go(); else if (window.gscLoadPdf) window.gscLoadPdf().then(go, function () { alert("Couldn't open the PDF maker. Check your signal and try again."); }); else alert("PDF isn't available here.");
  }

  var prev = window.gscAdditions;
  window.gscAdditions = function (K) {
    var out = prev ? prev(K) : {};
    var ge = K.ge, h = K.h, GOLD = K.gold || "#B8963F", LINE = K.line || "#D9C089", INK = K.ink || "#1B1B1B", CREAM = K.cream || "#FAF8F3";
    var Gn = K.Gn, mn = K.mn, tt = K.tt, Re = K.Re, note = K.gxNote;
    var useState = ge.useState;
    var SOFT = "#6B6457";
    var LBL = { fontSize: 10, textTransform: "uppercase", letterSpacing: ".05em", color: GOLD, fontWeight: 600, marginBottom: 3 };
    function field(label, el, st) { return h("div", { style: Object.assign({ minWidth: 0 }, st || {}) }, h("div", { style: LBL }, label), el); }
    function chip(label, on, onClick) {
      return h("button", { type: "button", onClick: onClick, style: { border: "1px solid " + (on ? GOLD : "#DDD8CC"), background: on ? LINE : "#FFFFFF", color: INK, borderRadius: 999, padding: "4px 14px", fontSize: 13, fontWeight: 600 } }, label);
    }

    // ••• pill that opens a small menu
    function Dots(p) {
      var s = useState(false), open = s[0], setOpen = s[1];
      ge.useEffect(function () {
        if (!open) return;
        var f = function () { setOpen(false); };
        document.addEventListener("click", f);
        return function () { document.removeEventListener("click", f); };
      }, [open]);
      return h("div", { style: { position: "relative", flexShrink: 0 } },
        h("button", { type: "button", className: "gsc-prdots", "aria-label": "More", onClick: function (e) { e.stopPropagation(); setOpen(!open); }, style: { border: "1px solid #DDD8CC", background: "#fff", borderRadius: 999, padding: "1px 10px", fontWeight: 800, color: INK, letterSpacing: 1, lineHeight: "20px" } }, "•••"),
        open ? h("div", { style: { position: "absolute", right: 0, top: "calc(100% + 4px)", background: "#fff", border: "1px solid #E6DECB", borderRadius: 10, boxShadow: "0 8px 22px rgba(0,0,0,.14)", zIndex: 50, minWidth: 170, overflow: "hidden" } },
          p.items.map(function (it, i) {
            return h("button", { key: i, type: "button", "data-gsc-noconfirm": "1", onClick: function (e) { e.stopPropagation(); setOpen(false); it[1](); }, style: { display: "block", width: "100%", textAlign: "left", padding: "9px 12px", border: "none", borderTop: i ? "1px solid #F1ECE1" : "none", background: "#fff", color: it[2] ? "#8C4A4A" : INK, fontSize: 14, fontWeight: 600 } }, it[0]);
          })) : null);
    }

    function LambCard(p) {
      var l = p.lamb, set = p.set;
      var inp = function (k, ph, extra) { return h(Re, Object.assign({ value: l[k] || "", placeholder: ph || "", onChange: function (e) { var o = {}; o[k] = e.target.value; set(o); } }, extra || {})); };
      return h("div", { style: { background: "#fff", border: "1px solid #E6DECB", borderLeft: "3px solid " + (l.sex === "Ewe" ? "#C9A0A0" : GOLD), borderRadius: 10, padding: "10px 12px", minWidth: 0 } },
        h("div", { style: { fontWeight: 700, fontSize: 15, color: INK, marginBottom: 8, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" } }, p.name || l.sex),
        h("div", { style: { display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8 } },
          field("Breed", inp("breed", "e.g. Hampshire")),
          field("Budget", inp("budget", "$", { inputMode: "decimal" })),
          field("Help Finding", h("div", { style: { display: "flex", gap: 6 } }, chip("Yes", l.help === true, function () { set({ help: l.help === true ? null : true }); }), chip("No", l.help === false, function () { set({ help: l.help === false ? null : false }); })), { gridColumn: "1 / -1" }),
          field("Help Finding Notes", inp("helpNotes", "e.g. wants a fall-born, call by May"), { gridColumn: "1 / -1" }),
          field("Likely Breeders", inp("breeders", "e.g. Wallen, Petry"), { gridColumn: "1 / -1" })));
    }

    function PreRoster(p) {
      var all = K.useGx(K.GXK.preroster || KEY, null) || lsGet(KEY) || {};
      var year = String(p.year || ""), yd = all[year] || {}, rowsBy = yd.rows || {}, extra = yd.extra || [];
      var ns = useState(""), newName = ns[0], setNewName = ns[1];
      var ad = useState(false), adding = ad[0], setAdding = ad[1];
      var ed = useState(null), editing = ed[0], setEditing = ed[1];
      var sv = useState(null), sel = sv[0], setSel = sv[1];
      var ov = useState(null), openL = ov[0], setOpenL = ov[1];   // v157: lamb open in the edit sheet   // v153: list of exhibitors; tap one to open their card

      function save(fn) {
        var a = clone(K.gxGet(K.GXK.preroster || KEY, null) || lsGet(KEY) || {});
        a[year] = a[year] || {}; a[year].rows = a[year].rows || {}; a[year].extra = a[year].extra || [];
        fn(a[year]); K.gxSet(K.GXK.preroster || KEY, a);
      }
      function rowOf(y, id) { return y.rows[id] = y.rows[id] || { males: 0, females: 0, lambs: [] }; }
      function setCount(id, sex, n) {
        var r0 = rowsBy[id] || { lambs: [] }, mine = (r0.lambs || []).filter(function (l) { return l.sex === sex; });
        if (n < mine.length) {
          var drop = mine.length - n, filled = mine.slice(-drop).filter(function (l) { return !isBlank(l); }).length;
          if (filled && !confirm("Remove " + drop + " " + sex + " card" + (drop > 1 ? "s" : "") + "? Blank cards go first, but some info you typed will be lost.")) return;
        }
        save(function (y) {
          var r = rowOf(y, id), lam = r.lambs || [];
          var cnt = lam.filter(function (l) { return l.sex === sex; }).length;
          if (n > cnt) { for (var i = cnt; i < n; i++) lam.push({ id: rid(), sex: sex, breed: "", budget: "", help: null, helpNotes: "", breeders: "" }); }
          else if (n < cnt) {
            var rm = cnt - n;
            // take blank cards off first, then the last ones
            for (var j = lam.length - 1; j >= 0 && rm > 0; j--) if (lam[j].sex === sex && isBlank(lam[j])) { lam.splice(j, 1); rm--; }
            for (var k = lam.length - 1; k >= 0 && rm > 0; k--) if (lam[k].sex === sex) { lam.splice(k, 1); rm--; }
          }
          r.lambs = lam; r[sex === "Wether" ? "males" : "females"] = n;
        });
      }
      function setBudget(id, v) { save(function (y) { rowOf(y, id).budget = v; }); }
      function setLamb(id, lid, patch) { save(function (y) { var r = rowOf(y, id); r.lambs = (r.lambs || []).map(function (l) { return l.id === lid ? Object.assign({}, l, patch) : l; }); }); }
      function clearRow(id) { if (!confirm("Clear this exhibitor's PreRoster counts and lamb cards?")) return; save(function (y) { delete y.rows[id]; }); }
      function addExtra() { var n = newName.trim(); if (!n) return; save(function (y) { y.extra.push({ id: "pr-" + rid(), name: n }); }); setNewName(""); setAdding(false); }
      function renameExtra(id, n) { save(function (y) { y.extra = y.extra.map(function (x) { return x.id === id ? Object.assign({}, x, { name: n }) : x; }); }); }
      function delExtra(id) { if (!confirm("Delete this PreRoster exhibitor and their lamb cards?")) return; save(function (y) { y.extra = y.extra.filter(function (x) { return x.id !== id; }); delete y.rows[id]; }); }

      var people = (p.exhibitors || []).filter(function (e) { return e && e.id != null; }).map(function (e) { return { id: String(e.id), name: e.name || "Unnamed", sub: [e.age && "Age " + e.age, e.county].filter(Boolean).join(" · "), roster: true }; })
        .concat(extra.map(function (x) { return { id: x.id, name: x.name || "Unnamed", sub: "PreRoster only", roster: false }; }));
      var totM = 0, totF = 0;
      people.forEach(function (e) { var r = rowsBy[e.id] || {}; (r.lambs || []).forEach(function (l) { if (l.sex === "Ewe") totF++; else totM++; }); });

      var BIGIN = { display: "block", width: "100%", boxSizing: "border-box", border: 0, outline: "none", background: "transparent", padding: 0, marginTop: 2, fontSize: 24, fontWeight: 800, color: INK, fontFamily: "inherit" };
      var tileIn = function (k, s, el) { return h("label", { key: k, className: "gsc-prtile", style: { display: "block", background: "#fff", border: "1.5px solid #D9C089", borderRadius: 16, padding: "10px 12px", minWidth: 0, cursor: "text" } }, h("div", { style: { fontSize: 10.5, letterSpacing: ".12em", textTransform: "uppercase", color: "#8A6D27", fontWeight: 700 } }, k), el, h("div", { style: { fontSize: 12, color: SOFT } }, s)); };
      var helpN = people.filter(function (e) { return ((rowsBy[e.id] || {}).lambs || []).some(function (l) { return l.help === true; }); }).length;
      var selP = sel ? people.filter(function (e) { return e.id === sel; })[0] : null;
      var TILE = { background: "#fff", border: "1.5px solid #D9C089", borderRadius: 16, padding: "10px 12px", minWidth: 0 };
      var tile = function (k, v, s) { return h("div", { key: k, style: TILE }, h("div", { style: { fontSize: 10.5, letterSpacing: ".12em", textTransform: "uppercase", color: "#8A6D27", fontWeight: 700 } }, k), h("div", { style: { fontSize: 22, fontWeight: 800, color: INK, marginTop: 2 } }, v), h("div", { style: { fontSize: 12, color: SOFT } }, s)); };
      var listView = h("div", null,
        h("div", { style: { display: "grid", gridTemplateColumns: "repeat(2, minmax(0, 1fr))", gap: 10, marginBottom: 14 } },
          tile("Sheep planned", totM + totF, totM + " wether" + (totM === 1 ? "" : "s") + " · " + totF + " ewe" + (totF === 1 ? "" : "s")),
          tile("Exhibitors", people.length, helpN ? helpN + " need" + (helpN === 1 ? "s" : "") + " help finding" : "none need help finding")),
        h("div", { style: { fontSize: 11, letterSpacing: ".14em", textTransform: "uppercase", color: GOLD, fontWeight: 800, margin: "0 2px 8px" } }, "Exhibitors · tap one to open"),
        h("div", { style: { background: "#fff", border: "1.5px solid #D9C089", borderRadius: 16, padding: "0 14px" } },
          people.map(function (e, i) {
            var r = rowsBy[e.id] || {}, lam = r.lambs || [], m = lam.filter(function (l) { return l.sex !== "Ewe"; }).length, f = lam.length - m;
            var help = lam.some(function (l) { return l.help === true; }), bud = String(r.budget || "").trim();
            return h("div", { key: "pl-" + e.id, role: "button", tabIndex: 0, onClick: function () { setSel(e.id); try { window.scrollTo(0, 0); } catch (x) {} }, style: { display: "flex", justifyContent: "space-between", alignItems: "center", gap: 10, padding: "12px 0", borderTop: i ? "1px solid #EFE7D6" : "none", cursor: "pointer" } },
              h("div", { style: { minWidth: 0 } }, h("div", { style: { fontWeight: 700, fontSize: 15, color: INK, overflowWrap: "anywhere" } }, e.name, help ? h("span", { className: "gsc-prhelp", style: { marginLeft: 8, fontSize: 11, fontWeight: 700, color: "#8A6D27", border: "1px solid #D9C089", background: "#F6EEDB", borderRadius: 999, padding: "1px 8px", verticalAlign: "2px" } }, "Help") : null),
                e.sub ? h("div", { style: { fontSize: 12, color: SOFT } }, e.sub) : null),
              h("div", { style: { fontSize: 13, color: SOFT, textAlign: "right", whiteSpace: "nowrap", flexShrink: 0 } }, lam.length + " · " + m + "W " + f + "E" + (bud ? " · " + money(bud) : "") + "  ›"));
          })));
      return h("div", { className: "space-y-6 pb-16" },
        selP ? h("button", { type: "button", onClick: function () { setSel(null); }, style: { background: "none", border: 0, color: GOLD, fontWeight: 700, fontSize: 14, padding: "2px 0", cursor: "pointer" } }, "← All exhibitors") : null,
        selP ? null : h(Gn, null,
          h("div", { style: { display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap", marginBottom: 6 } },
            h("div", { style: { flex: 1, minWidth: 0 } }, h(mn, null, "PreRoster (" + people.length + ")")),
            h(tt, { variant: "outline", onClick: function () { prPdf(year, people, rowsBy); } }, "PDF"),
            adding ? null : h(tt, { onClick: function () { setAdding(true); } }, "+ Add Exhibitor")),
          note("Planning list for " + year + ". Exhibitors from the Roster show up here on their own. Nothing here changes the Roster or any other tab."),
          adding ? h("div", { style: { display: "flex", gap: 8, marginTop: 10, flexWrap: "wrap", alignItems: "flex-end" } },
            field("Exhibitor name (PreRoster only)", h(Re, { autoFocus: true, value: newName, onChange: function (e) { setNewName(e.target.value); }, onKeyDown: function (e) { if (e.key === "Enter") addExtra(); } }), { flex: "1 1 200px" }),
            h(tt, { variant: "outline", onClick: function () { setAdding(false); setNewName(""); } }, "Cancel"),
            h(tt, { onClick: addExtra }, "Add")) : null),
        people.length ? null : h(Gn, null, h("div", { style: { color: SOFT, padding: "6px 0" } }, "No exhibitors yet. Add them on the Roster tab, or tap + Add Exhibitor for a PreRoster-only one.")),
        !selP && people.length ? listView : null,
        (selP ? [selP] : []).map(function (e) {
          var r = rowsBy[e.id] || {}, lam = r.lambs || [], names = lambNames(lam);
          var m = lam.filter(function (l) { return l.sex !== "Ewe"; }).length, f = lam.length - m;
          var menu = e.roster ? [["Clear counts & cards", function () { clearRow(e.id); }, 1]]
            : [["Rename", function () { setEditing(e.id); }], ["Delete", function () { delExtra(e.id); }, 1]];
          return h(Gn, { key: "pr-" + e.id },
            h("div", { style: { display: "flex", alignItems: "flex-start", gap: 8 } },
              h("div", { style: { flex: 1, minWidth: 0 } },
                editing === e.id ? h(Re, { autoFocus: true, defaultValue: e.name, onBlur: function (ev) { var n = ev.target.value.trim(); if (n) renameExtra(e.id, n); setEditing(null); }, onKeyDown: function (ev) { if (ev.key === "Enter") ev.target.blur(); } })
                  : h("div", { style: { fontWeight: 700, fontSize: 16, color: INK, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" } }, e.name),
                e.sub ? h("div", { style: { fontSize: 12, color: SOFT } }, e.sub) : null),
              h(Dots, { items: menu })),
            // v157 (mockup P1): tiles you can type in, then one short row per lamb
            h("div", { style: { display: "grid", gridTemplateColumns: "repeat(2, minmax(0, 1fr))", gap: 10, marginTop: 12 } },
              tileIn("Males", "wethers", h("input", { type: "number", inputMode: "numeric", min: 0, value: m || "", placeholder: "0", "aria-label": "Number of males", style: BIGIN, onChange: function (ev) { setCount(e.id, "Wether", int(ev.target.value)); } })),
              tileIn("Females", "ewes", h("input", { type: "number", inputMode: "numeric", min: 0, value: f || "", placeholder: "0", "aria-label": "Number of females", style: BIGIN, onChange: function (ev) { setCount(e.id, "Ewe", int(ev.target.value)); } })),
              tileIn("Sheep", "planned", h("div", { style: BIGIN }, String(lam.length))),
              tileIn("Total budget", "typed, not added up", h("input", { inputMode: "decimal", value: r.budget || "", placeholder: "$", "aria-label": "Total budget", style: BIGIN, onChange: function (ev) { setBudget(e.id, ev.target.value); } }))),
            h("div", { style: { fontSize: 11, letterSpacing: ".14em", textTransform: "uppercase", color: GOLD, fontWeight: 800, margin: "16px 2px 8px" } }, lam.length ? "Lambs · tap one to edit" : "Lambs"),
            lam.length ? h("div", { style: { background: "#fff", border: "1.5px solid #D9C089", borderRadius: 16, padding: "0 14px" } },
              lam.map(function (l, i) {
                var bits = [String(l.budget || "").trim() ? money(l.budget) : "", l.help === true ? "Help: Yes" : l.help === false ? "Help: No" : "", String(l.helpNotes || "").trim()].filter(Boolean);
                return h("div", { key: "prl-" + l.id, role: "button", tabIndex: 0, onClick: function () { setOpenL(l.id); }, style: { display: "flex", justifyContent: "space-between", alignItems: "center", gap: 10, padding: "12px 0", borderTop: i ? "1px solid #EFE7D6" : "none", cursor: "pointer" } },
                  h("div", { style: { fontWeight: 700, fontSize: 14.5, color: INK, minWidth: 0, overflowWrap: "anywhere" } }, names[i] || l.sex),
                  h("div", { style: { fontSize: 13, color: SOFT, textAlign: "right", minWidth: 0, overflowWrap: "anywhere" } }, (bits.length ? bits.join(" · ") : "No info yet") + "  ›"));
              })) : h("div", { style: { color: SOFT, fontSize: 13, padding: "4px 2px" } }, "Type the number of males and females above and a row shows up for each lamb."),
            (function () {
              var idx = -1; lam.forEach(function (l, i) { if (l.id === openL) idx = i; });
              if (idx < 0) return null;
              var l = lam[idx], set = function (patch) { setLamb(e.id, l.id, patch); };
              var inp = function (k, ph, extra) { return h(Re, Object.assign({ value: l[k] || "", placeholder: ph || "", onChange: function (ev) { var o = {}; o[k] = ev.target.value; set(o); } }, extra || {})); };
              return h("div", { onClick: function (ev) { if (ev.target === ev.currentTarget) setOpenL(null); }, style: { position: "fixed", inset: 0, zIndex: 9995, background: "rgba(0,0,0,.55)", display: "flex", alignItems: "flex-end", justifyContent: "center" } },
                h("div", { role: "dialog", "aria-label": names[idx], style: { background: "#fff", width: "100%", maxWidth: 560, borderRadius: "22px 22px 0 0", padding: "10px 18px calc(24px + env(safe-area-inset-bottom))", maxHeight: "88vh", overflowY: "auto", boxSizing: "border-box", display: "flex", flexDirection: "column", gap: 12 } },
                  h("div", { style: { width: 40, height: 4, borderRadius: 4, background: "#D9D2C2", margin: "0 auto" } }),
                  h("div", { style: { display: "flex", justifyContent: "space-between", alignItems: "center", gap: 10 } },
                    h("div", { style: { fontWeight: 800, fontSize: 20, color: INK, minWidth: 0, overflowWrap: "anywhere" } }, names[idx] || l.sex),
                    lam.length > 1 ? h("button", { type: "button", onClick: function () { setOpenL(lam[(idx + 1) % lam.length].id); }, style: { background: "none", border: 0, color: SOFT, fontSize: 13, fontWeight: 600, whiteSpace: "nowrap" } }, (idx + 1) + " of " + lam.length + " ›") : null),
                  h("div", { style: { display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10 } },
                    field("Breed", inp("breed", "e.g. Hampshire")),
                    field("Budget", inp("budget", "$", { inputMode: "decimal" })),
                    field("Help Finding", h("div", { style: { display: "flex", gap: 6 } }, chip("Yes", l.help === true, function () { set({ help: l.help === true ? null : true }); }), chip("No", l.help === false, function () { set({ help: l.help === false ? null : false }); })), { gridColumn: "1 / -1" }),
                    field("Help Finding Notes", inp("helpNotes", "e.g. wants a fall-born, call by May"), { gridColumn: "1 / -1" }),
                    field("Likely Breeders", inp("breeders", "e.g. Wallen, Petry"), { gridColumn: "1 / -1" })),
                  h("button", { type: "button", onClick: function () { var a = document.activeElement; if (a && a.blur) a.blur(); setOpenL(null); }, style: { minHeight: 46, border: 0, borderRadius: 999, background: "linear-gradient(180deg,#E4CC96,#B8963F)", fontWeight: 800, fontSize: 16, color: INK, fontFamily: "inherit", boxShadow: "0 1px 3px rgba(0,0,0,.25)" } }, "Save")));
            })());
        }));
    }

    out.PreRoster = PreRoster;
    return out;
  };
})();
