/* 🏭📲 LO QUE LOGÍSTICA TIENE QUE PEDIR A PRODUCCIÓN: EL BOT (servidor 2026-12-08-b, con la revisión de Astra). El dueño (08/12): que logística pida apenas entra el
   pedido y «una bola de nieve»: a la mañana, con los Excel, lo que hay que pedir; a las 14:30 lo que sigue sin pedir, lo resuelto y lo nuevo.
   Contra el .gs de verdad con un Google y un Meta de mentira (ningún mensaje sale de verdad). Datos SINTÉTICOS (el repo es público).
     1. La mañana espera los Excel de hoy de PTF, Banzer e IM (la fila del panel con los mismos cortes); a las 10:30 sale igual y lo dice.
     2. A los de WA_PEDIR_HOY (Ernesto y Alba), con `logistica_produccion`; 🟠 cuyo último día ya pasó → 🔴. Una FOTO por día y turno: la
        misma para los dos y para el reintento, aunque la fila cambie en el medio.
     3. La tarde (14:30) contra la foto de la mañana, RENGLÓN POR RENGLÓN: lo resuelto, lo que sigue, lo que entró y lo que se pidió hoy.
        La mañana siguiente contra la tarde de ayer. Una mañana vacía también queda.
     4. Sin la plantilla aprobada por Meta no sale nada (sin respaldo). El cuerpo no pasa de 1.000 letras.
     5. El sábado la tarde es a las 10:30. El reclamo a la fábrica sale antes de las 10:00 solo con los tres Excel de hoy.
     6. Una cuenta del panel con una lectura más vieja que la guardada no entra (`cuenta_vieja`).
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
      /* (2026-12-08-d) Las «_v2» de producción, sin aprobar salvo `meta.v2ok`: lo de las secciones 1-8 prueba el respaldo (la de antes). */
      const sinV2 = (b) => (!meta.v2ok && b && b.template && /^logistica_produccion(_tarde)?_v2$/.test(b.template.name)) ? { code:400, body:{ error:{ code:132001, message:'no existe' } } } : null;
      const r = sinV2(body) || (meta.responder ? meta.responder(body, meta.llamadas.length) : null);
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
/* El stock con los tres Excel (o solo PTF de ese día, `soloPtf`), y la clave de los cortes como la arma la página (`plogExClave`). */
const ALM = [['c', '08:00', 1000], ['Almacen Distribucion Banzer', '08:05', 1001], ['IM - PRODUCTOTERMINADO', '08:10', 1002]];
const stockObj = (f, soloPtf, fOtros) => ({ c:{ f, hora:'08:00', t:1000, u:{} }, g:{ 'Almacen Distribucion Banzer':{ f:soloPtf ? (fOtros || '2026-12-05') : f, hora:'08:05', t:1001, u:{} },
                                                                         'IM - PRODUCTOTERMINADO':{ f:soloPtf ? (fOtros || '2026-12-05') : f, hora:'08:10', t:1002, u:{} } } });
const stock = (f, soloPtf) => ({ id:'__stock__', fecha:'', turno:'', vendedor:'', productos:[], cliente:'STOCK', ts:1, observaciones:JSON.stringify(stockObj(f, soloPtf)) });
const exDe = (f, soloPtf) => { const o = stockObj(f, soloPtf), de = x => String(x.f) + ' ' + x.hora + ' ' + x.t;
  return ['c=' + de(o.c)].concat(Object.keys(o.g).sort().map(n => n + '=' + de(o.g[n]))).join('|'); };
const fila = (o) => ({ id:'__prod_log__', fecha:'', turno:'', vendedor:'', productos:[], cliente:'🏭', ts:1, observaciones:JSON.stringify(o) });
const ponerFila = (S, rec) => { const i = S.sh._datos.findIndex((f, k) => k > 0 && f[0] === rec.id); const row = S.ctx.recToRow(rec); if (i > 0) S.sh._datos[i] = row; else S.sh._datos.push(row); };
const llenar = (S, n, p) => { const t = S.ctx.WA_PLANTILLAS.find(x => x.n === n); return t ? t.t.replace(/\{\{(\d+)\}\}/g, (_, i) => p[+i - 1]) : ''; };
const fotos = (S) => { const h = S.ctx.SpreadsheetApp.getActiveSpreadsheet().getSheetByName('Producción avisos'); return h ? h._datos.slice(1) : []; };
/* Renglones: [pedido|renglón, producto, unidades, entrega, último día para pedirlo, categoría de la página]. */
const L1 = ['p1|0', 'TITANIO ICE 200×200', 1, '2026-12-08', '', 'ta'], L2 = ['p2|0', 'SOMIER ORO 160×190', 1, '2026-12-11', '2026-12-08', 'ho'],
      L3 = ['p3|1', 'ORO ORTOPEDICO 105×190', 2, '2026-12-12', '2026-12-07', 'ho'], L4 = ['p4|0', 'TITANIO ICE 160×190', 2, '2026-12-15', '2026-12-11', 'nu'];
