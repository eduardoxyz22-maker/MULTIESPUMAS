/* 💬 (29/11, auditoría de Jarvis) el chat del equipo, tres arreglos, contra el `.gs` DE VERDAD (el mismo arnés de test_chat.js):
     #32  «#ATC 11-005» abre la ATC, «#RPT 11-005» la RPT y «#11-005» la venta: tres series aparte, aunque la RPT sea la más nueva;
          también lo que propone «#» al escribir.
     #40  con una conversación abierta, girar el iPad (820 → 1180 de ancho) deja el botón «←» para volver a la lista (y lo escrito queda).
     #41  dos pestañas del mismo aparato sin señal: los DOS mensajes quedan en la cola (antes la segunda pisaba a la primera).
   Datos SINTÉTICOS.   Se corre:  node tests/test_jarvis29_chat.js */
const { chromium } = require('/opt/node22/lib/node_modules/playwright');
const fs = require('fs'), vm = require('vm'), path = require('path');
const PEDIDOS = process.env.PEDIDOS || path.resolve(__dirname, '..', 'pedidos.html');
const GS = process.env.GS || path.resolve(__dirname, '..', 'google-apps-script.gs');
let PASS = 0, FAIL = 0;
const chk = (l, c, e) => { c ? PASS++ : FAIL++; console.log((c ? '✓' : '✗'), l, e != null ? ('· ' + (typeof e === 'string' ? e : JSON.stringify(e)).slice(0, 500)) : ''); };
const esperar = (ms) => new Promise(r => setTimeout(r, ms));

