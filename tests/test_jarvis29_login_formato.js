/* 👤 LOGIN POR USUARIO EN EL SERVIDOR (27/11; dueño: «cada usuario de los vendedores debe tener su propio ingreso de login y clave y no
   pueden ver lo del otro»; «correo + contraseña del panel»; «solo números, sin clientes»; Administración, Eduardo, Contabilidad, logística y
   ROHO ven todo). Contra el .gs de verdad, con un Google de mentira. Datos INVENTADOS.
   Se corre:  node tests/test_login_servidor.js */
const fs = require('fs'), vm = require('vm'), path = require('path');
const GS = process.env.GS || path.resolve('google-apps-script.gs');
let PASS = 0, FAIL = 0;
const chk = (l, c, e) => { c ? PASS++ : FAIL++; console.log((c ? '✓' : '✗'), l, e != null ? ('· ' + (typeof e === 'string' ? e : JSON.stringify(e)).slice(0, 400)) : ''); };
/* ── El servidor de mentira (el de test_factura_conflicto.js) ── */
function hacerPlanilla(filas) {
  const datos = filas.map(f => f.slice());
  return {
    _datos: datos,
    getLastRow: () => datos.length, getLastColumn: () => (datos[0] || []).length,
    getDataRange: () => ({ getValues: () => datos.map(f => f.slice()) }),
    setFrozenRows: () => {}, appendRow: (r) => { datos.push(r.slice()); }, deleteRow: (n) => { datos.splice(n - 1, 1); }, deleteRows: (n, k) => { datos.splice(n - 1, k); },
    getRange: (fila, col, nFilas, nCols) => ({
      getValue: () => (datos[fila - 1] || [])[col - 1],
      setValue: (v) => { if (!datos[fila - 1]) datos[fila - 1] = []; datos[fila - 1][col - 1] = v; },
      getValues: () => { const out = []; for (let i = 0; i < (nFilas || 1); i++) { const f = datos[fila - 1 + i] || [], r = []; for (let j = 0; j < (nCols || 1); j++) r.push(f[col - 1 + j]); out.push(r); } return out; },
      setValues: (v) => { for (let i = 0; i < v.length; i++) { const r = datos[fila - 1 + i] || (datos[fila - 1 + i] = []); for (let j = 0; j < v[i].length; j++) r[col - 1 + j] = v[i][j]; } },
      setFontWeight: () => {}, setNumberFormat: () => {}
    })
  };
}
function servidor(src) {
  const HDR = ['id', 'Fecha', 'N° OC', 'Vendedor', 'Cliente', 'Productos', 'Celular', 'Turno', 'Zona', 'Dirección', 'Link Maps', 'Pagado', 'Saldo (Bs)', 'ts',
    '_productos_json', 'Método pago', 'Observaciones', 'Estado stock', 'Entregado', 'Vehículo', 'Chofer', 'Garantía (a nombre de)', 'Nota de venta',
    'A cuenta (Bs)', 'Facturar a', 'NIT', 'N° del día', 'Verificado', 'Fotos entrega', 'Revisión'];
  const sh = hacerPlanilla([HDR]), shR = hacerPlanilla([]), props = {};
  const cache = { _m: {}, get(k) { return Object.prototype.hasOwnProperty.call(this._m, k) ? this._m[k] : null; }, put(k, v) { this._m[k] = String(v); }, putAll(o) { for (const k in o) this._m[k] = String(o[k]); }, remove(k) { delete this._m[k]; }, removeAll() {} };
  const ctx = {
    console, Date,
    SpreadsheetApp: { getActiveSpreadsheet: () => ({ getSheetByName: (n) => n === 'Rechazos' ? shR : (n === 'Pedidos' ? sh : null), insertSheet: (n) => n === 'Rechazos' ? shR : hacerPlanilla([]) }) },
    PropertiesService: { getScriptProperties: () => ({ getProperty: (k) => props[k] != null ? props[k] : null, setProperty: (k, v) => { props[k] = v; },
      deleteProperty: (k) => { delete props[k]; }, setProperties: (o) => { Object.assign(props, o); }, getProperties: () => Object.assign({}, props) }) },
    UrlFetchApp: { fetch: () => ({ getResponseCode: () => 404, getContentText: () => '{}' }) },
    LockService: { getScriptLock: () => ({ waitLock() {}, releaseLock() {}, tryLock() { return true; } }) },
    CacheService: { getScriptCache: () => cache },
    ContentService: { MimeType: { JSON: 'json' }, createTextOutput: (t) => ({ _t: t, setMimeType() { return this; } }) },
    DriveApp: { getFoldersByName: () => ({ hasNext: () => false }), createFolder: () => ({ getId: () => 'f' }), getFileById: () => { throw new Error('no'); } },
    Utilities: { formatDate: (d) => String(d), base64Decode: () => [], newBlob: () => ({}), DigestAlgorithm: { SHA_256: 'sha256' },
      computeDigest: (alg, txt) => Array.from(require('crypto').createHash('sha256').update(String(txt), 'utf8').digest()).map(b => b > 127 ? b - 256 : b),
      getUuid: () => require('crypto').randomUUID(), base64Encode: (b) => Buffer.from(b.map(x => (x + 256) % 256)).toString('base64') },
    Session: { getScriptTimeZone: () => 'America/La_Paz', getTemporaryActiveUserKey: () => 'ABCDEFGH' },
    ScriptApp: { newTrigger: () => ({ timeBased: () => ({ after: () => ({ create: () => ({}) }), everyMinutes: () => ({ create: () => ({}) }), everyDays: () => ({ atHour: () => ({ create: () => ({}) }) }) }) }),
      getProjectTriggers: () => [], deleteTrigger: () => {} }
  };
  ctx.globalThis = ctx; vm.createContext(ctx);
  vm.runInContext(src, ctx);
  const post = (bodyTxt) => ctx.doPost({ postData: { contents: bodyTxt }, parameter: {} })._t;
  const filas = () => sh._datos.slice(1).map(r => ctx.rowToRec_(r));
  const fila = (id) => filas().filter(r => String(r.id) === String(id))[0] || null;
  const guardar = (rec) => JSON.parse(post(JSON.stringify({ action: 'save', pedido: rec })));
  return { post, filas, fila, guardar, rechazos: () => shR._datos.slice(1), props, ctx, sh };
}



