/* 💵 (14/12, dueño con la venta 12-202: «el comprobante dice 1.900… ¿acaso Claude no lee los comprobantes?», «debió mencionar saldo a favor
   o pago de más» → «sí, ármalo y publica») EL COMPROBANTE CONTRA LO ANOTADO Y CONTRA EL TOTAL DE LA VENTA (`cpv*`).
   1. La cuenta: comprobante 1.900 / anotado 1.750 / venta 1.750 → Bs 150 a favor; con las almohadas cargadas (venta 1.900) → falta anotar 150;
      con el pago corregido → nada. 2. Las respuestas («devolver» queda pendiente, «otro motivo» explicado). 3. «Para hacer» de la vendedora.
   4. La ficha (Contabilidad y Mis pedidos). 5. Guardar el formulario con la foto recién subida: frena sin respuesta; «devolver» guarda con
   la respuesta anotada. Clientes y fotos inventados; nada sale a la red. Se corre: node tests/test_comprobante_total.js */
const { chromium } = require('/opt/node22/lib/node_modules/playwright');
const path = require('path');
let PASS = 0, FAIL = 0;
const chk = (l, c, e) => { c ? PASS++ : FAIL++; console.log((c ? '✓' : '✗'), l, e != null ? ('· ' + (typeof e === 'string' ? e : JSON.stringify(e)).slice(0, 400)) : ''); };
const PEDIDOS = process.env.PEDIDOS || path.resolve('pedidos.html');
(async () => {
  const browser = await chromium.launch({ executablePath: '/opt/pw-browsers/chromium-1194/chrome-linux/chrome', args: ['--no-sandbox'] });
  const page = await browser.newPage({ viewport: { width: 1366, height: 900 }, timezoneId: 'America/La_Paz' });
  const err = []; page.on('pageerror', e => err.push(e.message)); page.on('dialog', d => d.accept());
  await page.route(/^https?:/, r => r.abort());
  await page.clock.setFixedTime(new Date('2026-12-14T16:00:00-04:00'));
  await page.goto('file://' + PEDIDOS, { waitUntil: 'load' }); await page.waitForTimeout(1200);
  await page.evaluate(() => {
    CONNECTED = true; CARGA_GEN++; CARGA_ESTADO = 'ok'; try { clearTimeout(CARGA_TIMER); clearInterval(CARGA_TIC); } catch (e) {}
    loadFromServer = function () {}; apiList = function () { return Promise.resolve({ ok: true, pedidos: JSON.parse(JSON.stringify(STATE)) }); };
    window.CPV_PRUEBA = 1;
    IAC.res.F1 = { cp: true, le: true, m: 1900, mo: 'BOB', f: '2026-12-14', bo: 'Yasta', ref: '1414696515', ti: 'transferencia' };
    IAC.res.F2 = { cp: false, le: true, m: 0, mo: 'BOB', f: '2026-12-14', ref: '001320', ti: 'otro', nv: 1, nt: 1900 };
    window.V = function (prods, mp) { return { id: 'v1', oc: '12-990', nota: '1320', cliente: 'CLIENTA INVENTADA', celular: '70000002', vendedor: 'Juan Pablo Paredes', fecha: '2026-12-16', turno: 'AM',
      zona: 'Sur', direccion: 'Calle 2', productos: prods, saldo: 0, acuenta: 0, pagado: false, metodoPago: mp || '~QR Ganadero 1750 @2026-12-14 #1320 %F1 %F2', ts: Date.now(), fotos: [] }; };
    window.P2 = function () { return [{ desc: 'COLCHON ORTOPEDICO SUEÑA', medida: '140x190', codigo: 'COLT0028', cant: 1, precio: 910 }, { desc: 'COLCHON ORTOPEDICO SUEÑA', medida: '105x190', codigo: 'COLT0029', cant: 1, precio: 840 }]; };
    window.P3 = function () { return P2().concat([{ desc: 'ALMOHADA', medida: '50x70', codigo: 'CD1403', cant: 2, precio: 75 }]); };
  });

  console.log('\n── 1. La cuenta ──');
  let r = await page.evaluate(() => {
    const a = V(P2()); a.saldo = 0; a.pagado = true; const ea = cpvEstado(a);
    const b = V(P3()); b.saldo = 150; const eb = cpvEstado(b);
    const c = V(P3(), '~QR Ganadero 1900 @2026-12-14 #1320 %F1 %F2'); c.saldo = 0; c.pagado = true; const ec = cpvEstado(c);
    return { ea, ta: cpvTxt(ea), eb, tb: cpvTxt(eb), ec, pc: cpvPendiente(c) };
  });
  chk('1a. comprobante 1.900, anotado 1.750 y la venta suma 1.750: Bs 150 a favor del cliente', r.ea && r.ea.favor === 150 && r.ea.mas && /150 a favor del cliente/.test(r.ta), r);
  chk('1b. con las almohadas (la venta suma 1.900): falta anotar 150, sin saldo a favor', r.eb && r.eb.favor === 0 && r.eb.dif === 150 && /falta anotar Bs 150/.test(r.tb), r);
  chk('1c. con el pago corregido a 1.900: cuadra, nada que hacer', r.ec && r.ec.favor === 0 && !r.ec.mas && r.pc === null, r);

  console.log('\n── 2. Las respuestas ──');
  r = await page.evaluate(() => {
    const a = V(P2()); a.saldo = 0; a.pagado = true; const sig = cpvEstado(a).sig;
    const d = JSON.parse(JSON.stringify(a)); d.productos.forEach(x => { x.cpv = { r: 'dev', x: '', sig, t: Date.now(), q: 'Juan Pablo Paredes' }; });
    const o = JSON.parse(JSON.stringify(a)); o.productos.forEach(x => { x.cpv = { r: 'otro', x: 'deja a cuenta de otra compra', sig, t: Date.now(), q: 'Juan Pablo Paredes' }; });
    const viejo = JSON.parse(JSON.stringify(a)); viejo.productos.forEach(x => { x.cpv = { r: 'otro', x: 'x', sig: '1|1|1|1', t: 1, q: 'X' }; });
    return { sin: (cpvPendiente(a) || {}).k, dev: (cpvPendiente(d) || {}).k, otro: (cpvPendiente(o) || {}).k, viejo: (cpvPendiente(viejo) || {}).k,
      lista: cpvLista([a, d, o]).map(x => x.P.k).join(','), fdev: cpvFichaHtml(d), fotro: cpvFichaHtml(o) };
  });
  chk('2a. sin respuesta → pendiente; «devolver» → pendiente de devolver; «otro motivo» → explicado; una respuesta de otros números no vale', r.sin === 'sin' && r.dev === 'dev' && r.otro === 'otro' && r.viejo === 'sin', r);
  chk('2b. «Para hacer» lleva la pendiente y la de devolver, no la explicada', r.lista === 'sin,dev', r.lista);
  chk('2c. la ficha dice «Hay que devolverle Bs 150» y la explicada dice el motivo', /Hay que devolverle Bs 150/.test(r.fdev) && /deja a cuenta de otra compra/.test(r.fotro), r);

  console.log('\n── 3. «Para hacer» de la vendedora y 4. la ficha ──');
  r = await page.evaluate(async () => {
    const a = V(P2()); a.saldo = 0; a.pagado = true; STATE = [a]; saveMirror(); UNLOCKED = true;
    const I = misHacerDatos('Juan Pablo Paredes', STATE).filter(o => o.ic === '💵')[0];
    showContaModal('v1'); await new Promise(r => setTimeout(r, 80));
    const conta = (document.getElementById('modal-box') || {}).innerText || ''; closeModal();
    showMisModal('v1'); await new Promise(r => setTimeout(r, 80));
    const mis = (document.getElementById('modal-box') || {}).innerText || ''; closeModal();
    return { it: I ? { t: I.t, s: I.s, sev: I.sev } : null, conta: /El comprobante no coincide/.test(conta) && /150 a favor del cliente/.test(conta), mis: /El comprobante no coincide/.test(mis) };
  });
  chk('3a. «Para hacer» de Juan Pablo: en rojo, «Comprobante que no coincide con la venta» y la cuenta', r.it && r.it.sev === 'r' && /no coincide/.test(r.it.t) && /150 a favor/.test(r.it.s), r);
  chk('4a. la ficha de Contabilidad y la de Mis pedidos lo muestran', r.conta && r.mis, r);

  console.log('\n── 5. Guardar el formulario ──');
  r = await page.evaluate(async () => {
    const esp = ms => new Promise(res => setTimeout(res, ms));
    const a = V(P2()); a.saldo = 0; a.pagado = true; a.acuenta = 0; STATE = [a]; saveMirror();
    IAS.mias.F1 = Date.now();
    let mandado = null; const ap = apiPost;
    apiPost = function (b) { if (b.action === 'save') { mandado = b.pedido; return Promise.resolve({ ok: true, pedido: Object.assign({}, b.pedido, { rev: Date.now() }) }); } return ap(b); };
    const po = window.preguntaOpcionYa; let preguntado = '';
    window.preguntaOpcionYa = function (t, o) { if (/comprobante no coincide/.test(t)) { preguntado = t; return window._resp; } return po.apply(this, arguments); };
    window._resp = 'prod';
    editPedido('v1'); await esp(250);
    try { submitPedido(); } catch (e) {} await esp(500);
    const frena = { mandado: !!mandado, preg: preguntado };
    window._resp = 'dev'; preguntado = ''; mandado = null;
    try { submitPedido(); } catch (e) {} await esp(900);
    const cpv = mandado && mandado.productos && mandado.productos[0] && mandado.productos[0].cpv;
    apiPost = ap; window.preguntaOpcionYa = po;
    return { frena, guarda: !!mandado, preg: preguntado, cpv };
  });
  chk('5a. con la foto recién subida y leída, guardar pregunta y «Falta cargar un producto» NO guarda', !r.frena.mandado && /150 a favor/.test(r.frena.preg), r.frena);
  chk('5b. «Está bien: hay que devolverle» guarda con la respuesta anotada en la venta', r.guarda && r.cpv && r.cpv.r === 'dev' && !!r.cpv.sig, r);
  console.log('\n── 6. Una transferencia que paga dos ventas y 7. contestar desde la ficha ──');
  r = await page.evaluate(async () => {
    const a = V(P2()); a.saldo = 0; a.pagado = true;
    const b = V([{ desc: 'ALMOHADA', medida: '50x70', codigo: 'CD1403', cant: 2, precio: 75 }], '~QR Ganadero 150 @2026-12-14 #1321 %F1'); b.id = 'v2'; b.oc = '12-991'; b.saldo = 0; b.pagado = true;
    STATE = [a, b]; saveMirror();
    const comp = { a: cpvPendiente(findById('v1')), b: cpvPendiente(findById('v2')) };
    STATE = [V(P2())]; STATE[0].saldo = 0; STATE[0].pagado = true; saveMirror();
    let mandado = null; const ap = apiPost;
    apiPost = function (x) { if (x.action === 'save') { mandado = x.pedido; return Promise.resolve({ ok: true, pedido: Object.assign({}, x.pedido, { rev: Date.now() }) }); } return ap(x); };
    const pt = window.preguntaTextoYa; window.preguntaTextoYa = function () { return 'dejó a cuenta para otra compra'; };
    const html = cpvFichaHtml(findById('v1'));
    cpvResponder('v1', 'otro'); await new Promise(r => setTimeout(r, 400));
    window.preguntaTextoYa = pt; apiPost = ap;
    return { comp, botones: /Está bien: hay que devolverle Bs 150/.test(html) && /escribir por qué/.test(html), cpv: mandado && mandado.productos[0].cpv, despues: (cpvPendiente(findById('v1')) || {}).k };
  });
  chk('6a. la misma transferencia en dos ventas: ninguna de las dos se marca', r.comp.a === null && r.comp.b === null, r.comp);
  chk('7a. la ficha trae los botones para contestar; «Está bien así» guarda el motivo y queda explicado', r.botones && r.cpv && r.cpv.r === 'otro' && /otra compra/.test(r.cpv.x) && r.despues === 'otro', r);
  chk('sin errores de la página', !err.length, err.slice(0, 3));
  await browser.close();
  console.log('\n' + PASS + ' bien · ' + FAIL + ' mal');
  process.exit(FAIL ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
