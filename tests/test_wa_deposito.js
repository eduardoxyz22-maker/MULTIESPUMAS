/* 🏦 EL AVISO DEL DEPÓSITO (servidor 2026-12-22-a; dueño: «el bot debería avisar en los retiros de efectivo a Walter y a mí, xxxx depositado en
   el banco… si notificas que Carola tiene xxx en la mano y luego lo deposita, deben enterarse»).
   Un retiro con «Quién retira» = DEPOSITADO AL BANCO les llega al primero de WA_DUENO y a WA_EFECTIVO, UNA vez, con cuánto, el N°, si falta
   la foto y cuánto le queda en la mano. Un retiro común no avisa. «Las dos» = un solo aviso con la suma. Borrado antes de salir: no sale.
   Datos SINTÉTICOS.   Se corre:  node tests/test_wa_deposito.js */
const fs = require('fs'), vm = require('vm'), path = require('path');
const GS = process.env.GS || path.resolve(__dirname, '..', 'google-apps-script.gs');
let PASS = 0, FAIL = 0;
const chk = (l, c, e) => { c ? PASS++ : FAIL++; console.log((c ? '✓' : '✗'), l, e != null ? ('· ' + (typeof e === 'string' ? e : JSON.stringify(e)).slice(0, 600)) : ''); };
const seccion = (t, fn) => { console.log('\n── ' + t + ' ──'); try { fn(); } catch (e) { chk('la sección corre sin reventar', false, String((e && e.stack) || e).split('\n').slice(0, 4).join(' | ')); } };

const HDR = ['id','Fecha','N° OC','Vendedor','Cliente','Productos','Celular','Turno','Zona','Dirección','Link Maps','Pagado','Saldo (Bs)','ts',
  '_productos_json','Método pago','Observaciones','Estado stock','Entregado','Vehículo','Chofer','Garantía (a nombre de)','Nota de venta',
  'A cuenta (Bs)','Facturar a','NIT','N° del día','Verificado','Fotos entrega','Revisión'];