/* 🛡️ (29/11, Jarvis #11) Las filas del sistema que traen cosas de cada vendedora, con un formato que el servidor NO entiende (texto cortado,
   un formato viejo, tipos cambiados): a una vendedora le llega TAPADO (vacío), nunca la fila tal cual. Y no la puede pisar. */
const S = servidor(fs.readFileSync(GS, 'utf8'));
const J = (o) => JSON.parse(S.post(JSON.stringify(o)));
S.props.ADMIN_KEY = 'adminclave10';
const A = (o) => Object.assign({ adminKey:'adminclave10' }, o);
const cI = J(A({ action:'usuarios', op:'crear', u:'isa', n:'Isabel Robledo', r:'v' })); J(A({ action:'usuarios', op:'crear', u:'jefe', n:'Administración', r:'t' }));
J(A({ action:'usuarios', op:'activar' }));
const sI = J({ action:'login', u:'isa', p:cI.clave, ap:'compuIsa' });
const sis = (id, obs) => ({ id, fecha:'', vendedor:'', cliente:'(sistema)', productos:[], observaciones:obs });
const AJENO = /CLIENTE DOS|Mar[ií]a Flores|MARIA FLORES|999/;
const casos = [
  ['__avisos_conta__', 'cortado', '{"v":1,"a":[{"id":"a2","pid":"q2","vend":"María Flores","cli":"CLIENTE DOS","bs":999'],
  ['__avisos_conta__', 'viejo (lista suelta)', JSON.stringify([{ id:'a2', vend:'María Flores', cli:'CLIENTE DOS', bs:999 }])],
  ['__avisos_conta__', 'a no es lista', JSON.stringify({ v:1, a:{ a2:{ vend:'María Flores', cli:'CLIENTE DOS' } } })],
  ['__destinos__', 'cortado', '{"v":1,"k":["[\\"d\\",\\"CLIENTE DOS\\",\\"MARIA FLORES\\"'],
  ['__destinos__', 'k no es lista', JSON.stringify({ v:1, k:{ x:['d', 'CLIENTE DOS', 'MARIA FLORES'] } })],
  ['__metas__', 'cortado', '{"v":1,"m":{"2026-12":{"vd":{"María Flores":[3,999]'],
  ['__metas__', 'vd como lista', JSON.stringify({ v:1, m:{ '2026-12':{ heaven:[1, 2], vd:[['María Flores', 3, 999]] } } })],
  ['__metas__', 'sin m', JSON.stringify({ v:1, vd:{ 'María Flores':[3, 999] } })],
  ['__cierre_comercial__', 'cortado', '{"v":1,"m":{"2026-11":{"vt":[{"v":"María Flores","bs":999}'],
  ['__cierre_comercial__', 's como texto', JSON.stringify({ v:1, m:{ '2026-11':{ vt:[], s:'q2:María Flores:999', aj:'María Flores 999' } } })],
  ['__cierre_comercial__', 'sin m', JSON.stringify({ v:1, vt:[{ v:'María Flores', bs:999 }] })]
];
casos.forEach(function (cs, i) {
  const [id, que, obs] = cs;
  J(A({ action:'save', pedido:sis(id, obs) }));
  const L = J({ action:'list', ses:sI.ses });
  const f = (L.pedidos || []).find(x => x.id === id);
  const txt = f ? JSON.stringify(f) : '';
  chk((i + 1) + 'a · ' + id + ' ' + que + ': a la vendedora no le llega lo ajeno', L.ok && !AJENO.test(txt), txt.slice(0, 200));
  const adm = J(A({ action:'list' })).pedidos.find(x => x.id === id);
  chk((i + 1) + 'b · …Administración la sigue viendo entera', adm && adm.observaciones === obs, adm && adm.observaciones.slice(0, 80));
});
/* Y no la puede pisar con su versión vacía: la planilla queda como estaba. */
['__avisos_conta__', '__destinos__'].forEach(function (id, i) {
  const obs = '{"v":1,"a":[{"id":"a2","vend":"María Flores"';
  J(A({ action:'save', pedido:sis(id, obs) }));
  const r = J({ action:'save', ses:sI.ses, pedido:sis(id, JSON.stringify(id === '__destinos__' ? { v:1, k:[] } : { v:1, a:[] })) });
  const adm = J(A({ action:'list' })).pedidos.find(x => x.id === id);
  chk('w' + (i + 1) + ' · ' + id + ' ilegible en la planilla: la vendedora no la pisa', !r.ok && adm.observaciones === obs, r);
});
/* Lo de siempre (formato bueno) sigue igual: lo suyo sí le llega. */
J(A({ action:'save', pedido:sis('__avisos_conta__', JSON.stringify({ v:1, a:[{ id:'a1', vend:'Isabel Robledo' }, { id:'a2', vend:'María Flores', cli:'CLIENTE DOS' }] })) }));
const L2 = J({ action:'list', ses:sI.ses }), av = JSON.parse(L2.pedidos.find(x => x.id === '__avisos_conta__').observaciones);
chk('z · con el formato bueno, solo el suyo', av.a.length === 1 && av.a[0].id === 'a1', av);
console.log('\n' + PASS + ' bien · ' + FAIL + ' mal');
process.exit(FAIL ? 1 : 0);
