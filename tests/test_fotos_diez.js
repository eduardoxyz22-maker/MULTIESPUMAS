/* 📷 (14/12) LAS FOTOS: hasta 10, el error que queda escrito y la foto de la nota de venta en las fichas.
   Dueño: «permite que puedan subir hasta 10 fotos… ¿qué pasa si no se sube? ¿sale mensaje de error?» y «las fotos que suben los vendedores
   en PEDIDO… no se ven en contabilidad… debería verse todo lo que se sube de cada cliente indistintamente de dónde se suba».
   1. Comprobantes: 10 por pago (antes 4); elegir 12 sube 10 y lo dice; mientras sube, «Subiendo la imagen 2 de 3».
   2. Si NO se sube (sin red, Google dice que no, no es una foto), el motivo queda escrito en el recuadro con «Elegir de nuevo» y se va
      con la próxima subida buena; el aviso de «sin red» no promete que «se manda solo».
   3. La foto de la nota de venta (`nfot`) se ve en la ficha de Contabilidad (ancha y angosta), la de Mis pedidos y la de Administración, y
      se abre en el visor. 4. ATC: 10 fotos. 5. La página manda `im` (el servidor 2026-12-14-a frena a una sin F5).
   Imágenes de 1 píxel hechas acá; la subida a Drive es de mentira (nada sale a la red). Se corre: node tests/test_fotos_diez.js */
