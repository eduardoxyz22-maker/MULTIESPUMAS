# -*- coding: utf-8 -*-
"""🤝 LAS VENTAS DEL DASHBOARD SALEN DEL PANEL DE PEDIDOS (23/12/2026; dueño: «en el panel facturado no coincide con el dashboard y habíamos
quedado que debe coincidir»). El MISMO archivo está en los dos repos (MULTIESPUMAS y MULTIESPUMAS-VISCARRA), con su gemelo `ventas-panel.js`
(que vuelve a pedir los números al abrir la página): un cambio va en los cuatro lugares. `tests/test_ventas_panel.js` compara los dos.
 · De acá salen cierres, montos, ticket, conversión, semanas y pipeline (= vendido: cerrado + por entregar), de este mes y de los anteriores.
   De Kommo quedan los leads, las etapas y las respuestas. La cuenta la hace UN lugar: `tabVentas_` del .gs (acción `ventasTablero`, sin clave:
   solo totales por vendedor), la misma de «✅ Entregado o facturado / ⏳ Pendiente» de Proyección.
 · Los canales son de Kommo: lo que el panel vendió y Kommo no tiene cerrado va en su renglón («rec»), para que sumen.
 · Sin respuesta del servidor, `pd` queda como estaba (lo de Kommo) y se dice."""
import json, os, re, time, unicodedata, urllib.request

URL = "https://script.google.com/macros/s/AKfycbw3IUxaRvdpvFJOzbuZ78CZIlZNWzMnKbdb91hD27vZfemnWs64fIOYs1-0SV0b8aYkQQ/exec"
MES = ["", "Ene", "Feb", "Mar", "Abr", "May", "Jun", "Jul", "Ago", "Sep", "Oct", "Nov", "Dic"]
REC = "Ventas del panel sin cerrar en Kommo"


def pedir(url=None):
    if os.environ.get("VENTAS_PANEL") == "0":      # las pruebas de lo de Kommo
        return None
    for i in range(3):
        try:
            req = urllib.request.Request((url or URL) + "?_=%d" % int(time.time() * 1000), data=json.dumps({"action": "ventasTablero"}).encode(),
                                         headers={"Content-Type": "text/plain;charset=utf-8"})
            with urllib.request.urlopen(req, timeout=75) as r:
                T = json.loads(r.read().decode("utf-8"))
            if T.get("ok") and isinstance(T.get("m"), dict) and "pedidos" not in T:
                return T
        except Exception:
            pass
        time.sleep(4)
    return None


def _nn(s):
    return re.sub(r"\s+", " ", "".join(c for c in unicodedata.normalize("NFD", str(s or "").lower()) if unicodedata.category(c) != "Mn")).strip()


def _de(M, marca, name):
    """La del panel para un nombre de Kommo: el mismo, o uno con todas las palabras del otro («Juan Pablo» = «Juan Pablo Paredes»)."""
    a = [w for w in _nn(name).split(" ") if w]
    for exacto in (True, False):
        for k in M or {}:
            if M[k]["g"] != marca:
                continue
            b = _nn(k).split(" ")
            if (a == b) if exacto else (len(a) > 1 and (all(w in b for w in a) or all(w in a for w in b))):
                return M[k]
    return None


def _red(x):
    return int(x + 0.5)


def _suma(M, marca):
    o = {"c": 0, "bs": 0.0, "p": 0, "pbs": 0.0, "sc": 0, "sbs": 0.0}
    for k in M or {}:
        if M[k]["g"] == marca:
            for q in o:
                o[q] = round(o[q] + M[k][q], 2)
    return o


