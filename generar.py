#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
generar.py  ·  Heaven Colchones — Panel Comercial
==================================================
Jala datos EN VIVO desde Kommo CRM, los mapea al contrato del panel rediseñado
(window.PANEL_DATA), inyecta el JSON en panel_template.html y publica:

    index.html          ← el panel (lo que sirve GitHub Pages)
    panel.html          ← copia idéntica
    panel_YYYY_MM.html  ← archivo histórico del mes

Uso:
    python generar.py                 # mes en curso
    python generar.py --month 5 --year 2026
    python generar.py --bake-ai       # hornea el análisis IA (usa ANTHROPIC_API_KEY)

Requisitos: solo librería estándar de Python 3. El token de Kommo se lee de la
variable de entorno KOMMO_TOKEN (NUNCA se escribe en el código ni en el HTML).
"""

import os, sys, json, time, re, math, argparse, calendar, datetime, shutil, unicodedata
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import ventas_panel   # 🤝 cierres y montos salen del panel de pedidos
from collections import defaultdict
from urllib import request as _rq, parse as _ps, error as _er

# ─────────────────────────────────────────────────────────────────────────────
#  CONFIGURACIÓN
# ─────────────────────────────────────────────────────────────────────────────
SUBDOMAIN = (os.environ.get("KOMMO_SUBDOMAIN", "") or "").strip() or "eanez"
WORKER_URL = (os.environ.get("PANEL_WORKER_URL", "") or "").strip() or "https://tight-limit-134e.eduardoxyz22.workers.dev"
BASE_URL  = f"https://{SUBDOMAIN}.kommo.com/api/v4"
TOKEN     = os.environ.get("KOMMO_TOKEN", "").strip()
_DIAG     = []   # mensajes de diagnóstico que se incrustan en index.html
# 🛡️ (25/10, auditoría Codex/Astra CRM-01) Lecturas ESENCIALES de Kommo que fallaron. Antes una página que fallaba cortaba
# la lectura y devolvía lo que había alcanzado a traer como si fuera todo (y con el token vencido, un panel entero en cero que
# el bot publicaba). Si hay algo acá, `main` NO escribe el panel y termina con error: el publicado se queda con el último dato
# bueno (y su «Actualizado dd/mm HH:MM») y la corrida sale en rojo en Actions.
_FALLAS   = []

HERE          = os.path.dirname(os.path.abspath(__file__))
TEMPLATE_FILE = os.path.join(HERE, "panel_template.html")

ap = argparse.ArgumentParser(add_help=False)
ap.add_argument("--month", type=int, default=None)
ap.add_argument("--year",  type=int, default=None)
ap.add_argument("--bake-ai", action="store_true")
ap.add_argument("--no-archive", action="store_true")
ARGS, _ = ap.parse_known_args()

MESES = ["", "Enero", "Febrero", "Marzo", "Abril", "Mayo", "Junio",
         "Julio", "Agosto", "Septiembre", "Octubre", "Noviembre", "Diciembre"]

# Identidad por vendedora (color, iniciales, sucursal, metas). Si entra una
# vendedora nueva no listada aquí, se le asignan valores por defecto seguros.
VENDOR_CFG = {
    "Isabel Robledo": dict(ini="IR", color="#00B5AD", suc="Central",      metaCierres=45, metaMonto=120000),   # (06/11) ahora en Central
    "Maria Flores":   dict(ini="MF", color="#2E6FE0", suc="Buenos Aires", metaCierres=40, metaMonto=105000),
    "Mirian Salazar": dict(ini="MS", color="#7A5AF0", suc="Mia Plaza",    metaCierres=35, metaMonto=120000),
    "Carola Chavez":  dict(ini="CC", color="#D98300", suc="Central",      metaCierres=35, metaMonto=135000),
    "Jonathan Monje": dict(ini="JM", color="#159A57", suc="Mia Plaza",    metaCierres=8,  metaMonto=105000),   # (06/11) ahora en Mia Plaza
}
def _norm_vend(s):
    """El nombre sin tildes, en minúscula y con un solo espacio: «Carola Chávez» = «Carola Chavez»."""
    s = unicodedata.normalize("NFD", s or "")
    return " ".join("".join(c for c in s if unicodedata.category(c) != "Mn").lower().split())

def vendor_cfg(name):
    """La fila de VENDOR_CFG de una vendedora aunque Kommo escriba su nombre con otra tilde o mayúscula.
    (06/11) En noviembre los usuarios de Kommo pasaron a «Nombre - Sucursal» y Carola quedó «Carola Chávez»: con
    `VENDOR_CFG.get` a secas no se la encontraba y salía con la meta de una vendedora nueva (8 cierres / Bs 20.000)
    en vez de la suya (35 / Bs 135.000), y la meta del equipo decía 152 en vez de 179."""
    if name in VENDOR_CFG:
        return VENDOR_CFG[name]
    n = _norm_vend(name)
    for k, v in VENDOR_CFG.items():
        if _norm_vend(k) == n:
            return v
    return None

# ─────────────────────────────────────────────────────────────────────────────
#  👥🏬 (22/12/2026; dueño, con la captura: «patricia sale 2 veces, hay un vendedor llamado heaven») QUIÉN ES CADA USUARIO DE KOMMO
#  · ALIAS: el usuario de Kommo «Carola Landivar - Ventura» es la «Patricia Landivar» del panel (= VENDEDOR_ALIAS de pedidos.html).
#  · LA TIENDA la dice la lista del dueño, no lo escrito después del guion en Kommo (decía «Tienda Mall Ventura Sur», «Ventura» y a Midori y
#    Valeria las ponía en otra tienda). La misma lista de la página, con sus fechas (VENDEDOR_SUCURSAL, _NOV y _ANTES): el mes que se arma va
#    con la tienda de su último día (o la de hoy). Quien no está en la lista sigue con la de Kommo.
#  · USUARIOS_GENERALES no son vendedores: la cuenta principal no lleva ficha (solo si no tiene ni una venta ni un monto: la plata nunca se
#    esconde). ⚠️ Un cambio de tienda va acá, en pedidos.html y en el .gs (tests/test_dashboard_usuarios.py compara las tres).
VEND_ALIAS = {"carola patricia landivar": "Patricia Landivar", "carola landivar": "Patricia Landivar"}
USUARIOS_GENERALES = {"colchones heaven"}
SUC_FECHAS = ("2026-11-01", "2026-12-21")
SUC_LISTAS = (
    {"carola chavez": "Central", "jonathan monje": "Central", "maria flores": "Buenos Aires", "mirian salazar": "Mia Plaza",
     "isabel robledo": "Mia Plaza", "andrea orias": "Tienda Banzer", "fabian godoy": "Ventura Mall"},
    {"patricia landivar": "Ventura Mall", "carola chavez": "Tienda Banzer", "jonathan monje": "Mia Plaza", "maria flores": "Buenos Aires",
     "mirian salazar": "Mia Plaza", "isabel robledo": "Central", "andrea orias": "Tienda Banzer", "fabian godoy": "Central",
     "valeria barboza": "Tienda Banzer", "midori saavedra": "Central"},
    {"patricia landivar": "Ventura Mall", "carola chavez": "Ventura Mall", "jonathan monje": "Mia Plaza", "maria flores": "Buenos Aires",
     "mirian salazar": "Mia Plaza", "isabel robledo": "Central", "andrea orias": "Tienda Banzer", "fabian godoy": "Ventura Mall",
     "valeria barboza": "Tienda Banzer", "midori saavedra": "Central"},
)

def suc_lista(name, dia):
    """La tienda de un vendedor el día «AAAA-MM-DD» según la lista del dueño; '' si no está en la lista."""
    n = _norm_vend(name)
    n = _norm_vend(VEND_ALIAS.get(n, n))
    return SUC_LISTAS[sum(1 for f in SUC_FECHAS if dia >= f)].get(n, "")

def usuario_kommo(raw, dia):
    """«Carola Landivar - Ventura» → «Patricia Landivar - Ventura Mall»: el nombre del panel y la tienda de la lista."""
    nombre, _, suc = (raw or "").partition(" - ")
    nombre, suc = nombre.strip(), suc.strip()
    nombre = VEND_ALIAS.get(_norm_vend(nombre), nombre)
    suc = suc_lista(nombre, dia) or suc
    return f"{nombre} - {suc}" if (nombre and suc) else nombre

# ─────────────────────────────────────────────────────────────────────────────
#  🎯 (13/11, mejora 175) LA META EN Bs DE CADA VENDEDORA SALE DEL PANEL DE PEDIDOS
#  El dueño quiere cargar las metas en UN solo lugar: el panel (Proyección → 🎯 Metas, o el Cierre comercial). Viven en la fila
#  del sistema `__metas__` de la planilla, columna «observaciones»: `{"v":1, "m":{"2026-11":{"heaven":…, "vd":{"Nombre":[mínima,
#  presupuesto]}, "esc":…}}}`. Para el mes que se arma, la meta en Bs de cada vendedora = su PRESUPUESTO (si es 0, la mínima), con el
#  nombre emparejado sin tildes ni mayúsculas (como `vendor_cfg`). La meta de CIERRES sigue en VENDOR_CFG.
#  · NO es esencial: sin PANEL_URL, con la lectura caída o sin metas por vendedora para ese mes, queda VENDOR_CFG como antes y el
#    panel se publica igual (nada va a `_FALLAS`).
#  · La lectura (`list`) trae la planilla entera, con datos de clientes, y el registro de Actions y el index.html son PÚBLICOS:
#    de la respuesta solo se usa la fila `__metas__` y solo se imprime CUÁNTAS vendedoras tienen meta. Nunca la dirección del panel.
# ─────────────────────────────────────────────────────────────────────────────
PANEL_URL = (os.environ.get("PANEL_URL", "") or "").strip()
# 🔐 (23/11) La clave del equipo (secreto PANEL_KEY): cuando el servidor la pide, sin ella la lectura vuelve `clave` y queda VENDOR_CFG.
# Con el servidor todavía abierto, mandarla no cambia nada. Nunca se imprime.
PANEL_KEY = (os.environ.get("PANEL_KEY", "") or "").strip()
META_FILA = "__metas__"

def _panel_leer_lista():
    """La lectura del panel como la hace el navegador (POST `{"action":"list"}` en texto plano). Dos intentos: Google a veces
    pierde el redirect (404) o contesta con la lectura del GET (que también trae `pedidos`, y sirve igual). Devuelve la lista
    de filas o lanza una excepción SIN la dirección adentro."""
    _c = {"action": "list", "quien": "", "dispositivo": "dashboard-github", "cola": 0, "colaIds": []}
    if PANEL_KEY:
        _c["key"] = PANEL_KEY
    cuerpo = json.dumps(_c).encode("utf-8")
    ult = "sin respuesta"
    for intento in range(2):
        sep = "&" if "?" in PANEL_URL else "?"
        req = _rq.Request(PANEL_URL + sep + "_=" + str(int(time.time() * 1000)), data=cuerpo, method="POST",
                          headers={"Content-Type": "text/plain;charset=utf-8"})
        try:
            with _rq.urlopen(req, timeout=60) as r:   # (Google lento a ratos: 59 s el 29/09) dos intentos = 2 min como mucho
                res = json.loads(r.read().decode("utf-8"))
            if isinstance(res, dict) and isinstance(res.get("pedidos"), list):
                return res["pedidos"]
            ult = "respuesta sin la lista" + (f" ({str(res.get('error'))[:30]})" if isinstance(res, dict) and res.get("error") else "")
        except _er.HTTPError as e:
            ult = f"HTTP {e.code}"
        except Exception as e:
            ult = type(e).__name__
        if intento == 0:
            time.sleep(4)
    raise RuntimeError(ult)

def panel_leer():
    """🛒 (335) La ÚNICA lectura del panel de una corrida: (filas, '') o (None, por qué no). La usan las metas (175) y las ventas sin
    ficha en Kommo (335). Nunca lanza: el panel no es esencial."""
    if not PANEL_URL:
        return None, "sin PANEL_URL"
    try:
        return _panel_leer_lista(), ""
    except Exception as e:
        return None, f"no se pudo leer el panel ({str(e)[:60]})"

def metas_del_panel(year, month, lectura=None):
    """{nombre normalizado: Bs} con la meta de cada vendedora para ese mes, y una línea para el registro (sin datos de nadie).
    {} = usar VENDOR_CFG. `lectura` = lo que devolvió `panel_leer()` (si no viene, lee)."""
    ym = f"{year}-{month:02d}"
    filas, motivo = lectura if lectura is not None else panel_leer()
    if filas is None:
        return {}, f"{motivo}: quedan las de VENDOR_CFG"
    fila = next((p for p in filas if isinstance(p, dict) and str(p.get("id")) == META_FILA), None)
    if not fila:
        return {}, "el panel no tiene metas cargadas: quedan las de VENDOR_CFG"
    try:
        o = json.loads(fila.get("observaciones") or "{}") or {}
        e = ((o.get("m") or {}) if isinstance(o, dict) else {}).get(ym) or {}
        vd = e.get("vd") if isinstance(e, dict) else None
    except Exception:
        return {}, "la fila de metas del panel no se entiende: quedan las de VENDOR_CFG"
    out = {}
    for nombre, a in (vd.items() if isinstance(vd, dict) else []):
        try:
            mi = float((a or [0, 0])[0] or 0)
            pr = float((a or [0, 0])[1] or 0) if len(a or []) > 1 else 0.0
        except (TypeError, ValueError, IndexError):
            continue
        bs = pr if pr > 0 else mi
        if bs > 0:
            out[_norm_vend(nombre)] = int(round(bs))
    if not out:
        return {}, f"el panel no tiene metas por vendedora para {MESES[month].lower()} {year}: quedan las de VENDOR_CFG"
    return out, f"{len(out)} vendedora(s) con meta para {MESES[month].lower()} {year} (el presupuesto; si no tiene, la mínima)"

# ─────────────────────────────────────────────────────────────────────────────
#  🛒 (15/11, mejora 335) LAS VENTAS DEL PANEL QUE NO TIENEN FICHA EN KOMMO
#  El dashboard contaba solo lo que está en Kommo (lead en «Compradores» con «Fecha contrato»), y en noviembre 30 de 76 ventas de
#  Heaven del panel no tenían ficha (ventas de tienda, que la 91 no cierra, y ventas que nadie unió): Jonathan salía con 1 cierre y
#  «conversión 0,5 %, la más baja del equipo» con 9 ventas en el panel. Ahora esas ventas entran, con la regla del dueño (15/11):
#  «cerrado si ya se entregó… si no estaremos a la espera de que el vendedor anote y a veces se olvidan» (no se espera la factura):
#  · CERRADO = ya entregada: con el ✅ (`entregado`) o con la fecha de entrega ya pasada (hora de Bolivia). Una venta de tienda (sin
#    fecha: se vende en la tienda) cuenta entregada el día que se vendió. Suma a los cierres, a lo cerrado y al pipeline.
#  · PIPELINE = vendida y todavía no entregada (con fecha de hoy o por delante, o «el cliente avisa cuándo»): suma solo al pipeline.
#  · EL MES = el día en que se CARGÓ la venta (`ts`, en Bolivia: `contaFecha` del panel), porque así cuenta el dashboard sus cierres:
#    por «Fecha contrato», que la 91 escribe = el día de la venta (`kcFechaCampo_` del .gs). Si no, la misma venta contaría en un mes
#    con ficha y en otro sin ficha.
#  · 🧾📄 (15/11, dueño: «si está marcada facturada cuenta como cierre en el mes, por más que se entregue en el siguiente» y después «con
#    nota de remisión tb cuenta. Si se anota que se hizo la nota de remisión o factura pero se entrega el otro mes va en el mes que se
#    marcó») una venta con FACTURA o NOTA DE REMISIÓN (tipo «F» o «R» y su N°, `docVentaDe`/`docNumDe` de la página) es CIERRE en el mes
#    en que se ANOTÓ el documento (`fdocT`, que la página guarda desde el 15/11; sin él, el mes en que se cargó), entregada o no. La
#    marca de Contabilidad «esta venta cuenta en <mes>» (`vmes`, §4pb) la cierra en el mes en que se cargó. Una que se entrega es
#    cierre en el mes de la ENTREGA (el ✅ con su día del cierre `eF`, o la fecha ya pasada). Vale lo que pase PRIMERO (nunca antes del
#    mes en que se cargó): así no queda para siempre en el pipeline de un mes que ya cerró. Lo que falta entregar sin documento es
#    pipeline del mes EN CURSO (sigue abierto ahora, aunque se haya cargado antes).
#  · QUIÉNES: el equipo de Heaven (VENDOR_CFG + PANEL_HEAVEN = `MARCAS` heaven de pedidos.html; tests/test_generar_integridad.py
#    compara las dos listas), sin ATC, RPT, filas del sistema, borradores de Kommo, Eduardo (mayoristas), ROHO ni los internos
#    (`fueraDeConta` de la página, con CONTA_EXCLUIR). El monto = `ventaTotal` de la página (lo que falta + lo cobrado + el adelanto,
#    sin el recargo por entrega), copiado como lo copia el .gs (`waVentaTotal_`).
#  · SIN CONTAR DOS VECES: una venta con lead (`klead` en los productos, o id `kommo-<lead>`) ya la cuenta Kommo y no se suma. Y una sin
#    lead que tiene el MISMO celular (los últimos 8) y la MISMA vendedora que una venta de Kommo que ninguna fila del panel reclama (un
#    lead en «Compradores» de este mes o del anterior, o una tarjeta de Kommo que espera en la bandeja), a ≤ 45 días, se toma por esa
#    misma venta (la regla de «ya cargada» de la 81, `borrCargadaDe`) y tampoco se suma: cada lead se lleva UNA sola.
#  · NO es esencial (como las metas, 175): sin PANEL_URL o con la lectura caída, el dashboard sale como antes, solo con Kommo. Y del
#    panel solo salen NÚMEROS por vendedora (cuántas y cuánto): ni clientes, ni celulares, ni OC al index.html ni al registro (públicos).
# ─────────────────────────────────────────────────────────────────────────────
PANEL_HEAVEN = ["Jonathan Monje", "Maria Flores", "Isabel Robledo", "Carola Chavez", "Mirian Salazar", "Andrea Orias", "Fabián Godoy", "Valeria Barboza", "Midori Saavedra", "Patricia Landivar"]   # = MARCAS heaven
PANEL_INTERNOS = ["ALBA", "FABRICA", "MULTIESPUMA", "MULTIESPUMAS", "MORENO", "ALZER", "REPOSICION DE ALMACEN"]   # = CONTA_INTERNOS
PANEL_EXCLUIR = ["ROHO", "Eduardo Añez"] + PANEL_INTERNOS                                                          # = CONTA_EXCLUIR
PANEL_BORRADOR_EST = "Borrador Kommo"   # = BORRADOR_EST
PANEL_BORRADOR_PREF = "kommo-"          # = BORRADOR_PREF
PANEL_GEMELO_DIAS = 45                  # = BORR_VIVA_DIAS de la 81
PANEL_PARECE_DIAS = 60                  # ⚠️ (16/11) el aviso «pueden estar dos veces»: venta de Kommo sin unir y del panel con el mismo monto
_PANEL_COBRO_RE = re.compile(r"^([A-Za-zÁÉÍÓÚáéíóúÑñ]+)?(?:\s*([A-Za-zÁÉÍÓÚáéíóúÑñ]+))?\s*([0-9.,]+)(?:\s*@\s*([0-9]{4}-[0-9]{2}-[0-9]{2}))?"
                             r"(?:\s*#\s*([^+·#%]*))?((?:\s*%\s*[A-Za-z0-9_-]+)*)\s*\Z")
_PANEL_ATC_RPT = re.compile(r"^(ATC|RPT)\b", re.I | re.A)
_JS_FLOAT = re.compile(r"[+-]?(?:[0-9]+(?:\.[0-9]*)?|\.[0-9]+)")

def _js_num(v):
    """`Number(v)||0` de la página."""
    if isinstance(v, bool):
        return float(v)
    if isinstance(v, (int, float)):
        return 0.0 if v != v or v in (float("inf"), float("-inf")) else float(v)
    s = str(v if v is not None else "").strip()
    try:
        x = float(s) if s else 0.0
    except ValueError:
        return 0.0
    return 0.0 if x != x else x

def _js_r2(n):
    """`r2` de la página: Math.round(n*100)/100 (el medio centavo sube, como en JavaScript; `round` de Python redondea al par)."""
    return math.floor(_js_num(n) * 100 + 0.5) / 100

def _panel_monto(t):
    """`parseMonto` de la página («Bs. 1.500.-» = 1500, «1.500,50» = 1500.5)."""
    t = re.sub(r"[^0-9.,]", "", "" if t is None else str(t)).strip()
    t = re.sub(r"^[.,]+|[.,]+$", "", t)
    if not t:
        return 0.0
    if "," in t and "." in t:
        t = t.replace(".", "").replace(",", ".", 1) if t.rfind(",") > t.rfind(".") else t.replace(",", "")
    elif "," in t:
        pc = t.split(",")
        t = t.replace(",", "") if len(pc[-1]) == 3 else ("".join(pc[:-1]) + "." + pc[-1])
    elif "." in t:
        pt = t.split(".")
        if len(pt[-1]) == 3:
            t = t.replace(".", "")
        elif len(pt) > 2:
            t = "".join(pt[:-1]) + "." + pt[-1]
    m = _JS_FLOAT.match(t)               # parseFloat: el número del principio
    return _js_r2(float(m.group(0))) if m else 0.0

def _panel_metodo(m):
    """`normMetodo` de la página."""
    m = (m or "").strip().lower()
    if m.startswith("efec"):
        return "Efectivo"
    if m == "qr":
        return "QR"
    if m.startswith("tarj"):
        return "Tarjeta"
    return ""

def _panel_cobros(txt):
    """`parseCobros` de la página, solo lo que hace falta para el total: [{monto, ant (~ adelanto), env (^ recargo por entrega)}]."""
    base = re.sub(r"\s*·\s*REGISTRADO\s*\Z", "", str(txt or ""), flags=re.I)
    out = []
    for seg in base.split("+"):
        t = seg.strip(); ant = env = False
        if t[:1] == "~":
            ant = True; t = t[1:].strip()
        elif t[:1] == "^":
            env = True; t = t[1:].strip()
        m = _PANEL_COBRO_RE.match(t)
        if not m:
            continue
        if not _panel_metodo(m.group(1) or "") and not ant and not env:
            continue
        n = _panel_monto(m.group(3))
        if not n > 0:
            continue
        out.append({"monto": n, "ant": ant, "env": env})
    return out

def venta_total(p):
    """`ventaTotal(p)` de la página: lo que falta cobrar + lo cobrado + el adelanto (el recargo por entrega no es de la venta)."""
    todo = _panel_cobros(p.get("metodoPago"))
    ant = next((c for c in todo if c["ant"] and not c["env"]), None)
    cob = 0.0
    for c in todo:
        if not c["ant"] and not c["env"]:
            cob += c["monto"]
    acu = _js_num(p.get("acuenta"))
    a = ant["monto"] if ant else (_js_r2(acu) if acu > 0 else 0.0)
    # ↩️ lo devuelto al cliente (`dvl`, en todos los productos) baja la venta; con saldo negativo (cobrada de más) lo que sobraba ya está afuera (`devueltoDeVenta`)
    dvl = next((x["dvl"] for x in (p.get("productos") or []) if isinstance(x, dict) and isinstance(x.get("dvl"), list) and x["dvl"]), [])
    dv = sum(b for b in (_js_num(d.get("bs")) for d in dvl if isinstance(d, dict)) if b > 0.005)
    sal = _js_num(p.get("saldo"))
    dv = max(0.0, _js_r2(_js_r2(dv) - max(0.0, -sal)))
    return _js_r2(_js_r2(sal + _js_r2(cob)) + a - dv)

def _panel_dia(p):
    """`contaFecha` de la página: el día de Bolivia en que se cargó (`ts`, milisegundos); sin `ts`, la fecha."""
    t = _js_num(p.get("ts"))
    if t:
        try:
            return datetime.datetime.fromtimestamp(t / 1000.0, BOL_TZ).strftime("%Y-%m-%d")
        except (OverflowError, OSError, ValueError):
            return ""
    return str(p.get("fecha") or "")

def _panel_es_tienda(p):
    """`esVentaTienda`: la dirección empieza con «SALIÓ DE TIENDA» o la zona es «TIENDA»."""
    return _norm_vend(str(p.get("direccion") or "")).startswith("salio de tienda") or _norm_vend(str(p.get("zona") or "")) == "tienda"

def _panel_lead(p):
    """El lead de Kommo de una fila: el de su id (`kommo-<lead>`) o la marca `klead` de los productos ('' = sin ficha)."""
    pid = str(p.get("id") or "")
    if pid.startswith(PANEL_BORRADOR_PREF):
        return pid[len(PANEL_BORRADOR_PREF):]
    for x in (p.get("productos") if isinstance(p.get("productos"), list) else []):
        if isinstance(x, dict) and x.get("klead"):
            return str(x.get("klead"))
    return ""

def _panel_fuera(p):
    """`fueraDeConta(p, 'tienda')`: ATC, RPT, filas del sistema (todas con «__») y los vendedores de CONTA_EXCLUIR."""
    if _PANEL_ATC_RPT.match(str(p.get("oc") or "").strip()) or str(p.get("id") or "").startswith("__"):
        return True
    return _norm_vend(str(p.get("vendedor") or "")) in {_norm_vend(x) for x in PANEL_EXCLUIR}

def _panel_entregada(p, hoy):
    """La regla del dueño: con el ✅, o la fecha de entrega ya pasó, o es una venta de tienda (se entregó el día que se vendió)."""
    e = p.get("entregado")
    if (e.strip().upper()[:1] in ("S", "T")) if isinstance(e, str) else bool(e):
        return True
    f = str(p.get("fecha") or "")[:10]
    if f:
        return f < hoy
    return _panel_es_tienda(p)

PANEL_VENTANA_MESES = 6                 # una venta cargada hasta 6 meses antes puede cerrar (entregarse) en este mes

def _panel_prods(p):
    return [x for x in (p.get("productos") if isinstance(p.get("productos"), list) else []) if isinstance(x, dict)]

def _panel_doc(p):
    """🧾📄 Con factura o nota de remisión (`docVentaDe(p)` «F» o «R» y `docNumDe(p)`, el primer renglón que los tenga, como la página):
    el día de Bolivia en que se anotó (`docTDe(p)` = `fdocT`, ms) o "" si no se sabe (anotada antes del 15/11). None = sin documento."""
    tipo = next((x.get("fdoc") for x in _panel_prods(p) if x.get("fdoc") in ("F", "R")), "")
    num = next((str(x.get("fdocn")).strip() for x in _panel_prods(p) if x.get("fdocn") is not None and str(x.get("fdocn")).strip()), "")
    if tipo not in ("F", "R") or not num:
        return None
    t = next((_js_num(x.get("fdocT")) for x in _panel_prods(p) if _js_num(x.get("fdocT")) > 0), 0)
    if not t:
        return ""
    try:
        return datetime.datetime.fromtimestamp(t / 1000.0, BOL_TZ).strftime("%Y-%m-%d")
    except (OverflowError, OSError, ValueError):
        return ""

def _panel_vmes(p):
    """`ventaMesMarca(p)`: la marca de Contabilidad «esta venta cuenta en <mes>» ('AAAA-MM' o '')."""
    return next((str(x.get("vmes")) for x in _panel_prods(p) if re.match(r"^\d{4}-\d{2}$", str(x.get("vmes") or ""))), "")

def _panel_dia_entrega(p, hoy, carga):
    """El día en que se entregó una venta ya entregada: el del cierre de entregas (`eF`) con el ✅; si no, su fecha (si no es después
    de hoy: un ✅ adelantado es de hoy); sin fecha (venta de tienda), el día de la venta."""
    f = str(p.get("fecha") or "")[:10]
    e = p.get("entregado")
    if (e.strip().upper()[:1] in ("S", "T")) if isinstance(e, str) else bool(e):
        ef = next((str(x.get("eF"))[:10] for x in _panel_prods(p) if re.match(r"^\d{4}-\d{2}-\d{2}", str(x.get("eF") or ""))), "")
        if ef:
            return ef
        return min(f, hoy) if f else carga
    return f or carga

def _panel_clasificar(p, hoy, ym):
    """(mes 'AAAA-MM', día del mes para su semana, cierre True/False) de una venta del panel sin ficha, o None si no es de ningún
    mes que se mire. Ver la regla arriba (🧾 15/11)."""
    if any(isinstance(x, dict) and x.get("anu") for x in _panel_prods(p)):
        return None                                 # ❌ (02/01/2027) venta anulada: se le devolvió la plata al cliente
    carga = _panel_dia(p)
    if not re.match(r"^\d{4}-\d{2}-\d{2}$", carga or ""):
        return None
    cm = carga[:7]
    dia = lambda d: d if re.match(r"^\d{4}-\d{2}-\d{2}$", d or "") and d > carga else carga   # nunca antes del día en que se cargó
    cierres = []                                    # los días en que se pudo cerrar: vale el PRIMERO
    if _panel_vmes(p):
        cierres.append(carga)                       # «cuenta en <el mes en que se cargó>»
    doc = _panel_doc(p)
    if doc is not None:
        cierres.append(dia(doc))                    # el día en que se anotó la factura o la remisión (sin día: el de la carga)
    if _panel_entregada(p, hoy):
        cierres.append(dia(_panel_dia_entrega(p, hoy, carga)))
    if cierres:
        d = min(cierres)
        # (29/11, Jarvis #28) la semana es la del día en que se CERRÓ, también dentro del mismo mes: con el de la carga, una venta
        # cargada el 2 y entregada el 23 caía en la semana 1 y «a esta altura» del 10 ya la contaba.
        return (d[:7], int(d[8:10]), True)
    if cm > ym:
        return None
    return (ym, int(carga[8:10]) if cm == ym else 1, False)

def _tel8(t):
    """`telClave` de la página: los últimos 8 números («+591 70863187» = «70863187»); '' con menos de 7."""
    d = re.sub(r"\D", "", str(t or ""))
    return d[-8:] if len(d) >= 7 else ""

def kommo_tels(leads, contact_phone, user_map):
    """Las ventas de Kommo para no contar dos veces: [{lead, tels (últimos 8), v (vendedora sin tildes), t (ms de la Fecha contrato)}]."""
    out = []
    for ld in (leads or []):
        tels = set()
        for c in ((ld.get("_embedded", {}) or {}).get("contacts") or []):
            for _k, shown in ((contact_phone or {}).get(c.get("id")) or []):
                t8 = _tel8(shown)
                if t8:
                    tels.add(t8)
        raw = (user_map or {}).get(ld.get("responsible_user_id")) or ""
        out.append({"lead": str(ld.get("id") or ""), "tels": tels, "v": _norm_vend(raw.split(" - ", 1)[0]),
                    "t": int(_js_num(ld.get("_contract_ts"))) * 1000, "bs": _js_num(ld.get("price"))})
    return out

def _phones_de_contacto(c):
    """[(clave_normalizada, tel_como_lo_escribieron), …]: TODOS los teléfonos del contacto (móvil, casa, trabajo)."""
    phones = []
    for fld in (c.get("custom_fields_values") or []):
        if fld.get("field_code") != "PHONE":
            continue
        for v in (fld.get("values") or []):
            shown = str(v.get("value") or "").strip()
            key = norm_phone(shown)
            if key and key not in [k for k, _ in phones]:
                phones.append((key, shown))
    return phones

def contactos_de_cierres(leads, ya, lote=50):
    """(29/11, Jarvis #12) Los teléfonos de los contactos de las ventas que la lectura «contactos del mes» no trajo (un cliente creado
    en otro mes que compra en este): se piden por id. SOLO para el proceso privado de no contar dos veces una venta (kommo_tels); no
    van a `contact_phone` (duplicados) ni a nada que se publique. No esencial: si falla, queda como antes."""
    faltan = []
    for ld in (leads or []):
        for c in ((ld.get("_embedded", {}) or {}).get("contacts") or []):
            cid = c.get("id")
            if cid and cid not in ya and cid not in faltan:
                faltan.append(cid)
    out = {}
    for i in range(0, len(faltan), lote):
        q = {f"filter[id][{j}]": cid for j, cid in enumerate(faltan[i:i + lote])}
        q["limit"] = lote
        for c in fetch_paginated("/contacts", q, "contacts", max_pages=2, esencial=False):
            ph = _phones_de_contacto(c)
            if c.get("id") and ph:
                out[c.get("id")] = ph
    return out

def ventas_panel_sin_ficha(filas, year, month, hoy, kommo_leads=None):
    """Las ventas del panel sin ficha en Kommo de ese mes y del anterior, por vendedora: ({"cur"|"prev": {clave: {name, ventas:
    [[día, Bs, entregada]]}}, "tot": {"cur"|"prev": {c, bs, p, pbs, sm}}, "n": {conLead, parecen}}, línea para el registro).
    (None, motivo) si no hay lectura. `hoy` = 'AAAA-MM-DD' de Bolivia."""
    if not isinstance(filas, list):
        return None, "sin la lectura del panel: el dashboard cuenta solo Kommo"
    equipo = {_norm_vend(n): n for n in PANEL_HEAVEN}
    for n in VENDOR_CFG:
        equipo.setdefault(_norm_vend(n), n)
    ym = f"{year}-{month:02d}"
    ym_prev = f"{year}-{month - 1:02d}" if month > 1 else f"{year - 1}-12"
    _md = year * 12 + (month - 1) - PANEL_VENTANA_MESES
    ym_desde = f"{_md // 12}-{_md % 12 + 1:02d}"
    reclamados, borradores, cand = set(), [], []
    n = {"conLead": 0, "parecen": 0}
    for p in filas:
        if not isinstance(p, dict):
            continue
        pid, lead = str(p.get("id") or ""), _panel_lead(p)
        if _norm_vend(str(p.get("estado") or "")) == _norm_vend(PANEL_BORRADOR_EST):   # una venta de Kommo que espera en la bandeja
            if pid.startswith(PANEL_BORRADOR_PREF):
                borradores.append({"lead": lead, "tel": _tel8(p.get("celular")), "t": int(_js_num(p.get("ts"))),
                                   "v": _norm_vend(re.split(r"\s+[-–]\s+", str(p.get("vendedor") or ""))[0])})
            continue
        if lead:
            reclamados.add(lead)
        if _panel_fuera(p):
            continue
        vk = _norm_vend(str(p.get("vendedor") or ""))
        if vk not in equipo:
            continue
        dia = _panel_dia(p)
        if not re.match(r"^\d{4}-\d{2}-\d{2}$", dia or "") or dia[:7] < ym_desde:
            continue
        if lead:
            if dia[:7] == ym:
                n["conLead"] += 1
            continue
        cl = _panel_clasificar(p, hoy, ym)     # 🧾📄 (15/11) factura o remisión → el mes en que se anotó; entregada → el de la entrega; pendiente → este mes
        if not cl or cl[0] not in (ym, ym_prev):
            continue
        cand.append({"v": vk, "mes": cl[0], "dd": cl[1], "ts": int(_js_num(p.get("ts"))), "tel": _tel8(p.get("celular")),
                     "bs": venta_total(p), "ent": cl[2]})
    # la venta de Kommo que ninguna fila reclama se lleva UNA venta sin ficha con su celular y su vendedora (la más cercana)
    leads = {}
    for k in (kommo_leads or []):
        lid = str(k.get("lead") or "")
        if not lid or lid in reclamados:
            continue
        e = leads.setdefault(lid, {"tels": set(), "v": k.get("v") or "", "t": int(k.get("t") or 0)})
        e["tels"] |= set(k.get("tels") or ())
    for b in borradores:
        if not b["lead"] or b["lead"] in reclamados:
            continue
        e = leads.setdefault(b["lead"], {"tels": set(), "v": b["v"], "t": b["t"]})
        if b["tel"]:
            e["tels"].add(b["tel"])
        if not e["v"]:
            e["v"] = b["v"]
        if not e["t"]:
            e["t"] = b["t"]
    ventana = PANEL_GEMELO_DIAS * 86400000
    for lid in sorted(leads, key=lambda l: (leads[l]["t"], l)):
        e = leads[lid]
        if not e["tels"] or not e["v"]:
            continue
        mejor = None
        for c in cand:
            if c.get("gemelo") or not c["tel"] or c["tel"] not in e["tels"] or c["v"] != e["v"]:
                continue
            if e["t"] and c["ts"] and abs(c["ts"] - e["t"]) > ventana:
                continue
            if mejor is None or abs(c["ts"] - e["t"]) < abs(mejor["ts"] - e["t"]):
                mejor = c
        if mejor is not None:
            mejor["gemelo"] = lid
    # ⚠️ (16/11, dueño: «si agrega el aviso en el dashboard») la venta de Kommo de ESTE mes que nadie reclama y una venta del panel sin
    # ficha de la misma vendedora por el MISMO monto (±1) a ≤ PANEL_PARECE_DIAS: PUEDEN ser la misma contada dos veces. Solo se AVISA:
    # el monto solo se equivoca (en la bandeja, 25 de 144), así que no se resta nada y los números siguen iguales.
    parece = {}
    usados = {c.get("gemelo") for c in cand if c.get("gemelo")}
    km = {}
    for k in (kommo_leads or []):
        lid = str(k.get("lead") or "")
        if not lid or lid in reclamados or lid in usados or lid in km or not k.get("v") or not _js_num(k.get("bs")) > 0.005:
            continue
        t = int(k.get("t") or 0)
        if not t or datetime.datetime.fromtimestamp(t / 1000, BOL_TZ).strftime("%Y-%m") != ym:
            continue
        km[lid] = {"v": k["v"], "t": t, "bs": _js_num(k.get("bs"))}
    tomadas, ventana2 = set(), PANEL_PARECE_DIAS * 86400000
    for lid in sorted(km, key=lambda l: (km[l]["t"], l)):
        e, mejor = km[lid], None
        for i, c in enumerate(cand):
            if i in tomadas or c.get("gemelo") or c["mes"] != ym or c["v"] != e["v"] or not c["bs"] > 0.005:
                continue
            if abs(c["bs"] - e["bs"]) > 1 or (c["ts"] and abs(c["ts"] - e["t"]) > ventana2):
                continue
            if mejor is None or abs(c["ts"] - e["t"]) < abs(cand[mejor]["ts"] - e["t"]):
                mejor = i
        if mejor is not None:
            tomadas.add(mejor)
            c = cand[mejor]
            o = parece.setdefault(c["v"], {"name": equipo[c["v"]], "n": 0, "bs": 0.0, "c": 0})
            o["n"] += 1; o["bs"] = _js_r2(o["bs"] + c["bs"]); o["c"] += 1 if c["ent"] else 0
    n["dobles"] = sum(o["n"] for o in parece.values())
    out = {"cur": {}, "prev": {}, "n": n, "parece": parece,
           "tot": {"cur": dict(c=0, bs=0.0, p=0, pbs=0.0, sm=0), "prev": dict(c=0, bs=0.0, p=0, pbs=0.0, sm=0)}}
    for c in cand:
        if c.get("gemelo"):
            if c["mes"] == ym:
                n["parecen"] += 1
            continue
        k = "cur" if c["mes"] == ym else "prev"
        out[k].setdefault(c["v"], {"name": equipo[c["v"]], "ventas": []})["ventas"].append([c["dd"], c["bs"], c["ent"]])
        t = out["tot"][k]
        if c["ent"]:
            t["c"] += 1; t["bs"] = _js_r2(t["bs"] + c["bs"])
        else:
            t["p"] += 1; t["pbs"] = _js_r2(t["pbs"] + c["bs"])
        if not c["bs"] > 0.005:
            t["sm"] += 1
    tc = out["tot"]["cur"]
    txt = (f"{tc['c']} entregada(s) o con factura/remisión (cierres) y {tc['p']} por entregar (pipeline) sin ficha en Kommo en {MESES[month].lower()} {year}"
           f" · {n['conLead']} ya con ficha · {n['parecen']} con el celular de una venta de Kommo (no se suman)"
           + (f" · {tc['sm']} sin monto anotado" if tc["sm"] else "")
           + (f" · ⚠️ {n['dobles']} con el mismo monto que una venta de Kommo sin unir (se suman igual: solo el aviso)" if n["dobles"] else ""))
    return out, txt

DEFAULT_COLORS =["#00B5AD", "#2E6FE0", "#7A5AF0", "#D98300", "#159A57", "#DC4046", "#22A7C9"]

SUC_COLORS = {"Mia Plaza": "#00B5AD", "Buenos Aires": "#2E6FE0", "Central": "#D98300"}

# Clasificación de etapas del pipeline por palabras clave (case-insensitive).
STAGE_RULES = [
    ("compradores", ["compra", "comprador", "vendido", "ganado", "won", "pagad", "cerrad"]),
    ("no_resp",     ["no responde", "no resp", "sin respuesta", "perdido sin", "frio", "frío", "cold"]),
    ("perdido",     ["perdido", "cancelad", "descartad", "lost"]),
    ("agendado",    ["agendad", "visita", "cita", "agenda", "showroom"]),
    ("cotizacion",  ["cotiz", "propuest", "quot", "presupuest"]),
    ("interesado",  ["interesad", "negocia", "seguimiento", "interest"]),
    ("atendido",    ["atendi"]),       # consulta ya respondida (aún no calificada)
    ("nueva",       ["nueva", "nuevo", "consulta", "entrante", "inbound", "primer", "lead"]),
]
STAGE_COLORS = {
    "Nueva consulta": "#27313F", "Atendido": "#22A7C9", "ATENDIDO": "#22A7C9", "Atendi": "#22A7C9",
    "Interesado": "#2E6FE0", "Cotización enviada": "#7A4AD9",
    "Agendado / Visita": "#D98300", "Compradores": "#159A57", "No Responden": "#646E7B",
}

CH_ICON = {
    "Facebook Ads": "📘", "Instagram": "📷", "TikTok": "🎵", "WhatsApp directo": "📱",
    "Google Ads": "🔍", "Orgánico/Web": "🌐", "Referido": "🤝", "Walk-in (Tienda)": "🚶",
    "Cliente antiguo": "🔁", "Carga manual vendedora": "✍", "Automático (bot)": "⚙", "Otro": "📦",
}

# ─────────────────────────────────────────────────────────────────────────────
#  KOMMO API (stdlib, con reintento ante 429 y manejo de errores)
# ─────────────────────────────────────────────────────────────────────────────
def api_get(path, params=None, _retry=0):
    url = BASE_URL + path + ("?" + _ps.urlencode(params) if params else "")
    req = _rq.Request(url, headers={"Authorization": "Bearer " + TOKEN,
                                    "Content-Type": "application/json"})
    try:
        with _rq.urlopen(req, timeout=40) as r:
            if r.status == 204:
                return {}
            return json.loads(r.read().decode("utf-8"))
    except _er.HTTPError as e:
        if e.code == 429 and _retry < 4:           # rate limit → espera y reintenta
            time.sleep(2 ** _retry * 3)
            return api_get(path, params, _retry + 1)
        if e.code >= 500 and _retry < 2:           # (25/10) Kommo caído un momento: dos intentos más antes de dar la lectura por fallada
            time.sleep(5 * (_retry + 1))
            return api_get(path, params, _retry + 1)
        if e.code == 204:
            return {}
        try:
            _body = e.read().decode("utf-8")[:300]
        except Exception:
            _body = "(sin cuerpo)"
        _DIAG.append(f"{path} -> HTTP {e.code}: {_body}")
        raise
    except Exception:
        if _retry < 2:
            time.sleep(2)
            return api_get(path, params, _retry + 1)
        raise

def _pagina_rara(data, key):
    if not data:                                    # 204: no hay nada (o no hay más)
        return False
    if not isinstance(data, dict) or not isinstance((data.get("_embedded") or {}).get(key), list):
        return True
    return not data["_embedded"][key] and "next" in (data.get("_links", {}) or {})

# ⚡ (28/12, dueño: «¿y no se disparó la actualización 26, 27 y 28?») Diciembre pasó los 40.000 movimientos de Kommo el 26/12 y el tope de 400 páginas
# (de 100) frenaba el dashboard entero. Un mes fuerte ronda las 500; con 2.000 sobra, y si algún día se llega, sigue sin publicarse nada cortado.
EVENTOS_MAX_PAG = 2000

def fetch_paginated(path, base_params, key, max_pages=500, sleep=0.18, esencial=True, tope_ok=False):
    """`esencial=False` = lo que el panel puede mostrar vacío sin mentir (teléfonos para duplicados, razones de pérdida,
    nombres de productos): si falla, el diagnóstico lo dice y el panel sale igual. Todo lo demás va a `_FALLAS`.
    (29/11, Jarvis #13) Llegar a `max_pages` con una página siguiente todavía por leer también es una lectura INCOMPLETA: esencial →
    `_FALLAS` (no se publica). `tope_ok=True` solo para un recorte a propósito (la ventana amplia de leads), que va al diagnóstico."""
    out, page = [], 1
    while True:
        if page > max_pages:
            (_DIAG if (tope_ok or not esencial) else _FALLAS).append(
                f"{path}: {max_pages} páginas y Kommo tenía más (lectura incompleta, {len(out)} filas)")
            break
        p = dict(base_params); p["page"] = page; p.setdefault("limit", 250)
        try:
            data = api_get(path, p)
        except Exception as e:
            print(f"   ⚠ {path} pág {page}: {e}", file=sys.stderr)
            (_FALLAS if esencial else _DIAG).append(f"{path} pág {page}: {type(e).__name__}: {str(e)[:160]}")
            break
        # (24/12, Jarvis K41) una página que no trae la lista, o vacía pero que anuncia otra, NO es el final: se pide de nuevo y, si sigue igual,
        # la lectura está incompleta (antes se publicaba con ventas de menos, sin ningún aviso).
        if _pagina_rara(data, key):
            time.sleep(2)
            try:
                data = api_get(path, p)
            except Exception:
                data = {"_embedded": None}
            if _pagina_rara(data, key):
                (_FALLAS if esencial else _DIAG).append(f"{path} pág {page}: Kommo contestó sin la lista de «{key}» (lectura incompleta, {len(out)} filas)")
                break
        batch = (data.get("_embedded", {}) or {}).get(key, [])
        if not batch:
            break
        out.extend(batch)
        if "next" not in (data.get("_links", {}) or {}):
            break
        page += 1
        time.sleep(sleep)
    return out

# ─────────────────────────────────────────────────────────────────────────────
#  HELPERS DE CLASIFICACIÓN
# ─────────────────────────────────────────────────────────────────────────────
def classify_stage(name):
    s = (name or "").lower()
    for cls, kws in STAGE_RULES:
        if any(k in s for k in kws):
            return cls
    return "other"

def norm_channel(s):
    # Fallback por ETIQUETAS (leads sin el campo Canal). Los nombres devueltos
    # coinciden con las opciones del dropdown de Kommo para que un lead por
    # etiqueta y otro por campo caigan en la MISMA fila.
    s = (s or "").lower()
    if any(k in s for k in ["facebook", "fb ", "meta", "messenger"]): return "Facebook"
    if any(k in s for k in ["instagram", "instragram", "ig "]):       return "Instagram"
    if any(k in s for k in ["tiktok", "tik tok", "tik-tok"]):         return "Tiktok"
    if any(k in s for k in ["whatsapp", "wsp", "wa "]):               return "WhatsApp directo"
    if any(k in s for k in ["google", "gads", "adword", "sem"]):      return "Google Ads"
    if any(k in s for k in ["organic", "orgánic", "web", "seo"]):     return "Orgánico/Web"
    if any(k in s for k in ["referid", "recomend", "boca"]):          return "Referido"
    if any(k in s for k in ["walk", "tienda", "local", "show", "visita"]): return "Visita tienda"
    if any(k in s for k in ["antiguo", "recompra", "cliente ant"]):   return "Cliente antiguo"
    if any(k in s for k in ["manual", "vendedor"]):                   return "Carga manual vendedora"
    if any(k in s for k in ["bot", "automát", "auto"]):               return "Automático (bot)"
    return "Otro"

def contract_ts(lead, contract_field_id):
    """Timestamp del campo 'Fecha contrato' del lead, o None."""
    if not contract_field_id:
        return None
    for cf in (lead.get("custom_fields_values") or []):
        if cf.get("field_id") == contract_field_id:
            vals = cf.get("values") or []
            if vals:
                v = vals[0].get("value")
                try:
                    return int(v)
                except (TypeError, ValueError):
                    try:
                        return int(float(v))
                    except (TypeError, ValueError):
                        return None
    return None


def channel_icon(name):
    """Emoji para un canal, por palabra clave (sin renombrar el canal)."""
    s = (name or "").lower()
    if any(k in s for k in ["facebook", "fb ", "meta", "messenger"]): return "📘"
    if any(k in s for k in ["instagram", "instragram", "ig "]):       return "📷"
    if any(k in s for k in ["tiktok", "tik tok", "tik-tok"]):         return "🎵"
    if any(k in s for k in ["whatsapp", "wsp"]):                      return "📱"
    if any(k in s for k in ["google", "gads", "adword", "sem"]):      return "🔍"
    if any(k in s for k in ["organic", "orgánic", "web", "seo"]):     return "🌐"
    if any(k in s for k in ["referid", "recomend", "boca"]):          return "🤝"
    if any(k in s for k in ["walk", "tienda", "visita", "local"]):    return "🚶"
    if any(k in s for k in ["antiguo", "recompra", "cliente ant"]):   return "🔁"
    if any(k in s for k in ["manual", "vendedor"]):                   return "✍"
    if any(k in s for k in ["bot", "automát", "auto"]):               return "⚙"
    return "📦"

def detect_channel(lead, source_field_id):
    # 1) Campo "Canal" de Kommo: se usa el valor TAL CUAL lo eligen las vendedoras
    #    (no se renombra), para que el dashboard coincida con la lista de Kommo.
    if source_field_id:
        for cf in (lead.get("custom_fields_values") or []):
            if cf.get("field_id") == source_field_id:
                vals = cf.get("values") or [{}]
                raw = str(vals[0].get("value", "")).strip()
                if raw:
                    return raw
    # 2) Fallback por etiquetas (legado): sí se normaliza para agrupar variantes.
    for t in ((lead.get("_embedded", {}) or {}).get("tags") or []):
        ch = norm_channel(t.get("name", ""))
        if ch != "Otro":
            return ch
    # 3) Sin canal marcado: se clasifica por quién creó el lead.
    return "Automático (bot)" if lead.get("created_by") == 0 else "Carga manual vendedora"

def detect_suc(vname, lead):
    for t in ((lead.get("_embedded", {}) or {}).get("tags") or []):
        n = t.get("name", "").lower()
        if "mia" in n or "plaza" in n:   return "Mia Plaza"
        if "buenos" in n or "aires" in n: return "Buenos Aires"
        if "central" in n:                return "Central"
    cfg = vendor_cfg(vname)
    return cfg["suc"] if cfg else "Sin sucursal"

# ─────────────────────────────────────────────────────────────────────────────
#  PERIODO
# ─────────────────────────────────────────────────────────────────────────────
# Hora de BOLIVIA (UTC-4): el runner de GitHub Actions corre en UTC, así que
# datetime.now() marcaba 4h adelantado (el "Actualizado 22:10" era 18:10 real).
now   = datetime.datetime.utcnow() - datetime.timedelta(hours=4)
YEAR  = ARGS.year  or now.year
MONTH = ARGS.month or now.month
DIM   = calendar.monthrange(YEAR, MONTH)[1]
CURDAY = now.day if (YEAR == now.year and MONTH == now.month) else DIM
DIA_SUC = f"{YEAR:04d}-{MONTH:02d}-{CURDAY:02d}"   # (22/12) la tienda de cada uno: la de hoy, o la del último día del mes cerrado
# ⚠️ Los límites del mes van con huso horario de BOLIVIA (§4ew). Eran datetimes "naive", y
# `.timestamp()` los interpreta en la zona del runner (UTC en GitHub Actions): el mes
# empezaba y terminaba a las 20:00 del día anterior en Bolivia, así que las ventas cargadas
# entre las 20:00 y las 24:00 del último día caían en el mes siguiente (y las del 1° entre
# las 00:00 y las 04:00 UTC en el anterior). Con tzinfo el epoch es el mismo en cualquier
# máquina. Todo lo que usa estas fechas lo hace por `.timestamp()`.
BOL_TZ  = datetime.timezone(datetime.timedelta(hours=-4))
m_start = datetime.datetime(YEAR, MONTH, 1, tzinfo=BOL_TZ)
m_end   = datetime.datetime(YEAR, MONTH, DIM, 23, 59, 59, tzinfo=BOL_TZ)
pmo = MONTH - 1 or 12
pyr = YEAR if MONTH > 1 else YEAR - 1
p_start = datetime.datetime(pyr, pmo, 1, tzinfo=BOL_TZ)
# Mes anterior COMPLETO (para comparativo semanal real). La métrica "mismo día"
# se calcula aparte filtrando por día <= CURDAY (leads_sd).
p_end   = datetime.datetime(pyr, pmo, calendar.monthrange(pyr, pmo)[1], 23, 59, 59, tzinfo=BOL_TZ)

# ─────────────────────────────────────────────────────────────────────────────
#  AGREGACIÓN POR VENDEDORA
# ─────────────────────────────────────────────────────────────────────────────
# ── Horario laboral por vendedora (hora Bolivia, UTC-4) ──────────────────────
# El "tiempo de respuesta" se mide SOLO dentro de la jornada: el reloj se pausa
# de noche, en la pausa de mediodía (Central/Bs Aires) y los domingos.
BOLIVIA_OFFSET = -4 * 3600
# Ventanas por día de semana (0=Lun … 6=Dom). Día ausente = cerrado (domingo).
# Formato de ventana: (h_ini, m_ini, h_fin, m_fin).
SCHED_A = {  # Mia Plaza (Mirian y Jonathan): Lun–Sáb 9–21 corrido; Dom 10–16 (06/11, dueño: «los domingos es de 10 a 16:00 banzer y mia plaza»)
    0: [(9, 0, 21, 0)], 1: [(9, 0, 21, 0)], 2: [(9, 0, 21, 0)],
    3: [(9, 0, 21, 0)], 4: [(9, 0, 21, 0)], 5: [(9, 0, 21, 0)], 6: [(10, 0, 16, 0)],
}
SCHED_B = {  # Buenos Aires: Lun–Vie 9–13 y 15–19 (pausa mediodía); Sáb 9–16 corrido (era también el de Central hasta el 06/11)
    0: [(9, 0, 13, 0), (15, 0, 19, 0)], 1: [(9, 0, 13, 0), (15, 0, 19, 0)],
    2: [(9, 0, 13, 0), (15, 0, 19, 0)], 3: [(9, 0, 13, 0), (15, 0, 19, 0)],
    4: [(9, 0, 13, 0), (15, 0, 19, 0)], 5: [(9, 0, 16, 0)],
}

# (06/11, dueño) «el horario de central es de 8 a 20:00, banzer de 8:30 a 20:30». No dijo nada del sábado: va igual, lun–sáb
# corrido. «Solo banzer y mia plaza atienden domingos» y «los domingos es de 10 a 16:00 banzer y mia plaza».
# Central cierra el domingo.
# (22/12, dueño) «ventura abre de lunes a lunes de 10 a 22».
SCHED_CENTRAL = {d: [(8, 0, 20, 0)] for d in range(6)}
SCHED_BANZER  = {d: ([(8, 30, 20, 30)] if d < 6 else [(10, 0, 16, 0)]) for d in range(7)}
SCHED_VENTURA = {d: [(10, 0, 22, 0)] for d in range(7)}
SCHED_POR_SUC = {"Mia Plaza": SCHED_A, "Central": SCHED_CENTRAL, "Tienda Banzer": SCHED_BANZER,
                 "Buenos Aires": SCHED_B, "Ventura Mall": SCHED_VENTURA}
# nombre (sin tildes) → la sucursal que dice Kommo después del guion («Isabel Robledo - Central»); lo llena main() con /users.
SUC_DE_USUARIO = {}

def sched_for(name, ts=None):
    """El horario de la SUCURSAL de la vendedora (06/11): la de Kommo después del guion; si no, la de VENDOR_CFG.
    Antes iba por el nombre (Mirian e Isabel = Mia Plaza): con Isabel en Central desde noviembre se le medía la respuesta
    con las horas de Mia Plaza."""
    # 🏬 (22/12) la tienda del DÍA del lead: lo de antes de un cambio de tienda se mide con el horario de la de entonces.
    dia = datetime.datetime.fromtimestamp(ts, BOL_TZ).strftime("%Y-%m-%d") if ts else DIA_SUC
    suc = suc_lista(name, dia) or SUC_DE_USUARIO.get(_norm_vend(name)) or (vendor_cfg(name) or {}).get("suc")
    if suc in SCHED_POR_SUC:
        return SCHED_POR_SUC[suc]
    return SCHED_A if "mirian" in (name or "").lower() else SCHED_B

def business_minutes(start_ts, end_ts, sched):
    """Minutos de horario laboral entre dos timestamps UTC (hora Bolivia)."""
    try:
        s = int(start_ts) + BOLIVIA_OFFSET
        e = int(end_ts) + BOLIVIA_OFFSET
    except Exception:
        return 0.0
    if e <= s:
        return 0.0
    DAY = 86400
    total = 0
    cur = s
    guard = 0
    while cur < e and guard < 400:
        guard += 1
        day0 = (cur // DAY) * DAY                 # medianoche Bolivia de ese día
        wd = ((day0 // DAY) + 3) % 7              # epoch = jueves → +3 ⇒ 0=Lun
        nxt = day0 + DAY
        seg_end = min(e, nxt)
        for (h1, m1, h2, m2) in sched.get(wd, []):
            a = max(cur, day0 + h1 * 3600 + m1 * 60)
            b = min(seg_end, day0 + h2 * 3600 + m2 * 60)
            if b > a:
                total += (b - a)
        cur = nxt
    return total / 60.0

def off_hours(ts, sched):
    """True si la acción ocurrió FUERA de la jornada: antes de abrir, después de
    cerrar, o domingo. La pausa de mediodía NO cuenta como fuera de horario
    (se usa el 'sobre' del día: de la apertura al cierre)."""
    try:
        b = int(ts) + BOLIVIA_OFFSET
    except Exception:
        return False
    DAY = 86400
    day0 = (b // DAY) * DAY
    wd = ((day0 // DAY) + 3) % 7
    wins = sched.get(wd)
    if not wins:
        return True                              # día cerrado (domingo)
    start = day0 + min(h1 * 3600 + m1 * 60 for (h1, m1, h2, m2) in wins)
    end = day0 + max(h2 * 3600 + m2 * 60 for (h1, m1, h2, m2) in wins)
    return not (start <= b < end)                # fuera del sobre [apertura, cierre]

# Ventana fija de referencia (SOLO hora del día, pareja para todos): sirve para
# ver "a qué hora entran los leads". En horario = 09:00–20:00; fuera = 20:01–08:59.
# No distingue día de la semana (es una lectura simple de hora, no de jornada).
FIXED_OPEN = 9 * 3600        # 09:00
FIXED_CLOSE = 20 * 3600      # 20:00

def fixed_off(ts):
    """True si el lead entró FUERA de la ventana fija 09:00–20:00 (por hora del día)."""
    try:
        b = int(ts) + BOLIVIA_OFFSET
    except Exception:
        return False
    sec = b % 86400                              # segundos desde medianoche (Bolivia)
    return not (FIXED_OPEN <= sec < FIXED_CLOSE)

def _median(vals):
    if not vals:
        return 0
    s = sorted(vals)
    n = len(s)
    mid = n // 2
    return s[mid] if (n % 2) else (s[mid - 1] + s[mid]) / 2.0

def _tel_tapado(key):
    """El celular para el dashboard público: «•••• 1234» (los últimos 4 dígitos), nunca entero."""
    d = re.sub(r"\D", "", str(key or ""))
    return ("•••• " + d[-4:]) if d else "—"


def norm_phone(raw):
    """Teléfono → clave comparable, para que el detector de duplicados no trate
    '+591 69118641', '69118641' y '691-18641' como tres clientes distintos.
    Quita todo lo que no sea dígito, el prefijo de país 591 (con o sin ceros
    delante) y los ceros iniciales. Devuelve None si no queda un número usable
    (menos de 7 dígitos: fijos de Bolivia son 7-8, celulares 8)."""
    d = re.sub(r"\D", "", raw or "")
    d = d.lstrip("0")                       # 00591… → 591…
    if len(d) > 8 and d.startswith("591"):
        d = d[3:]
    d = d.lstrip("0")
    return d if len(d) >= 7 else None

def lead_units(ld):
    """Unidades de producto del lead (pestaña Productos de Kommo = catalog_elements).
    Cada elemento trae metadata.quantity; si falta, cuenta como 1 unidad."""
    total = 0
    for ce in ((ld.get("_embedded", {}) or {}).get("catalog_elements") or []):
        q = (ce.get("metadata") or {}).get("quantity")
        try:
            total += int(float(q))
        except (TypeError, ValueError):
            total += 1
    return total

def build_products(won, user_map):
    """Lista de productos vendidos del mes: por cada elemento del catálogo, unidades
    totales y desglose por vendedora. Población = cierres del mes (won, incluye los
    de leads de meses anteriores). Los nombres se resuelven con una consulta extra
    a /catalogs/{id}/elements (el embed del lead solo trae id + cantidad)."""
    agg = {}                                   # element_id -> {qty, byV, cat}
    cat_ids = set()
    con = 0; sin = 0                           # cierres con/sin productos registrados
    for ld in (won or []):
        ces = (ld.get("_embedded", {}) or {}).get("catalog_elements") or []
        if ces:
            con += 1
        else:
            sin += 1
        raw = user_map.get(ld.get("responsible_user_id")) or ""
        nm = raw.split(" - ", 1)[0].strip() if raw else ""
        for ce in ces:
            eid = ce.get("id")
            md = ce.get("metadata") or {}
            if md.get("catalog_id"):
                cat_ids.add(md.get("catalog_id"))
            try:
                q = int(float(md.get("quantity")))
            except (TypeError, ValueError):
                q = 1
            a = agg.setdefault(eid, {"qty": 0, "byV": defaultdict(int)})
            a["qty"] += q
            if nm:
                a["byV"][nm] += q
    names = {}
    for cid in cat_ids:
        for el in fetch_paginated(f"/catalogs/{cid}/elements", {}, "elements", max_pages=20, esencial=False):
            names[el.get("id")] = el.get("name", "")
    items = sorted(
        [{"name": names.get(eid) or f"Producto #{eid}", "qty": a["qty"],
          "byV": sorted([{"name": k, "qty": v} for k, v in a["byV"].items()],
                        key=lambda r: -r["qty"])}
         for eid, a in agg.items()],
        key=lambda r: -r["qty"])
    return {"total": sum(i["qty"] for i in items), "conProducto": con,
            "sinProducto": sin, "items": items}

def blank_vendor():
    return dict(leads=0, cierres=0, value=0, pipeline=0, noResp=0, agendado=0, interesado=0, unidades=0, atendido=0,
                cotizacion=0, nueva=0, calif=0, manual=0, bot=0, u24=0, nunca=0,
                tarde=0, backlog=0, fuera=0, entra_dentro=0, entra_fuera=0, fix_dentro=0, fix_fuera=0, resp_minutes=[], stage=defaultdict(int),
                leads_sd=0, cierres_sd=0, value_sd=0, agendado_sd=0,
                wl=[0,0,0,0,0], wc=[0,0,0,0,0], wm=[0,0,0,0,0], wu=[0,0,0,0,0],
                wrl=[[],[],[],[],[]],
                # 🛒 (335) las ventas del panel sin ficha en Kommo: entregadas (c, bs), por entregar (p, pbs) y lo que suman al pipeline
                pz_c=0, pz_bs=0.0, pz_p=0, pz_pbs=0.0, pz_pipe=0.0, pz_pipe_sd=0.0)

def _bs_json(x):
    """Bs para el JSON: con centavos solo si los hay (los de Kommo son enteros; los del panel pueden traer centavos)."""
    r = round(float(x or 0), 2)
    return int(r) if r == int(r) else r

def _panel_sumar(vcur, vprev, suc_of, panel_ventas):
    """🛒 (335) Suma las ventas del panel sin ficha en Kommo a cada vendedora, este mes y el anterior: las entregadas a cierres, a lo
    cerrado, a su semana y al pipeline; las que faltan entregar, solo al pipeline. La vendedora se empareja con su nombre de Kommo
    sin tildes ni mayúsculas («Carola Chavez» del panel = «Carola Chávez» de Kommo); la que no está en Kommo entra con el del panel."""
    if not panel_ventas:
        return
    nombres = {}
    for nm in list(vprev.keys()) + list(vcur.keys()):     # el nombre de Kommo (el de este mes manda)
        nombres[_norm_vend(nm)] = nm
    for clave, vd in (("cur", vcur), ("prev", vprev)):
        for nk, o in (panel_ventas.get(clave) or {}).items():
            nm = nombres.get(nk) or o.get("name") or nk
            nombres[nk] = nm
            d = vd[nm]
            if nm not in suc_of:          # la que no está en Kommo: su tienda de Kommo o de VENDOR_CFG
                suc_of[nm] = suc_lista(nm, DIA_SUC) or SUC_DE_USUARIO.get(nk) or (vendor_cfg(nm) or {}).get("suc") or "Sin sucursal"
            for dia, bs, ent in (o.get("ventas") or []):
                wk = min(4, max(0, (int(dia) - 1) // 7))
                if ent:
                    d["cierres"] += 1; d["value"] += bs; d["pz_c"] += 1; d["pz_bs"] += bs
                    d["wc"][wk] += 1; d["wm"][wk] += bs
                    if dia <= CURDAY:
                        d["cierres_sd"] += 1; d["value_sd"] += bs
                else:
                    d["pz_p"] += 1; d["pz_pbs"] += bs
                d["pipeline"] += bs; d["pz_pipe"] += bs
                if dia <= CURDAY:
                    d["pz_pipe_sd"] += bs

def aggregate(leads, stage_map, user_map, events, source_field_id, now_ts, won_leads=None):
    vd = defaultdict(blank_vendor)
    suc_of = {}
    backlog_rows = []
    _pipe_seen = set()   # ids ya sumados al pipeline (evita doble conteo con won)
    for ld in leads:
        rid = ld.get("responsible_user_id")
        raw_name = user_map.get(rid)
        if not raw_name:
            continue
        # Los usuarios de Kommo vienen como "Nombre Apellido - Sucursal".
        # Separamos: el nombre limpio es la clave; el sufijo es la sucursal.
        if " - " in raw_name:
            name, _suc_suffix = [p.strip() for p in raw_name.split(" - ", 1)]
        else:
            name, _suc_suffix = raw_name.strip(), None
        d = vd[name]
        d["leads"] += 1
        # semana del mes (0..4) por fecha de creación + conteo "mismo día"
        _cre = ld.get("created_at", 0)
        try:
            _day = datetime.datetime.fromtimestamp(_cre, BOL_TZ).day   # (25/10, CRM-05) el día en Bolivia, no en el reloj del runner (UTC)
        except Exception:
            _day = 1
        _wk = min(4, (_day - 1) // 7)
        d["wl"][_wk] += 1
        # lead que INGRESA dentro vs fuera del horario laboral (según el responsable)
        if _cre:
            if off_hours(_cre, sched_for(name, _cre)):
                d["entra_fuera"] += 1
            else:
                d["entra_dentro"] += 1
            # ventana fija (solo hora del día, pareja para todos)
            if fixed_off(_cre):
                d["fix_fuera"] += 1
            else:
                d["fix_dentro"] += 1
        if _day <= CURDAY:
            d["leads_sd"] += 1
        if name not in suc_of:
            suc_of[name] = _suc_suffix or detect_suc(name, ld)
        st = stage_map.get(ld.get("status_id"), {"name": "—", "cls": "other"})
        d["stage"][st["name"]] += 1
        cls = st["cls"]
        # PIPELINE = monto de leads con precio en cualquier etapa (menos perdidos)
        _pr = ld.get("price") or 0
        if _pr > 0 and cls != "perdido":
            d["pipeline"] += _pr; _pipe_seen.add(ld.get("id"))
        # Cierres/montos (cerrado) se cuentan por FECHA CONTRATO (bloque won), no aquí.
        if cls == "no_resp":
            d["noResp"] += 1
        elif cls == "agendado":
            d["agendado"] += 1; d["calif"] += 1
            if _day <= CURDAY: d["agendado_sd"] += 1
        elif cls == "cotizacion":
            d["cotizacion"] += 1; d["calif"] += 1
        elif cls == "interesado":
            d["interesado"] += 1; d["calif"] += 1
        elif cls == "atendido":
            d["atendido"] += 1                 # respondida, pero NO cuenta como calificado
        elif cls == "nueva":
            d["nueva"] += 1
        if ld.get("created_by") == 0: d["bot"] += 1
        else:                          d["manual"] += 1
        # velocidad de respuesta vía eventos humanos
        ev = events.get(ld.get("id"))
        created = ld.get("created_at", 0)
        # "Sin seguimiento" = lead abierto que la vendedora no ha tocado/respondido +72h.
        # Excluye solo los cerrados (comprador y perdido/cancelado). "No Responden" SÍ
        # cuenta: aunque el cliente no conteste, sigue necesitando una 2ª cadencia de contacto.
        is_open = cls not in ("compradores", "perdido")
        stale_days = 0; never = False
        first_seg = ev.get("first") if ev else None
        # acción que ocurre en el mismo minuto de creación = automática (no es respuesta real)
        if first_seg and (first_seg - created) < 60:
            # (29/11, Jarvis #35) …pero la PRIMERA acción después de ese minuto sí es la respuesta: antes se perdía el lead entero
            first_seg = min((t for t in ((ev or {}).get("segs") or []) if t and (t - created) >= 60), default=None)
        if first_seg:
            mins = max(0, (first_seg - created) / 60)                    # reloj de pared (disciplina <24h)
            biz = business_minutes(created, first_seg, sched_for(name, created))  # reloj laboral (tiempo de respuesta)
            d["resp_minutes"].append(biz)                               # la respuesta se mide en horario hábil
            if mins <= 1440: d["u24"] += 1; d["wu"][_wk] += 1            # "<24h" sigue siendo reloj de pared
            else:            d["tarde"] += 1
            # mediana semanal del tiempo de respuesta (horario hábil), indexada por la
            # semana en que ENTRÓ el lead (más intuitivo que la semana de la acción)
            d["wrl"][_wk].append(biz)
            # reconocimiento: atendió el lead FUERA de su horario (madrugada, noche,
            # o domingo). No la penaliza — suma como dedicación extra.
            if off_hours(first_seg, sched_for(name, first_seg)):
                d["fuera"] += 1
        else:
            never = not (ev and ev.get("last"))   # nunca tocado = ningún evento humano
            if never:
                d["nunca"] += 1
        # backlog / "sin seguimiento" usa el ÚLTIMO toque humano (cualquiera), o la creación
        last_touch = (ev.get("last") if ev else None) or created
        stale_days = (now_ts - last_touch) / 86400
        if stale_days > 3 and is_open:
            d["backlog"] += 1
        # fila de backlog real (lead estancado y abierto)
        if is_open and (stale_days > 3 or never):
            ld_name = (ld.get("name") or "").strip() or f"Lead #{ld.get('id')}"
            if re.search(r"\d{7}", ld_name) and not ld_name.startswith("Lead #"):   # 🔐 (29/11) un lead con el celular por nombre: no al index.html público
                ld_name = f"Lead #{ld.get('id')}"
            backlog_rows.append({"c": ld_name, "id": ld.get("id"), "e": st["name"], "r": name,
                                 "d": int(round(stale_days)), "nh": never, "ct": created})

    # ── VENTAS por FECHA CONTRATO (campo manual = lo que filtra Kommo) ──
    for ld in (won_leads or []):
        raw = user_map.get(ld.get("responsible_user_id"))
        if not raw:
            continue
        nm = raw.split(" - ", 1)[0].strip() if " - " in raw else raw.strip()
        dd = vd[nm]; price = ld.get("price") or 0
        dd["cierres"] += 1; dd["value"] += price
        dd["unidades"] += lead_units(ld)          # el dinero sigue saliendo del Presupuesto (price)
        if ld.get("id") not in _pipe_seen and price > 0:
            dd["pipeline"] += price; _pipe_seen.add(ld.get("id"))
        _ct = ld.get("_contract_ts") or 0
        try:
            _cd = datetime.datetime.fromtimestamp(_ct, BOL_TZ).day
        except Exception:
            _cd = 1
        _wk = min(4, (_cd - 1) // 7)
        dd["wc"][_wk] += 1; dd["wm"][_wk] += price
        if _cd <= CURDAY:
            dd["cierres_sd"] += 1; dd["value_sd"] += price
        if nm not in suc_of:
            suc_of[nm] = (raw.split(" - ", 1)[1].strip() if " - " in raw
                          else detect_suc(nm, ld))
    return vd, suc_of, backlog_rows

# ─────────────────────────────────────────────────────────────────────────────
#  CONSTRUCCIÓN DE window.PANEL_DATA
# ─────────────────────────────────────────────────────────────────────────────
def build_panel_data(cur, prev, stage_map, user_map, events, source_field_id, contact_phone=None, won=None, won_prev=None, pipe_by_name=None, pipe_prev_by_name=None, channel_enums=None, loss_field_id=None, loss_reasons_map=None, metas_panel=None, panel_ventas=None):
    now_ts = time.time()
    vcur, suc_of, backlog_rows = aggregate(cur, stage_map, user_map, events, source_field_id, now_ts, won_leads=won)
    vprev, suc_prev, _  = aggregate(prev, stage_map, user_map, {}, source_field_id, now_ts, won_leads=won_prev)
    _panel_sumar(vcur, vprev, suc_of, panel_ventas)   # 🛒 (335) antes de ordenar: el orden y la corona ya las cuentan

    names = list(vcur.keys())
    # ordena: por cierres desc, así el color/índice es estable
    names.sort(key=lambda n: (-vcur[n]["cierres"], -vcur[n]["leads"]))
    # 👥 (25/10, auditoría Codex/Astra CRM-03) La que trabajó el mes anterior y este mes no tiene NADA (ni leads ni cierres)
    # también va en el equipo, con 0 y `soloPrev`, AL FINAL (no le cambia el color ni el orden a las de este mes). Sin esto
    # desaparecía del «mes anterior»: Ana 1.000 + Beto 9.000 se veía como 1.000, y la caída del equipo no se veía.
    _solo_prev = [n for n in vprev if n not in vcur and (vprev[n]["leads"] or vprev[n]["cierres"] or vprev[n]["value"])]
    _solo_prev.sort(key=lambda n: (-vprev[n]["cierres"], -vprev[n]["leads"], n))
    for _n in _solo_prev:
        vcur[_n]                      # `aggregate` devuelve un defaultdict: la deja en cero
        if _n not in suc_of and _n in suc_prev:
            suc_of[_n] = suc_prev[_n]
    names += _solo_prev
    # 👤 (22/12) la cuenta principal de Kommo no es una vendedora: sin ventas ni montos no lleva ficha (sus leads no son de nadie)
    _generales = [n for n in names if _norm_vend(n) in USUARIOS_GENERALES
                  and not any(vcur[n][k] or (n in vprev and vprev[n][k]) for k in ("cierres", "value", "pipeline"))
                  and not (pipe_by_name or {}).get(n)]
    for _n in _generales:
        print(f"  👤 la cuenta general de Kommo no lleva ficha: {vcur[_n]['leads']} lead(s) sin vendedora asignada")
        vcur.pop(_n, None); names.remove(_n)

    # ── calidad de datos REAL (recorre los leads del mes una vez) ──
    _abiertos_sin_valor = 0
    _sin_suc = 0
    _contact_leads = defaultdict(int)   # contact_id -> # de leads (para duplicados)
    for ld in cur:
        st = stage_map.get(ld.get("status_id"), {"cls": "other"})
        _is_open = st["cls"] not in ("compradores", "perdido")
        if _is_open and not (ld.get("price") or 0):
            _abiertos_sin_valor += 1
        # sin sucursal: ni tag ni sufijo de vendedora
        _has_suc = False
        for t in ((ld.get("_embedded", {}) or {}).get("tags") or []):
            n = t.get("name", "").lower()
            if any(k in n for k in ("mia", "plaza", "buenos", "aires", "central")):
                _has_suc = True; break
        if not _has_suc:
            rn = user_map.get(ld.get("responsible_user_id"), "")
            if " - " not in rn:
                _sin_suc += 1
        for c in ((ld.get("_embedded", {}) or {}).get("contacts") or []):
            if c.get("id"): _contact_leads[c["id"]] += 1
    _dup_contactos = sum(1 for c, n in _contact_leads.items() if n >= 2)
    _dup_fichas    = sum(n for c, n in _contact_leads.items() if n >= 2)

    # ── duplicados por TELÉFONO (mismo cliente en 2+ fichas) ──
    # contact_phone: {contact_id: [(clave_normalizada, tel_como_lo_escribieron), …]}
    contact_phone = contact_phone or {}
    phone_groups = defaultdict(list)   # clave normalizada -> [(lead_id, vendedora, etapa)]
    phone_shown  = {}                  # clave normalizada -> cómo lo escribieron (para mostrar)
    for ld in cur:
        rn = user_map.get(ld.get("responsible_user_id"), "")
        vend = rn.split(" - ")[0].strip() if rn else "—"
        stg = stage_map.get(ld.get("status_id"), {"name": "—"})["name"]
        seen = set()   # un lead entra una sola vez por teléfono, aunque lo repitan sus contactos
        for c in ((ld.get("_embedded", {}) or {}).get("contacts") or []):
            for key, shown in (contact_phone.get(c.get("id")) or []):
                if key in seen:
                    continue
                seen.add(key)
                phone_groups[key].append((ld.get("id"), vend, stg))
                phone_shown.setdefault(key, shown)
    dup_rows = []
    for key, items in phone_groups.items():
        if len(items) >= 2:
            vends = sorted(set(i[1] for i in items))
            stgs  = sorted(set(i[2] for i in items))
            # 🔐 (29/11, auditoría de Jarvis) el index.html es PÚBLICO: del celular solo salen los últimos 4 números
            dup_rows.append({"phone": _tel_tapado(key), "_k": key,
                             "fichas": len(items),
                             "vendedoras": " · ".join(vends), "etapas": " · ".join(stgs),
                             "leadIds": [i[0] for i in items],
                             # responsable y etapa FICHA POR FICHA: sin esto la tabla dice
                             # "Isabel · Mirian" sin decir cuál ficha es de quién (bitácora §4cd)
                             "detalle": [{"id": i[0], "vend": i[1], "etapa": i[2]} for i in items],
                             # dos problemas distintos: una vendedora que se duplica a sí misma
                             # es método de registro; dos vendedoras es disputa de cartera
                             "tipo": "Auto-duplicado" if len(vends) == 1 else "Choque",
                             "estado": "Fusionar" if "Compradores" in stgs else "Revisar"})
    # más fichas primero; a igual cantidad, los choques antes que los auto-duplicados
    dup_rows.sort(key=lambda r: (-r["fichas"], r["tipo"] != "Choque", r["_k"]))
    for r in dup_rows:
        r.pop("_k", None)
    _dup_choques = sum(1 for r in dup_rows if r["tipo"] == "Choque")
    _dup_auto    = len(dup_rows) - _dup_choques
    if contact_phone:   # solo si pudimos leer teléfonos, sustituye el conteo por el real
        _dup_contactos = len(dup_rows)
        # fichas DISTINTAS: un lead con dos teléfonos puede caer en dos grupos
        _dup_fichas    = len({i for r in dup_rows for i in r["leadIds"]})

    team = []
    for i, name in enumerate(names):
        d = vcur[name]; pv = vprev.get(name, blank_vendor())
        cfg = vendor_cfg(name) or {}
        u24pct = round(d["u24"] / d["leads"] * 100) if d["leads"] else 0
        v_tone = "green" if u24pct >= 70 else "amber" if u24pct >= 40 else "red"
        conv = round(d["cierres"] / d["leads"] * 100, 1) if d["leads"] else 0
        ticket = round(d["value"] / d["cierres"]) if d["cierres"] else 0
        avg_resp = _median(d["resp_minutes"])
        prom = (f"{avg_resp/60:.1f} h" if avg_resp >= 60 else f"{avg_resp:.0f} min") if avg_resp else "—"
        resp_n = len(d["resp_minutes"])
        resp_pct = round(resp_n / d["leads"] * 100) if d["leads"] else 0
        califpct = round(d["calif"] / d["leads"] * 100) if d["leads"] else 0
        norpct   = round(d["noResp"] / d["leads"] * 100) if d["leads"] else 0
        pv_ticket = round(pv["value_sd"] / pv["cierres_sd"]) if pv["cierres_sd"] else 0
        prev_leads_sd = pv["leads_sd"]   # leads del mes anterior al mismo día -> MoM justo
        # semanal real (5 semanas: 1-7, 8-14, 15-21, 22-28, 29-31)
        u24w = [ (round(d["wu"][k] / d["wl"][k] * 100) if d["wl"][k] else None) for k in range(5) ]
        # promedio de minutos de 1ª acción humana por semana (None si no hubo acciones esa semana)
        prw = [ (round(_median(d["wrl"][k])) if d["wrl"][k] else None) for k in range(5) ]
        weekly      = {"c": d["wc"], "m": [_bs_json(x) for x in d["wm"]], "u24": u24w, "prw": prw}
        weekly_prev = {"c": pv["wc"], "m": [_bs_json(x) for x in pv["wm"]]}
        _meta_panel = (metas_panel or {}).get(_norm_vend(name))   # 🎯 (175) la meta en Bs cargada en el panel, si la hay
        team.append({
            "ini": cfg.get("ini") or "".join([p[0] for p in name.split()[:2]]).upper(),
            "name": name,
            "suc": suc_of.get(name, "Sin sucursal"),
            "color": cfg.get("color") or DEFAULT_COLORS[i % len(DEFAULT_COLORS)],
            "photo": "",
            "leads": d["leads"], "prevLeads": prev_leads_sd, "cierres": d["cierres"],
            "conv": conv, "ticket": ticket, "value": _bs_json(d["value"]),
            # 🛒 (335) el pipeline de Kommo + lo vendido en el panel sin ficha (entregado o no)
            "pipeline": (int(round(pipe_by_name.get(name, 0) + d["pz_pipe"])) if pipe_by_name is not None else _bs_json(d["pipeline"])),
            "calif": d["calif"], "califPct": califpct,
            "noResp": d["noResp"], "noRespPct": norpct,
            "agendado": d["agendado"], "interesado": d["interesado"], "u24": u24pct, "promTxt": prom,
            "promMin": int(round(avg_resp)) if avg_resp else None,
            "fueraHorario": d["fuera"],
            "respPct": resp_pct, "respN": resp_n,
            "tarde": d["tarde"], "nunca": d["nunca"], "backlog": d["backlog"],
            "unidades": d["unidades"],
            # (25/10, CRM-03) a la que solo trabajó el mes anterior no se le inventa una meta: si está en VENDOR_CFG (sigue en
            # el equipo) lleva la suya; si no, 0 (no infla la meta del equipo).
            "metaCierres": cfg.get("metaCierres", 0 if name in _solo_prev else max(8, d["cierres"] + 5)),
            # 🎯 (13/11, mejora 175) la meta en Bs: la del PANEL de pedidos si la tiene para este mes; si no, la de siempre.
            "metaMonto": _meta_panel if _meta_panel else cfg.get("metaMonto", 0 if name in _solo_prev else _bs_json(max(20000, d["value"]))),
            "v": v_tone,
            "prev": {"leads": prev_leads_sd, "cierres": pv["cierres_sd"],
                     "visitas": pv["agendado_sd"], "ticket": pv_ticket, "value": _bs_json(pv["value_sd"]),
                     "pipeline": (int(round(pipe_prev_by_name.get(name, 0) + pv["pz_pipe_sd"])) if pipe_prev_by_name is not None else 0),
                     "leadsFull": pv["leads"], "cierresFull": pv["cierres"], "valueFull": _bs_json(pv["value"])},
            "origen": {"manual": d["manual"], "bot": d["bot"]},
            "weekly": weekly, "weeklyPrev": weekly_prev,
        })
        if prev_leads_sd == 0 and d["leads"] > 0:
            team[-1]["nuevo"] = True
        if name in _solo_prev:
            team[-1]["soloPrev"] = True
        if _meta_panel:
            team[-1]["metaFuente"] = "panel"   # el dashboard no deja que lo guardado en el navegador la tape
        if d["pz_c"] or d["pz_p"]:
            # 🛒 (335) lo que de sus números viene del panel sin ficha en Kommo (ya está sumado arriba): c entregadas por Bs bs
            # (en cierres y cerrado) y p por entregar por Bs pbs (solo en el pipeline). Solo números: ni clientes ni OC.
            team[-1]["panel"] = {"c": d["pz_c"], "bs": _bs_json(d["pz_bs"]), "p": d["pz_p"], "pbs": _bs_json(d["pz_pbs"])}
        _pd = ((panel_ventas or {}).get("parece") or {}).get(_norm_vend(name))
        if _pd and _pd.get("n"):
            # ⚠️ (16/11) ventas del panel sin ficha con el mismo monto que una venta de Kommo suya sin unir: n (Bs bs, c de ellas en
            # cierres). Ya están sumadas en sus números (no se resta nada): es solo el aviso. Solo números.
            team[-1]["panelDoble"] = {"n": _pd["n"], "bs": _bs_json(_pd["bs"]), "c": _pd.get("c", 0)}

    # ── globales ──
    G_leads   = sum(t["leads"] for t in team)
    G_prev    = sum(t["prevLeads"] for t in team)
    G_cierres = sum(t["cierres"] for t in team)
    G_value   = _bs_json(sum(t["value"] for t in team))
    G_pipeline = sum(t["pipeline"] for t in team)
    G_ticket  = round(G_value / G_cierres) if G_cierres else 0
    G_unidades = sum(t["unidades"] for t in team)

    # ── etapas globales ──
    stage_tot = defaultdict(int)
    for n in names:
        for sn, c in vcur[n]["stage"].items():
            stage_tot[sn] += c
    total_st = sum(stage_tot.values()) or 1
    stagesGlobal = [{"name": sn, "count": c, "pct": round(c / total_st * 100),
                     "color": STAGE_COLORS.get(sn, "#9AA3AF")}
                    for sn, c in sorted(stage_tot.items(), key=lambda x: -x[1])]

    # ── métricas ──
    noResp = sum(t["noResp"] for t in team)
    backlog = sum(t["backlog"] for t in team)
    nunca = sum(t["nunca"] for t in team)
    agendado_tot = sum(t["agendado"] for t in team)
    interes_tot = sum(vcur[n]["interesado"] for n in names)
    _all_resp = [m for n in names for m in vcur[n]["resp_minutes"]]
    _avg_g = _median(_all_resp)
    # tiempo de respuesta global por semana de entrada (mediana de todo lo agrupado),
    # para el sparkline real de la ficha del Resumen. Semanas sin datos se rellenan
    # con la mediana global para que la línea quede continua (sin huecos).
    _fill = int(round(_avg_g)) if _avg_g else 0
    _resp_weekly = []
    for _k in range(5):
        _wk = [m for n in names for m in vcur[n]["wrl"][_k]]
        _resp_weekly.append(int(round(_median(_wk))) if _wk else _fill)
    metrics = {
        "promPrimera": (f"{_avg_g/60:.1f} h" if _avg_g >= 60 else f"{_avg_g:.0f} min") if _avg_g else "—",
        "promPrimeraMin": int(round(_avg_g)) if _avg_g else 0,
        "respWeekly": _resp_weekly,
        "respPct": round(len(_all_resp) / G_leads * 100) if G_leads else 0,
        "noResp": noResp, "noRespPct": round(noResp / G_leads * 100) if G_leads else 0,
        "backlog": backlog, "backlogPct": round(backlog / G_leads * 100) if G_leads else 0,
        "criticos7d": 0,   # se calcula real más abajo desde backlog_rows
        "nuncaTocados": nunca,
        "sinSucursalFichas": _sin_suc,
        "sinSucursalPct": round(_sin_suc / G_leads * 100) if G_leads else 0,
        "abiertosSinValor": _abiertos_sin_valor,
        "abiertosSinValorPct": round(_abiertos_sin_valor / G_leads * 100) if G_leads else 0,
        "duplicadosTel": _dup_contactos, "duplicadosFichas": _dup_fichas,
        "duplicadosChoques": _dup_choques, "duplicadosAuto": _dup_auto,
        "interesado": interes_tot, "agendado": agendado_tot,
    }

    # ── origen / canales ──
    man = sum(t["origen"]["manual"] for t in team)
    bot = sum(t["origen"]["bot"] for t in team)
    tot_o = man + bot or 1
    origin = {"manual": man, "manualPct": round(man / tot_o * 100),
              "auto": bot, "autoPct": round(bot / tot_o * 100)}

    # canales agregados a partir de detect_channel sobre los leads del mes.
    # CONVERSIÓN HONESTA POR COHORTE: los "cierres" de un canal cuentan SOLO los
    # leads que ENTRARON este mes Y cerraron este mes (misma población que los
    # "leads"), así la tasa nunca supera el 100%. Los cierres de este mes cuyo lead
    # entró en meses anteriores van a una fila aparte de reconciliación, para que
    # el total de cierres siga cuadrando con el cerrado del mes (caja).
    def _vname_of(ld):
        raw = user_map.get(ld.get("responsible_user_id")) or ""
        return raw.split(" - ", 1)[0].strip() if raw else ""
    # DIAG: ¿cuántos leads del mes tienen el campo Canal con valor? ¿qué valores?
    _cf_vals = {}
    for ld in cur:
        for cf in (ld.get("custom_fields_values") or []):
            if cf.get("field_id") == source_field_id:
                v = str(((cf.get("values") or [{}])[0]).get("value", "")).strip()
                if v:
                    _cf_vals[v] = _cf_vals.get(v, 0) + 1
    _DIAG.append(f"cur_con_canal={sum(_cf_vals.values())}/{len(cur)} · valores={_cf_vals}")
    cur_ids = {ld.get("id") for ld in cur}
    ch_agg = defaultdict(lambda: dict(leads=0, cierres=0, value=0))
    # Siembra TODAS las opciones del dropdown de Kommo (aparecen aunque tengan 0),
    # para que la tabla muestre la lista completa de canales del CRM.
    for opt in (channel_enums or []):
        _ = ch_agg[opt]
    # desglose canal × vendedora (quién aporta cada canal)
    ch_by_v = defaultdict(lambda: defaultdict(lambda: dict(leads=0, cierres=0)))
    carry = dict(cierres=0, value=0)                       # cierres de meses anteriores
    carry_by_v = defaultdict(lambda: dict(leads=0, cierres=0))
    carry_by_ch = defaultdict(int)                         # … desglosado también por canal
    carry_man = 0; carry_bot = 0                           # … y por tipo de carga (manual/bot)
    man_close = 0; bot_close = 0                           # cierres de cohorte por tipo de carga
    for ld in cur:
        ch = detect_channel(ld, source_field_id)
        ch_agg[ch]["leads"] += 1
        nm = _vname_of(ld)
        if nm:
            ch_by_v[ch][nm]["leads"] += 1
    for ld in (won or []):
        nm = _vname_of(ld)
        val = ld.get("price") or 0
        ch = detect_channel(ld, source_field_id)
        if ld.get("id") in cur_ids:                        # mismo mes: cuenta al canal
            ca = ch_agg[ch]
            ca["cierres"] += 1; ca["value"] += val
            if nm:
                ch_by_v[ch][nm]["cierres"] += 1
            if ld.get("created_by") == 0:                  # tasa de cierre por tipo de carga
                bot_close += 1
            else:
                man_close += 1
        else:                                              # entró antes: fila de reconciliación
            carry["cierres"] += 1; carry["value"] += val
            carry_by_ch[ch] += 1
            if ld.get("created_by") == 0:                  # tipo de carga del lead original
                carry_bot += 1
            else:
                carry_man += 1
            if nm:
                carry_by_v[nm]["cierres"] += 1
    channels = []
    for ch, a in sorted(ch_agg.items(), key=lambda x: -x[1]["leads"]):
        conv = round(a["cierres"] / a["leads"] * 100) if a["leads"] else 0
        cls = "green" if (a["leads"] >= 5 and conv >= 10) else "red" if a["leads"] >= 5 else "muted"
        byV = sorted(
            [{"name": nm, "leads": x["leads"], "cierres": x["cierres"]}
             for nm, x in ch_by_v[ch].items()],
            key=lambda r: -r["leads"])
        channels.append({
            "ic": channel_icon(ch), "name": ch, "leads": a["leads"],
            "pct": round(a["leads"] / (G_leads or 1) * 100), "cierres": a["cierres"],
            "conv": conv, "ticket": round(a["value"] / a["cierres"]) if a["cierres"] else 0,
            "pipeline": a["value"], "cls": cls, "byV": byV,
        })
    if carry["cierres"]:
        carry_byV = sorted(
            [{"name": nm, "leads": 0, "cierres": x["cierres"]}
             for nm, x in carry_by_v.items()],
            key=lambda r: -r["cierres"])
        carry_byCh = sorted(
            [{"name": ch, "ic": channel_icon(ch), "cierres": n}
             for ch, n in carry_by_ch.items()],
            key=lambda r: -r["cierres"])
        channels.append({
            "ic": "↩", "name": "Cerrados de meses anteriores", "leads": 0,
            "pct": 0, "cierres": carry["cierres"], "conv": 0,
            "ticket": round(carry["value"] / carry["cierres"]) if carry["cierres"] else 0,
            "pipeline": carry["value"], "cls": "carry", "carry": True,
            "byV": carry_byV, "byCh": carry_byCh,
            "manual": carry_man, "bot": carry_bot,
        })
    # 🛒 (335) Las ventas del panel sin ficha en Kommo, en su propia fila (como la de meses anteriores: sin leads ni conversión), para
    # que la tabla de canales siga sumando los cierres del mes. «pipeline» acá es lo cerrado, como en las otras filas de canales.
    _pz_names = [n for n in names if vcur[n]["pz_c"] or vcur[n]["pz_p"]]
    if _pz_names:
        _pz_c = sum(vcur[n]["pz_c"] for n in _pz_names)
        _pz_bs = sum(vcur[n]["pz_bs"] for n in _pz_names)
        channels.append({
            "ic": "🛒", "name": "Venta sin ficha en Kommo", "leads": 0, "pct": 0, "cierres": _pz_c, "conv": 0,
            "ticket": round(_pz_bs / _pz_c) if _pz_c else 0, "pipeline": _bs_json(_pz_bs), "cls": "carry", "carry": True, "panel": True,
            "pend": sum(vcur[n]["pz_p"] for n in _pz_names), "pendBs": _bs_json(sum(vcur[n]["pz_pbs"] for n in _pz_names)),
            "byV": sorted([{"name": n, "leads": 0, "cierres": vcur[n]["pz_c"], "pend": vcur[n]["pz_p"]} for n in _pz_names],
                          key=lambda r: (-r["cierres"], -r["pend"], r["name"])),
        })

    # ── tasa de cierre por tipo de carga (de los leads del mes, cuántos cerraron) ──
    origin["manualClosed"] = man_close
    origin["autoClosed"] = bot_close
    origin["manualCloseRate"] = round(man_close / man * 100) if man else 0
    origin["autoCloseRate"] = round(bot_close / bot * 100) if bot else 0

    # ── razón de pérdida: por qué se perdieron los leads del mes (etapa perdido) ──
    # Prioridad: razón NATIVA de Kommo (loss_reason_id) → campo personalizado → "Sin razón definida".
    loss_reasons_map = loss_reasons_map or {}
    loss_agg = {}
    for ld in cur:
        if stage_map.get(ld.get("status_id"), {}).get("cls") != "perdido":
            continue
        reason = loss_reasons_map.get(ld.get("loss_reason_id"))
        if not reason and loss_field_id:
            for cf in (ld.get("custom_fields_values") or []):
                if cf.get("field_id") == loss_field_id:
                    reason = str(((cf.get("values") or [{}])[0]).get("value", "")).strip() or None
        reason = reason or "Sin razón definida"
        nm = _vname_of(ld)
        a = loss_agg.setdefault(reason, {"count": 0, "byV": defaultdict(int)})
        a["count"] += 1
        if nm:
            a["byV"][nm] += 1
    lossReasons = {
        "total": sum(a["count"] for a in loss_agg.values()),
        "items": sorted(
            [{"name": r, "count": a["count"],
              "byV": sorted([{"name": k, "count": v} for k, v in a["byV"].items()], key=lambda x: -x["count"])}
             for r, a in loss_agg.items()],
            key=lambda x: -x["count"])
    }

    # ── embudos ──
    def stage_sum(cls_list):
        return sum(c for n in names for sn, c in vcur[n]["stage"].items()
                   if classify_stage(sn) in cls_list)
    _cot = sum(vcur[n]['cotizacion'] for n in names)
    metrics["cotizaciones"] = _cot
    # consolidado: leads que INGRESAN dentro vs fuera del horario laboral
    metrics["leadsEnHorario"] = sum(vcur[n]["entra_dentro"] for n in names)
    metrics["leadsFueraHorario"] = sum(vcur[n]["entra_fuera"] for n in names)
    # desglose del horario real por sucursal (para tabla por sucursal + global)
    _suc_h = {}
    for n in names:
        s = suc_of.get(n, "Sin sucursal")
        bb = _suc_h.setdefault(s, {"dentro": 0, "fuera": 0, "resp": []})
        bb["dentro"] += vcur[n]["entra_dentro"]
        bb["fuera"] += vcur[n]["entra_fuera"]
        bb["resp"].extend(vcur[n]["resp_minutes"])        # mediana consolidada por sucursal

    def _resp_txt(mins):
        if not mins:
            return "—", None
        m = _median(mins)
        if not m:
            return "—", None
        return (f"{m/60:.1f} h" if m >= 60 else f"{m:.0f} min"), int(round(m))

    _suc_list = []
    for s, v in _suc_h.items():
        _txt, _min = _resp_txt(v["resp"])
        _suc_list.append({"suc": s, "dentro": v["dentro"], "fuera": v["fuera"],
                          "respTxt": _txt, "respMin": _min})
    metrics["leadsHorarioPorSuc"] = sorted(_suc_list, key=lambda r: -(r["dentro"] + r["fuera"]))
    # ventana fija 09:00–20:00 (solo hora del día)
    metrics["leadsEnHorarioFijo"] = sum(vcur[n]["fix_dentro"] for n in names)
    metrics["leadsFueraHorarioFijo"] = sum(vcur[n]["fix_fuera"] for n in names)
    # Embudo ACUMULATIVO: cada nivel contiene al siguiente y TODOS salen de la
    # misma población (la distribución por etapa actual), por lo que nunca puede
    # superar el 100%. Antes se sumaban conteos que se solapaban y se mezclaban
    # con los cierres por fecha de contrato, y eso producía barras de 173% / 106%.
    _f_inter = stage_tot.get("Interesado", 0)
    _f_cotz = stage_tot.get("Cotización enviada", 0)
    _f_agen = stage_tot.get("Agendado / Visita", 0)
    _f_comp = stage_tot.get("Compradores", 0)
    _calif = _f_inter + _f_cotz + _f_agen + _f_comp      # llegaron al menos a "Interesado"
    _avanz = _f_cotz + _f_agen + _f_comp                  # llegaron al menos a "Cotización/Visita"
    funnel2 = [
        {"n": "Leads del mes",          "v": G_leads,  "c": "#27313F"},
        {"n": "Calificados",            "v": _calif,   "c": "#2E6FE0"},
        {"n": "En cotización o visita", "v": _avanz,   "c": "#00B5AD"},
        {"n": "Compradores",            "v": _f_comp,  "c": "#159A57"},
    ]
    funnel = [
        {"name": "Leads del mes",          "count": G_leads},
        {"name": "Calificados",            "count": _calif},
        {"name": "En cotización o visita", "count": _avanz},
        {"name": "Compradores",            "count": _f_comp},
    ]

    # ── stagesByV ──
    stagesByV = {n: [[sn, c] for sn, c in sorted(vcur[n]["stage"].items(), key=lambda x: -x[1])]
                 for n in names}

    # ── backlog real (top 40 más estancados) ──
    backlog_rows.sort(key=lambda r: r["d"], reverse=True)
    metrics["criticos7d"] = sum(1 for r in backlog_rows if r["d"] >= 7)
    bk_rows = backlog_rows[:300]   # todas las fichas sin seguimiento (tope de seguridad 300)

    # ── alertas accionables, generadas de los datos reales ──
    alerts = []
    convs = [(t, t["conv"]) for t in team if t["cierres"] >= 0 and t["leads"] >= 20 and not t.get("nuevo")]
    if convs:
        worst = min(convs, key=lambda x: x[1])[0]
        if worst["conv"] < 4 and worst["leads"] >= 20:
            _wpz = (worst.get("panel") or {}).get("c", 0)   # 🛒 (335) cuántos de esos cierres son del panel sin ficha en Kommo
            alerts.append({"sev":"red","who":worst["name"],
                "t":f"Conversión {worst['conv']}% — la más baja del equipo",
                "d":f"{worst['cierres']} cierres" + (f" ({_wpz} sin ficha en Kommo)" if _wpz else "") + f" sobre {worst['leads']} leads, bajo el umbral de 4%.",
                "act":"Coaching + auditar cotizaciones."})
    nr = sorted(team, key=lambda t: t["noRespPct"], reverse=True)
    if nr and nr[0]["noRespPct"] >= 40:
        top_nr = [t for t in team if t["noRespPct"] >= 40]
        names_nr = " / ".join(t["name"].split()[0] for t in top_nr[:3])
        tot_nr = sum(t["noResp"] for t in top_nr)
        alerts.append({"sev":"red","who":names_nr,
            "t":f"Vendedoras con alto % en “No responden”",
            "d":f"{names_nr} concentran {tot_nr:,} leads sin respuesta del cliente.".replace(",","."),
            "act":"Segunda cadencia de contacto por WhatsApp."})
    # umbral de backlog (sin seguimiento) por vendedora
    UMBRAL_BK = 25
    bk_top = sorted(team, key=lambda t: t["backlog"], reverse=True)
    if bk_top and bk_top[0]["backlog"] >= UMBRAL_BK:
        offenders = [t for t in team if t["backlog"] >= UMBRAL_BK]
        nm_bk = " / ".join(t["name"].split()[0] for t in offenders[:3])
        tot_bk = sum(t["backlog"] for t in offenders)
        alerts.append({"sev":"red","who":nm_bk,
            "t":f"Backlog de seguimiento sobre el umbral ({UMBRAL_BK}+)",
            "d":f"{nm_bk} acumulan {tot_bk} fichas abiertas sin seguimiento +72h.",
            "act":"Acción masiva: crear tarea a todo el backlog de la vendedora."})
    # (Sin alerta por "abiertos sin valor": en Heaven solo se carga monto al reservar o pagar,
    #  así que la mayoría de leads abiertos sin monto es lo normal y esperado, no un problema.)
    momp = round((G_leads-G_prev)/G_prev*100) if G_prev else 0
    if momp < -5:
        alerts.append({"sev":"amber","who":"Gerencia",
            "t":f"Leads ↓{abs(momp)}% vs mismo periodo de {MESES[pmo]} ({G_leads:,} vs {G_prev:,})".replace(",","."),
            "d":f"Comparado al día {CURDAY} de ambos meses. Caída de captación respecto al periodo equivalente.","act":"Revisar inversión en canales."})
    if nunca >= 20:
        worst_nh = max(team, key=lambda t: t["nunca"])
        alerts.append({"sev":"amber","who":worst_nh["name"],
            "t":f"{nunca} leads nunca tocados",
            "d":f"{worst_nh['name']} tiene {worst_nh['nunca']} sin primera acción registrada.",
            "act":"Repartir backlog en la reunión diaria."})
    # canal manual vs bot
    man_ch = next((c for c in channels if "manual" in c["name"].lower()), None)
    bot_ch = next((c for c in channels if "bot" in c["name"].lower()), None)
    if man_ch and bot_ch and bot_ch["conv"] >= 0 and man_ch["conv"] > 0:
        ratio = round(man_ch["conv"]/bot_ch["conv"]) if bot_ch["conv"] else man_ch["conv"]
        alerts.append({"sev":"green","who":"Equipo",
            "t":f"La carga manual convierte {ratio}× más que el bot" if bot_ch["conv"] else "La carga manual es la que convierte",
            "d":f"Manual {man_ch['conv']}% vs bot {bot_ch['conv']}%. Priorizar captación manual de calidad.",
            "act":"Documentar el playbook de la mejor vendedora."})
    # ⚠️ (16/11, dueño) ventas que pueden estar dos veces: la de Kommo sin unir y la del panel por el mismo monto (solo el aviso)
    dob = [t for t in team if (t.get("panelDoble") or {}).get("n")]
    if dob:
        _dn = sum(t["panelDoble"]["n"] for t in dob)
        _db = sum(t["panelDoble"]["bs"] for t in dob)
        alerts.append({"sev":"amber","who":" / ".join(t["name"].split()[0] for t in dob[:4]),
            "t":f"{_dn} venta(s) que pueden estar contadas dos veces (Bs {_db:,.0f})".replace(",", "."),
            "d":"; ".join(f"{t['name'].split()[0]}: {t['panelDoble']['n']} (Bs {t['panelDoble']['bs']:,.0f})".replace(",", ".") for t in dob)
                + ". Son ventas de Kommo sin unir con una venta cargada en el panel sin ficha por el MISMO monto: los números las cuentan a las dos.",
            "act":"Que cada una las una en el panel: Mis pedidos → «📥 Ventas de Kommo por completar» → «Sí, es la misma»."})
    if not alerts:
        alerts.append({"sev":"green","who":"Equipo","t":"Sin alertas críticas este mes",
            "d":"Los indicadores están dentro de rango.","act":"Mantener el ritmo de seguimiento."})

    # ── nav (con badges en vivo) ──
    nav = [
        {"id": "resumen", "label": "Resumen"},
        {"id": "equipo", "label": "Equipo", "badge": str(len(team))},
        {"id": "seguimiento", "label": "Seguimiento", "badge": str(backlog)},
        {"id": "alertas", "label": "Alertas", "badge": str(len(alerts))},
        {"id": "presentacion", "label": "Presentación"},
        {"id": "analisis", "label": "Análisis IA"},
        {"id": "conversion", "label": "Conversión"},
        {"id": "sucursales", "label": "Sucursales"},
        {"id": "proyeccion", "label": "Proyección"},
        {"id": "evolucion", "label": "Evolución"},
        {"id": "datos", "label": "Datos"},
    ]

    # ── archivos (historial) ──
    archives = build_archives()

    return {
        "ym": f"{YEAR}-{MONTH:02d}",
        "month": MESES[MONTH], "year": YEAR, "prevMonth": MESES[pmo],
        "curDay": CURDAY, "daysInMonth": DIM,
        "updated": now.strftime("%d/%m %H:%M"),
        "archives": archives,
        "global": {"leads": G_leads, "prevLeads": G_prev, "cierres": G_cierres,
                   "pipeline": G_pipeline, "cerrado": G_value, "ticket": G_ticket,
                   "unidades": G_unidades},
        "funnel2": funnel2, "stagesGlobal": stagesGlobal, "origin": origin,
        "channels": channels, "lossReasons": lossReasons, "metrics": metrics,
        "leadsMomPct": round((G_leads - G_prev) / G_prev * 100) if G_prev else 0,
        "team": team, "funnel": funnel, "nav": nav, "stagesByV": stagesByV,
        "backlogRows": bk_rows, "alerts": alerts, "dupRows": dup_rows[:50],
        "kommoBase": f"https://{SUBDOMAIN}.kommo.com",
        "workerUrl": WORKER_URL,
        **({"panelSinFicha": _panel_resumen(panel_ventas, team)} if panel_ventas else {}),
    }

def _panel_resumen(panel_ventas, team):
    """🛒 (335) Lo que dice el dashboard de las ventas del panel sin ficha en Kommo de ESTE mes: c entregadas (Bs bs, en cierres) y p por
    entregar (Bs pbs, en el pipeline); `sm` sin monto anotado; `conLead` ya con su ficha (las cuenta Kommo) y `parecen` con el celular de
    una venta de Kommo (no se suman). Solo números."""
    tot = (panel_ventas.get("tot") or {}).get("cur") or {}
    n = panel_ventas.get("n") or {}
    return {"c": sum((t.get("panel") or {}).get("c", 0) for t in team),
            "bs": _bs_json(sum((t.get("panel") or {}).get("bs", 0) for t in team)),
            "p": sum((t.get("panel") or {}).get("p", 0) for t in team),
            "pbs": _bs_json(sum((t.get("panel") or {}).get("pbs", 0) for t in team)),
            "sm": tot.get("sm", 0), "conLead": n.get("conLead", 0), "parecen": n.get("parecen", 0),
            "dobles": sum((t.get("panelDoble") or {}).get("n", 0) for t in team),
            "doblesBs": _bs_json(sum((t.get("panelDoble") or {}).get("bs", 0) for t in team))}

def build_archives():
    """Una entrada por mes (sin duplicados). El mes en curso apunta a "#" (index.html en vivo);
    los meses pasados a su panel_YYYY_MM.html. Orden: más reciente primero."""
    months = {}  # (año, mes) -> archivo
    for f in os.listdir(HERE):
        if f.startswith("panel_") and f.endswith(".html"):
            stem = f[len("panel_"):-len(".html")]          # "2026_06"
            parts = stem.split("_")
            if len(parts) == 2 and parts[0].isdigit() and parts[1].isdigit():
                months[(int(parts[0]), int(parts[1]))] = f
    months[(YEAR, MONTH)] = "#"                            # mes actual = en vivo (sobrescribe su archivo)
    out = []
    for (y, m) in sorted(months, key=lambda k: (k[0], k[1]), reverse=True)[:12]:
        out.append({"label": f"{MESES[m]} {y}", "url": months[(y, m)]})
    return out

# ─────────────────────────────────────────────────────────────────────────────
#  IA (hornea el diagnóstico + los 4 agentes con la API gratuita de Google Gemini)
# ─────────────────────────────────────────────────────────────────────────────
AI_ERRORS = {}  # último error por analista, para diagnóstico (se hornea en ai_debug)

def _ai_call(key, prompt, attempts=3, tag=""):
    """Llama a Gemini 2.5 Flash y devuelve un dict JSON (o None).
    Manejo correcto del tier gratis: ante HTTP 429 espera lo que pide la API
    (retryDelay, o ~35s) en vez de ametrallar; ante 400 cambia de config; y
    registra el último error en AI_ERRORS[tag] para poder diagnosticarlo."""
    url = ("https://generativelanguage.googleapis.com/v1beta/models/"
           "gemini-2.5-flash:generateContent?key=" + key)
    def _post(gen_cfg):
        payload = {"contents": [{"parts": [{"text": prompt}]}]}
        if gen_cfg:
            payload["generationConfig"] = gen_cfg
        body = json.dumps(payload).encode()
        req = _rq.Request(url, data=body, headers={"content-type": "application/json"})
        with _rq.urlopen(req, timeout=120) as r:
            return json.loads(r.read().decode())
    base = {"temperature": 0.5, "maxOutputTokens": 12000, "responseMimeType": "application/json"}
    cfgs = [dict(base, thinkingConfig={"thinkingBudget": 0}),  # 1º: sin "pensamiento", JSON puro
            base]                                              # 2º: igual pero sin tocar thinking
    last = ""
    waits_429 = 0
    for attempt in range(attempts):
        ci = 0
        while ci < len(cfgs):
            try:
                data = _post(cfgs[ci])
            except _er.HTTPError as e:
                body = ""
                try:
                    body = e.read().decode()
                except Exception:
                    pass
                qid = "; ".join(re.findall(r'"quota(?:Id|Metric)"\s*:\s*"([^"]+)"', body))
                last = f"HTTP {e.code}" + (f" [{qid}]" if qid else "") + f": {body[:200]}"
                if e.code == 429 and waits_429 < 4:
                    waits_429 += 1
                    m = re.search(r'"retryDelay"\s*:\s*"(\d+)', body)
                    wait = (int(m.group(1)) + 3) if m else 35
                    print(f"      ({tag}) 429 rate-limit: espero {min(wait,70)}s…")
                    time.sleep(min(wait, 70))
                    continue                       # reintenta el MISMO config, sin ráfaga
                if e.code == 400:
                    ci += 1                        # config rechazada → siguiente tier
                    continue
                time.sleep(5)                      # 5xx u otros: pequeña pausa y siguiente
                ci += 1
                continue
            except Exception as ex:
                last = str(ex)
                ci += 1
                continue
            cand = (data.get("candidates") or [{}])[0]
            parts = ((cand.get("content") or {}).get("parts")) or [{}]
            txt = "".join(p.get("text", "") for p in parts)
            txt = txt.replace("```json", "").replace("```", "").strip()
            s, e2 = txt.find("{"), txt.rfind("}")
            if s >= 0 and e2 > s:
                try:
                    return json.loads(txt[s:e2 + 1])
                except Exception as ex:
                    last = "json.loads: " + str(ex)
            else:
                last = "finishReason=" + str(cand.get("finishReason")) + " sin texto"
            ci += 1
        if attempt < attempts - 1:
            time.sleep(6 + 6 * attempt)            # backoff entre rondas: 6s, 12s
    if tag:
        AI_ERRORS[tag] = last[:420]
    print(f"      ({tag}) Gemini sin respuesta tras {attempts} rondas: {last[:120]}")
    return None


def _prev_bake():
    """Lee ai_diagnostico / ai_agentes del index.html ya publicado (corrida anterior),
    para reutilizarlos como red de seguridad si Gemini falla en esta corrida."""
    try:
        p = os.path.join(HERE, "index.html")
        if not os.path.exists(p):
            return {}
        html = open(p, encoding="utf-8").read()
        m = re.search(r"window\.PANEL_DATA\s*=\s*(\{.*?\});", html, re.S)
        if not m:
            return {}
        old = json.loads(m.group(1))
        return {"ai_diagnostico": old.get("ai_diagnostico"), "ai_agentes": old.get("ai_agentes") or {}}
    except Exception as ex:
        print(f"      (sin bake previo disponible: {ex})")
        return {}


def build_history(pd):
    """Serie histórica mensual (global + por vendedora) para la pestaña Evolución.
    Lee los paneles archivados (panel_YYYY_MM.html), sintetiza el mes anterior desde
    los campos prev* si no hay archivo, y agrega el mes en curso desde pd."""
    MES = ["", "Ene", "Feb", "Mar", "Abr", "May", "Jun", "Jul", "Ago", "Sep", "Oct", "Nov", "Dic"]
    def _cv(c, l): return round(c / l * 100, 1) if l else 0
    def _pt(y, m, G, team):
        cerr = G.get("cerrado", G.get("value", 0) or 0)
        cier = G.get("cierres", 0)
        return {"y": y, "m": m, "label": f"{MES[m]} {str(y)[2:]}",
                "leads": G.get("leads", 0), "cierres": cier,
                "conv": _cv(cier, G.get("leads", 0)),
                "cerrado": cerr,
                "ticket": G.get("ticket") or (round(cerr / cier) if cier else 0),
                "team": {t.get("name", ""): {
                    "leads": t.get("leads", 0), "cierres": t.get("cierres", 0),
                    "conv": _cv(t.get("cierres", 0), t.get("leads", 0)),
                    "value": t.get("value", 0), "ticket": t.get("ticket", 0)}
                    for t in (team or []) if t.get("name")}}
    def _from_dash(d):
        """Adapta el formato viejo (window.DASH, p.ej. el panel de mayo) al moderno.
        'cerrado' sale de la etapa Compradores (es el 'Cerrado en el mes' de ese panel)."""
        G0 = d.get("global") or {}
        cerr = None
        for s in (d.get("stages") or []):
            if "comprador" in str(s.get("name", "")).lower():
                cerr = s.get("value", 0) or 0
        # (25/10, CRM-08) Un Compradores en 0 es un cero de verdad: el pipeline va solo si ese panel no tenía la etapa.
        G = {"leads": G0.get("leads", 0), "cierres": G0.get("cierres", 0),
             "cerrado": cerr if cerr is not None else (G0.get("pipeline", 0) or 0), "ticket": G0.get("ticket", 0)}
        team = [{"name": (t.get("name", "").split(" - ")[0]).strip(),
                 "leads": t.get("leads", 0), "cierres": t.get("cierres", 0),
                 "value": t.get("value", 0), "ticket": t.get("ticket", 0)}
                for t in (d.get("team") or [])]
        return G, team
    pts = {}
    import glob as _gl
    for p in sorted(_gl.glob(os.path.join(HERE, "panel_2???_??.html"))):
        mm = re.search(r"panel_(\d{4})_(\d{2})\.html$", p)
        if not mm:
            continue
        y, m = int(mm.group(1)), int(mm.group(2))
        if (y, m) == (YEAR, MONTH):
            continue  # el mes en curso sale de pd, no del archivo
        try:
            html = open(p, encoding="utf-8").read()
            j = re.search(r"window\.PANEL_DATA\s*=\s*(\{.*?\});", html, re.S)
            if j:
                old = json.loads(j.group(1))
                pts[(y, m)] = _pt(y, m, old.get("global") or {}, old.get("team") or [])
                continue
            j = re.search(r"window\.DASH\s*=\s*(\{.*?\});", html, re.S)
            if j:
                G0, t0 = _from_dash(json.loads(j.group(1)))
                pts[(y, m)] = _pt(y, m, G0, t0)
                print(f"      (historia: {os.path.basename(p)} leído en formato viejo DASH)")
        except Exception as ex:
            print(f"      (historia: no pude leer {os.path.basename(p)}: {ex})")
    # Mes anterior: el ARCHIVO del panel de ese mes manda (es el panel que corrió ese mes,
    # con todas sus ventas). El fetch en vivo solo rellena si no hay archivo — sabiendo que
    # puede subcontar cierres (no ve ventas de leads creados en meses previos).
    py, pm = (YEAR, MONTH - 1) if MONTH > 1 else (YEAR - 1, 12)
    team = pd.get("team") or []
    if (py, pm) not in pts and any((t.get("prev") or {}).get("leadsFull") or (t.get("prev") or {}).get("leads") for t in team):
        Gp = {"leads": sum((t.get("prev") or {}).get("leadsFull", 0) for t in team),
              "cierres": sum((t.get("prev") or {}).get("cierresFull", 0) for t in team),
              "cerrado": sum((t.get("prev") or {}).get("valueFull", 0) for t in team)}
        tp = [{"name": t["name"], "leads": (t.get("prev") or {}).get("leadsFull", 0),
               "cierres": (t.get("prev") or {}).get("cierresFull", 0),
               "value": (t.get("prev") or {}).get("valueFull", 0)} for t in team]
        if Gp["leads"]:
            pts[(py, pm)] = _pt(py, pm, Gp, tp)
        elif (py, pm) not in pts:
            # compatibilidad: si aún no hay *Full (corrida vieja), usa el corte al mismo día
            Gs = {"leads": pd["global"].get("prevLeads", 0),
                  "cierres": sum((t.get("prev") or {}).get("cierres", 0) for t in team),
                  "cerrado": sum((t.get("prev") or {}).get("value", 0) for t in team)}
            pts[(py, pm)] = _pt(py, pm, Gs, [])
    cur = _pt(YEAR, MONTH, pd["global"], team)
    cur["now"] = True                       # mes en curso (parcial)
    cur["cutDay"] = pd.get("curDay", 0)
    # corte del mes anterior al MISMO día, para que las flechas del mes en curso comparen parejo
    cur["prevSd"] = {"leads": pd["global"].get("prevLeads", 0),
                     "cierres": sum((t.get("prev") or {}).get("cierres", 0) for t in team),
                     "cerrado": sum((t.get("prev") or {}).get("value", 0) for t in team)}
    cur["prevSd"]["conv"] = _cv(cur["prevSd"]["cierres"], cur["prevSd"]["leads"])
    pts[(YEAR, MONTH)] = cur
    pd["history"] = [pts[k] for k in sorted(pts)]
    print(f"   ✓ historia: {len(pd['history'])} mes(es) → {[h['label'] for h in pd['history']]}")
    return pd


def build_wsp(pd):
    """Genera pd["wsp"]: resumen corto listo para copiar y pegar en el grupo de WhatsApp.
    Usa formato de WhatsApp (*negrita*, _cursiva_) y datos reales del mes."""
    try:
        G, M, team = pd["global"], pd["metrics"], pd["team"]
        def bs(v): return f"{int(round(v)):,}".replace(",", ".")
        conv = round(G["cierres"] / G["leads"] * 100, 1) if G["leads"] else 0
        hoy = now.strftime("%d/%m")   # (25/10) la fecha de Bolivia: `date.today()` es la del runner (UTC) y después de las 20:00 decía mañana
        rank = sorted(team, key=lambda t: (t["cierres"], t["value"]), reverse=True)
        medals = ["🥇", "🥈", "🥉"] + ["•"] * 10
        def _pz(t):   # 🛒 (335) cuántos de sus cierres son del panel sin ficha en Kommo
            c = (t.get("panel") or {}).get("c", 0)
            return f" (🛒 {c} sin ficha en Kommo)" if c else ""
        rank_lines = "\n".join(
            f"{medals[i] if t['cierres'] > 0 else '•'} {t['name'].split()[0]} ({t['suc']}): {t['cierres']} cierres · Bs {bs(t['value'])}{_pz(t)}"   # (06/11) sin medalla con 0 cierres
            for i, t in enumerate(rank))
        psf = pd.get("panelSinFicha") or {}
        psf_line = ""
        if psf.get("c") or psf.get("p"):
            psf_line = (f"_🛒 Incluye {psf.get('c', 0)} venta(s) cargadas en el panel sin ficha en Kommo ya entregadas o con factura/remisión (Bs {bs(psf.get('bs', 0))})"
                        + (f" y {psf.get('p', 0)} por entregar en el pipeline (Bs {bs(psf.get('pbs', 0))})" if psf.get("p") else "") + "_\n")
        if psf.get("dobles"):   # ⚠️ (16/11) pueden estar dos veces (se cuentan igual: solo el aviso)
            psf_line += (f"_⚠️ {psf['dobles']} venta(s) pueden estar contadas dos veces (Bs {bs(psf.get('doblesBs', 0))}): venta de Kommo sin unir "
                         f"con el mismo monto que una del panel sin ficha. Unirlas en el panel_\n")
        peores_bk = sorted(team, key=lambda t: t["backlog"], reverse=True)[:2]
        bk_txt = " y ".join(f"{t['name'].split()[0]} ({t['backlog']})" for t in peores_bk if t["backlog"] > 0)
        crit = M.get("criticos7d", 0)
        meta_tot = sum(t.get("metaCierres", 0) for t in team)
        gap = max(0, meta_tot - G["cierres"])
        prev_line = ""
        h = pd.get("history") or []
        if len(h) >= 2:
            pm = h[-2]
            prev_line = (f"_Mes anterior ({pm['label']}): {pm['cierres']} cierres · "
                         f"Bs {bs(pm.get('cerrado', 0))} cerrado_\n")
        focos = [f"• {M['backlog']} fichas sin seguimiento +72h" + (f" — peores: {bk_txt}" if bk_txt else "")]
        if crit:
            focos.append(f"• {crit} fichas llevan *+7 días* sin tocar → rescatarlas HOY")
        if M.get("noResp"):
            focos.append(f"• {M['noResp']} en \"no responden\" — reactivar con oferta/recordatorio")
        pd["wsp"] = (
            f"*📊 Heaven Colchones — resumen {hoy}*\n\n"
            f"*Mes de {pd['month']}:* {G['leads']} leads · {G['cierres']} cierres ({conv}%) · "
            f"Bs {bs(G['cerrado'])} cerrado · pipeline Bs {bs(G['pipeline'])}\n"
            + psf_line + prev_line +
            f"\n*🏆 Ranking de cierres*\n{rank_lines}\n\n"
            f"*⚠️ Focos de la semana*\n" + "\n".join(focos) + "\n\n"
            f"*🎯 Meta del mes:* {meta_tot} cierres — faltan {gap}. ¡Vamos equipo! 💪")
        print("   ✓ resumen WhatsApp generado")
    except Exception as ex:
        print(f"   ⚠ no se pudo generar el resumen WhatsApp: {ex}")
    return pd


def bake_ai(pd):
    key = os.environ.get("GEMINI_API_KEY", "").strip()
    if not key:
        print("   · sin GEMINI_API_KEY → el panel mostrará la lectura base de IA")
        return pd
    G, M, team = pd["global"], pd["metrics"], pd["team"]
    ch = pd.get("channels", []) or []
    def _conv(c, l): return round(c / l * 100, 1) if l else 0
    mom = round((G["leads"] - G["prevLeads"]) / G["prevLeads"] * 100) if G.get("prevLeads") else 0

    # Línea por vendedora (versión rica, idéntica a la Sala de expertos del frontend)
    team_lines = "\n".join(
        f"{t['name']} (sucursal {t['suc']}): {t['leads']} leads (mes previo {t['prevLeads']}), "
        f"{t['cierres']} cierres, {_conv(t['cierres'], t['leads'])}% conv "
        f"[mes previo: {(t.get('prev') or {}).get('cierres', 0)} cierres, "
        f"{_conv((t.get('prev') or {}).get('cierres', 0), t['prevLeads'])}% conv, "
        f"cerrado Bs {(t.get('prev') or {}).get('value', 0)}], "
        f"{t['noResp']} no-responden ({t['noRespPct']}%), {t['backlog']} backlog, "
        f"{t['nunca']} nunca-tocados, 1ª acción humana prom {t.get('promTxt', '—')} "
        f"({t.get('respPct', 0)}% de sus leads ya atendidos), ticket Bs {t['ticket']}"
        for t in team)

    # Roll-up por sucursal
    roll = {}
    for t in team:
        b = roll.setdefault(t["suc"], {"leads": 0, "prev": 0, "cierres": 0, "value": 0, "n": 0})
        b["leads"] += t["leads"]; b["prev"] += t["prevLeads"]; b["cierres"] += t["cierres"]
        b["value"] += t["value"]; b["n"] += 1
    branch_lines = "\n".join(
        f"{s}: {b['n']} vendedora(s), {b['leads']} leads (mes previo {b['prev']}, "
        f"{round((b['leads'] - b['prev']) / (b['prev'] or 1) * 100)}%), {b['cierres']} cierres, "
        f"{_conv(b['cierres'], b['leads'])}% conv, cerrado Bs {b['value']}"
        for s, b in roll.items())

    ch_semi = "; ".join(f"{c['name']} {c['leads']} leads / {c['conv']}% conv / {c['cierres']} cierres" for c in ch)
    ch_dot = " · ".join(f"{c['name']} {c['leads']}/{c['conv']}%/{c['cierres']}" for c in ch)

    ctx = (
        f"Heaven Colchones (Bolivia), mes {pd['month']} {pd['year']}. Moneda Bs.\n"
        f"Global: {G['leads']} leads (mes previo {G['prevLeads']}, {mom}% MoM), {G['cierres']} cierres, "
        f"conversión {_conv(G['cierres'], G['leads'])}% (= {G['cierres']}/{G['leads']}), ticket Bs {G['ticket']}.\n"
        f"MES ANTERIOR ({pd.get('prevMonth', 'mes previo')}) CORTADO AL MISMO DÍA del mes (comparación pareja, NO es el total del mes): {G['prevLeads']} leads, "
        f"{sum((t.get('prev') or {}).get('cierres', 0) for t in team)} cierres, "
        f"{_conv(sum((t.get('prev') or {}).get('cierres', 0) for t in team), G['prevLeads'])}% conv, "
        f"cerrado Bs {sum((t.get('prev') or {}).get('value', 0) for t in team)}.\n"
        "COMPARA SIEMPRE contra el mes anterior: di explícitamente quién mejoró y quién retrocedió, "
        "citando ambas cifras (antes → ahora), tanto a nivel global como por vendedora.\n"
        f"DINERO (Bs): CERRADO {G['cerrado']} = producto YA entregado y facturado. "
        f"PIPELINE {G['pipeline']} = cerrado + reservado; el reservado (pipeline − cerrado = {G['pipeline'] - G['cerrado']}) "
        "son ventas con anticipo/pago parcial, prácticamente aseguradas. El pipeline NO son oportunidades inciertas ni dinero 'en riesgo'.\n"
        "MODELO DE NEGOCIO (respétalo siempre): venden colchones; solo se carga un monto cuando el cliente RESERVA o deja un pago parcial. "
        "Por eso la mayoría de los leads abiertos NO tienen monto, y eso es NORMAL y esperado — NO es un problema de datos ni de higiene. "
        "NO lo señales como defecto ni recomiendes 'cargar valor al cotizar'.\n"
        f"\"No responden\" {M['noResp']} ({M['noRespPct']}%). Sin seguimiento +72h: {M['backlog']} ({M['backlogPct']}%). Nunca tocados: {M['nuncaTocados']}.\n"
        "IMPORTANTE: cada lead SÍ está identificado por sucursal — se atribuye a la sucursal de su vendedora. "
        "Las 3 sucursales son Mia Plaza, Buenos Aires y Central.\n"
        f"Canales: {ch_semi}.\n"
        f"Roll-up por sucursal (con comparativo vs mes anterior):\n{branch_lines}\n"
        f"Equipo (con leads del mes vs mes anterior):\n{team_lines}")

    # Forma JSON de cada analista (compacta para que la respuesta NO se trunque)
    shape_agent = ('{"resumen":"2-3 frases","hallazgos":[{"t":"hallazgo con números","sev":"alto|medio|bajo"}],'
                   '"recomendaciones":[{"accion":"qué hacer","impacto":"resultado esperado"}]}')
    rule_a = (" Responde SOLO ese JSON válido, sin texto extra. Máx 3 hallazgos y 2 recomendaciones. "
              "Español de Bolivia, directo, con nombres propios y cifras. No repitas los totales globales: "
              "aporta el ángulo que solo tu especialidad vería.")
    negocio = ("Contexto de negocio: vende colchones; el PIPELINE en Bs = CERRADO (entregado y facturado) + RESERVADO "
               "(anticipos/pagos parciales), ingreso casi asegurado. Solo se carga un monto cuando el cliente reserva o "
               "paga, por eso la mayoría de los leads abiertos NO tiene monto y eso es NORMAL (no es problema de datos; "
               "no lo señales como defecto).")

    top = sorted(team, key=lambda t: t["cierres"], reverse=True)[0] if team else None
    worst_l = sorted([t for t in team if t["cierres"] > 0], key=lambda t: t["conv"])
    worst = worst_l[0] if worst_l else None
    g_conv = _conv(G["cierres"], G["leads"])

    # Un prompt CORTO por analista -> respuestas pequeñas, sin truncado; si una falla, se reintenta sola
    P = {}
    P["diagnostico"] = (
        "Eres analista comercial senior de Heaven Colchones (Bolivia). " + negocio + "\n"
        "DATOS DEL MES:\n" + ctx + "\n"
        f"Top en cierres: {top['name'] if top else '—'}. Más débil en conversión: {worst['name'] if worst else '—'}.\n"
        "Entrega un diagnóstico de portada. Responde SOLO JSON válido, sin texto extra, forma EXACTA:\n"
        '{"titular":"frase contundente máx 11 palabras","diagnostico":"2-3 frases con el insight central y números",'
        '"palancas":["acción 1","acción 2","acción 3"],"riesgo":"el mayor riesgo en 1 frase"}')
    P["crm"] = (
        "Eres el ANALISTA DE CRM (Kommo) de Heaven Colchones (Bolivia). " + negocio + "\n"
        "Tu ÚNICO tema es la HIGIENE del embudo: velocidad de primera respuesta (% <24h por vendedora), backlog +72h, "
        "leads nunca-tocados y \"no responden\" (rapidez de seguimiento). Di QUIÉN tiene el peor hábito de seguimiento y "
        "qué fichas rescatar primero. NO opines de ventas, ticket ni dinero.\n"
        f"Global de seguimiento: backlog +72h {M['backlog']} ({M['backlogPct']}%), nunca tocados {M['nuncaTocados']}, "
        f"\"no responden\" {M['noResp']} ({M['noRespPct']}%).\nEquipo:\n" + team_lines + "\n"
        "Forma EXACTA: " + shape_agent + rule_a)
    P["ventas"] = (
        "Eres el ANALISTA DE VENTAS de Heaven Colchones (Bolivia). " + negocio + "\n"
        "Tu ÚNICO tema es el RESULTADO comercial: conversión por vendedora (compradores/leads), ticket promedio, "
        "pipeline en Bs y dónde está el dinero. Compara por EFICIENCIA (no por volumen) y di quién deja dinero sobre la "
        "mesa. NO hables de disciplina de CRM ni de canales.\n"
        f"Global: {G['cierres']} cierres, {g_conv}% conv, cerrado Bs {G['cerrado']}, pipeline Bs {G['pipeline']} "
        f"(reservado Bs {G['pipeline'] - G['cerrado']}), ticket Bs {G['ticket']}.\nEquipo:\n" + team_lines + "\n"
        "Forma EXACTA: " + shape_agent + rule_a)
    P["comportamiento"] = (
        "Eres el ANALISTA DE COMPORTAMIENTO y CANALES de Heaven Colchones (Bolivia). " + negocio + "\n"
        f"Tu ÚNICO tema: por qué entran y por qué se enfrían los leads. El {M['noRespPct']}% termina en \"no responden\". "
        "NO hables de metas individuales ni de la disciplina de cada vendedora. Explica el PATRÓN: qué canal y qué etapa "
        f"pierde clientes, y cómo reactivar los {M['noResp']} que no responden.\n"
        f"Canales (leads/conv%/cierres): {ch_dot}.\n"
        "Forma EXACTA: " + shape_agent + rule_a)
    P["sintesis"] = (
        "Eres el DIRECTOR COMERCIAL de Heaven Colchones (Bolivia). " + negocio + "\n"
        "Combina operación de CRM, ventas y comportamiento en UN plan priorizado de 3 decisiones para la reunión de "
        "gerencia, ordenadas por impacto en Bs, cada una con responsable y meta concreta.\n"
        "DATOS DEL MES:\n" + ctx + "\n"
        "Responde SOLO JSON válido, sin texto extra, forma EXACTA:\n"
        '{"resumen":"3 frases con el veredicto del mes","hallazgos":[{"t":"prioridad con número","sev":"alto|medio|bajo"}],'
        '"recomendaciones":[{"accion":"iniciativa con responsable","impacto":"meta concreta en Bs o cierres"}]}'
        " Máx 3 hallazgos y 3 recomendaciones. Español de Bolivia, directo, con nombres y números.")

    def _ok(name, r):
        if not isinstance(r, dict):
            return False
        return bool(r.get("titular")) if name == "diagnostico" else bool(r.get("resumen"))

    # Llamadas chicas y espaciadas (los 10 RPM del tier gratis dan de sobra)
    order = ["diagnostico", "crm", "ventas", "comportamiento", "sintesis"]
    res = {}
    for name in order:
        time.sleep(1.5)
        r = _ai_call(key, P[name], tag=name)
        if _ok(name, r):
            res[name] = r
            print(f"   ✓ IA '{name}' OK")
        else:
            print(f"   · IA '{name}' vacío (se reintentará)")

    # Relleno de huecos: reintenta SOLO lo que faltó, tras una pausa (abre nueva ventana de RPM)
    missing = [n for n in order if n not in res]
    if missing:
        print(f"   ↻ reintentando: {missing}")
        time.sleep(8)
        for name in missing:
            time.sleep(2.5)
            r = _ai_call(key, P[name], tag=name)
            if _ok(name, r):
                res[name] = r
                print(f"   ✓ IA '{name}' OK (reintento)")
            else:
                print(f"   ⚠ IA '{name}' sin contenido tras reintento")

    # Red de seguridad: lo que falló incluso tras el reintento conserva el
    # análisis de la corrida anterior (mejor un análisis de hace horas que una tarjeta vacía)
    fallidos = [n for n in order if n not in res]
    if fallidos:
        prev = _prev_bake()
        for n in fallidos:
            old = prev.get("ai_diagnostico") if n == "diagnostico" else (prev.get("ai_agentes") or {}).get(n)
            if _ok(n, old):
                res[n] = old
                print(f"   ↺ '{n}' reutiliza el análisis de la corrida anterior")

    # Hornea cada pieza por separado (un fallo pierde UNA tarjeta, no todas)
    if _ok("diagnostico", res.get("diagnostico")):
        pd["ai_diagnostico"] = res["diagnostico"]
    agentes_out = {a: res[a] for a in ("crm", "ventas", "comportamiento", "sintesis") if _ok(a, res.get(a))}
    if agentes_out:
        pd["ai_agentes"] = agentes_out
    if fallidos:
        pd["ai_debug"] = {n: (("(rescatado con el análisis anterior) " if n in res else "")
                              + AI_ERRORS.get(n, "sin detalle")) for n in fallidos}
    print(f"   → IA horneada: diagnóstico={'sí' if 'ai_diagnostico' in pd else 'no'} · agentes={list(agentes_out)}")
    return pd

# ─────────────────────────────────────────────────────────────────────────────
#  RENDER + ESCRITURA
# ─────────────────────────────────────────────────────────────────────────────
def write_outputs(pd):
    if not os.path.exists(TEMPLATE_FILE):
        sys.exit(f"✗ Falta {TEMPLATE_FILE}. Sube panel_template.html al repo.")
    tpl = open(TEMPLATE_FILE, encoding="utf-8").read()
    data_block = "window.PANEL_DATA = " + json.dumps(pd, ensure_ascii=False) + ";"
    html = tpl.replace("__PANEL_DATA__", data_block)
    diag_comment = "<!-- DIAG_KOMMO\n" + "\n".join(_DIAG) + "\n-->\n"
    html = diag_comment + html

    # archiva el mes en curso ANTES de sobrescribir, si ya existía con datos previos
    arch_name = f"panel_{YEAR}_{MONTH:02d}.html"
    # Si se está regenerando un MES PASADO (--month/--year), solo se reescribe su
    # archivo histórico: el index.html en vivo es del mes en curso y no debe pisarse.
    if (YEAR, MONTH) != (now.year, now.month):
        outs = (arch_name,)
    else:
        outs = ("index.html", "panel.html", arch_name)
    for out in outs:
        with open(os.path.join(HERE, out), "w", encoding="utf-8") as f:
            f.write(html)
    print(f"   ✓ {' + '.join(outs)}")

# ─────────────────────────────────────────────────────────────────────────────
#  MAIN
# ─────────────────────────────────────────────────────────────────────────────
def kommo_selftest():
    """Prueba directa de credenciales: /account dice si el token sirve."""
    _DIAG.append(f"subdominio={SUBDOMAIN} · token_len={len(TOKEN)} · token_prefix={TOKEN[:6] if TOKEN else '(vacio)'}")
    try:
        acc = api_get("/account")
        _DIAG.append(f"/account OK -> id={acc.get('id')} name={acc.get('name')}")
    except Exception as e:
        _DIAG.append(f"/account FALLO -> {type(e).__name__}: {e}")
    try:
        t = api_get("/leads", {"limit": 1})
        n = len((t.get('_embedded',{}) or {}).get('leads',[]))
        _DIAG.append(f"/leads?limit=1 OK -> devolvio {n} lead(s)")
    except Exception as e:
        _DIAG.append(f"/leads FALLO -> {type(e).__name__}: {e}")

def main():
    if not TOKEN:
        sys.exit("✗ Falta KOMMO_TOKEN (variable de entorno / secret de GitHub).")
    print(f"🏗  Heaven · {MESES[MONTH]} {YEAR}")
    kommo_selftest()
    for d in _DIAG: print("   ·", d)

    print("  📡 pipelines…")
    pls = fetch_paginated("/leads/pipelines", {}, "pipelines", max_pages=10)
    stage_map = {}
    for pl in pls:
        pl_main = pl.get("is_main", True)   # pipeline principal = el tablero Heaven Kommo
        for st in (pl.get("_embedded", {}) or {}).get("statuses", []):
            stage_map[st["id"]] = {"name": st.get("name", "—"),
                                   "cls": classify_stage(st.get("name", "")),
                                   "main": pl_main}

    print("  👥 usuarios…")
    users = fetch_paginated("/users", {}, "users", max_pages=10)
    user_map = {u["id"]: usuario_kommo(u.get("name", ""), DIA_SUC) for u in users}   # 👥🏬 (22/12) el nombre y la tienda del panel
    SUC_DE_USUARIO.clear()
    for _nm in user_map.values():
        if " - " in (_nm or ""):
            _n, _s = [x.strip() for x in _nm.split(" - ", 1)]
            SUC_DE_USUARIO[_norm_vend(_n)] = _s

    print("  🔎 campo de origen…")
    try:
        cfs = fetch_paginated("/leads/custom_fields", {}, "custom_fields", max_pages=10)
        _SEL = ("select", "multiselect", "radiobutton")
        def _is_src(c):
            blob = ((c.get("code") or "") + " " + (c.get("name") or "")).lower()
            return any(k in blob for k in ["fuente", "origen", "source", "canal", "utm", "procedencia"])
        _cands = [c for c in cfs if _is_src(c)]
        # Preferir el campo LISTA llamado "Canal" (el que llenan las vendedoras),
        # antes que cualquier campo genérico de origen/fuente que pudiera venir antes.
        _src_field = (next((c for c in _cands if "canal" in (c.get("name") or "").lower() and c.get("type") in _SEL), None)
                      or next((c for c in _cands if c.get("type") in _SEL), None)
                      or (_cands[0] if _cands else None))
        source_field_id = _src_field["id"] if _src_field else None
        _DIAG.append("source_field=" + str(source_field_id) + " name=" + str((_src_field or {}).get("name")) +
                     " type=" + str((_src_field or {}).get("type")) +
                     " · candidatos=" + str([(c.get("name"), c.get("type"), c.get("id")) for c in _cands]))
        # Opciones del dropdown (para mostrar SIEMPRE la lista completa de Kommo).
        # La lista /custom_fields a veces NO trae los enums → se consulta el detalle
        # del campo por su ID; si aún falla, se usa la lista conocida como respaldo.
        channel_enums = [e.get("value", "").strip()
                         for e in ((_src_field or {}).get("enums") or [])
                         if e.get("value", "").strip()]
        if source_field_id and not channel_enums:
            try:
                _fd = api_get(f"/leads/custom_fields/{source_field_id}")
                channel_enums = [e.get("value", "").strip()
                                 for e in (_fd.get("enums") or [])
                                 if e.get("value", "").strip()]
            except Exception as _ee:
                _DIAG.append(f"canal_detalle_error={_ee}")
        if not channel_enums:
            channel_enums = ["Facebook", "Instagram", "Tiktok", "Visita tienda", "Referido", "Cliente antiguo"]
        _DIAG.append("canal_opciones=" + ", ".join(channel_enums))
        contract_field_id = next((c["id"] for c in cfs
            if "contrato" in ((c.get("code") or "") + (c.get("name") or "")).lower()
            and c.get("type") in ("date", "date_time")), None)
        # buscar también campos de fecha por si el nombre no incluye "contrato"
        _date_fields = [f"{c.get('name','?')}#{c.get('id')}[{c.get('type','?')}]"
                        for c in cfs if c.get("type") in ("date", "date_time", "birthday")]
        _DIAG.append("campos_fecha=" + (" | ".join(_date_fields) if _date_fields else "ninguno"))
        _DIAG.append(f"contract_field_id={contract_field_id}")
        # Campo "Razón de pérdida" (lista) para desglosar por qué se pierden los leads
        def _is_loss(c):
            blob = ((c.get("code") or "") + " " + (c.get("name") or "")).lower()
            if any(k in blob for k in ["loss", "motivo"]):
                return True
            return ("raz" in blob) and ("perd" in blob or "pérd" in blob)
        _loss_cands = [c for c in cfs if _is_loss(c)]
        _loss_field = next((c for c in _loss_cands if c.get("type") in _SEL), None) or (_loss_cands[0] if _loss_cands else None)
        loss_field_id = _loss_field["id"] if _loss_field else None
        _DIAG.append("loss_field=" + str(loss_field_id) + " name=" + str((_loss_field or {}).get("name")) +
                     " · cands=" + str([(c.get("name"), c.get("type")) for c in _loss_cands]))
        # Razón de pérdida NATIVA de Kommo (loss_reason_id → nombre)
        try:
            loss_reasons_map = {r.get("id"): (r.get("name") or "").strip()
                                for r in fetch_paginated("/leads/loss_reasons", {}, "loss_reasons", max_pages=10, esencial=False)}
            _DIAG.append(f"loss_reasons_nativas={list(loss_reasons_map.values())}")
        except Exception as _lre:
            loss_reasons_map = {}
            _DIAG.append(f"loss_reasons_error={_lre}")
    except Exception as _e:
        source_field_id = None; contract_field_id = None; loss_field_id = None
        loss_reasons_map = {}
        channel_enums = ["Facebook", "Instagram", "Tiktok", "Visita tienda", "Referido", "Cliente antiguo"]
        _DIAG.append(f"campos_error={_e}")

    print("  ⚡ eventos del mes…")
    raw_ev = fetch_paginated("/events", {
        "filter[entity][]": "lead",
        "filter[created_at][from]": int(m_start.timestamp()),
        "filter[created_at][to]":   int(m_end.timestamp()),
        "limit": 100}, "events", max_pages=EVENTOS_MAX_PAG, sleep=0.15)
    print(f"     → {len(raw_ev)} movimientos ({-(-len(raw_ev)//100)} páginas de hasta {EVENTOS_MAX_PAG})")
    events = {}
    _ev_tally = {}      # censo: tipo de evento → [humanos, bot] (queda en el DIAG para auditar)
    # Eventos que SÍ son seguimiento real de la vendedora hacia el lead.
    # Se excluye 'lead_added' (creación del lead, da 0 min falso), 'entity_linked'
    # (vinculaciones automáticas) y cambios de campos de sistema.
    SEGUIMIENTO = {
        "lead_status_changed",        # movió de etapa
        "common_note_added",          # dejó una nota
        "entity_tag_added",           # marcó etiqueta/favorito (la acción que instruyes al abrir)
        "task_added", "task_completed", "task_result_added",
        "incoming_chat_message", "outgoing_chat_message",
        "entity_direct_message",      # mensaje directo desde la ficha
    }
    for e in raw_ev:
        _t = e.get("type", "?")
        _isbot = (e.get("created_by", 0) == 0)
        _k = _ev_tally.setdefault(_t, [0, 0])
        _k[1 if _isbot else 0] += 1
        lid, ts = e.get("entity_id"), e.get("created_at", 0)
        if not lid or _isbot:
            continue
        slot = events.setdefault(lid, {})
        # 'last' (para backlog/sin-seguimiento) cuenta CUALQUIER toque humano…
        slot["last"] = max(slot.get("last", ts), ts)
        # …pero 'first' (velocidad de 1ª acción) SOLO cuenta seguimiento real.
        if _t in SEGUIMIENTO:
            slot["first"] = min(slot.get("first", ts), ts)
            slot.setdefault("segs", []).append(ts)   # (29/11, Jarvis #35) todos: el de antes del primer minuto no tapa al siguiente
    _top = sorted(_ev_tally.items(), key=lambda x: -(x[1][0] + x[1][1]))[:12]
    _DIAG.append("ev_types=" + ", ".join(f"{t}:h{h}/b{b}" for t, (h, b) in _top))
    _conf = sum(1 for v in events.values() if v.get("first"))
    print(f"     → {len(events)} leads tocados; {_conf} con 1ª acción de seguimiento real")


    print("  📋 leads del mes…")
    cur = fetch_paginated("/leads", {
        "with": "contacts,catalog_elements",
        "filter[created_at][from]": int(m_start.timestamp()),
        "filter[created_at][to]":   int(m_end.timestamp())}, "leads")
    print(f"     → {len(cur)} leads")

    print(f"  📋 leads {MESES[pmo]}…")
    prev = fetch_paginated("/leads", {
        "with": "contacts,catalog_elements",
        "filter[created_at][from]": int(p_start.timestamp()),
        "filter[created_at][to]":   int(p_end.timestamp())}, "leads")
    print(f"     → {len(prev)} leads")

    # ── VENTANA AMPLIA (~300 días): base para pipeline total y ventas por contrato ──
    print("  📊 pipeline + ventas (ventana amplia)…")
    wide_start = m_start - datetime.timedelta(days=300)
    wide = fetch_paginated("/leads", {
        "with": "contacts,catalog_elements",
        "filter[created_at][from]": int(wide_start.timestamp()),
        "filter[created_at][to]":   int(m_end.timestamp())},
        "leads", max_pages=40, sleep=0.12, tope_ok=True)   # recorte a propósito: lo viejo lo trae el refuerzo de abajo
    ms, me = int(m_start.timestamp()), int(m_end.timestamp())
    ps, pe = int(p_start.timestamp()), int(p_end.timestamp())

    # REFUERZO DE VENTAS SIN LÍMITE DE ANTIGÜEDAD.
    # La ventana amplia filtra por created_at (300 días) y se trunca en 10k leads,
    # así que OMITE ventas de leads viejos (p.ej. "cliente antiguo" creado hace
    # >10 meses que compra este mes). Kommo, al filtrar por "Fecha contrato: Este
    # mes", no tiene ese límite → por eso mostraba más monto que el panel.
    # Solución: traer TODOS los leads que HOY están en etapa Compradores y se
    # tocaron desde el mes anterior (updated_at), sin importar cuándo se crearon,
    # y fusionarlos en `wide` (dedup por id).
    won_status_pairs = [(pl.get("id"), st["id"])
                        for pl in pls
                        for st in (pl.get("_embedded", {}) or {}).get("statuses", [])
                        if classify_stage(st.get("name", "")) == "compradores"]
    _seen_wide = {ld.get("id") for ld in wide}
    _extra_won = 0
    for _pi, _si in won_status_pairs:
        for ld in fetch_paginated("/leads", {
                "with": "contacts,catalog_elements",
                "filter[statuses][0][pipeline_id]": _pi,
                "filter[statuses][0][status_id]":  _si,
                "filter[updated_at][from]": int(p_start.timestamp())},
                "leads", max_pages=40, sleep=0.12):
            if ld.get("id") not in _seen_wide:
                wide.append(ld); _seen_wide.add(ld.get("id")); _extra_won += 1
    _DIAG.append(f"won_refuerzo statuses={won_status_pairs} extra_leads={_extra_won}")
    print(f"     → refuerzo compradores: +{_extra_won} leads viejos (sin límite de antigüedad)")

    # CERRADO por FECHA CONTRATO: compradores cuyo campo cae en el mes
    won = []; won_prev = []
    if contract_field_id:
        for ld in wide:
            if stage_map.get(ld.get("status_id"), {}).get("cls") != "compradores":
                continue
            cts = contract_ts(ld, contract_field_id)
            if cts is None:
                continue
            ld["_contract_ts"] = cts
            if ms <= cts <= me:          # (25/10, CRM-07) `me`/`pe` son las 23:59:59 del último día: ese segundo es del mes
                won.append(ld)
            elif ps <= cts <= pe:
                won_prev.append(ld)
    else:
        print("  ⚠ no encontré campo 'Fecha contrato'; uso estado actual", file=sys.stderr)
        # 🛡️ (25/10, auditoría CRM-02) Sin ese campo, «cerrado» saldría por la fecha de CREACIÓN del lead: otro número que el de Kommo
        # filtrando por «Fecha contrato». Es una fuente financiera obligatoria: no se publica (el panel se queda con su último dato bueno).
        _FALLAS.append("no encontré el campo «Fecha contrato» (tipo fecha) en los campos de los leads: sin él, lo cerrado se contaría por la fecha de creación")
        for ld in cur:
            if stage_map.get(ld.get("status_id"), {}).get("cls") == "compradores":
                ld["_contract_ts"] = ld.get("created_at", 0); won.append(ld)
        for ld in prev:
            if stage_map.get(ld.get("status_id"), {}).get("cls") == "compradores":
                ld["_contract_ts"] = ld.get("created_at", 0); won_prev.append(ld)

    # PIPELINE TOTAL del vendedor = leads DEL MES con monto por cerrar (abiertos)
    # + lo cerrado del mes (comprador + fecha contrato). Ej: 30.000 por cerrar +
    # 20.000 ya en comprador = pipeline 50.000, cerrado 20.000.
    pipe_by_name = defaultdict(float)
    def _nm_of(uid):
        raw = user_map.get(uid)
        if not raw:
            return None
        return raw.split(" - ", 1)[0].strip() if " - " in raw else raw.strip()
    # componente ABIERTO: leads creados ESTE MES, abiertos, con monto
    for ld in cur:
        cls = stage_map.get(ld.get("status_id"), {}).get("cls")
        pr = ld.get("price") or 0
        if pr > 0 and cls not in ("perdido", "compradores"):
            nm = _nm_of(ld.get("responsible_user_id"))
            if nm:
                pipe_by_name[nm] += pr
    for ld in won:
        pr = ld.get("price") or 0
        nm = _nm_of(ld.get("responsible_user_id"))
        if nm and pr > 0:
            pipe_by_name[nm] += pr
    print(f"     → {len(won)} ventas mes · pipeline total Bs {int(sum(pipe_by_name.values()))}")

    # PIPELINE del mes ANTERIOR cortado AL MISMO DÍA (comparación pareja "a la fecha").
    # Mismo formato que pipe_by_name: abiertos del mes previo (creados hasta CURDAY) +
    # cerrado del mes previo (fecha contrato hasta CURDAY).
    pipe_prev_by_name = defaultdict(float)
    for ld in prev:
        cls = stage_map.get(ld.get("status_id"), {}).get("cls")
        pr = ld.get("price") or 0
        if pr <= 0 or cls in ("perdido", "compradores"):
            continue
        try:
            _pday = datetime.datetime.fromtimestamp(ld.get("created_at", 0), BOL_TZ).day
        except Exception:
            _pday = 1
        if _pday <= CURDAY:
            nm = _nm_of(ld.get("responsible_user_id"))
            if nm:
                pipe_prev_by_name[nm] += pr
    for ld in won_prev:
        pr = ld.get("price") or 0
        try:
            _pcd = datetime.datetime.fromtimestamp(ld.get("_contract_ts") or 0, BOL_TZ).day
        except Exception:
            _pcd = 1
        if pr > 0 and _pcd <= CURDAY:
            nm = _nm_of(ld.get("responsible_user_id"))
            if nm:
                pipe_prev_by_name[nm] += pr

    # teléfonos de los contactos del mes (para detectar duplicados reales)
    print("  ☎️  contactos del mes…")
    contact_phone = {}
    try:
        raw_contacts = fetch_paginated("/contacts", {
            "filter[created_at][from]": int(m_start.timestamp()),
            "filter[created_at][to]":   int(m_end.timestamp())}, "contacts", esencial=False)
        for c in raw_contacts:
            cid = c.get("id")
            if not cid:
                continue
            # TODOS los teléfonos del contacto (Kommo guarda varios valores en el
            # mismo campo PHONE: móvil, casa, trabajo), no solo el primero.
            phones = _phones_de_contacto(c)
            if phones:
                contact_phone[cid] = phones
        print(f"     → {len(contact_phone)} con teléfono")
    except Exception as e:
        print(f"     ⚠ no se pudieron leer contactos ({e}); duplicados quedará vacío")

    # 🛡️ (25/10, CRM-01) Una lectura esencial falló: no se escribe nada. El panel publicado queda como estaba (su último dato
    # bueno, con su fecha) y la corrida sale en rojo, así el bot no hace commit y en Actions se ve qué pasó.
    if _FALLAS:
        print("✗ Kommo no contestó entero: NO se publica este panel (el publicado queda como estaba, con su último dato bueno).", file=sys.stderr)
        for f in _FALLAS[:20]:
            print("   · " + f, file=sys.stderr)
        if any(" 401" in f or "HTTP Error 401" in f for f in _FALLAS):
            print("   → 401 = el token de Kommo no sirve (vencido o cambiado): renovar el secreto KOMMO_TOKEN.", file=sys.stderr)
        sys.exit(1)

    # 🎯 (13/11, mejora 175) las metas en Bs de las vendedoras, del panel de pedidos. NO es esencial: si falla, VENDOR_CFG.
    # 🛒 (15/11, mejora 335) UNA sola lectura del panel para las metas y para las ventas sin ficha en Kommo.
    print("  🎯 metas del panel de pedidos…")
    try:
        _lectura = panel_leer()
    except Exception as _le:       # nada de acá puede frenar la publicación
        _lectura = (None, f"no se pudo leer el panel ({type(_le).__name__})")
    try:
        metas_panel, _mp_txt = metas_del_panel(YEAR, MONTH, lectura=_lectura)
    except Exception as _mpe:
        metas_panel, _mp_txt = {}, f"error al leer las metas del panel ({type(_mpe).__name__}): quedan las de VENDOR_CFG"
    print("     → " + _mp_txt)
    _DIAG.append("metas_panel=" + _mp_txt)
    print("  🛒 ventas del panel sin ficha en Kommo…")
    try:
        if _lectura[0] is None:
            panel_ventas, _pv_txt = None, f"{_lectura[1]}: el dashboard cuenta solo Kommo"
        else:
            _won_todo = list(won) + list(won_prev)
            try:   # (29/11, Jarvis #12) los contactos de las ventas que no son del mes, por id (solo acá, en el proceso privado)
                _cph = dict(contact_phone); _cph.update(contactos_de_cierres(_won_todo, contact_phone))
            except Exception as _ce:
                _cph = contact_phone; _DIAG.append(f"contactos_de_cierres: {type(_ce).__name__}")
            panel_ventas, _pv_txt = ventas_panel_sin_ficha(_lectura[0], YEAR, MONTH, now.strftime("%Y-%m-%d"),
                                                           kommo_tels(_won_todo, _cph, user_map))
    except Exception as _pve:      # tampoco esto: sin él, el dashboard cuenta solo Kommo, como antes
        panel_ventas, _pv_txt = None, f"error al contar las ventas del panel ({type(_pve).__name__}): el dashboard cuenta solo Kommo"
    print("     → " + _pv_txt)
    _DIAG.append("ventas_panel=" + _pv_txt)

    print("  🧮 construyendo PANEL_DATA…")
    pd = build_panel_data(cur, prev, stage_map, user_map, events, source_field_id, contact_phone=contact_phone, won=won, won_prev=won_prev, pipe_by_name=pipe_by_name, pipe_prev_by_name=pipe_prev_by_name, channel_enums=channel_enums, loss_field_id=loss_field_id, loss_reasons_map=loss_reasons_map, metas_panel=metas_panel, panel_ventas=panel_ventas)
    print("  🛒 productos vendidos…")
    try:
        pd["productos"] = build_products(won, user_map)
        print(f"     → {pd['productos']['total']} unidades · {len(pd['productos']['items'])} productos")
    except Exception as ex:
        pd["productos"] = {"total": 0, "conProducto": 0, "sinProducto": 0, "items": []}
        print(f"   ⚠ no se pudo armar productos: {ex}", file=sys.stderr)
    print("  📈 armando historia mensual…")
    pd = build_history(pd)
    # 🤝 (23/12, dueño: «debe coincidir») cierres y montos = los del panel de pedidos. Después de todo lo de Kommo y antes del resumen.
    print("  🤝 ventas del panel de pedidos…")
    try:
        _T = ventas_panel.pedir()
        _ok = ventas_panel.aplicar(pd, _T, "heaven")
        print(f"     → {pd['global']['cierres']} cierres del panel" if _ok else "     ⚠ el panel no contestó: quedan los cierres de Kommo (la página los vuelve a pedir al abrirla)")
    except Exception as ex:
        print(f"   ⚠ no se pudieron traer las ventas del panel ({type(ex).__name__}): quedan los cierres de Kommo", file=sys.stderr)
    print("  📲 armando resumen WhatsApp…")
    pd = build_wsp(pd)
    if ARGS.bake_ai:
        print("  🤖 horneando IA…")
        pd = bake_ai(pd)

    print("  💾 escribiendo…")
    write_outputs(pd)
    print(f"✅ Listo · {pd['global']['leads']} leads · {pd['global']['cierres']} cierres · "
          f"conv {round(pd['global']['cierres']/pd['global']['leads']*100,1) if pd['global']['leads'] else 0}%")

if __name__ == "__main__":
    main()

# rebuild: verificar conteo canal Referido (2026-07-13)
