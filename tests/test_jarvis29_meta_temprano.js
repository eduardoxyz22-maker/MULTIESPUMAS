/* (29/11, Jarvis #23) EL ACUSE TEMPRANO DE META. El bot manda el lote entero y anota las filas al FINAL (waAnotar_): si Meta avisa
   «leído» o «falló» de un mensaje mientras el bot todavía manda el resto, la fila de ese mensaje todavía no existe. Antes: el «leído» se
   perdía y el «falló» quedaba en una fila aparte «Aviso de Meta» (la del mensaje decía «enviado»). Ahora se guarda por su wamid (caché)
   y waAnotar_ lo pasa a la fila. Meta de mentira, datos INVENTADOS (el arnés es el de test_wa_bot.js).  Se corre: node tests/test_jarvis29_meta_temprano.js · GS=… */
const fs = require('fs'), vm = require('vm'), path = require('path');
const GS = process.env.GS || path.resolve('google-apps-script.gs');
let PASS = 0, FAIL = 0;
const chk = (l, c, e) => { c ? PASS++ : FAIL++; console.log((c ? '✓' : '✗'), l, e != null ? ('· ' + (typeof e === 'string' ? e : JSON.stringify(e)).slice(0, 400)) : ''); };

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
      setValue: (v) => { if (!datos[fila - 1]) datos[fila - 1] = []; datos[fila - 1][col - 1] = v; },
      getValues: () => { const out = []; for (let i = 0; i < (nFilas || 1); i++) { const f = datos[fila - 1 + i] || [], r = []; for (let j = 0; j < (nCols || 1); j++) r.push(f[col - 1 + j]); out.push(r); } return out; },
      setValues: (v) => { for (let i = 0; i < v.length; i++) { const r = datos[fila - 1 + i] || (datos[fila - 1 + i] = []); for (let j = 0; j < v[i].length; j++) r[col - 1 + j] = v[i][j]; } },
      setFontWeight: () => {}, setNumberFormat: () => {}
    })
  };
}
/* El reloj: hora de Bolivia (UTC−4) escrita como '2026-10-14 10:00'. */
const RELOJ = { ms: 0 };
const poner = (txt) => { RELOJ.ms = Date.parse(txt.replace(' ', 'T') + ':00-04:00'); };
const pasar = (min) => { RELOJ.ms += min * 60000; };
class FakeDate extends Date {
  constructor(...a) { if (a.length) super(...a); else super(RELOJ.ms); }
  static now() { return RELOJ.ms; }
}