def aplicar(pd, T, marca):
    """Pone en `pd` las ventas del panel. False = no había con qué (queda como estaba). Se puede aplicar dos veces."""
    ym = pd.get("ym") or ""
    M = (T or {}).get("m", {}).get(ym) if T else None
    if not M:
        return False
    y, m = int(ym[:4]), int(ym[5:])
    yp = "%d-%02d" % ((y, m - 1) if m > 1 else (y - 1, 12))
    P, curso = T["m"].get(yp) or {}, ym == T.get("ym")
    vacio = {"c": 0, "bs": 0, "p": 0, "pbs": 0, "w": [0] * 5, "wm": [0] * 5, "sc": 0, "sbs": 0}
    for t in pd["team"]:
        o = _de(M, marca, t["name"]) or vacio
        t["cierres"], t["value"], t["pipeline"] = o["c"], o["bs"], round(o["bs"] + o["pbs"], 2)
        t["ticket"] = _red(o["bs"] / o["c"]) if o["c"] else 0
        t["conv"] = _red(o["c"] / t["leads"] * 1000) / 10 if t["leads"] else 0
        t["porEntregar"] = {"n": o["p"], "bs": o["pbs"]}
        t.pop("panel", None); t.pop("panelDoble", None)
        if t.get("weekly"):
            t["weekly"]["c"], t["weekly"]["m"] = list(o["w"]), list(o["wm"])
        if P:
            q = _de(P, marca, t["name"]) or vacio
            v = t.setdefault("prev", {})
            v["cierres"], v["value"] = (q["sc"], q["sbs"]) if curso else (q["c"], q["bs"])
            v["ticket"] = _red(v["value"] / v["cierres"]) if v["cierres"] else 0
            v["cierresFull"], v["valueFull"] = q["c"], q["bs"]
            if t.get("weeklyPrev"):
                t["weeklyPrev"]["c"], t["weeklyPrev"]["m"] = list(q["w"]), list(q["wm"])
    pd["team"].sort(key=lambda t: (-t["cierres"], -t["leads"]))
    S, G = _suma(M, marca), pd["global"]
    G["cierres"], G["cerrado"], G["pipeline"] = S["c"], S["bs"], round(S["bs"] + S["pbs"], 2)
    G["ticket"] = _red(S["bs"] / S["c"]) if S["c"] else 0
    pd["ventasHora"] = T.get("hora") or ""
    pd.pop("panelSinFicha", None)
    # canales: lo de Kommo + el renglón que falta para llegar a lo del panel
    C = [c for c in pd.get("channels") or [] if not c.get("panel")]
    ya, porV = sum(c["cierres"] for c in C), {}
    yaBs = sum(c.get("pipeline") or 0 for c in C)
    for c in C:
        for b in c.get("byV") or []:
            porV[b["name"]] = porV.get(b["name"], 0) + b["cierres"]
    if S["c"] > ya:
        n, bs = S["c"] - ya, max(0, round(S["bs"] - yaBs, 2))
        byV = [{"name": t["name"], "leads": 0, "cierres": t["cierres"] - porV.get(t["name"], 0), "pend": 0} for t in pd["team"]]
        C.append({"ic": "🧾", "name": REC, "leads": 0, "pct": 0, "cierres": n, "conv": 0, "ticket": _red(bs / n), "pipeline": bs, "cls": "carry",
                  "carry": True, "panel": True, "byV": sorted([b for b in byV if b["cierres"] > 0], key=lambda b: -b["cierres"])})
    pd["channels"] = C
    # la alerta de conversión, con los números de ahora; la de «dos veces» ya no aplica (se cuenta una sola vez, del panel)
    A = [a for a in pd.get("alerts") or [] if "la más baja del equipo" not in a["t"] and "contadas dos veces" not in a["t"] and a["t"] != "Sin alertas críticas este mes"]
    W = [t for t in pd["team"] if t["leads"] >= 20 and not t.get("nuevo")]
    if W:
        w = min(W, key=lambda t: t["conv"])
        if w["conv"] < 4:
            A.insert(0, {"sev": "red", "who": w["name"], "t": "Conversión %s%% — la más baja del equipo" % _num(w["conv"]),
                         "d": "%d cierres sobre %d leads, bajo el umbral de 4%%." % (w["cierres"], w["leads"]), "act": "Coaching + auditar cotizaciones."})
    if not A:
        A.append({"sev": "green", "who": "Equipo", "t": "Sin alertas críticas este mes", "d": "Los indicadores están dentro de rango.", "act": "Mantener el ritmo de seguimiento."})
    pd["alerts"] = A
    for n in pd.get("nav") or []:
        if n["id"] == "alertas":
            n["badge"] = str(len(A))
    _anuncios(pd, T, marca, ym, S)
    _historia(pd, T, marca)
    return True