const MAN = { v:2, f:'2026-12-08', h:'08:20', ex:exDe('2026-12-08'), lec:100, L:[L1, L2, L3, L4], Ln:4,
  nf:[], ap:[['NUEVO ECO FLEX 105×190', 26]], ll:[['CONFORT PLUS 140×190', 1]], ph:[], sc:0 };
const con = (o) => Object.assign({}, MAN, o);

console.log('\n── 1-2. La mañana: espera los Excel de hoy de los tres almacenes; a WA_PEDIR_HOY; una vez; la foto ──');
{
  const S = servidor(ON);
  poner('2026-12-08 07:00'); MAN.t = RELOJ.ms;
  S.cargar([stock('2026-12-07'), fila(con({ f:'2026-12-07', ex:exDe('2026-12-07') }))]);
  poner('2026-12-08 07:30'); S.repaso();
  chk('1a. sin los Excel de hoy, a las 07:30 no sale', S.salen('logistica_produccion').length === 0, S.salen());
  ponerFila(S, stock('2026-12-08', true)); ponerFila(S, fila(con({ ex:exDe('2026-12-08', true) })));
  poner('2026-12-08 08:00'); S.limpiar(); S.repaso();
  chk('1a2. con SOLO el Excel de PTF de hoy (Banzer e IM de otro día) sigue esperando', S.salen('logistica_produccion').length === 0, S.salen());
  ponerFila(S, stock('2026-12-08')); ponerFila(S, fila(MAN));
  poner('2026-12-08 08:25'); S.limpiar(); S.repaso();
  const m = S.salen('logistica_produccion');
  chk('1b. con los tres Excel de hoy y la fila del panel al día: sale a Ernesto y Alba (WA_PEDIR_HOY)', m.length === 2 && m.map(x => x.to).sort().join() === '59171000001,59173000003', m);
  chk('1b2. los dos reciben EXACTAMENTE lo mismo', m.length === 2 && JSON.stringify(m[0].p) === JSON.stringify(m[1].p));
  const p = (m[0] || {}).p || [];
  chk('2a. dice que es con los Excel de hoy', /martes 08\/12, con los Excel de hoy/.test(p[0]), p[0]);
  chk('2b. 🔴 ya no llegan (con su día) + el 🟠 cuyo último día ya pasó (07/12) pasa a 🔴', /TITANIO ICE 200×200 ×1 \(08\/12\)/.test(p[1]) && /ORO ORTOPEDICO 105×190 ×2 \(12\/12\)/.test(p[1]), p[1]);
  chk('2c. 🟠 hoy es el último día; 🆕 sin pedir; corte 16:30; ⏰ apurar; 📥 llegó', /SOMIER ORO 160×190 ×1/.test(p[2]) && p[3] === '16:30' && /TITANIO ICE 160×190 ×2/.test(p[4]) && /NUEVO ECO FLEX 105×190 ×26/.test(p[5]) && /CONFORT PLUS/.test(p[6]), p);
  chk('2d. cabe en un WhatsApp (≤ 1.000 letras)', llenar(S, 'logistica_produccion', p).length <= 1000, llenar(S, 'logistica_produccion', p).length);
  const F = fotos(S);
  chk('1d. queda la foto de la mañana en «Producción avisos», con a quién se mandó', F.length === 1 && F[0][0] === "'2026-12-08" && F[0][1] === 'Mañana' && /Ernesto/.test(F[0][4]) && /Alba/.test(F[0][4]), F.map(r => [r[0], r[1], r[4]]));
  chk('1d2. …con los renglones (pedido|renglón) y la categoría de ese momento', (() => { try { const o = JSON.parse(F[0][3]); return o.L['p3|1'][4] === 'ta' && o.L['p4|0'][4] === 'nu'; } catch (e) { return false; } })());
  chk('1d3. ya no se usa la propiedad WA_PLOG (pasaba de 9 KB)', S.P.WA_PLOG == null);
  poner('2026-12-08 09:40'); S.limpiar(); S.repaso();
  chk('1c. una sola vez por día', S.salen('logistica_produccion').length === 0, S.salen());

  console.log('\n── 3. La tarde contra la foto de la mañana, renglón por renglón ──');
  /* A la tarde: el Somier Oro (p2) se pidió; el Titanio Ice 160 de p4 también, pero entró OTRO pedido del mismo producto (p9) → no «sigue»:
     es resuelto ×2 y nuevo ×1. Entró el Cloud. */
  ponerFila(S, fila(con({ h:'14:10', t:RELOJ.ms, lec:200, L:[L1, L3, ['p9|0', 'TITANIO ICE 160×190', 1, '2026-12-17', '2026-12-12', 'nu'], ['p7|0', 'CLOUD 140×190', 1, '2026-12-18', '2026-12-15', 'nu']], Ln:4, ph:[['SOMIER ORO 160×190', 1]] })));
  poner('2026-12-08 14:30'); S.limpiar(); S.repaso();
  const t = S.salen('logistica_produccion_tarde'), q = (t[0] || {}).p || [];
  chk('3a. a las 14:30 sale a los dos', t.length === 2, S.salen());
  chk('3b. ✅ resuelto desde la mañana: el Somier Oro 160 y el Titanio Ice 160 ×2 de p4', /SOMIER ORO 160×190 ×1/.test(q[1]) && /TITANIO ICE 160×190 ×2/.test(q[1]), q[1]);
  chk('3c. ❌ siguen: 🔴 los atrasados, y NO el Titanio Ice 160 (es otro pedido)', /🔴 TITANIO ICE 200×200 ×1/.test(q[2]) && /🔴 ORO ORTOPEDICO 105×190 ×2/.test(q[2]) && !/160×190/.test(q[2]) && !/CLOUD/.test(q[2]), q[2]);
  chk('3d. 🆕 entró hoy: el Cloud y el Titanio Ice 160 ×1 de p9', /CLOUD 140×190 ×1/.test(q[3]) && /TITANIO ICE 160×190 ×1/.test(q[3]), q[3]);
  chk('3e. 📋 hoy se pidió · corte 16:30 · lo de después arranca el miércoles 09/12', /SOMIER ORO 160×190 ×1/.test(q[4]) && q[5] === '16:30' && q[6] === 'el miércoles 09/12', q);
  chk('3e2. quedan dos fotos: la mañana y la tarde', fotos(S).map(r => r[1]).join() === 'Mañana,Tarde', fotos(S).map(r => r[1]));

  console.log('\n── 3g. La mañana siguiente contra la tarde de ayer; «hoy se pidió» de otro día no se muestra ──');
  ponerFila(S, stock('2026-12-09')); ponerFila(S, fila(con({ f:'2026-12-09', ex:exDe('2026-12-09'), h:'08:10', t:RELOJ.ms, lec:300, L:[L1, L3], Ln:2 })));
  poner('2026-12-09 08:15'); S.limpiar(); S.repaso();
  const m3 = ((S.salen('logistica_produccion')[0]) || {}).p || [];
  chk('3g. «desde el aviso de ayer a la tarde: se resolvieron 2 productos, siguen 2»', /desde el aviso de ayer a la tarde: se resolvieron 2 productos, siguen 2/.test(m3[0] || ''), m3[0]);
  ponerFila(S, fila(con({ f:'2026-12-08', ex:exDe('2026-12-09'), h:'19:00', t:RELOJ.ms, lec:400, L:[L1], Ln:1, ph:[['SOMIER ORO 160×190', 1]] })));
  poner('2026-12-09 14:30'); S.limpiar(); S.repaso();
  const q2 = ((S.salen('logistica_produccion_tarde')[0]) || {}).p || [];
  chk('3h. la fila de ayer: «hoy se pidió» dice «sin dato de hoy» (no lo de ayer)', q2[4] === 'sin dato de hoy', q2);

  console.log('\n── 3f. Sin nada pendiente, la tarde no sale (pero queda la foto) ──');
  ponerFila(S, stock('2026-12-10')); ponerFila(S, fila(con({ f:'2026-12-10', ex:exDe('2026-12-10'), t:RELOJ.ms, lec:500, L:[], Ln:0, ap:[], ll:[] })));
  poner('2026-12-10 08:30'); S.limpiar(); S.repaso();
  chk('3f. una mañana sin nada no sale…', S.salen('logistica_produccion').length === 0, S.salen());
  chk('3f2. …pero su foto queda (vacía)', fotos(S).some(r => r[0] === "'2026-12-10" && r[1] === 'Mañana' && JSON.parse(r[3]).nada === true));
  ponerFila(S, fila(con({ f:'2026-12-10', ex:exDe('2026-12-10'), t:RELOJ.ms, lec:600, L:[['p8|0', 'SMART 140×190', 1, '2026-12-20', '2026-12-16', 'nu']], Ln:1, ap:[], ll:[], ph:[] })));
  poner('2026-12-10 14:30'); S.limpiar(); S.repaso();
  const q3 = ((S.salen('logistica_produccion_tarde')[0]) || {}).p || [];
  chk('3f3. la tarde de ese día se compara con la mañana vacía: el Smart es «entró hoy» y no dice «no hubo aviso»', /SMART 140×190 ×1/.test(q3[3] || '') && !/no hubo aviso/.test(q3[0] || ''), q3);
}