function hacerPlanilla(filas, nombre, lecturas) {
  const datos = filas.map(f => f.slice());
  const cuenta = () => { if (lecturas) lecturas[nombre] = (lecturas[nombre] || 0) + 1; };
  return {
    _datos: datos,
    getLastRow: () => datos.length, getLastColumn: () => (datos[0] || []).length,
    getMaxRows: () => Math.max(1000, datos.length), insertRowsAfter: () => {},
    getDataRange: () => ({ getValues: () => { cuenta(); return datos.map(f => f.slice()); } }),
    setFrozenRows: () => {}, appendRow: (r) => { datos.push(r.slice()); },
    deleteRow: (n) => { datos.splice(n - 1, 1); }, deleteRows: (n, k) => { datos.splice(n - 1, k); },
    getRange: (fila, col, nFilas, nCols) => ({
      getValue: () => { cuenta(); return (datos[fila - 1] || [])[col - 1]; },
      setValue: (v) => { if (!datos[fila - 1]) datos[fila - 1] = []; datos[fila - 1][col - 1] = v; return { setFontWeight() {} }; },
      getValues: () => { cuenta(); const out = []; for (let i = 0; i < (nFilas || 1); i++) { const f = datos[fila - 1 + i] || [], r = []; for (let j = 0; j < (nCols || 1); j++) r.push(f[col - 1 + j]); out.push(r); } return out; },
      setValues: (v) => { for (let i = 0; i < v.length; i++) { const r = datos[fila - 1 + i] || (datos[fila - 1 + i] = []); for (let j = 0; j < v[i].length; j++) r[col - 1 + j] = v[i][j]; } },
      setFontWeight: () => {}, setNumberFormat: () => {}
    })
  };
}
const RELOJ = { ms: 0 };
const poner = (txt) => { RELOJ.ms = Date.parse(txt.replace(' ', 'T') + ':00-04:00'); };
const pasan = (min) => { RELOJ.ms += min * 60000; };
class FakeDate extends Date {
  constructor(...a) { if (a.length) super(...a); else super(RELOJ.ms); }
  static now() { return RELOJ.ms; }
}
const SRC = fs.readFileSync(GS, 'utf8');
function servidor(props, op) {
  op = op || {};
  const lecturas = {};
  const sh = hacerPlanilla([HDR], 'Pedidos', lecturas), hojas = {}, P = Object.assign({}, props || {});
  const meta = { llamadas: [], n: 0 }, kommo = { llamadas: [], usuarios: [] };
  const candado = { script: 0, doc: 0, scriptOcupado: false };
  const cache = {}, triggers = [];
  const res = (code, body) => ({ getResponseCode: () => code, getContentText: () => (body == null ? '' : JSON.stringify(body)) });
  const ctx = {
    console, Date: FakeDate, JSON, Math, Number, String, Array, Object, RegExp, encodeURIComponent, decodeURIComponent, isFinite,
    SpreadsheetApp: { getActiveSpreadsheet: () => ({
      getSheetByName: (n) => n === 'Pedidos' ? sh : (hojas[n] || null),
      insertSheet: (n) => (hojas[n] = hacerPlanilla([], n, lecturas)) }) },
    PropertiesService: { getScriptProperties: () => ({ getProperty: (k) => P[k] != null ? P[k] : null, setProperty: (k, v) => { P[k] = String(v); },
      deleteProperty: (k) => { delete P[k]; }, setProperties: (o) => Object.assign(P, o) }) },
    UrlFetchApp: { fetch: (url, o) => {
      o = o || {};
      if (/kommo\.com/.test(url)) {
        kommo.llamadas.push({ url, o });
        if (/\/users/.test(url)) return res(200, { _embedded: { users: kommo.usuarios } });
        return res(204);
      }
      const body = o.payload ? JSON.parse(o.payload) : null; meta.llamadas.push({ url, o, body });
      if (meta.falta && body.type === 'template') return res(404, { error: { code: 132001, message: 'template name does not exist' } });
      return res(200, { messages: [{ id: 'wamid.' + (++meta.n) }] });
    } },
    LockService: {
      getScriptLock: () => ({ waitLock() { candado.script++; if (candado.scriptOcupado) throw new Error('ocupado'); }, tryLock() { candado.script++; return !candado.scriptOcupado; }, releaseLock() {} }),
      getDocumentLock: () => ({ waitLock() { candado.doc++; }, tryLock() { candado.doc++; return true; }, releaseLock() {} })
    },
    CacheService: { getScriptCache: () => ({
      get: (k) => (Object.prototype.hasOwnProperty.call(cache, k) ? cache[k] : null),
      getAll: (ks) => { const o = {}; ks.forEach(k => { if (Object.prototype.hasOwnProperty.call(cache, k)) o[k] = cache[k]; }); return o; },
      put: (k, v) => { cache[k] = String(v); }, putAll: (o) => { Object.keys(o).forEach(k => { cache[k] = String(o[k]); }); },
      remove: (k) => { delete cache[k]; }, removeAll: (ks) => { ks.forEach(k => delete cache[k]); } }) },
    ContentService: { MimeType: { JSON: 'json' }, createTextOutput: (t) => ({ _t: t, getContent() { return this._t; }, setMimeType() { return this; } }) },
    DriveApp: {}, Utilities: { formatDate: (d) => String(d), sleep: () => {} },
    Session: { getScriptTimeZone: () => 'America/La_Paz', getTemporaryActiveUserKey: () => 'ABCDEFGH' },
    Logger: { log() {} },
    ScriptApp: {
      newTrigger: (fn) => ({ timeBased: () => ({ after: (ms) => ({ create: () => { const t = { fn, getHandlerFunction: () => fn }; triggers.push(t); return t; } }) }) }),
      getProjectTriggers: () => triggers.slice(),
      deleteTrigger: (t) => { const i = triggers.indexOf(t); if (i >= 0) triggers.splice(i, 1); }
    }
  };
  ctx.globalThis = ctx; vm.createContext(ctx);
  vm.runInContext(SRC, ctx);
  const post = (b) => JSON.parse(ctx.doPost({ postData: { contents: JSON.stringify(b) }, parameter: {} })._t);
  const cargar = (lista) => { lista.forEach(p => sh._datos.push(ctx.recToRow(p))); };
  const mall = () => (hojas.Mall ? hojas.Mall._datos : null);
  const salen = (pl) => meta.llamadas.filter(c => c.body && c.body.template && (!pl || c.body.template.name === pl))
                                    .map(c => ({ to: c.body.to, pl: c.body.template.name, p: c.body.template.components[0].parameters.map(x => x.text) }));
  return { ctx, sh, hojas, P, meta, kommo, candado, cache, lecturas, post, cargar, mall, salen };
}

