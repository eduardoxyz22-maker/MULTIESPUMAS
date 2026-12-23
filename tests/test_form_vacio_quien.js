/* 🐞 (23/12) Elegir quién usa el panel NO es empezar un pedido. Con el nombre puesto, «quién pide la reposición» se llenaba solo y el formulario vacío parecía a medio
   cargar: la versión nueva no se ponía sola, el regalo del 24 no salía y abrir otra venta preguntaba de más.  node tests/test_form_vacio_quien.js */
const { chromium } = require('/opt/node22/lib/node_modules/playwright'), path = require('path');
let P = 0, F = 0; const chk = (l, c, e) => { c ? P++ : F++; console.log((c ? '✓' : '✗'), l, e != null ? '· ' + JSON.stringify(e).slice(0, 300) : ''); };
(async () => {
  const b = await chromium.launch(), c = await b.newContext({ viewport: { width: 1400, height: 900 }, timezoneId: 'America/La_Paz' }), p = await c.newPage(), er = [];
  p.on('pageerror', e => er.push(e.message)); p.on('dialog', d => d.accept()); await p.route(/^https?:/, r => r.abort());
  await p.goto('file://' + (process.env.PEDIDOS || path.resolve('pedidos.html'))); await p.waitForTimeout(800);
  const r = await p.evaluate(() => { const mal = []; VENDEDORES.forEach(v => { quienElegir(v); const o = verOcupado(); if (o === 'pedido') mal.push(v); }); return { n: VENDEDORES.length, mal }; });
  chk('1. ninguno de los ' + r.n + ' vendedores deja el formulario «a medio cargar» por elegir su nombre', r.n > 5 && !r.mal.length, r);
  const s = await p.evaluate(() => ['logistica', 'admin', 'conta'].filter(x => { quienElegir('', x); return verOcupado() === 'pedido'; })); chk('2. tampoco logística, Administración ni Contabilidad', !s.length, s);
  const t = await p.evaluate(() => { quienElegir('Maria Flores'); document.getElementById('f-cliente').value = 'JUAN'; const a = verOcupado(); document.getElementById('f-cliente').value = ''; document.getElementById('f-nota').value = '12'; const z = verOcupado(); document.getElementById('f-nota').value = ''; return [a, z, verOcupado()]; });
  chk('3. con un dato del pedido escrito, sí; y al borrarlo, no', t[0] === 'pedido' && t[1] === 'pedido' && t[2] !== 'pedido', t);
  const u = await p.evaluate(() => { const e = document.getElementById('f-rpt-quien'), v = e.value; e.value = 'OTRA PERSONA'; const a = verOcupado(); e.value = v; return [v, a]; });
  chk('4. si alguien escribe OTRO nombre en «quién pide», eso sí es un dato', u[1] === 'pedido', u);
  chk('5. abrir otra venta no pregunta «a medio llenar»', await p.evaluate(() => confirmarReemplazoForm(() => {}) === true && !document.querySelector('.preg-ov')));
  chk('sin errores', !er.length, er); await b.close(); console.log('\n' + P + ' bien · ' + F + ' mal'); process.exit(F ? 1 : 0);
})();
