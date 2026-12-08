/* 🏭📲 LO QUE LOGÍSTICA TIENE QUE PEDIR A PRODUCCIÓN: EL BOT (servidor 2026-12-08-a). El dueño (08/12): que logística pida apenas entra el
   pedido y «una bola de nieve»: a la mañana, con los Excel, lo que hay que pedir; a las 14:30 lo que sigue sin pedir, lo resuelto y lo nuevo.
   Contra el .gs de verdad con un Google y un Meta de mentira (ningún mensaje sale de verdad). Datos SINTÉTICOS (el repo es público).
     1. La mañana espera los Excel de hoy (la fila del panel con los mismos cortes); a las 10:30 sale igual y lo dice. Una vez por día.
     2. A los de WA_PEDIR_HOY (Ernesto y Alba), con `logistica_produccion`; 🟠 cuyo último día ya pasó → 🔴.
     3. La tarde (14:30): lo resuelto desde la mañana, lo que sigue (🟠 primero), lo que entró y lo que se pidió hoy. Sin nada, no sale.
     4. Sin la plantilla aprobada por Meta: `logistica_pedir_hoy_v2` con lo mismo resumido. El cuerpo no pasa de 1.000 letras.
     5. El sábado la tarde es a las 10:30. El reclamo a la fábrica ya no espera a las 10:00: sale apenas está la fila del día.
   Se corre:  node tests/test_wa_produccion.js   (desde la raíz, con HTTPS_PROXY=http://127.0.0.1:9 como toda la batería) */
const fs = require('fs'), vm = require('vm'), path = require('path');
const GS = process.env.GS || path.resolve('google-apps-script.gs');
let PASS = 0, FAIL = 0;
const chk = (l, c, e) => { c ? PASS++ : FAIL++; console.log((c ? '✓' : '✗'), l, e != null ? ('· ' + (typeof e === 'string' ? e : JSON.stringify(e)).slice(0, 700)) : ''); };
const HDR = ['id','Fecha','N° OC','Vendedor','Cliente','Productos','Celular','Turno','Zona','Dirección','Link Maps','Pagado','Saldo (Bs)','ts',
  '_productos_json','Método pago','Observaciones','Estado stock','Entregado','Vehículo','Chofer','Garantía (a nombre de)','Nota de venta',
  'A cuenta (Bs)','Facturar a','NIT','N° del día','Verificado','Fotos entrega','Revisión'];
function hacerPlanilla(filas) {
  const datos = filas.map(f => f.slice());
  return {
    _datos: datos,
    getLastRow: () => datos.length, getLastColumn: () => (datos[0] || []).length,
    getDataRange: () => ({ getValues: () => datos.map(f => f.slice()) }),
    setFrozenRows: () => {}, appendRow: (r) => { datos.push(r.slice()); },
    deleteRow: (n) => { datos.splice(n - 1, 1); }, deleteRows: (n, k) => { datos.splice(n - 1, k); },
    getRange: (fila, col, nFilas, nCols) => ({
      getValue: () => (datos[fila - 1] || [])[col - 1],
      setValue: (v) => { if (!datos[fila - 1]) datos[fila - 1] = []; datos[fila - 1][col - 1] = v; return { setFontWeight() {} }; },
      getValues: () => { const out = []; for (let i = 0; i < (nFilas || 1); i++) { const f = datos[fila - 1 + i] || [], r = []; for (let j = 0; j < (nCols || 1); j++) r.push(f[col - 1 + j]); out.push(r); } return out; },
      setValues: (v) => { for (let i = 0; i < v.length; i++) { const r = datos[fila - 1 + i] || (datos[fila - 1 + i] = []); for (let j = 0; j < v[i].length; j++) r[col - 1 + j] = v[i][j]; } },
      setFontWeight: () => {}, setNumberFormat: () => {}
    })
  };
}
/* El reloj: hora de Bolivia (UTC−4) escrita como '2026-11-05 10:00'. */
const RELOJ = { ms: 0 };
const poner = (txt) => { RELOJ.ms = Date.parse(txt.replace(' ', 'T') + ':00-04:00'); };
const pasar = (min) => { RELOJ.ms += min * 60000; };
class FakeDate extends Date {
  constructor(...a) { if (a.length) super(...a); else super(RELOJ.ms); }
  static now() { return RELOJ.ms; }
}
/* Meta de mentira (graph.facebook.com) y Kommo de mentira (eanez.kommo.com): Kommo devuelve los leads de `kommo.leads` (cada uno con su
   `created_at` en segundos) que caen entre `filter[created_at][from]` y `[to]`, de a `limit`, con `page`. */
