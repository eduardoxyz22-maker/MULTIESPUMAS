/* 📷 HASTA 10 FOTOS SIN QUE UNA PÁGINA VIEJA LAS PIERDA (14/12; dueño: «permite que puedan subir hasta 10 fotos»; servidor 2026-12-14-a).
   La página nueva deja subir 10 imágenes por pago y 10 fotos por ATC; la de antes lee solo 4 y 2. Si una página sin F5 reescribe una
   fila que ya tiene más y en lo que manda falta alguna, el servidor contesta `actualizar` sin tocar la hoja (fotosQueSePierden_).
   Contra el .gs de verdad, con un Google de mentira (el de test_roho_forzar_servidor.js). Datos INVENTADOS.
   Se corre:  node tests/test_fotos_diez_servidor.js   (dientes: GS=<.gs viejo>) */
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
    Utilities: { formatDate: (d) => String(d), base64Decode: () => [], newBlob: () => ({}) },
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
  return { post, filas, fila, guardar, rechazos: () => shR._datos.slice(1), ctx };
}

/* Un día hábil que viene (ni sábado, ni domingo, ni feriado) y el sábado y el domingo que vienen. */
const iso = (d) => d.toISOString().slice(0, 10);
const dia = (fn) => { const d = new Date(); d.setUTCHours(12, 0, 0, 0); for (let i = 3; i < 60; i++) { const x = new Date(d.getTime() + i * 864e5); if (fn(x)) return iso(x); } };
let ctxFer = null;
const habil = () => dia(x => x.getUTCDay() >= 1 && x.getUTCDay() <= 5 && !(ctxFer && ctxFer[iso(x)]));
const sabado = () => dia(x => x.getUTCDay() === 6);
const domingo = () => dia(x => x.getUTCDay() === 0);
let n = 0;
const ids = (k, a) => Array.from({ length: k }, (_, i) => a + (i + 1));
const ped = (o) => Object.assign({ id: 'F' + (++n), oc: '12-' + String(800 + n), vendedor: 'Carola Chavez', cliente: 'CLIENTE INVENTADO ' + n, celular: '70000' + String(100 + n),
  direccion: 'Calle Inventada ' + n, zona: 'Norte', nit: '', maps: '', fecha: habil(), turno: 'AM', nroDia: 0, observaciones: '', garantia: '', facturarA: '',
  nota: String(900 + n), estado: '', entregado: false, verificado: false, vehiculo: '', chofer: '', fotos: [], pagado: false, saldo: 500, acuenta: 1000, metodoPago: '', cobradoBs: 0,
  ts: Date.now(), rev: 0, productos: [{ desc: 'COLCHON INVENTADO', medida: '140x190', codigo: 'CH0000', cant: 1, precio: 1500 }] }, o || {});
