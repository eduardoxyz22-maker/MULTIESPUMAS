#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
🔎 (29/11) Hallazgos #12, #13, #28 y #35 de la auditoría de Jarvis sobre generar.py (el dashboard de Kommo).
Datos inventados, sin red (api_get de mentira), nada se escribe.

  #12  Una venta cerrada este mes con un contacto creado en OTRO mes: la lectura «contactos del mes» no lo trae, así que su gemelo
       del panel (mismo celular, misma vendedora) se contaba otra vez. Ahora los contactos de los cierres se piden por id.
  #13  Una lectura esencial que llega al tope de páginas con una página siguiente pendiente es INCOMPLETA → `_FALLAS` (no publica).
       La ventana amplia (`tope_ok=True`) y lo no esencial van solo al diagnóstico.
  #28  Una venta del panel cargada el día 2 y entregada el 23 del mismo mes va a la semana del 23, no a la 1.
  #35  Un evento a los 20 s de creado (automático) no tapa la respuesta humana de los 15 minutos.

Se corre:  python3 tests/test_jarvis29_dash.py      Dientes: GENERAR_DIR=/carpeta/vieja python3 tests/test_jarvis29_dash.py
"""
import os, sys, time
os.environ["TZ"] = "UTC"; time.tzset()
os.environ.setdefault("KOMMO_TOKEN", "tok_de_mentira_1234567890")
os.environ.setdefault("KOMMO_SUBDOMAIN", "eanez")
RAIZ = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
sys.path.insert(0, os.environ.get("GENERAR_DIR") or RAIZ)
sys.argv = [sys.argv[0]]
import generar as G

PASS = FAIL = 0
def chk(l, c, e=""):
    global PASS, FAIL
    if c: PASS += 1
    else: FAIL += 1
    print(("✓" if c else "✗"), l, ("· " + str(e)[:300]) if e != "" else "")

def limpiar():
    del G._FALLAS[:]; del G._DIAG[:]

# ── #13 ─────────────────────────────────────────────────────────────────────
def kommo_sin_fin(path, params, _retry=0):
    p = int(params.get("page", 1))
    return {"_embedded": {"events": [{"id": p}]}, "_links": {"next": {"href": "x"}}}
G.api_get = kommo_sin_fin
G.time.sleep = lambda s: None
limpiar()
out = G.fetch_paginated("/events", {"limit": 100}, "events", max_pages=5, sleep=0)
chk("#13 esencial con página siguiente al llegar al tope → _FALLAS", len(G._FALLAS) == 1, G._FALLAS)
chk("#13 trae lo que alcanzó (5 páginas)", len(out) == 5, len(out))
limpiar()
G.fetch_paginated("/leads", {}, "events", max_pages=5, sleep=0, **({"tope_ok": True} if "tope_ok" in G.fetch_paginated.__code__.co_varnames else {}))
chk("#13 recorte a propósito (tope_ok) → sin _FALLAS", not G._FALLAS, G._FALLAS)
limpiar()
G.fetch_paginated("/contacts", {}, "events", max_pages=5, sleep=0, esencial=False)
chk("#13 no esencial al tope → solo el diagnóstico", not G._FALLAS, G._FALLAS)
def kommo_corto(path, params, _retry=0):
    p = int(params.get("page", 1))
    return {"_embedded": {"events": [{"id": p}]}, "_links": ({"next": {"href": "x"}} if p < 5 else {})}
G.api_get = kommo_corto
limpiar()
out = G.fetch_paginated("/events", {}, "events", max_pages=5, sleep=0)
chk("#13 justo 5 páginas sin siguiente → completa, sin _FALLAS", not G._FALLAS and len(out) == 5, (G._FALLAS, len(out)))

# ── #12 ─────────────────────────────────────────────────────────────────────
CONTACTO_VIEJO = {"id": 900, "custom_fields_values": [{"field_code": "PHONE", "values": [{"value": "+591 7000 1111"}]}]}
PEDIDOS = []
def kommo_contactos(path, params, _retry=0):
    PEDIDOS.append((path, dict(params)))
    if path == "/contacts":
        ids = {v for k, v in params.items() if k.startswith("filter[id]")}
        return {"_embedded": {"contacts": [c for c in [CONTACTO_VIEJO] if c["id"] in ids]}, "_links": {}}
    return {"_embedded": {}, "_links": {}}
G.api_get = kommo_contactos
venta = {"id": 77, "price": 3000, "responsible_user_id": 11, "_contract_ts": int(time.time()),
         "_embedded": {"contacts": [{"id": 900}]}}
contactos_mes = {}   # el contacto es de octubre: «contactos del mes» no lo trae
antes = G.kommo_tels([venta], contactos_mes, {11: "Ana Prueba - Central"})
chk("#12 (sin el arreglo) la venta queda sin celular", antes[0]["tels"] == set(), antes[0]["tels"])
if hasattr(G, "contactos_de_cierres"):
    limpiar()
    extra = G.contactos_de_cierres([venta], contactos_mes)
    cph = dict(contactos_mes); cph.update(extra)
    tels = G.kommo_tels([venta], cph, {11: "Ana Prueba - Central"})[0]["tels"]
else:
    tels = set()
chk("#12 el contacto de otro mes se pide por id y la venta tiene su celular", tels == {"70001111"}, tels)
chk("#12 no se agrega nada a los contactos del mes (duplicados / lo publicado)", contactos_mes == {}, contactos_mes)
chk("#12 un contacto ya leído no se vuelve a pedir",
    not hasattr(G, "contactos_de_cierres") or (G.contactos_de_cierres([venta], {900: [("x", "y")]}) == {}
                                               and not [p for p in PEDIDOS[1:] if p[0] == "/contacts"]), PEDIDOS)

# ── #28 ─────────────────────────────────────────────────────────────────────
ym = "2026-11"
fila = {"ts": int(time.mktime((2026, 11, 2, 16, 0, 0, 0, 0, 0))) * 1000, "fecha": "2026-11-23", "productos": "[]"}
def panel_dia(p): return "2026-11-02"
r = None
try:
    _orig_dia = G._panel_dia; G._panel_dia = panel_dia
    _orig_ent = G._panel_entregada; G._panel_entregada = lambda p, hoy: True
    _orig_de = G._panel_dia_entrega; G._panel_dia_entrega = lambda p, hoy, carga: "2026-11-23"
    _o1, _o2 = G._panel_vmes, G._panel_doc
    G._panel_vmes = lambda p: False; G._panel_doc = lambda p: None
    r = G._panel_clasificar(fila, "2026-11-29", ym)
finally:
    G._panel_dia, G._panel_entregada, G._panel_dia_entrega = _orig_dia, _orig_ent, _orig_de
    G._panel_vmes, G._panel_doc = _o1, _o2
chk("#28 cargada el 2, entregada el 23 → día 23 (semana 4), cerrada", r == ("2026-11", 23, True), r)

# ── #35 ─────────────────────────────────────────────────────────────────────
CRE = int(time.mktime((2026, 11, 10, 14, 0, 0, 0, 0, 0)))   # martes 10:00 de Bolivia
ld = {"id": 5, "responsible_user_id": 11, "status_id": 1, "created_at": CRE, "created_by": 1, "custom_fields_values": [],
      "_embedded": {"tags": [], "contacts": []}}
stage_map = {1: {"name": "Interesado", "cls": "interesado", "main": True}}
ev = {"first": CRE + 20, "last": CRE + 900, "segs": [CRE + 20, CRE + 900]}
vd, _s, _b = G.aggregate([ld], stage_map, {11: "Ana Prueba - Central"}, {5: ev}, None, CRE + 3600)
a = vd["Ana Prueba"]
chk("#35 respuesta humana a los 15 min → atendido en 24 h", a["u24"] == 1, a["u24"])
chk("#35 su tiempo es ~15 min", len(a["resp_minutes"]) == 1 and abs(a["resp_minutes"][0] - 15) < 0.6, a["resp_minutes"])
vd2, _s, _b = G.aggregate([ld], stage_map, {11: "Ana Prueba - Central"}, {5: {"first": CRE + 20, "last": CRE + 20}}, None, CRE + 3600)
chk("#35 solo el evento del primer minuto → sigue sin respuesta", vd2["Ana Prueba"]["u24"] == 0, vd2["Ana Prueba"]["u24"])

print(f"\n{PASS} de {PASS + FAIL}")
sys.exit(1 if FAIL else 0)
