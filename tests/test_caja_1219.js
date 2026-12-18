/* 🧷 LA CAJA DEL 19/12 (revisión de Jarvis D17, D21 y D26). Datos inventados. Se corre:  node tests/test_caja_1219.js   (PEDIDOS=… / GS=…)
   1. D17 — un tilde de un retiro cuyo cobro ya no está (le corrigieron el monto o el recibo) se sigue llevando su monto del efectivo de ESE
      pedido; si el cobro tildado sigue pero pasó a QR, no se lleva nada. La página (`efeTapar`) y el servidor (`waEfeTapar_`) igual.
   2. D21 — «Ya lo recibí»: una pregunta nueva anula la anterior antes de salir (un «sí» que llega mientras sale no anota nada); un «sí» a una
      pregunta cuyos cobros cambiaron no anota nada; un texto que cita una pregunta vieja no anota ni cancela nada.
   3. D26 — «Corregir precios y montos» de una venta COBRADA DE MÁS: guardar sin cambiar «Saldo por cobrar» (o escribiendo el mismo número)
      conserva el saldo negativo; lo cobrado de más no pasa a ser venta. */
const { chromium } = require('/opt/node22/lib/node_modules/playwright');
const path = require('path'), fs = require('fs'), vm = require('vm');
let PASS = 0, FAIL = 0;
const chk = (l, c, e) => { c ? PASS++ : FAIL++; console.log((c ? '✓' : '✗'), l, e != null ? ('· ' + JSON.stringify(e).slice(0, 300)) : ''); };
const PEDIDOS = process.env.PEDIDOS || path.resolve('pedidos.html');
const GS = process.env.GS || path.resolve('google-apps-script.gs');

/* ── 1. El tilde que perdió su cobro ── */
const T = '2026-12-15', H = '2026-12-16';
const CASOS = {
  // el cobro tildado (100 del 15/12) quedó en 10 + 120 del 16/12: el tilde se lleva 100 de esos (10 y 90)
  huerfano: { L:[{ id:'A', f:H, m:10, cub:0, nc:[] }, { id:'A', f:H, m:120, cub:0, nc:[] }], x:{ m:100, f:T, t:Infinity, tick:[{ id:'A', f:T, m:100 }] }, esp:[10, 90], resto:0 },
  // el cobro tildado pasó a QR (sigue: 100 del 15/12 en QR) y entró otro efectivo de 140: el tilde no se lleva nada
  qr:       { L:[{ id:'A', f:H, m:140, cub:0, nc:[{ f:T, m:100 }] }], x:{ m:100, f:T, t:Infinity, tick:[{ id:'A', f:T, m:100 }] }, esp:[0], resto:100 },
  // le corrigieron el monto (100 → 120): se lleva 100 de los 120
  monto:    { L:[{ id:'A', f:H, m:120, cub:0, nc:[] }], x:{ m:100, f:T, t:Infinity, tick:[{ id:'A', f:T, m:100 }] }, esp:[100], resto:0 },
  // de OTRO pedido: nada
  otro:     { L:[{ id:'B', f:H, m:120, cub:0, nc:[] }], x:{ m:100, f:T, t:Infinity, tick:[{ id:'A', f:T, m:100 }] }, esp:[0], resto:100 },
  // el retiro tiene menos que el tilde: el tilde se lleva lo que el retiro tiene
  corto:    { L:[{ id:'A', f:H, m:10, cub:0, nc:[] }, { id:'A', f:H, m:120, cub:0, nc:[] }], x:{ m:50, f:T, t:Infinity, tick:[{ id:'A', f:T, m:100 }] }, esp:[10, 40], resto:0 },
};
const correr = fn => { const out = {}; for (const k in CASOS) { const L = JSON.parse(JSON.stringify(CASOS[k].L)), x = JSON.parse(JSON.stringify(CASOS[k].x)); x.t = Infinity; const r = fn(L, x); out[k] = { cub:L.map(c => c.cub), resto:r }; } return out; };

