/* 🔒 (23/12, dueño: «bloquea las ATC CONTRA COSTO hasta nuevo aviso, igual que las de garantía», «EL PROGRAMAR ATC BLOQUEALO») Sin la contraseña nadie pone ni
   cambia el día de una ATC, por ningún camino; con ella, pregunta. CAP=<carpeta> deja capturas.  node tests/test_atc_bloqueo.js */
const { chromium } = require('/opt/node22/lib/node_modules/playwright');
const path = require('path');
let PASS = 0, FAIL = 0;
const chk = (l, c, e) => { c ? PASS++ : FAIL++; console.log((c ? '✓' : '✗'), l, e != null ? ('· ' + JSON.stringify(e).slice(0, 380)) : ''); };
(async () => {
  const browser = await chromium.launch({ executablePath: '/opt/pw-browsers/chromium-1194/chrome-linux/chrome', args: ['--no-sandbox'] });
  const page = await browser.newPage({ viewport: { width: 1180, height: 820 }, deviceScaleFactor: process.env.CAP ? 2 : 1, timezoneId: 'America/La_Paz' });
  const err = []; page.on('pageerror', e => err.push(e.message));
  await page.route(/^https?:/, r => r.abort()); await page.clock.setFixedTime(new Date('2026-12-23T11:00:00-04:00'));
  await page.addInitScript(() => { window.ATC_BLOQ_PRUEBA = window.PREG_PRUEBA = window.ATC_RECOGER_PRUEBA = 1; });
  await page.goto('file://' + (process.env.PEDIDOS || path.resolve('pedidos.html')), { waitUntil: 'load' }); await page.waitForTimeout(700);
  await page.evaluate(() => {
    CONNECTED = true; CARGA_GEN++; CARGA_ESTADO = 'ok'; try { clearTimeout(CARGA_TIMER); clearInterval(CARGA_TIC); clearInterval(AUTO_TIMER); } catch (e) {}
    window._g = []; apiSave = function (r) { _g.push(JSON.parse(JSON.stringify(r))); return Promise.resolve({ ok: true, pedido: r }); };
    apiList = function () { return Promise.resolve({ ok: true, pedidos: JSON.parse(JSON.stringify(STATE)) }); };
    const A = (id, tipo, fecha, o, x) => Object.assign({ id, oc: 'ATC 12-' + id, cliente: 'CLIENTE ' + id, vendedor: 'Maria Flores', celular: '70000001', zona: 'Norte', direccion: 'CALLE 1', fecha, turno: 'AM', ts: Date.now() - 6e8, saldo: 0,
      productos: [{ desc: 'COLCHON CONFORT PLUS', medida: '160x190', cant: 1, atc: Object.assign({ tipo, mot: 'Hundimiento', det: 'hundido en el medio', fcom: '2025-06-10', r_col: 1 }, o || {}) }] }, x || {});
    window._armar = () => { STATE = [A('g1', 'gar', '2027-01-04', { dr: 1 }), A('s1', 'stc', '2027-01-04', { dr: 1 }), A('v1', 'gar', '2026-12-28'), A('s2', 'stc', '2026-12-21', { dr: 1 }, { entregado: true }), A('n1', '', '2026-12-28', {}, { oc: '12-900', productos: [{ desc: 'COLCHON CONFORT PLUS', medida: '160x190', cant: 1, precio: 900 }] })]; };
    _armar();
  });
  const preg = () => page.evaluate(() => { const b = [...document.querySelectorAll('.preg-ov')].pop(); const t = b ? b.innerText : ''; [...document.querySelectorAll('.preg-ov')].forEach(o => o.querySelector('.preg-no').click()); return t; });
  const toastT = () => page.evaluate(() => { const t = document.getElementById('toast'); return t ? t.innerText : ''; });
  console.log('── La regla, sin la contraseña ──');
  let r = await page.evaluate(() => { UNLOCKED = false; const f = (id, d) => atcFechaFrena(findById(id), d, () => {}); return { gLun: f('g1', '2027-01-05'), sLun: f('s1', '2027-01-05'), vieja: f('v1', '2026-12-29'), venta: f('n1', '2026-12-29'),
    nueva: atcDiaMal('2027-01-04', null), igual: atcDiaMal('2027-01-04', findById('s1')), otro: atcDiaMal('2027-01-11', findById('s1')) }; });
  chk('1. garantía y contra costo: ni un lunes de enero; tampoco las ya cargadas; una venta, normal', r.gLun && r.sLun && r.vieja && !r.venta, r);
  chk('2. una ATC nueva no se puede agendar; una que ya tenía día lo conserva (corregir otra cosa no frena)', r.nueva && !r.igual && r.otro, r);
  chk('3. el aviso lo dice y nombra las dos', /bloqueado hasta nuevo aviso \(garantía y contra costo\)/.test(await toastT()), await toastT());
  console.log('── El formulario ──');
  r = await page.evaluate(() => { showView('form'); resetForm(); segSet('f-doc-tipo', 'ATC'); pintarDocTipo(true); const b = document.getElementById('atc-bloq'); return { v: b.offsetParent !== null, t: b.textContent, l: document.getElementById('f-fecha-lbt').textContent }; });
  chk('4. apenas se elige ATC dice que está bloqueado, antes de llenar nada', r.v && /bloqueado hasta nuevo aviso/.test(r.t) && /🔒 bloqueado/.test(r.l) && !/lunes o martes/.test(r.l), r);
  if (process.env.CAP) { await page.waitForTimeout(400); await page.evaluate(() => document.getElementById('atc-bloq').scrollIntoView({ block: 'center' })); await page.screenshot({ path: process.env.CAP + '/atc_bloqueo.png' }); }
  const llenar = () => page.evaluate(() => { const v = (i, x) => { const e = document.getElementById(i); if (e) e.value = x; }; document.getElementById('f-vendedor').value = 'Maria Flores'; v('f-cliente', 'CLIENTE NUEVO'); v('f-celular', '70000099'); v('f-zona', 'Norte'); v('f-direccion', 'CALLE 9'); v('f-fecha', '2027-01-04'); segSet('f-turno', 'AM');
    document.getElementById('f-productos').innerHTML = ''; addProdRow('CONFORT PLUS', '160x190', '', 1, ''); segSet('f-atc-tipo', 'stc'); window._e = [atcFaltan().map(x => x.id)]; });
  await llenar();
  r = await page.evaluate(async () => { const o = atcFaltan; atcFaltan = () => []; _g.length = 0; submitPedido(); await new Promise(x => setTimeout(x, 300)); atcFaltan = o; return { n: _g.length, err: document.getElementById('f-fecha').classList.contains('err') }; });
  const tt = await toastT(); chk('5. una contra costo para el lunes 04/01 no se guarda y marca la fecha', r.n === 0 && r.err && /bloqueado/.test(tt), { r, tt });
  r = await page.evaluate(() => { segSet('f-doc-tipo', 'OC'); pintarDocTipo(true); return { h: document.getElementById('atc-bloq').hidden, l: document.getElementById('f-fecha-lbt').textContent }; });
  chk('6. al volver a una venta el cartel se va', r.h && /Fecha de entrega/.test(r.l), r);
  console.log('── La devolución ──');
  r = await page.evaluate(() => { closeModal(); abrirProgramarDevAtc('s2'); return !!document.getElementById('pdev-fecha'); });
  chk('7. «Programar devolución» no se abre', !r && /bloqueado/.test(await toastT()));
  r = await page.evaluate(async () => { abrirProgramarDevAtc('s2', { trasRecoger: true }); return (document.getElementById('toast') || {}).innerText; });
  chk('8. al marcar «Recogido» dice que quedó recogido y que la devolución está bloqueada', /Quedó recogido/.test(r) && /bloqueado/.test(r), r);
  console.log('── Reprogramar ──');
  r = await page.evaluate(async () => { _g.length = 0; const p = findById('s1'); return atcFechaFrena(p, '2027-01-11', () => {}) && p.fecha === '2027-01-04' && !_g.length; });
  chk('9. 📅 Reprogramar no la mueve', r);
  r = await page.evaluate(() => { const p = findById('v1'); return !atcDiaMal(p.fecha, p); });
  chk('10. cambiar solo el turno de una ya agendada no se mira', r);
  console.log('── Andrea Orias sí (02/01) ──');
  r = await page.evaluate(async () => { const o = {}; UNLOCKED = false; window.ATC_DIA_PRUEBA = 1; STATE.forEach(p => { if (p.id === 's2' || p.id === 'g1') p.vendedor = 'Andrea Orias'; });
    o.lun = atcFechaFrena(findById('g1'), '2027-01-11', () => {}); o.jue = atcFechaFrena(findById('g1'), '2027-01-14', () => {}); o.otra = atcFechaFrena(findById('s1'), '2027-01-11', () => {});
    abrirProgramarDevAtc('s2'); o.dev = !!document.getElementById('pdev-fecha'); closeModal(); showView('form'); resetForm(); const v = document.getElementById('f-vendedor'); v.value = 'Maria Flores'; segSet('f-doc-tipo', 'ATC'); pintarDocTipo(true); applyVendedorLite(); o.maria = !document.getElementById('atc-bloq').hidden && atcDiaMal('2027-01-11', null);
    v.value = 'andrea orias'; applyVendedorLite(); o.cartel = document.getElementById('atc-bloq').hidden; o.lb = document.getElementById('f-fecha-lbt').textContent; o.fl = atcDiaMal('2027-01-11', null); o.fj = atcDiaMal('2027-01-14', null); resetForm(); _armar(); delete window.ATC_DIA_PRUEBA; return o; });
  chk('15. Andrea agenda, reprograma y programa la devolución de las SUYAS, lunes o martes', !r.lun && r.jue && r.dev && r.cartel && !r.fl && r.fj && /lunes o martes/.test(r.lb), r);
  chk('16. las demás siguen bloqueadas', r.otra && r.maria, r);
  console.log('── Con la contraseña ──');
  r = await page.evaluate(() => { UNLOCKED = true; return atcFechaFrena(findById('s1'), '2027-01-11', () => { window._sig = 1; }); }); let t = await preg();
  chk('11. pregunta antes, y sin contestar no la mueve', r === true && /Programar ATC está bloqueado/.test(t) && /Agendarla igual/.test(t) && !/lunes o martes/i.test(t), t);
  r = await page.evaluate(() => { abrirProgramarDevAtc('s2'); const x = !!document.getElementById('pdev-fecha'); closeModal(); return x; });
  chk('12. la devolución se puede abrir', r);
  r = await page.evaluate(async () => { window._sig = 0; atcFechaFrena(findById('s1'), '2027-01-11', () => { window._sig = atcFechaFrena(findById('s1'), '2027-01-11', () => {}) === false ? 2 : 1; }); await new Promise(x => setTimeout(x, 50)); [...document.querySelectorAll('.preg-ov')].pop().querySelector('.preg-si').click(); await new Promise(x => setTimeout(x, 80)); return window._sig; });
  chk('13. «Agendarla igual» sigue', r === 2, r);
  console.log('── Destrabarlo ──');
  r = await page.evaluate(() => { UNLOCKED = false; ATC_PROG_BLOQ = false; window.ATC_DIA_PRUEBA = 1; const x = { lun: atcDiaMal('2027-01-04', null), jue: atcDiaMal('2027-01-07', null), t: atcDiaMalTxt('2027-01-07', true) }; ATC_PROG_BLOQ = true; return x; });
  chk('14. con `ATC_PROG_BLOQ=false` vuelve la regla de lunes o martes desde enero', !r.lun && r.jue && /LUNES o MARTES/.test(r.t), r);
  chk('15. sin errores de la página', err.length === 0, err);
  await browser.close(); console.log(`\n${PASS} bien · ${FAIL} mal`); process.exit(FAIL ? 1 : 0);
})();
