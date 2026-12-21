/* 📷🛡️ LA FOTO DE LA NOTA DE VENTA LA EXIGE TAMBIÉN EL SERVIDOR, NO SE PUEDE SACAR AL EDITAR, Y LA PÁGINA NUEVA SE PONE SOLA (21/12).
   El dueño, con la 12-267 de María Flores: *«¿cómo pudo cargar un pedido sin SUBIR LA NOTA DE VENTA?»* → *«si arma 1 y 2, menos la 3»*, y
   *«las actualizaciones se deben forzar y hacer solas, los vendedores no le dan actualizar»*.
   1. El servidor (2026-12-21-b): una venta NUEVA del equipo sin `nfot` → `falta_nota_foto` (a «Rechazos», no entra); con la foto entra;
      Eduardo, ROHO, internos, ATC, RPT, filas del sistema, retiros y borradores de Kommo no la piden; completar un borrador sí; editar una
      que YA tenía la foto sin ella no; una vieja sin foto se sigue corrigiendo; con `nfia.err='sin_foto'` (la contraseña) entra.
   2. La página: al editar una venta con la foto, ✕ pasa a ser 🔄 (cambiar), «quitar» no la saca, y Guardar sin foto no deja; con la
      contraseña sí se puede quitar; una venta vieja sin foto se edita como antes. El rechazo del servidor marca la caja de la foto.
   3. La versión nueva se pone sola: con un pedido a medio escribir espera; sin nada, cuenta y recarga; tocar la página lo frena; escondida
      recarga enseguida.
   Datos inventados.   Se corre:  node tests/test_nota_foto_servidor.js */
const { chromium } = require('/opt/node22/lib/node_modules/playwright');
const fs = require('fs'), vm = require('vm'), path = require('path');
let PASS = 0, FAIL = 0;
const chk = (l, c, e) => { c ? PASS++ : FAIL++; console.log((c ? '✓' : '✗'), l, e != null ? ('· ' + (typeof e === 'string' ? e : JSON.stringify(e)).slice(0, 400)) : ''); };
const RAIZ = path.resolve(__dirname, '..');
const GS = process.env.GS || path.join(RAIZ, 'google-apps-script.gs');
const PEDIDOS = process.env.PEDIDOS || path.join(RAIZ, 'pedidos.html');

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
function servidor(src, props0) {
  const HDR = ['id', 'Fecha', 'N° OC', 'Vendedor', 'Cliente', 'Productos', 'Celular', 'Turno', 'Zona', 'Dirección', 'Link Maps', 'Pagado', 'Saldo (Bs)', 'ts',
    '_productos_json', 'Método pago', 'Observaciones', 'Estado stock', 'Entregado', 'Vehículo', 'Chofer', 'Garantía (a nombre de)', 'Nota de venta',
    'A cuenta (Bs)', 'Facturar a', 'NIT', 'N° del día', 'Verificado', 'Fotos entrega', 'Revisión'];
  const sh = hacerPlanilla([HDR]), shR = hacerPlanilla([]), props = Object.assign({}, props0 || {});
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
  // La fila antigua ya existe antes de la primera operación. No se usa un guardado vacío para crearla.
  const historica = (p) => sh.appendRow(ctx.recToRow(Object.assign({}, p, { rev: 1 })));
  return { post, filas, fila, guardar, historica, rechazos: () => shR._datos.slice(1) };
}

const venta = (id, o) => Object.assign({ id, oc: '12-901', vendedor: 'Maria Flores', cliente: 'CLIENTE INVENTADO ' + id, celular: '70000001', direccion: 'CALLE FALSA 1',
  zona: 'Norte', nit: '', maps: '', fecha: '2026-12-28', turno: 'AM', nroDia: 1, observaciones: '', garantia: '', facturarA: '', nota: '1234', estado: '',
  entregado: false, verificado: false, vehiculo: '', chofer: '', fotos: [], pagado: false, saldo: 3000, acuenta: 0, metodoPago: '', cobradoBs: 0,
  ts: Date.parse('2026-12-21T10:00:00-04:00'), rev: 0, productos: [{ desc: 'TITANIO LATEX', medida: '160x190', codigo: 'CH0000', cant: 1, precio: 3000 }] }, o || {});
