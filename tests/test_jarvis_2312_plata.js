/* 🛡️ (23/12, revisión total de Jarvis) LA PLATA: K01 (el mismo QR para el banco y el efectivo), K02 (dos aparatos con la misma transferencia), K03 (borrar la
   venta que llevaba «es de otra venta»), K04 («Guardar precios y montos»), K05 («Corregir este pago» con saldo a favor), K06 (el faltante del banco tapaba el
   del efectivo), K07 (pago fechado antes de diciembre), K09 (un «está bien así» que ya no vale) y K10 (dos transferencias entre tres ventas).
   Datos inventados, nada sale a la red. Contra otra página: PEDIDOS=…   node tests/test_jarvis_2312_plata.js */
const { chromium } = require('/opt/node22/lib/node_modules/playwright');
const path = require('path'), fs = require('fs');
let PASS = 0, FAIL = 0;
const chk = (l, c, e) => { c ? PASS++ : FAIL++; console.log((c ? '✓' : '✗'), l, e != null ? ('· ' + JSON.stringify(e).slice(0, 420)) : ''); };
const PED = path.resolve(process.env.PEDIDOS || path.join(__dirname, '..', 'pedidos.html'));
(async () => {
  const br = await chromium.launch({ executablePath: '/opt/pw-browsers/chromium', args: ['--no-sandbox'] });
  const cx = await br.newContext({ viewport: { width: 1180, height: 820 }, timezoneId: 'America/La_Paz' }); await cx.route(/^https?:/, r => r.abort());
  const page = await cx.newPage(), err = []; page.on('pageerror', e => err.push(e.message)); page.on('dialog', d => d.accept());
  await page.clock.setFixedTime(new Date('2026-12-23T10:00:00-04:00'));
  await page.goto('file://' + PED, { waitUntil: 'load' }); await page.waitForTimeout(700);
  await page.evaluate(() => {
    CARGA_GEN++; CARGA_ESTADO = 'ok'; try { clearTimeout(CARGA_TIMER); clearInterval(CARGA_TIC); clearInterval(AUTO_TIMER); } catch (e) {}
    window.CPV_PRUEBA = window.CRS_PRUEBA = window.PREG_PRUEBA = 1; window._to = []; toast = m => { _to.push(String(m)); }; apiPost = async () => { throw Error('sin red'); };
    const dia = window._dia = '2026-12-15';
    window.qr = (m, ref) => ({ cp: true, le: true, m, mo: 'BOB', f: dia, bd: 'Banco Económico', ref: ref || '900001', ti: 'qr' });
    window.nota = (nt, ne, nq) => ({ cp: false, le: true, m: 0, mo: 'BOB', nv: 1, nt, ne: ne || 0, nq: nq || 0, ti: 'otro', ref: '' });
    let n = 0;
    window.v = (id, m, foto, met) => ({ id, cliente: 'CASO ' + id, oc: '12-' + (810 + n++), nota: '401', fecha: '2026-12-26', ts: Date.now() - 100000 + n, vendedor: 'Isabel Robledo', pagado: true, saldo: 0, acuenta: 0,
      metodoPago: '~' + (met || 'QR Económico') + ' ' + m + ' @' + dia + ' #401 %' + (foto || id), productos: [{ desc: 'COLCHON SOFT', medida: '180x190', cant: 1, precio: m }] });
    window.pon = (L, R) => { STATE = L; IAC.res = R; IAS.mias = {}; IAS.refsOk = Date.now(); IAS.recK = ''; CPV_OTRAS = { k: '', m: null }; CRS_MEMO = null; UNLOCKED = false; window._g = null; };
    window.ver = () => { CRS_MEMO = null; return { cpv: STATE.map(a => (cpvPendiente(a) || {}).k || '-'), crs: STATE.map(a => (crsPend(a) || {}).falta || 0), resto: STATE.map(a => (cpvOtraCuenta(a) || {}).resto) }; };
    persistPedido = p => { window._g = JSON.parse(JSON.stringify(p)); CRS_MEMO = null; return Promise.resolve({ ok: true, pedido: _g }); };
    window.cerrar = () => { [...document.querySelectorAll('.preg-ov')].forEach(o => { const b = o.querySelector('.preg-no') || o.querySelector('.preg-si'); if (b) b.click(); }); PREG_MEMO = null; };
  });
  const ev = f => page.evaluate(f);
  console.log('\n── K01 y K06 · el efectivo ──');
  let r = await ev(() => { const o = {}, F = a => crsFreno(a, crsPagosDe(a, true), 0, () => {}); let a = v('A', 500, 'q', 'Efectivo'); pon([a], { q: qr(500) }); o.a = [ver().crs[0], F(a)]; cerrar();
    a = v('A', 500, 'q', 'Efectivo'); a.metodoPago += ' + QR Económico 500 @' + _dia + ' #401 %q'; a.productos[0].precio = 1000; pon([a], { q: qr(500) }); o.b = [ver().crs[0], F(a)]; cerrar();
    a = v('A', 500, 'q', 'Efectivo'); a.metodoPago += ' + QR Económico 500 @' + _dia + ' #401 %p'; pon([a], { q: nota(1000, 500, 500), p: qr(500) }); o.c = [ver().crs[0], F(a)];
    a = v('A', 500, 'q', 'Efectivo'); a.metodoPago += ' + QR Económico 500 @' + _dia + ' #401 %p'; pon([a], { q: nota(1000), p: qr(500) }); o.d = [ver().crs[0], F(a)];
    a = v('A', 500, 'q', 'Efectivo'); pon([a], { q: { cp: true, le: true, m: 500, mo: 'BOB', ti: 'efectivo', ref: '' } }); o.e = [ver().crs[0], F(a)];
    a = v('A', 500, 'q'); a.metodoPago += ' + Efectivo 500 @' + _dia + ' #401 %e'; a.productos[0].precio = 1000; pon([a], { q: qr(490), e: nota(10, 10) }); o.f = [ver().crs[0], F(a), crsTxt(crsPend(a)), crsFreno(a, crsPagosDe(a, true), 10, () => {})]; cerrar();
    pon([a], { q: qr(490), e: nota(500, 500) }); o.g = ver().crs[0]; return o; });
  chk('1. efectivo respaldado solo con un QR → no alcanza', r.a[0] === 500 && r.a[1] === false, r.a);
  chk('2. el mismo QR para el banco y el efectivo → faltan 500', r.b[0] === 500 && r.b[1] === false, r.b);
  chk('3. la nota que dice cuánto fue en efectivo → bien', r.c[0] === 0 && r.c[1] === true, r.c);
  chk('4. la nota sin desglose → bien, como siempre', r.d[0] === 0 && r.d[1] === true, r.d);
  chk('5. un recibo de efectivo → bien', r.e[0] === 0 && r.e[1] === true, r.e);
  chk('6. K06 · falta en el banco Y en el efectivo → la suma (500), y dice los dos', r.f[0] === 500 && r.f[1] === false && /BANCO:.*EFECTIVO:/.test(r.f[2]) && r.f[3] === false, r.f);
  chk('7. si solo falta en el banco, solo eso (10)', r.g === 10, r.g);

  r = await ev(async () => { const o = {}; let a = v('A', 500, 'q'); a.metodoPago += ' + Efectivo 500 @' + _dia + ' #401 %e'; a.productos[0].precio = 1000; pon([a], { q: qr(300) }); _to.length = 0;
    o.a = crsFreno(a, crsPagosDe(a, true), 0, () => {}); cerrar(); await new Promise(z => setTimeout(z, 700)); o.b = crsFreno(a, crsPagosDe(a, true), 0, () => {}); cerrar();
    pon([a], { q: qr(500) }); o.c = crsFreno(a, crsPagosDe(a, true), 0, () => {}); const F = () => { const z = crsFreno(a, crsPagosDe(a, true), 0, () => {}); cerrar(); return z; };
    pon([a], { q: { err: 'ia' }, e: { err: 'ia' } }); o.d = F(); pon([a], { q: { err: 'ia' } }); o.e = F(); pon([a], { q: { err: 'ia' }, e: qr(500, '77') }); o.f = F(); pon([a], { q: qr(300), e: { err: 'ia' } }); o.g = F(); return o; });
  chk('7b. la nota del efectivo no se puede leer y en el banco faltan 200 → frena igual', r.a !== true && r.b === false, r);
  chk('7c. con el banco completo y la nota sin leer → se guarda «por verificar», como siempre', r.c === true || r.c === null, r.c);

  chk('7d. Claude caído: una venta mixta se puede guardar (las dos fotos con error, o una sin leer)', r.d === true && r.e === true, [r.d, r.e]);
  chk('7e. …pero lo que SÍ se sabe mal sigue frenando (efectivo con un QR; banco corto)', r.f === false && r.g === false, [r.f, r.g]);

  console.log('\n── K03, K09 y K10 · una transferencia entre varias ventas ──');
  r = await ev(() => { const o = {}; let a = v('A', 4000), b = v('B', 1500), c = v('C', 500), R = { A: qr(6000), B: qr(6000), C: qr(6000) };
    pon([a], R); a.productos[0].cpv = { r: 'otra', x: 'B y C', sig: cpvEstado(a).sig, t: 1, q: 'X' }; o.una = ver(); pon([a, b], R); o.dos = ver(); pon([a, b, c], R); o.tres = ver();
    pon([b, c], R); o.sinA = ver(); o.txt = (() => { const d = document.createElement('div'); d.innerHTML = cpvFichaHtml(b); return d.innerText || d.textContent; })(); o.hacer = (cpvHacerItem(STATE, '') || {}).n; pon([c], R); o.soloC = ver();
    a = v('A', 4000); b = v('B', 1500); pon([a, b], R); a.productos[0].cpv = { r: 'otra', x: 'B', sig: '6000|4000|2000', t: 1, q: 'X' }; o.antes = ver();
    UNLOCKED = true; const z = cpvOtraCuenta(a); a.productos[0].cpv = { r: 'otro', x: 'visto', sig: z.sig, t: 2, q: 'X' }; o.cerrada = ver(); b.metodoPago = b.metodoPago.replace('1500', '500'); o.cambiada = ver();
    a = v('A', 3000); b = v('B', 2000); c = v('C', 2000); b.metodoPago += ' %D'; R = { A: qr(4000), B: qr(4000), D: qr(3000, '910000'), C: qr(3000, '910000') }; pon([a, b, c], R); a.productos[0].cpv = { r: 'otra', x: 'B', sig: '4000|3000|1000', t: 1, q: 'X' }; o.k10 = ver();
    a = v('A', 4000); b = v('B', 2000); pon([a, b], { A: qr(6000), B: qr(6000) }); o.justo = ver(); a = v('A', 4000); b = v('B', 2000); a.metodoPago += ' + ^QR Económico 50 @' + _dia + ' #401'; pon([a, b], { A: qr(6050), B: qr(6050) }); o.flete = ver(); a = v('A', 4000); b = v('B', 2000); pon([a, b], { A: qr(4000, '1'), B: qr(2000, '2') }); o.aparte = ver(); return o; });
  chk('8. con la marca «otra venta»: 2.000 → 500 → 0', r.una.resto[0] === 2000 && r.una.cpv[0] === 'otra' && r.dos.resto[0] === 500 && r.dos.cpv.join() === 'otra,-' && r.tres.cpv.join() === '-,-,-', [r.una, r.dos, r.tres]);
  chk('9. K03 · se borra la que lo explicaba → sigue en rojo, en UNA sola, con los 4.000', r.sinA.cpv.join() === 'otra,-' && r.sinA.resto[0] === 4000 && r.hacer === 1 && /sin asignar/.test(r.txt) && /4\.000/.test(r.txt) && !/undefined|null/.test(r.txt), [r.sinA, r.txt]);
  chk('10. queda una sola → el aviso de siempre', r.soloC.cpv[0] === 'sin', r.soloC);
  chk('11. K09 · «está bien así» la cierra…', r.antes.cpv.join() === 'otra,-' && r.cerrada.cpv.join() === '-,-', [r.antes, r.cerrada]);
  chk('12. …y si después cambia un pago, vuelve al rojo', r.cambiada.cpv[0] === 'otra' && r.cambiada.resto[0] === 1500, r.cambiada);
  chk('13. K10 · dos transferencias entre tres ventas que cierran → nada en rojo', r.k10.cpv.join() === '-,-,-' && r.k10.resto.every(x => x === 0), r.k10);
  chk('14. dos ventas que suman justo, o con comprobantes distintos → nada', r.justo.cpv.join() === '-,-' && r.aparte.cpv.join() === '-,-', [r.justo, r.aparte]);

  chk('14b. el recargo por entrega que fue en la misma transferencia no cuenta como sobrante', r.flete.cpv.join() === '-,-', r.flete);

  console.log('\n── K07 · el pago fechado en noviembre ──');
  r = await ev(() => { let a = v('A', 500, 'q'); a.metodoPago = a.metodoPago.replace(_dia, '2026-11-01'); pon([a], { q: qr(300) }); const x = ver().crs[0]; a = v('A', 500, 'q'); a.ts = Date.parse('2026-10-20T10:00:00-04:00'); a.metodoPago = a.metodoPago.replace(_dia, '2026-10-20'); pon([a], { q: qr(300) }); return [x, ver().crs[0]]; });
  chk('15. una venta de diciembre sigue en rojo; la de octubre no aparece', r[0] === 200 && r[1] === 0, r);

  console.log('\n── K04 y K05 · corregir desde la ficha ──');
  const ficha = (o) => page.evaluate(async (o) => {
    const esp = ms => new Promise(r => setTimeout(r, ms)); cerrar(); closeModal(); CTA_EDIT_I = -1; CTA_MONTOS_V = null; _to.length = 0;
    const a = v('A', o.pago, 'q'); a.nota = '401'; a.productos[0].precio = o.precio; a.saldo = o.precio - o.pago; a.pagado = a.saldo <= 0; a.acuenta = o.pago; pon([a], { q: qr(o.dice) }); UNLOCKED = !!o.clave;
    showContaModal('A'); await esp(60);
    if (o.montos) { document.getElementById('cta-acuenta').value = o.montos[0]; document.getElementById('cta-saldo').value = o.montos[1]; if (o.prec != null) document.querySelector('#cta-edit .cta-pr').value = o.prec; ctaGuardarMontos('A'); }
    else { ctaEditarPago('A', 0); await esp(60); document.getElementById('cta-ed-monto').value = o.corr; ctaGuardarPago('A', 0); }
    await esp(150); const q = [...document.querySelectorAll('.preg-ov')].pop(), txt = q ? q.innerText : ''; if (o.si && q) { await esp(600); q.querySelector('.preg-si').click(); await esp(200); }
    const g = _g && { saldo: _g.saldo, pagado: _g.pagado, cob: contaCobrado(_g) }; const vivo = { saldo: STATE[0].saldo, cob: contaCobrado(STATE[0]), pr: STATE[0].productos[0].precio }; cerrar(); return { g, txt, vivo };
  }, o);
  r = await ficha({ pago: 300, precio: 1000, dice: 300, montos: ['1000', '0'] });
  chk('16. K04 · «A cuenta 1.000 · Saldo 0» con un comprobante de 300 → no se guarda, y la venta queda como estaba', !r.g && /No se puede marcar como pagado/.test(r.txt) && r.vivo.saldo === 700 && r.vivo.cob === 300, r);
  r = await ficha({ pago: 300, precio: 1000, dice: 1000, montos: ['1000', '0'] });
  chk('17. con un comprobante de 1.000, sí', r.g && r.g.pagado && r.g.cob === 1000, r);
  r = await ficha({ pago: 1000, precio: 1000, dice: 1000, montos: ['1000', '0'], prec: '900' });
  chk('18. bajar el precio y dejar 100 a favor, sin la contraseña → no', !r.g && /saldo a favor/i.test(r.txt) && r.vivo.pr === 1000, r);
  r = await ficha({ pago: 1000, precio: 1000, dice: 1000, montos: ['1000', '0'], prec: '900', clave: 1, si: 1 });
  chk('19. con la contraseña, pregunta y guarda', r.g && /saldo a favor/i.test(r.txt), r);
  r = await ficha({ pago: 300, precio: 1000, dice: 300, montos: ['300', '500'], prec: '800' });
  chk('20. corregir un precio de verdad (1.000 → 800) sigue guardando sin preguntar', r.g && r.g.saldo === 500 && !r.txt, r);
  r = await ficha({ pago: 1000, precio: 1000, dice: 1400, corr: '1400' });
  chk('21. K05 · corregir el pago a 1.400 en una venta de 1.000, sin la contraseña → no', !r.g && /saldo a favor/i.test(r.txt) && r.vivo.cob === 1000, r);
  r = await ficha({ pago: 1000, precio: 1000, dice: 1400, corr: '1400', clave: 1, si: 1 });
  chk('22. con la contraseña, pregunta y guarda', r.g && r.g.cob === 1400, r);
  r = await ficha({ pago: 300, precio: 1000, dice: 700, corr: '700' });
  chk('23. una corrección normal (300 → 700) sigue igual', r.g && r.g.cob === 700 && !r.txt, r);
  chk('sin errores', !err.length, err);
  await cx.close();

  console.log('\n── K02 · la misma transferencia desde dos aparatos (el formulario de verdad) ──');
  const T = fs.readFileSync(path.join(__dirname, 'test_transferencia_dos_ventas.js'), 'utf8'), prep = T.slice(T.indexOf('  await page.clock.setFixedTime'), T.indexOf('  const TX = ')).replace("(process.env.PEDIDOS || path.resolve('pedidos.html'))", JSON.stringify(PED));
  const p2 = await br.newPage({ viewport: { width: 1180, height: 820 }, timezoneId: 'America/La_Paz' }); await p2.route(/^https?:/, x => x.abort()); p2.on('dialog', d => d.accept());
  const { caso, vaciar } = await (new Function('page', 'path', 'process', 'return (async()=>{' + prep + ';return {caso,vaciar};})()'))(p2, path, { env: {} });
  const otra = [{ op: 'otra' }, { txt: 'otra compra' }], ped = (f, m) => ({ precio: m, pagado: 1, monto: m, metodo: 'QR', fotos: [f], lee: '{' + f + ":QRR(6000,'955001')}", resp: otra });
  await vaciar(); let a = await caso(ped('d1', 4000)); chk('24. la primera (4.000 de 6.000) se guarda diciendo que el resto es de otra venta', a.guardo && a.g.pagado, a.txt.slice(0, 120));
  await p2.evaluate(() => { window._otroAp = _pl.slice(); _pl = []; STATE = []; const l0 = apiList; apiList = () => Promise.resolve({ ok: true, pedidos: JSON.parse(JSON.stringify(_pl.concat(window._otroAp))) });
    const p0 = apiPost; IAC.res = {}; apiPost = b => (b.action === 'iaComprobantes' && b.leer) ? Promise.resolve({ ok: true, res: b.fotos.reduce((o, f) => { if (_LEE[f]) o[f] = _LEE[f]; return o; }, {}) }) : p0(b); });
  let b = await caso(ped('d2', 4000));
  chk('25. el otro aparato, sin haberla visto, usa la misma transferencia por otros 4.000 → la ve al guardar y no la guarda', !b.guardo && /No se puede marcar como pagado|mismo comprobante/i.test(b.txt), b.txt.slice(-260));
  await p2.evaluate(() => { _pl = []; STATE = []; }); b = await caso(ped('d3', 2000));
  chk('26. por los 2.000 que quedaban, sí', b.guardo, b.txt.slice(-160));
  await br.close(); console.log('\n' + PASS + ' bien · ' + FAIL + ' mal'); process.exit(FAIL ? 1 : 0);
})();
