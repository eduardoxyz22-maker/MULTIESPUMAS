#!/usr/bin/env python3
"""¿Cuántas ventas de Sueña saben de qué anuncio vinieron? SOLO LECTURA (23/12, dueño: «solo de sueña»).

Cuenta, en el Kommo de Sueña, los leads desde el 01/11 con «Meta Ads ID del anuncio» guardado y, de las ventas de diciembre del panel
(las tres vendedoras de Sueña), cuántas tienen ese número en su lead. Para la venta sin lead busca por el celular del cliente.
⚠️ EL REGISTRO ES PÚBLICO: solo cantidades, nombres de campos y números de anuncio. Nunca un cliente, celular, id de lead, OC ni monto.
⚠️ A Kommo solo GET; al panel solo la acción `list`. No escribe nada en ningún lado."""
import collections, datetime, json, os, sys, time, unicodedata, urllib.error, urllib.parse, urllib.request

HEAVEN = os.environ.get('CUENTA') == 'heaven'      # (23/12, dueño: «en panel debe estar dividido anuncio en sueña y heaven»)
SUB = ((os.environ.get('KOMMO_SUBDOMAIN') or '').strip() or 'eanez') if HEAVEN else 'gerenciamultiespumasviscarra'
TOKEN = (os.environ.get('KOMMO_TOKEN' if HEAVEN else 'KOMMO_TOKEN_SUENA') or '').strip()
PANEL = (os.environ.get('PANEL_URL') or '').strip()
CLAVES = {'key': (os.environ.get('PANEL_KEY') or '').strip(), 'adminKey': (os.environ.get('ADMIN_KEY') or '').strip()}
CAMPO_AD = 815515          # «Meta Ads ID del anuncio» (el del flujo «Anuncio Origen»)
BOL = datetime.timezone(datetime.timedelta(hours=-4))
EQUIPO = ('isabel robledo', 'maria flores', 'andrea orias', 'fabian godoy', 'mirian salazar', 'jonathan monje', 'carola chavez', 'valeria barboza',
          'midori saavedra', 'patricia landivar') if HEAVEN else ('mauricio merida', 'fernando peinado', 'juan pablo paredes')
_ULT = [0.0]


def norm(s):
    return ''.join(c for c in unicodedata.normalize('NFD', str(s or '').lower()) if unicodedata.category(c) != 'Mn').strip()


def kommo(ruta, **q):
    """GET a Kommo. None = no se pudo (nunca se confunde con «vacío»)."""
    url = 'https://%s.kommo.com/api/v4%s' % (SUB, ruta) + ('?' + urllib.parse.urlencode(q) if q else '')
    for i in range(4):
        time.sleep(max(0, 0.2 - (time.time() - _ULT[0]))); _ULT[0] = time.time()
        try:
            with urllib.request.urlopen(urllib.request.Request(url, headers={'Authorization': 'Bearer ' + TOKEN}), timeout=45) as r:
                t = r.read().decode('utf-8')
                return json.loads(t) if t.strip() else {}
        except urllib.error.HTTPError as e:
            if e.code == 204: return {}
            if e.code == 429 or e.code >= 500: time.sleep(2.5 * (i + 1)); continue
            print('   ⚠️ Kommo contestó', e.code, 'en', ruta.split('?')[0]); return None
        except Exception:
            time.sleep(2)
    return None


def paginas(ruta, clave, tope=80, **q):
    out = []
    for n in range(1, tope + 1):
        r = kommo(ruta, page=n, limit=250, **q)
        if r is None: return out, False
        L = (r.get('_embedded') or {}).get(clave) or []
        out += L
        if not L or not (r.get('_links') or {}).get('next'): return out, True
    return out, False


def lista_panel():
    cuerpo = {'action': 'list'}; cuerpo.update({k: v for k, v in CLAVES.items() if v})
    for i in range(4):
        try:
            req = urllib.request.Request(PANEL + '?_=%d' % int(time.time() * 1000), data=json.dumps(cuerpo).encode(), headers={'Content-Type': 'text/plain;charset=utf-8'})
            with urllib.request.urlopen(req, timeout=90) as r: j = json.loads(r.read().decode('utf-8'))
            if isinstance(j.get('pedidos'), list): return j['pedidos']
        except Exception: pass
        time.sleep(5)
    return None


def ad_de(lead):
    for c in (lead.get('custom_fields_values') or []):
        if c.get('field_code') == 'META_AD_ID' or (not HEAVEN and c.get('field_id') == CAMPO_AD):
            for v in (c.get('values') or []):
                t = str(v.get('value') or '').strip()
                if t: return t
    return ''


def mejor_ad(leads, ts):
    """El anuncio del lead creado más cerca ANTES de la venta (un día de margen)."""
    c = [(l.get('created_at') or 0, ad_de(l)) for l in leads if ad_de(l) and (l.get('created_at') or 0) <= ts + 86400]
    return max(c)[1] if c else ''