/* ── El servidor de verdad (el .gs con un Google de mentira) ── */
function hacerPlanilla(filas) {
  const datos = filas.map(f => f.slice());
  return {
    _datos: datos,
    getLastRow: () => datos.length, getLastColumn: () => (datos[0] || []).length, getMaxRows: () => Math.max(1000, datos.length), insertRowsAfter: () => {},
    getDataRange: () => ({ getValues: () => datos.map(f => f.slice()) }),
    setFrozenRows: () => {}, appendRow: (r) => { datos.push(r.slice()); }, deleteRow: (n) => { datos.splice(n - 1, 1); }, deleteRows: (n, k) => { datos.splice(n - 1, k); },
    getRange: (fila, col, nFilas, nCols) => {
      if (typeof fila === 'string') return { setNumberFormat: () => {} };
      return {
        getValue: () => (datos[fila - 1] || [])[col - 1],
        setValue: (v) => { if (!datos[fila - 1]) datos[fila - 1] = []; datos[fila - 1][col - 1] = v; },
        getValues: () => { const out = []; for (let i = 0; i < (nFilas || 1); i++) { const f = datos[fila - 1 + i] || [], r = []; for (let j = 0; j < (nCols || 1); j++) r.push(f[col - 1 + j]); out.push(r); } return out; },
        setValues: (v) => { for (let i = 0; i < v.length; i++) { const r = datos[fila - 1 + i] || (datos[fila - 1 + i] = []); for (let j = 0; j < v[i].length; j++) r[col - 1 + j] = v[i][j]; } },
        setFontWeight: () => {}, setNumberFormat: () => {}
      };
    }
  };
}
function servidor(version) {
  const HDR = ['id','Fecha','N° OC','Vendedor','Cliente','Productos','Celular','Turno','Zona','Dirección','Link Maps','Pagado','Saldo (Bs)','ts',
    '_productos_json','Método pago','Observaciones','Estado stock','Entregado','Vehículo','Chofer','Garantía (a nombre de)','Nota de venta',
    'A cuenta (Bs)','Facturar a','NIT','N° del día','Verificado','Fotos entrega','Revisión'];
  const sh = hacerPlanilla([HDR]), hojas = {}, props = {}, cache = {}, drive = { carpetas: {}, archivos: {}, n: 0 }, candado = { script: 0, doc: 0 };
  const carpeta = (nombre) => {
    if (drive.carpetas[nombre]) return drive.carpetas[nombre];
    const id = 'carpeta_' + nombre.replace(/\W+/g, '_'), c = { id, nombre, getId: () => id, setSharing: () => {},
      getFiles: () => { const L = Object.values(drive.archivos).filter(f => f.padre === id); let i = 0; return { hasNext: () => i < L.length, next: () => L[i++] }; },
      createFile: (blob) => { const fid = 'fotochat' + String(++drive.n).padStart(10, '0'); const f = { id: fid, padre: id, papelera: false, getId: () => fid, setSharing: () => {}, setTrashed: (v) => { f.papelera = !!v; },
        getDateCreated: () => new Date(), getParents: () => { let d = false; return { hasNext: () => !d, next: () => { d = true; return { getId: () => id }; } }; } }; drive.archivos[fid] = f; return f; } };
    drive.carpetas[nombre] = c; return c;
  };
  const ctx = {
    console, Date, JSON, Math,
    SpreadsheetApp: { getActiveSpreadsheet: () => ({ getSheetByName: (n) => n === 'Pedidos' ? sh : (hojas[n] || null), insertSheet: (n) => (hojas[n] = hacerPlanilla([])) }) },
    PropertiesService: { getScriptProperties: () => ({ getProperty: (k) => props[k] != null ? props[k] : null, setProperty: (k, v) => { props[k] = String(v); }, deleteProperty: (k) => { delete props[k]; }, setProperties: (o) => Object.assign(props, o) }) },
    UrlFetchApp: { fetch: () => ({ getResponseCode: () => 404, getContentText: () => '{}' }) },
    LockService: { getScriptLock: () => ({ waitLock() { candado.script++; }, releaseLock() {}, tryLock() { return true; } }), getDocumentLock: () => ({ waitLock() { candado.doc++; }, releaseLock() {}, tryLock() { return true; } }) },
    CacheService: { getScriptCache: () => ({ get: (k) => (k in cache ? cache[k] : null), getAll: (ks) => { const o = {}; ks.forEach(k => { if (k in cache) o[k] = cache[k]; }); return o; },
      put: (k, v) => { cache[k] = String(v); }, putAll: (o) => { for (const k in o) cache[k] = String(o[k]); }, remove: (k) => { delete cache[k]; }, removeAll: (ks) => ks.forEach(k => delete cache[k]) }) },
    ContentService: { MimeType: { JSON: 'json' }, createTextOutput: (t) => ({ _t: t, getContent() { return this._t; }, setMimeType() { return this; } }) },
    DriveApp: { Access: { ANYONE_WITH_LINK: 'a' }, Permission: { VIEW: 'v' },
      getFolderById: (id) => { const c = Object.values(drive.carpetas).find(x => x.id === id); if (!c) throw new Error('no'); return c; },
      getFoldersByName: (n) => { let d = !drive.carpetas[n]; return { hasNext: () => !d, next: () => { d = true; return drive.carpetas[n]; } }; },
      createFolder: (n) => carpeta(n), getFileById: (id) => { const f = drive.archivos[id]; if (!f) throw new Error('no'); return f; } },
    Utilities: { formatDate: () => '20261116_100000', sleep: () => {}, base64Decode: (s) => Array.from(Buffer.from(s, 'base64')), newBlob: (b, t, n) => ({ b, t, n }),
      gzip: () => { throw new Error('sin gzip'); }, base64Encode: (b) => Buffer.from(b).toString('base64') },
    Session: { getScriptTimeZone: () => 'America/La_Paz', getTemporaryActiveUserKey: () => 'ABCDEFGH' },
    Logger: { log() {} },
    ScriptApp: { newTrigger: () => ({ timeBased: () => ({ after: () => ({ create: () => ({}) }), everyMinutes: () => ({ create: () => ({}) }), everyDays: () => ({ atHour: () => ({ create: () => ({}) }) }) }) }), getProjectTriggers: () => [], deleteTrigger: () => {} }
  };
  ctx.globalThis = ctx; vm.createContext(ctx);
  vm.runInContext(fs.readFileSync(GS, 'utf8'), ctx);
  ctx.SCRIPT_VERSION = version || '2026-11-16-a';
  const llamadas = [];
  const post = (body) => { let a = ''; try { a = JSON.parse(body).action || 'save'; } catch (e) {} llamadas.push(a); return ctx.doPost({ postData: { contents: body }, parameter: {} })._t; };
  return { ctx, sh, hojas, props, cache, drive, candado, post, llamadas };
}
/* Cada página habla con ese servidor. `__ctl.caido`: sin señal. */
function INIT(o) {
  try {
    if (o.vend != null) localStorage.setItem('me_mis_vendedor', o.vend); else localStorage.removeItem('me_mis_vendedor');
    if (o.rol) localStorage.setItem('me_quien_rol', o.rol); else localStorage.removeItem('me_quien_rol');
    sessionStorage.setItem('me_quien_ok', 'ok');
  } catch (e) {}
  if (o.chat) window.CHAT_PRUEBA = 1;
  if (o.asis) window.ASIS_PRUEBA = 1;
  if (o.esc) window.ESC_PRUEBA = 1;
  if (o.son) window.SON_PRUEBA = 1;
  window.__ctl = { caido: false, acciones: [] };
  window.fetch = function (url, op) {
    var body = (op && op.body) || '{}', P = {}; try { P = JSON.parse(body); } catch (e) {}
    window.__ctl.acciones.push(P.action || 'save');
    if (window.__ctl.caido) return Promise.reject(new TypeError('Failed to fetch'));
    return window.__gs(body).then(function (t) { return { ok: true, status: 200, json: function () { return Promise.resolve(JSON.parse(t)); }, text: function () { return Promise.resolve(t); } }; });
  };
  /* Avisos de Windows de mentira (como test_escritorio) */
  window.__notifs = [];
  var N = function (t, op) { window.__notifs.push({ t: t, b: (op || {}).body, tag: (op || {}).tag, req: (op || {}).requireInteraction }); this.close = function () {}; };
  N.permission = 'granted'; N.requestPermission = function () { return Promise.resolve('granted'); };
  window.Notification = N;
}