const ON = { WA_ACTIVO: '1', WA_TOKEN: 'tok', WA_PHONE_ID: '123', WA_LOGISTICA: 'Ernesto:59171000001', WA_DUENO: 'Eduardo:59170000099, Jefe:59170000098', WA_EFECTIVO: 'Walter:59170000055' };
const V = (id, m) => ({ id, fecha: '2026-12-26', oc: '12-' + id, vendedor: 'Carola Chavez', cliente: 'CLIENTE ' + id, productos: [{ desc: 'COLCHON TITANIO ICE', medida: '140x190', cant: 1, precio: m }],
  celular: '70000011', turno: 'AM', zona: 'Norte', direccion: 'Calle 1', pagado: true, saldo: 0, acuenta: 0, ts: Date.parse('2026-12-21T10:00:00-04:00'), metodoPago: '~Efectivo ' + m + ' @2026-12-21 #7' + m, estado: '', entregado: false });
const RET = (o) => Object.assign({ id: '__ret_a1__', fecha: '', oc: '', vendedor: 'Carola Chavez', cliente: '💵 RETIRO DE EFECTIVO — fila del sistema, NO BORRAR', productos: [], chofer: 'DEPOSITADO AL BANCO', acuenta: 5810, zona: 'FACTURADO',
  nota: '178000040', fotos: ['FOTO1'], ts: RELOJ.ms, garantia: '', estado: '', saldo: 0 }, o || {});
