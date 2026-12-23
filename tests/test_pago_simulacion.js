/* 🛑 (22/12, dueño: «hay que hacer simulaciones y verificar que corrobore el pago tanto por QR, efectivo o mixto… y si queda un saldo a favor tampoco
   debería permitirlo») Pedidos NUEVOS cargados en el formulario de verdad (`submitPedido`), con la foto recién subida y sin leer: la página la manda a
   leer, espera y decide. Cada caso dice si se guardó y qué cartel salió. Datos inventados; nada sale a la red. CAP=<carpeta> deja capturas.
   Se corre: node tests/test_pago_simulacion.js */
const { chromium } = require('/opt/node22/lib/node_modules/playwright');
const path = require('path');
let PASS = 0, FAIL = 0;
const chk = (l, c, e) => { c ? PASS++ : FAIL++; console.log((c ? '✓' : '✗'), l, e != null ? ('· ' + JSON.stringify(e).slice(0, 420)) : ''); };
(async () => {
  const browser = await chromium.launch({ executablePath: '/opt/pw-browsers/chromium-1194/chrome-linux/chrome', args: ['--no-sandbox'] });
  const page = await browser.newPage({ viewport: { width: 1180, height: 820 }, deviceScaleFactor: process.env.CAP ? 2 : 1, timezoneId: 'America/La_Paz' });
  const err = []; page.on('pageerror', e => err.push(e.message)); page.on('dialog', d => d.accept());
  await page.route(/^https?:/, r => r.abort());
  await page.clock.setFixedTime(new Date('2026-12-15T10:00:00-04:00'));
  await page.goto('file://' + (process.env.PEDIDOS || path.resolve('pedidos.html')), { waitUntil: 'load' }); await page.waitForTimeout(900);
  await page.evaluate(() => {
    CONNECTED = true; CARGA_GEN++; CARGA_ESTADO = 'ok'; try { clearTimeout(CARGA_TIMER); clearInterval(CARGA_TIC); clearInterval(AUTO_TIMER); } catch (e) {}
    window.CRS_PRUEBA = window.CPV_PRUEBA = window.PREG_PRUEBA = window.IAC_SUBIR_PRUEBA = window.RECIBIO_PRUEBA = 1; SERVER_VER = '2026-12-21-b';
    window._pl = []; window._LEE = {}; window._leidas = 0;
    apiSave = function (rec) { var g = JSON.parse(JSON.stringify(rec)); window._pl = window._pl.filter(x => x.id !== g.id).concat([g]); return Promise.resolve({ ok: true, pedido: g }); };
    apiList = function () { return Promise.resolve({ ok: true, pedidos: JSON.parse(JSON.stringify(window._pl)) }); };
    apiPost = function (b) { if (b.action === 'iaComprobantes') { if (b.leer) return Promise.resolve({ ok: true, res: {} }); window._leidas += b.fotos.length; return new Promise(r => setTimeout(() => { var res = {}; b.fotos.forEach(f => { if (_LEE[f]) res[f] = _LEE[f]; }); r({ ok: true, res: res }); }, 350)); } return Promise.resolve({ ok: true, pedidos: [] }); };
    window.QRR = (m, ref) => ({ cp: true, le: true, m: m, mo: 'BOB', f: '2026-12-15', bd: 'Banco Económico', ref: ref, ti: 'qr' });
    window.NV = (nt, ne, nq) => ({ cp: false, le: true, m: 0, mo: 'BOB', nv: 1, nt: nt, ne: ne || 0, nq: nq || 0, ti: 'otro', ref: '' });
  });
  let n = 0;
  const caso = async (o) => {
    n++;
    await page.evaluate(async ({ o, n }) => {
      try { closeModal(); } catch (e) {} STATE = JSON.parse(JSON.stringify(_pl)); IAS.mias = {}; IAS.err = {}; CRS_ESP = null; UNLOCKED = !!o.clave; Object.assign(_LEE, eval('(' + o.lee + ')'));
      showView('form'); resetForm(); document.getElementById('f-fecha').value = '2026-12-17'; segSet('f-turno', 'AM');
      document.getElementById('f-vendedor').value = 'Juan Pablo Paredes'; applyVendedorLite();
      document.getElementById('f-cliente').value = 'CLIENTE DE EJEMPLO ' + n; document.getElementById('f-celular').value = '700000' + (10 + n); document.getElementById('f-zona').value = 'Norte'; document.getElementById('f-direccion').value = 'CALLE FALSA ' + n;
      document.getElementById('f-nota').value = String(5000 + n); document.getElementById('f-productos').innerHTML = ''; addProdRow('CONFORT PLUS', '180x190', '', 1, ''); document.querySelector('#f-productos .prod-precio').value = String(o.precio); refreshDelButtons();
      const v = (id, x) => { document.getElementById(id).value = String(x); };
      if (o.pagado) { segSet('f-pagado', 'SI'); v('f-cobrado', o.monto + (o.monto2 || 0)); } else { segSet('f-pagado', 'NO'); v('f-acuenta', o.monto + (o.monto2 || 0)); v('f-saldo', o.saldo || 0); }
      updateMetodoVisibility(); segSet('f-metodo', o.metodo); if (o.metodo === 'QR') { updateBancoVisibility(); const b = [...document.querySelectorAll('#f-banco button')].filter(b => /Econ/i.test(b.dataset.val))[0]; segSet('f-banco', b.dataset.val); }
      FORM_COMPS = o.fotos.slice(); if (o.monto2) { MIXTO = true; pintarMixto(); segSet('f-metodo2', 'Efectivo'); v('f-monto2', o.monto2); FORM_COMPS2 = o.fotos2.slice(); pintarMixto(); v('f-monto2', o.monto2); }
      o.fotos.concat(o.fotos2 || []).forEach(f => { IAS.mias[f] = 1; });
      if (o.flete) { v('f-envio', o.flete); pintarEnvioCobrado(); segSet('f-envio-cob', 'SI'); }
      updateMetodoVisibility(); recibioFormElegir('');
      window._n0 = _pl.length; submitPedido();
    }, { o, n });
    const T = []; for (let i = 0; i < 14; i++) {   // lo que contestaría la persona: a los avisos que no son del pago, seguir
      await page.waitForTimeout(260);
      const x = await page.evaluate(() => { const b = [...document.querySelectorAll('.preg-ov')].map(e => e.innerText)[0] || ''; return { t: b, g: _pl.length > _n0, toast: (document.getElementById('toast') || {}).innerText || '' }; });
      if (x.t && T.indexOf(x.t) < 0) { T.push(x.t); if (process.env.CAP) await page.waitForTimeout(350); if (process.env.CAP && o.cap) await page.screenshot({ path: process.env.CAP + '/' + o.cap + '.png' }); }
      if (x.g || x.t) break; if (i === 13) T.push('toast: ' + x.toast);
    }
    const g = await page.evaluate(() => { const p = _pl.length > _n0 ? _pl[_pl.length - 1] : null; [...document.querySelectorAll('.preg-ov')].forEach(o => (o.querySelector('.preg-no') || o.querySelector('.preg-si')).click()); return p && { pagado: p.pagado, saldo: p.saldo, mp: p.metodoPago, badge: (STATE = JSON.parse(JSON.stringify(_pl)), contaPagoHtml(findById(p.id)).replace(/<[^>]+>/g, '')) }; });
    await page.waitForTimeout(80);
    return { guardo: !!g, g, txt: T.join(' | ') };
  };
  let r;
  console.log('\n── QR ──');
  r = await caso({ precio: 7336, pagado: 1, monto: 7336, metodo: 'QR', fotos: ['q1', 'q2', 'q3'], lee: "{q1:QRR(3000,'800001'),q2:QRR(330,'800002'),q3:QRR(6,'800003')}", cap: 'sim_qr' });
  chk('1. QR: «Pagado» 7.336 con comprobantes por 3.336 → NO guarda', !r.guardo && /No se puede marcar como pagado/i.test(r.txt) && /4\.000/.test(r.txt), r);
  r = await caso({ precio: 7336, pagado: 0, monto: 3336, saldo: 4000, metodo: 'QR', fotos: ['q1', 'q2', 'q3'], lee: '{}' });
  chk('2. QR: la misma venta con 3.336 a cuenta y 4.000 de saldo → guarda, y el chofer cobra 4.000', r.guardo && !r.g.pagado && Number(r.g.saldo) === 4000, r);
  r = await caso({ precio: 1595, pagado: 1, monto: 1595, metodo: 'QR', fotos: ['q5'], lee: "{q5:QRR(1595,'800005')}" });
  chk('3. QR: comprobante justo → guarda y dice PAGADO', r.guardo && r.g.pagado && /^PAGADO/.test(r.g.badge.trim()), r);
  r = await caso({ precio: 1595, pagado: 1, monto: 1595, metodo: 'QR', fotos: ['q6'], lee: "{q6:QRR(1595,'800005')}" });
  chk('4. QR: el mismo comprobante ya está en otra venta → NO guarda', !r.guardo && /mismo comprobante/.test(r.txt), r);
  console.log('\n── Efectivo ──');
  r = await caso({ precio: 2000, pagado: 1, monto: 2000, metodo: 'Efectivo', fotos: ['e1'], lee: '{e1:NV(2000,2000)}' });
  chk('5. Efectivo: 2.000 y la nota dice 2.000 en efectivo → guarda', r.guardo && r.g.pagado, r);
  r = await caso({ precio: 2000, pagado: 1, monto: 2000, metodo: 'Efectivo', fotos: ['e2'], lee: '{e2:NV(2000,800)}', cap: 'sim_efectivo' });
  chk('6. Efectivo: 2.000 y la nota dice 800 en efectivo → NO guarda', !r.guardo && /nota de venta dice/.test(r.txt) && /1\.200/.test(r.txt), r);
  console.log('\n── Mixto ──');
  r = await caso({ precio: 990, pagado: 1, monto: 390, monto2: 600, metodo: 'QR', fotos: ['m1'], fotos2: ['m2'], lee: "{m1:QRR(390,'800011'),m2:NV(990,600,390)}" });
  chk('7. Mixto: QR 390 + efectivo 600, cada uno con su respaldo → guarda', r.guardo && r.g.pagado, r);
  r = await caso({ precio: 990, pagado: 1, monto: 390, monto2: 600, metodo: 'QR', fotos: ['m3'], fotos2: ['m4'], lee: "{m3:QRR(190,'800013'),m4:NV(990,600,390)}" });
  chk('8. Mixto: el QR es de 190 y anotó 390 → NO guarda', !r.guardo && /200/.test(r.txt), r);
  r = await caso({ precio: 990, pagado: 1, monto: 390, monto2: 600, metodo: 'QR', fotos: ['m5'], fotos2: ['m6'], lee: "{m5:QRR(390,'800015'),m6:NV(990,100,390)}" });
  chk('9. Mixto: el QR está bien y la nota dice 100 en efectivo de 600 → NO guarda', !r.guardo && /500/.test(r.txt), r);
  console.log('\n── Saldo a favor ──');
  r = await caso({ precio: 1800, pagado: 1, monto: 2000, metodo: 'QR', fotos: ['f1'], lee: "{f1:QRR(2000,'800021')}", cap: 'sim_favor' });
  chk('10. Pagó 2.000 y los productos suman 1.800 → NO guarda', !r.guardo && /a favor del cliente/.test(r.txt) && /200/.test(r.txt), r);
  r = await caso({ precio: 1800, pagado: 1, monto: 1800, metodo: 'QR', fotos: ['f2'], lee: "{f2:QRR(2000,'800022')}" });
  chk('11. Anotó 1.800 pero el comprobante es de 2.000 → NO guarda', !r.guardo && /no coincide/.test(r.txt), r);
  r = await caso({ precio: 1800, pagado: 1, monto: 2000, metodo: 'Efectivo', fotos: ['f3'], lee: '{f3:NV(2000,2000)}' });
  chk('12. Lo mismo en efectivo → NO guarda', !r.guardo && /a favor/.test(r.txt), r);
  console.log('\n── El colchón y el recargo por entrega en una sola transferencia (23/12, auditoría de Fable) ──');
  r = await caso({ precio: 2000, pagado: 1, monto: 2000, flete: 50, metodo: 'QR', fotos: ['g1'], lee: "{g1:QRR(2050,'800031')}" });
  chk('12b. 2.000 + 50 de recargo, comprobante de 2.050 → guarda y dice PAGADO', r.guardo && r.g.pagado && /^PAGADO/.test(r.g.badge.trim()), r);
  r = await caso({ precio: 2000, pagado: 1, monto: 2000, flete: 50, metodo: 'QR', fotos: ['g2'], lee: "{g2:QRR(2300,'800032')}" });
  chk('12c. con el mismo recargo y un comprobante de 2.300 sigue sin guardar', !r.guardo && /250/.test(r.txt), r);
  r = await caso({ precio: 2000, pagado: 1, monto: 2000, flete: 50, metodo: 'QR', fotos: ['g3'], lee: "{g3:QRR(2000,'800033')}" });
  chk('12d. y con uno de 2.000 falta respaldar los 50', !r.guardo && /50/.test(r.txt), r);
  console.log('\n── Foto que no sirve o no se pudo leer ──');
  r = await caso({ precio: 500, pagado: 1, monto: 500, metodo: 'QR', fotos: ['b1'], lee: "{b1:{cp:true,le:false,m:0,ti:'qr'}}" });
  chk('13. Comprobante borroso → NO guarda, pide otra foto', !r.guardo && /no se pudo leer/i.test(r.txt), r);
  r = await caso({ precio: 500, pagado: 1, monto: 500, metodo: 'QR', fotos: ['b2'], lee: '{}' });
  chk('14. Claude no contesta → la venta se guarda, pero «POR VERIFICAR», no «PAGADO»', r.guardo && /POR VERIFICAR/.test(r.g.badge), r);
  console.log('\n── Con la contraseña ──');
  r = await caso({ precio: 4785, pagado: 1, monto: 4785, metodo: 'QR', fotos: ['c1'], lee: "{c1:QRR(1595,'800031')}", clave: 1, cap: 'sim_clave' });
  chk('15. Administración: pregunta dónde lo vio en el banco antes de guardar', !r.guardo && /Lo vi en el banco/.test(r.txt), r);
  chk('16. sin errores de la página', err.length === 0, err);
  await browser.close(); console.log(`\n${PASS} bien · ${FAIL} mal`); process.exit(FAIL ? 1 : 0);
})();