console.log('\n── 2e. El reintento recibe la MISMA foto aunque la fila cambie ──');
{
  const S = servidor(ON);
  poner('2026-12-08 07:00'); S.cargar([stock('2026-12-08'), fila(con({ t:RELOJ.ms }))]);
  let veces = 0;
  S.meta.responder = (b) => (b && b.to === '59173000003' && b.template && /^logistica_produccion(_v2)?$/.test(b.template.name) && ++veces === 1) ? { code:500, body:{ error:{ code:2, message:'pasajero' } } } : null;
  poner('2026-12-08 08:25'); S.repaso();
  const e1 = S.salen('logistica_produccion').filter(x => x.to === '59171000001');
  ponerFila(S, fila(con({ t:RELOJ.ms, lec:900, L:[L1] })));   // en el medio, la cuenta cambia
  poner('2026-12-08 08:31'); S.repaso();
  const a = S.salen('logistica_produccion').filter(x => x.to === '59173000003');
  chk('2e. a Alba le llegó en el reintento lo MISMO que a Ernesto', a.length >= 2 && e1.length === 1 && JSON.stringify(a[a.length - 1].p) === JSON.stringify(e1[0].p), { a:a.map(x => x.p[1]), e:e1.map(x => x.p[1]) });
  chk('2e2. a Ernesto no le llegó dos veces', S.salen('logistica_produccion').filter(x => x.to === '59171000001').length === 1);
}