const conFoto = (p, f) => { p.productos[0].nfot = [f || 'FOTO1']; return p; };

(async () => {
  console.log('\n── 1. El servidor ──');
  {
    const S0 = servidor(fs.readFileSync(GS, 'utf8'));
    const r0 = S0.guardar(venta('A0'));
    chk('1·. sin el interruptor (NOTA_FOTO_SRV) el servidor sigue como antes', r0.ok === true, r0);
    const ap = fs.readFileSync(path.join(RAIZ, 'herramientas', 'foto_nota_servidor.gs'), 'utf8'), P = {};
    const c2 = { PropertiesService: { getScriptProperties: () => ({ setProperty: (k, v) => { P[k] = v; }, deleteProperty: (k) => { delete P[k]; }, getProperty: (k) => P[k] == null ? null : P[k] }) }, Logger: { log() {} } };
    vm.createContext(c2); vm.runInContext(ap, c2); c2.prenderFotoNotaServidorUnaVez();
    chk('1··. el archivo aparte lo prende (y no choca con nombres de Código.gs)', P.NOTA_FOTO_SRV === '1' && !/function (notaFoto|doSave|doPost)/.test(ap), P);
    const S = servidor(fs.readFileSync(GS, 'utf8'), P);
    let r = S.guardar(venta('A1'));
    chk('1a. una venta nueva del equipo sin la foto → falta_nota_foto y no entra', r.ok === false && r.error === 'falta_nota_foto' && !S.fila('A1'), r);
    chk('1b. …y queda en «Rechazos» con el motivo', S.rechazos().some(f => /falta la foto de la nota/.test(f.join('|'))), S.rechazos().length);
    r = S.guardar(conFoto(venta('A2')));
    chk('1c. con la foto entra', r.ok === true && S.fila('A2') && (S.fila('A2').productos[0].nfot || [])[0] === 'FOTO1', r);
    r = S.guardar(Object.assign(venta('A3'), { productos: [{ desc: 'X', cant: 1, nfot: [] }] }));
    chk('1d. una lista vacía de fotos no vale', r.ok === false && r.error === 'falta_nota_foto', r);
    for (const [nom, ...o] of [['Eduardo', { vendedor: 'Eduardo Añez' }], ['ROHO', { vendedor: 'ROHO' }], ['un interno (FABRICA)', { vendedor: 'FABRICA' }],
      ['una ATC', { oc: 'ATC 12-050' }], ['una RPT', { oc: 'RPT 12-020' }], ['sin vendedor', { vendedor: '' }]].map((x, i) => [x[0], Object.assign({ oc: '12-8' + (10 + i) }, x[1]), i])) {
      r = S.guardar(venta('B' + o[1], o[0]));
      chk('1e. ' + nom + ' no la pide', r.ok === true, r);
    }
    r = S.guardar({ id: '__ret_x1', fecha: '', cliente: '', vendedor: 'Maria Flores', acuenta: 100, productos: [] });
    chk('1f. un retiro no la pide', r.ok === true, r);
    r = S.guardar({ id: '__prueba_sis__', fecha: '', cliente: '', observaciones: '{}', productos: [] });
    chk('1g. una fila del sistema no la pide', r.ok === true, r);
    r = S.guardar(venta('kommo-55', { estado: 'Borrador Kommo', fecha: '', oc: '' }));
    chk('1h. un borrador de Kommo no la pide', r.ok === true, r);
    const rb = Number(S.fila('kommo-55').rev);
    r = S.guardar(venta('kommo-55', { estado: '', rev: rb, oc: '12-950' }));
    chk('1i. completar el borrador SIN la foto no deja (y el borrador sigue)', r.ok === false && r.error === 'falta_nota_foto' && /borrador/i.test(S.fila('kommo-55').estado), r);
    r = S.guardar(conFoto(venta('kommo-55', { estado: '', rev: rb, oc: '12-950' })));
    chk('1j. con la foto, se completa', r.ok === true && !/borrador/i.test(S.fila('kommo-55').estado), r);
    const ra = Number(S.fila('A2').rev);
    r = S.guardar(Object.assign(venta('A2', { rev: ra, direccion: 'OTRA' })));
    chk('1k. editar una venta que YA tenía la foto sin mandarla no deja (la foto sigue)', r.ok === false && r.error === 'falta_nota_foto' && (S.fila('A2').productos[0].nfot || [])[0] === 'FOTO1', r);
    r = S.guardar(conFoto(venta('A2', { rev: ra, direccion: 'OTRA' }), 'FOTO2'));
    chk('1l. cambiarla por otra sí', r.ok === true && (S.fila('A2').productos[0].nfot || [])[0] === 'FOTO2' && S.fila('A2').direccion === 'OTRA', r);
    S.historica(venta('V1'));
    r = S.guardar(Object.assign({}, S.fila('V1'), { direccion: 'CORREGIDA' }));
    chk('1m. una venta vieja sin foto se sigue corrigiendo', r.ok === true && S.fila('V1').direccion === 'CORREGIDA', r);
    const p = venta('A4'); p.productos[0].nfia = { err: 'sin_foto', g: 1, q: 'Administración' };
    r = S.guardar(p);
    chk('1n. con la contraseña de Administración (nfia sin_foto) entra', r.ok === true, r);
    const p2 = venta('A2', { rev: Number(S.fila('A2').rev) }); p2.productos[0].nfia = { err: 'sin_foto', g: 1 };
    r = S.guardar(p2);
    chk('1o. y con la contraseña se puede sacar', r.ok === true && !(S.fila('A2').productos[0].nfot || []).length, r);
    r = S.guardar(Object.assign(venta('A5'), { productos: [{ desc: 'X', cant: 1 }, { desc: 'Y', cant: 1, nfot: ['F9'] }] }));
    chk('1p. la foto en otro producto (no el primero) también vale', r.ok === true, r);
  }

  console.log('\n── 2 y 3. La página ──');
  const browser = await chromium.launch({ executablePath: '/opt/pw-browsers/chromium-1194/chrome-linux/chrome', args: ['--no-sandbox'] });
  const ctx = await browser.newContext({ viewport: { width: 1500, height: 950 }, timezoneId: 'America/La_Paz' });
  await ctx.route(/^https:\/\//, r => r.abort());
  const page = await ctx.newPage();
  const errores = []; page.on('pageerror', e => errores.push(e.message));
  page.on('dialog', d => d.accept());
  await page.goto('file://' + PEDIDOS, { waitUntil: 'load' });
  await page.waitForTimeout(500);
  const ev = (f, a) => page.evaluate(f, a).catch(e => ({ __err: String((e && e.message) || e).slice(0, 200) }));
  await ev(() => {
    window.NOTA_FOTO_PRUEBA = 1; CONNECTED = true; UNLOCKED = false;
    window._saves = []; apiSave = function (rec) { window._saves.push(JSON.parse(JSON.stringify(rec))); return Promise.resolve({ ok: true, pedido: rec }); };
    cruceAntesDeGuardar = function () { return true; };
    var base = { oc: '12-902', vendedor: 'Maria Flores', cliente: 'ANA RIOS', celular: '70000002', direccion: 'CALLE 1', zona: 'Norte', fecha: '2026-12-28', turno: 'AM',
      nroDia: 1, nota: '1234', estado: '', entregado: false, fotos: [], pagado: false, saldo: 3000, acuenta: 0, metodoPago: '', ts: Date.now() - 3600000, rev: 5 };
    STATE = [Object.assign({ id: 'CONF', productos: [{ desc: 'TITANIO LATEX', medida: '160x190', codigo: 'CH0000', cant: 1, precio: 3000, nfot: ['FOTOX'] }], fotos: ['FOTOX'] }, base),
             Object.assign({ id: 'SINF', productos: [{ desc: 'TITANIO LATEX', medida: '160x190', codigo: 'CH0000', cant: 1, precio: 3000 }] }, base, { oc: '12-903' })];
    saveMirror();
  });
  const abrirEd = (id) => ev(async (id) => { editPedido(id); await new Promise(r => setTimeout(r, 250)); notaFotoPintar();
    var b = document.getElementById('nota-foto-box'); return { pide: notaFotoPide(), fija: notaFotoFija(), html: b ? b.innerHTML : '', fotos: FORM_NOTA_FOTOS.slice() }; }, id);
  let e = await abrirEd('CONF');
  chk('2a. al editar una venta con la foto, la pide y está puesta', e.pide === true && e.fotos[0] === 'FOTOX', e);
  chk('2b. el botón es 🔄 (cambiar), no ✕ (quitar)', /nfo-cambiar/.test(e.html) && !/notaFotoQuitar\(\)/.test(e.html), e.html.slice(0, 300));
  let q = await ev(() => { notaFotoQuitar(); return FORM_NOTA_FOTOS.slice(); });
  chk('2c. «quitar» no la saca', q.length === 1 && q[0] === 'FOTOX', q);
  q = await ev(() => { FORM_NOTA_FOTOS = []; return notaFotoListo(); });
  chk('2d. sin la foto, Guardar no está listo', q === false, q);
  q = await ev(() => { FORM_NOTA_FOTOS = ['FOTOX']; UNLOCKED = true; notaFotoPintar(); var h = document.getElementById('nota-foto-box').innerHTML; notaFotoQuitar(); var r = { h: h, f: FORM_NOTA_FOTOS.slice() }; UNLOCKED = false; return r; });
  chk('2e. con la contraseña, ✕ vuelve y sí la saca', /notaFotoQuitar\(\)/.test(q.h) && q.f.length === 0, q);
  await ev(() => { try { resetForm(); } catch (e) {} EDIT_ID = null; });
  e = await abrirEd('SINF');
  chk('2f. una venta vieja SIN foto se edita como antes (no la pide)', e.pide === false, e);
  chk('2f2. …pero la caja está, para subírsela', /Subir la foto de la nota/.test(e.html), e.html.slice(0, 200));
  await ev(() => { try { resetForm(); } catch (e) {} EDIT_ID = null; });
  // 2h. Cambiar la foto de punta a punta: subir otra sobre la que tenía, guardar, y ver qué queda en el pedido
  await abrirEd('CONF');
  q = await ev(async () => {
    window._n = 0; subirFoto = function () { return Promise.resolve({ ok: true, fotoId: 'NUEVA' + (++window._n) }); };
    fotoCronometro = function () { return Promise.resolve('data:image/jpeg;base64,QUJDRA=='); };
    servidorTiene = function () { return false; };
    await notaFotoSubir(new File(['x'], 'nota.jpg', { type: 'image/jpeg' }));
    await new Promise(r => setTimeout(r, 80));
    var f = FORM_NOTA_FOTOS.slice(), n0 = window._saves.length;
    submitPedido(); await new Promise(r => setTimeout(r, 700));
    var g = window._saves[window._saves.length - 1] || {};
    return { f: f, guardo: window._saves.length > n0, nfot: g.productos && g.productos[0] && g.productos[0].nfot, fotos: g.fotos };
  });
  chk('2h. 🔄 cambia la foto: se guarda la NUEVA en el pedido y la vieja sale de la columna de fotos',
    q.guardo && (q.nfot || [])[0] === 'NUEVA1' && (q.fotos || []).indexOf('NUEVA1') >= 0 && (q.fotos || []).indexOf('FOTOX') < 0, q);
  await ev(() => { try { closeModal(); } catch (e) {} try { resetForm(); } catch (e) {} EDIT_ID = null; });
  q = await ev(() => { try { resetForm(); } catch (e) {} EDIT_ID = null; return [motivoDelServidor('falta_nota_foto'), RECHAZOS_FIRMES.falta_nota_foto, rechazoTxt('falta_nota_foto')]; });
  chk('2g. la página conoce el rechazo nuevo (firme, con su texto)', /foto de la nota/.test(q[0]) && q[1] === 1 && /foto de la nota/.test(q[2]), q);

  // 3. La versión nueva se pone sola
  q = await ev(() => {
    window.VER_AUTO_PRUEBA = 1; window._fue = 0; verIr = function () { window._fue++; };
    VER_AUTO_QUIETO_MS = 400; VER_AUTO_AVISO_MS = 600;
    VER.nueva = '2099-01-01-a';
    showView('form'); resetForm();
    document.getElementById('f-cliente').value = 'A MEDIO ESCRIBIR';
    VER_AUTO.toque = 0; verAutoTic();
    var b = document.getElementById('ver-nueva');
    return { motivo: VER_AUTO.motivo, fue: window._fue, t: b && !b.hidden ? b.innerText : '' };
  });
  chk('3a. con un pedido a medio escribir NO recarga y dice que se pone sola al guardar', q.motivo === 'pedido' && q.fue === 0 && /apenas guardes/.test(q.t), q);
  q = await ev(async () => {
    resetForm(); if (document.activeElement) document.activeElement.blur();
    VER_AUTO.toque = 0; verAutoTic();
    var b = document.getElementById('ver-nueva'), t1 = b.innerText;
    await new Promise(r => setTimeout(r, 1500));
    return { t1: t1, fue: window._fue, motivo: VER_AUTO.motivo };
  });
  chk('3b. sin nada a medio hacer, avisa «se actualiza en N s» y recarga sola', /se actualiza en \d+ s/.test(q.t1) && q.fue === 1, q);
  q = await ev(async () => {
    window._fue = 0; VER_AUTO.hasta = 0; VER_AUTO.toque = 0; verAutoTic();
    await new Promise(r => setTimeout(r, 150));
    document.body.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true }));
    await new Promise(r => setTimeout(r, 900));
    return { fue: window._fue, hasta: VER_AUTO.hasta };
  });
  chk('3c. tocar la página durante la cuenta la frena', q.fue === 0 && q.hasta === 0, q);
  q = await ev(() => {
    window._fue = 0; VER_AUTO.hasta = 0; VER_AUTO.toque = Date.now();
    Object.defineProperty(document, 'hidden', { configurable: true, get: () => true });
    verAutoTic(); var r = window._fue;
    Object.defineProperty(document, 'hidden', { configurable: true, get: () => false });
    return r;
  });
  chk('3d. con la pestaña escondida recarga enseguida (aunque la hayan tocado recién)', q === 1, q);
  q = await ev(() => {
    window._fue = 0; VER_AUTO.hasta = 0; VER_AUTO.toque = 0; editPedido('SINF');
    verAutoTic(); var r = { fue: window._fue, m: VER_AUTO.motivo }; try { resetForm(); } catch (e) {} EDIT_ID = null; return r;
  });
  chk('3e. corrigiendo un pedido tampoco recarga', q.fue === 0 && q.m === 'corrigiendo', q);
  q = await ev(() => { window._fue = 0; VER_AUTO.hasta = 0; VER_AUTO.toque = 0; openModal('<div>hola</div>'); verAutoTic(); var r = { fue: window._fue, m: VER_AUTO.motivo }; closeModal(); return r; });
  chk('3f. con una ventana del panel abierta tampoco', q.fue === 0 && q.m === 'ventana', q);
  q = await ev(() => { window._fue = 0; VER_AUTO.hasta = 0; VER_AUTO.toque = 0;
    var d = document.createElement('div'); d.className = 'adm-ov'; d.style.cssText = 'position:fixed;inset:0;display:flex'; d.textContent = 'cierre'; document.body.appendChild(d);
    verAutoTic(); var r = { fue: window._fue, m: VER_AUTO.motivo }; d.remove(); return r; });
  chk('3f2. con una ventana de pantalla completa abierta (cierre, Excel, Stock…) tampoco', q.fue === 0 && q.m === 'ventana', q);
  q = await ev(() => { window._fue = 0; VER.nueva = ''; VER_AUTO.hasta = 0; VER_AUTO.toque = 0; verAutoTic(); return window._fue; });
  chk('3g. sin versión nueva no hace nada', q === 0, q);
  q = await ev(() => { window._fue = 0; VER.nueva = '2099-01-01-a'; sessionStorage.setItem('me_ver_auto_no', '2099-01-01-a'); VER_AUTO.hasta = 0; VER_AUTO.toque = 0;
    verAutoTic(); verPintar(); var b = document.getElementById('ver-nueva'); var r = { fue: window._fue, t: b && !b.hidden ? b.innerText : '' };
    sessionStorage.removeItem('me_ver_auto_no'); VER.nueva = ''; verPintar(); return r; });
  chk('3h. freno de vueltas: si ya se recargó por esa versión y no llegó, no recarga sola otra vez (queda «Recargar»)', q.fue === 0 && /Recargar/.test(q.t) && !/se actualiza en/.test(q.t), q);

  chk('4. sin errores en la página', errores.length === 0, errores.join(' | '));
  await browser.close();
  console.log(`\nnota_foto_servidor :: ${PASS} bien · ${FAIL} mal`);
  process.exit(FAIL ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
