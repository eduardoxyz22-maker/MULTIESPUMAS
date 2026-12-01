/* 📩 (30/11) EL AVISO INTERNO QUE META NO ENTREGA (#131049) SALE COMO TEXTO. El 29/11 Meta aceptó el cierre del día y a las 21:20 avisó
   #131049 a los tres de WA_DUENO. Ahora: el texto de cada aviso interno queda en la caché al mandarlo y, con el #131049, sale una vez como
   mensaje común. A un cliente nunca. Y la v4 (reporte interno) se usa solo con WA_CDV4=1, con la v3 de respaldo. Datos SINTÉTICOS.
   Se corre:  node tests/test_wa_reenvio131.js   (GS=<otro .gs>) */
const fs = require('fs'), vm = require('vm'), path = require('path');
const { chromium } = require('/opt/node22/lib/node_modules/playwright');
const GS = process.env.GS || path.resolve('google-apps-script.gs');
const PEDIDOS = process.env.PEDIDOS || path.resolve(__dirname, '..', 'pedidos.html');
let PASS = 0, FAIL = 0;
const chk = (l, c, e) => { c ? PASS++ : FAIL++; console.log((c ? '✓' : '✗'), l, e != null ? ('· ' + (typeof e === 'string' ? e : JSON.stringify(e)).slice(0, 700)) : ''); };
const seccion = (t, fn) => { console.log('\n── ' + t + ' ──'); try { fn(); } catch (e) { chk('la sección corre sin reventar', false, String((e && e.stack) || e).split('\n').slice(0, 3).join(' | ')); } };

