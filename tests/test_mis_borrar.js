/* 🗑 «Borrar el pedido» en la ficha de Mis pedidos (17/12, dueño: «falta mi botón, solo a mí, Eduardo, borrar pedido»).
   1. Con Eduardo elegido, en un pedido SUYO, la ficha trae «🗑 Borrar el pedido»; no en una ATC ni en un pedido de otra vendedora.
   2. Con otra vendedora elegida, no aparece.
   3. Tocarlo pregunta lo mismo que Administración; «No» no borra; «Sí» borra por `borrarConDeshacer`.
   Datos INVENTADOS. Se corre:  HTTPS_PROXY=http://127.0.0.1:9 node tests/test_mis_borrar.js   (`PEDIDOS=<archivo>` contra otra página) */
const { chromium } = require('playwright');
const path = require('path');
let PASS = 0, FAIL = 0;
const chk = (l, c, e) => { c ? PASS++ : FAIL++; console.log((c ? '✓' : '✗'), l, e != null ? ('· ' + JSON.stringify(e).slice(0, 300)) : ''); };
(async () => {
  const browser = await chromium.launch();
  const ctx = await browser.newContext({ viewport: { width: 1400, height: 950 }, timezoneId: 'America/La_Paz' });
  await ctx.route(/^https:\/\//, r => r.abort());
  const page = await ctx.newPage();
  await page.addInitScript(() => { window.PREG_PRUEBA = true; });
  await page.clock.install({ time: new Date('2026-12-17T10:00:00-04:00') });
  await page.goto('file://' + path.resolve(process.env.PEDIDOS || 'pedidos.html'), { waitUntil: 'load' });
  await page.clock.runFor(400);
  const r = await page.evaluate(async () => {
    var c = document.getElementById('conn-form'); if (c) c.style.display = 'none';
    CONNECTED = true; CARGA_GEN++; CARGA_ESTADO = 'ok'; try { clearTimeout(CARGA_TIMER); clearInterval(CARGA_TIC); } catch (e) {}
    window._borrados = []; borrarConDeshacer = function (id) { window._borrados.push(id); };
    var b = function (id, o) { return Object.assign({ id: id, oc: '12-9' + id.slice(-2), fecha: '2026-12-21', turno: 'PM', vendedor: 'Eduardo Añez', cliente: 'CLIENTE INVENTADO',
      productos: [{ desc: 'COLCHON DE PRUEBA', medida: '90x190', cant: 1, precio: 486 }], pagado: false, saldo: 486, acuenta: 0, metodoPago: '', ts: Date.now(), rev: 1, fotos: [] }, o || {}); };
    STATE = [b('p01'), b('p02', { oc: 'ATC 12-002' }), b('p03', { vendedor: 'Carola Chavez', cliente: 'OTRA CLIENTE' })]; saveMirror();
    var hay = function (id) { showMisModal(id); var x = [].some.call(document.querySelectorAll('#modal-box button'), function (z) { return /Borrar el pedido/.test(z.textContent); }); return x; };
    showView('mis'); var mv = document.getElementById('mis-vendedor');
    mv.value = 'Eduardo Añez'; renderMis(); await new Promise(r => setTimeout(r, 200));
    var o = { eduSuyo: hay('p01') }; closeModal(); o.eduAtc = hay('p02'); closeModal(); o.eduAjeno = hay('p03'); closeModal();
    mv.value = 'Carola Chavez'; renderMis(); await new Promise(r => setTimeout(r, 200));
    o.carola = hay('p03'); closeModal(); o.carolaDeEdu = hay('p01'); closeModal();
    mv.value = 'Eduardo Añez'; renderMis(); await new Promise(r => setTimeout(r, 200));
    var boton = function () { showMisModal('p01'); [].filter.call(document.querySelectorAll('#modal-box button'), function (z) { return /Borrar el pedido/.test(z.textContent); })[0].click(); };
    boton(); await new Promise(r => setTimeout(r, 120));
    o.pregunta = (document.querySelector('.preg-ov h4') || {}).textContent || null;
    document.querySelector('.preg-no').click(); await new Promise(r => setTimeout(r, 120)); o.trasNo = window._borrados.slice();
    try { closeModal(); } catch (e) {}
    boton(); await new Promise(r => setTimeout(r, 120)); document.querySelector('.preg-si').click(); await new Promise(r => setTimeout(r, 150));
    o.trasSi = window._borrados.slice();
    return o;
  });
  chk('1 con Eduardo, en un pedido suyo, la ficha trae «🗑 Borrar el pedido»; no en una ATC ni en uno de otra vendedora', r.eduSuyo && !r.eduAtc && !r.eduAjeno, r);
  chk('2 con otra vendedora elegida no aparece', !r.carola && !r.carolaDeEdu, r);
  chk('3 pregunta lo mismo que Administración; «No» no borra y «Sí» borra', /Borrar el pedido/.test(r.pregunta || '') && r.trasNo.length === 0 && r.trasSi.join() === 'p01', r);
  await browser.close();
  console.log('\n' + PASS + ' bien · ' + FAIL + ' mal'); process.exitCode = FAIL ? 1 : 0;
})().catch(e => { console.error(e); process.exitCode = 2; });
