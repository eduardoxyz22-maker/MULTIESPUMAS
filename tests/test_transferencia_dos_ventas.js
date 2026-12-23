/* 🔗 (23/12, dueño: «si hazlo asi, que quede en rojo para contabilidad») UNA TRANSFERENCIA QUE PAGA DOS VENTAS: la vendedora guarda la primera anotando solo lo
   suyo y escribiendo cuál es la otra; queda en rojo hasta que las dos sumen el comprobante o Contabilidad la cierre con la contraseña. Pedidos cargados en el
   formulario de verdad (`submitPedido`), datos inventados, nada sale a la red. CAP=<carpeta> deja capturas.  node tests/test_transferencia_dos_ventas.js */
const { chromium } = require('/opt/node22/lib/node_modules/playwright');
const path = require('path');
let PASS = 0, FAIL = 0;
const chk = (l, c, e) => { c ? PASS++ : FAIL++; console.log((c ? '✓' : '✗'), l, e != null ? ('· ' + JSON.stringify(e).slice(0, 460)) : ''); };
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
      document.getElementById('f-cliente').value = o.cliente || ('CLIENTE DE EJEMPLO ' + n); document.getElementById('f-celular').value = '700000' + (10 + n); document.getElementById('f-zona').value = 'Norte'; document.getElementById('f-direccion').value = 'CALLE FALSA ' + n;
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
    const T = []; let paso = 0;
    for (let i = 0; i < 26; i++) {
      await page.waitForTimeout(200);
      const x = await page.evaluate(() => { const b = [...document.querySelectorAll('.preg-ov')].pop(); return { t: b ? b.innerText : '', g: _pl.length > _n0, ops: b ? [...b.querySelectorAll('.preg-op')].map(z => z.dataset.v) : [], campo: !!(b && b.querySelector('.preg-in')) }; });
      if (x.g) break; if (!x.t) continue;
      if (T.indexOf(x.t) < 0) { T.push(x.t); if (process.env.CAP && o.cap) { await page.waitForTimeout(350); await page.screenshot({ path: process.env.CAP + '/' + o.cap + '_' + T.length + '.png' }); } }
      const R = (o.resp || [])[paso]; if (R == null) break; paso++;
      await page.evaluate(({ R }) => { const b = [...document.querySelectorAll('.preg-ov')].pop();
        if (R.op) { const z = b.querySelector('.preg-op[data-v="' + R.op + '"]'); if (z) z.click(); } else if (R.txt != null) { b.querySelector('.preg-in').value = R.txt; b.querySelector('.preg-si').click(); } else b.querySelector('.preg-no').click(); }, { R });
    }
    const g = await page.evaluate(() => { const p = _pl.length > _n0 ? _pl[_pl.length - 1] : null; [...document.querySelectorAll('.preg-ov')].forEach(o => (o.querySelector('.preg-no') || o.querySelector('.preg-si')).click()); return p && { id: p.id, pagado: p.pagado, saldo: p.saldo, cpv: (p.productos[0] || {}).cpv || null }; });
    await page.waitForTimeout(80);
    return { guardo: !!g, g, txt: T.join(' | ') };
  };
  const rojo = (clave) => page.evaluate((clave) => { STATE = JSON.parse(JSON.stringify(_pl)); UNLOCKED = !!clave; CRS_MEMO = null;
    const v = cpvHacerItem(STATE, ''); return { n: v ? v.n : 0, sev: v && v.sev, s: v && v.s, fichas: STATE.map(p => { const d = document.createElement('div'); d.innerHTML = cpvFichaHtml(p); return { t: d.innerText.slice(0, 330), b: [...d.querySelectorAll('button')].map(b => b.textContent) }; }), crs: STATE.map(p => !!crsPend(p)) }; }, clave);
  const vaciar = () => page.evaluate(() => { _pl = []; STATE = []; CRS_MEMO = null; });
  const TX = "{q1:QRR(6000,'900001')}";
  let r, x;
  console.log('\n── La primera venta ──');
  r = await caso({ precio: 4000, pagado: 1, monto: 4000, metodo: 'QR', fotos: ['q1'], lee: TX });
  chk('1. comprobante de 6.000, venta de 4.000: pregunta y ofrece «son de OTRA venta»; sin contestar no guarda', !r.guardo && /no coincide/.test(r.txt) && /Los otros Bs 2\.000 son de OTRA venta/.test(r.txt), r);
  r = await caso({ precio: 4000, pagado: 1, monto: 4000, metodo: 'QR', fotos: ['q1'], lee: TX, resp: [{ no: 1 }] });
  chk('2. «Volver y corregir» no guarda', !r.guardo, r);
  r = await caso({ precio: 4000, pagado: 1, monto: 4000, metodo: 'QR', fotos: ['q1'], lee: TX, resp: [{ op: 'otra' }, { txt: '   ' }] });
  chk('3. sin escribir cuál es la otra no guarda', !r.guardo && /¿De qué venta son los otros Bs 2\.000\?/.test(r.txt), r);
  r = await caso({ precio: 4000, pagado: 1, monto: 6000, metodo: 'QR', fotos: ['q1'], lee: TX });
  chk('4. anotando los 6.000 en la de 4.000 sigue frenada, y dice que anote solo lo de esta venta', !r.guardo && /a favor del cliente/.test(r.txt) && /solo lo de esta venta/.test(r.txt), r);
  r = await caso({ precio: 4000, pagado: 1, monto: 4000, metodo: 'QR', fotos: ['q1'], lee: TX, cap: 'dos', resp: [{ op: 'otra' }, { txt: 'somier de la hermana, lo cargo hoy' }] });
  chk('5. escribiendo cuál es: guarda pagada por 4.000 y queda anotado quién y qué', r.guardo && r.g.pagado && r.g.cpv && r.g.cpv.r === 'otra' && /hermana/.test(r.g.cpv.x) && !!r.g.cpv.q, r);
  x = await rojo(0);
  chk('6. queda en rojo en «Para hacer», con lo que falta y lo que escribió', x.n === 1 && x.sev === 'r' && /quedan Bs 2\.000 sin venta/.test(x.s) && /hermana/.test(x.fichas[0].t), x);
  chk('7. sin la contraseña no hay botón para cerrarlo', x.fichas[0].b.length === 0, x.fichas[0].b);
  chk('7b. …y llamándolo igual, tampoco', await page.evaluate(() => { cpvResponder(STATE[0].id, 'otro'); return !document.querySelector('.preg-ov') && cpvPendiente(STATE[0]).k === 'otra'; }));
  x = await rojo(1); chk('7c. con la contraseña, sí', x.fichas[0].b.length === 1 && /Contabilidad lo revisó/.test(x.fichas[0].b[0]), x.fichas[0].b);
  console.log('\n── La segunda venta ──');
  r = await caso({ precio: 1500, pagado: 1, monto: 1500, metodo: 'QR', fotos: ['q2'], lee: "{q2:QRR(6000,'900001')}" });
  x = await rojo(0);
  chk('8. la otra es de 1.500: guarda sin preguntar, y la primera SIGUE en rojo por los 500 que no son de nadie', r.guardo && x.n === 1 && /quedan Bs 500 sin venta/.test(x.s), x);
  await page.evaluate(() => { _pl.pop(); });
  r = await caso({ precio: 2000, pagado: 1, monto: 2000, metodo: 'QR', fotos: ['q3'], lee: "{q3:QRR(6000,'900001')}" });
  x = await rojo(0);
  chk('9. la otra es de 2.000 (4.000 + 2.000 = 6.000): el rojo se va solo de las dos', r.guardo && r.g.pagado && x.n === 0 && !x.crs[0] && !x.crs[1], { r, x });
  r = await caso({ precio: 900, pagado: 1, monto: 900, metodo: 'QR', fotos: ['q4'], lee: "{q4:QRR(6000,'900001')}" });
  chk('10. una tercera venta con el mismo comprobante, ya gastado, NO se guarda como pagada', !r.guardo && /mismo comprobante/.test(r.txt), r);
  console.log('\n── Sin N° de comprobante (la misma transferencia, foto subida de nuevo) ──');
  await vaciar();
  const SN = f => '{' + f + ":Object.assign(QRR(3000,''),{h:'10:41',or:'JUAN PEREZ'})}";
  r = await caso({ precio: 1000, pagado: 1, monto: 1000, metodo: 'QR', fotos: ['s1'], lee: SN('s1'), resp: [{ op: 'otra' }, { txt: 'la 2da, de su mamá' }] });
  let r2 = await caso({ precio: 2000, pagado: 1, monto: 2000, metodo: 'QR', fotos: ['s2'], lee: SN('s2') });
  x = await rojo(0);
  chk('11. se reconoce por día, hora, monto y quién pagó: guardan las dos y no queda nada en rojo', r.guardo && r2.guardo && x.n === 0, { r2, x });
  console.log('\n── Contabilidad ──');
  await vaciar();
  r = await caso({ precio: 4000, pagado: 0, monto: 1000, saldo: 3000, metodo: 'QR', fotos: ['t1'], lee: "{t1:QRR(1800,'900050')}", resp: [{ op: 'otra' }, { txt: 'otra compra' }] });
  chk('12. también con un adelanto (1.000 de un comprobante de 1.800): guarda, con su saldo de 3.000', r.guardo && !r.g.pagado && Number(r.g.saldo) === 3000 && r.g.cpv.r === 'otra', r);
  await rojo(1);
  const cierre = await page.evaluate(async () => { const id = STATE[0].id; persistPedido = function (p) { window._per = JSON.parse(JSON.stringify(p)); return Promise.resolve({ ok: true }); }; cpvResponder(id, 'otro'); await new Promise(r => setTimeout(r, 60));
    const b = [...document.querySelectorAll('.preg-ov')].pop(); const t = b.innerText; b.querySelector('.preg-in').value = 'extracto BE 15/12: 800 de la OC 12-400'; b.querySelector('.preg-si').click(); await new Promise(r => setTimeout(r, 80)); return { t, c: _per && _per.productos[0].cpv, k: (cpvPendiente(findById(id)) || {}).k }; });
  chk('13. Contabilidad lo cierra con la contraseña escribiendo qué vio: sale del rojo y queda explicado', cierre.c && cierre.c.r === 'otro' && /extracto/.test(cierre.c.x) && cierre.k === 'otro', cierre);
  await vaciar();
  r = await caso({ precio: 4000, pagado: 1, monto: 4000, metodo: 'QR', fotos: ['u1'], lee: "{u1:QRR(6000,'900070')}", clave: 1, resp: [{ op: 'otra' }, { txt: 'la de su hijo' }] });
  chk('14. con la contraseña también está la opción, y queda igual de pendiente', r.guardo && r.g.cpv.r === 'otra' && (await rojo(1)).n === 1, r);
  await vaciar();
  const reg = await page.evaluate(() => { _LEE.w1 = IAC.res.w1 = QRR(6000, '900090'); const p = { id: 'reg1', oc: '12-900', cliente: 'EJEMPLO REG', vendedor: 'Juan Pablo Paredes', fecha: '2026-12-17', ts: Date.now(), pagado: true, saldo: 0, metodoPago: 'QR Económico 4000 @2026-12-15 #77 %w1', productos: [{ desc: 'CONFORT PLUS', medida: '180x190', cant: 1, precio: 4000 }] };
    _pl = [p]; const ve = c => { STATE = JSON.parse(JSON.stringify(_pl)); UNLOCKED = c; CRS_MEMO = null; const d = document.createElement('div'); d.innerHTML = cpvFichaHtml(STATE[0]); return { b: [...d.querySelectorAll('button')].map(b => b.textContent), t: d.innerText }; };
    const no = ve(false); cpvResponder('reg1', 'otro'); const abre = !!document.querySelector('.preg-ov'); const si = ve(true); return { no, abre, si, k: (cpvPendiente(STATE[0]) || {}).k }; });
  chk('14b. registrado por Contabilidad: «Está bien así» solo con la contraseña; sin ella, «es de otra venta»', reg.k === 'sin' && !reg.no.b.some(b => /Está bien así/.test(b)) && reg.no.b.some(b => /otra venta/.test(b)) && /con la contraseña/.test(reg.no.t) && !reg.abre && reg.si.b.some(b => /Está bien así/.test(b)), reg);
  chk('15. sin errores de la página', err.length === 0, err);
  await browser.close(); console.log(`\n${PASS} bien · ${FAIL} mal`); process.exit(FAIL ? 1 : 0);
})();
