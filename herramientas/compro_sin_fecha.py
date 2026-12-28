# 📋 Leads de Sueña en «COMPRO» sin «Fecha contrato» (28/12/2026, pedido del dueño: «la lista de esos 137 por vendedor, solo los de este mes»).
# SOLO LEE Kommo. El registro es público: imprime cantidades y la lista CIFRADA (herramientas/lista_cifrada.crt; la clave privada no está en el repo).
import json, os, subprocess, sys, time, urllib.parse, urllib.request, urllib.error
SUB, TOK, PIPE, DESDE = 'gerenciamultiespumasviscarra', os.environ['KOMMO_TOKEN_SUENA'].strip(), 10989127, int(os.environ.get('DESDE', '1796097600'))  # 01/12/2026 00:00 de Bolivia
def get(ruta, q):
    u = f'https://{SUB}.kommo.com/api/v4{ruta}?' + urllib.parse.urlencode(q)
    for i in range(5):
        try:
            with urllib.request.urlopen(urllib.request.Request(u, headers={'Authorization': 'Bearer ' + TOK}), timeout=40) as r:
                return json.loads(r.read() or b'{}') if r.status != 204 else {}
        except urllib.error.HTTPError as e:
            if e.code in (429, 500, 502, 503, 504) and i < 4: time.sleep(3 * (i + 1)); continue
            sys.exit(f'Kommo contestó {e.code} en {ruta}')
def todo(ruta, q, k):
    o, p = [], 1
    while True:
        d = get(ruta, dict(q, page=p)); o += (d.get('_embedded') or {}).get(k) or []
        if 'next' not in (d.get('_links') or {}): return o
        p += 1; time.sleep(.15)
et = [s for s in get(f'/leads/pipelines/{PIPE}', {})['_embedded']['statuses'] if 'COMPR' in s['name'].upper()]
us = {u['id']: u['name'] for u in todo('/users', {'limit': 250}, 'users')}
q = {'limit': 250, 'with': 'contacts'}
for i, s in enumerate(et): q[f'filter[statuses][{i}][pipeline_id]'] = PIPE; q[f'filter[statuses][{i}][status_id]'] = s['id']
L = todo('/leads', q, 'leads')
def fc(l): return next((c['values'][0].get('value') for c in (l.get('custom_fields_values') or []) if c.get('field_name', '').strip().lower() == 'fecha contrato' and c.get('values')), None)
S = [l for l in L if not fc(l)]
print('etapas', [(s['id'], s['name']) for s in et], '· en la etapa', len(L), '· sin fecha', len(S))
ids, cam, con = [l['id'] for l in S], {}, {}
for i in range(0, len(ids), 10):   # el día en que pasó a esa etapa
    for e in todo('/events', {'limit': 100, 'filter[entity]': 'lead', 'filter[type]': 'lead_status_changed', **{f'filter[entity_id][{j}]': x for j, x in enumerate(ids[i:i + 10])}}, 'events'):
        a = [v.get('lead_status', {}).get('id') for v in (e.get('value_after') or [])]
        if any(x in a for x in [s['id'] for s in et]) and e['created_at'] > cam.get(e['entity_id'], [0])[0]: cam[e['entity_id']] = [e['created_at'], us.get(e.get('created_by'), 'bot' if not e.get('created_by') else str(e.get('created_by')))]
    time.sleep(.15)
cids = [c['id'] for l in S for c in (l.get('_embedded') or {}).get('contacts') or []]
for i in range(0, len(cids), 100):
    for c in todo('/contacts', {'limit': 250, **{f'filter[id][{j}]': x for j, x in enumerate(cids[i:i + 100])}}, 'contacts'):
        t = [v.get('value') for f in (c.get('custom_fields_values') or []) if f.get('field_code') == 'PHONE' for v in f.get('values') or []]
        con[c['id']] = [c.get('name') or '', (t or [''])[0]]
O = [{'id': l['id'], 'n': l.get('name'), 'v': us.get(l.get('responsible_user_id'), '?'), 'bs': l.get('price'), 'cre': l.get('created_at'), 'cer': l.get('closed_at'), 'act': l.get('updated_at'), 'paso': cam.get(l['id']),
      'con': [con.get(c['id']) for c in (l.get('_embedded') or {}).get('contacts') or []]} for l in S]
print('con el día del paso a la etapa', len(cam), '· pasaron desde el corte', sum(1 for o in O if (o['paso'] or [o['cer'] or 0])[0] >= DESDE), '· creados desde el corte', sum(1 for o in O if (o['cre'] or 0) >= DESDE))
r = subprocess.run(['openssl', 'cms', '-encrypt', '-aes256', '-binary', '-outform', 'PEM', os.path.join(os.path.dirname(os.path.abspath(__file__)), 'lista_cifrada.crt')], input=json.dumps(O).encode(), capture_output=True)
print(r.stdout.decode() if r.returncode == 0 else 'no se pudo cifrar: no se imprime la lista')
