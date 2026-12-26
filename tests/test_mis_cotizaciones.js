/* 🧾 «MIS COTIZACIONES» (26/12): todas las cotizaciones desde que se hacen, por estado, con buscador. Datos INVENTADOS.
   Se corre:  node tests/test_mis_cotizaciones.js   (FOTOS=<carpeta> deja capturas) */
const path = require('path'), { chromium } = require('playwright');
const PEDIDOS = process.env.PEDIDOS || path.resolve('pedidos.html'), FOTOS = process.env.FOTOS || '';
let PASS = 0, FAIL = 0; const chk = (l, c, e) => { c ? PASS++ : FAIL++; console.log((c ? '✓' : '✗'), l, !c ? '· ' + JSON.stringify(e) : ''); };
const T = d => Date.parse(d + 'T11:00:00-04:00');
const q = (n, v, cli, cel, dia, vence, prox, est, prods, mas) => Object.assign({ id: 'c' + n, num: 'COT 12-00' + n, vendedor: v, tienda: 'Central', cliente: cli, celular: cel, dia, ts: T(dia), vence, prox, estado: est, motivo: '', bot: '', llamadas: [], pedido: '', rev: 1, entregaDesde: '', productos: prods, total: prods.reduce((s, x) => s + x.precio * x.cant, 0) }, mas || {});
const p = (desc, medida, precio) => ({ desc, medida, codigo: '', cant: 1, precio });
const C = [q(1, 'Isabel Robledo', 'Laura Méndez', '70010001', '2026-12-26', '2027-01-02', '2026-12-29', 'abierta', [p('COLCHON TITANIO ICE', '140x190', 4750), p('SOMIER TITANIO ICE', '140x190', 1600)]),
  q(2, 'Isabel Robledo', 'Jorge Salinas', '70010002', '2026-12-15', '2026-12-22', '2026-12-17', 'abierta', [p('COLCHON ORO BI RELAX', '160x190', 5200)]),
  q(3, 'Isabel Robledo', 'Rosa Quiroga', '70010003', '2026-12-10', '2026-12-17', '2026-12-14', 'compro', [p('COLCHON TROPICAL', '105x190', 1900)], { pedido: 'v1' }),
  q(4, 'Isabel Robledo', 'Pedro Arias', '70010004', '2026-12-08', '2026-12-15', '2026-12-10', 'no', [p('COLCHON TITANIO LATEX', '200x200', 8900)], { motivo: 'precio' }),
  q(5, 'Carola Chavez', 'Ana Roca', '70010005', '2026-12-20', '2026-12-30', '2026-12-28', 'abierta', [p('COLCHON SOFT', '140x190', 1800)])];