console.log('\n── 4. Sin la plantilla aprobada; listas largas; 🛑 solo ──');
{
  const S = servidor(ON);
  poner('2026-12-08 07:00');
  const largo = []; for (let i = 0; i < 30; i++) largo.push(['q' + i + '|0', 'PRODUCTO DE PRUEBA NUMERO ' + i + ' 140×190', i + 1, '2026-12-08', '', 'ta']);
  S.cargar([stock('2026-12-08'), fila(con({ t:RELOJ.ms, L:largo, Ln:30, ap:largo.map(e => [e[1], e[2]]) }))]);
  S.meta.responder = (b) => (b && b.template && /^logistica_produccion(_v2)?$/.test(b.template.name)) ? { code:400, body:{ error:{ code:132001, message:'no existe' } } } : null;
  poner('2026-12-08 08:30'); S.repaso();
  const v = S.salen('logistica_pedir_hoy_v2').concat(S.salen('logistica_pedir_hoy')), err = S.hoja().filter(r => /producción \(mañana\)/.test(String(r[3])));
  chk('4a. sin la plantilla aprobada no sale con la de «pedir hoy» (que mandaba a Semana)', v.length === 0, S.salen());
  chk('4b. …y queda anotado en la hoja', err.length >= 1 && err.every(r => !/✅/.test(String(r[7]))), err.map(r => r.slice(3, 9)));
  S.meta.responder = null;
  const S2 = servidor(ON); poner('2026-12-08 07:00');
  S2.cargar([stock('2026-12-08'), fila(con({ t:RELOJ.ms, L:largo, Ln:30, ap:largo.map(e => [e[1], e[2]]) }))]);
  poner('2026-12-08 08:30'); S2.repaso();
  const m2 = S2.salen('logistica_produccion'), txt = llenar(S2, 'logistica_produccion', (m2[0] || {}).p || []);
  chk('4c. con 30 productos: ≤ 1.000 letras y la lista termina en «y N más» (sin cortarse a la mitad)', txt.length <= 1000 && /y \d+ más/.test(((m2[0] || {}).p || [])[1] || ''), txt.length);
  const S3 = servidor(ON); poner('2026-12-08 07:00');
  S3.cargar([stock('2026-12-08'), fila(con({ t:RELOJ.ms, L:[], Ln:0, ap:[], ll:[], nf:[['CARIOCA RIO 140×190', 2]] }))]);
  poner('2026-12-08 08:30'); S3.repaso();
  const m3 = ((S3.salen('logistica_produccion')[0]) || {}).p || [];
  chk('4d. solo un discontinuado que falta: igual sale, con «avisar al cliente»', /🛑 ya no se fabrica y falta \(avisar al cliente\): CARIOCA RIO 140×190 ×2/.test(m3[1] || ''), m3);
}