def campo(l, nombre):
    for c in (l.get('custom_fields_values') or []):
        if norm(c.get('field_name')) == nombre: return str(((c.get('values') or [{}])[0] or {}).get('value') or '')
    return ''


def leads_de(q, tel=''):
    """Los leads de los contactos con ese celular (o, sin tel, con ese nombre entero). None = Kommo no contestó."""
    r = kommo('/contacts', query=q, **{'with': 'leads'})
    if r is None: return None
    ids = []
    for c in ((r.get('_embedded') or {}).get('contacts') or []):
        tels = [''.join(x for x in str(w.get('value') or '') if x.isdigit())[-8:] for f in (c.get('custom_fields_values') or []) if f.get('field_code') == 'PHONE' for w in (f.get('values') or [])]
        if (tel and tel in tels) or (not tel and norm(c.get('name')) == q): ids += [str(x['id']) for x in ((c.get('_embedded') or {}).get('leads') or [])]
    out = []
    for i in list(dict.fromkeys(ids))[:15]:
        l = kommo('/leads/' + i)
        if l is None: return None
        if l: out.append(l)
    return out


def porque(V):
    """¿Por qué una venta no tiene anuncio? Solo cantidades."""
    est = {}
    for p in ((kommo('/leads/pipelines') or {}).get('_embedded') or {}).get('pipelines', []):
        for x in (p.get('_embedded') or {}).get('statuses', []): est[x['id']] = x.get('name')
    us = {u['id']: norm(u.get('name')) for u in paginas('/users', 'users')[0]}
    W = collections.defaultdict(collections.Counter); C = collections.Counter(); E = collections.Counter(); N = collections.Counter()
    nov = int(datetime.datetime(2026, 11, 2, tzinfo=BOL).timestamp())
    for v in V:
        L = leads_de(v['cel'], v['cel']) if len(v['cel']) == 8 else []
        if L is None: W[v['v']]['no se pudo mirar'] += 1; continue
        if v['lead'] and not any(str(l['id']) == v['lead'] for l in L):
            l = kommo('/leads/' + v['lead'])
            if l: L.append(l)
        t = 'tienda' if v['tienda'] else 'entrega'
        if not v['lead']:
            E[('sin unir, con lead por celular: ' + (est.get(max(L, key=lambda l: l.get('updated_at') or 0).get('status_id')) or '?')) if L else 'sin unir y sin lead'] += 1
        if any(ad_de(l) for l in L if (l.get('created_at') or 0) <= v['ts'] + 86400): W[v['v']]['con anuncio'] += 1; continue
        if not L:
            r = leads_de(v['nom']) if len(v['nom'].split()) >= 2 else []
            W[v['v']]['NO está en Kommo (%s)' % t] += 1
            N['no está por celular, pero SÍ por el nombre completo (otro celular)' if r else 'no está ni por celular ni por nombre'] += 1
            continue
        l = min(L, key=lambda x: x.get('created_at') or 0)
        cre = l.get('created_by') or 0
        k = 'lead de antes del 02/11' if (l.get('created_at') or 0) < nov else 'lo creó el panel al cargar la venta' if 'panel' in us.get(cre, '') or abs((l.get('created_at') or 0) - v['ts']) < 900 and cre else 'lo creó a mano una persona' if cre else 'escribió solo, sin anuncio'
        W[v['v']]['en Kommo, sin anuncio (%s)' % t] += 1; C[k + ' · canal ' + (campo(l, 'canal') or 'vacío')] += 1
    print('\n== POR QUÉ, POR VENDEDOR ==')
    for v in W: print('  ', v, dict(W[v].most_common()))
    print('  EN KOMMO SIN ANUNCIO:'); [print('     ', n, k) for k, n in C.most_common()]
    print('  LOS QUE NO ESTÁN:'); [print('     ', n, k) for k, n in N.most_common()]
    print('  VENTAS SIN UNIR A SU LEAD (etapa de ese lead):'); [print('     ', n, k) for k, n in E.most_common()]