/* Meta de mentira: anota cada pedido y contesta lo que diga `meta.responder` (por defecto, 200 con un id). */
function servidor(props) {
  const sh = hacerPlanilla([HDR]), hojas = {}, P = Object.assign({}, props || {});
  const meta = { llamadas: [], responder: null, n: 0 };
  const triggers = [];
  const ctx = {
    console, Date: FakeDate, JSON, Math, Number, String, Array, Object, RegExp, encodeURIComponent,
    SpreadsheetApp: { getActiveSpreadsheet: () => ({
      getSheetByName: (n) => n === 'Pedidos' ? sh : (hojas[n] || null),
      insertSheet: (n) => (hojas[n] = hacerPlanilla([])) }) },
    PropertiesService: { getScriptProperties: () => ({ getProperty: (k) => P[k] != null ? P[k] : null, setProperty: (k, v) => { P[k] = String(v); },
      deleteProperty: (k) => { delete P[k]; }, setProperties: (o) => Object.assign(P, o) }) },
    UrlFetchApp: { fetch: (url, o) => {
      const body = o.payload ? JSON.parse(o.payload) : null; meta.llamadas.push({ url, o, body });
      const r = meta.responder ? meta.responder(body, meta.llamadas.length) : null;
      const code = r ? r.code : 200, txt = r ? JSON.stringify(r.body || {}) : JSON.stringify({ messages: [{ id: 'wamid.' + (++meta.n) }] });
      return { getResponseCode: () => code, getContentText: () => txt };
    } },
    LockService: { getScriptLock: () => ({ waitLock() {}, releaseLock() {}, tryLock() { return true; } }) },
    CacheService: { getScriptCache: () => ({ get: () => null, put() {}, putAll() {}, remove() {}, removeAll() {} }) },
    ContentService: { MimeType: { JSON: 'json' }, createTextOutput: (t) => ({ _t: t, setMimeType() { return this; } }) },
    DriveApp: {}, Utilities: { formatDate: (d) => String(d) },
    Session: { getScriptTimeZone: () => 'America/La_Paz', getTemporaryActiveUserKey: () => 'ABCDEFGH' },
    Logger: { log() {} },
    ScriptApp: {
      newTrigger: (fn) => ({ timeBased: () => ({ after: (ms) => ({ create: () => { const t = { fn, tipo: 'after', ms, getHandlerFunction: () => fn }; triggers.push(t); return t; } }),
                                                 everyMinutes: (n) => ({ create: () => { const t = { fn, tipo: 'every', n, getHandlerFunction: () => fn }; triggers.push(t); return t; } }),
                                                 everyDays: () => ({ atHour: () => ({ create: () => { const t = { fn, tipo: 'daily', getHandlerFunction: () => fn }; triggers.push(t); return t; } }) }) }) }),
      getProjectTriggers: () => triggers.slice(),
      deleteTrigger: (t) => { const i = triggers.indexOf(t); if (i >= 0) triggers.splice(i, 1); }
    }
  };
  ctx.globalThis = ctx; vm.createContext(ctx);
  vm.runInContext(fs.readFileSync(GS, 'utf8'), ctx);
  const post = (b) => JSON.parse(ctx.doPost({ postData: { contents: JSON.stringify(b) }, parameter: {} })._t);
  const guardar = (rec) => { const r = post({ action: 'save', pedido: rec }); if (r.ok) rec.rev = r.pedido.rev; return r; };
  const leer = (id) => ctx.rowToRec_(sh._datos.find(f => f[0] === id));
  const hoja = () => (hojas['Bot WhatsApp'] ? hojas['Bot WhatsApp']._datos.slice(1) : []);
  const salen = () => meta.llamadas.filter(c => c.body && c.body.template).map(c => ({ to: c.body.to, pl: c.body.template.name.replace(/_v2$/, ''), v2: /_v2$/.test(c.body.template.name), p: c.body.template.components[0].parameters.map(x => x.text) }));
  const limpiar = () => { meta.llamadas.length = 0; };
  return { ctx, sh, P, meta, triggers, post, guardar, leer, hoja, salen, limpiar, repaso: () => ctx.waRepaso() };
}
const ON = { WA_ACTIVO: '1', WA_TOKEN: 'tok-de-mentira', WA_PHONE_ID: '1234567890', WA_LOGISTICA: 'Ernesto:59171000001, David:59172000002' };
let nId = 0;
function ped(o) {
  return Object.assign({ id: 'p' + (++nId), fecha: '2026-10-15', oc: '10-0' + (40 + nId), vendedor: 'Carola Chavez', cliente: 'JUAN CARLOS ROCA',
    productos: [{ desc: 'TITANIO LATEX', medida: '140x190', codigo: 'CH1', cant: 1, precio: 3200 }], celular: '70111222', turno: 'PM',
    /* 📍 §4ok-108 (05/11, a conciencia) con un pin exacto: sin pin, la confirmación y el recordatorio salen en su variante «_ubic» (test_wa_jueves §108). */
    zona: 'Equipetrol', direccion: 'Av. Banzer 4to anillo', maps: 'https://www.google.com/maps?q=-17.75,-63.18', pagado: false, saldo: 1200, ts: RELOJ.ms, metodoPago: 'Efectivo 2000',
    observaciones: '', estado: '', entregado: false, vehiculo: '', chofer: '', garantia: '', nota: '640', acuenta: 2000, facturarA: '', nit: '', rev: 0 }, o || {});
}