console.log('\n── 1e. Sin los Excel, a las 10:30 sale igual y lo dice ──');
{
  const S = servidor(ON);
  poner('2026-12-08 07:00');
  S.cargar([stock('2026-12-07'), fila(con({ f:'2026-12-07', h:'19:05', ex:exDe('2026-12-07'), t:RELOJ.ms }))]);
  poner('2026-12-08 10:00'); S.repaso();
  chk('1e. a las 10:00 todavía espera', S.salen('logistica_produccion').length === 0, S.salen());
  poner('2026-12-08 10:35'); S.limpiar(); S.repaso();
  const p = ((S.salen('logistica_produccion')[0]) || {}).p || [];
  chk('1f. a las 10:35 sale con «⚠️ con los datos de las 19:05 del lunes 07/12»', /⚠️ con los datos de las 19:05 del lunes 07\/12/.test(p[0] || ''), p[0]);
  chk('1f2. sin aviso anterior no dice «desde el aviso»', !/desde el aviso/.test(p[0] || ''));
}

console.log('\n── 5. Sábado; el reclamo a la fábrica ──');
{
  const S = servidor(ON);
  poner('2026-12-12 07:00');
  S.cargar([stock('2026-12-12'), fila(con({ f:'2026-12-12', ex:exDe('2026-12-12'), t:RELOJ.ms }))]);
  poner('2026-12-12 08:00'); S.repaso(); S.limpiar();
  poner('2026-12-12 10:30'); S.repaso();
  const t = S.salen('logistica_produccion_tarde');
  chk('5a. el sábado el repaso de la tarde sale a las 10:30, con el corte de las 12:00', t.length === 2 && t[0].p[5] === '12:00', t);
  const rec = { id:'__reclamo_fab__', fecha:'', turno:'', vendedor:'', productos:[], cliente:'🏭', ts:1,
                observaciones:JSON.stringify({ v:1, f:'2026-12-08', h:'08:15', atr:['SOFT · 140X190: faltan 4, tenía que llegar el 03/12 (5 días)'], cero:[] }) };
  const R = servidor(Object.assign({}, ON, { WA_DUENO:'Eduardo:59170000009' }));
  poner('2026-12-08 07:00'); R.cargar([rec, stock('2026-12-08')]);
  poner('2026-12-08 08:20'); R.repaso();
  chk('5b. con los tres Excel de hoy el reclamo a la fábrica sale apenas está la fila (08:20)', R.salen('reclamo_fabrica').length >= 1, R.salen());
  const R2 = servidor(Object.assign({}, ON, { WA_DUENO:'Eduardo:59170000009' }));
  poner('2026-12-08 07:00'); R2.cargar([rec, stock('2026-12-08', true)]);
  poner('2026-12-08 08:20'); R2.repaso();
  chk('5c. con SOLO el de PTF, antes de las 10:00 espera…', R2.salen('reclamo_fabrica').length === 0, R2.salen());
  poner('2026-12-08 10:05'); R2.repaso();
  chk('5d. …y a las 10:00 sale igual', R2.salen('reclamo_fabrica').length >= 1, R2.salen());
}

