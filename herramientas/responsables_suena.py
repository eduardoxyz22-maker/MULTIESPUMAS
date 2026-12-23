#!/usr/bin/env python3
"""¿A nombre de quién quedó en Kommo cada venta de Sueña, y quién lo cambió? SOLO LECTURA (23/12, dueño: «fernando parece que sus ventas se
crearon o cerraron en kommo a nombre de mauricio merida, ¿fue manual o qué pasó?»).
⚠️ REGISTRO PÚBLICO: nombres del equipo, fechas y cantidades. Nunca un cliente, celular, id de lead, OC ni monto. A Kommo solo GET."""
import collections, datetime, os
os.environ.pop('CUENTA', None)
import contar_anuncios_suena as K

DESDE = int(datetime.datetime(2026, 11, 1, tzinfo=K.BOL).timestamp())
f = lambda s: datetime.datetime.fromtimestamp(s, K.BOL).strftime('%d/%m %H:%M')
emb = lambda o, k: ((o or {}).get('_embedded') or {}).get(k) or []


def main():
    U = {u['id']: u.get('name') or '?' for u in emb(K.kommo('/users', limit=250), 'users')}
    print('USUARIOS:', ' | '.join(sorted(U.values())))
    quien = lambda i: 'automático (bot o integración)' if not i else U.get(i, 'usuario que ya no está')
    et = {}
    for p in emb(K.kommo('/leads/pipelines'), 'pipelines'):
        for s in emb(p, 'statuses'): et[s['id']] = s['name']
    P = K.lista_panel()
    if P is None: raise SystemExit('el panel no contestó')
    V = []
    for p in P:
        v = K.norm(p.get('vendedor'))
        if v not in K.EQUIPO or (p.get('ts') or 0) / 1000 < DESDE or str(p.get('estado')) == 'Borrador Kommo': continue
        i = str(p['id']); kl = next((str(x['klead']) for x in p.get('productos') or [] if isinstance(x, dict) and x.get('klead')), '')
        l = i[6:].split('-')[0] if i.startswith('kommo-') else kl
        if l.isdigit(): V.append((v, p['ts'] / 1000, l, 'bandeja' if i.startswith('kommo-') else 'cierre/unida'))
    print('\nventas unidas a un lead desde el 01/11:', dict(collections.Counter(x[0] for x in V)))
    ids = sorted({x[2] for x in V}); L = {}
    for n in range(0, len(ids), 40):
        r = K.kommo('/leads?' + '&'.join('filter[id][]=' + x for x in ids[n:n + 40]) + '&limit=250')
        for l in emb(r, 'leads'): L[str(l['id'])] = l
    T = collections.Counter(); malas = []
    for v, ts, l, via in V:
        o = L.get(l)
        if not o: T[(v, via, 'lead borrado')] += 1; continue
        n = K.norm(quien(o.get('responsible_user_id')).split(' - ')[0]); n = {'multiespumas': 'juan pablo paredes', 'alberto pareja': 'juan pablo paredes'}.get(n, n)
        bien = v in n or n in v or v.split()[0] == n.split()[0]
        T[(v, via, 'a su nombre' if bien else 'A NOMBRE DE ' + n)] += 1
        if not bien: malas.append((v, ts, l, via, o))
    print('\nVENDEDOR DEL PANEL · CÓMO SE UNIÓ · EN KOMMO:')
    for k, n in sorted(T.items()): print('  ', n, *k, sep=' · ')
    print('\nLAS QUE NO COINCIDEN, UNA POR UNA (hora de carga en el panel):')
    for v, ts, l, via, o in sorted(malas, key=lambda x: x[1]):
        print('-', f(ts), '|', v, '| por', via, '| en Kommo:', quien(o.get('responsible_user_id')), '| etapa', et.get(o.get('status_id')), '| lead creado', f(o['created_at']), 'por', quien(o.get('created_by')))
        ev = emb(K.kommo('/events?limit=100&filter[entity]=lead&filter[entity_id][]=' + l + '&filter[type]=entity_responsible_changed,lead_status_changed'), 'events')
        for e in sorted(ev, key=lambda e: e['created_at']):
            a, b = (e.get('value_before') or [{}]), (e.get('value_after') or [{}])
            if e['type'] == 'entity_responsible_changed':
                g = lambda z: quien((((z or [{}])[0]) or {}).get('responsible_user', {}).get('id'))
                print('     ', f(e['created_at']), 'RESPONSABLE', g(a), '→', g(b), '· lo hizo', quien(e.get('created_by')))
            else:
                g = lambda z: et.get((((z or [{}])[0]) or {}).get('lead_status', {}).get('id'), '?')
                print('     ', f(e['created_at']), 'etapa', g(a), '→', g(b), '· lo hizo', quien(e.get('created_by')))
        nt = [x for x in emb(K.kommo('/leads/' + l + '/notes', limit=100), 'notes') if 'panel de pedidos' in str((x.get('params') or {}).get('text'))]
        for x in nt: print('     ', f(x['created_at']), 'nota del panel · figura como', quien(x.get('created_by')))
    # Al revés: leads ganados a nombre de Mauricio en diciembre y quién los llevó ahí
    dic = int(datetime.datetime(2026, 12, 1, tzinfo=K.BOL).timestamp())
    ev, ok = K.paginas('/events', 'events', 40, **{'filter[entity]': 'lead', 'filter[type]': 'entity_responsible_changed', 'filter[created_at][from]': dic})
    C = collections.Counter()
    for e in ev:
        g = lambda z: quien((((z or [{}])[0]) or {}).get('responsible_user', {}).get('id'))
        C[(g(e.get('value_before')) + ' → ' + g(e.get('value_after')), quien(e.get('created_by')))] += 1
    print('\nCAMBIOS DE RESPONSABLE EN DICIEMBRE (todos los leads)', '' if ok else '— INCOMPLETO')
    for (a, q), n in C.most_common(30): print('  ', n, a, '· lo hizo', q)


main()