(() => {
  const src = fs.readFileSync(GS, 'utf8');
  const S = servidor(src);
  const g = (rec, im) => JSON.parse(S.post(JSON.stringify(Object.assign({ action: 'save', pedido: rec, av: 1 }, im ? { im: 10 } : {}))));
  const conRev = (rec) => Object.assign(JSON.parse(JSON.stringify(rec)), { rev: (S.fila(rec.id) || {}).rev || 0 });
  console.log('\n── 1. Un pago con 6 imágenes ──');
  const seis = ids(6, 'IMGA');
  const p1 = ped({ metodoPago: 'QR BISA ' + seis.map(x => '%' + x).join(' ') });
  let r = g(p1, true);
  chk('1a. la página nueva guarda un pago con 6 imágenes', r.ok === true, r);
  const f1 = S.fila(p1.id);
  chk('1b. …y quedan las 6 en la planilla', f1 && (String(f1.metodoPago).match(/%/g) || []).length === 6, f1 && f1.metodoPago);
  let v = conRev(p1); v.metodoPago = 'QR BISA ' + seis.slice(0, 4).map(x => '%' + x).join(' '); v.observaciones = 'corregí la dirección';
  r = g(v, false);
  chk('1c. una página VIEJA (lee 4) que manda solo 4 recibe «actualizar» (motivo fotos)', r.ok === false && r.error === 'actualizar' && r.motivo === 'fotos', r);
  chk('1d. …y la planilla sigue con las 6 (no tocó nada)', (String(S.fila(p1.id).metodoPago).match(/%/g) || []).length === 6 && !S.fila(p1.id).observaciones, S.fila(p1.id).metodoPago);
  v = conRev(p1); v.observaciones = 'solo una nota';
  r = g(v, false);
  chk('1e. la página vieja que manda las 6 tal cual (no tocó el pago) guarda bien', r.ok === true, r);
  v = conRev(p1); v.metodoPago = 'QR BISA ' + seis.slice(0, 5).map(x => '%' + x).join(' ');
  r = g(v, true);
  chk('1f. la página NUEVA puede quitar una imagen (5 de 6)', r.ok === true && (String(S.fila(p1.id).metodoPago).match(/%/g) || []).length === 5, r);
  console.log('\n── 2. Un pago con 4 imágenes (como siempre) ──');
  const cuatro = ids(4, 'IMGB');
  const p2 = ped({ metodoPago: 'Efectivo ' + cuatro.map(x => '%' + x).join(' ') });
  r = g(p2, true);
  v = conRev(p2); v.metodoPago = 'Efectivo ' + cuatro.slice(0, 3).map(x => '%' + x).join(' ');
  r = g(v, false);
  chk('2a. con 4 o menos, la página vieja sigue pudiendo quitar una (nada cambia)', r.ok === true, r);
  console.log('\n── 3. Una ATC con 3 fotos del producto ──');
  const tres = ids(3, 'FATC');
  const atc = { motivo: 'Hundimiento', det: 'se hundió en el medio', compra: '2026-01-10', tipo: 'gar', fot: tres };
  const p3 = ped({ oc: 'ATC 12-' + (850 + n), fotos: tres.slice(), productos: [{ desc: 'COLCHON INVENTADO', medida: '140x190', cant: 1, atc: atc }] });
  r = g(p3, true);
  chk('3a. la página nueva guarda la ATC con 3 fotos', r.ok === true, r);
  v = conRev(p3); v.productos[0].atc.fot = tres.slice(0, 2);
  r = g(v, false);
  chk('3b. una página VIEJA (lee 2) que manda 2 recibe «actualizar»', r.ok === false && r.error === 'actualizar' && r.motivo === 'fotos', r);
  v = conRev(p3); v.productos[0].atc.fot = tres.slice(0, 2);
  r = g(v, true);
  chk('3c. la página nueva puede dejar 2', r.ok === true, r);
  console.log('\n── 3b. Un retiro con 6 fotos del recibo ──');
  const retF = ids(6, 'RET');
  const pr = { id: '__ret_prueba1__', fecha: '', turno: '', vendedor: 'Carola Chavez', cliente: 'RETIRO DE EFECTIVO', productos: [], celular: '', zona: 'FACTURADO', direccion: '', maps: '',
    pagado: false, saldo: 500, metodoPago: '', observaciones: '', estado: '', entregado: false, verificado: false, vehiculo: '', chofer: 'Contabilidad', fotos: retF.slice(), nota: '701', acuenta: 0, ts: Date.now(), rev: 0 };
  r = g(pr, true);
  chk('3b1. la página nueva guarda el retiro con 6 fotos', r.ok === true, r);
  v = conRev(pr); v.fotos = retF.slice(0, 4);
  r = g(v, false);
  chk('3b2. una página VIEJA que corrige el retiro mandando 4 recibe «actualizar»', r.ok === false && r.error === 'actualizar' && r.motivo === 'fotos', r);
  console.log('\n── 3c. El barrido de fotos cuida las de la ATC y la nota ──');
  const p3c = ped({ fotos: [], productos: [{ desc: 'X', medida: '90x190', cant: 1, nfot: ['NOTAX1'], atc: { fot: ['ATCX1'] } }] });
  r = g(p3c, true);
  const enUso = S.ctx ? S.ctx.idsFotoEnUso_() : null;
  chk('3c. idsFotoEnUso_ cuenta la foto de la nota y las de la ATC aunque no estén en la columna', !!enUso && enUso.NOTAX1 === 1 && enUso.ATCX1 === 1, enUso && Object.keys(enUso).filter(k => /X1/.test(k)));
  console.log('\n── 4. Un pedido NUEVO de una página vieja ──');
  r = g(ped({ metodoPago: 'QR BISA %X1 %X2' }), false);
  chk('4a. un pedido nuevo de una página vieja entra como siempre', r.ok === true, r);
  console.log('\n' + PASS + ' bien · ' + FAIL + ' mal');
  process.exit(FAIL ? 1 : 0);
})();
