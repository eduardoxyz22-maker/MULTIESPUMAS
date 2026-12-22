/* 📷💵 LA NOTA DE VENTA ES EL RECIBO DEL EFECTIVO (21/12). El dueño: *«la nota es el comprobante, arma el botón… si paga en efectivo y ya
   subieron la nota de venta, esa es el recibo»*.
   Cuida: con pago en EFECTIVO y la foto de la nota subida, el comprobante ofrece «📷 Usar la foto de la nota de venta como recibo»; tocarlo
   pone la MISMA foto (sin subirla otra vez) y Guardar ya no pide comprobante; al guardar, la foto queda como nota (`nfot`) Y como imagen del
   pago. Con QR o tarjeta no aparece; sin nota subida tampoco. Cambiar la foto de la nota (venta nueva) lleva el recibo a la nueva; quitarla
   la saca de los dos. Datos inventados.   Se corre:  node tests/test_nota_recibo.js   (SHOT=<carpeta> deja una captura) */
const { chromium } = require('/opt/node22/lib/node_modules/playwright');
const path = require('path');
let PASS = 0, FAIL = 0;
const chk = (l, c, e) => { c ? PASS++ : FAIL++; console.log((c ? '✓' : '✗'), l, e != null ? ('· ' + (typeof e === 'string' ? e : JSON.stringify(e)).slice(0, 400)) : ''); };
(async () => {
  const browser = await chromium.launch({ executablePath: '/opt/pw-browsers/chromium-1194/chrome-linux/chrome', args: ['--no-sandbox'] });
  const ctx = await browser.newContext({ viewport: { width: 1500, height: 1000 }, timezoneId: 'America/La_Paz' });
  await ctx.route(/^https:\/\//, r => r.abort());
  const page = await ctx.newPage();
  const errores = []; page.on('pageerror', e => errores.push(e.message));
  page.on('dialog', d => d.accept());
  await page.clock.install({ time: new Date('2026-12-21T10:00:00-04:00') });
  await page.goto('file://' + path.resolve(process.env.PEDIDOS || path.join(__dirname, '..', 'pedidos.html')), { waitUntil: 'load' });
  await page.clock.runFor(400);
  const ev = (f, a) => page.evaluate(f, a).catch(e => ({ __err: String((e && e.message) || e).slice(0, 200) }));
  await ev(() => {
    window.NOTA_FOTO_PRUEBA = 1; CONNECTED = true; UNLOCKED = false;
    var cf = document.getElementById('conn-form'); if (cf) cf.style.display = 'none';
    window._pl = []; apiSave = function (rec) { var g = JSON.parse(JSON.stringify(rec)); window._pl.push(g); return Promise.resolve({ ok: true, pedido: g }); };
    apiList = function () { return Promise.resolve({ ok: true, pedidos: JSON.parse(JSON.stringify(window._pl)) }); };
    window._borradas = []; apiBorrarFoto = function (f) { window._borradas.push(f); return Promise.resolve({ ok: true }); };
    fotoCronometro = function () { return Promise.resolve('data:image/jpeg;base64,QUJDRA=='); };
    window._n = 0; subirFoto = function () { return Promise.resolve({ ok: true, fotoId: 'NOTA' + (++window._n) }); };
    servidorTiene = function () { return false; };
    cruceAntesDeGuardar = function () { return true; };
    STATE = []; saveMirror();
  });
  const llenar = (metodo) => ev(async (metodo) => {
    showView('form'); resetForm();
    document.getElementById('f-fecha').value = '2026-12-23'; segSet('f-turno', 'AM');
    var fv = document.getElementById('f-vendedor'); fv.value = 'Isabel Robledo'; applyVendedorLite(); fv.dispatchEvent(new Event('change'));
    document.getElementById('f-cliente').value = 'CLIENTE DE PRUEBA'; document.getElementById('f-celular').value = '70011223';
    document.getElementById('f-zona').value = 'Norte'; document.getElementById('f-direccion').value = 'CALLE INVENTADA 1';
    document.getElementById('f-nota').value = '5555';
    var box = document.getElementById('f-productos'); box.innerHTML = '';
    addProdRow('TITANIO ICE', '140x190', '', 1, ''); box.lastElementChild.querySelector('.prod-precio').value = '4750'; refreshDelButtons();
    segSet('f-pagado', 'SI'); try { updateMetodoVisibility(); } catch (e) {}
    segSet('f-metodo', metodo); try { updateMetodoVisibility(); } catch (e) {}
    var c = document.getElementById('f-cobrado'); if (c) c.value = '4750';
    try { pintarTotalProds(); } catch (e) {}
    notaFotoPintar();
  }, metodo);
  const estado = () => ev(() => ({ btn: !!document.getElementById('comp-nota-btn'), ok: !!document.querySelector('#f-comp-box .comp-nota.ok'), comps: compsArr(FORM_COMPS).slice(), nota: compsArr(FORM_NOTA_FOTOS).slice(), falta: faltaComprobanteForm() }));
  const subirNota = () => ev(async () => { await notaFotoSubir(new File(['x'], 'nota.jpg', { type: 'image/jpeg' })); await new Promise(r => setTimeout(r, 80)); });

  await llenar('Efectivo');
  let e = await estado();
  chk('1. en efectivo, sin la nota subida, no aparece el botón (y falta el comprobante)', !e.btn && e.falta === true, e);
  await subirNota();
  e = await estado();
  chk('2. con la nota subida aparece «Usar la foto de la nota de venta como recibo»', e.btn && e.nota[0] === 'NOTA1' && e.falta === true, e);
  if (process.env.SHOT) {
    await ev(() => { var w = document.getElementById('wrap-comp'); if (w) w.scrollIntoView({ block: 'center' }); });
    await page.screenshot({ path: path.join(process.env.SHOT, 'recibo-antes.png') });
  }
  await page.click('#comp-nota-btn');
  e = await estado();
  chk('3. tocarlo pone la MISMA foto como recibo (sin subir otra) y ya no falta el comprobante', e.comps.length === 1 && e.comps[0] === 'NOTA1' && e.falta === false && e.ok, e);
  chk('3b. se subió una sola foto', await ev(() => window._n) === 1);
  if (process.env.SHOT) {
    await ev(() => { var w = document.getElementById('wrap-comp'); if (w) w.scrollIntoView({ block: 'center' }); });
    await page.screenshot({ path: path.join(process.env.SHOT, 'recibo-despues.png') });
  }
  // cambiar la nota (venta nueva) → el recibo la sigue
  await ev(async () => { var f = FORM_NOTA_FOTOS; FORM_NOTA_FOTOS = f; });
  await ev(async () => { var a = FORM_NOTA_FOTOS.slice(); notaFotoQuitar(); });
  e = await estado();
  chk('4. quitar la nota la saca también del recibo (y no queda una foto huérfana usada)', e.nota.length === 0 && e.comps.length === 0 && e.btn === false, e);
  await subirNota(); await page.click('#comp-nota-btn');
  e = await estado();
  chk('4b. subirla de nuevo y usarla vuelve a poner el recibo', e.comps[0] === 'NOTA2' && e.falta === false, e);
  const g = await ev(async () => { submitPedido(); await new Promise(r => setTimeout(r, 900)); var u = window._pl[window._pl.length - 1] || {};
    return { nfot: u.productos && u.productos[0] && u.productos[0].nfot, met: u.metodoPago, img: imgsPagoDe(u), fotos: u.fotos }; });
  chk('5. al guardar, la foto queda como nota de venta Y como imagen del pago en efectivo', (g.nfot || [])[0] === 'NOTA2' && /Efectivo/.test(g.met || '') && (g.img || []).indexOf('NOTA2') >= 0, g);
  const bor = await ev(() => window._borradas.slice());
  chk('5b. solo se borró de Drive la que se quitó (NOTA1), nunca la que quedó de nota y recibo', bor.indexOf('NOTA2') < 0 && bor.join() === 'NOTA1', bor);
  for (const m of ['QR', 'Tarjeta']) {
    await llenar(m); await subirNota();
    e = await estado();
    chk('6. con ' + m + ' no aparece el botón (el comprobante es la captura o el voucher)', !e.btn, e);
  }
  for (const m of ['QR', 'Tarjeta']) {
    await llenar('Efectivo'); await subirNota(); await ev(() => document.getElementById('comp-nota-btn').click());   // la ventana de «guardado» del paso 5 sigue abierta
    await ev((m) => document.querySelector('#f-metodo button[data-val="' + m + '"]').click(), m);
    e = await estado();
    chk('6b. la nota puesta como recibo y después cambian a ' + m + ': sale del comprobante y vuelve a pedirlo', e.comps.length === 0 && e.falta === true && e.nota.length === 1, e);
    await ev(() => document.querySelector('#f-metodo button[data-val="Efectivo"]').click());
    e = await estado();
    chk('6c. de vuelta en efectivo, el botón aparece otra vez', e.btn && e.comps.length === 0, e);
  }
  chk('7. sin errores en la página', errores.length === 0, errores.join(' | '));
  await browser.close();
  console.log(`\nnota_recibo :: ${PASS} bien · ${FAIL} mal`);
  process.exit(FAIL ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
