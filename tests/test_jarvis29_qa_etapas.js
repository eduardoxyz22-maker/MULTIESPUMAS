/* (29/11, Jarvis #25) «¿Quién lo atiende?» decía «Libre» cuando fallaba el catálogo de etapas de Kommo (/leads/pipelines): un lead que
   compró ayer en una etapa PROPIA («Compradores») no se reconocía como compra y la consulta no quedaba incompleta.
   Ahora: catálogo caído → `etOk:false` → incompleto (servidor, hoja y cartel de la página; el cruce no cambia), y la falla no se guarda en la caché.
   Datos INVENTADOS, Kommo de mentira (el arnés es el de test_quien_atiende.js).  Se corre: node tests/test_jarvis29_qa_etapas.js  ·  GS=… PEDIDOS=… */
const fs = require('fs'), vm = require('vm'), path = require('path');
let PASS = 0, FAIL = 0;
const chk = (l, c, e) => { c ? PASS++ : FAIL++; console.log((c ? '✓' : '✗'), l, e != null ? ('· ' + (typeof e === 'string' ? e : JSON.stringify(e)).slice(0, 400)) : ''); };

const GS = process.env.GS || path.resolve(__dirname, '..', 'google-apps-script.gs');
const PEDIDOS = process.env.PEDIDOS || path.resolve(__dirname, '..', 'pedidos.html');

const AHORA = Date.parse('2026-11-20T10:00:00-04:00'), S = Math.floor(AHORA / 1000), H = 3600, D = 86400;
const U_CAR = 901, U_MAR = 902;

function kommo() {
  const K = {
    pipelines:{ _embedded:{ pipelines:[{ id:500, name:'Ventas', _embedded:{ statuses:[{ id:101, name:'Nueva consulta' }, { id:103, name:'Cotizacion enviada' }, { id:142, name:'Logrado con éxito' }] } }] } },
    usuarios:{ _embedded:{ users:[{ id:U_CAR, name:'Carola Chavez - Tienda Banzer' }, { id:U_MAR, name:'Maria Flores - Buenos Aires' }] } },
    contactos:{}, leads:{}, eventos:[], tareas:[], notas:[]
  };
  const contacto = (id, nombre, tel, leads) => { K.contactos[id] = { id, name:nombre, custom_fields_values:[{ field_code:'PHONE', values:[{ value:tel }] }], _embedded:{ leads:leads.map(x => ({ id:x })) } }; };
  const lead = (id, o) => { K.leads[id] = Object.assign({ id, name:'Lead ' + id, status_id:103, pipeline_id:500, responsible_user_id:U_CAR, created_at:S - 30 * D, updated_at:S - D }, o); };
  const ev = (contactoId, leadId, tipo, ts, quien) => K.eventos.push({ c:contactoId, type:tipo, entity_type:'lead', entity_id:leadId, created_at:ts, created_by:quien || 0 });
  return { K, contacto, lead, ev };
}