/* ── 2. El bot (el arnés de test_wa_er.js) ── */
const cab = fs.readFileSync(path.resolve('tests/test_wa_er.js'), 'utf8').split('\n').slice(0, 169).join('\n');
const W = vm.runInNewContext(cab + '\n;({poner,servidor,hook,txt,tocar,CONTA,ON,retiros,ultimo,cuerpo})',
  { console, require:x => x.endsWith('playwright') ? {} : require(x), __dirname:path.resolve('tests'), process:{ env:{ GS } } });
const hoy = '2026-12-17', ayer = '2026-12-16', tsd = f => Date.parse(f + 'T10:00:00-04:00');
W.poner(hoy + ' 16:00');
const venta = (id, m, nombre, nota) => ({ id, cliente:'Ejemplo', vendedor:'Prueba', oc:'12-' + id, fecha:ayer, turno:'AM', ts:tsd(ayer), saldo:0,
  metodoPago:'Efectivo ' + m + ' @' + ayer + ' #' + nota + ' >' + nombre, productos:[{ desc:'X', cant:1, precio:m }] });
const decir = (s, msg) => { const n = s.meta.llamadas.length; W.hook(s, W.CONTA, typeof msg === 'string' ? W.txt(msg) : msg); return n === s.meta.llamadas.length ? '' : W.cuerpo(W.ultimo(s, W.CONTA)); };
const nuevos = s => W.retiros(s).map(r => [r.vendedor, r.acuenta]);
const paso = s => s.ctx.waErEstLeer_()[W.CONTA] || {};

