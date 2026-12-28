# ⚡ EL TOPE DE LOS MOVIMIENTOS DE KOMMO (28/12/2026; dueño: «¿y no se disparó la actualización 26, 27 y 28?»). Diciembre pasó las 400 páginas y el
# dashboard dejó de publicarse. 1. un mes de 523 páginas se lee ENTERO, sin falla · 2. si algún día supera el tope, sigue siendo una falla (no se
# publica cortado).   Se corre:  python3 tests/test_eventos_tope.py
import os, sys
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..'))
os.environ.setdefault('KOMMO_TOKEN', 'x'); import generar as g
ok = mal = 0
def chk(t, c, e=''):
    global ok, mal
    ok, mal = ok + bool(c), mal + (not c); print(('✓ ' if c else '✗ ') + t, e)
def kommo(total):
    def api_get(path, p):
        n = int(p['page']); d = {'_embedded': {'events': [{'id': n * 1000 + i} for i in range(100)]}, '_links': {}}
        if n < total: d['_links'] = {'next': {'href': 'x'}}
        return d
    return api_get
g.api_get = kommo(523); g._FALLAS.clear()
r = g.fetch_paginated('/events', {'limit': 100}, 'events', max_pages=g.EVENTOS_MAX_PAG, sleep=0)
chk('1 · 523 páginas: las 52.300 filas, sin falla', len(r) == 52300 and len({x['id'] for x in r}) == 52300 and not g._FALLAS, (len(r), g._FALLAS))
g.api_get = kommo(10**6); g._FALLAS.clear()
g.fetch_paginated('/events', {'limit': 100}, 'events', max_pages=g.EVENTOS_MAX_PAG, sleep=0)
chk('2 · pasado el tope sigue siendo falla: no se publica cortado', len(g._FALLAS) == 1 and 'lectura incompleta' in g._FALLAS[0], g._FALLAS)
chk('3 · la lectura del mes usa ese tope', 'max_pages=EVENTOS_MAX_PAG' in open(g.__file__, encoding='utf8').read())
print(f'\n{ok} bien · {mal} mal'); sys.exit(1 if mal else 0)