const V = { id: 'v1', oc: '12-050', nota: '1', vendedor: 'Isabel Robledo', cliente: 'Rosa Quiroga', celular: '70010003', ts: T('2026-12-12'), fecha: '2026-12-14', turno: 'AM', saldo: 0, acuenta: 0, pagado: true, entregado: true, metodoPago: 'Efectivo 1900 @2026-12-12 #1', productos: [Object.assign(p('COLCHON TROPICAL', '105x190', 1900), { cot: 'c3' })] };
(async () => {
  const b = await chromium.launch(), c = await b.newContext({ timezoneId: 'America/La_Paz', viewport: { width: 1280, height: 900 }, deviceScaleFactor: FOTOS ? 2 : 1 }), errs = [];
  await c.route(/^https?:\/\//, r => r.abort());
  const abrir = async on => { const pg = await c.newPage(); pg.on('pageerror', e => errs.push(String(e.message))); pg.on('dialog', d => d.accept()); await pg.clock.setFixedTime(new Date('2026-12-26T12:00:00-04:00'));
    await pg.addInitScript(on => { if (on) { window.COT_PRUEBA = 1; window.FH_PRUEBA = 1; window.MIS_TOP_PRUEBA = 1; } }, on); await pg.goto('file://' + PEDIDOS); await pg.waitForTimeout(300);
    await pg.evaluate(({ C, V }) => { CARGA_GEN++; clearTimeout(CARGA_TIMER); CARGA_ESTADO = 'ok'; ULTIMO_REFRESCO = Date.now(); CONNECTED = true; SERVER_VER = '2026-12-26-a'; localStorage.removeItem('me_cot_cola'); localStorage.removeItem('me_cot_srv'); COT.srv = {};
      apiList = () => Promise.resolve([JSON.parse(JSON.stringify(V))]); STATE = [V]; window._c = []; window._srv = JSON.parse(JSON.stringify(C));
      apiPost = x => { window._c.push(JSON.parse(JSON.stringify(x))); if (x.action === 'cotLeer') return Promise.resolve({ ok: true, cots: JSON.parse(JSON.stringify(window._srv)) }); if (x.action === 'cotMarcar') { const d = window._srv.find(y => y.id === x.id); Object.assign(d, x.estado ? { estado: x.estado } : {}, x.motivo ? { motivo: x.motivo } : {}); return Promise.resolve({ ok: true, cot: JSON.parse(JSON.stringify(d)) }); } return Promise.resolve({ ok: true, pedidos: [] }); };
      document.getElementById('mis-vendedor').value = 'Isabel Robledo'; showView('mis'); renderMis(); }, { C, V }); await pg.waitForTimeout(400); return pg; };
  const pg = await abrir(true), leer = () => pg.evaluate(() => ({ t: document.querySelector('#modal-box h3').textContent, n: [].map.call(document.querySelectorAll('#cot-mis .cot-c'), x => x.getAttribute('data-id')), chips: [].map.call(document.querySelectorAll('.cotm-chips button'), x => x.textContent), r: (document.querySelector('.cotm-res') || {}).textContent || '', todo: document.getElementById('cot-mis').innerText }));
  await pg.evaluate(() => cotRefrescar(true)); await pg.waitForTimeout(200); await pg.evaluate(() => renderMis());
  chk('1 · el botón está en Mis pedidos con las abiertas de Isabel (2)', await pg.isVisible('#mis-cot-btn') && /Mis cotizaciones\s*2/.test(await pg.innerText('#mis-cot-btn')), await pg.innerText('#mis-cot-wrap'));
  await pg.click('#mis-cot-btn'); await pg.waitForTimeout(300); let r = await leer();
  chk('2 · salen TODAS las suyas, la recién hecha primero, y no las de Carola', JSON.stringify(r.n) === '["c1","c2","c3","c4"]' && /Isabel/.test(r.t), r);
  chk('2b · los estados con su cantidad', JSON.stringify(r.chips) === '["Todas4","Abiertas1","Vencidas1","Compraron1","No les interesó1"]', r.chips);
  chk('2c · cuánto queda por cerrar (6.350 + 5.200) y lo que compraron', /2 cotizaciones · Bs 11[.,]550/.test(r.r) && /Compraron 1 \(Bs 1[.,]900\)/.test(r.r), r.r);
  chk('2d · pide los últimos 4 meses y todas las abiertas', await pg.evaluate(() => { const x = window._c.filter(y => y.action === 'cotLeer').pop(); return x.desde === '2026-08-29' && x.hasta === '2026-12-26' && x.abiertas === true; }), await pg.evaluate(() => window._c.pop()));
  if (FOTOS) await pg.locator('#modal-box').screenshot({ path: FOTOS + '/cot_lista.png' });
  await pg.click('.cotm-chips button:nth-child(3)'); r = await leer(); chk('3 · filtro «Vencidas»', JSON.stringify(r.n) === '["c2"]' && /Renovar/.test(r.todo), r.n); await pg.click('.cotm-chips button:nth-child(1)');
  for (const [w, e] of [['mendez', 'c1'], ['0003', 'c3'], ['latex', 'c4'], ['12-002', 'c2']]) { await pg.fill('#cotm-q', w); await pg.waitForTimeout(260); r = await leer(); chk('4 · buscar «' + w + '»', JSON.stringify(r.n) === '["' + e + '"]' && await pg.evaluate(() => document.activeElement.id === 'cotm-q'), r.n); }
  await pg.fill('#cotm-q', ''); await pg.waitForTimeout(260);
  await pg.click('#cot-mis .cot-c[data-id="c1"] button:has-text("Ver y mandar de nuevo")'); await pg.waitForTimeout(300);
  let w = await pg.evaluate(() => ({ t: document.getElementById('cotv-tit').textContent, e: document.getElementById('cotv-est').textContent, h: document.getElementById('cotv-canvas').height, b: document.getElementById('cotv-mis').textContent }));
  chk('5 · abre la imagen de siempre para mandarla de nuevo', /COT 12-001 · Laura/.test(w.t) && /vale hasta/.test(w.e) && w.h > 500 && /Volver/.test(w.b), w);
  if (FOTOS) await pg.locator('#modal-box').screenshot({ path: FOTOS + '/cot_imagen.png' });
  await pg.click('#cotv-mis'); await pg.waitForTimeout(200); r = await leer(); chk('5b · «← Volver» trae la lista', r.n.length === 4, r.n);
  await pg.click('#cot-mis .cot-c[data-id="c2"] button:has-text("Ver y mandar"), #cot-mis .cot-c[data-id="c2"] button:has-text("Ver")'); await pg.waitForTimeout(200); chk('5c · una vencida avisa que hay que renovarla', /Venció/.test(await pg.innerText('#cotv-est'))); await pg.click('#cotv-mis'); await pg.waitForTimeout(150);
  await pg.click('#cot-mis .cot-c[data-id="c1"] button:has-text("No le interesa")'); await pg.selectOption('#cot-mot-c1', 'precio'); await pg.click('#cot-mis .cot-c[data-id="c1"] .cot-sub button:has-text("Anotar")'); await pg.waitForTimeout(300); r = await leer();
  chk('6 · los botones de siempre andan ahí: «No le interesa» la pasa de grupo y la lista sigue', r.chips[1] === 'Abiertas0' && r.chips[4] === 'No les interesó2' && r.n.length === 4, r.chips);
  await pg.click('#cot-mis .cot-c[data-id="c3"] button:has-text("Ver la venta")'); await pg.waitForTimeout(250); chk('7 · la que compró abre su venta', /Rosa Quiroga/.test(await pg.innerText('#modal-box')));
  await pg.evaluate(() => { closeModal(); UNLOCKED = true; MIS_TODOS = true; renderMis(); }); await pg.click('#mis-cot-btn'); await pg.waitForTimeout(300); r = await leer();
  chk('8 · con la contraseña y «Ver todos»: las de todas, con el nombre', r.n.length === 5 && /Carola/.test(r.todo), r); await pg.selectOption('#cotm-v', 'Carola Chavez'); await pg.waitForTimeout(150); r = await leer(); chk('8b · elegir una vendedora', JSON.stringify(r.n) === '["c5"]', r.n);
  if (FOTOS) { await pg.selectOption('#cotm-v', ''); await pg.waitForTimeout(150); await pg.locator('#modal-box').screenshot({ path: FOTOS + '/cot_todas.png' }); }
  await pg.evaluate(() => { closeModal(); UNLOCKED = false; MIS_TODOS = false; showView('form'); document.getElementById('f-vendedor').value = 'Carola Chavez'; cotEmpezar(); renderCupoForm(); }); await pg.waitForTimeout(400);
  chk('9 · en el formulario de la cotización hay «Mis cotizaciones» al lado de «Volver a pedido»', await pg.isVisible('#fh-cot-mis')); if (FOTOS) await pg.locator('#fh').screenshot({ path: FOTOS + '/cot_form.png' });
  await pg.click('#fh-cot-mis'); await pg.waitForTimeout(250); r = await leer(); chk('9b · y son las del vendedor del formulario', JSON.stringify(r.n) === '["c5"]', r); await pg.evaluate(() => closeModal());
  for (const an of [390, 820]) { await pg.setViewportSize({ width: an, height: 844 }); await pg.evaluate(() => { showView('mis'); document.getElementById('mis-vendedor').value = 'Isabel Robledo'; renderMis(); cotMisAbrir(); }); await pg.waitForTimeout(300);
    const m = await pg.evaluate(() => { const B = document.getElementById('modal-box').getBoundingClientRect(); return { ve: B.width > 200 && !!document.querySelector('#cot-mis .cot-c') && document.querySelector('#cot-mis .cot-c').getBoundingClientRect().width > 100, toast: (document.getElementById('toast') || {}).textContent, sale: document.documentElement.scrollWidth > innerWidth + 1, ok: [].every.call(document.querySelectorAll('#cot-mis *'), x => { const R = x.getBoundingClientRect(); return !R.width || R.right <= B.right + 1; }) }; }); chk('10 · en ' + an + ' px entra entero', m.ve && !m.sale && m.ok, m);
    if (FOTOS && an === 390) await pg.screenshot({ path: FOTOS + '/cot_celu.png' }); await pg.evaluate(() => closeModal()); }
  await pg.evaluate(() => { cotMisAbrir(); closeModal(); window._srv[0].cliente = 'Otra Persona'; window._srv[0].estado = 'compro'; return cotRefrescar(true); }); await pg.waitForTimeout(200);
  chk('10b · cerrada, una lectura con cambios NO la vuelve a abrir sola', !(await pg.evaluate(() => document.getElementById('modal').classList.contains('on'))));
  const z = await abrir(false); chk('11 · sin la bandera de prueba, nada nuevo', !(await z.isVisible('#mis-cot-btn')));
  chk('sin errores de JavaScript', !errs.length, errs.slice(0, 3)); await b.close(); console.log(`\n${PASS} bien · ${FAIL} mal`); process.exit(FAIL ? 1 : 0);
})();
