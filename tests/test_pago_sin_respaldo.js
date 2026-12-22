/* 🛑 (22/12, dueño con la 12-197 de Bs 7.336 y comprobantes por 3.336: «gravísimo… permite poner pagado si los comprobantes no coinciden y no hay alerta
   de error para Contabilidad o para mí») PAGADO SIN RESPALDO (`crs*`) y la fecha leída al revés (`iacFechaBien`). Clientes y fotos inventados; nada
   sale a la red. Se corre: node tests/test_pago_sin_respaldo.js */
const { chromium } = require('/opt/node22/lib/node_modules/playwright');
const path = require('path');
let PASS = 0, FAIL = 0;
const chk = (l, c, e) => { c ? PASS++ : FAIL++; console.log((c ? '✓' : '✗'), l, e != null ? ('· ' + JSON.stringify(e).slice(0, 500)) : ''); };
const PEDIDOS = process.env.PEDIDOS || path.resolve('pedidos.html');
(async () => {
  const browser = await chromium.launch({ executablePath: '/opt/pw-browsers/chromium-1194/chrome-linux/chrome', args: ['--no-sandbox'] });
  const page = await browser.newPage({ viewport: { width: 1366, height: 900 }, timezoneId: 'America/La_Paz' });
  const err = []; page.on('pageerror', e => err.push(e.message)); page.on('dialog', d => d.accept());
  await page.route(/^https?:/, r => r.abort());
  await page.clock.setFixedTime(new Date('2026-12-21T16:00:00-04:00'));
  await page.goto('file://' + PEDIDOS, { waitUntil: 'load' }); await page.waitForTimeout(1000);
  await page.evaluate(() => {
    CONNECTED = true; CARGA_GEN++; CARGA_ESTADO = 'ok'; try { clearTimeout(CARGA_TIMER); clearInterval(CARGA_TIC); } catch (e) {}
    loadFromServer = function () {}; apiList = function () { return Promise.resolve({ ok: true, pedidos: JSON.parse(JSON.stringify(STATE)) }); };
    window.CRS_PRUEBA = 1;
    window.C = function (m, ref, x) { return Object.assign({ cp: true, le: true, m: m, mo: 'BOB', f: '2026-12-16', bd: 'Banco Económico', ref: ref, ti: 'qr' }, x || {}); };
    window.NOTA = function (ne) { return { cp: false, le: true, m: 0, nv: 1, nt: 5000, ne: ne || 0, ref: '', ti: 'otro' }; };
    IAC.res = { A1: C(3000, '900001'), A2: C(330, '900002'), A3: C(6, '900003'), N0: NOTA(0), B1: C(1595, '900010'), E1: C(390, '900020'), NE: NOTA(600), R1: C(1000, '000900030'), R2: C(1000, '900030'), T1: C(1500, '900040'),
      BO: { cp: true, le: false, m: 0, ti: 'qr' }, X1: C(500, '900050'), X2: C(500, ''), V1: { cp: false, le: true, m: 0, ti: 'otro' }, AN: C(4000, '900060') };
    window.S = function (id, m, fotos, x) { return Object.assign({ id: id, oc: '12-9' + id, nota: '1' + id, cliente: 'CLIENTE ' + id, celular: '70000001', vendedor: 'Juan Pablo Paredes', fecha: '2026-12-17', turno: 'AM', zona: 'Sur', direccion: 'Calle 2',
      productos: [{ desc: 'COLCHON', medida: '140x190', cant: 1, precio: m }], saldo: 0, acuenta: 0, pagado: true, metodoPago: 'QR Económico ' + m + ' @2026-12-16 #1 ' + fotos.map(f => '%' + f).join(' ') + ' ', ts: Date.now() - 864e5, fotos: [] }, x || {}); };
    window.PON = function (L) { STATE = L; SALDO_GEN++; CRS_MEMO = null; IAS.rec = null; };
    window.K = function (id) { var e = crsPend(findById(id)); return e ? { k: e.k, falta: e.falta, o: e.otras.length } : null; };
  });

  console.log('\n── 1. La cuenta ──');
  let r = await page.evaluate(() => {
    const o = {};
    PON([S('01', 7336, ['A1', 'A2', 'A3', 'N0']), S('02', 4785, ['B1']), S('03', 1595, ['B1'].map(() => 'T1'))]);
    o.a = K('01'); o.b = K('02'); o.c = K('03');
    PON([S('04', 990, ['E1', 'NE'])]); o.efe = K('04'); o.efeT = crsTxt(crsPend(findById('04')));
    PON([S('05', 1000, ['R1']), S('06', 1000, ['R2'])]); o.rep = [K('05'), K('06')]; o.suma = crsSuma(crsLista(''));
    PON([S('07', 600, ['T1']), S('08', 900, ['T1'])]); o.dos = [K('07'), K('08')];
    PON([S('09', 700, ['BO'])]); o.nl = K('09'); PON([S('10', 700, ['N0'])]); o.sin = K('10');
    PON([S('11', 700, ['A1', 'SINLEER'])]); o.leyo = K('11'); PON([S('12', 9000, ['A1', 'SINLEER'])]); o.pe = K('12');
    PON([S('13', 700, ['V1'], { metodoPago: 'Tarjeta 700 @2026-12-16 #1 %V1' })]); o.tar = K('13');
    PON([S('14', 700, [], { metodoPago: 'Efectivo 700 @2026-12-16 #1 %N0' })]); o.ef = K('14');
    PON([S('15', 7336, ['A1'], { metodoPago: 'QR Económico 7336 @2026-11-16 #1 %A1' })]); o.nov = K('15');
    PON([S('16', 3000.01, ['A1'])]); o.cent = K('16');
    PON([S('17', 3000, ['A1'], { metodoPago: 'QR Económico 3000 @2026-12-16 #1 %A2 ; QR Económico 336 @2026-12-16 #2 %A1 %A3' })]); o.cruz = K('17');
    return o;
  });
  chk('1a. 7.336 anotados y comprobantes por 3.000 + 330 + 6: faltan 4.000', r.a && r.a.k === 'menos' && r.a.falta === 4000, r.a);
  chk('1b. 4.785 anotados y un solo comprobante de 1.595: faltan 3.190', r.b && r.b.falta === 3190, r.b);
  chk('1c. la nota dice 390 QR + 600 efectivo: pide anotar el efectivo aparte, sin decir que falta plata', r.efe && r.efe.k === 'efe' && /fueron en efectivo/.test(r.efeT) && !/faltan/.test(r.efeT), [r.efe, r.efeT]);
  chk('1d. el mismo N° (con ceros adelante) en dos ventas de 1.000: salta en las dos y suma 1.000 una vez', r.rep.every(x => x && x.k === 'rep' && x.falta === 1000 && x.o === 1) && r.suma === 1000, [r.rep, r.suma]);
  chk('1e. una transferencia de 1.500 que paga dos ventas (600 + 900): bien', r.dos[0] === null && r.dos[1] === null, r.dos);
  chk('1f. foto borrosa: «no se pudo leer»; solo la nota de venta: «sin comprobante»', r.nl && r.nl.k === 'nl' && r.sin && r.sin.k === 'sin', [r.nl, r.sin]);
  chk('1g. con una foto sin leer no se afirma nada (y si lo leído ya alcanza, bien)', r.leyo === null && r.pe === null, [r.leyo, r.pe]);
  chk('1h. el voucher de tarjeta que no se pudo leer y el efectivo no saltan; noviembre tampoco', r.tar === null && r.ef === null && r.nov === null, [r.tar, r.ef, r.nov]);
  chk('1i. un centavo cuenta', r.cent && r.cent.falta === 0.01, r.cent);
  chk('1j. dos pagos con las fotos cruzadas que suman justo: bien', r.cruz === null, r.cruz);

  console.log('\n── 2. No dice «Pagado» y se ve en todos lados ──');
  r = await page.evaluate(async () => {
    UNLOCKED = true; window.CTA_ANCHA_PRUEBA = 1; window.RIESGO_PRUEBA = 1;
    PON([S('01', 7336, ['A1', 'A2', 'A3', 'N0'], { entregado: true }), S('02', 4785, ['B1'], { fecha: '2026-12-22', vendedor: 'Mauricio Merida', maps: 'https://www.google.com/maps?q=-17.78,-63.18' }), S('20', 3000, ['AN'], { metodoPago: 'QR Económico 3000 @2026-12-16 #1 %AN' })]);
    const o = {}, p = findById('01'), ok = findById('20');
    o.pago = contaPagoHtml(p); o.okPago = contaPagoHtml(ok); o.k3 = ctaK3Html(p, 0); o.okK3 = ctaK3Html(ok, 0); o.card = misCardHtml(p);
    const it = L => L.filter(x => x.ic === '🛑')[0];
    o.adm = it(admHacerDatos()); o.vend = it(misHacerDatos('Mauricio Merida', STATE.filter(q => q.vendedor === 'Mauricio Merida'))); o.otra = it(misHacerDatos('Isabel Robledo', []));
    renderConta(); o.conta = it(cxHacerDatos([], { nDebe: 0, saldo: 0 }));
    o.asisV = (UNLOCKED = false, crsAviso('mis', 'Mauricio Merida')); o.asisNo = crsAviso('conta', ''); UNLOCKED = true; o.asisA = crsAviso('conta', '');
    const R = riesgoDatos(); o.rsg = R.R.map(x => x.id); o.rsgT = riesgoResumen(R);
    crsAbrir(''); await new Promise(r => setTimeout(r, 60)); o.lista = document.getElementById('modal-box').innerText; o.ord = o.lista.indexOf('CLIENTE 02') < o.lista.indexOf('CLIENTE 01'); closeModal();
    o.pag = [p.pagado, p.saldo];
    return o;
  });
  chk('2a. la tabla, la ficha y Mis pedidos dicen «PAGO SIN RESPALDO · faltan Bs 4.000»', /PAGO SIN RESPALDO · faltan Bs 4\.000/.test(r.pago) && /PAGO SIN RESPALDO/.test(r.card) && /Sin respaldo/.test(r.k3) && !/✅ Pagado/.test(r.k3), [r.pago, r.k3]);
  chk('2b. la que está cubierta sigue diciendo «PAGADO»', />PAGADO</.test(r.okPago) && /✅ Pagado/.test(r.okK3), [r.okPago]);
  chk('2c. en rojo en «Para hacer» de Administración, Contabilidad y su vendedora (no la de otra)', r.adm && r.adm.sev === 'r' && r.adm.n === 2 && /7\.190/.test(r.adm.t) && r.conta && r.conta.n === 2 && r.vend && r.vend.n === 1 && !r.otra, [r.adm, r.conta && r.conta.n, r.vend && r.vend.t]);
  chk('2d. Bloki: a Contabilidad con la contraseña todo, a la vendedora lo suyo, sin contraseña nada en Contabilidad', r.asisA && /2 ventas/.test(r.asisA.t) && r.asisV && /3\.190/.test(r.asisV.t) && !r.asisNo, [r.asisA && r.asisA.t, r.asisV && r.asisV.t]);
  chk('2e. la que sale mañana está en «Entregas en riesgo»', r.rsg.indexOf('02') >= 0 && /sin respaldo/.test(r.rsgT), [r.rsg, r.rsgT]);
  chk('2f. la lista pone primero la que todavía no se entregó y lo dice', r.ord && /todavía estás a tiempo/.test(r.lista), r.lista.slice(0, 200));
  chk('2g. no toca «pagado» ni el saldo', r.pag[0] === true && r.pag[1] === 0, r.pag);

  console.log('\n── 3. Confirmar en el banco ──');
  r = await page.evaluate(async () => {
    const o = {}; window.persistPedido = function (p) { o.g = JSON.parse(JSON.stringify(p)); };
    UNLOCKED = false; o.btnSin = /Lo vi en el banco/.test(crsFichaHtml(findById('01'))); crsConfirmar('01'); o.sinClave = !!o.g;
    UNLOCKED = true; o.btn = /Lo vi en el banco/.test(crsFichaHtml(findById('01'))); window.prompt = () => ''; crsConfirmar('01'); o.vacio = !!o.g;
    window.prompt = () => 'extracto del Económico 16/12'; crsConfirmar('01'); CRS_MEMO = null; o.des = K('01'); o.f = crsFichaHtml(findById('01')); o.pago = contaPagoHtml(findById('01'));
    const h = heredarMarcas([{ desc: 'OTRO', medida: '90x190', cant: 1, precio: 5 }], findById('01').productos); o.her = !!h[0].crs;
    findById('01').metodoPago = findById('01').metodoPago.replace('7336', '8000'); CRS_MEMO = null; o.cambio = K('01');
    return o;
  });
  chk('3a. sin la contraseña no hay botón ni se confirma; sin decir dónde, tampoco', !r.btnSin && !r.sinClave && r.btn && !r.vacio, r);
  chk('3b. confirmado: vuelve a «PAGADO» y la ficha dice quién y dónde lo vio', r.des === null && /Confirmado en el banco/.test(r.f) && /extracto del Económico/.test(r.f) && />PAGADO</.test(r.pago), r.f);
  chk('3c. corregir el pedido no lo borra; si cambia el monto, hay que confirmar de nuevo', r.her && r.cambio && r.cambio.falta === 4664, [r.her, r.cambio]);

  console.log('\n── 4. La fecha al revés ──');
  r = await page.evaluate(() => {
    const x = (f, c, tienda) => ({ p: S('30', 1480, ['L1']), f: c, fCarga: c, ant: true, monto: 1480, met: 'QR Económico', metB: 'QR', ban: 'Económico', comps: ['L1'] });
    const pr = (leida, carga) => { IAC.res.L1 = C(1480, '900070', { f: leida }); const c = iacComparar(x(leida, carga), {}); return { est: c.est, k: (c.mot || []).map(m => m.k + ':' + m.fFoto), t: c.txt }; };
    return { laura: pr('2026-03-12', '2026-12-03'), nat: pr('2026-12-01', '2026-12-08'), cerca: pr('2026-02-12', '2026-12-03'), normal: pr('2026-12-14', '2026-12-16'), igual: pr('2026-12-12', '2026-12-12') };
  });
  chk('4a. «03/12» leído como 12 de marzo, con la venta del 03/12: coincide', r.laura.est === 'ok' && /03\/12/.test(r.laura.t), r.laura);
  chk('4b. pagó el 01/12 y la venta es del 08/12: sigue diciendo otra fecha', r.nat.est === 'mal' && r.nat.k[0] === 'dia:2026-12-01', r.nat);
  chk('4c. leído 12 de febrero con la venta del 03/12: dice 02/12, no febrero', r.cerca.k[0] === 'dia:2026-12-02', r.cerca);
  chk('4d. las fechas normales no se tocan', r.normal.k[0] === 'dia:2026-12-14' && r.igual.est === 'ok', [r.normal, r.igual]);

  console.log('\n── 5. Al guardar el formulario ──');
  r = await page.evaluate(() => {
    IAS.mias = {}; PON([]); const p = S('40', 7336, ['A1', 'A2', 'A3']); const o = { sinSubir: crsDe(p, true) };
    IAS.mias.A1 = 1; const e = crsDe(p, true); o.k = e && e.k; o.f = e && e.falta;
    PON([S('41', 3000, ['A1'])]); const e2 = crsDe(S('42', 3000, ['A1']), true); o.rep = e2 && e2.k + e2.falta;
    o.gate = /crsDe\(rec, true\)/.test(String(submitPedido)) || /crsDe\(rec, true\)/.test(document.documentElement.innerHTML); return o;
  });
  chk('5a. mira solo si se subió una foto en esta pantalla; dice lo que falta y si ya está en otra venta', r.sinSubir === null && r.k === 'menos' && r.f === 4000 && r.rep === 'rep3000' && r.gate, r);
  chk('6. sin errores de la página', err.length === 0, err);
  await browser.close(); console.log(`\n${PASS} bien · ${FAIL} mal`); process.exit(FAIL ? 1 : 0);
})();
