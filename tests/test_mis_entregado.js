/* ✅ MARCAR ENTREGADO DESDE LA FICHA DE MIS PEDIDOS (11/12). El dueño, con la ficha de un pedido de Copacaba: *«en mis pedidos en mis fichas
   poneme un botón para marcar entregado»*. Con Eduardo elegido (o con la contraseña) la ficha trae «✅ Marcar entregado» / «↩️ Sacar
   «Entregado»» = `toggleEntregado`, lo mismo que la ficha de Administración: guarda, deja quién y desde dónde, la ficha se repinta.
   Una vendedora no lo ve. Datos inventados.   Se corre:  node tests/test_mis_entregado.js */
const { chromium } = require('/opt/node22/lib/node_modules/playwright');
const path = require('path');
let PASS = 0, FAIL = 0;
const chk = (l, c, e) => { c ? PASS++ : FAIL++; console.log((c ? '✓' : '✗'), l, e != null ? ('· ' + (typeof e === 'string' ? e : JSON.stringify(e)).slice(0, 400)) : ''); };

(async () => {
  const browser = await chromium.launch({ executablePath: '/opt/pw-browsers/chromium-1194/chrome-linux/chrome', args: ['--no-sandbox'] });
  const ctx = await browser.newContext({ viewport: { width: 1400, height: 950 }, timezoneId: 'America/La_Paz' });
  await ctx.route(/^https:\/\//, r => r.abort());
  const page = await ctx.newPage();
  const errors = []; page.on('pageerror', e => errors.push(e.message));
  page.on('dialog', d => d.accept());
  await page.clock.install({ time: new Date('2026-12-11T10:00:00-04:00') });
  await page.goto('file://' + path.resolve(process.env.PEDIDOS || path.join(__dirname, '..', 'pedidos.html')), { waitUntil: 'load' });
  await page.clock.runFor(400);
  const ev = (f, a) => page.evaluate(f, a).catch(e => ({ __err: String((e && e.message) || e).slice(0, 200) }));

  const r = await ev(async () => {
    CONNECTED = true; UNLOCKED = false; window._g = []; window.ENT_HIST_PRUEBA = 1;
    apiSave = function (rec) { window._g.push(JSON.parse(JSON.stringify(rec))); return Promise.resolve({ ok: true, pedido: rec }); };
    apiList = function () { return Promise.resolve({ ok: true, pedidos: JSON.parse(JSON.stringify(STATE)) }); };
    var P = function (id, v, oc) { return { id: id, oc: oc, vendedor: v, cliente: 'JOSE CARLOS COPACABA POTOSI', nota: '', celular: '77081968', zona: 'BIMODAL', direccion: 'TRANSPORTADORA',
      fecha: '2026-12-03', turno: 'PM', ts: Date.now() - 9 * 86400000, saldo: 25460, acuenta: 0, pagado: false, metodoPago: '', entregado: false, vehiculo: '',
      productos: [{ desc: 'SUENA ESSENTIAL +2CM', medida: '105x190', codigo: 'CH1301', cant: 4, precio: 960 }] }; };
    STATE = [P('e1', 'Eduardo Añez', '11-355'), P('c1', 'Carola Chavez', '11-356')]; saveMirror();
    var o = {};
    showView('mis'); await new Promise(r => setTimeout(r, 1200));   // la lectura que dispara la pestaña (con la lista de prueba, sin sello) llega antes de tocar
    var mv = document.getElementById('mis-vendedor');
    mv.value = 'Carola Chavez'; showMisModal('c1');
    o.carola = !!document.getElementById('mis-ent-btn');
    closeModal();
    mv.value = 'Eduardo Añez'; showMisModal('e1');
    var b = document.getElementById('mis-ent-btn'); o.edu = b ? b.textContent : '';
    b.click(); o.t0 = !!findById('e1').entregado; await new Promise(r => setTimeout(r, 100)); o.t1 = !!findById('e1').entregado; await new Promise(r => setTimeout(r, 400));
    var p = findById('e1'); o.marcado = !!p.entregado;
    o.guardo = window._g.some(function (g) { return g.id === 'e1' && g.entregado; });
    var x0 = p.productos[0]; o.hist = (x0.eH || []).map(function (h) { return h.d; });
    var b2 = document.getElementById('mis-ent-btn'); o.despues = b2 ? b2.textContent : '';
    o.ficha = !!document.querySelector('#modal-box .modal-actions');
    if (b2) { b2.click(); await new Promise(r => setTimeout(r, 500)); }
    o.desmarcado = !findById('e1').entregado;
    try { closeModal(); } catch (e) {}
    mv.value = 'Carola Chavez'; UNLOCKED = true; showMisModal('c1');
    o.clave = !!document.getElementById('mis-ent-btn');
    UNLOCKED = false; try { closeModal(); } catch (e) {}
    return o;
  });
  chk('1 · una vendedora no ve el botón en su ficha', r.carola === false, r);
  chk('2 · con Eduardo elegido la ficha trae «✅ Marcar entregado»', /Marcar entregado/.test(r.edu), r.edu);
  chk('3 · tocarlo lo marca entregado y lo guarda', r.marcado && r.guardo, r);
  chk('4 · queda en la historia que se marcó desde Mis pedidos', (r.hist || []).some(function (d) { return /Mis pedidos/.test(d); }), r.hist);
  chk('5 · la ficha se vuelve a abrir con «↩️ Sacar «Entregado»», y tocarlo lo saca', /Sacar/.test(r.despues) && r.ficha && r.desmarcado, r);
  chk('6 · con la contraseña también aparece', r.clave === true, r.clave);
  chk('sin errores en la página', errors.length === 0, errors);
  await browser.close();
  console.log('\n' + PASS + ' bien, ' + FAIL + ' mal');
  process.exit(FAIL ? 1 : 0);
})();