const nuevo = (props) => { const S = servidor(Object.assign({}, ON, props || {})); S.cargar([V('1', 5810), V('2', 1200)]); return S; };
const sale = (S) => { pasan(3); S.ctx.waRepaso(); return S.salen('deposito_banco'); };
seccion('1. El aviso', () => {
  poner('2026-12-22 11:00'); const S = nuevo();
  const r = S.post({ action: 'save', pedido: RET() });
  chk('1a. el retiro se guarda y deja el aviso en la cola', r.ok && JSON.parse(S.P.WA_COLA || '[]').filter(e => e.t === 'd').length === 1, r.error || S.P.WA_COLA);
  const L = sale(S);
  chk('1b. a los 2 minutos les llega a Eduardo y a Walter, no al jefe ni a logística', L.map(x => x.to).sort().join() === '59170000055,59170000099', L);
  chk('1c. dice quién, cuánto, el día, el N° y lo que le queda en la mano', L[0] && L[0].p[0] === 'Carola Chavez' && /5\.810/.test(L[0].p[1]) && /22\/12/.test(L[0].p[2]) && L[0].p[3] === '178000040' && /1\.200/.test(L[0].p[4]), L[0]);
  pasan(10); S.ctx.waRepaso();
  chk('1d. no se repite', S.salen('deposito_banco').length === 2);
  S.post({ action: 'save', pedido: Object.assign(RET({ observaciones: 'corregido' }), { rev: r.pedido.rev }) });
  chk('1e. corregir otra cosa del mismo depósito no avisa otra vez', sale(S).length === 2);
});
seccion('2. Lo que no avisa, y lo que cambia', () => {
  poner('2026-12-22 11:00'); let S = nuevo();
  const r = S.post({ action: 'save', pedido: RET({ chofer: 'Eduardo Añez' }) });
  chk('2a. un retiro común no avisa', r.ok && sale(S).length === 0);
  S.post({ action: 'save', pedido: Object.assign(RET(), { rev: r.pedido.rev }) });
  chk('2b. si lo corrigen a «depositado al banco», avisa', sale(S).length === 2);
  S = nuevo(); const rb = S.post({ action: 'save', pedido: RET() }); const bo = S.post({ action: 'delete', id: '__ret_a1__', rev: rb.pedido.rev });
  chk('2c. borrado antes de salir: no sale', sale(S).length === 0, bo);
  S = nuevo(); S.post({ action: 'save', pedido: RET({ acuenta: 5000 }) }); S.post({ action: 'save', pedido: RET({ id: '__ret_a2__', acuenta: 810, zona: 'NO FACTURADO' }) });
  let L = sale(S);
  chk('2d. «Las dos» = un solo aviso con la suma y el N° una vez', L.length === 2 && /5\.810/.test(L[0].p[1]) && L[0].p[3] === '178000040', L);
  S = nuevo(); S.post({ action: 'save', pedido: RET({ fotos: [], acuenta: 7010 }) }); L = sale(S);
  chk('2e. sin foto lo dice; si depositó todo, «nada»', L[0] && /sin foto/.test(L[0].p[3]) && L[0].p[4] === 'nada', L[0]);
  S = nuevo({ WA_EFECTIVO: '' }); S.post({ action: 'save', pedido: RET() });
  chk('2f. sin WA_EFECTIVO, solo al dueño', sale(S).map(x => x.to).join() === '59170000099');
});
seccion('2b. Patricia con su nombre largo (23/12, auditoría de Fable)', () => {
  poner('2026-12-22 11:00'); const S = servidor(Object.assign({}, ON)); const n = 'Carola Patricia Landívar';
  S.cargar([Object.assign(V('1', 5810), { vendedor: n }), Object.assign(V('2', 1200), { vendedor: 'Patricia Landivar' })]);
  S.post({ action: 'save', pedido: RET({ vendedor: 'Patricia Landivar' }) }); const L = sale(S);
  chk('2g. sus ventas con el nombre largo y su depósito con el corto son de la misma persona: le quedan 1.200', L.length === 2 && /1\.200/.test(L[0].p[4]), L[0]);
  chk('2h. Carola Chavez sigue siendo otra persona', S.ctx.waEfeNorm_('Carola Chávez') === 'carola chavez' && S.ctx.waEfeNorm_('Carola Patricia Landívar') === 'patricia landivar' && S.ctx.waEfeNorm_('Peñasco') === 'penasco');
});
seccion('3. La plantilla', () => {
  poner('2026-12-22 11:00'); const S = nuevo(); const T = S.ctx.WA_PLANTILLAS.find(x => x.n === 'deposito_banco');
  chk('3a. cinco datos y su ejemplo', T && /\{\{5\}\}/.test(T.t) && !/\{\{6\}\}/.test(T.t) && T.e.length === 5);
  S.meta.falta = true; S.post({ action: 'save', pedido: RET() }); pasan(3); S.ctx.waRepaso();
  const tx = S.meta.llamadas.filter(c => c.body && c.body.type === 'text').map(c => c.body.text.body);
  chk('3b. sin la plantilla aprobada, sale como texto con los mismos datos', tx.length === 2 && /Carola Chavez/.test(tx[0]) && /5\.810/.test(tx[0]) && !/\{\{/.test(tx[0]), tx[0]);
});
console.log('\n' + PASS + ' bien · ' + FAIL + ' mal'); process.exit(FAIL ? 1 : 0);