function servidor(props) {
  const sh = hacerPlanilla([HDR]), hojas = {}, P = Object.assign({}, props || {});
  const meta = { llamadas: [], responder: null, n: 0 }, kommo = { leads: [], llamadas: [], falla: false };
  const triggers = [];
  const ctx = {
    console, Date: FakeDate, JSON, Math, Number, String, Array, Object, RegExp, encodeURIComponent, decodeURIComponent,
    SpreadsheetApp: { getActiveSpreadsheet: () => ({
      getSheetByName: (n) => n === 'Pedidos' ? sh : (hojas[n] || null),
      insertSheet: (n) => (hojas[n] = hacerPlanilla([])) }) },
    PropertiesService: { getScriptProperties: () => ({ getProperty: (k) => P[k] != null ? P[k] : null, setProperty: (k, v) => { P[k] = String(v); },
      deleteProperty: (k) => { delete P[k]; }, setProperties: (o) => Object.assign(P, o) }) },
    UrlFetchApp: { fetch: (url, o) => {
      o = o || {};
      if (/kommo\.com/.test(url)) {
        kommo.llamadas.push(url);
        if (kommo.falla) return { getResponseCode: () => 500, getContentText: () => '' };
        const q = (k) => { const m = url.match(new RegExp('[?&]' + k.replace(/[\[\]]/g, '\\$&') + '=([^&]*)')); return m ? decodeURIComponent(m[1]) : null; };
        const de = Number(q('filter[created_at][from]')) || 0, a = Number(q('filter[created_at][to]')) || 9e12, lim = Number(q('limit')) || 50, pg = Number(q('page')) || 1;
        const L = kommo.leads.filter(x => x.created_at >= de && x.created_at <= a).slice((pg - 1) * lim, pg * lim);
        if (!L.length) return { getResponseCode: () => 204, getContentText: () => '' };
        return { getResponseCode: () => 200, getContentText: () => JSON.stringify({ _embedded: { leads: L } }) };
      }
      const body = o.payload ? JSON.parse(o.payload) : null; meta.llamadas.push({ url, o, body });
      const r = meta.responder ? meta.responder(body, meta.llamadas.length) : null;
      const code = r ? r.code : 200, txt = r ? JSON.stringify(r.body || {}) : JSON.stringify({ messages: [{ id: 'wamid.' + (++meta.n) }] });
      return { getResponseCode: () => code, getContentText: () => txt };
    } },
    LockService: { getScriptLock: () => ({ waitLock() {}, releaseLock() {}, tryLock() { return true; } }) },
    CacheService: { getScriptCache: () => ({ get: () => null, put() {}, putAll() {}, remove() {}, removeAll() {} }) },
    ContentService: { MimeType: { JSON: 'json' }, createTextOutput: (t) => ({ _t: t, setMimeType() { return this; } }) },
    DriveApp: {}, Utilities: { formatDate: (d) => String(d), sleep: () => {} },
    Session: { getScriptTimeZone: () => 'America/La_Paz', getTemporaryActiveUserKey: () => 'ABCDEFGH' },
    Logger: { log() {} },
    ScriptApp: {
      newTrigger: (fn) => ({ timeBased: () => ({ after: (ms) => ({ create: () => { const t = { fn, tipo: 'after', ms, getHandlerFunction: () => fn }; triggers.push(t); return t; } }),
                                                 everyMinutes: (n) => ({ create: () => { const t = { fn, tipo: 'every', n, getHandlerFunction: () => fn }; triggers.push(t); return t; } }),
                                                 everyHours: (n) => ({ create: () => { const t = { fn, tipo: 'hours', n, getHandlerFunction: () => fn }; triggers.push(t); return t; } }),
                                                 everyDays: () => ({ atHour: () => ({ create: () => { const t = { fn, tipo: 'daily', getHandlerFunction: () => fn }; triggers.push(t); return t; } }) }) }) }),
      getProjectTriggers: () => triggers.slice(),
      deleteTrigger: (t) => { const i = triggers.indexOf(t); if (i >= 0) triggers.splice(i, 1); }
    }
  };
  ctx.globalThis = ctx; vm.createContext(ctx);
  vm.runInContext(fs.readFileSync(GS, 'utf8'), ctx);
  const post = (b) => JSON.parse(ctx.doPost({ postData: { contents: JSON.stringify(b) }, parameter: {} })._t);
  const guardar = (rec) => { const r = post({ action: 'save', pedido: rec }); if (r.ok) rec.rev = r.pedido.rev; return r; };
  /* Directo a la hoja (sin pasar por guardar): así no se encolan las confirmaciones. */
  const cargar = (lista) => { lista.forEach(p => sh._datos.push(ctx.recToRow(p))); };
  const leer = (id) => { const f = sh._datos.find((f, i) => i > 0 && f[0] === id); return f ? ctx.rowToRec_(f) : null; };
  const hoja = () => (hojas['Bot WhatsApp'] ? hojas['Bot WhatsApp']._datos.slice(1) : []);
  const salen = (pl) => meta.llamadas.filter(c => c.body && c.body.template && (!pl || c.body.template.name === pl))
                                    .map(c => ({ to: c.body.to, pl: c.body.template.name, p: c.body.template.components[0].parameters.map(x => x.text) }));
  const textos = () => meta.llamadas.filter(c => c.body && c.body.type === 'text').map(c => ({ to: c.body.to, t: c.body.text.body }));
  const limpiar = () => { meta.llamadas.length = 0; kommo.llamadas.length = 0; };
  /* Un aviso de Meta (lo que el cliente escribe). */
  const aviso = (msgs, contactos) => ctx.doPost({ parameter: { wa: 'clave-hook' }, postData: { contents: JSON.stringify({ entry: [{ changes: [{ value: {
    metadata: { phone_number_id: '1234567890' }, contacts: contactos || [], messages: msgs } }] }] }) } });
  return { ctx, sh, P, meta, kommo, triggers, post, guardar, cargar, leer, hoja, salen, textos, limpiar, aviso, repaso: () => ctx.waRepaso() };
}
const ON = { WA_ACTIVO:'1', WA_TOKEN:'tok', WA_PHONE_ID:'1234567890', WA_LOGISTICA:'Ernesto:59171000001', WA_PEDIR_HOY:'Ernesto:59171000001, Alba:59173000003', WA_UTIL_V2:'0' };
const stock = (f) => ({ id:'__stock__', fecha:'', turno:'', vendedor:'', productos:[], cliente:'STOCK', ts:1,
  observaciones:JSON.stringify({ c:{ f, h:'08:00', u:{} }, g:{ 'Almacen Distribucion Banzer':{ f, h:'08:05', u:{} }, 'IM - PRODUCTOTERMINADO':{ f, h:'08:10', u:{} } } }) });