{
  const S = servidor(Object.assign({ WA_HOOK_KEY: 'clave-hook' }, ON));
  const CACHE = {};
  S.ctx.CacheService = { getScriptCache: () => ({ get: (k) => CACHE[k] != null ? CACHE[k] : null, put: (k, v) => { CACHE[k] = String(v); }, putAll() {}, remove: (k) => { delete CACHE[k]; }, removeAll() {} }) };
  poner('2026-10-14 10:00');
  const aviso = (value) => S.ctx.doPost({ parameter: { wa: 'clave-hook' }, postData: { contents: JSON.stringify({ object: 'whatsapp_business_account', entry: [{ id: 'X', changes: [{ field: 'messages', value: Object.assign({ messaging_product: 'whatsapp', metadata: { phone_number_id: '1234567890' } }, value) }] }] }) } })._t;
  const ts = () => String(Math.floor(RELOJ.ms / 1000));
  /* Mientras el bot manda el 2° mensaje, Meta avisa que el 1° se LEYÓ; mientras manda el 3°, que el 2° FALLÓ (y uno viejo que la hoja no tiene). */
  S.meta.responder = (body, n) => {
    if (n === 2) aviso({ statuses: [{ id: 'wamid.1', status: 'delivered', timestamp: ts() }, { id: 'wamid.1', status: 'read', timestamp: ts() }, { id: 'wamid.viejo', status: 'read', timestamp: ts() }] });
    if (n === 3) aviso({ statuses: [{ id: 'wamid.2', status: 'failed', timestamp: ts(), errors: [{ code: 131026, title: 'Message undeliverable' }] }] });
    return null;
  };
  const p = ped(); S.guardar(p); pasar(3); S.repaso();
  const H = S.hoja(), fila = (w) => H.filter(f => f[8] === w && f[3] !== 'Aviso de Meta');
  const f1 = fila('wamid.1'), f2 = fila('wamid.2');
  chk('0 · el bot anotó los tres mensajes con su wamid', ['wamid.1', 'wamid.2', 'wamid.3'].every(w => fila(w).length === 1), H.map(f => [f[3], f[7], f[8], f[9]]));
  chk('1 · el «leído» que llegó antes de la fila queda en la fila del mensaje (no se pierde, no vuelve a «entregado»)', f1.length === 1 && /^👁️ leído/.test(f1[0][9] || ''), f1[0]);
  chk('2 · el «falló» que llegó antes queda en la fila del mensaje (que ya no dice solo «enviado»)', f2.length === 1 && /^❌ falló .*#131026/.test(f2[0][9] || ''), f2[0]);
  chk('3 · el mensaje sin aviso sigue sin «Meta dice»', !(fila('wamid.3')[0] || [])[9], fila('wamid.3')[0]);
  chk('4 · un «leído» de un mensaje que la hoja no tiene no crea ninguna fila', !H.some(f => f[8] === 'wamid.viejo'), H.length);
  /* 5 · idempotente: Meta reintenta los mismos avisos después → nada cambia, ni filas de más */
  const n0 = S.hoja().length;
  aviso({ statuses: [{ id: 'wamid.1', status: 'delivered', timestamp: ts() }, { id: 'wamid.2', status: 'failed', timestamp: ts(), errors: [{ code: 131026, title: 'Message undeliverable' }] }] });
  const H2 = S.hoja();
  chk('5 · Meta repite los avisos: ni filas de más ni vuelve atrás', H2.length === n0 && /^👁️ leído/.test(H2.filter(f => f[8] === 'wamid.1' && f[3] !== 'Aviso de Meta')[0][9]) && /^❌ falló/.test(H2.filter(f => f[8] === 'wamid.2' && f[3] !== 'Aviso de Meta')[0][9]), H2.map(f => [f[3], f[8], f[9]]));
  /* 6 · un aviso tardío normal (con la fila ya escrita) sigue andando como siempre */
  aviso({ statuses: [{ id: 'wamid.3', status: 'delivered', timestamp: ts() }] });
  chk('6 · con la fila ya escrita, el aviso va directo a su fila', /^✓✓ entregado/.test(S.hoja().filter(f => f[8] === 'wamid.3')[0][9] || ''));
}

console.log('\n' + PASS + ' bien · ' + FAIL + ' mal');
process.exitCode = FAIL ? 1 : 0;