def main():
    if not TOKEN or not PANEL: print('❌ Falta KOMMO_TOKEN_SUENA o PANEL_URL'); return 1
    print('== CAMPOS DE KOMMO QUE HABLAN DE ANUNCIOS ==')
    for ent in ('leads', 'contacts'):
        F, ok = paginas('/%s/custom_fields' % ent, 'custom_fields')
        for f in F:
            b = norm(f.get('name')) + ' ' + norm(f.get('code'))
            if any(k in b for k in ('anunci', 'meta ads', 'utm', 'fbclid', 'canal', 'campa', 'referr')) or f.get('type') == 'tracking_data':
                print('  %s · %s · tipo %s · código %s · id %s' % (ent, f.get('name'), f.get('type'), f.get('code'), f.get('id')))
        if not ok: print('  ⚠️ lista de campos de', ent, 'incompleta')
    ini = int(datetime.datetime(2026, 11, 1, tzinfo=BOL).timestamp()); fin = int(time.time())
    L, ok = [], True
    d = ini
    while d < fin:                                   # de a una semana: menos páginas por consulta
        h = min(d + 7 * 86400 - 1, fin)
        P, o = paginas('/leads', 'leads', **{'filter[created_at][from]': d, 'filter[created_at][to]': h})
        L += P; ok = ok and o; d = h + 1
    L = list({l['id']: l for l in L}.values())
    print('\n== LEADS DE', 'HEAVEN' if HEAVEN else 'SUEÑA', 'CREADOS DESDE EL 01/11 ==', len(L), '' if ok else '⚠️ INCOMPLETO')
    sem = collections.OrderedDict()
    for l in sorted(L, key=lambda x: x['created_at']):
        f = datetime.datetime.fromtimestamp(l['created_at'], BOL).date(); k = (f - datetime.timedelta(days=f.weekday())).strftime('%d/%m')
        a = sem.setdefault(k, [0, 0]); a[0] += 1; a[1] += bool(ad_de(l))
    for k, a in sem.items(): print('  semana del %s: %d leads, %d con anuncio (%d %%)' % (k, a[0], a[1], round(100 * a[1] / a[0])))
    dic = int(datetime.datetime(2026, 12, 1, tzinfo=BOL).timestamp())
    por = collections.Counter(ad_de(l) or 'SIN ANUNCIO' for l in L if l['created_at'] >= dic)
    print('\n== LEADS DE DICIEMBRE POR ANUNCIO =='); [print('  ', k, n) for k, n in por.most_common()]

    ped = lista_panel()
    if ped is None: print('❌ No se pudo leer el panel'); return 1
    V = []
    for p in ped:
        i = str(p.get('id') or '')
        if i.startswith('__') or p.get('estado') == 'borrador' or norm(p.get('oc')).startswith(('atc', 'rpt')) or norm(p.get('vendedor')) not in EQUIPO: continue
        try: ts = int(float(p.get('ts'))) // 1000
        except (TypeError, ValueError): continue
        if ts < dic: continue
        pr = p.get('productos')
        try: pr = json.loads(pr) if isinstance(pr, str) else (pr or [])
        except ValueError: pr = []
        k = i[6:].split('-')[0] if i.startswith('kommo-') else next((str(x['klead']) for x in pr if isinstance(x, dict) and x.get('klead')), '')
        V.append({'v': norm(p.get('vendedor')).split(' ')[0], 'nom': norm(p.get('cliente')), 'ts': ts, 'lead': k if k.isdigit() else '', 'cel': ''.join(c for c in str(p.get('celular') or '') if c.isdigit())[-8:], 'tienda': not p.get('fecha')})
    ids = {str(l['id']): l for l in L}
    R = collections.Counter(); ads = collections.Counter(); como = collections.Counter()
    for v in V:
        ad, enc, mal = '', False, False
        if v['lead']:
            l = ids.get(v['lead']) or kommo('/leads/' + v['lead'])
            if l is None: mal = True
            elif l: enc = True; ad = ad_de(l)
        via = 'unida' if v['lead'] else 'celular'
        if not ad and len(v['cel']) == 8:            # también la unida sin anuncio: el anuncio puede estar en otro lead del mismo cliente
            r = kommo('/contacts', query=v['cel'], **{'with': 'leads'})
            if r is None: mal = True
            else:
                lid = []
                for c in ((r.get('_embedded') or {}).get('contacts') or []):
                    tels = [''.join(x for x in str(w.get('value') or '') if x.isdigit())[-8:] for f in (c.get('custom_fields_values') or []) if f.get('field_code') == 'PHONE' for w in (f.get('values') or [])]
                    if v['cel'] in tels: lid += [str(x['id']) for x in ((c.get('_embedded') or {}).get('leads') or [])]
                X = []
                for q in dict.fromkeys(lid):
                    l = ids.get(q) or kommo('/leads/' + q)
                    if l is None: mal = True
                    elif l: X.append(l)
                enc = enc or bool(X); a2 = mejor_ad(X, v['ts'])
                if a2: ad = a2; via = 'celular'
        g = 'con anuncio' if ad else 'NO SE PUDO MIRAR' if mal else 'está en Kommo, sin anuncio' if enc else 'no está en Kommo'
        R[g] += 1
        if ad: ads[ad] += 1; como[via] += 1
    print('\n== VENTAS CARGADAS EN DICIEMBRE ==', len(V))
    print('  unidas a su lead en el panel:', sum(1 for v in V if v['lead']))
    for k, n in R.most_common(): print('  %s: %d (%d %%)' % (k, n, round(100 * n / max(1, len(V)))))
    print('  de las que tienen anuncio: por su lead', como['unida'], '· por el celular', como['celular'])
    porque(V)
    print('\n== VENTAS POR ANUNCIO =='); [print('  ', k, n) for k, n in ads.most_common()]
    return 0


if __name__ == '__main__': sys.exit(main())
