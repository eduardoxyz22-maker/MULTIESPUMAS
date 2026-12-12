/* ⚖️ (12/12) La decisión de una revisión de venta les llega a las dos: la que pidió la revisión y la que cargó la venta.
   El dueño: *«el asesor que solicitó o impugnó, ¿dónde ve el resultado de la decisión?»* → *«ármalo y publica»*. Datos inventados.
   Se corre: node tests/test_crv_decidida.js */
const { chromium } = require('/opt/node22/lib/node_modules/playwright');
const path = require('path');
let PASS = 0, FAIL = 0;
const chk = (l, c, e) => { c ? PASS++ : FAIL++; console.log((c ? '✓' : '✗'), l, e != null ? ('· ' + (typeof e === 'string' ? e : JSON.stringify(e)).slice(0, 400)) : ''); };
(async () => {
  const browser = await chromium.launch({ executablePath: '/opt/pw-browsers/chromium-1194/chrome-linux/chrome', args: ['--no-sandbox'] });
  const ctx = await browser.newContext({ viewport: { width: 1300, height: 900 }, timezoneId: 'America/La_Paz' });
  await ctx.route(/^https:\/\//, r => r.abort());
  const page = await ctx.newPage();
  const errors = []; page.on('pageerror', e => errors.push(e.message));
  await page.clock.setFixedTime(new Date('2026-12-12T10:00:00-04:00'));
  await page.goto('file://' + path.resolve(process.env.PEDIDOS || path.join(__dirname, '..', 'pedidos.html')), { waitUntil: 'load' });
  await page.waitForTimeout(600);
  const ev = (f, a) => page.evaluate(f, a).catch(e => ({ __err: String((e && e.message) || e).slice(0, 300) }));
  const sinFlag = await ev(() => { try { localStorage.removeItem(CRD_LS); } catch (e) {} return crdActivo(); });
  const r = await ev(async () => {
    window.CRD_PRUEBA = 1; UNLOCKED = false;
    try { localStorage.removeItem(CRD_LS); } catch (e) {}
    apiList = function () { return Promise.resolve({ ok: true, pedidos: JSON.parse(JSON.stringify(STATE)) }); };
    const ahora = Date.now();
    const P = (id, v, crv) => ({ id, oc: '12-' + id, vendedor: v, cliente: 'ANA RIOS ' + id, celular: '70000001', zona: 'Norte', direccion: 'X',
      fecha: '2026-12-15', turno: 'AM', ts: ahora - 5 * 86400000, saldo: 0, acuenta: 0, pagado: true, metodoPago: '', entregado: false,
      productos: [{ desc: 'COLCHON SOFT', medida: '140x190', cant: 1, precio: 1000, crv: crv }] });
    const dec = { t: ahora - 4 * 86400000, por: 'Mirian Salazar', r: 'Andrea Orias', rt: ahora - 4 * 86400000, rq: 'Eduardo Añez' };
    const pend = { t: ahora - 2 * 86400000, por: 'Mirian Salazar' };
    STATE = [P('092', 'Andrea Orias', dec), P('093', 'Isabel Robledo', pend)]; saveMirror();
    CRX_LISTA = [{ id: '093', n: ['Mirian Salazar'], t: Math.round((ahora - 2 * 86400000) / 1000) }];
    const mine = v => STATE.filter(p => mismoVendedor(p.vendedor, v));
    const item = v => misHacerDatos(v, mine(v)).filter(o => o.ic === '⚖️' || o.ic === '✅')[0] || null;
    const o = {};
    o.mirian = item('Mirian Salazar');
    o.andrea = item('Andrea Orias');
    o.isabel = item('Isabel Robledo');
    o.carola = item('Carola Chavez');
    o.crxPend = (crxHacer('Mirian Salazar') || {}).t;
    CRX_LISTA = [{ id: '092', n: ['Mirian Salazar'], t: Math.round((ahora - 5 * 86400000) / 1000) }];
    o.crxDec = (crxHacer('Mirian Salazar') || {}).t;
    /* Bloki */
    showView('mis'); await new Promise(r => setTimeout(r, 300)); document.getElementById('mis-vendedor').value = 'Mirian Salazar';
    try { o.bloki = asisAvisos().filter(a => /^crd\|/.test(a.k || '')).map(a => a.t + ' — ' + a.x); } catch (e) { o.bloki = 'ERR ' + e.message; }
    /* la ventana */
    crdAbrir('Mirian Salazar'); await new Promise(r => setTimeout(r, 150));
    const m = document.getElementById('modal-box') || document.getElementById('modal');
    o.modal = m ? m.innerText : '';
    const vis = [...document.querySelectorAll('.crd-f button')].find(b => /Visto/.test(b.textContent)); if (vis) vis.click();
    await new Promise(r => setTimeout(r, 150)); closeModal();
    o.trasVisto = item('Mirian Salazar');
    o.andreaTras = !!item('Andrea Orias');   // lo que vio Mirian en su aparato no se lo saca a Andrea (otra compu) — acá es el mismo aparato: se lo saca
    /* cambia la decisión: vuelve a avisar */
    localStorage.removeItem(CRD_LS);
    crdVer('092', dec.rt);
    STATE[0].productos[0].crv = Object.assign({}, dec, { r: 'Mirian Salazar', rt: ahora - 1000 }); saveMirror();
    o.cambio = item('Mirian Salazar');
    /* una vieja (más de 30 días) no aparece */
    STATE[0].productos[0].crv = Object.assign({}, dec, { rt: ahora - 40 * 86400000 }); saveMirror(); localStorage.removeItem(CRD_LS);
    o.vieja = item('Mirian Salazar');
    return o;
  });
  chk('0 · en Playwright sin CRD_PRUEBA queda apagado', sinFlag === false, sinFlag);
  chk('1 · la que pidió la revisión ve «Decidieron tu revisión: es de Andrea Orias» (ámbar, arriba)', r.mirian && r.mirian.sev === 'a' && r.mirian.p === 1 && /Decidieron tu revisión: es de Andrea Orias/.test(r.mirian.t) && /12-092/.test(r.mirian.s) && /Eduardo Añez/.test(r.mirian.s), r.mirian);
  chk('2 · la que cargó la venta ve «Revisaron tu venta: el cliente es tuyo»', r.andrea && /Revisaron tu venta: el cliente es tuyo/.test(r.andrea.t) && r.andrea.ic === '✅', r.andrea);
  chk('3 · una revisión pendiente no avisa a nadie todavía; otra vendedora no ve nada', r.isabel === null && r.carola === null, [r.isabel, r.carola]);
  chk('4 · el renglón del cruce dice «pendiente de Administración» / «ya decidida» (no más «revisión pedida»)', /pendiente de Administración/.test(r.crxPend || '') && /ya decidida/.test(r.crxDec || ''), [r.crxPend, r.crxDec]);
  chk('5 · Bloki también lo dice', Array.isArray(r.bloki) && r.bloki.length === 1 && /decidido: es de Andrea Orias/.test(r.bloki[0]), r.bloki);
  chk('6 · la ventana dice quién decidió, cuándo y quién pidió', /es de Andrea Orias/.test(r.modal) && /decidió Eduardo Añez/.test(r.modal) && /revisión pedida por Mirian Salazar/.test(r.modal), r.modal);
  chk('7 · «✓ Visto» lo saca', r.trasVisto === null, r.trasVisto);
  chk('8 · si la decisión cambia, vuelve a avisar (y dice que ahora es suyo)', r.cambio && /el cliente es TUYO/.test(r.cambio.t), r.cambio);
  chk('9 · una decisión de hace más de 30 días ya no avisa', r.vieja === null, r.vieja);
  chk('sin errores en la página', errors.length === 0 && !r.__err, errors.concat(r.__err || []));
  await browser.close();
  console.log('\n' + PASS + ' bien, ' + FAIL + ' mal');
  process.exit(FAIL ? 1 : 0);
})();
