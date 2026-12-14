/* ⚖️ (14/12) La decisión de una revisión de venta no se confirma sobre evidencia que cambió con la ficha abierta, en cola dice
   «quedó en cola» (nunca «ya lo ven»), la pre-decisión vieja de Claude no se usa, y lo escrito se conserva al reabrir.
   Propuesta de ChatGPT del 13/12 (03) + los arreglos de la revisión de Fable. Datos inventados; nada sale a la red.
   Se corre: node tests/test_crv_ficha_cambio.js */
const { chromium } = require('/opt/node22/lib/node_modules/playwright');
const path = require('path');
let PASS = 0, FAIL = 0;
const chk = (l, c, e) => { c ? PASS++ : FAIL++; console.log((c ? '✓' : '✗'), l, e != null ? ('· ' + (typeof e === 'string' ? e : JSON.stringify(e)).slice(0, 400)) : ''); };
(async () => {
  const browser = await chromium.launch({ executablePath: '/opt/pw-browsers/chromium-1194/chrome-linux/chrome', args: ['--no-sandbox'] });
  const ctx = await browser.newContext({ viewport: { width: 1366, height: 768 }, timezoneId: 'America/La_Paz' });
  await ctx.route(/^https?:\/\//, r => r.abort());
  const page = await ctx.newPage();
  const errors = []; page.on('pageerror', e => errors.push(e.message)); page.on('dialog', d => d.accept());
  await page.clock.setFixedTime(new Date('2026-12-14T10:00:00-04:00'));
  await page.goto('file://' + path.resolve(process.env.PEDIDOS || path.join(__dirname, '..', 'pedidos.html')), { waitUntil: 'load' });
  await page.waitForTimeout(600);
  const r = await page.evaluate(async () => {
    const esp = ms => new Promise(res => setTimeout(res, ms)); window.CRD_PRUEBA = 1;
    CONNECTED = true; UNLOCKED = true; try { clearTimeout(CARGA_TIMER); clearInterval(CARGA_TIC); } catch (e) {}
    try { localStorage.removeItem(CRV_BORR_K); } catch (e) {}
    const ahora = Date.now();
    const fila = id => ({ id, oc: '12-' + id, vendedor: 'Isabel Robledo', cliente: 'ANA EJEMPLO ' + id, celular: '70000001', zona: 'Norte', direccion: 'X',
      fecha: '2026-12-16', turno: 'AM', ts: ahora - 5 * 86400000, saldo: 0, acuenta: 0, pagado: true, metodoPago: '', entregado: false, rev: 1,
      productos: [{ desc: 'COLCHON SOFT', medida: '140x190', cant: 1, precio: 1000, crv: { t: ahora - 2 * 86400000, por: 'Carola Chavez', vende: 'Isabel Robledo', fot: ['fA', 'fB'], fotK: ['fA'], req: { o: { t: 'mia' }, d: 1 } } }] });
    STATE = ['301', '302', '303', '304', '305', '306', '307'].map(fila); saveMirror();
    let modo = 'ok'; const guard = [], toasts = [];
    window.refrescarEstadoYa = function () { return Promise.resolve(); };
    window.guardarDurable = function (p) { if (modo === 'cola') return Promise.resolve({ ok: false, local: true }); guard.push(p.id); const i = STATE.findIndex(x => x.id === p.id); STATE[i] = JSON.parse(JSON.stringify(p)); return Promise.resolve({ ok: true }); };
    const t0 = toast; window.toast = function (m) { toasts.push(String(m)); return t0.apply(this, arguments); };
    const MOT = 'La cotización de Carola es del mismo modelo y medida; Isabel solo cobró en tienda.';
    const decidir = async (id, quien) => { crvResolver(id, quien); await esp(40);
      document.querySelector('.crvd-rs input[value="4.4"]').checked = true;
      document.getElementById('crvd-m').value = MOT; return document.getElementById('crvd-ok'); };
    const aviso = () => (document.getElementById('crvd-falta') || {}).textContent || '';
    const o = {};
    let ok = await decidir('301', 'Carola Chavez');
    o.alto = Math.round(document.getElementById('modal-box').scrollHeight);
    ok.click(); await esp(120);
    o.A = { r: crvDe(findById('301')).r || '', g: guard.filter(x => x === '301').length, borr: !!crvBorrLeer()['301'] };
    ok = await decidir('302', 'Carola Chavez');
    const c = crvDe(findById('302')); c.fot = c.fot.concat(['fNueva']);
    ok.click(); await esp(120);
    o.B = { r: crvDe(findById('302')).r || '', g: guard.filter(x => x === '302').length, aviso: aviso(), boton: !!document.querySelector('#crvd-falta button') };
    document.querySelector('#crvd-falta button').click(); await esp(60);
    o.B2 = { m: (document.getElementById('crvd-m') || {}).value, rs: !!document.querySelector('.crvd-rs input[value="4.4"]:checked'),
      quien: (document.querySelector('input[name="crvd-r"]:checked') || {}).value, nota: !!document.getElementById('crvd-borr') };
    document.getElementById('crvd-ok').click(); await esp(120);
    o.B3 = { r: crvDe(findById('302')).r || '', g: guard.filter(x => x === '302').length, borr: !!crvBorrLeer()['302'] };
    closeModal();
    ok = await decidir('303', 'Carola Chavez');
    const c3 = crvDe(findById('303')); c3.r = 'Isabel Robledo'; c3.rt = ahora - 60000; c3.rq = 'Otra compu'; c3.rm = 'ya decidido en otra compu'; c3.rs = ['9B'];
    ok.click(); await esp(120);
    o.C = { g: guard.filter(x => x === '303').length, aviso: aviso() };
    closeModal();
    toasts.length = 0; modo = 'cola'; ok = await decidir('304', 'Carola Chavez'); ok.click(); await esp(120); modo = 'ok';
    o.D = { toast: toasts.slice(-1)[0] || '', borr: !!crvBorrLeer()['304'] };
    closeModal();
    const d = crvDe(findById('305')); d.ia = { t: ahora - 86400000, base: 'viejo|1|0|0', pr: 'reclama', r: 'Carola Chavez', caso: 'A', rs: ['4.4'], m: 'motivo viejo', conf: 'alta', kok: 1 };
    toasts.length = 0; crvIaUsar('305'); await esp(60);
    const mo = document.getElementById('modal');
    o.E = { vig: crvIaVigente(d), abrio: !!(mo && mo.classList.contains('on') && document.querySelector('#modal-box .crvd')), toast: toasts.slice(-1)[0] || '' };
    closeModal(); await esp(40);
    ok = await decidir('306', 'Carola Chavez');
    const f6 = findById('306'); f6.saldo = 500; f6.fecha = '2026-12-17'; const c6 = crvDe(f6); c6.ia = { t: ahora, base: crvIaHuella(c6), pr: 'carga', r: 'Isabel Robledo', rs: ['9B'], m: 'x', conf: 'media', kok: 1 };
    ok.click(); await esp(120);
    o.F = { r: crvDe(findById('306')).r || '', aviso: aviso() };
    closeModal(); await esp(40);
    const foto7 = JSON.parse(JSON.stringify(findById('307'))); let v7 = 0; const gd = window.guardarDurable;
    window.guardarDurable = function (p) { if (p.id === '307' && !v7++) { const srv = JSON.parse(JSON.stringify(foto7)); srv.rev = 99; srv.saldo = 10; return Promise.resolve({ ok: false, error: 'conflicto', pedido: srv }); } return gd(p); };
    ok = await decidir('307', 'Carola Chavez'); ok.click(); await esp(150); window.guardarDurable = gd;
    o.G = { r: crvDe(findById('307')).r || '', aviso: aviso() };
    closeModal();
    return o;
  });
  chk('a. sin cambios: guarda y no deja borrador', r.A.r === 'Carola Chavez' && r.A.g === 1 && !r.A.borr, r.A);
  chk('a2. la ficha de decidir no pasa de 1.150 px en una compu de 1366×768', r.alto <= 1150, r.alto);
  chk('b. llegó evidencia con la ficha abierta: no guarda y lo dice', r.B.g === 0 && !r.B.r && /llegó evidencia nueva/.test(r.B.aviso) && r.B.boton, r.B);
  chk('b2. «Ver lo nuevo» reabre con lo escrito (motivo, casillas, a quién)', r.B2.m && r.B2.m.indexOf('Carola es del mismo') >= 0 && r.B2.rs && r.B2.quien === 'Carola Chavez' && r.B2.nota, r.B2);
  chk('b3. después de mirar lo nuevo, guarda y borra el borrador', r.B3.r === 'Carola Chavez' && r.B3.g === 1 && !r.B3.borr, r.B3);
  chk('c. otra persona ya decidió: no guarda y dice que fue otra persona', r.C.g === 0 && /otra persona de Administración/.test(r.C.aviso), r.C);
  chk('d. en cola dice «quedó en cola», nunca «ven el motivo», y guarda el borrador', /quedó en cola/.test(r.D.toast) && !/ven el motivo/.test(r.D.toast) && r.D.borr, r.D);
  chk('e. la pre-decisión vieja no se usa', r.E.vig === false && !r.E.abrio && /desactualizada/.test(r.E.toast), r.E);
  chk('f. otro cambio del pedido y la llegada de Claude no frenan', r.F.r === 'Carola Chavez' && !r.F.aviso, r.F);
  chk('g. choque con la misma evidencia: guarda al reintentar', r.G.r === 'Carola Chavez' && !r.G.aviso, r.G);
  chk('sin errores en la página', !errors.length, errors);
  console.log(`\n  ${PASS} bien · ${FAIL} mal`);
  await browser.close(); process.exit(FAIL ? 1 : 0);
})();