const { chromium } = require('/opt/node22/lib/node_modules/playwright');
const path = require('path'), fs = require('fs'), os = require('os');
let PASS = 0, FAIL = 0;
const chk = (l, c, e) => { c ? PASS++ : FAIL++; console.log((c ? '✓' : '✗'), l, e != null ? ('· ' + (typeof e === 'string' ? e : JSON.stringify(e)).slice(0, 300)) : ''); };
const PEDIDOS = process.env.PEDIDOS || path.resolve('pedidos.html');
const DIR = fs.mkdtempSync(path.join(os.tmpdir(), 'f10-'));
const PNG = Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==', 'base64');
const IM = Array.from({ length: 12 }, (_, i) => { const f = path.join(DIR, 'c' + i + '.png'); fs.writeFileSync(f, PNG); return f; });
const TXT = path.join(DIR, 'no-es-foto.png'); fs.writeFileSync(TXT, 'texto');
(async () => {
  const browser = await chromium.launch({ executablePath: '/opt/pw-browsers/chromium-1194/chrome-linux/chrome', args: ['--no-sandbox'] });
  const page = await browser.newPage({ viewport: { width: 1366, height: 900 }, timezoneId: 'America/La_Paz' });
  const err = []; page.on('pageerror', e => err.push(e.message)); page.on('dialog', d => d.accept());
  await page.route(/^https?:/, r => r.abort());
  await page.clock.setFixedTime(new Date('2026-12-14T10:00:00-04:00'));
  await page.goto('file://' + PEDIDOS, { waitUntil: 'load' }); await page.waitForTimeout(1200);
  await page.evaluate(() => {
    CONNECTED = true; CARGA_GEN++; CARGA_ESTADO = 'ok'; try { clearTimeout(CARGA_TIMER); clearInterval(CARGA_TIC); } catch (e) {}
    loadFromServer = function () {}; apiList = function () { return Promise.resolve({ ok: true, pedidos: JSON.parse(JSON.stringify(STATE)) }); };
    window._t = []; const t0 = toast; toast = function (m, k) { window._t.push((k || '') + ': ' + m); return t0.apply(this, arguments); };
    window._n = 0; window.MODO = 'ok'; window._sub = [];
    apiFoto = function () { window._n++; const m = window.MODO;
      if (m === 'ok') return new Promise(r => setTimeout(() => { window._sub.push(document.querySelector('.comp-subiendo') ? document.querySelector('.comp-subiendo').textContent : ''); r({ ok: true, fotoId: 'F' + window._n, version: 'x' }); }, 60));
      if (m === 'no') return Promise.resolve({ ok: false, error: 'carpeta_llena', version: 'x' });
      return Promise.reject(new Error('Failed to fetch')); };
    tabNuevoPedido(); renderCompForm(true);
  });
  const quieto = async () => { for (let i = 0; i < 80; i++) { await page.waitForTimeout(150); if (await page.evaluate(() => COMP_SUBIENDO === 0)) break; } await page.waitForTimeout(300); };
  const tira = () => page.evaluate(() => document.getElementById('wrap-comp').innerText.replace(/\s+/g, ' '));

  console.log('\n── 1. Hasta 10 por pago ──');
  chk('1a. el tope es 10', await page.evaluate(() => COMP_MAX) === 10);
  await page.evaluate(() => { FORM_COMPS = []; window._t = []; window._sub = []; });
  await page.setInputFiles('#fcomp-input', IM.slice(0, 3)); await quieto();
  let r = await page.evaluate(() => ({ n: FORM_COMPS.length, sub: window._sub, t: window._t }));
  chk('1b. 3 juntas → las 3, y mientras sube dice «2 de 3»', r.n === 3 && r.sub.some(s => /2 de 3/.test(s)), r.sub);
  chk('1c. …y al final «Las 3 imágenes se subieron»', r.t.some(t => /Las 3 imágenes se subieron/.test(t)), r.t.slice(-2));
  const t1 = await tira();
  chk('1d. el recuadro dice que quedan con el pago AL GUARDAR (no «ya quedó»)', /3 imágenes subidas/.test(t1) && /al guardar/.test(t1) && !/ya quedaron con este pago/.test(t1), t1.slice(0, 220));
  await page.evaluate(() => { FORM_COMPS = []; window._t = []; });
  await page.setInputFiles('#fcomp-input', IM); await quieto();
  r = await page.evaluate(() => ({ n: FORM_COMPS.length, t: window._t }));
  chk('1e. 12 elegidas → se suben 10 y se dice', r.n === 10 && r.t.some(t => /primeras 10/.test(t)), r);
  r = await page.evaluate(() => compsArr(['a','b','c','d','e','f','g','h','i','j','k']).length);
  chk('1f. leer un pago guardado con 10 imágenes las trae todas (no corta en 4)', r === 10, r);

  console.log('\n── 2. Si NO se sube ──');
  for (const [modo, archivo, re, nom] of [['red', IM[0], /Sin conexión con Google: el comprobante NO se subió/, 'sin red'], ['no', IM[0], /Google no guardó el comprobante \(carpeta_llena\)/, 'Google dice que no'], ['ok', TXT, /no es una foto/, 'no es una foto']]) {
    await page.evaluate((m) => { FORM_COMPS = []; window.MODO = m; window._t = []; renderCompForm(true); }, modo);
    await page.setInputFiles('#fcomp-input', [archivo]); await quieto();
    const x = await page.evaluate(() => ({ err: (document.querySelector('#wrap-comp .comp-err') || {}).innerText || '', boton: !!document.querySelector('#wrap-comp .comp-err button'), t: window._t.slice(-1)[0] || '' }));
    chk('2. ' + nom + ': el motivo queda ESCRITO en el recuadro, con «Elegir de nuevo»', re.test(x.err) && x.boton, x);
    if (modo === 'red') chk('2a. …y no promete que «se manda solo»', !/se manda cuando conecte|Se vuelve a intentar solo/.test(x.err + x.t), x.t);
  }
  await page.evaluate(() => { window.MODO = 'ok'; });
  await page.setInputFiles('#fcomp-input', [IM[1]]); await quieto();
  chk('2b. la próxima subida buena borra el error', await page.evaluate(() => !document.querySelector('#wrap-comp .comp-err') && FORM_COMPS.length === 1));
  await page.evaluate(() => { FORM_COMPS = []; window._t = []; window._n = 0; window.MODO = 'mitad';
    apiFoto = function () { window._n++; return window._n === 2 ? Promise.resolve({ ok: false, error: 'x', version: 'x' }) : Promise.resolve({ ok: true, fotoId: 'G' + window._n, version: 'x' }); }; });
  await page.setInputFiles('#fcomp-input', IM.slice(0, 3)); await quieto();
  r = await page.evaluate(() => ({ n: FORM_COMPS.length, t: window._t.filter(t => /De 3 imágenes/.test(t)) }));
  chk('2c. de 3, una falla: suben 2 y lo dice al final («De 3 imágenes se subieron 2 · 1 NO se subió»)', r.n === 2 && r.t.length === 1 && /se subieron 2 · 1 NO se subió/.test(r.t[0]), r);

  await page.evaluate(() => { FORM_COMPS = []; window._t = []; apiFoto = function () { return Promise.reject(new Error('Failed to fetch')); }; renderCompForm(true); });
  await page.setInputFiles('#fcomp-input', [IM[0]]); await quieto();
  r = await page.evaluate(async () => {
    const esp = ms => new Promise(res => setTimeout(res, ms));
    const enForm = !!document.querySelector('#wrap-comp .comp-err');
    STATE = [{ id: 'z1', oc: '12-901', cliente: 'OTRA VENTA', vendedor: 'Isabel Robledo', fecha: '2026-12-15', turno: 'AM', productos: [{ desc: 'X', medida: '90x190', cant: 1, precio: 900 }], saldo: 900, acuenta: 0, pagado: false, metodoPago: '', ts: Date.now(), fotos: [] }];
    UNLOCKED = true; CTA_PAGO = null; showContaModal('z1'); await esp(60);
    const enOtra = !!document.querySelector('#modal-box .comp-err');
    closeModal(); resetForm(); renderCompForm(true); await esp(30);
    return { enForm, enOtra, trasReset: !!document.querySelector('#wrap-comp .comp-err') };
  });
  chk('2d. el error queda solo en SU recuadro: no sale en «Registrar pago» de otra venta, y un pedido nuevo arranca sin él', r.enForm && !r.enOtra && !r.trasReset, r);
  await page.evaluate(() => { FORM_COMPS = ['A1','A2','A3','A4','A5','A6','A7','A8']; window._t = []; window._n = 0;
    apiFoto = function () { window._n++; return Promise.resolve({ ok: true, fotoId: 'H' + window._n, version: 'x' }); }; renderCompForm(true); });
  await page.setInputFiles('#fcomp-input', IM.slice(0, 5)); await quieto();
  r = await page.evaluate(() => ({ n: FORM_COMPS.length, t: window._t.filter(t => /De 5 imágenes/.test(t) || /Las 5 imágenes/.test(t)) }));
  chk('2e. con 8 puestas y 5 elegidas: suben 2 y el resumen dice que 3 no entraron (no «las 5 se subieron»)', r.n === 10 && r.t.length === 1 && /se subieron 2/.test(r.t[0]) && /3 no entraron/.test(r.t[0]), r);

  console.log('\n── 3. La foto de la nota de venta en las fichas ──');
  r = await page.evaluate(async () => {
    const esp = ms => new Promise(res => setTimeout(res, ms));
    STATE = [{ id: 'v1', oc: '12-166', nota: '600', cliente: 'CLIENTE INVENTADO', celular: '70000001', vendedor: 'Fernando Peinado', fecha: '2026-12-14', turno: 'PM', zona: 'Norte', direccion: 'Calle 1',
      productos: [{ desc: 'COLCHON SEMIORTOP.', medida: '105x190', cant: 2, precio: 680, nfot: ['NOTAFOTO1'] }], saldo: 0, acuenta: 1360, pagado: true, metodoPago: '~QR Ganadero 1360 @2026-12-11 #600 %QRFOTO1', ts: Date.now(), fotos: ['NOTAFOTO1'] }];
    saveMirror(); UNLOCKED = true; const o = {};
    window.CTA_ANCHA_PRUEBA = 1; showContaModal('v1'); await esp(60);
    let mb = document.getElementById('modal-box'); o.contaAncha = { nota: !!mb.querySelector('#cta-archivos img, #cta-archivos [data-fid="NOTAFOTO1"]') || mb.innerHTML.indexOf('NOTAFOTO1') >= 0, qr: mb.innerHTML.indexOf('QRFOTO1') >= 0, titulo: /Fotos de esta venta/.test(mb.textContent) && /Nota de venta N° 600/.test(mb.textContent) };
    closeModal(); window.CTA_ANCHA_PRUEBA = 0; showContaModal('v1'); await esp(60);
    mb = document.getElementById('modal-box'); o.contaAngosta = mb.innerHTML.indexOf('NOTAFOTO1') >= 0 && /Fotos de esta venta/.test(mb.textContent);
    closeModal(); showMisModal('v1'); await esp(60);
    mb = document.getElementById('modal-box'); o.mis = mb.innerHTML.indexOf('NOTAFOTO1') >= 0 && /Foto de la nota de venta/.test(mb.textContent);
    o.misPago = mb.innerHTML.indexOf('QRFOTO1') >= 0 && /Comprobantes de pago/.test(mb.textContent) && /QR/.test(mb.textContent) && /recibo 600/.test(mb.textContent);
    closeModal(); showPedidoModal('v1'); await esp(60);
    mb = document.getElementById('modal-box'); o.admPago = !!mb.querySelector('details.fl-mas') && mb.querySelector('details.fl-mas').innerHTML.indexOf('QRFOTO1') >= 0 && /Comprobantes de pago/.test(mb.querySelector('details.fl-mas').textContent);
    o.adm = mb.innerHTML.indexOf('NOTAFOTO1') >= 0 && /Foto de la nota de venta/.test(mb.textContent) && !!mb.querySelector('details.fl-mas [src*="NOTAFOTO1"], details.fl-mas img');
    closeModal();
    abrirVisor('v1', 0, 'nota'); await esp(40);
    o.visor = VISOR && VISOR.ids && VISOR.ids[0] === 'NOTAFOTO1' && /nota de venta N° 600/.test(VISOR.tit);
    try { cerrarVisor(); } catch (e) { const v = document.getElementById('visor'); if (v) v.classList.remove('on'); }
    o.entregaSinNota = fotosEntregaDe(findById('v1')).length === 0;
    abrirVisor('v1', 0, 'pagos'); await esp(40);
    o.visorPago = VISOR && VISOR.ids && VISOR.ids[0] === 'QRFOTO1' && /comprobantes de pago/.test(VISOR.tit);
    try { cerrarVisor(); } catch (e) { const v = document.getElementById('visor'); if (v) v.classList.remove('on'); }
    return o;
  });
  chk('3a. Contabilidad (ficha ancha): «📎 Fotos de esta venta» con la nota N° 600, y el QR sigue en su pago', r.contaAncha.nota && r.contaAncha.qr && r.contaAncha.titulo, r.contaAncha);
  chk('3b. Contabilidad (ficha angosta): también', r.contaAngosta, r);
  chk('3c. Mis pedidos: la foto de la nota', r.mis, r);
  chk('3d. Administración: la foto de la nota, adentro de «Más datos» (lleva precios)', r.adm, r);
  chk('3e. se abre en el visor del panel', r.visor, r);
  chk('3g. (14/12, venta 12-202) los comprobantes de pago se ven en la ficha de Mis pedidos y en «Más datos» de Administración, y se abren en el visor', r.misPago && r.admPago && r.visorPago, r);
  chk('3f. la foto de la nota no se cuenta como foto de la entrega', r.entregaSinNota, r);

  console.log('\n── 4. ATC y revisiones ──');
  r = await page.evaluate(() => ({ atc: ATC_FOTOS_MAX, crv: CRV_FOTOS_MAX, crp: CRP_FOTOS_MAX }));
  chk('4a. ATC 10 fotos, revisión 10 capturas, pruebas 10', r.atc === 10 && r.crv === 10 && r.crp === 10, r);

  console.log('\n── 5. El servidor sabe que esta página lee 10 ──');
  r = await page.evaluate(async () => { let body = null; const ap = apiPost; apiPost = function (b) { body = b; return Promise.resolve({ ok: true, pedido: b.pedido }); };
    try { await apiSaveAhora(findById('v1')); } catch (e) {} apiPost = ap; return body && body.im; });
  chk('5a. cada guardado lleva im:10', r === 10, r);
  console.log('\n── 6. La cola de una página vieja no entra con el «im» de esta ──');
  r = await page.evaluate(async () => {
    const vieja = { id: 'q1', oc: '12-950', cliente: 'COLA VIEJA', vendedor: 'Isabel Robledo', fecha: '2026-12-16', turno: 'AM', productos: [{ desc: 'X', medida: '90x190', cant: 1, precio: 900 }], saldo: 0, acuenta: 900, pagado: true, metodoPago: '~QR BISA 900 @2026-12-14 #1 %A1 %A2 %A3 %A4', ts: Date.now(), fotos: [], rev: 3 };
    const nueva = Object.assign({}, vieja, { id: 'q2', cliente: 'COLA NUEVA' });
    localStorage.setItem(LS_PEND, JSON.stringify([vieja]));   // la dejó una página de antes (sin pasar por setPending)
    setPending(getPending().concat([nueva]));                   // esta página encola otra
    const mandado = {}; window._t = []; CONNECTED = true;
    const ap = apiPost; apiPost = function (b) { if (b.action !== 'save') return ap(b); mandado[b.pedido.id] = b.im;
      return Promise.resolve(b.pedido.id === 'q1' && !b.im ? { ok: false, error: 'actualizar', motivo: 'fotos', version: '2026-12-14-a' } : { ok: true, pedido: Object.assign({}, b.pedido, { rev: 4 }) }); };
    let R; try { R = await flushPending(); } catch (e) { R = { err: String(e) }; }
    apiPost = ap;
    return { mandado, cola: getPending().map(q => q.id), aviso: window._t.filter(t => /página de antes/.test(t)).length, R };
  });
  chk('6a. lo que dejó una página vieja va SIN im; lo que encoló esta, CON im', r.mandado.q1 === undefined && r.mandado.q2 === 10, r.mandado);
  chk('6b. si el servidor dice «actualizar» por fotos, sale de la cola y se avisa', r.cola.indexOf('q1') < 0 && r.aviso === 1, r);
  r = await page.evaluate(async () => {
    const esp = ms => new Promise(res => setTimeout(res, ms));
    const srv = { id: 'q3', oc: '12-951', cliente: 'TOCADA', vendedor: 'Isabel Robledo', fecha: '2026-12-16', turno: 'AM', productos: [{ desc: 'X', medida: '90x190', cant: 1, precio: 900 }], saldo: 0, acuenta: 900, pagado: true, metodoPago: '~QR BISA 900 @2026-12-14 #1 %B1 %B2 %B3 %B4 %B5 %B6', ts: Date.now(), fotos: [], rev: 5 };
    const vieja = Object.assign({}, srv, { metodoPago: '~QR BISA 900 @2026-12-14 #1 %B1 %B2 %B3 %B4' });
    localStorage.setItem(LS_PEND, JSON.stringify([vieja])); upsert(JSON.parse(JSON.stringify(vieja)));
    const q = JSON.parse(JSON.stringify(findById('q3'))); q.observaciones = 'toqué algo'; queuePending(q);   // la persona la toca antes de que salga la cola
    const marcadaAlTocar = imColaEs(getPending().filter(x => x.id === 'q3')[0]);
    const mandado = {}; CONNECTED = true; window._t = [];
    const ap = apiPost, al = apiList;
    apiPost = function (b) { if (b.action !== 'save') return ap(b); mandado[b.pedido.id] = b.im; return Promise.resolve(!b.im ? { ok: false, error: 'actualizar', motivo: 'fotos', version: '2026-12-14-a' } : { ok: true, pedido: b.pedido }); };
    apiList = function () { return Promise.resolve({ ok: true, pedidos: [srv] }); };
    await flushPending(); await esp(400);
    const pantalla = (findById('q3') || {}).metodoPago;
    apiPost = ap; apiList = al;
    return { marcadaAlTocar, im: mandado.q3, pantalla, cola: getPending().filter(x => x.id === 'q3').length };
  });
  chk('6c. tocar el pedido antes de que salga la fila vieja NO la «blanquea»: sale sin im y el servidor la frena', r.marcadaAlTocar === false && r.im === undefined && r.cola === 0, r);
  chk('6d. después del rechazo, la pantalla trae de la planilla las 6 fotos', /%B6/.test(r.pantalla || ''), r.pantalla);
  r = await page.evaluate(async () => {
    const vieja = { id: 'q4', oc: '12-952', cliente: 'DIRECTO', vendedor: 'Isabel Robledo', fecha: '2026-12-16', turno: 'AM', productos: [{ desc: 'X', medida: '90x190', cant: 1, precio: 900 }], saldo: 0, acuenta: 900, pagado: true, metodoPago: '~QR BISA 900 @2026-12-14 #1 %C1 %C2 %C3 %C4', ts: Date.now(), fotos: [], rev: 5 };
    localStorage.setItem(LS_PEND, JSON.stringify([vieja])); upsert(JSON.parse(JSON.stringify(vieja)));
    const q = JSON.parse(JSON.stringify(findById('q4'))); q.entregado = true; queuePending(q);   // la cola ve la fila vieja: el pedido queda sospechoso
    let body = null; const ap = apiPost; apiPost = function (b) { if (b.action === 'save') body = b; return Promise.resolve({ ok: true, pedido: b.pedido }); };
    try { await apiSaveAhora(JSON.parse(JSON.stringify(findById('q4')))); } catch (e) {}
    apiPost = ap;
    return { im: body && body.im, mando: !!body };
  });
  chk('6e. un guardado DIRECTO (sin cola) de un pedido bajo sospecha también sale sin im', r.mando && r.im === undefined, r);
  console.log('\n── 6b. Después de un rechazo por fotos (3ª revisión de Fable) ──');
  r = await page.evaluate(async () => {
    const esp = ms => new Promise(res => setTimeout(res, ms));
    const base = (id, mp, rev) => ({ id, oc: '12-9' + id, cliente: 'C ' + id, vendedor: 'Isabel Robledo', fecha: '2026-12-16', turno: 'AM', productos: [{ desc: 'X', medida: '90x190', cant: 1, precio: 900 }], saldo: 0, acuenta: 900, pagado: true, metodoPago: mp, ts: Date.now(), fotos: [], rev: rev });
    const o = {}; const ap = apiPost, al = apiList; CONNECTED = true;
    // E1: la fila vieja + otra detrás que tarda
    const srv = base('e1', '~QR BISA 900 @2026-12-14 #1 %B1 %B2 %B3 %B4 %B5 %B6', 5), vieja = Object.assign({}, srv, { metodoPago: '~QR BISA 900 @2026-12-14 #1 %B1 %B2 %B3 %B4' });
    const otra = base('e1b', '~QR BISA 900 @2026-12-14 #1 %Z1', 2);
    localStorage.setItem(LS_PEND, JSON.stringify([vieja])); upsert(JSON.parse(JSON.stringify(vieja))); upsert(JSON.parse(JSON.stringify(otra)));
    setPending(getPending().concat([otra]));
    apiPost = function (b) { if (b.action !== 'save') return ap(b);
      if (b.pedido.id === 'e1') return Promise.resolve(!b.im ? { ok: false, error: 'actualizar', motivo: 'fotos' } : { ok: true, pedido: b.pedido });
      return new Promise(res => setTimeout(() => res({ ok: true, pedido: Object.assign({}, b.pedido, { rev: 3 }) }), 800)); };
    apiList = function () { return new Promise(res => setTimeout(() => res({ ok: true, pedidos: [JSON.parse(JSON.stringify(srv)), Object.assign({}, otra, { rev: 3 })] }), 100)); };
    await flushPending(); await esp(400);
    o.e1Pant = findById('e1').metodoPago;
    let body = null; apiPost = function (b) { if (b.action === 'save') body = b; return Promise.resolve({ ok: true, pedido: b.pedido }); };
    const q = JSON.parse(JSON.stringify(findById('e1'))); q.observaciones = 'toco'; await apiSaveAhora(q);
    o.e1Mp = body && body.pedido.metodoPago;
    // E2: un retiro
    const sr = { id: '__ret_x1__', fecha: '', vendedor: 'Isabel Robledo', cliente: 'RETIRO', fotos: ['f1','f2','f3','f4','f5','f6'], rev: 4, ts: Date.now() };
    localStorage.setItem(LS_PEND, JSON.stringify([Object.assign({}, sr, { fotos: ['f1','f2','f3','f4'] })]));
    apiPost = function (b) { if (b.action !== 'save') return ap(b); return Promise.resolve(!b.im ? { ok: false, error: 'actualizar', motivo: 'fotos' } : { ok: true, pedido: b.pedido }); };
    apiList = function () { return Promise.resolve({ ok: true, pedidos: [JSON.parse(JSON.stringify(sr)), JSON.parse(JSON.stringify(srv))] }); };
    await flushPending(); await esp(300);
    o.retEnState = STATE.some(p => String(p.id) === '__ret_x1__');
    o.retFotos = (RETIROS || []).filter(x => x.id === '__ret_x1__').map(x => (x.fotos || []).length)[0];
    // E4: la relectura falla → sigue sospechoso y su guardado va sin im
    const s3 = base('e3', '~QR BISA 900 @2026-12-14 #1 %D1 %D2 %D3 %D4 %D5 %D6', 5);
    localStorage.setItem(LS_PEND, JSON.stringify([Object.assign({}, s3, { metodoPago: '~QR BISA 900 @2026-12-14 #1 %D1 %D2 %D3 %D4' })]));
    upsert(JSON.parse(JSON.stringify(Object.assign({}, s3, { metodoPago: '~QR BISA 900 @2026-12-14 #1 %D1 %D2 %D3 %D4' }))));
    apiList = function () { return Promise.reject(new Error('Failed to fetch')); };
    await flushPending(); await esp(300);
    o.e3Sosp = imColaLeer().__s.e3;
    body = null; apiPost = function (b) { if (b.action === 'save') body = b; return Promise.resolve({ ok: true, pedido: b.pedido }); };
    await apiSaveAhora(JSON.parse(JSON.stringify(findById('e3')))); o.e3Im = body && body.im;
    // el formulario abierto sobre ese pedido: la lectura buena no lo da por arreglado
    delete SAVE_ULTIMO.e3; EDIT_ID = 'e3';
    STATE = mergePending([JSON.parse(JSON.stringify(s3))]); o.e3SospForm = imColaLeer().__s.e3;
    EDIT_ID = null; STATE = mergePending([JSON.parse(JSON.stringify(s3))]); o.e3SospFin = imColaLeer().__s.e3; o.e3Pant = findById('e3') && findById('e3').metodoPago;
    apiPost = ap; apiList = al;
    return o;
  });
  chk('6f. con otra fila detrás que tarda: la pantalla queda con las 6 fotos y el próximo guardado las manda todas', /%B6/.test(r.e1Pant || '') && /%B6/.test(r.e1Mp || ''), r);
  chk('6g. un retiro rechazado: no entra a los pedidos y la ventana de retiros queda con sus 6 fotos', r.retEnState === false && r.retFotos === 6, r);
  chk('6h. si la relectura falla, sigue sospechoso y su guardado sale sin im (el servidor cuida las fotos)', r.e3Sosp === 2 && r.e3Im === undefined, r);
  chk('6i. con el formulario abierto sobre ese pedido sigue sospechoso; cerrado, la lectura buena lo libera con las 6 fotos', r.e3SospForm === 2 && r.e3SospFin === undefined && /%D6/.test(r.e3Pant || ''), r);
  chk('sin errores de la página', !err.length, err.slice(0, 3));
  await browser.close();
  console.log('\n' + PASS + ' bien · ' + FAIL + ' mal');
  process.exit(FAIL ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
