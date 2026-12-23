/* 🤝 LAS VENTAS DEL DASHBOARD SALEN DEL PANEL DE PEDIDOS (23/12/2026; dueño: «debe coincidir»). Gemelo de `ventas_panel.py` (ahí está el porqué):
   lo que ese archivo hornea dos veces por día, esto lo vuelve a pedir AL ABRIR la página, así el dashboard y el panel dicen lo mismo a cualquier
   hora. El mismo archivo en los dos repos. Si el servidor no contesta, queda lo horneado. ⚠️ Al cambiarlo, subir su ?v= en panel_template.html. */
(function () {
  var URL_ = "https://script.google.com/macros/s/AKfycbw3IUxaRvdpvFJOzbuZ78CZIlZNWzMnKbdb91hD27vZfemnWs64fIOYs1-0SV0b8aYkQQ/exec", REC = "Ventas del panel sin cerrar en Kommo";
  var nn = function (s) { return String(s || "").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/\s+/g, " ").trim(); };
  var red = function (x) { return Math.floor(x + 0.5); }, r2 = function (x) { return Math.round(x * 100) / 100; };
  var dos = function (n) { return ("0" + n).slice(-2); }, num = function (x) { return x.toFixed(1).replace(/\.0$/, ""); };
  var antes = function (y, m) { return m > 1 ? y + "-" + dos(m - 1) : (y - 1) + "-12"; };
  var bsT = function (n) { return String(red(n)).replace(/\B(?=(\d{3})+(?!\d))/g, "."); };
  function de(M, marca, name) {
    var a = nn(name).split(" ").filter(Boolean), ks = Object.keys(M || {});
    for (var ex = 1; ex >= 0; ex--) for (var i = 0; i < ks.length; i++) {
      if (M[ks[i]].g !== marca) continue;
      var b = nn(ks[i]).split(" ");
      if (ex ? a.join(" ") === b.join(" ") : (a.length > 1 && (a.every(function (w) { return b.indexOf(w) >= 0; }) || b.every(function (w) { return a.indexOf(w) >= 0; })))) return M[ks[i]];
    }
    return null;
  }
  function suma(M, marca) {
    var o = { c: 0, bs: 0, p: 0, pbs: 0, sc: 0, sbs: 0 };
    Object.keys(M || {}).forEach(function (k) { if (M[k].g === marca) for (var q in o) o[q] = r2(o[q] + M[k][q]); });
    return o;
  }
  function aplicar(pd, T, marca) {
    var ym = pd.ym || "", M = T && T.m && T.m[ym]; if (!M) return false;
    var y = +ym.slice(0, 4), m = +ym.slice(5), P = T.m[antes(y, m)], curso = ym === T.ym, vacio = { c: 0, bs: 0, p: 0, pbs: 0, w: [0, 0, 0, 0, 0], wm: [0, 0, 0, 0, 0], sc: 0, sbs: 0 };
    pd.team.forEach(function (t) {
      var o = de(M, marca, t.name) || vacio;
      t.cierres = o.c; t.value = o.bs; t.pipeline = r2(o.bs + o.pbs); t.ticket = o.c ? red(o.bs / o.c) : 0; t.conv = t.leads ? red(o.c / t.leads * 1000) / 10 : 0;
      t.porEntregar = { n: o.p, bs: o.pbs }; delete t.panel; delete t.panelDoble;
      if (t.weekly) { t.weekly.c = o.w.slice(); t.weekly.m = o.wm.slice(); }
      if (P && Object.keys(P).length) {
        var q = de(P, marca, t.name) || vacio, v = t.prev || (t.prev = {});
        v.cierres = curso ? q.sc : q.c; v.value = curso ? q.sbs : q.bs; v.ticket = v.cierres ? red(v.value / v.cierres) : 0; v.cierresFull = q.c; v.valueFull = q.bs;
        if (t.weeklyPrev) { t.weeklyPrev.c = q.w.slice(); t.weeklyPrev.m = q.wm.slice(); }
      }
    });
    pd.team.sort(function (a, b) { return (b.cierres - a.cierres) || (b.leads - a.leads); });
    var S = suma(M, marca), G = pd.global;
    G.cierres = S.c; G.cerrado = S.bs; G.pipeline = r2(S.bs + S.pbs); G.ticket = S.c ? red(S.bs / S.c) : 0;
    pd.ventasHora = T.hora || ""; delete pd.panelSinFicha;
    var C = (pd.channels || []).filter(function (c) { return !c.panel; }), ya = 0, yaBs = 0, porV = {};
    C.forEach(function (c) { ya += c.cierres; yaBs += c.pipeline || 0; (c.byV || []).forEach(function (b) { porV[b.name] = (porV[b.name] || 0) + b.cierres; }); });
    if (S.c > ya) {
      var n = S.c - ya, bs = Math.max(0, r2(S.bs - yaBs));
      C.push({ ic: "🧾", name: REC, leads: 0, pct: 0, cierres: n, conv: 0, ticket: red(bs / n), pipeline: bs, cls: "carry", carry: true, panel: true,
        byV: pd.team.map(function (t) { return { name: t.name, leads: 0, cierres: t.cierres - (porV[t.name] || 0), pend: 0 }; }).filter(function (b) { return b.cierres > 0; }).sort(function (a, b) { return b.cierres - a.cierres; }) });
    }
    pd.channels = C;
    var A = (pd.alerts || []).filter(function (a) { return a.t.indexOf("la más baja del equipo") < 0 && a.t.indexOf("contadas dos veces") < 0 && a.t !== "Sin alertas críticas este mes"; });
    var w = null; pd.team.forEach(function (t) { if (t.leads >= 20 && !t.nuevo && (!w || t.conv < w.conv)) w = t; });
    if (w && w.conv < 4) A.unshift({ sev: "red", who: w.name, t: "Conversión " + num(w.conv) + "% — la más baja del equipo", d: w.cierres + " cierres sobre " + w.leads + " leads, bajo el umbral de 4%.", act: "Coaching + auditar cotizaciones." });
    if (!A.length) A.push({ sev: "green", who: "Equipo", t: "Sin alertas críticas este mes", d: "Los indicadores están dentro de rango.", act: "Mantener el ritmo de seguimiento." });
    pd.alerts = A; (pd.nav || []).forEach(function (x) { if (x.id === "alertas") x.badge = String(A.length); });
    anuncios(pd, T, marca, ym, S); historia(pd, T, marca);
    return true;
  }
  function anuncios(pd, T, marca, ym, S) {
    var A = pd.anuncios, a = (T.a || {})[ym]; if (!A || !a) return;
    var nom = A.nom || {}, I = {}, n = 0, bs = 0;
    A.items.forEach(function (x) { I[x.name] = x; x.ventas = 0; x.bs = 0; x.byV.forEach(function (b) { b.ventas = 0; }); });
    Object.keys(a).sort().forEach(function (ad) {
      var name = nom[ad] || "Anuncio nuevo …" + ad.slice(-8);
      Object.keys(a[ad]).sort().forEach(function (k) {
        var mk = T.m[ym][k]; if (!mk || mk.g !== marca) return;
        var x = I[name]; if (!x) { x = I[name] = { name: name, ads: 1, leads: 0, ventas: 0, bs: 0, conv: 0, byV: [] }; A.items.push(x); }
        var q = a[ad][k], uno = {}, t = mk.v; uno[k] = mk;
        x.ventas += q[0]; x.bs = r2(x.bs + q[1]); n += q[0]; bs = r2(bs + q[1]);
        for (var i = 0; i < pd.team.length; i++) if (de(uno, marca, pd.team[i].name)) { t = pd.team[i].name; break; }
        var b = x.byV.filter(function (z) { return z.name === t; })[0]; if (!b) { b = { name: t, leads: 0, ventas: 0 }; x.byV.push(b); }
        b.ventas += q[0];
      });
    });
    var txt = function (p, q) { return p < q ? -1 : (p > q ? 1 : 0); };
    A.items.forEach(function (x) { x.conv = x.leads ? red(x.ventas / x.leads * 1000) / 10 : 0; x.byV.sort(function (p, q) { return (q.ventas - p.ventas) || (q.leads - p.leads) || txt(p.name, q.name); }); });
    A.items.sort(function (p, q) { return (q.ventas - p.ventas) || (q.bs - p.bs) || (q.leads - p.leads) || txt(p.name, q.name); });
    A.ventas = S.c + S.p; A.bs = r2(S.bs + S.pbs); A.sin.ventas = A.ventas - n; A.sin.bs = r2(A.bs - bs);
  }
  function historia(pd, T, marca) {
    (pd.history || []).forEach(function (h) {
      var M = T.m[h.y + "-" + dos(h.m)], S = suma(M, marca); if (!M || !h.leads || !S.c) return;
      h.cierres = S.c; h.cerrado = S.bs; h.ticket = red(S.bs / S.c); h.conv = red(S.c / h.leads * 1000) / 10;
      Object.keys(h.team || {}).forEach(function (name) {
        var t = h.team[name], o = de(M, marca, name) || { c: 0, bs: 0 };
        t.cierres = o.c; t.value = o.bs; t.ticket = o.c ? red(o.bs / o.c) : 0; t.conv = t.leads ? red(o.c / t.leads * 1000) / 10 : 0;
      });
      if (h.now && h.prevSd) { var Pv = suma(T.m[antes(h.y, h.m)], marca), s = h.prevSd; s.cierres = Pv.sc; s.cerrado = Pv.sbs; s.conv = s.leads ? red(Pv.sc / s.leads * 1000) / 10 : 0; }
    });
  }
  /* El resumen de WhatsApp ya horneado, con los números de ahora. */
  function wsp(pd) {
    if (!pd.wsp) return;
    var G = pd.global, conv = G.leads ? num(red(G.cierres / G.leads * 1000) / 10) : "0", med = ["🥇", "🥈", "🥉"], h = pd.history || [], pm = h[h.length - 2];
    var rank = pd.team.slice().sort(function (a, b) { return (b.cierres - a.cierres) || (b.value - a.value); }).map(function (t, i) { return (t.cierres > 0 && med[i] || "•") + " " + t.name.split(" ")[0] + " (" + t.suc + "): " + t.cierres + " cierres · Bs " + bsT(t.value); }).join("\n");
    var meta = pd.team.reduce(function (s, t) { return s + (t.metaCierres || 0); }, 0);
    pd.wsp = pd.wsp.replace(/(\*Mes de [^\n]*? leads · )[^\n]*/, function (x, a) { return a + G.cierres + " cierres (" + conv + "%) · Bs " + bsT(G.cerrado) + " cerrado · pipeline Bs " + bsT(G.pipeline); })
      .replace(/(\*🏆 Ranking de cierres\*\n)[\s\S]*?(\n\n)/, function (x, a, b) { return a + rank + b; })
      .replace(/_Mes anterior \([^)]*\):[^\n]*/, function (x) { return pm ? "_Mes anterior (" + pm.label + "): " + pm.cierres + " cierres · Bs " + bsT(pm.cerrado) + " cerrado_" : x; })
      .replace(/(\*🎯 Meta del mes:\* )[^\n]*?( cierres — faltan )\d+/, function (x, a, b) { return a + meta + b + Math.max(0, meta - G.cierres); });
  }
  function vivo(marca, dibujar) {
    var pd = window.PANEL_DATA; if (!pd || !pd.ym) return Promise.resolve(false);
    var ab = typeof AbortController !== "undefined" ? new AbortController() : null; if (ab) setTimeout(function () { ab.abort(); }, 45000);
    return fetch(URL_ + "?_=" + Date.now(), { method: "POST", headers: { "Content-Type": "text/plain;charset=utf-8" }, body: JSON.stringify({ action: "ventasTablero" }), cache: "no-store", credentials: "omit", signal: ab ? ab.signal : undefined })
      .then(function (r) { return r.json(); }).then(function (T) {
        if (!T || !T.ok || !T.m || !aplicar(pd, T, marca)) return false;
        wsp(pd); dibujar(); return true;
      }).catch(function () { return false; });
  }
  window.ventasPanel = { aplicar: aplicar, vivo: vivo, wsp: wsp };
  if (typeof module !== "undefined") module.exports = window.ventasPanel;
})();
