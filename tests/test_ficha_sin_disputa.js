/* 🚚 La ficha de logística sin la disputa del cliente (28/12/2026). Se corre:  node tests/test_ficha_sin_disputa.js */
const path = require('path'), { chromium } = require('playwright');
const PEDIDOS = process.env.PEDIDOS || path.resolve(__dirname, '..', 'pedidos.html');
let PASS = 0, FAIL = 0; const chk = (l, c, e) => { c ? PASS++ : FAIL++; console.log((c ? '✓' : '✗'), l, !c ? '· ' + JSON.stringify(e) : ''); };
(async () => {
  const b = await chromium.launch(), c = await b.newContext({ timezoneId: 'America/La_Paz', viewport: { width: 1400, height: 900 } }), p = await c.newPage(), errs = []; p.on('pageerror', e => errs.push(e.message));
  await c.route(/^https?:\/\//, r => r.abort()); await p.clock.setFixedTime(new Date('2026-12-28T12:00:00-04:00')); await p.goto('file://' + PEDIDOS);
  const r = await p.evaluate(() => {
    CARGA_GEN++; CARGA_ESTADO = 'ok'; CONNECTED = true; UNLOCKED = true;
    STATE = [{ id: 'x1', oc: '12-900', nota: '9', vendedor: 'Maria Flores', cliente: 'CLIENTE PRUEBA', celular: '70000001', fecha: '2026-12-31', turno: 'PM', direccion: 'CALLE 1', productos: [{ desc: 'COLCHON TITANIO ICE', medida: '160x200', cant: 1, crv: { t: Date.now() - 9e8, por: 'Mirian Salazar', vende: 'Maria Flores', r: 'Maria Flores', rq: 'Eduardo Añez', rt: Date.now() - 4e8, rm: 'motivo secreto de la decisión', rs: ['4.1'] } }], observaciones: '', saldo: 0, acuenta: 0, pagado: false, metodoPago: '', entregado: false, ts: Date.now() - 9e8, fotos: [] }]; STATE_GEN++;
    var T = () => document.getElementById('modal-box').textContent, o = {};
    showView('admin'); showPedidoModal('x1'); o.adm = T(); closeModal(); showView('qa'); showPedidoModal('x1'); o.qa = T(); closeModal(); showView('mis'); showMisModal('x1'); o.mis = T(); closeModal(); return o;
  });
  chk('1 · Administración: ni la revisión, ni el motivo, ni el instructivo', !/Revisión del cliente|motivo secreto|instructivo/i.test(r.adm), r.adm.slice(0, 500));
  chk('1b · y sigue estando lo de logística (cliente, producto y dirección)', /CLIENTE PRUEBA/.test(r.adm) && /TITANIO ICE/.test(r.adm) && /CALLE 1/.test(r.adm));
  chk('2 · abierta desde «¿Quién lo atiende?» sí se ve', /Revisión del cliente/.test(r.qa) && /motivo secreto/.test(r.qa));
  chk('3 · la vendedora la sigue viendo en Mis pedidos', /Revisión del cliente/.test(r.mis) && /motivo secreto/.test(r.mis));
  chk('sin errores de JavaScript', !errs.length, errs.slice(0, 3)); await b.close(); console.log(`\n${PASS} bien · ${FAIL} mal`); process.exit(FAIL ? 1 : 0);
})();
