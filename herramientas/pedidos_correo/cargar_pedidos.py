#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""Carga en el panel los pedidos que llegan por correo (06/11/2026; dueño: «3 veces al día, cárgalos directo como hoy»).

Recibe un JSON con una lista de pedidos ya leídos de los PDF (ver LEEME.md: quién manda qué y cómo se arma cada uno) y los
guarda en la planilla con la acción `save` del Apps Script, igual que el formulario del panel (`av:1`), a nombre de
Eduardo Añez. Antes de cada uno relee la planilla:

  · si la `clave` (el número de OC, o el «OP-…» de Copacaba) ya está en la «nota» o en las observaciones de algún pedido,
    NO lo carga (ya está);
  · la OC del panel es la siguiente del mes (como `nextOcMes`) y el N° del día el siguiente de esa fecha (`nextNroDia`);
  · el total es SIEMPRE Σ cantidad × precio unitario (si el PDF trae otro total, se anota y no se usa);
  · si el servidor dice que el día está lleno, cerrado o es feriado, prueba el siguiente día hábil (sin domingos) en el
    mismo turno (el sábado solo AM) y lo anota en las observaciones: va para cuando haya cupo.
  · 🎟️ SOLO si el dueño dijo el día (16/11: «solo cuando yo te instruya para tal día, es tal día; si no, para cuando haya cupo»): el
    pedido lleva `"dia_del_dueno": true` en el JSON y, si ese día sale LLENO, queda EN ESE DÍA igual: el servidor no deja crear uno
    nuevo en un turno lleno, así que se guarda en el primer día con lugar y en el acto se MUEVE al día pedido con `forzar` (lo mismo que
    hace Administración con la clave). El bot junta «nuevo + cambio» en UN aviso de pedido nuevo con el día final. Cerrado, feriado o
    domingo no se fuerzan nunca.
  · 📦 (08/12, dueño: «no nos podemos comprometer en entregar una fecha que ellos piden si nosotros no tenemos el stock… salvo que yo
    te dé la orden de que fuerces un día, debes meter según la disponibilidad del camión y la disponibilidad de stock») EL STOCK: antes de
    cargar, `stock_fecha.js` le pregunta a la página publicada (sin red, solo lee) el primer día en que cada producto se puede entregar,
    con la MISMA cuenta del cuadrito del formulario de las vendedoras (lo libre en PTF/Banzer/Moreno, lo que viene de fábrica, y si no hay,
    el plazo de producción). El pedido va al MÁS TARDE entre el día pedido, ese día y el primero con cupo. Solo `dia_del_dueno` lo salta.
    Si no se puede revisar el stock (la página no baja, la planilla no trae el stock o ningún Excel), NO se carga nada (la próxima vuelta
    lo vuelve a intentar). Discontinuado y sin stock: no se carga. Un producto que el panel no reconoce o que ningún Excel cuenta: se carga
    el día pedido con «⚠️ REVISAR» y `stock_sin_revisar` en el resumen (a ese cliente NO se le confirma por correo: se le avisa al dueño).
  · cada guardado va con `tr4:1` (08/11, dueño: «por cada pedido que generes en el panel… un mensaje únicamente a mí… y recordarme
    que lo debo subir al TR4»): desde el servidor 2026-11-07-f, a los ~2 minutos el bot le manda `pedido_correo_tr4` al PRIMERO de
    WA_DUENO con los datos del pedido. Un servidor anterior lo ignora.
  · 📌 (mejora 384, 16/11) EL LUGAR GUARDADO: si en el panel alguien guardó el lugar de entrega de ese cliente con Eduardo («📌 Guardar
    como su lugar de entrega» en la ficha del cliente: la fila del sistema `__destinos__`), el pedido lo toma —el enlace (pin), y la zona
    y la dirección si vienen vacías— con «📌 lugar guardado» en las observaciones. La misma regla del formulario (`destParaForm`): solo si
    el pedido no trae su propio enlace y no trae OTRA dirección escrita (a domicilio: no se le pone el pin de la bodega). Nada se inventa:
    sin lugar guardado, queda como antes.

Uso:  python3 -I cargar_pedidos.py <pedidos.json>            (solo muestra lo que haría)
      python3 -I cargar_pedidos.py <pedidos.json> --guardar  (guarda)

Formato de cada pedido del JSON:
  {"clave": "33278", "cliente": "MULTICENTER", "fecha": "2026-11-09", "turno": "PM", "celular": "", "zona": "SUR",
   "direccion": "...", "nota": "33278", "facturarA": "", "observaciones": "...", "total_impreso": 4275,
   "productos": [{"desc": "COLCHON TITANIO ICE", "medida": "140x190", "codigo": "CH1220", "cant": 1, "precio": 4275}],
   "pdf": "<ruta del PDF de la orden>"}   ← opcional (Multicenter, Tienda Amiga): se sube y queda en el pedido para descargarlo