(async () => {
  const ctx = { console }; vm.createContext(ctx); vm.runInContext(fs.readFileSync(GS, 'utf8'), ctx);
  const srv = correr((L, x) => ctx.waEfeTapar_(L, x));
  const browser = await chromium.launch({ executablePath:'/opt/pw-browsers/chromium-1194/chrome-linux/chrome', args:['--no-sandbox'] });
  const bctx = await browser.newContext({ timezoneId:'America/La_Paz' });
  const page = await bctx.newPage(); const errores = []; page.on('pageerror', e => errores.push(e.message)); page.on('dialog', d => d.accept());
  await bctx.route(/^https?:\/\//, r => r.abort());
  await page.clock.setFixedTime(new Date('2026-12-17T16:00:00-04:00'));
  await page.goto('file://' + PEDIDOS, { waitUntil:'load' }); await page.waitForTimeout(300);
  const pag = await page.evaluate(CASOS => { const out = {}; for (const k in CASOS) { const L = JSON.parse(JSON.stringify(CASOS[k].L)), x = JSON.parse(JSON.stringify(CASOS[k].x)); x.t = Infinity; x.tapa = []; L.forEach(c => c.de = []); efeTapar(L, x); out[k] = { cub:L.map(c => c.cub), resto:x.sobra }; } return out; }, CASOS);
  for (const k in CASOS) {
    chk('1 servidor · ' + k, JSON.stringify(srv[k].cub) === JSON.stringify(CASOS[k].esp) && Math.abs(srv[k].resto - CASOS[k].resto) < 0.005, srv[k]);
    chk('1 página = servidor · ' + k, JSON.stringify(pag[k].cub) === JSON.stringify(srv[k].cub) && Math.abs(pag[k].resto - srv[k].resto) < 0.005, pag[k]);
  }
  /* 1b. de punta a punta: la venta corregida a 10 + 120 con un retiro de 100 que tildó el cobro viejo → la página y el bot ofrecen 30 */
  {
    const vA = { ...venta('A', 130, 'Lino', '12'), metodoPago:'Efectivo 10 @' + hoy + ' #13 >Lino + Efectivo 120 @' + hoy + ' #14 >Lino' };
    const ret = { id:'__ret_x__', vendedor:'Lino', nota:'12', ts:tsd(ayer) + 3600000, acuenta:100, fecha:'', productos:[], chofer:'Contabilidad', garantia:'efe:A|' + ayer + '|100' };
    const s = W.servidor(W.ON); s.cargar([vA, ret]);
    const of = s.ctx.waErPend_(s.lista(), hoy).reduce((t, o) => t + o.bs, 0);
    const enPag = await page.evaluate(filas => { STATE = filas.filter(p => !p.id.startsWith('__ret_')); RETIROS = filas.filter(p => p.id.startsWith('__ret_')); EFE_MEMO = null;
      return Object.values(efePareo().cob).flat().reduce((t, c) => t + (c.m - c.cub), 0); }, [vA, ret].map(p => p.id.startsWith('__ret_') ? { ...p, cliente:'RETIRO', zona:'FACTURADO' } : p));
    chk('1b el bot ofrece 30 (no 130) y la página dice lo mismo', Math.abs(of - 30) < 0.005 && Math.abs(enPag - 30) < 0.005, { bot:of, pagina:enPag });
  }

  /* 2a. un «sí» a una pregunta cuyos cobros cambiaron no anota nada */
  {
    const s = W.servidor(W.ON); s.cargar([venta('A', 500, 'Lino', '11')]);
    decir(s, 'Lino 200');
    const v = s.lista()[0]; s.post({ action:'save', pedido:{ ...v, metodoPago:'QR BISA 500 @' + ayer + ' #11 %IMG11 + Efectivo 500 @' + ayer + ' #79 >Lino %IMG79', productos:[{ desc:'X', cant:1, precio:1000 }] }, av:1, im:10 });
    const r = decir(s, 'sí');
    chk('2a «sí» con los cobros cambiados: no anota y lo dice', nuevos(s).length === 0 && /cambiaron en el panel/.test(r), { nuevos:nuevos(s), r:r.slice(0, 120) });
  }
  /* 2b. un «sí» que llega MIENTRAS sale la pregunta nueva no contesta ni la vieja ni la nueva */
  {
    const s = W.servidor(W.ON); s.cargar([venta('A', 500, 'Lino', '11'), venta('B', 450, 'Pedro', '12')]);
    decir(s, 'Lino 200'); let dentro = null;
    s.meta.responder = () => { if (dentro == null) { decir(s, 'sí'); dentro = nuevos(s).length; } return null; };
    decir(s, 'Pedro 300'); s.meta.responder = null;
    chk('2b «sí» durante el envío: no anota nada (la vieja ya no vale, la nueva no se vio)', dentro === 0 && nuevos(s).length === 0, { dentro, nuevos:nuevos(s) });
    chk('2b …y la pregunta abierta queda la de Pedro, con su wamid', (paso(s).conf || {}).nombre === 'Pedro' && !!paso(s).wamid, paso(s));
    const r = decir(s, 'sí');
    chk('2b …y el «sí» siguiente anota lo de Pedro', nuevos(s).length === 1 && nuevos(s)[0][0] === 'Pedro' && /Pedro/.test(r), nuevos(s));
  }
  /* 2c. si no se puede guardar la pregunta nueva, no se manda */
  {
    const s = W.servidor(W.ON); s.cargar([venta('A', 500, 'Lino', '11'), venta('B', 450, 'Pedro', '12')]);
    decir(s, 'Lino 200');
    const get = s.ctx.PropertiesService.getScriptProperties;
    s.ctx.PropertiesService.getScriptProperties = () => { const p = get(), set = p.setProperty; p.setProperty = (k, v) => { if (k === 'WA_ER') throw Error('sin lugar'); return set(k, v); }; return p; };
    const r = decir(s, 'Pedro 300'); s.ctx.PropertiesService.getScriptProperties = get;
    chk('2c sin poder guardar la pregunta: no la manda y lo dice', /No pude guardar la pregunta/.test(r) && !/¿Anoto que \*Pedro/.test(r), r.slice(0, 120));
  }
  /* 2d. un texto que cita una pregunta vieja no anota ni cancela la de ahora */
  {
    const s = W.servidor(W.ON); s.cargar([venta('A', 500, 'Lino', '11'), venta('B', 400, 'Pedro', '12')]);
    decir(s, 'recibí 200'); const vieja = paso(s).wamid; decir(s, 'recibí'); const ahora = paso(s).id;
    const r1 = decir(s, { ...W.txt('Lino'), context:{ from:'59170000000', id:vieja } });
    const r2 = decir(s, { ...W.txt('no'), context:{ from:'59170000000', id:vieja } });
    chk('2d citar la pregunta vieja no anota ni cancela', nuevos(s).length === 0 && paso(s).id === ahora && /pregunta anterior/.test(r1) && /pregunta anterior/.test(r2), { r1:r1.slice(0, 80), id:paso(s).id, ahora });
    const r3 = decir(s, { ...W.txt('1'), context:{ from:'59170000000', id:paso(s).wamid } });
    chk('2d …citar la pregunta de ahora sí vale', nuevos(s).length === 1, { r3:r3.slice(0, 80), nuevos:nuevos(s) });
  }

  /* 3. D26: una venta cobrada de más */
  const d26 = async (saldo, cobrado, precio, escribir) => page.evaluate(async ({ saldo, cobrado, precio, escribir }) => {
    window.PREG_PRUEBA = true; window.UNLOCKED = true;
    const p = { id:'v-d26', oc:'12-777', cliente:'Ejemplo', vendedor:'Prueba', fecha:'2026-12-16', turno:'AM', ts:Date.parse('2026-12-16T10:00:00-04:00'), pagado:true, saldo,
      acuenta:0, metodoPago:'Efectivo ' + cobrado + ' @2026-12-16 #1001 %FOTOA', productos:[{ desc:'COLCHON X', cant:1, precio, med:'140x190' }], rev:1 };
    STATE = [p]; saveMirror(); window.guardados = [];
    apiPost = async b => { if (b.action === 'save') { guardados.push(JSON.parse(JSON.stringify(b.pedido))); const q = { ...b.pedido, rev:(b.pedido.rev || 0) + 1 }; return { ok:true, pedido:q, ahora:Date.now() }; } return { ok:true, pedidos:STATE }; };
    closeModal(); showContaModal('v-d26');
    const det = document.querySelector('#cta-edit'); const d = det && det.closest('details'); if (d) d.open = true;
    const sal = document.getElementById('cta-saldo'); const def = sal.value;
    if (escribir != null) { sal.value = escribir; sal.dispatchEvent(new Event('input', { bubbles:true })); }
    const aviso = !!document.querySelector('.cta-demas');
    document.querySelector('#cta-edit button[onclick^="ctaGuardarMontos("]').click();
    await new Promise(r => setTimeout(r, 300));
    const f = findById('v-d26');
    return { def, aviso, saldo:f.saldo, venta:ventaTotal(f), guardo:guardados.length };
  }, { saldo, cobrado, precio, escribir });
  for (const [nom, sal, cob, pre, esc, espSal, espVenta] of [
    ['3a cobrada de más (3.000 y se cobró 3.200), sin tocar', -200, 3200, 3000, null, -200, 3000],
    ['3b …escribiendo «0,00»', -200, 3200, 3000, '0,00', -200, 3000],
    ['3c …escribiendo «0.00»', -200, 3200, 3000, '0.00', -200, 3000],
    ['3d con descuento (precios 3.000, venta 2.800, cobrado 2.900), sin tocar', -100, 2900, 3000, null, -100, 2800],
    ['3e …escribiendo el mismo «100,00»', -100, 2900, 3000, '100,00', -100, 2800],
    ['3f …escribiendo otro saldo (50) sí lo cambia', -100, 2900, 3000, '50', 50, 2950],
  ]) {
    const r = await d26(sal, cob, pre, esc);
    chk(nom, Math.abs(r.saldo - espSal) < 0.005 && Math.abs(r.venta - espVenta) < 0.005 && r.aviso, r);
  }
  chk('sin errores en la página', !errores.length, errores);
  await browser.close();
  console.log(`\n${PASS} bien · ${FAIL} mal`); process.exit(FAIL ? 1 : 0);
})();