/* ── El servidor de mentira (como test_wa_jueves.js), con Meta, Kommo y Claude de mentira ── */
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
const RELOJ = { ms: 0 };
const poner = (txt) => { RELOJ.ms = Date.parse(txt.replace(' ', 'T') + ':00-04:00'); };
const SEG = (txt) => Math.floor(Date.parse(txt.replace(' ', 'T') + ':00-04:00') / 1000);
class FakeDate extends Date {
  constructor(...a) { if (a.length) super(...a); else super(RELOJ.ms); }
  static now() { return RELOJ.ms; }
}
const SRC = fs.readFileSync(GS, 'utf8');
function servidor(props, op) {
  op = op || {};
  const sh = hacerPlanilla([HDR]), hojas = {}, P = Object.assign({}, props || {});
  const meta = { llamadas: [], responder: null, n: 0 };
  const kommo = { leads: [], eventos: [], usuarios: [], resp: {}, llamadas: [], falla: false };
  const claude = { llamadas: [], responder: null };
  const candado = { pedidos: 0 };
  const triggers = [];
  const q = (url, k) => { const m = url.match(new RegExp('[?&]' + k.replace(/[\[\]]/g, '\\$&') + '=([^&]*)')); return m ? decodeURIComponent(m[1]) : null; };
  const res = (code, body) => ({ getResponseCode: () => code, getContentText: () => (body == null ? '' : JSON.stringify(body)) });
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
        if (kommo.falla) return res(500, {});
        const camino = url.split('/api/v4')[1] || '';
        if (/^\/events/.test(camino)) {
          if (/filter\[entity/.test(url)) return res(204);   // como Kommo de verdad con los mensajes de chat (§4ng)
          const tipo = q(url, 'filter[type]'), de = Number(q(url, 'filter[created_at][from]')) || 0, a = Number(q(url, 'filter[created_at][to]')) || 9e12;
          const lim = Math.min(100, Number(q(url, 'limit')) || 50), pg = Number(q(url, 'page')) || 1;
          const todos = kommo.eventos.filter(e => e.type === tipo && e.created_at >= de && e.created_at <= a).sort((x, y) => y.created_at - x.created_at);
          const L = todos.slice((pg - 1) * lim, pg * lim);
          if (!L.length) return res(204);
          return res(200, { _embedded: { events: L }, _links: todos.length > pg * lim ? { next: { href: 'siguiente' } } : {} });
        }
        if (/^\/users/.test(camino)) return res(200, { _embedded: { users: kommo.usuarios } });
        if (/^\/leads/.test(camino) && /filter\[id\]\[\]=/.test(url)) {
          const ids = (url.match(/filter\[id\]\[\]=([^&]*)/g) || []).map(s => decodeURIComponent(s.split('=')[1]));
          return res(200, { _embedded: { leads: ids.map(id => ({ id: Number(id), responsible_user_id: kommo.resp[id] || 0, status_id: 1 })) } });
        }
        if (/^\/leads/.test(camino)) {
          const de = Number(q(url, 'filter[created_at][from]')) || 0, a = Number(q(url, 'filter[created_at][to]')) || 9e12, lim = Number(q(url, 'limit')) || 50, pg = Number(q(url, 'page')) || 1;
          const L = kommo.leads.filter(x => x.created_at >= de && x.created_at <= a).slice((pg - 1) * lim, pg * lim);
          return L.length ? res(200, { _embedded: { leads: L } }) : res(204);
        }
        return res(404, {});
      }
      if (/api\.anthropic\.com/.test(url)) {
        const body = o.payload ? JSON.parse(o.payload) : null; claude.llamadas.push({ url, o, body });
        const r = claude.responder ? claude.responder(body, claude.llamadas.length) : null;
        return res(r ? r.code : 200, r ? r.body : { content: [{ type: 'text', text: 'Tenés 2 entregas hoy.' }], stop_reason: 'end_turn', usage: { input_tokens: 900, output_tokens: 40 }, model: 'claude-opus-5-5' });
      }
      const body = o.payload ? JSON.parse(o.payload) : null; meta.llamadas.push({ url, o, body });
      const r = meta.responder ? meta.responder(body, meta.llamadas.length) : null;
      return res(r ? r.code : 200, r ? (r.body || {}) : { messages: [{ id: 'wamid.' + (++meta.n) }] });
    } },
    LockService: { getScriptLock: () => ({ waitLock() { candado.pedidos++; if (op.sinCandado) throw new Error('candado ocupado'); }, releaseLock() {}, tryLock() { candado.pedidos++; return !op.sinCandado; } }) },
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
  vm.runInContext(SRC + (op.extra || ''), ctx);
  const post = (b) => JSON.parse(ctx.doPost({ postData: { contents: JSON.stringify(b) }, parameter: {} })._t);
  const cargar = (lista) => { lista.forEach(p => sh._datos.push(ctx.recToRow(p))); };
  const lista = () => sh._datos.slice(1).map(f => ctx.rowToRec_(f));
  const hoja = () => (hojas['Bot WhatsApp'] ? hojas['Bot WhatsApp']._datos.slice(1) : []);
  const salen = (pl) => meta.llamadas.filter(c => c.body && c.body.template && (!pl || c.body.template.name === pl))
                                    .map(c => ({ to: c.body.to, pl: c.body.template.name, p: c.body.template.components[0].parameters.map(x => x.text) }));
  const limpiar = () => { meta.llamadas.length = 0; kommo.llamadas.length = 0; claude.llamadas.length = 0; };
  return { ctx, sh, P, meta, kommo, claude, candado, triggers, post, cargar, lista, hoja, salen, limpiar, repaso: () => ctx.waRepaso() };
}

/* ── Los datos (martes 10/11/2026) ── */
const HOY = '2026-11-10';
const TS = (f, h) => Date.parse(f + 'T' + (h || '11:00') + ':00-04:00');
const DOC = (n) => [{ desc: 'COLCHON TITANIO', medida: '140x190', cant: 1, precio: 3000, fdoc: 'F', fdocn: String(n) }];
const P = (id, vend, o) => Object.assign({ id, oc: '11-' + id, vendedor: vend, cliente: 'CLIENTE ' + String(id).toUpperCase(), fecha: '2026-11-12', turno: 'AM',
  celular: '70000000', zona: 'Norte', direccion: 'Calle 1', maps: '', productos: [{ desc: 'COLCHON TITANIO', medida: '140x190', cant: 1, precio: 3000 }],
  saldo: 0, acuenta: 0, pagado: false, metodoPago: '', observaciones: '', estado: '', entregado: false, vehiculo: '', chofer: '', nota: '',
  ts: TS('2026-10-20'), nroDia: 0, fotos: [], rev: 1 }, o || {});