const exDe = (f) => 'c=' + f + ' 08:00|Almacen Distribucion Banzer=' + f + ' 08:05|IM - PRODUCTOTERMINADO=' + f + ' 08:10';
const fila = (o) => ({ id:'__prod_log__', fecha:'', turno:'', vendedor:'', productos:[], cliente:'🏭', ts:1, observaciones:JSON.stringify(o) });
const ponerFila = (S, rec) => { const i = S.sh._datos.findIndex((f, k) => k > 0 && f[0] === rec.id); const row = S.ctx.recToRow(rec); if (i > 0) S.sh._datos[i] = row; else S.sh._datos.push(row); };
const llenar = (S, n, p) => { const t = S.ctx.WA_PLANTILLAS.find(x => x.n === n); return t ? t.t.replace(/\{\{(\d+)\}\}/g, (_, i) => p[+i - 1]) : ''; };
const MAN = { v:1, f:'2026-12-08', h:'08:20', ex:exDe('2026-12-08'),
  ta:[['TITANIO ICE 200×200', 1, '2026-12-08', '']], ho:[['SOMIER ORO 160×190', 1, '2026-12-11', '2026-12-08'], ['ORO ORTOPEDICO 105×190', 2, '2026-12-12', '2026-12-07']],
  nu:[['TITANIO ICE 160×190', 2, '2026-12-15', '2026-12-11']], nf:[], ap:[['NUEVO ECO FLEX 105×190', 26]], ll:[['CONFORT PLUS 140×190', 1]], ph:[], sc:0 };