console.log('\n── 6. Una cuenta hecha con una lectura más vieja no pisa la guardada ──');
{
  const S = servidor(ON);
  poner('2026-12-08 09:00');
  const r1 = S.guardar(fila(con({ lec:5000 })));
  chk('6a. la primera entra', r1.ok, r1);
  const r2 = S.post({ action:'save', pedido:Object.assign(fila(con({ lec:4000, L:[] })), { rev:r1.pedido.rev }) });
  chk('6b. una con lectura MÁS VIEJA: «cuenta_vieja», sin tocar la hoja', !r2.ok && r2.error === 'cuenta_vieja' && JSON.parse(S.leer('__prod_log__').observaciones).L.length === 4, r2);
  const r3 = S.post({ action:'save', pedido:Object.assign(fila({ v:1, f:'2026-12-08', ta:[] }), { rev:r1.pedido.rev }) });
  chk('6c. una de la página de antes (sin `lec`) tampoco pisa (se le contesta «guardado» con la que estaba: ver 7b)', r3.ok && r3.ignorado && JSON.parse(S.leer('__prod_log__').observaciones).L.length === 4, r3);
  const r4 = S.post({ action:'save', pedido:Object.assign(fila(con({ lec:6000, L:[L1] })), { rev:r1.pedido.rev }) });
  chk('6d. una más nueva sí', r4.ok && JSON.parse(S.leer('__prod_log__').observaciones).L.length === 1, r4);
}