(async () => {
  const browser = await chromium.launch({ executablePath: '/opt/pw-browsers/chromium-1194/chrome-linux/chrome', args: ['--no-sandbox'] });
  const errores = [];
  const abrir = async (S, o, vp) => {
    const context = await browser.newContext({ viewport: vp || { width: 1366, height: 768 }, timezoneId: 'America/La_Paz' });
    await context.exposeFunction('__gs', (body) => S.post(body));
    await context.addInitScript(INIT, o);
    await context.route(/^https?:/, r => r.abort());
    const p = await context.newPage();
    p.setDefaultTimeout(10000);
    p.on('pageerror', e => errores.push((o.vend || o.rol || '?') + ': ' + e.message));
    p.on('dialog', d => d.accept());
    await p.goto('file://' + PEDIDOS, { waitUntil: 'load' });
    await p.waitForTimeout(500);
    await p.evaluate(async () => {
      var c = document.getElementById('conn-form'); if (c) c.style.display = 'none';
      CONNECTED = true;
      if (typeof AUTO_TIMER !== 'undefined' && AUTO_TIMER) clearInterval(AUTO_TIMER);
      CARGA_GEN++; CARGA_ESTADO = 'ok';
      if (CARGA_TIMER) { clearTimeout(CARGA_TIMER); CARGA_TIMER = null; }
      if (CARGA_TIC) { clearInterval(CARGA_TIC); CARGA_TIC = null; }
      await refrescarEstado(); ULTIMO_ERROR = '';
    });
    await p.waitForTimeout(300);
    return { context, p };
  };
  const leerYa = (P) => P.evaluate(async () => { CHAT.leyendo = false; await chatLeerYa(); });
  const lista = (P) => P.evaluate(async () => { await refrescarEstado(); });
  const escribir = async (P, txt) => { await P.fill('#cht-tx', txt); await P.press('#cht-tx', 'Enter'); await P.waitForTimeout(400); await P.evaluate(async () => { for (let i = 0; i < 40 && (CHAT.enviando || CHAT.cola.length); i++) await new Promise(r => setTimeout(r, 50)); }); };
  const msgsDe = (P, c) => P.evaluate((c) => Object.keys(CHAT.msgs).map(k => CHAT.msgs[k]).filter(m => !c || m.c === c).sort((a, b) => a.t - b.t), c);

  const S = servidor();
  const base = { vendedor: 'Mirian Salazar', celular: '70000011', turno: 'AM', zona: 'Norte', direccion: 'Calle 1', pagado: false, saldo: 0, acuenta: 0, metodoPago: '', rev: 1, fotos: [],
    productos: [{ desc: 'COLCHON TITANIO ICE', medida: '140x190', codigo: 'CH1220', cant: 1, precio: 5000 }] };
  const hoy = Date.now();
  S.sh._datos.push(S.ctx.recToRow(Object.assign({}, base, { id: 'ped-oc', oc: '11-005', fecha: '2026-11-18', cliente: 'VENTA NORMAL', ts: hoy - 3 * 864e5 })));
  S.sh._datos.push(S.ctx.recToRow(Object.assign({}, base, { id: 'ped-atc', oc: 'ATC 11-005', fecha: '2026-11-19', cliente: 'CLIENTE DE LA ATC', ts: hoy - 2 * 864e5 })));
  S.sh._datos.push(S.ctx.recToRow(Object.assign({}, base, { id: 'ped-rpt', oc: 'RPT 11-005', fecha: '2026-11-20', cliente: 'TIENDA CENTRAL', ts: hoy - 1 * 864e5 })));

  /* ══ #32 ══ */
  {
    const M = await abrir(S, { vend: 'Mirian Salazar', chat: 1 }, { width: 1920, height: 1080 });
    await M.p.click('#cht-btn'); await M.p.waitForTimeout(400);
    await M.p.evaluate(() => chatAbrir('b:log|mirian salazar'));
    await escribir(M.p, 'Revisá la #ATC 11-005 por favor');
    await escribir(M.p, 'Y la #RPT 11-005');
    await escribir(M.p, 'Y la venta #11-005 gracias');
    const filas = S.hojas.Chat._datos.slice(1).map(x => [x[8], x[10]]);
    const ped = (re) => (filas.find(f => re.test(f[0])) || [])[1];
    chk('32a. «#ATC 11-005» guarda la ATC (no la RPT más nueva)', /^ped-atc~/.test(ped(/#ATC 11-005/) || ''), filas);
    chk('32b. «#RPT 11-005» guarda la RPT', /^ped-rpt~/.test(ped(/#RPT 11-005/) || ''), filas);
    chk('32c. «#11-005» guarda la VENTA', /^ped-oc~/.test(ped(/venta #11-005/) || ''), filas);
    await leerYa(M.p); await M.p.waitForTimeout(300);
    const chips = await M.p.evaluate(() => [].map.call(document.querySelectorAll('#cht-ms .cht-ped'), b => b.getAttribute('data-pid')));
    chk('32d. cada ficha abre la de su tipo (ATC, RPT, venta)', JSON.stringify(chips) === JSON.stringify(['ped-atc', 'ped-rpt', 'ped-oc']), chips);
    /* un mensaje de antes (guardaba solo el número, con el id de la RPT) que nombra la ATC: no abre la RPT */
    await M.p.fill('#cht-tx', '#11-005'); await M.p.dispatchEvent('#cht-tx', 'input'); await M.p.waitForTimeout(200);
    const ac = await M.p.evaluate(() => CHAT.ac ? CHAT.ac.L.map(o => o.v) : null);
    chk('32e. «#» propone las tres con su serie («#ATC 11-005», «#RPT 11-005», «#11-005»)', ac && ac.indexOf('#ATC 11-005') >= 0 && ac.indexOf('#RPT 11-005') >= 0 && ac.indexOf('#11-005') >= 0, ac);
    await M.context.close();
  }

  /* ══ #40 ══ */
  {
    const I = await abrir(S, { vend: 'Mirian Salazar', chat: 1 }, { width: 820, height: 1180 });
    await I.p.click('#cht-btn'); await I.p.waitForTimeout(400);
    await I.p.evaluate(() => chatAbrir('b:log|mirian salazar'));
    await I.p.waitForTimeout(300);
    await I.p.fill('#cht-tx', 'a medio escribir');
    let r = await I.p.evaluate(() => ({ uno: CHAT.uno, atras: !!document.getElementById('cht-atras'), x2: !!document.getElementById('cht-x2') }));
    chk('40a. iPad parado (820): dos columnas, sin «←» y con ✕', r.uno === false && !r.atras && r.x2, r);
    await I.p.setViewportSize({ width: 1180, height: 820 }); await I.p.waitForTimeout(500);
    r = await I.p.evaluate(() => ({ uno: CHAT.uno, en: document.getElementById('cht-panel').classList.contains('en'), atras: !!document.getElementById('cht-atras'), tx: document.getElementById('cht-tx').value }));
    chk('40b. al girarlo (1180, una columna con la conversación) aparece «←» para volver a la lista', r.uno === true && r.en && r.atras, r);
    chk('40c. …y lo que estaba escribiendo sigue ahí', r.tx === 'a medio escribir', r.tx);
    if (await I.p.$('#cht-atras')) await I.p.click('#cht-atras'); await I.p.waitForTimeout(300);
    r = await I.p.evaluate(() => ({ cur: CHAT.cur, en: document.getElementById('cht-panel').classList.contains('en') }));
    chk('40d. «←» vuelve a la lista', r.cur === null && !r.en, r);
    await I.p.evaluate(() => chatAbrir('b:log|mirian salazar'));
    await I.p.setViewportSize({ width: 820, height: 1180 }); await I.p.waitForTimeout(500);
    r = await I.p.evaluate(() => ({ uno: CHAT.uno, atras: !!document.getElementById('cht-atras'), x2: !!document.getElementById('cht-x2') }));
    chk('40e. de vuelta a dos columnas: sin «←» y con ✕', r.uno === false && !r.atras && r.x2, r);
    await I.context.close();
  }

  /* ══ #41 ══ */
  {
    /* (31/12) Por web, como la usan: abierta como archivo suelto, a veces Chromium le da a cada pestaña su propio almacenamiento y la prueba fallaba sola. */
    const http = require('http'), fs0 = require('fs'), RAIZ = path.dirname(PEDIDOS), TIPO = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json' };
    const srv = http.createServer((q, r) => fs0.readFile(path.join(RAIZ, decodeURIComponent(q.url.split('?')[0])), (e, d) => { r.writeHead(e ? 404 : 200, { 'content-type': TIPO[path.extname(q.url.split('?')[0])] || 'application/octet-stream' }); r.end(e ? '' : d); }));
    await new Promise(z => srv.listen(0, '127.0.0.1', z)); const BASE = 'http://127.0.0.1:' + srv.address().port + '/' + path.basename(PEDIDOS);
    const context = await browser.newContext({ viewport: { width: 1366, height: 768 }, timezoneId: 'America/La_Paz' });
    await context.exposeFunction('__gs', (body) => S.post(body));
    await context.addInitScript(INIT, { vend: 'Mirian Salazar', chat: 1 });
    await context.route(u => u.hostname !== '127.0.0.1', r => r.abort());
    const pag = async () => {
      const p = await context.newPage(); p.setDefaultTimeout(10000);
      p.on('pageerror', e => errores.push('41: ' + e.message)); p.on('dialog', d => d.accept());
      await p.goto(BASE, { waitUntil: 'load' }); await p.waitForTimeout(500);
      await p.evaluate(async () => { CONNECTED = true; if (typeof AUTO_TIMER !== 'undefined' && AUTO_TIMER) clearInterval(AUTO_TIMER); CARGA_GEN++; CARGA_ESTADO = 'ok';
        if (CARGA_TIMER) { clearTimeout(CARGA_TIMER); CARGA_TIMER = null; } if (CARGA_TIC) { clearInterval(CARGA_TIC); CARGA_TIC = null; } await refrescarEstado(); });
      return p;
    };
    const A = await pag(), B = await pag();   // las dos abiertas ANTES de quedarse sin señal
    for (const P of [A, B]) { await P.evaluate(() => { __ctl.caido = true; }); await P.click('#cht-btn'); await P.waitForTimeout(300); await P.evaluate(() => chatAbrir('b:log|mirian salazar')); }
    await A.fill('#cht-tx', 'mensaje A sin señal'); await A.press('#cht-tx', 'Enter'); await A.waitForTimeout(500);
    await B.fill('#cht-tx', 'mensaje B sin señal'); await B.press('#cht-tx', 'Enter'); await B.waitForTimeout(500);
    const cola = await B.evaluate(() => Object.keys(localStorage).filter(k => k.indexOf('me_chat_cola:') === 0).map(k => JSON.parse(localStorage[k]).m).map(m => m.txt));
    chk('41a. los dos mensajes quedan en la cola del aparato', cola.indexOf('mensaje A sin señal') >= 0 && cola.indexOf('mensaje B sin señal') >= 0, cola);
    const n0 = S.hojas.Chat._datos.length;
    await A.close(); await B.close();
    const C2 = await pag();
    await C2.evaluate(async () => { __ctl.caido = false; CHAT.reintentoEn = 0; await chatEnviarYa(); });
    const llegaron = S.hojas.Chat._datos.slice(n0).map(x => x[8]);
    chk('41b. al reabrir con señal salen los dos, una vez cada uno', llegaron.length === 2 && llegaron.indexOf('mensaje A sin señal') >= 0 && llegaron.indexOf('mensaje B sin señal') >= 0, llegaron);
    const cola2 = await C2.evaluate(() => Object.keys(localStorage).filter(k => k.indexOf('me_chat_cola:') === 0).map(k => JSON.parse(localStorage[k]).m).length);
    chk('41c. y la cola queda vacía', cola2 === 0, cola2);
    /* 📮 (31/12) Las dos a la vez, cinco mensajes cada una */
    await C2.close();   // con señal: si queda abierta, manda ella lo de las otras
    const D = await pag(), E = await pag(), n1 = S.hojas.Chat._datos.length;
    const muchos = (P, q) => P.evaluate(async q => { __ctl.caido = true; chatAbrir('b:log|mirian salazar'); await new Promise(r => setTimeout(r, 100)); for (let i = 0; i < 5; i++) { const x = document.getElementById('cht-tx'); x.value = q + i; document.getElementById('cht-env').click(); await new Promise(r => setTimeout(r, 25)); } }, q);
    await Promise.all([muchos(D, 'D'), muchos(E, 'E')]); await D.waitForTimeout(500);
    const COLA = () => Object.keys(localStorage).filter(k => k.indexOf('me_chat_cola:') === 0).map(k => JSON.parse(localStorage[k])).sort((a, b) => a.t - b.t).map(o => o.m.txt);
    let q = await E.evaluate(COLA); chk('41d. escribiendo las dos a la vez sin señal, quedan los diez', q.length === 10, q);
    /* borrar uno sin enviar en una pestaña: no sale nunca, tampoco desde la otra */
    const idb = await D.evaluate(() => CHAT.cola[0].id); await E.evaluate(() => { Object.keys(localStorage).filter(k => k.indexOf('me_chat_cola:') === 0).forEach(k => { const o = JSON.parse(localStorage[k]); o.t -= 60000; localStorage[k] = JSON.stringify(o); }); });
    await E.waitForTimeout(2600); const sumo = await E.evaluate(() => CHAT.cola.length);
    await D.evaluate(id => { CHAT.colaFuera[id] = 1; CHAT.cola = CHAT.cola.filter(x => x.id !== id); localStorage.removeItem('me_chat_cola:' + id); }, idb); await E.waitForTimeout(2600);
    const enE = await E.evaluate(id => [CHAT.cola.length, CHAT.cola.some(x => x.id === id), !!(CHAT.msgs[id] && CHAT.msgs[id].pend)], idb);
    chk('41e. la otra pestaña toma lo que quedó sin mandar, y si se borró de un lado sale también del otro', sumo === 10 && enE[0] === 9 && !enE[1] && !enE[2], [sumo, enE]);
    await D.close(); await E.evaluate(async () => { __ctl.caido = false; CHAT.reintentoEn = 0; await chatEnviarYa(); await new Promise(r => setTimeout(r, 300)); });
    const l2 = S.hojas.Chat._datos.slice(n1).map(x => x[8]); q = await E.evaluate(COLA);
    chk('41f. al volver la señal, la pestaña que quedó abierta manda también lo de la que se cerró, una vez cada uno', l2.length === 9 && new Set(l2).size === 9 && q.length === 0 && l2.some(x => /^D/.test(x)) && l2.some(x => /^E/.test(x)), [l2, q]);
    /* la lista de antes */
    await E.evaluate(() => localStorage.setItem('me_chat_cola', JSON.stringify([{ id: 'viejo-1', conv: 'b:log|mirian salazar', de: 'v:mirian salazar', rol: 'v', dn: 'Mirian Salazar', txt: 'de la lista vieja', fotos: [], ped: [] }])));
    const G = await pag(); const g = await G.evaluate(() => [localStorage.getItem('me_chat_cola'), CHAT.cola.map(x => x.txt).concat(Object.values(CHAT.msgs).map(m => m.x)).indexOf('de la lista vieja') >= 0 || !!CHAT.colaFuera['viejo-1']]);
    chk('41g. lo que quedó en la lista de antes no se pierde: pasa a la forma nueva', g[0] === null && g[1] === true, g);
    await context.close(); srv.close();
  }

  chk('sin errores de página', errores.length === 0, errores);
  await browser.close();
  console.log('\n' + PASS + ' bien · ' + FAIL + ' mal');
  process.exitCode = FAIL ? 1 : 0;
})().catch(e => { console.error(e); process.exit(1); });