function cargar(K, props, falla) {
  props = Object.assign({ KOMMO_TOKEN:'tok-inventado', KOMMO_TOKEN_SUENA:'tok-suena' }, props || {});
  Object.keys(props).forEach(k => { if (props[k] == null) delete props[k]; });
  const hojas = {}, llamadas = [], lock = { veces:0 };
  const hoja = (n) => hojas[n] = hojas[n] || { filas:[], appendRow(r) { this.filas.push(r); }, getRange:() => ({ setFontWeight(){}, setNumberFormat(){} }), setFrozenRows(){} };
  const cache = { _m:{}, get(k) { return this._m[k] != null ? this._m[k] : null; }, put(k, v) { this._m[k] = String(v); }, remove(k) { delete this._m[k]; } };
  const resp = (code, o) => ({ getResponseCode:() => code, getContentText:() => o == null ? '' : JSON.stringify(o) });
  const qs = (u) => { const q = {}; (u.split('?')[1] || '').split('&').forEach(p => { if (!p) return; const i = p.indexOf('='), k = decodeURIComponent(i < 0 ? p : p.slice(0, i)), v = i < 0 ? '' : decodeURIComponent(p.slice(i + 1)); (q[k] = q[k] || []).push(v); }); return q; };
  class FakeDate extends Date { constructor(...a) { a.length ? super(...a) : super(AHORA); } static now() { return AHORA; } }
  const ctx = {
    console, Date:FakeDate,
    SpreadsheetApp:{ getActiveSpreadsheet:() => ({ getSheetByName:(n) => hojas[n] || null, insertSheet:(n) => hoja(n) }), flush:() => {} },
    PropertiesService:{ getScriptProperties:() => ({ getProperty:(k) => props[k] != null ? props[k] : null, getProperties:() => Object.assign({}, props), setProperty:(k, v) => { props[k] = String(v); }, deleteProperty:(k) => { delete props[k]; } }) },
    LockService:{ getScriptLock:() => ({ waitLock() { lock.veces++; }, tryLock() { lock.veces++; return true; }, releaseLock() {} }), getDocumentLock:() => ({ waitLock() { lock.veces++; }, releaseLock() {} }) },
    CacheService:{ getScriptCache:() => cache },
    ContentService:{ MimeType:{ JSON:'json' }, createTextOutput:(t) => ({ _t:t, setMimeType() { return this; } }) },
    Utilities:{ formatDate:(d) => String(d) },
    Session:{ getScriptTimeZone:() => 'America/La_Paz', getTemporaryActiveUserKey:() => 'ABCDEFGH' },
    ScriptApp:{ newTrigger:() => ({ timeBased:() => ({ after:() => ({ create:() => ({}) }) }) }), getProjectTriggers:() => [], deleteTrigger:() => {} },
    UrlFetchApp:{ fetch:(url, op) => {
      op = op || {};
      const metodo = String(op.method || 'get').toLowerCase(), ruta = url.split('/api/v4')[1] || '', p = ruta.split('?')[0], q = qs(ruta);
      llamadas.push({ metodo, p, q, host:url.split('/api/v4')[0] });
      if (metodo !== 'get') return resp(405, {});
      if (/gerencia/.test(url.split('/api/v4')[0]) && !K.enSuena) return resp(204, null);   // el Kommo de Sueña, vacío
      if (falla && falla(p)) return resp(falla(p), { title:'no' });
      if (p === '/users') return resp(200, K.usuarios);
      if (p === '/leads/pipelines') return resp(200, K.pipelines);
      if (p === '/contacts') {
        const t = (q.query || [''])[0];
        const cs = Object.values(K.contactos).filter(c => c.name.toLowerCase().indexOf(t.toLowerCase()) >= 0 || c.custom_fields_values[0].values.some(v => String(v.value).replace(/\D/g, '').indexOf(t) >= 0));   // como Kommo: por los números
        return cs.length ? resp(200, { _embedded:{ contacts:cs } }) : resp(204, null);
      }
      if (p === '/leads') { const L = (q['filter[id][]'] || []).map(i => K.leads[i]).filter(Boolean); return L.length ? resp(200, { _embedded:{ leads:L } }) : resp(204, null); }
      if (p === '/events') {
        const ent = (q['filter[entity][]'] || [])[0], ids = q['filter[entity_id][]'] || [], tipos = q['filter[type][]'] || [], desde = Number((q['filter[created_at][from]'] || ['0'])[0]), hasta = Number((q['filter[created_at][to]'] || ['0'])[0]) || 9e12;
        if (ent !== 'contact') return resp(204, null);   // como Kommo de verdad: por el lead, nada
        const E = K.eventos.filter(e => ids.indexOf(String(e.c)) >= 0 && tipos.indexOf(e.type) >= 0 && e.created_at >= desde && e.created_at <= hasta).sort((a, b) => b.created_at - a.created_at);
        return E.length ? resp(200, { _embedded:{ events:E } }) : resp(204, null);
      }
      if (p === '/tasks') {
        const ids = q['filter[entity_id][]'] || [];
        const et = (q['filter[entity_type]'] || ['leads'])[0], T = K.tareas.filter(t => (t.entity_type || 'leads') === et && ids.indexOf(String(t.entity_id)) >= 0 && !t.is_completed);
        return T.length ? resp(200, { _embedded:{ tasks:T } }) : resp(204, null);
      }
      if (p === '/leads/notes' || p === '/contacts/notes') {   // 📝 (2026-11-21-a) como Kommo: por entidad, tipo y desde cuándo se tocó
        const et = p.split('/')[1], ids = q['filter[entity_id][]'] || [], tipos = q['filter[note_type][]'] || [], desde = Number((q['filter[updated_at][from]'] || ['0'])[0]);
        const N = (K.notas || []).filter(n => (n.et || 'leads') === et && ids.indexOf(String(n.entity_id)) >= 0 && (!tipos.length || tipos.indexOf(n.note_type || 'common') >= 0) && (n.updated_at || n.created_at) >= desde);
        const pg = Number((q['page'] || ['1'])[0]), lim = Number((q['limit'] || ['250'])[0]), P = N.slice((pg - 1) * lim, pg * lim);
        return P.length ? resp(200, Object.assign({ _embedded:{ notes:P } }, N.length > pg * lim ? { _links:{ next:{ href:'x' } } } : {})) : resp(204, null);
      }
      return resp(404, {});
    } }
  };
  ctx.globalThis = ctx;
  vm.createContext(ctx);
  vm.runInContext(fs.readFileSync(GS, 'utf8'), ctx);
  const post = (b) => JSON.parse(ctx.doPost({ postData:{ contents:JSON.stringify(b) }, parameter:{} })._t);
  return { post, llamadas, hojas, lock, ctx, cache };
}