const AVISOS = { v: 1, a: [
  { id: 'av1', k: 'x', pid: 'c1', vend: 'Carola Chávez', cli: 'CLIENTE C1', txt: 'la foto dice Bs 1.000 y está anotado Bs 1.500', ks: ['monto'] },
  { id: 'av2', k: 'y', pid: 'c2', vend: 'Carola Chavez', cli: 'CLIENTE C2', txt: 'otra cosa', ks: ['monto'], ok: 1762800000000 },          // corregido: no
  { id: 'av3', k: 'z', pid: 'c5', vend: 'Carola Chavez', cli: 'CLIENTE C5', txt: 'la foto es del 03/11', ks: ['dia'] },                     // solo la fecha
  { id: 'av4', k: 'w', pid: 'c6', vend: 'Carola Chavez', cli: 'CLIENTE C6', txt: 'algo', qt: 1762800000000 },                                // quitado: no
  { id: 'av5', k: 'v', pid: 'm1', vend: 'Mauricio Merida', cli: 'CLIENTE M', txt: 'la foto es del 02/11 · la foto es del 03/11' },      // de otro, solo fecha por texto
  { id: 'av6', k: 'u', pid: 'c1', vend: 'Carola Chavez', cli: 'CLIENTE OCTUBRE', f: '2026-10-20', txt: 'la foto dice Bs 450', ks: ['monto'] }   // 🗓️ (17/11) de un pago de OCTUBRE: no sale
] };
const PRY = { v: 1, d: { '2026-11-09': { h: '17:10', dt: 7, dr: 17, v: 250000, p: 990000, b: {} }, '2026-11-10': { h: '17:05', dt: 8, dr: 16, v: 287400, p: 1020000, b: { suena: [60000, 220000, 'r'], heaven: [227400, 800000, 'c'] } } } };
const SISTEMA = (id, obs, o) => P(id, '', Object.assign({ oc: '', cliente: 'FILA DEL SISTEMA', fecha: '', turno: '', productos: [], observaciones: obs, ts: TS(HOY, '09:00') }, o || {}));
const FIX = [
  // Carola: 8 entregas de hoy sin ✅ (7 de mañana, 1 de tarde), una ya ✅, una venta de tienda y un borrador
  P('c1', 'Carola Chavez', { oc: '11-101', fecha: HOY, nroDia: 1, saldo: 1500, ts: TS('2026-11-03') }),
  P('c2', 'Carola Chavez', { oc: '11-102', fecha: HOY, nroDia: 2, saldo: 1950, ts: TS('2026-11-03'), productos: DOC(4512) }),
  P('c3', 'Carola Chavez', { oc: 'ATC 11-005', fecha: HOY, nroDia: 3, saldo: 300 }),
  P('c4', 'Carola Chavez', { oc: '11-104', fecha: HOY, nroDia: 4, ts: TS('2026-11-04'), productos: [{ desc: 'SOMIER ORO', medida: '140x190', cant: 1, precio: 2000, fdoc: 'R' }] }),
  P('c5', 'Carola Chavez', { oc: '11-105', fecha: HOY, nroDia: 5 }),
  P('c6', 'Carola Chavez', { oc: '11-106', fecha: HOY, nroDia: 6 }),
  P('c7', 'Carola Chavez', { oc: '11-107', fecha: HOY, nroDia: 7 }),
  P('c8', 'Carola Chavez', { oc: '11-108', fecha: HOY, nroDia: 1, turno: 'PM' }),
  P('c9', 'Carola Chavez', { oc: '11-109', fecha: HOY, nroDia: 8, entregado: true, saldo: 999 }),
  P('ct', 'Carola Chavez', { oc: '11-110', fecha: '', turno: '', zona: 'Tienda', direccion: 'Salió de tienda', ts: TS('2026-11-05') }),
  P('kommo-555', 'Carola Chavez', { oc: '', fecha: '', estado: 'Borrador Kommo', ts: TS('2026-11-09'), saldo: 5000 }),
  // (17/11) solo entregadas: la factura se pide recién con la entrega hecha. c1 y c4 son de HOY sin ✅ (todavía no); estas dos ya salieron el sábado
  P('cv1', 'Carola Chavez', { oc: '11-111', fecha: '2026-11-07', entregado: true, ts: TS('2026-11-03') }),
  P('cv4', 'Carola Chavez', { oc: '11-114', fecha: '2026-11-07', ts: TS('2026-11-04'), productos: [{ desc: 'SOMIER ORO', medida: '140x190', cant: 1, precio: 2000, fdoc: 'R' }] }),
  // Maria: una venta sin factura (y una de hoy CON factura, del cierre)
  P('m1', 'Maria Flores', { oc: '11-201', ts: TS('2026-11-06'), fecha: '2026-11-09' }),   // (17/11) solo entregadas: salió ayer
  // Mirian: lo de hoy ya entregado → nada que avisarle
  P('mi1', 'Mirian Salazar', { oc: '11-401', fecha: HOY, entregado: true }),
  // Eduardo: tiene entrega hoy, pero no recibe el buen día (y en el cierre cuenta como entrega)
  P('e1', 'Eduardo Añez', { oc: '11-501', fecha: HOY, nroDia: 9, saldo: 700 }),
  // Lo cargado HOY (el cierre): todo con factura, así no cambia el buen día
  P('s1', 'Carola Chavez', { oc: '11-301', ts: TS(HOY, '10:00'), saldo: 2000, metodoPago: '~Efectivo 1000 @2026-11-10 #1', productos: DOC(1) }),
  P('s2', 'Isabel Robledo', { oc: '11-302', ts: TS(HOY, '10:30'), saldo: 1500, acuenta: 500, metodoPago: 'Efectivo %IMG1', productos: DOC(2) }),
  P('s3', 'Mauricio Merida', { oc: '11-303', ts: TS(HOY, '11:00'), saldo: 0, pagado: true, metodoPago: '~QR Ganadero 800 @2026-11-10 #2 + Efectivo 1200 @2026-11-10 #3 + ^Efectivo 50 @2026-11-10 #4', productos: DOC(3) }),
  P('s4', 'Juan Pablo Paredes', { oc: '11-304', ts: TS(HOY, '12:00'), saldo: 4500, productos: DOC(4) }),
  P('s5', 'Mirian Salazar', { oc: '11-305', ts: TS(HOY, '13:00'), saldo: 1000, productos: DOC(5) }),
  P('s6', 'Maria Flores', { oc: '11-306', ts: TS(HOY, '14:00'), saldo: 700, productos: DOC(6) }),
  P('s7', 'Pedro Nuevo', { oc: '11-307', ts: TS(HOY, '15:00'), saldo: 300, productos: DOC(7) }),
  // Lo cargado hoy que NO es una venta del equipo
  P('x1', 'Eduardo Añez', { oc: '11-311', ts: TS(HOY), saldo: 9000 }),
  P('x2', 'ROHO', { oc: '11-312', ts: TS(HOY), saldo: 9000 }),
  P('x3', 'ALBA', { oc: '11-313', ts: TS(HOY), saldo: 9000 }),
  P('x4', 'Carola Chavez', { oc: 'ATC 11-010', fecha: '', ts: TS(HOY), saldo: 9000 }),
  P('x5', 'Carola Chavez', { oc: 'RPT 11-003', fecha: '', ts: TS(HOY), saldo: 9000 }),
  P('kommo-777', 'Carola Chavez', { oc: '', fecha: '', estado: 'Borrador Kommo', ts: TS(HOY), saldo: 9000 }),
  P('x8', 'Carola Chavez', { oc: '11-318', ts: TS('2026-11-09'), saldo: 9000, productos: DOC(8) }),   // de ayer
  // Solo para comparar las cuentas con la página (de octubre: no cambian ningún mensaje): la «PAGADA sin monto» y montos con coma
  P('pz', 'Maria Flores', { oc: '10-901', ts: TS('2026-10-25'), pagado: true, metodoPago: 'QR BISA %IMG9' }),
  P('pm', 'Isabel Robledo', { oc: '10-902', ts: TS('2026-10-25'), pagado: true, metodoPago: '~Efectivo 1.500,50 @2026-10-25 #9 + QR BISA 499,50 @2026-10-26 #10 · REGISTRADO' }),
  P('pa', 'Carola Chavez', { oc: '10-903', ts: TS('2026-10-25'), saldo: 1200, acuenta: 800, metodoPago: 'Tarjeta %IMG7 + ^ 60' }),
  SISTEMA('__stock__', '{}', { saldo: 9000 }),
  SISTEMA('__ret_1__', '', { vendedor: 'Carola Chavez', acuenta: 9000, zona: 'FACTURADO' }),
  SISTEMA('__avisos_conta__', JSON.stringify(AVISOS)),
  SISTEMA('__pry_hist__', JSON.stringify(PRY))
];
/* Kommo: Carola (11), Maria (12), Isabel (13), Mirian (14), con «Nombre - Sucursal» como en Kommo de verdad. */
function kommoLleno(S) {
  S.kommo.usuarios = [{ id: 11, name: 'Carola Chávez - Tienda Banzer' }, { id: 12, name: 'Maria Flores - Buenos Aires' }, { id: 13, name: 'Isabel Robledo - Central' }, { id: 14, name: 'Mirian Salazar - Mia Plaza' }];
  S.kommo.resp = { 9001: 11, 9002: 11, 9003: 11, 9004: 11, 9005: 13, 9006: 12, 9007: 12 };
  const E = (type, lead, cuando, by, ent) => ({ type, entity_type: ent || 'lead', entity_id: lead, created_at: SEG(cuando), created_by: by || 0 });
  S.kommo.eventos = [
    E('incoming_chat_message', 9001, '2026-11-10 07:55'),                                                       // Carola, sin responder
    E('incoming_chat_message', 9002, '2026-11-09 21:40'), E('outgoing_chat_message', 9002, '2026-11-09 21:41', 0),   // solo el bot → sin responder
    E('incoming_chat_message', 9003, '2026-11-09 20:00'), E('outgoing_chat_message', 9003, '2026-11-09 20:30', 11),  // contestó Carola
    E('incoming_chat_message', 9004, '2026-11-07 10:00'),                                                       // fuera de las 48 h
    E('incoming_chat_message', 9005, '2026-11-10 06:00'),                                                       // Isabel
    E('incoming_chat_message', 9006, '2026-11-10 21:00'),                                                       // Maria, a la noche
    E('incoming_chat_message', 9007, '2026-11-10 07:00'), E('outgoing_chat_message', 9007, '2026-11-10 07:00', 12),  // contestó en el mismo segundo
    E('incoming_chat_message', 9008, '2026-11-10 07:30', 0, 'contact')                                          // de un contacto: no cuenta
  ];
  for (let i = 0; i < 120; i++) S.kommo.eventos.push(E('outgoing_chat_message', 8000 + i, '2026-11-09 12:' + String(i % 60).padStart(2, '0'), 0));   // ruido: 2 páginas
  for (let i = 0; i < 31; i++) S.kommo.leads.push({ id: 7000 + i, created_at: SEG('2026-11-10 08:00') + i * 1200 });
}
const ON = { WA_ACTIVO: '1', WA_TOKEN: 'tok-de-mentira', WA_PHONE_ID: '1234567890', WA_LOGISTICA: 'Ernesto:59171000001', WA_DUENO: 'Eduardo:59177000007', KOMMO_TOKEN: 'k-de-mentira',
  WA_VENDEDORAS: 'Carola Chavez:70000001, Maria:70000002, Eduardo:70000009, ROHO:70000008, ALBA:70000007, Isabel Robledo:70000003, Mirian Salazar:70000004' };
