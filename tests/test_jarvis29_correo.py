#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
📧 (29/11, Jarvis #3, #4 y #5) EL CARGADOR DE PEDIDOS POR CORREO: la misma OC es del MISMO emisor; un pedido sin productos no corta la vuelta;
la referencia del correo queda guardada aunque no esté en la nota. Mismo arnés que test_correo_cargar.py (el .gs real, planilla de mentira).

(arnés copiado de test_correo_cargar.py) 📧 (21/11, revisión de Fable de pedidos) EL CARGADOR DE PEDIDOS POR CORREO CONTRA EL .gs REAL.

Corre `herramientas/pedidos_correo/cargar_pedidos.py` de verdad contra el `.gs` real detrás de un HTTP local (`tests/correo_gs_http.js`,
planilla de mentira, datos inventados). Cuida los cuatro errores que encontró la revisión:
  1. «ya estaba» por un número que solo se PARECE (la nota de otra vendedora, un celular, una OC de ROHO más larga);
  2. Google convierte el POST en GET (§4fx): sin guardar no puede decir «CARGADO»;
  3. el guardado entra y la respuesta se pierde: el reintento da `conflicto` con la fila propia → es «CARGADO»;
  4. `dia_del_dueno` nunca fuerza un domingo ni la tarde de un sábado (no sale camión).
Y lo que ya andaba: segunda vuelta «ya estaba», día lleno al siguiente sin forzar, OC y N° del día distintos, total = cantidad × precio.

Se corre solo:  python3 tests/test_correo_cargar.py
"""
import sys, json, os, subprocess, time, datetime, io, contextlib, tempfile, types, importlib.util
RAIZ = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
spec = importlib.util.spec_from_file_location('cargar_pedidos', os.path.join(RAIZ, 'herramientas', 'pedidos_correo', 'cargar_pedidos.py'))
c = importlib.util.module_from_spec(spec)
spec.loader.exec_module(c)
# 📦 Estas pruebas no miran el stock (lo prueba test_correo_cargar §9): la revisión contesta «nada que mover» para cada pedido.
STOCK_REAL = c.fechas_por_stock
c.fechas_por_stock = lambda P, peds: ({d['clave']: {'desde': '', 'det': []} for d in peds}, '')
HTTP = os.path.join(RAIZ, 'tests', 'correo_gs_http.js')
TMP = tempfile.mkdtemp(prefix='correo_cargar_')
_dormir = time.sleep
c.time = types.SimpleNamespace(time=time.time, sleep=lambda s: None)
c.URL = 'https://ninguna-parte.invalid/'   # nunca la planilla real
for k in ('http_proxy', 'HTTP_PROXY'):
    os.environ.pop(k, None)
os.environ['no_proxy'] = os.environ['NO_PROXY'] = '127.0.0.1,localhost'
os.environ['PEDIDOS_PAGINA'] = os.path.join(RAIZ, 'pedidos.html')   # 📦 la revisión del stock con la página del repo
BIEN = MAL = 0


def ok(l, cnd, e=None):
    global BIEN, MAL
    if cnd:
        BIEN += 1
    else:
        MAL += 1
    print(('✓ ' if cnd else '✗ ') + l + ('' if cnd else ' · ' + json.dumps(e, ensure_ascii=False, default=str)[:600]))


def dia(n, sin=(6,)):
    d = datetime.datetime.now(c.BO).date()
    while n > 0 or d.weekday() in sin:
        d += datetime.timedelta(days=1)
        if d.weekday() not in sin:
            n -= 1
    return d.isoformat()


def caso(nombre, semilla, pedidos, modo='ok', veces=1):
    d = os.path.join(TMP, 'py_' + nombre)
    os.makedirs(d, exist_ok=True)
    json.dump(semilla, open(d + '/semilla.json', 'w'))
    open(d + '/modo.txt', 'w').write(modo)
    pr = subprocess.Popen(['node', HTTP, d], stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
    for _ in range(150):
        if os.path.exists(d + '/puerto.txt'):
            break
        _dormir(0.1)
    c.URL = 'http://127.0.0.1:%s/' % open(d + '/puerto.txt').read()
    json.dump(pedidos, open(d + '/pedidos.json', 'w'))
    outs = []
    try:
        for _ in range(veces):
            sys.argv = ['x', d + '/pedidos.json', '--guardar']
            buf = io.StringIO()
            with contextlib.redirect_stdout(buf):
                c.main()
            outs.append(json.loads(buf.getvalue()))
        filas = json.loads(subprocess.run(['curl', '-s', '--noproxy', '*', c.URL + 'filas'], capture_output=True, text=True).stdout)
    finally:
        pr.kill()
        c.URL = 'https://ninguna-parte.invalid/'
    return outs, filas


base = lambda **k: dict({"id": "s1", "oc": "11-001", "vendedor": "Isabel Robledo", "cliente": "CLIENTA INVENTADA", "celular": "70000001", "fecha": dia(3), "turno": "PM",
    "zona": "Norte", "direccion": "X", "ts": int(time.time()*1000), "saldo": 100, "nota": "", "observaciones": "", "productos": [{"desc": "COLCHON X", "medida": "140x190", "cant": 1, "precio": 100}]}, **k)
mc = lambda clave, **k: dict({"clave": clave, "cliente": "MULTICENTER", "fecha": dia(2), "turno": "AM", "zona": "PARQUE INDUSTRIAL", "direccion": "ALMACENES MULTICENTER", "nota": clave,
    "observaciones": "OC Multicenter %s" % clave, "total_impreso": 4275, "productos": [{"desc": "COLCHON TITANIO ICE", "medida": "140x190", "codigo": "CH1220", "cant": 1, "precio": 4275}]}, **k)


def correr(nombre, semilla, pedidos, veces=1):
    try:
        return caso(nombre, semilla, pedidos, veces=veces)
    except Exception as e:
        return [[{"resultado": "EXCEPCIÓN " + type(e).__name__ + ": " + str(e)}]], []

edu = lambda **k: base(vendedor='Eduardo Añez', **k)
ta = lambda clave, **k: dict(mc(clave), cliente='TIENDA AMIGA ER S.A.', facturarA='TIENDA AMIGA ER S.A.', **k)
pdf = os.path.join(TMP, 'orden.pdf'); open(pdf, 'wb').write(b'%PDF-1.4 inventado')

print('— 3. la misma referencia de OTRO emisor no es «ya estaba» (Jarvis #3) —')
semTA = [edu(id='t1', oc='11-060', cliente='TIENDA AMIGA ER S.A.', nota='260600230', observaciones='OC Tienda Amiga 260600230 (Marketplace 33278; pedido de venta de origen 9)')]
o, f = correr('j3a', semTA, [mc('33278', pdf=pdf)])
m = [x for x in f if x['cliente'] == 'MULTICENTER']; t = [x for x in f if x['id'] == 't1']
ok('3a la OC 33278 de Multicenter se carga aunque una de Tienda Amiga nombre «Marketplace 33278»', o[0][0]['resultado'] == 'CARGADO' and len(m) == 1, o)
ok('3b …y el PDF de Multicenter NO se le pega a la de Tienda Amiga (queda en el suyo)', t and not t[0]['opdf'] and m and m[0]['opdf'], (t, m))
o, f = correr('j3c', [edu(id='r1', oc='11-061', cliente='Roho', nota='33278', observaciones='Tienda 1 · OC ROHO 33278')], [mc('33278')])
ok('3c una nota igual de ROHO (otro emisor) tampoco la tapa', o[0][0]['resultado'] == 'CARGADO', o)
o, f = correr('j3d', [edu(id='q1', oc='11-062', cliente='VARIOS', nota='', observaciones='OC 33278')], [mc('33278', pdf=pdf)])
q = [x for x in f if x['id'] == 'q1']
ok('3d sin saber de quién es el pedido viejo: no se carga, no se le pega el PDF, se avisa', o[0][0]['resultado'].startswith('REVISAR') and not [x for x in f if x['cliente'] == 'MULTICENTER'] and q and not q[0]['opdf'], (o, f))
o, f = correr('j3e', [edu(id='m1', oc='11-063', cliente='MULTICENTER', nota='', observaciones='OC Multicenter 33278 a domicilio')], [mc('33278')])
ok('3e del MISMO emisor sigue siendo «ya estaba»', o[0][0]['resultado'] == 'ya estaba', o)

print('— 4. un pedido sin productos no corta la vuelta ni deja una fila vacía (Jarvis #4) —')
o, f = correr('j4', [base()], [mc('90001', productos=[]), mc('90002')])
m = [x for x in f if x['cliente'] == 'MULTICENTER']
ok('4a el primero NO se carga y el segundo sí', len(o[0]) == 2 and o[0][0]['resultado'].startswith('NO') and o[0][1]['resultado'] == 'CARGADO', o)
ok('4b ninguna fila sin productos en la planilla', len(m) == 1 and m[0]['nota'] == '90002', m)
o, f = correr('j4c', [base()], [dict((lambda d: (d.pop('productos'), d)[1])(mc('90003'))), mc('90004')])
ok('4c sin la clave «productos» tampoco corta', len(o[0]) == 2 and o[0][0]['resultado'].startswith('NO') and o[0][1]['resultado'] == 'CARGADO', o)

print('— 5. la referencia queda guardada aunque no vaya en la nota ni en las observaciones (Jarvis #5) —')
o, f = correr('j5', [base()], [mc('90005', nota='', observaciones='A domicilio')], veces=2)
m = [x for x in f if x['cliente'] == 'MULTICENTER']
ok('5a la segunda vuelta dice «ya estaba» y queda UNA fila', len(o) == 2 and o[0][0]['resultado'] == 'CARGADO' and o[1][0]['resultado'] == 'ya estaba' and len(m) == 1, (o, m))

print('\n%d bien · %d mal' % (BIEN, MAL))
sys.exit(1 if MAL else 0)