console.log('\n── 1-2. La mañana: espera los Excel de hoy; a WA_PEDIR_HOY; una vez ──');
{
  const S = servidor(ON);
  poner('2026-12-08 07:00'); MAN.t = RELOJ.ms;
  S.cargar([stock('2026-12-07'), fila(Object.assign({}, MAN, { f:'2026-12-07', ex:exDe('2026-12-07') }))]);
  poner('2026-12-08 07:30'); S.repaso();
  chk('1a. sin los Excel de hoy, a las 07:30 no sale', S.salen('logistica_produccion').length === 0, S.salen());
  ponerFila(S, stock('2026-12-08')); ponerFila(S, fila(MAN));
  poner('2026-12-08 08:25'); S.limpiar(); S.repaso();
  const m = S.salen('logistica_produccion');
  chk('1b. con los Excel de hoy y la fila del panel al día: sale a Ernesto y Alba (WA_PEDIR_HOY)', m.length === 2 && m.map(x => x.to).sort().join() === '59171000001,59173000003', m);
  const p = (m[0] || {}).p || [];
  chk('2a. dice que es con los Excel de hoy', /martes 08\/12, con los Excel de hoy/.test(p[0]), p[0]);
  chk('2b. 🔴 ya no llegan (con su día) + el 🟠 cuyo último día ya pasó (07/12) pasa a 🔴', /TITANIO ICE 200×200 ×1 \(08\/12\)/.test(p[1]) && /ORO ORTOPEDICO 105×190 ×2 \(12\/12\)/.test(p[1]), p[1]);
  chk('2c. 🟠 hoy es el último día; 🆕 sin pedir; corte 16:30; ⏰ apurar; 📥 llegó', /SOMIER ORO 160×190 ×1/.test(p[2]) && p[3] === '16:30' && /TITANIO ICE 160×190 ×2/.test(p[4]) && /NUEVO ECO FLEX 105×190 ×26/.test(p[5]) && /CONFORT PLUS/.test(p[6]), p);
  chk('2d. cabe en un WhatsApp (≤ 1.000 letras)', llenar(S, 'logistica_produccion', p).length <= 1000, llenar(S, 'logistica_produccion', p).length);
  poner('2026-12-08 09:40'); S.limpiar(); S.repaso();
  chk('1c. una sola vez por día', S.salen('logistica_produccion').length === 0, S.salen());
  const st = JSON.parse(S.P.WA_PLOG || '{}');
  chk('1d. queda anotado lo que se mandó (la bola de nieve)', st.k === 'pm' && st.uf === '2026-12-08' && st.u['TITANIO ICE 160×190'] === 2, st);

  console.log('\n── 3. La tarde: lo resuelto, lo que sigue, lo nuevo, lo que se pidió ──');
  ponerFila(S, fila(Object.assign({}, MAN, { h:'14:10', t:RELOJ.ms, ho:[['ORO ORTOPEDICO 105×190', 2, '2026-12-12', '2026-12-07']],
    nu:[['TITANIO ICE 160×190', 2, '2026-12-15', '2026-12-11'], ['CLOUD 140×190', 1, '2026-12-18', '2026-12-15']], ph:[['SOMIER ORO 160×190', 1]] })));
  poner('2026-12-08 14:30'); S.limpiar(); S.repaso();
  const t = S.salen('logistica_produccion_tarde'), q = (t[0] || {}).p || [];
  chk('3a. a las 14:30 sale a los dos', t.length === 2, S.salen());
  chk('3b. ✅ resuelto desde la mañana: el Somier Oro 160 que se pidió', /SOMIER ORO 160×190 ×1/.test(q[1]), q[1]);
  chk('3c. ❌ siguen: 🔴 los atrasados y el 🆕 que sigue', /🔴 TITANIO ICE 200×200 ×1/.test(q[2]) && /🔴 ORO ORTOPEDICO 105×190 ×2/.test(q[2]) && /TITANIO ICE 160×190 ×2/.test(q[2]) && !/CLOUD/.test(q[2]), q[2]);
  chk('3d. 🆕 entró hoy: el Cloud', /CLOUD 140×190 ×1/.test(q[3]), q[3]);
  chk('3e. 📋 hoy se pidió · corte 16:30 · lo de después arranca el miércoles 09/12', /SOMIER ORO 160×190 ×1/.test(q[4]) && q[5] === '16:30' && q[6] === 'el miércoles 09/12', q);
  ponerFila(S, fila(Object.assign({}, MAN, { ta:[], ho:[], nu:[], ap:[] })));
  poner('2026-12-09 14:30'); S.limpiar(); S.repaso();
  chk('3f. sin nada pendiente, la tarde no sale', S.salen('logistica_produccion_tarde').length === 0, S.salen());
}