console.log('\n── 7. La hoja de verdad, la página de antes, el aviso que no le llegó a nadie y el encabezado ──');
{
  const S = servidor(ON);
  poner('2026-12-08 07:00'); S.cargar([stock('2026-12-08'), fila(con({ t:RELOJ.ms }))]);
  poner('2026-12-08 08:25'); S.repaso();
  /* Sheets convierte «2026-12-08» y «08:25» en fecha y hora: se simula en la fila guardada. */
  const H = S.ctx.SpreadsheetApp.getActiveSpreadsheet().getSheetByName('Producción avisos');
  chk('7a0. el día y la hora se escriben como texto (con «\'»)', H && H._datos[1][0] === "'2026-12-08" && /^'\d\d:\d\d$/.test(H._datos[1][2]), H && H._datos[1].slice(0, 3));
  H._datos[1][0] = new Date('2026-12-08T00:00:00-04:00'); H._datos[1][2] = new Date('1899-12-30T08:25:00-04:00');
  ponerFila(S, fila(con({ t:RELOJ.ms, lec:200, L:[L1, L3], Ln:2 })));
  poner('2026-12-08 14:30'); S.limpiar(); S.repaso();
  const q = ((S.salen('logistica_produccion_tarde')[0]) || {}).p || [];
  chk('7a. con la fecha y la hora convertidas por Sheets, la tarde encuentra la mañana (no dice «no hubo aviso»)', q.length && !/no hubo aviso/.test(q[0]) && /SOMIER ORO 160×190 ×1/.test(q[1]), q);
  chk('7a2. y la mañana no se volvió a hacer: dos fotos', H._datos.length === 3, H._datos.map(r => r[1]));
  /* La página de antes (sin `lec`) contra una fila con `lec`: «guardado», sin tocar nada (no queda en su cola para siempre). */
  const S2 = servidor(ON); poner('2026-12-08 09:00');
  const r1 = S2.guardar(fila(con({ lec:5000 })));
  const r2 = S2.post({ action:'save', pedido:Object.assign(fila({ v:1, f:'2026-12-08', ta:[] }), { rev:r1.pedido.rev }) });
  chk('7b. la página de antes: ok (con la fila que ya estaba) y la hoja no cambia', r2.ok && r2.ignorado && JSON.parse(S2.leer('__prod_log__').observaciones).lec === 5000, r2);
  /* La mañana no le llegó a nadie (Meta sin la plantilla): la tarde no la toma como «el aviso de la mañana». */
  const S3 = servidor(ON); poner('2026-12-08 07:00'); S3.cargar([stock('2026-12-08'), fila(con({ t:RELOJ.ms }))]);
  S3.meta.responder = (b) => (b && b.template && /^logistica_produccion(_v2)?$/.test(b.template.name)) ? { code:400, body:{ error:{ code:132001, message:'no existe' } } } : null;
  poner('2026-12-08 08:25'); S3.repaso(); S3.meta.responder = null;
  poner('2026-12-08 14:30'); S3.limpiar(); S3.repaso();
  const q3 = ((S3.salen('logistica_produccion_tarde')[0]) || {}).p || [];
  chk('7c. una mañana que no le llegó a nadie no cuenta: la tarde dice «no hubo aviso a la mañana» y lista todo', /no hubo aviso a la mañana/.test(q3[0] || '') && /TITANIO ICE 160×190 ×2/.test(q3[2] || ''), q3);
  /* El encabezado más largo posible: datos viejos, la bola de nieve, «sin contar» y lista recortada. */
  const S4 = servidor(ON); poner('2026-12-07 07:00');
  S4.cargar([stock('2026-12-07'), fila(con({ f:'2026-12-07', ex:exDe('2026-12-07'), t:RELOJ.ms }))]);
  poner('2026-12-07 14:30'); S4.repaso();
  ponerFila(S4, fila(con({ f:'2026-12-07', ex:exDe('2026-12-07'), h:'19:05', t:RELOJ.ms, lec:300, sc:12, Ln:999, L:[L1, ['x1|0', 'OTRO PRODUCTO LARGO 200×200', 3, '2026-12-14', '2026-12-10', 'nu']] })));
  poner('2026-12-08 10:35'); S4.limpiar(); S4.repaso();
  const p4 = ((S4.salen('logistica_produccion')[0]) || {}).p || [];
  chk('7d. el encabezado más largo entra en 250 letras sin cortarse («…») y dice lo de sin contar', p4[0] && p4[0].length <= 250 && !/…$/.test(p4[0]) && /desde el aviso de ayer a la tarde/.test(p4[0]) && /12 productos escritos a mano sin contar/.test(p4[0]), p4[0]);
  chk('7d2. ningún dato pasa de 250 letras y el cuerpo ≤ 1.000', p4.every(x => String(x).length <= 250) && llenar(S4, 'logistica_produccion', p4).length <= 1000, p4.map(x => String(x).length));
}

console.log('\n── 8. La prueba (`probarProduccion`): solo al dueño, sin guardar nada ──');
{
  const S = servidor(Object.assign({}, ON, { WA_DUENO:'Eduardo:59170000009, Jefe:59170000008', PANEL_KEY:'clave-equipo', ADMIN_KEY:'clave-admin' }));
  poner('2026-12-08 07:00'); S.cargar([stock('2026-12-08'), fila(con({ t:RELOJ.ms }))]);
  poner('2026-12-08 09:00');
  const r0 = S.post({ action:'probarProduccion', key:'clave-equipo', mandar:1 });
  chk('8a. sin la clave de Administración no hace nada', !r0.ok && r0.error === 'admin' && S.meta.llamadas.length === 0, r0);
  const r1 = S.post({ action:'probarProduccion', key:'clave-equipo', adminKey:'clave-admin' });
  chk('8b. sin «mandar» solo muestra lo que diría', r1.ok && !r1.enviado && r1.params && /TITANIO ICE 200×200/.test(r1.params[1]) && S.meta.llamadas.length === 0, r1);
  const r2 = S.post({ action:'probarProduccion', key:'clave-equipo', adminKey:'clave-admin', mandar:1 });
  const m = S.salen('logistica_produccion');
  chk('8c. con «mandar» le llega SOLO al dueño (el primero de WA_DUENO), no a Ernesto, Alba ni al jefe', r2.ok && r2.enviado && m.length === 1 && m[0].to === '59170000009', { r2, m:m.map(x => x.to) });
  chk('8d. no guarda la foto ni marca la mañana como hecha', !fotos(S).length && !/"pm":"2026-12-08"/.test(S.P.WA_HECHO || ''), { f:fotos(S).length, h:S.P.WA_HECHO });
  S.limpiar(); S.meta.responder = () => ({ code:400, body:{ error:{ code:132001, message:'no existe' } } });
  const r3 = S.post({ action:'probarProduccion', key:'clave-equipo', adminKey:'clave-admin', mandar:1, turno:'pt' });
  chk('8e. con la plantilla sin aprobar dice «sinAprobar» (no sale nada)', r3.ok && !r3.enviado && r3.sinAprobar && r3.plantilla === 'logistica_produccion_tarde', r3);
  S.meta.responder = null; S.limpiar(); poner('2026-12-08 08:30'); S.repaso();
  chk('8f. la mañana de verdad sale igual después a Ernesto y Alba', S.salen('logistica_produccion').length === 2, S.salen());
}

console.log('\n── 9. Las plantillas nuevas (_v2, la «B»): lo de hoy primero, cada producto con su día ──');
{
  const S = servidor(ON); S.meta.v2ok = true;
  poner('2026-12-08 07:00'); S.cargar([stock('2026-12-08'), fila(con({ t:RELOJ.ms, ap:[['ORO ORTOPEDICO 105×190', 2], ['NUEVO ECO FLEX 105×190', 26]] }))]);
  poner('2026-12-08 08:25'); S.repaso();
  const m = S.salen('logistica_produccion_v2'), p = (m[0] || {}).p || [];
  chk('9a. sale la «_v2» a los dos (y no la de antes)', m.length === 2 && S.salen('logistica_produccion').length === 0, S.salen().map(x => x.pl));
  chk('9b. 🟠 pedir HOY con su día de entrega; 🆕 con «(hasta el 11/12)»; corte 16:30', p[1] === '16:30' && /SOMIER ORO 160×190 ×1 \(11\/12\)/.test(p[2]) && /TITANIO ICE 160×190 ×2 \(hasta el 11\/12\)/.test(p[4]), p);
  chk('9c. 🔴 con su día y, si ya se pidió, «ya pedido, atrasado en fábrica»', /TITANIO ICE 200×200 ×1 \(08\/12\)/.test(p[3]) && /ORO ORTOPEDICO 105×190 ×2 \(12\/12, ya pedido, atrasado en fábrica\)/.test(p[3]), p[3]);
  chk('9d. cabe (≤ 1.000 letras) y ningún dato pasa de 250', llenar(S, 'logistica_produccion_v2', p).length <= 1000 && p.every(x => x.length <= 250), llenar(S, 'logistica_produccion_v2', p).length);
  ponerFila(S, fila(con({ h:'14:10', t:RELOJ.ms, lec:200, L:[L1, L3, ['p7|0', 'CLOUD 140×190', 1, '2026-12-18', '2026-12-15', 'nu']], Ln:3, ph:[['SOMIER ORO 160×190', 1]] })));
  poner('2026-12-08 14:30'); S.limpiar(); S.repaso();
  const q = ((S.salen('logistica_produccion_tarde_v2')[0]) || {}).p || [];
  chk('9e. la tarde «_v2»: vencen hoy · ya no llegan (con su día) · próximos días · entraron · resuelto · pedido hoy · arranca', q.length === 9 && /TITANIO ICE 200×200 ×1 \(08\/12\)/.test(q[3]) && /ORO ORTOPEDICO 105×190 ×2/.test(q[3]) && /CLOUD 140×190 ×1/.test(q[5]) && /SOMIER ORO 160×190 ×1/.test(q[6]) && /SOMIER ORO 160×190 ×1/.test(q[7]) && q[8] === 'el miércoles 09/12', q);
  chk('9f. cabe (≤ 1.000 letras)', llenar(S, 'logistica_produccion_tarde_v2', q).length <= 1000, llenar(S, 'logistica_produccion_tarde_v2', q).length);
  const pl = S.ctx.WA_PLANTILLAS.filter(x => /^logistica_produccion(_tarde)?_v2$/.test(x.n));
  chk('9g. las dos «_v2» están en WA_PLANTILLAS (crearPlantillasWhatsApp las pide) con 7 datos y su ejemplo', pl.length === 2 && pl.every(x => { const n = (x.t.match(/\{\{\d+\}\}/g) || []).length; return n === (/tarde/.test(x.n) ? 9 : 7) && x.e.length === n; }));
  /* La prueba (`probarProduccion`) también prueba la «_v2» primero. */
  const S2 = servidor(Object.assign({}, ON, { WA_DUENO:'Eduardo:59170000009' })); S2.meta.v2ok = true;
  poner('2026-12-08 07:00'); S2.cargar([stock('2026-12-08'), fila(con({ t:RELOJ.ms }))]);
  const r = S2.post({ action:'probarProduccion', mandar:1 });
  chk('9h. la prueba manda la «_v2» si está aprobada', r.enviado && r.plantilla === 'logistica_produccion_v2', r);
}
console.log('\n' + PASS + ' bien · ' + FAIL + ' mal'); process.exit(FAIL ? 1 : 0);