function caso() {
  const k = kommo();
  k.K.pipelines._embedded.pipelines[0]._embedded.statuses.push({ id:150, name:'Compradores' });
  k.contacto(61, 'CLIENTA INVENTADA', '70011122', [71]);
  k.lead(71, { responsible_user_id:U_CAR, status_id:150, updated_at:S - D,
    custom_fields_values:[{ field_name:'Fecha contrato', field_type:'date', values:[{ value:S - D }] }] });
  return k;
}
(async () => {
  /* 1 · con el catálogo: «Ya compró» (la referencia) */
  const A = cargar(caso().K);
  let r = A.post({ action:'quienAtiende', cel:'70011122', quien:'Maria Flores' });
  chk('1 · con el catálogo: el lead en «Compradores» compró ayer → la hoja dice «Ya compró»', r.ok && !r.incompleto && /Ya compró/.test(A.hojas['Quién atiende'].filas[1][4]), A.hojas['Quién atiende'].filas[1]);
  /* 2 · el catálogo falla con 503 y la caché vacía */
  const F = cargar(caso().K, {}, (p) => p === '/leads/pipelines' ? 503 : 0);
  r = F.post({ action:'quienAtiende', cel:'70011122', quien:'Maria Flores' });
  const c = r.cuentas && r.cuentas[0];
  chk('2a · catálogo caído → etOk false e «incompleto»', r.ok && c && c.etOk === false && r.incompleto === true, { etOk:c && c.etOk, inc:r.incompleto });
  chk('2b · la hoja no dice «Libre»', !/Libre/.test(F.hojas['Quién atiende'].filas[1][4]) && /No se pudo consultar/.test(F.hojas['Quién atiende'].filas[1][4]), F.hojas['Quién atiende'].filas[1]);
  chk('2c · la falla del catálogo no queda en la caché', !Object.keys(F.cache._m).some(x => /^qa_et2/.test(x)), Object.keys(F.cache._m));
  /* 3 · catálogo bien pero sin la etapa del lead (caché vieja, etapa nueva) → incompleto */
  const k3 = caso(); k3.lead(71, { status_id:777, updated_at:S - D });
  r = cargar(k3.K).post({ action:'quienAtiende', cel:'70011122', quien:'Maria Flores' });
  chk('3 · una etapa que el catálogo no trae → incompleto', r.cuentas[0].etOk === false && r.incompleto === true, r.cuentas[0].etOk);
  /* 4 · la página: nunca «Libre» con etOk false */
  const { chromium } = require('/opt/node22/lib/node_modules/playwright');
  const br = await chromium.launch({ executablePath:'/opt/pw-browsers/chromium-1194/chrome-linux/chrome' });
  const page = await br.newPage(); const errs = []; page.on('pageerror', e => errs.push(String(e)));
  await page.route(/^https:\/\//, rr => rr.abort());
  await page.clock.setFixedTime(new Date(AHORA));
  await page.goto('file://' + PEDIDOS);
  await page.waitForFunction(() => typeof qaVeredicto === 'function');
  const V = await page.evaluate((r) => { const v = qaVeredicto(r, 'Maria Flores'); return { k:v.k, inc:qaIncompleto(r), falla:cruceCuentaFalla(r, r.cuentas[0].marca) }; }, JSON.parse(JSON.stringify(r)));
  chk('4a · qaVeredicto: incompleto, nunca «libre»', V.inc === true && V.k !== 'libre', V);
  /* el cruce no depende de la etapa (cruceOtros_ cuenta igual un lead en «Compradores» que uno abierto): no reintenta por esto */
  chk('4b · el cruce del formulario no lo toma como falla (la etapa no cambia quién atiende)', V.falla === false, V);
  chk('4c · sin errores de página', !errs.length, errs);
  await br.close();
  console.log('\n' + PASS + ' bien, ' + FAIL + ' mal'); process.exit(FAIL ? 1 : 0);
})();