console.log('\n── 4. Sin la plantilla aprobada; listas largas ──');
{
  const S = servidor(ON);
  poner('2026-12-08 07:00');
  const largo = []; for (let i = 0; i < 30; i++) largo.push(['PRODUCTO DE PRUEBA NUMERO ' + i + ' 140×190', i + 1, '2026-12-08', '']);
  S.cargar([stock('2026-12-08'), fila(Object.assign({}, MAN, { t:RELOJ.ms, ta:largo, ap:largo.map(e => [e[0], e[1]]) }))]);
  S.meta.responder = (b) => (b && b.template && b.template.name === 'logistica_produccion') ? { code:400, body:{ error:{ code:132001, message:'no existe' } } } : null;
  poner('2026-12-08 08:30'); S.repaso();
  const v = S.salen('logistica_pedir_hoy_v2').concat(S.salen('logistica_pedir_hoy')), err = S.hoja().filter(r => /producción \(mañana\)/.test(String(r[3])));
  chk('4a. sin la plantilla aprobada no sale con la de «pedir hoy» (que mandaba a Semana)', v.length === 0, S.salen());
  chk('4b. …y queda anotado en la hoja', err.length >= 1 && err.every(r => !/✅/.test(String(r[7]))), err.map(r => r.slice(3, 9)));
  S.meta.responder = null;
  const S2 = servidor(ON); poner('2026-12-08 07:00');
  S2.cargar([stock('2026-12-08'), fila(Object.assign({}, MAN, { t:RELOJ.ms, ta:largo, ap:largo.map(e => [e[0], e[1]]) }))]);
  poner('2026-12-08 08:30'); S2.repaso();
  const m2 = S2.salen('logistica_produccion'), txt = llenar(S2, 'logistica_produccion', (m2[0] || {}).p || []);
  chk('4c. con 30 productos: ≤ 1.000 letras y la lista termina en «y N más» (sin cortarse a la mitad)', txt.length <= 1000 && /y \d+ más/.test(((m2[0] || {}).p || [])[1] || ''), txt.length);
}

console.log('\n── 1e. Sin los Excel, a las 10:30 sale igual y lo dice ──');
{
  const S = servidor(ON);
  poner('2026-12-08 07:00');
  S.cargar([stock('2026-12-07'), fila(Object.assign({}, MAN, { f:'2026-12-07', h:'19:05', ex:exDe('2026-12-07'), t:RELOJ.ms }))]);
  poner('2026-12-08 10:00'); S.repaso();
  chk('1e. a las 10:00 todavía espera', S.salen('logistica_produccion').length === 0, S.salen());
  poner('2026-12-08 10:35'); S.limpiar(); S.repaso();
  const p = ((S.salen('logistica_produccion')[0]) || {}).p || [];
  chk('1f. a las 10:35 sale con «⚠️ con los datos de las 19:05 del lunes 07/12»', /⚠️ con los datos de las 19:05 del lunes 07\/12/.test(p[0] || ''), p[0]);
}

console.log('\n── 5. Sábado; el reclamo apenas está la fila ──');
{
  const S = servidor(ON);
  poner('2026-12-12 07:00');
  S.cargar([stock('2026-12-12'), fila(Object.assign({}, MAN, { f:'2026-12-12', ex:exDe('2026-12-12'), t:RELOJ.ms }))]);
  poner('2026-12-12 08:00'); S.repaso(); S.limpiar();
  poner('2026-12-12 10:30'); S.repaso();
  const t = S.salen('logistica_produccion_tarde');
  chk('5a. el sábado el repaso de la tarde sale a las 10:30, con el corte de las 12:00', t.length === 2 && t[0].p[5] === '12:00', t);
  const R = servidor(Object.assign({}, ON, { WA_DUENO:'Eduardo:59170000009' }));
  poner('2026-12-08 07:00');
  R.cargar([{ id:'__reclamo_fab__', fecha:'', turno:'', vendedor:'', productos:[], cliente:'🏭', ts:1,
              observaciones:JSON.stringify({ v:1, f:'2026-12-08', h:'08:15', atr:['SOFT · 140X190: faltan 4, tenía que llegar el 03/12 (5 días)'], cero:[] }) }]);
  poner('2026-12-08 08:20'); R.repaso();
  chk('5b. el reclamo a la fábrica sale apenas el panel dejó la fila del día (08:20), sin esperar a las 10:00', R.salen('reclamo_fabrica').length >= 1, R.salen());
}
console.log('\n' + PASS + ' bien · ' + FAIL + ' mal'); process.exit(FAIL ? 1 : 0);