"""
import base64, json, os, re, shutil, sys, tempfile, time, random, datetime, subprocess, unicodedata

URL = "https://script.google.com/macros/s/AKfycbw3IUxaRvdpvFJOzbuZ78CZIlZNWzMnKbdb91hD27vZfemnWs64fIOYs1-0SV0b8aYkQQ/exec"
BO = datetime.timezone(datetime.timedelta(hours=-4))
VENDEDOR = "Eduardo Añez"
REINTENTA = ('cupos_llenos', 'dia_cerrado', 'feriado')

# 🔐 (23/11) Las claves del servidor, cuando el dueño las prenda: la del equipo (`key`, para todo) y la de administración (`adminKey`,
# para mover al día que pidió el dueño aunque esté lleno). NUNCA en el repositorio: de las variables PANEL_KEY / ADMIN_KEY o del archivo
# ~/.claves_panel.json ({"key": "…", "adminKey": "…"}), fuera del repo. Sin claves, como siempre (el servidor sin clave no las pide).
def _claves():
    k = (os.environ.get('PANEL_KEY') or '').strip()
    a = (os.environ.get('ADMIN_KEY') or '').strip()
    if not k or not a:
        try:
            with open(os.path.expanduser('~/.claves_panel.json'), encoding='utf-8') as f:
                d = json.load(f) or {}
            k = k or str(d.get('key') or '').strip()
            a = a or str(d.get('adminKey') or '').strip()
        except Exception:
            pass
    return k, a
CLAVE, CLAVE_ADMIN = _claves()


def post(body, intentos=3):
    body = dict(body)
    if CLAVE:
        body['key'] = CLAVE
    if CLAVE_ADMIN:   # 👤 (27/11) siempre: con el login por usuario prendido, sin ella el servidor contesta `login`
        body['adminKey'] = CLAVE_ADMIN
    for intento in range(intentos):
        # El cuerpo va por la entrada estándar (`--data-binary @-`): un PDF en base64 no entra en un solo argumento (Linux corta
        # cada argumento en 128 KB).
        r = subprocess.run(["curl", "-sS", "-L", "--max-time", "120", "-H", "Content-Type: text/plain;charset=utf-8",
                            "--data-binary", "@-", URL + "?_=%d" % int(time.time() * 1000)],
                           input=json.dumps(body, ensure_ascii=False), capture_output=True, text=True)
        try:
            j = json.loads(r.stdout)
        except Exception:
            time.sleep(3 * (intento + 1))
            continue
        # 🔀 (21/11, revisión de Fable; §4fx) Google a veces convierte el POST en GET: contesta `doGet` (la planilla entera, `pedidos`)
        # y `doPost` nunca corre. Para una acción que no es `list` eso NO es un guardado: se reintenta (no se escribió nada).
        if body.get('action') != 'list' and isinstance(j, dict) and 'pedidos' in j:
            time.sleep(3 * (intento + 1))
            continue
        # 🚪 (22/11, mejora 451) Con la puerta GET cerrada (GET_CERRADO) esa misma lectura vuelve como `get_cerrado`: tampoco corrió.
        if isinstance(j, dict) and j.get('error') == 'get_cerrado':
            time.sleep(3 * (intento + 1))
            continue
        # 🔐 (23/11) El servidor pide la clave del equipo y esta máquina no la tiene (o es otra): no se reintenta, se corta y se dice.
        if isinstance(j, dict) and j.get('ok') is False and j.get('error') == 'clave':
            raise SystemExit('El servidor del panel pide la clave del equipo y esta máquina ' + ('tiene otra' if CLAVE else 'no la tiene') +
                             ': falta PANEL_KEY (variable o ~/.claves_panel.json). No se cargó nada.')
        if isinstance(j, dict) and j.get('ok') is False and j.get('error') == 'login':
            raise SystemExit('El servidor del panel tiene el login por usuario prendido y esta máquina no tiene la clave de Administración'
                             ' (ADMIN_KEY o adminKey en ~/.claves_panel.json). No se cargó nada.')
        return j
    raise SystemExit('El servidor del panel no contestó bien: ' + (r.stdout or r.stderr)[:300])


def nn(s):
    s = unicodedata.normalize('NFD', str(s or ''))
    return ''.join(c for c in s if unicodedata.category(c) != 'Mn').upper().strip()


def b36(n):
    a = '0123456789abcdefghijklmnopqrstuvwxyz'
    s = ''
    while n:
        n, r = divmod(n, 36)
        s = a[r] + s
    return s or '0'


def uid():
    return 'p' + b36(int(time.time() * 1000)) + b36(random.randint(0, 999999))


def hoy_bo():
    return datetime.datetime.now(BO).date()


SERVIDOR = {"v": ""}


def leer():
    r = post({"action": "list"})
    if not r.get('ok', True) or 'pedidos' not in r:
        raise SystemExit('No se pudo leer la planilla: ' + json.dumps(r)[:300])
    SERVIDOR["v"] = str(r.get('version') or SERVIDOR["v"])
    return r['pedidos']


PDF_SERVIDOR = '2026-11-20-b'
PDF_MAX = 10 * 1024 * 1024


def subir_pdf(ruta, cliente, clave, nombre_orig=''):
    """📄 (20/11, dueño: «cada vez que cargues un pedido de Multicenter, Tienda Amiga, debes adjuntar el PDF para que Ernesto lo
    pueda descargar… en el pedido en el panel») Sube el PDF de la orden del cliente a la carpeta «PDF de pedidos MultiEspumas»
    (acción `pdfPedido`, servidor ≥ 2026-11-20-b) y devuelve (`{"i": id, "n": nombre}`, None) o (None, motivo)."""
    if SERVIDOR["v"] < PDF_SERVIDOR:
        return None, 'el servidor del panel (%s) todavía no guarda PDF: falta implementar la %s' % (SERVIDOR["v"] or '¿?', PDF_SERVIDOR)
    try:
        datos = open(ruta, 'rb').read()
    except Exception as e:
        return None, 'no se pudo leer el PDF (%s)' % e
    if not datos.startswith(b'%PDF'):
        return None, 'el archivo no es un PDF'
    if len(datos) > PDF_MAX:
        return None, 'el PDF pesa más de 10 MB'
    nombre = re.sub(r'[^\w.\- ]+', '', (nombre_orig or ruta).replace('\\', '/').split('/')[-1])[:80] or 'pedido.pdf'
    # (20/11, revisión de Fable 2) UNA vez y sin cortar la vuelta: si Google contesta mal, este pedido se carga igual sin el PDF (lo dice
    # la nota) y los siguientes también; reintentar dejaba hasta 3 copias en Drive.
    try:
        r = post({"action": "pdfPedido", "dataUrl": "data:application/pdf;base64," + base64.b64encode(datos).decode('ascii'),
                  "cliente": cliente, "oc": clave, "nombre": nombre}, intentos=1)
    except SystemExit as e:
        return None, 'el servidor no contestó bien al subir el PDF (%s)' % str(e)[:120]
    if r.get('ok') and r.get('fileId'):
        return {"i": r['fileId'], "n": r.get('nombre') or nombre}, None
    return None, 'el servidor no guardó el PDF: ' + str(r.get('error') or r)[:120]


def prods_de(p):
    pr = p.get('productos')
    if isinstance(pr, str):
        try:
            pr = json.loads(pr or '[]')
        except Exception:
            pr = []
    return pr if isinstance(pr, list) else []


def tiene_pdf(p):
    return any(isinstance(x, dict) and x.get('opdf') for x in prods_de(p))


def adjuntar_pdf(ya, d, clave):
    """📄 (27/11) Sube el PDF y lo pega en el primer producto de un pedido YA cargado (`opdf`), guardando la fila tal cual la trajo la
    lectura (con su sello `rev`: si alguien la tocó en el medio, el servidor contesta `conflicto` y no se pisa nada). Devuelve un texto."""
    pr = prods_de(ya)
    if not pr or not isinstance(pr[0], dict):
        return 'NO: el pedido no tiene productos'
    f, motivo = subir_pdf(str(d['pdf']), str(ya.get('cliente') or ''), clave, str(d.get('pdf_nombre') or ''))
    if not f:
        return 'NO: ' + motivo
    for vuelta in range(2):
        g = dict(ya)
        pr = json.loads(json.dumps(prods_de(ya)))
        if not pr or not isinstance(pr[0], dict):
            return 'NO: el pedido no tiene productos'
        pr[0]['opdf'] = [f]
        g['productos'] = pr
        r = post({"action": "save", "pedido": g, "av": 1}, intentos=1)
        if r.get('ok'):
            return 'PDF agregado'
        if r.get('error') != 'conflicto' or vuelta:
            break
        # Alguien lo tocó en el medio: se relee esa fila y se prueba UNA vez más con el mismo PDF ya subido (no se sube otra copia).
        ya = next((p for p in leer() if str(p.get('id')) == str(g.get('id'))), None)
        if not ya:
            return 'NO: el pedido ya no está en la planilla; el PDF quedó en Drive (%s)' % f['i']
        if tiene_pdf(ya):
            return 'ya tenía el PDF'
    return 'NO: el servidor no lo guardó (%s); el PDF quedó en Drive (%s)' % (str(r.get('error') or r)[:80], f['i'])


def next_oc(P):
    """La siguiente OC del mes en curso (la misma cuenta que `nextOcMes` del panel: sin ROHO, sin ATC/RPT)."""
    mes = datetime.datetime.now(BO).strftime('%Y-%m')
    pre = mes[5:7]
    mx = 0
    for p in P:
        if 'ROHO' in nn(p.get('vendedor')):
            continue
        try:
            m_p = datetime.datetime.fromtimestamp(int(p['ts']) / 1000, BO).strftime('%Y-%m')
        except Exception:
            continue
        if m_p != mes:
            continue
        m = re.match(r'^(\d{2})-(\d+)$', str(p.get('oc') or '').strip())
        if m and m.group(1) == pre:
            mx = max(mx, int(m.group(2)))
    return '%s-%03d' % (pre, mx + 1)


def next_dia(P, f):
    mx = n = 0
    for p in P:
        if p.get('fecha') == f:
            n += 1
            mx = max(mx, int(p.get('nroDia') or 0))
    return max(mx, n) + 1


def emisor(cliente):
    """🏷️ (29/11, Jarvis #3) Quién mandó la orden, por el cliente: los mayoristas con varios nombres van juntos (como `cbzMayCliente` y
    `usuClaseCli_`); los demás, por el nombre sin tildes. '' = no se sabe (vacío o un nombre que no alcanza, `CLF_GENERICO`)."""
    s = re.sub(r'\s+', ' ', nn(cliente))
    if re.search(r'MULTI ?CENTER', s):
        return 'MULTICENTER'
    if re.search(r'TIENDA ?AMIGA', s):
        return 'TIENDA AMIGA'
    if re.search(r'CO(?:PA|AP)CABA', s):
        return 'COPACABA'
    if 'LUIS FRANCO' in s:
        return 'LUIS FRANCO'
    if re.search(r'\bROHO\b', s):
        return 'ROHO'
    if not s or CLF_GENERICO.match(norm_nombre(cliente)):
        return ''
    return s


def oref_de(p):
    """La referencia del correo guardada en el pedido (`oref` = {"e": emisor, "r": clave} en el primer producto), o None."""
    for x in prods_de(p):
        if isinstance(x, dict) and isinstance(x.get('oref'), dict) and x['oref'].get('r'):
            return x['oref']
    return None


def ya_esta(P, clave, nota, em=None):
    """¿Ya está cargado? Devuelve (pedido, '') si es la MISMA orden, (pedido, 'revisar') si no se puede saber, o (None, '').
    (21/11, revisión de Fable) Solo entre los pedidos de EDUARDO (cada vendedor tiene su numeración de notas, §4jd) y con el número ENTERO:
    «33278» no es la nota «133278», ni el celular «73327811», ni la OC de ROHO «260332781».
    (29/11, Jarvis #3 y #5) Y del MISMO emisor: primero la referencia guardada (`oref`); en un pedido de antes (sin `oref`), el número en la
    nota o las observaciones vale solo si el cliente es del mismo emisor y su nota, si tiene, es esa (un «Marketplace 33278» en las
    observaciones de una de Tienda Amiga con otra nota es OTRA referencia). Con un cliente que no dice de quién es: 'revisar'."""
    clave = str(clave or '').strip()
    nota = str(nota or '').strip()
    pat = re.compile(r'(?<![0-9A-Za-z])' + re.escape(clave) + r'(?![0-9A-Za-z])', re.I) if clave else None
    duda = None
    for p in P:
        if nn(p.get('vendedor')) != nn(VENDEDOR):
            continue
        o = oref_de(p)
        if o:
            if clave and nn(o.get('r')) == nn(clave) and (em is None or str(o.get('e') or '') == em):
                return p, ''
            continue
        nota_p = str(p.get('nota') or '').strip()
        txt = nota_p + ' ' + str(p.get('observaciones') or '')
        if not ((pat and pat.search(txt)) or (nota and nota_p == nota)):
            continue
        if em is None:
            return p, ''
        ep = emisor(p.get('cliente'))
        if not ep or not em:
            duda = duda or p
            continue
        if ep != em:
            continue
        if nota_p and nn(nota_p) not in (nn(clave), nn(nota)):
            continue
        return p, ''
    return (duda, 'revisar') if duda else (None, '')


# 📌 (mejora 384) Los lugares de entrega guardados en el panel (`__destinos__`, §4ok-110). Las mismas cuentas que la página:
# `normNombre` (sin tildes, minúsculas, un espacio), `talVendKey` (el vendedor así) y `CLF_GENERICO` (nombres que no alcanzan).
DEST_ID = '__destinos__'
CLF_GENERICO = re.compile(r'^(cliente|clientes|consumidor final|sin nombre|s n|sn|varios|nn|x|na|n a|tienda|\d+)$')


def norm_nombre(v):
    t = re.sub(r'\s+', ' ', str(v if v is not None else '')).strip()
    t = unicodedata.normalize('NFD', t)
    t = ''.join(c for c in t if not ('\u0300' <= c <= '\u036f'))
    return t.lower()


def lugares_guardados(P):
    """cliente|vendedor -> el lugar más nuevo: {'m': enlace, 'z': zona, 'd': dirección, 't': cuándo, 'n': nombre}."""
    fila = next((p for p in P if str(p.get('id')) == DEST_ID), None)
    M = {}
    if not fila:
        return M
    try:
        claves = (json.loads(fila.get('observaciones') or '{}') or {}).get('k') or []
    except Exception:
        return M
    for k in claves:
        try:
            a = json.loads(k)
        except Exception:
            continue
        if not isinstance(a, list) or len(a) < 5 or a[0] != 'd' or not a[1] or not a[2] or not a[4]:
            continue
        e = {'k': k, 'c': str(a[1]), 'v': str(a[2]), 't': float(a[3] or 0), 'm': str(a[4]),
             'z': str(a[5] if len(a) > 5 and a[5] else ''), 'd': str(a[6] if len(a) > 6 and a[6] else ''), 'n': str(a[7] if len(a) > 7 and a[7] else '')}
        idk = e['c'] + '|' + e['v']
        o = M.get(idk)
        if o is None or e['t'] > o['t'] or (e['t'] == o['t'] and e['k'] > o['k']):
            M[idk] = e
    return M


def lugar_para(P, d, vendedor=VENDEDOR):
    """El lugar guardado que toma este pedido, o None (sin lugar, con enlace propio, o con otra dirección escrita)."""
    c = norm_nombre(d.get('cliente'))
    if not c or CLF_GENERICO.match(c) or str(d.get('maps') or '').strip():
        return None
    e = lugares_guardados(P).get(c + '|' + norm_nombre(vendedor))
    if not e:
        return None
    dir_ = str(d.get('direccion') or '').strip()
    if dir_ and norm_nombre(dir_) != norm_nombre(e['d']):
        return None
    return e


def siguiente_habil(f):
    d = datetime.date.fromisoformat(f) + datetime.timedelta(days=1)
    while d.weekday() == 6:  # domingo
        d += datetime.timedelta(days=1)
    return d.isoformat()


def _dir_n(d):
    return re.sub(r'(santacruz(delasierra)?|scz|bolivia)+$', '', re.sub(r'[^a-z0-9]+', '', nn(d).lower()))   # «…, Santa Cruz» = «…, Santa Cruz de la Sierra.»


def _stock_libre(P, cod):
    """Unidades de `cod` en PTF + Banzer (el Excel del día de `__stock__`) MENOS todo lo vendido sin entregar de ese producto
    (cualquier día): una cuenta a la baja, para no adelantar algo que después falte. None = no se sabe (sin stock o sin el código)."""
    st = next((p for p in P if p.get('id') == '__stock__'), None)
    if not st:
        return None
    try:
        S = json.loads(st.get('observaciones') or '{}')
    except Exception:
        return None
    c = S.get('c') or {}
    k = (c.get('cod') or {}).get(cod)
    hay = None
    if k:
        hay = int((c.get('u') or {}).get(k) or 0)
    for nm, g in (S.get('g') or {}).items():
        if 'BANZER' not in nn(nm):
            continue
        kg = (g.get('cod') or {}).get(cod) or k
        if kg:
            hay = (hay or 0) + int((g.get('u') or {}).get(kg) or 0)
            k = k or kg
    if hay is None:
        return None
    hoy = hoy_bo().isoformat()
    usado = 0
    for p in P:
        if p.get('entregado') or str(p.get('id', '')).startswith('__') or re.match(r'^(ATC|RPT)\b', str(p.get('oc') or '')):
            continue
        if p.get('fecha') and p['fecha'] < hoy:
            continue
        for x in prods_de(p):
            if isinstance(x, dict) and str(x.get('codigo') or '').upper().strip() == cod:
                usado += int(x.get('cant') or 0)
    return hay - usado


# 🛏️ (16/12, dueño: «pedidos de tienda amiga de colchones de espuma los de sueña, no tenemos así que se programan a partir del próximo
# lunes… si entran por correo») Una OC de TIENDA AMIGA con algún COLCHÓN de Sueña no se pide antes de ESPUMA_SUENA_DESDE: el día pedido pasa
# a ese (y después el stock y el cupo pueden correrlo más). Los somieres, Heaven y los demás clientes, como siempre. Con `dia_del_dueno`, manda
# el dueño. Pasado ese día, no hace nada.
ESPUMA_SUENA_DESDE = '2026-12-21'
_SUENA_COLCHON = re.compile(r'\b(SUENA|ESSENTIAL|PREMIER DELUXE|CONFORT (?:PLUS|ELITE)|SEMI ?ORTOP\w*|SOFT|LITE|SMART|CUNA|ORTOPEDICO)\b')
_HEAVEN = re.compile(r'\b(ESPECIAL|TITANIO|ICE|LATEX|ORO|PLATA|DREAM|TROPICAL|CLOUD|HEAVEN|VISCOLASTICO|VISCOELASTICO)\b')


def colchon_suena(x):
    s = re.sub(r'[^A-Z0-9 ]+', ' ', nn((x or {}).get('desc')))
    return bool(re.match(r'\s*COLCHON', s)) and 'SOMIER' not in s and not _HEAVEN.search(s) and bool(_SUENA_COLCHON.search(s))


# 📅 (19/12, dueño: «todos los pedidos de tienda amiga que ingresen a partir del martes o miércoles en adelante» → «miércoles 23/12») Toda OC
# de TIENDA AMIGA, tenga lo que tenga, no se pide antes de TIENDA_AMIGA_DESDE (después el stock y el cupo pueden correrla más). Con
# `dia_del_dueno`, manda el dueño. Pasado ese día, no hace nada.
TIENDA_AMIGA_DESDE = '2026-12-23'


def espuma_suena_dia(d):
    """El día mínimo para una OC de Tienda Amiga: TIENDA_AMIGA_DESDE para todas y ESPUMA_SUENA_DESDE si trae colchones de Sueña (el más
    tarde de los que corresponden), si el pedido lo pedía antes; si no, None."""
    if d.get('dia_del_dueno') is True or emisor(d.get('cliente')) != 'TIENDA AMIGA':
        return None
    desde = TIENDA_AMIGA_DESDE
    if any(colchon_suena(x) for x in (d.get('productos') or []) if isinstance(x, dict)) and ESPUMA_SUENA_DESDE > desde:
        desde = ESPUMA_SUENA_DESDE
    f = str(d.get('fecha') or '')
    return desde if f < desde else None


# 🚫 (07/12, dueño: «deja de juntar las entregas, se están confundiendo… que entren individual y no las junten») APAGADO: cada OC va a su
# propio día (el que le toca por cupo), sin adelantarla a otra entrega ni forzar el turno. Prender = True, solo si el dueño lo pide.
JUNTAR_ACTIVO = False


def juntar_con(P, rec):
    """🔗 (30/11, dueño: «la idea es adelantar y hacer 1 solo viaje… debe especificar que son distintas OC») Una OC NUEVA de Multicenter o
    Tienda Amiga se adelanta a la entrega que ese cliente YA tiene pendiente (sin entregar, de mañana en adelante, ANTES del día que le
    tocaría, a la MISMA dirección), si cada producto tiene stock libre en PTF + Banzer. Queda su propio pedido (su N°, su OC, su PDF), con el
    mismo día y turno; `adel` = el día que le tocaba. Devuelve el pedido con el que va, o None. El panel los muestra juntos (`jntDe`)."""
    if not JUNTAR_ACTIVO:
        return None
    e = emisor(rec.get('cliente'))
    if e not in ('MULTICENTER', 'TIENDA AMIGA'):
        return None
    dn = _dir_n(rec.get('direccion'))
    hoy = hoy_bo().isoformat()
    if not dn:
        return None
    cand = [p for p in P if emisor(p.get('cliente')) == e and not p.get('entregado') and p.get('fecha')
            and hoy < p['fecha'] <= rec['fecha'] and _dir_n(p.get('direccion')) == dn
            and not re.match(r'^(ATC|RPT)\b', str(p.get('oc') or '')) and not str(p.get('id', '')).startswith('__')]
    if not cand:
        return None
    for x in rec['productos']:
        lib = _stock_libre(P, x['codigo']) if x.get('codigo') else None
        if lib is None or lib < int(x['cant']):
            return None
    cand.sort(key=lambda p: (p['fecha'], 0 if (p.get('turno') or 'AM') == 'AM' else 1))
    return cand[0]


# 📦 (08/12) El día por el stock: ver la cabecera. `PEDIDOS_PAGINA` = una copia local de pedidos.html (las pruebas); si no, la publicada.
PAGINA_URL = "https://eduardoxyz22-maker.github.io/MULTIESPUMAS/pedidos.html"
STOCK_JS = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'stock_fecha.js')


def fechas_por_stock(P, pedidos):
    """{clave: {"desde": "AAAA-MM-DD" o "", "det": [{nom, cant, tipo, desde, libres}]}} o (None, motivo). La planilla va a un archivo
    temporal con permisos solo para el dueño y se borra al terminar (tiene datos de clientes)."""
    if not pedidos:
        return {}, ''
    d = tempfile.mkdtemp(prefix='stockfecha_')
    try:
        pag = os.environ.get('PEDIDOS_PAGINA') or ''
        if not pag:
            pag = os.path.join(d, 'pedidos.html')
            r = subprocess.run(['curl', '-sfL', '--max-time', '60', '-o', pag, PAGINA_URL + '?x=%d' % int(time.time())],
                               capture_output=True, timeout=90)
            if r.returncode != 0 or not os.path.exists(pag) or os.path.getsize(pag) < 100000:
                return None, 'no se pudo bajar la página del panel'
        pl, pe = os.path.join(d, 'planilla.json'), os.path.join(d, 'pedidos.json')
        fd = os.open(pl, os.O_WRONLY | os.O_CREAT | os.O_TRUNC, 0o600)
        with os.fdopen(fd, 'w', encoding='utf-8') as f:
            json.dump(P, f, ensure_ascii=False)
        with open(pe, 'w', encoding='utf-8') as f:
            json.dump(pedidos, f, ensure_ascii=False)
        r = subprocess.run(['node', STOCK_JS, pag, pl, pe], capture_output=True, text=True, timeout=300)
        if r.returncode != 0:
            return None, 'la revisión del stock falló (%s)' % (r.stderr.strip()[-160:] or r.returncode)
        out = json.loads(r.stdout.strip().splitlines()[-1])
        return out, ''
    except Exception as e:
        return None, 'la revisión del stock falló (%s)' % str(e)[:160]
    finally:
        shutil.rmtree(d, ignore_errors=True)


def _dia_corto(f):
    try:
        x = datetime.date.fromisoformat(f)
        return '%s %s' % (('lun', 'mar', 'mié', 'jue', 'vie', 'sáb', 'dom')[x.weekday()], x.strftime('%d/%m'))
    except Exception:
        return f


def armar(d, P):
    prods = []
    # 🧾 (29/11, Jarvis #4) Sin productos no se arma nada: antes se guardaba una fila vacía y el resumen se caía (IndexError) y cortaba la vuelta.
    if not isinstance(d.get('productos'), list) or not d['productos']:
        raise ValueError('sin productos')
    for x in d['productos']:
        cant = int(x['cant'])
        precio = round(float(x['precio']), 2)
        # (14/11, dueño: «es medida especial tal cual dice el correo, no tengo el código aún»): una MEDIDA ESPECIAL va sin
        # código (`"especial": true` en el renglón), como la carga el panel (§4gk: se fabrica a pedido, nunca sale del stock).
        sin_cod = bool(x.get('especial')) and str(x.get('medida') or '').strip()
        # (20/11, dueño, pedido de Karina Torrico: «ponlo sin precio»): solo cuando el dueño lo dice en el chat, el pedido lleva
        # `"sin_precio": true` y sus renglones van en 0 (como los carga Eduardo a mano). Una vuelta automática nunca lo pone.
        sin_precio = bool(d.get('sin_precio')) and precio == 0
        if cant < 1 or (precio <= 0 and not sin_precio) or (not sin_cod and not str(x.get('codigo') or '').strip()):
            raise ValueError('renglón incompleto: %r' % x)
        prods.append({"desc": str(x['desc']).strip(), "medida": str(x.get('medida') or '').strip(),
                      "codigo": str(x.get('codigo') or '').strip().upper(), "cant": cant, "precio": precio})
    if not prods:
        raise ValueError('sin productos')
    # 🏷️ (29/11, Jarvis #5) La referencia del correo va GUARDADA en el pedido (aunque no esté en la nota ni en las observaciones): así la
    # próxima vuelta lo reconoce por ese campo y no lo carga dos veces.
    if str(d.get('clave') or '').strip():
        prods[0]['oref'] = {"e": emisor(d.get('cliente')), "r": str(d['clave']).strip()}
    suma = round(sum(x['cant'] * x['precio'] for x in prods), 2)
    # 🧹 (20/11, dueño: «¿por qué los pedidos que le doy copiar WhatsApp salen así? …hasta con tu instrucción»): las OBSERVACIONES las lee
    # logística y van en el «📋 Copiar para WhatsApp»: solo lo que sirve para entregar. Lo que es para el dueño (el total del PDF que no da,
    # el día que se movió, el lugar guardado…) va en `notas` del resumen de la vuelta, NUNCA en el pedido.
    obs = str(d.get('observaciones') or '').strip()
    notas = []
    ti = d.get('total_impreso')
    if ti is not None and abs(float(ti) - suma) > 0.005:
        notas.append('El PDF decía total Bs %s, pero la suma de cantidad × precio da Bs %s: se cargó la suma.' % (ti, suma))
    fecha = d['fecha']
    if fecha < hoy_bo().isoformat():
        nueva = siguiente_habil(hoy_bo().isoformat())
        notas.append('La fecha pedida (%s) ya pasó: quedó el %s.' % (fecha, nueva))
        fecha = nueva
    zona, direccion, maps = d.get('zona') or '', d.get('direccion') or '', str(d.get('maps') or '').strip()
    lug = lugar_para(P, d)
    if lug:
        maps = lug['m']
        zona = zona or lug['z']
        direccion = direccion or lug['d']
        notas.append('📌 lugar guardado (%s)' % (' · '.join(x for x in (lug['z'], lug['d']) if x) or 'el pin guardado'))
    rec = {"id": uid(), "fecha": fecha, "oc": next_oc(P), "vendedor": VENDEDOR, "cliente": d['cliente'],
           "productos": prods, "celular": str(d.get('celular') or ''), "turno": d.get('turno') or 'AM',
           "zona": zona, "direccion": direccion, "maps": maps, "pagado": False,
           "saldo": suma, "ts": int(time.time() * 1000), "metodoPago": "",
           "observaciones": obs,
           "estado": "", "entregado": False, "vehiculo": "", "chofer": "", "garantia": "", "nota": d.get('nota') or '',
           "acuenta": 0, "facturarA": d.get('facturarA') or '', "nit": "", "nroDia": next_dia(P, fecha),
           "verificado": False, "fotos": [], "_notas": notas}
    return rec


def main():
    if len(sys.argv) < 2:
        print(__doc__)
        sys.exit(2)
    guardar = '--guardar' in sys.argv[2:]
    pedidos = json.load(open(sys.argv[1], encoding='utf-8'))
    for d in pedidos:   # 🛏️ (16/12) Tienda Amiga con colchones de Sueña: no antes del lunes (ESPUMA_SUENA_DESDE)
        nf = espuma_suena_dia(d)
        if nf:
            d['_espuma_pedida'] = d.get('fecha') or ''
            d['fecha'] = nf
    resumen = []
    P = leer()
    # 📦 Los que se van a cargar (no los que ya están ni los del día que dijo el dueño) se miran juntos y en orden: cada uno aparta su stock.
    a_mirar = []
    for i, d in enumerate(pedidos):
        if d.get('dia_del_dueno') is True:
            continue
        ya, duda = ya_esta(P, str(d.get('clave') or '').strip(), str(d.get('nota') or '').strip(), emisor(d.get('cliente')))
        if ya or duda:
            continue
        a_mirar.append(dict(d, clave=str(d.get('clave') or '').strip() or ('#%d' % i), _i='i%d' % i))   # (24/12, Jarvis K37) el resultado vuelve por el lugar, no por el número
    stock, stock_mal = fechas_por_stock(P, a_mirar)
    for i, d in enumerate(pedidos):
        clave = str(d.get('clave') or '').strip()
        ya, duda = ya_esta(P, clave, str(d.get('nota') or '').strip(), emisor(d.get('cliente')))
        if duda:
            # (29/11, Jarvis #3) Un pedido viejo de Eduardo nombra ese número pero no se sabe de quién es: ni se carga ni se le pega el PDF.
            resumen.append({"clave": clave, "resultado": "REVISAR a mano: el %s (%s) nombra el mismo número y no se sabe si es la misma orden; "
                            "no se cargó ni se adjuntó nada" % (ya.get('oc'), ya.get('fecha')), "oc": ya.get('oc')})
            continue
        if ya:
            # 📄 (27/11, dueño: «todos los pedidos que se ingresan por correo y traen PDF… se adjunte en el panel») Si ya estaba cargado
            # SIN el PDF y la vuelta trae el PDF, se le agrega (solo eso: el pedido queda como estaba, con su sello).
            r_ya = {"clave": clave, "resultado": "ya estaba", "oc": ya.get('oc'), "fecha": ya.get('fecha')}
            if d.get('pdf') and not tiene_pdf(ya):
                r_ya["pdf"] = adjuntar_pdf(ya, d, clave) if guardar else 'se agregaría el PDF'
            resumen.append(r_ya)
            continue
        try:
            rec = armar(d, P)
        except Exception as e:
            resumen.append({"clave": clave, "resultado": "NO cargado: " + str(e)})
            continue
        notas = rec.pop('_notas', [])
        if d.get('_espuma_pedida') is not None:
            notas.append('📅 Tienda Amiga: se pidió para el %s y va desde el %s (dueño, 19/12: los pedidos de Tienda Amiga desde el miércoles 23/12).' % (
                _dia_corto(d['_espuma_pedida']) if d['_espuma_pedida'] else 'sin día', _dia_corto(d.get('fecha') or '')))
        if d.get('dia_del_dueno') is not True:
            if stock is None:
                resumen.append({"clave": clave, "resultado": "NO cargado: " + stock_mal + ' (no se carga sin revisar el stock; la próxima vuelta lo intenta de nuevo)'})
                continue
            st = stock.get('i%d' % i)
            if st is None:
                resumen.append({"clave": clave, "resultado": "NO cargado: la revisión del stock no devolvió este pedido (la próxima vuelta lo intenta de nuevo)"})
                continue
            nofab = [x for x in st.get('det') or [] if x.get('tipo') == 'nofab']
            if nofab:
                # 🛑 Discontinuado y sin stock: no hay día que prometer. Se le dice al dueño; no se carga.
                resumen.append({"clave": clave, "resultado": "NO cargado: %s ya no se fabrica y no queda stock (preguntale al dueño qué hacer)"
                                % ', '.join('%s ×%s' % (x.get('nom'), x.get('cant')) for x in nofab)})
                continue
            sin_rev = [x for x in st.get('det') or [] if not x.get('desde')]
            for x in sin_rev:
                notas.append('⚠️ REVISAR: no sé el stock de %s (%s): quedó el día pedido, sin confirmar que haya.' % (
                    x.get('nom'), {'desconocido': 'el panel no reconoce el producto', 'sincontar': 'no está contado en los Excel'}.get(x.get('tipo'), x.get('tipo'))))
            desde = st.get('desde') or ''
            if desde and desde > rec['fecha']:
                faltan = [x for x in (st.get('det') or []) if x.get('desde') and x['desde'] > rec['fecha']]
                notas.append('📦 Por stock: se pidió para el %s y quedó el %s (%s).' % (_dia_corto(rec['fecha']), _dia_corto(desde), '; '.join(
                    '%s ×%s: %s desde el %s' % (x.get('nom'), x.get('cant'), {'pedir': 'no hay, hay que producirlo', 'prod': 'viene de fábrica',
                     'moreno': 'hay en Moreno, se trae', 'recogida': 'viene de Moreno', 'especial': 'medida especial, se fabrica'}.get(x.get('tipo'), x.get('tipo')),
                     _dia_corto(x['desde'])) for x in faltan)))
                rec['fecha'] = desde
                if datetime.date.fromisoformat(desde).weekday() == 5 and rec['turno'] == 'PM':
                    rec['turno'] = 'AM'   # el sábado el camión sale solo a la mañana
                rec['nroDia'] = next_dia(P, desde)
            if sin_rev:
                rec['_stock_sin_revisar'] = True
        junto = juntar_con(P, rec)
        orig = (rec['fecha'], rec['turno'], rec['observaciones'])
        if junto:
            antes = rec['fecha']
            rec['fecha'] = junto['fecha']
            rec['turno'] = junto.get('turno') or 'AM'
            rec['nroDia'] = next_dia(P, rec['fecha'])
            if antes != rec['fecha']:
                rec['productos'][0]['adel'] = antes
            rec['observaciones'] = ((rec['observaciones'] + ' ') if rec['observaciones'] else '') + (
                '🔗 Va en la MISMA entrega que %s (OC %s)%s. OC distinta: su propio recibo y factura.'
                % (junto.get('oc'), junto.get('nota') or '—',
                   (': adelantada del %s para ir en el mismo viaje' % (antes[8:10] + '/' + antes[5:7])) if antes != rec['fecha'] else ''))
            notas.append(('🔗 Adelantado del %s al %s %s' % (antes, rec['fecha'], rec['turno']) if antes != rec['fecha'] else
                          '🔗 Va el %s %s' % (rec['fecha'], rec['turno'])) + ' junto con %s, la misma entrega (hay stock en PTF/Banzer).' % junto.get('oc'))
        if not guardar:
            sr = rec.pop('_stock_sin_revisar', False)
            resumen.append({"clave": clave, "resultado": "se cargaría", "oc": rec['oc'], "fecha": rec['fecha'], **({"stock_sin_revisar": True} if sr else {}),
                            "turno": rec['turno'], "total": rec['saldo'], "lugar_guardado": bool(rec['maps']), "notas": notas,
                            **({"pdf": d['pdf']} if d.get('pdf') else {})})
            continue
        # 📄 (20/11) El PDF de la orden del cliente (`"pdf": "<ruta>"` en el JSON) se sube ANTES de guardar y queda en el primer
        # producto como `opdf` (la ficha del panel lo muestra con «⬇️ Descargar»; `heredarMarcas` lo conserva al editar).
        if d.get('pdf'):
            f, motivo = subir_pdf(str(d['pdf']), str(rec.get('cliente') or ''), clave, str(d.get('pdf_nombre') or ''))
            if f:
                rec['productos'][0]['opdf'] = [f]
            else:
                notas.append('📄 El PDF no quedó en el pedido: ' + motivo + '.')
        stock_sin_rev = rec.pop('_stock_sin_revisar', False)
        pedida = rec['fecha']
        turno0 = rec['turno']
        res = None
        lleno = None   # 🎟️ (16/11) el día pedido estaba lleno: después de guardarlo se mueve ahí con `forzar`
        for intento in range(6):
            res = post({"action": "save", "pedido": rec, "av": 1, "tr4": 1})   # tr4: el bot le avisa al dueño que lo suba al TR4 (servidor 07-f)
            # (21/11, revisión de Fable) El guardado llegó pero se perdió la respuesta y `post` lo reenvió: el servidor contesta
            # `conflicto` con la fila que YA escribió. El id es nuevo de esta vuelta (`uid`), así que esa fila es la nuestra: quedó cargado.
            if res.get('error') == 'conflicto' and str((res.get('pedido') or {}).get('id') or '') == rec['id']:
                res = {"ok": True, "pedido": res.get('pedido')}
            if res.get('ok'):
                break
            if res.get('error') not in REINTENTA:
                break
            # 🔗 (30/11) Va en una entrega que ya estaba: es la MISMA parada, así que entra aunque el turno esté lleno (`forzar`).
            # Nunca a un día sin camión (cupos 0).
            if junto and res.get('error') == 'cupos_llenos' and int(res.get('cupos') or 0) > 0:
                res = post({"action": "save", "pedido": rec, "forzar": True, "av": 1, "tr4": 1})
                if res.get('error') == 'conflicto' and str((res.get('pedido') or {}).get('id') or '') == rec['id']:
                    res = {"ok": True, "pedido": res.get('pedido')}
                if res.get('ok'):
                    notas.append('🔗 El turno estaba lleno: entró igual porque es la misma parada.')
                    break
                junto = None
                notas.append('🔗 No se pudo poner en la misma entrega (%s): va a su día.' % (res.get('error') or '?'))
                rec['fecha'], rec['turno'], rec['observaciones'] = orig
                pedida, turno0 = rec['fecha'], rec['turno']
                rec['productos'][0].pop('adel', None)
                P = leer()
                rec['nroDia'] = next_dia(P, rec['fecha'])
                continue
            # (21/11, revisión de Fable) Con 0 cupos (domingo, sábado a la tarde: no sale camión) NO es «lleno»: no se fuerza nunca.
            if intento == 0 and res.get('error') == 'cupos_llenos' and d.get('dia_del_dueno') is True and int(res.get('cupos') or 0) > 0:
                lleno = {"usados": res.get('usados'), "cupos": res.get('cupos')}
            # 🛒 (17/11, dueño: «tienda amiga se puede am o pm») Tienda Amiga recibe de 09:00 a 16:00: lleno a la mañana → la tarde del MISMO día
            # (el sábado no hay tarde); recién si la tarde también está llena, el día siguiente a la mañana.
            if (res.get('error') == 'cupos_llenos' and 'TIENDA AMIGA' in str(rec.get('cliente', '')).upper() and rec['turno'] == 'AM'
                    and datetime.date.fromisoformat(rec['fecha']).weekday() != 5):
                rec['turno'] = 'PM'
                P = leer()
                rec['nroDia'] = next_dia(P, rec['fecha'])
                rec['oc'] = next_oc(P)
                notas.append('Se pidió para el %s a la mañana pero estaba lleno: quedó el %s a la tarde.' % (pedida, rec['fecha']))
                continue
            if 'TIENDA AMIGA' in str(rec.get('cliente', '')).upper() and rec['turno'] == 'PM':
                rec['turno'] = 'AM'   # el día siguiente, de nuevo primero la mañana
            f2 = siguiente_habil(rec['fecha'])
            if datetime.date.fromisoformat(f2).weekday() == 5 and rec['turno'] == 'PM':
                rec['turno'] = 'AM'   # el sábado el camión sale solo a la mañana
            P = leer()
            rec['fecha'] = f2
            rec['nroDia'] = next_dia(P, f2)
            rec['oc'] = next_oc(P)
            notas.append('Se pidió para el %s pero ese día no tenía lugar (o estaba cerrado/feriado): quedó el %s %s.' % (pedida, f2, rec['turno']))
        forzado = None
        if res and res.get('ok') and lleno and rec['fecha'] != pedida:
            g = dict(res.get('pedido') or rec)
            g['fecha'] = pedida
            g['turno'] = turno0
            notas.append('El %s %s estaba lleno (%s de %s): se cargó igual en ese día porque el dueño pidió ese día.' % (pedida, turno0, lleno.get('usados'), lleno.get('cupos')))
            r2 = post({"action": "save", "pedido": g, "forzar": True, "av": 1})
            if r2.get('ok'):
                res = r2
                rec['fecha'], rec['turno'] = pedida, turno0
                rec['nroDia'] = (r2.get('pedido') or {}).get('nroDia') or rec['nroDia']
                forzado = True
            else:
                forzado = 'no se pudo pasar al ' + pedida + ': ' + str(r2.get('error') or r2)[:120]
        if res and res.get('error') == 'ya_cargado':
            # (24/12, Jarvis K36) otra vuelta lo cargó mientras esta lo armaba: el servidor lo vio adentro del candado y no lo duplicó.
            g = res.get('pedido') or {}
            resumen.append({"clave": clave, "resultado": "ya estaba (lo cargó otra vuelta al mismo tiempo)", "oc": g.get('oc'), "fecha": g.get('fecha')})
            time.sleep(2)
            P = leer()
            continue
        if res and res.get('ok'):
            g = res.get('pedido') or {}
            resumen.append({"clave": clave, "resultado": "CARGADO", "oc": g.get('oc') or rec['oc'], "fecha": rec['fecha'],
                            "turno": rec['turno'], "nroDia": g.get('nroDia') or rec['nroDia'], "total": rec['saldo'],
                            "pedida": pedida, **({"junto_con": junto.get('oc')} if junto else {}), **({"stock_sin_revisar": True} if stock_sin_rev else {}), "lugar_guardado": bool(rec['maps']), "notas": notas,
                            "pdf_en_el_pedido": bool(rec['productos'][0].get('opdf')),
                            **({"dia_lleno_forzado": forzado} if forzado else {})})
        else:
            resumen.append({"clave": clave, "resultado": "NO cargado", "error": (res or {}).get('error'), "detalle": res})
        time.sleep(2)
        P = leer()
    print(json.dumps(resumen, ensure_ascii=False, indent=1))


if __name__ == '__main__':
    main()
