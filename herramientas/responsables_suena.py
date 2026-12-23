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


def tel8(t): return ''.join(c for c in str(t or '') if c.isdigit())[-8:]


def total(p):
    """`ventaTotal` a groso modo: la suma de los renglones (precio × cantidad), y si no hay precios, el saldo."""
    t = sum(float(x.get('precio') or 0) * float(x.get('cant') or 1) for x in p.get('productos') or [] if isinstance(x, dict))
    return t or float(p.get('saldo') or 0)


def montos():
    """(dueño, 23/12: «el crm dice 84 y el dashboard pone a mauricio con más de 100k») Lo que el dashboard suma —COMPRO con «Fecha contrato» del
    mes— partido por cuándo se creó el lead y comparado con la venta del panel. Solo totales por vendedor (los mismos del dashboard) y veces."""
    U = {u['id']: u.get('name') or '?' for u in emb(K.kommo('/users', limit=250), 'users')}
    compro = [str(s['id']) for p in emb(K.kommo('/leads/pipelines'), 'pipelines') for s in emb(p, 'statuses') if s['name'].strip().upper() == 'COMPRO']
    fc = next(c['id'] for c in emb(K.kommo('/leads/custom_fields', limit=250), 'custom_fields') if 'contrato' in K.norm(c['name']) and c['type'].startswith('date'))
    ini = int(datetime.datetime(2026, 12, 1, tzinfo=K.BOL).timestamp()); hoy = datetime.datetime.now(K.BOL).timestamp()
    P = [p for p in K.lista_panel() if K.norm(p.get('vendedor')) in K.EQUIPO and str(p.get('oc') or '')[:3] not in ('ATC', 'RPT')]
    kl = {}; cel = collections.defaultdict(list)
    for p in P:
        i = str(p['id']); l = i[6:] if i.startswith('kommo-') else next((str(x['klead']) for x in p.get('productos') or [] if isinstance(x, dict) and x.get('klead')), '')
        if l: kl[l] = p
        if len(tel8(p.get('celular'))) == 8: cel[tel8(p['celular'])].append(p)
    L = []
    for st in compro:
        a, ok = K.paginas('/leads', 'leads', 30, **{'filter[statuses][0][pipeline_id]': 10989127, 'filter[statuses][0][status_id]': st, 'with': 'contacts'})
        L += a
    D = []
    for l in L:
        v = next((z['value'] for c in l.get('custom_fields_values') or [] if c['field_id'] == fc for z in c['values']), 0)
        if int(v or 0) >= ini: D.append((l, int(v)))
    cid = sorted({str(c['id']) for l, _ in D for c in emb(l, 'contacts')}); tel = {}
    for n in range(0, len(cid), 40):
        for c in emb(K.kommo('/contacts?' + '&'.join('filter[id][]=' + x for x in cid[n:n + 40]) + '&limit=250'), 'contacts'):
            tel[c['id']] = [tel8(z.get('value')) for q in c.get('custom_fields_values') or [] if q.get('field_code') == 'PHONE' for z in q.get('values') or []]
    T = collections.defaultdict(lambda: [0, 0]); raras = []; sin = []; usado = collections.Counter()
    for l, v in D:
        q = U.get(l.get('responsible_user_id'), '?'); b = float(l.get('price') or 0)
        T[(q, 'TOTAL dashboard')][0] += 1; T[(q, 'TOTAL dashboard')][1] += b
        k = 'lead creado en diciembre' if l['created_at'] >= ini else 'lead creado ANTES'; T[(q, k)][0] += 1; T[(q, k)][1] += b
        p = kl.get(str(l['id'])); via = 'unida'
        if not p:
            c = [x for y in emb(l, 'contacts') for t in tel.get(y['id'], []) for x in cel.get(t, [])]
            c = [x for x in c if abs((x.get('ts') or 0) / 1000 - v) < 12 * 86400]
            p = min(c, key=lambda x: abs(total(x) - b)) if c else None; via = 'por celular'
        if not p: T[(q, 'SIN venta en el panel')][0] += 1; T[(q, 'SIN venta en el panel')][1] += b; sin.append((v, q, b, l)); continue
        usado[p['id']] += 1; w = total(p); T[(q, 'con venta en el panel, en Kommo')][0] += 1; T[(q, 'con venta en el panel, en Kommo')][1] += b
        T[(q, '…y según el panel')][0] += 1; T[(q, '…y según el panel')][1] += w
        if w and abs(b - w) > 1: raras.append((v, q, b / w, via, K.norm(p.get('vendedor')), f((p.get('ts') or 0) / 1000)))
    print('\n== LO QUE SUMA EL DASHBOARD (COMPRO con «Fecha contrato» de diciembre) ==')
    for k, (n, b) in sorted(T.items()): print('  ', k[0], '·', k[1], '·', n, 'ventas · Bs', format(round(b), ',d'))
    print('contrato con fecha futura:', sum(1 for _, v in D if v > hoy), '· una venta del panel en dos leads:', sum(1 for n in usado.values() if n > 1))
    print('EN KOMMO CON OTRO MONTO QUE EN EL PANEL (contrato, responsable, veces, cómo, vendedor del panel, cargada):')
    for r in sorted(raras): print('  ', f(r[0])[:5], r[1], '×%.2f' % r[2], *r[3:], sep=' · ')
    for l, v in D:      # la que infla: ¿quién escribió ese monto?
        p = kl.get(str(l['id']))
        if not p or not total(p) or float(l.get('price') or 0) < 5 * total(p): continue
        print('LA INFLADA · contrato', f(v)[:5], '· creada', f(l['created_at']), 'por', U.get(l.get('created_by'), 'automático'))
        for e in sorted(emb(K.kommo('/events?limit=100&filter[entity]=lead&filter[entity_id][]=' + str(l['id'])), 'events'), key=lambda e: e['created_at']):
            t = e['type']; q = U.get(e.get('created_by'), 'automático (bot o panel)')
            if t == 'sale_field_changed':
                g = lambda z: (((z or [{}])[0]) or {}).get('sale_field_value', {}).get('sale')
                print('    ', f(e['created_at']), 'PRECIO', g(e.get('value_before')), '→', g(e.get('value_after')), '· lo hizo', q)
            elif 'chat' not in t and 'message' not in t: print('    ', f(e['created_at']), t, '· lo hizo', q)
        print('     campos con número grande:', [c['field_name'] for c in l.get('custom_fields_values') or [] for z in c['values'] if str(z.get('value')).replace('.', '').isdigit() and 5 * total(p) < float(z['value']) < 1e6])
    print('SIN VENTA EN EL PANEL (contrato, responsable, lead creado, por):')
    for v, q, b, l in sorted(sin, key=lambda x: x[0]): print('  ', f(v)[:5], q, f(l['created_at']), 'por', U.get(l.get('created_by'), 'automático'), sep=' · ')
    pd = collections.defaultdict(lambda: [0, 0])
    for p in P:
        if (p.get('ts') or 0) / 1000 >= ini and str(p.get('estado')) != 'Borrador Kommo': x = pd[K.norm(p['vendedor'])]; x[0] += 1; x[1] += total(p)
    print('CARGADO EN EL PANEL EN DICIEMBRE:', {k: (n, round(b)) for k, (n, b) in pd.items()})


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
    # Las que NO están unidas: ¿a nombre de quién está el lead de ese celular? (diciembre)
    dic0 = datetime.datetime(2026, 12, 1, tzinfo=K.BOL).timestamp(); N = collections.Counter(); det = []
    for p in P:
        v = K.norm(p.get('vendedor')); i = str(p['id'])
        if v not in K.EQUIPO or (p.get('ts') or 0) / 1000 < dic0 or str(p.get('estado')) == 'Borrador Kommo' or i.startswith('kommo-') or str(p.get('oc') or '')[:3] in ('ATC', 'RPT'): continue
        if any(isinstance(x, dict) and x.get('klead') for x in p.get('productos') or []): continue
        tienda = K.norm(p.get('zona')) == 'tienda' or K.norm(p.get('direccion')).startswith('salio de tienda')
        c8 = ''.join(c for c in str(p.get('celular') or '') if c.isdigit())[-8:]
        if len(c8) < 8: N[(v, 'tienda' if tienda else 'entrega', 'sin celular')] += 1; continue
        ls = []
        for c in emb(K.kommo('/contacts', query=c8, **{'with': 'leads', 'limit': 50}), 'contacts'):
            tel = [str(z.get('value') or '') for q in c.get('custom_fields_values') or [] if q.get('field_code') == 'PHONE' for z in q.get('values') or []]
            if any(''.join(d for d in t if d.isdigit())[-8:] == c8 for t in tel): ls += [str(l['id']) for l in emb(c, 'leads')]
        if not ls: N[(v, 'tienda' if tienda else 'entrega', 'no está en Kommo')] += 1; continue
        for l in emb(K.kommo('/leads?' + '&'.join('filter[id][]=' + x for x in sorted(set(ls))[-40:]) + '&limit=250'), 'leads'):
            N[(v, 'tienda' if tienda else 'entrega', 'lead de ' + quien(l.get('responsible_user_id')) + ' en ' + str(et.get(l.get('status_id'))))] += 1
            n = K.norm(quien(l.get('responsible_user_id')))
            if v.split()[0] not in n and not (v.startswith('juan') and 'multiespumas' in n): det.append((p['ts'] / 1000, v, str(l['id']), l))
    print('\nVENTAS DE DICIEMBRE SIN UNIR · el lead de ese celular:')
    for k, n in sorted(N.items()): print('  ', n, *k, sep=' · ')
    print('\n…Y DE ESAS, EL LEAD ES DE OTRO VENDEDOR:')
    for ts, v, l, o in sorted(det, key=lambda x: x[0]):
        ev = emb(K.kommo('/events?limit=100&filter[entity]=lead&filter[entity_id][]=' + l + '&filter[type]=entity_responsible_changed,lead_status_changed'), 'events')
        g = lambda z: et.get((((z or [{}])[0]) or {}).get('lead_status', {}).get('id'), '?')
        h = lambda z: quien((((z or [{}])[0]) or {}).get('responsible_user', {}).get('id'))
        print('-', f(ts), '|', v, '| lead de', quien(o.get('responsible_user_id')), '| etapa', et.get(o.get('status_id')), '| creado', f(o['created_at']), 'por', quien(o.get('created_by')), '|',
              ' ; '.join(f(e['created_at']) + ' ' + (g(e.get('value_before')) + '→' + g(e.get('value_after')) if e['type'] == 'lead_status_changed' else h(e.get('value_before')) + '→' + h(e.get('value_after'))) + ' por ' + quien(e.get('created_by')) for e in sorted(ev, key=lambda e: e['created_at'])[-3:]))
    # Lo que está en COMPRO con «Fecha contrato» o tocado en diciembre, por responsable y por quién lo pasó
    ev, ok = K.paginas('/events', 'events', 60, **{'filter[entity]': 'lead', 'filter[type]': 'lead_status_changed', 'filter[created_at][from]': int(dic0)})
    G = collections.Counter(); mov = [(str(e['entity_id']), e.get('created_by')) for e in ev if et.get((((e.get('value_after') or [{}])[0]) or {}).get('lead_status', {}).get('id')) == 'COMPRO']
    li = sorted({m[0] for m in mov}); R = {}
    for n in range(0, len(li), 40):
        for l in emb(K.kommo('/leads?' + '&'.join('filter[id][]=' + x for x in li[n:n + 40]) + '&limit=250'), 'leads'): R[str(l['id'])] = l
    panel = {}
    for v, ts, l, via in V: panel[l] = v
    for l, q in dict(mov).items(): G[('responsable ' + quien((R.get(l) or {}).get('responsible_user_id')), 'pasado por ' + quien(q), 'venta del panel de ' + panel.get(l, '— (sin unir)'))] += 1
    print('\nPASADOS A COMPRO EN DICIEMBRE', '' if ok else '— INCOMPLETO')
    for k, n in G.most_common(): print('  ', n, *k, sep=' · ')
    # Al revés: leads ganados a nombre de Mauricio en diciembre y quién los llevó ahí
    dic = int(datetime.datetime(2026, 12, 1, tzinfo=K.BOL).timestamp())
    ev, ok = K.paginas('/events', 'events', 40, **{'filter[entity]': 'lead', 'filter[type]': 'entity_responsible_changed', 'filter[created_at][from]': dic})
    C = collections.Counter()
    for e in ev:
        g = lambda z: quien((((z or [{}])[0]) or {}).get('responsible_user', {}).get('id'))
        C[(g(e.get('value_before')) + ' → ' + g(e.get('value_after')), quien(e.get('created_by')))] += 1
    print('\nCAMBIOS DE RESPONSABLE EN DICIEMBRE (todos los leads)', '' if ok else '— INCOMPLETO')
    for (a, q), n in C.most_common(30): print('  ', n, a, '· lo hizo', q)


montos()
if os.environ.get('TODO') == '1': main()