def _num(x):
    return ("%.1f" % x).rstrip("0").rstrip(".")


def _anuncios(pd, T, marca, ym, S):
    """La tarjeta de anuncios (Sueña): las ventas del mes del panel (cerradas y por entregar), como «Anuncios» de Proyección."""
    A, a = pd.get("anuncios"), (T.get("a") or {}).get(ym)
    if not A or not a:
        return
    nom, I = A.get("nom") or {}, {x["name"]: x for x in A["items"]}
    for x in A["items"]:
        x["ventas"] = x["bs"] = 0
        for b in x["byV"]:
            b["ventas"] = 0
    n = bs = 0
    for ad in sorted(a):
        name = nom.get(ad) or "Anuncio nuevo …" + ad[-8:]
        for k in sorted(a[ad]):
            if not (T["m"][ym].get(k) or {}).get("g") == marca:
                continue
            x = I.get(name)
            if x is None:
                x = I[name] = {"name": name, "ads": 1, "leads": 0, "ventas": 0, "bs": 0, "conv": 0, "byV": []}
                A["items"].append(x)
            q = a[ad][k]
            x["ventas"] += q[0]; x["bs"] = round(x["bs"] + q[1], 2); n += q[0]; bs = round(bs + q[1], 2)
            t = next((t["name"] for t in pd["team"] if _de({k: T["m"][ym][k]}, marca, t["name"])), T["m"][ym][k]["v"])
            b = next((b for b in x["byV"] if b["name"] == t), None)
            if b is None:
                b = {"name": t, "leads": 0, "ventas": 0}; x["byV"].append(b)
            b["ventas"] += q[0]
    for x in A["items"]:
        x["conv"] = _red(x["ventas"] / x["leads"] * 1000) / 10 if x["leads"] else 0
        x["byV"].sort(key=lambda b: (-b["ventas"], -b["leads"], b["name"]))
    A["items"].sort(key=lambda x: (-x["ventas"], -x["bs"], -x["leads"], x["name"]))
    A["ventas"], A["bs"] = S["c"] + S["p"], round(S["bs"] + S["pbs"], 2)
    A["sin"]["ventas"], A["sin"]["bs"] = A["ventas"] - n, round(A["bs"] - bs, 2)


def _historia(pd, T, marca):
    """Evolución: cada mes que el panel tiene, con las ventas del panel (los leads siguen siendo los de Kommo)."""
    for h in pd.get("history") or []:
        M = T["m"].get("%d-%02d" % (h["y"], h["m"]))
        if not M or not h.get("leads"):
            continue
        S = _suma(M, marca)
        if not S["c"]:
            continue
        h["cierres"], h["cerrado"], h["ticket"] = S["c"], S["bs"], _red(S["bs"] / S["c"])
        h["conv"] = _red(S["c"] / h["leads"] * 1000) / 10
        for name, t in (h.get("team") or {}).items():
            o = _de(M, marca, name) or {"c": 0, "bs": 0}
            t["cierres"], t["value"], t["ticket"] = o["c"], o["bs"], _red(o["bs"] / o["c"]) if o["c"] else 0
            t["conv"] = _red(o["c"] / t["leads"] * 1000) / 10 if t.get("leads") else 0
        if h.get("now") and h.get("prevSd"):
            Pv = _suma(T["m"].get("%d-%02d" % ((h["y"], h["m"] - 1) if h["m"] > 1 else (h["y"] - 1, 12))), marca)
            s = h["prevSd"]
            s["cierres"], s["cerrado"] = Pv["sc"], Pv["sbs"]
            s["conv"] = _red(Pv["sc"] / s["leads"] * 1000) / 10 if s.get("leads") else 0