const lleno = (props, op) => { const S = servidor(Object.assign({}, ON, props || {}), op); S.cargar(FIX); kommoLleno(S); return S; };


const cacheDe = (S) => { const C = {}; S.ctx.CacheService = { getScriptCache: () => ({ get: (k) => C[k] != null ? C[k] : null, put: (k, v) => { C[k] = String(v); }, putAll() {}, remove: (k) => { delete C[k]; }, removeAll() {} }) }; return C; };
const aviso = (S, w, cod) => S.ctx.doPost({ parameter: { wa: 'clave-hook' }, postData: { contents: JSON.stringify({ entry: [{ changes: [{ field: 'messages', value: { metadata: { phone_number_id: '1234567890' },
  statuses: [{ id: w, status: 'failed', timestamp: String(Math.floor(RELOJ.ms / 1000)), recipient_id: '59177000007', errors: [{ code: cod, title: 'This message was not delivered to maintain healthy ecosystem engagement.' }] }] } }] }] }) } });
const textos = (S) => S.meta.llamadas.filter(c => c.body && c.body.type === 'text');
(async () => {
  seccion('1. El cierre que Meta frena con #131049 sale como texto, una vez', () => {
    const S = lleno({ WA_HOOK_KEY: 'clave-hook', WA_CD_V4: '0' }); cacheDe(S);
    poner(HOY + ' 21:20'); S.repaso();
    const f = S.hoja().find(x => x[3] === 'Dueño: cierre del día');
    const w = f && f[8];
    chk('1a el cierre sale con la v3 y queda su wamid', !!w && S.salen('cierre_del_dia_v3').length === 1, { w });
    S.limpiar(); poner(HOY + ' 21:21'); aviso(S, w, 131049);
    const t = textos(S);
    chk('1b llega el #131049: sale UN texto al mismo número con el cierre', t.length === 1 && t[0].body.to === '59177000007' && /Cierre del día/.test(t[0].body.text.body) && /Meta no dejó/.test(t[0].body.text.body), t.map(x => x.body.text.body.slice(0, 80)));
    chk('1c queda anotado en la hoja', S.hoja().some(x => x[3] === 'Reenvío como texto (#131049)' && /enviado/.test(x[7])));
    S.limpiar(); aviso(S, w, 131049);
    chk('1d Meta repite el aviso: no sale otro', textos(S).length === 0);
  });
  seccion('2. Otro error, o un mensaje a un cliente: no se reenvía', () => {
    const S = lleno({ WA_HOOK_KEY: 'clave-hook', WA_CD_V4: '0' }); cacheDe(S);
    poner(HOY + ' 21:20'); S.repaso();
    const w = (S.hoja().find(x => x[3] === 'Dueño: cierre del día') || [])[8];
    S.limpiar(); aviso(S, w, 131026);
    chk('2a con #131026 no sale texto', textos(S).length === 0);
    /* a un cliente: se manda una confirmación y se mira que su texto NO quedó guardado para reenviar */
    const C2 = cacheDe(S); poner(HOY + ' 10:00');
    poner(HOY + ' 10:05'); S.repaso();
    const wc = (S.hoja().find(x => /^Pedir la ubicación/.test(String(x[3])) && /enviado/.test(x[7])) || [])[8];
    S.limpiar(); if (wc) aviso(S, wc, 131049);
    chk('2b un mensaje a un cliente (pedir la ubicación) con #131049 no se reenvía (ni se guarda su texto)', !!wc && textos(S).length === 0 && !C2['wa_re|' + wc], { wc });
  });
  seccion('3. La v4 de entrada (12-01-a), con la v3 de respaldo; WA_CD_V4 = 0 vuelve a la v3', () => {
    const S = lleno({ WA_CD_V4: '1' }); cacheDe(S);
    poner(HOY + ' 21:20'); S.repaso();
    chk('3a con WA_CD_V4 sale cierre_del_dia_v4 con 9 datos', S.salen('cierre_del_dia_v4').length === 1 && S.salen('cierre_del_dia_v4')[0].p.length === 9, S.salen().map(x => x.pl));
    const T = lleno({ WA_CD_V4: '1' }); cacheDe(T);
    T.meta.responder = (b) => (b && b.template && b.template.name === 'cierre_del_dia_v4') ? { code: 404, body: { error: { code: 132001, message: 'Template name does not exist' } } } : null;
    poner(HOY + ' 21:20'); T.repaso();
    chk('3b si Meta no tiene la v4, sale la v3', T.salen('cierre_del_dia_v3').length === 1, T.salen().map(x => x.pl));
    const U = lleno({ WA_CD_V4: '0' }); cacheDe(U); poner(HOY + ' 21:20'); U.repaso();
    const U0 = lleno(); cacheDe(U0); poner(HOY + ' 21:20'); U0.repaso();
    chk('3c0 sin la propiedad sale la v4 sola', U0.salen('cierre_del_dia_v4').length === 1 && U0.salen('cierre_del_dia_v3').length === 0, U0.salen().map(x => x.pl));
    chk('3c con WA_CD_V4 = 0, la v3 como antes', U.salen('cierre_del_dia_v3').length === 1 && U.salen('cierre_del_dia_v4').length === 0);
    chk('3d la v4 está en WA_PLANTILLAS con 9 datos de ejemplo', (() => { const p = Array.from(U.ctx.WA_PLANTILLAS).find(x => x.n === 'cierre_del_dia_v4'); return !!p && p.e.length === 9 && /\{\{9\}\}/.test(p.t); })());
  });
  seccion('4. Las «_v2» de reporte interno de entrada (12-01-a); WA_UTIL_V2 = 0 vuelve a las de siempre', () => {
    const tipos = (S) => S.ctx.WA_TIPOS;
    const U = lleno({ WA_UTIL_V2: '0' }); cacheDe(U);
    const cfg = U.ctx.waConfig_(), B = U.ctx.waBo_(Date.parse('2026-12-01T10:05:00-04:00'));
    const arm = (S, k) => { const T = tipos(S)[k]; return T; };
    chk('4a cm, ph, al, alv y vb tienen su «_v2» en WA_PLANTILLAS con los mismos datos que la de siempre',
      ['cm', 'ph', 'al', 'alv', 'vb'].every(k => { const T = arm(U, k), P = Array.from(U.ctx.WA_PLANTILLAS); const a = P.find(x => x.n === T.plantilla), b = P.find(x => x.n === T.util);
        const n = t => (t.match(/\{\{\d+\}\}/g) || []).length; return !!a && !!b && n(a.t) === n(b.t) && JSON.stringify(a.bt || null) === JSON.stringify(b.bt || null); }));
    /* el vigía de leads (al) a las 14:10 de un martes: se fuerza con su mensaje directo */
    const enviar = (S) => { S.limpiar(); const m = { k: 'al', a: 'Eduardo', n: 0, ld: { t: Date.now(), n: 1, n7: 23 } };
      const a = S.ctx.waArmar_ ? S.ctx.waArmar_(m, {}, S.ctx.waConfig_(), S.ctx.waBo_(Date.now())) : null; return a; };
    poner(HOY + ' 14:10');
    const a0 = enviar(U);
    const V = lleno(); cacheDe(V);
    const a1 = enviar(V);
    chk('4b con WA_UTIL_V2 = 0 sale la de siempre; sin la propiedad la «_v2», con la de siempre de respaldo',
      a0 && a0.plantilla === 'alerta_leads' && a1 && a1.plantilla === 'alerta_leads_v2' && JSON.stringify(a1.alts) === JSON.stringify([['alerta_leads', 4]]), { a0: a0 && a0.plantilla, a1: a1 && a1.plantilla, alts: a1 && a1.alts });
  });
  console.log('\n' + PASS + ' bien · ' + FAIL + ' mal');
  process.exit(FAIL ? 1 : 0);
})();
