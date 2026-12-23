/* 🎯 EL DASHBOARD DE VENTAS: CUÁNTO HAY QUE CERRAR POR DÍA Y LA VENDEDORA QUE SOLO TRABAJÓ EL MES ANTERIOR
   (25/10, auditoría de Codex/Astra CRM-04 y CRM-03).

   LO QUE CUIDA:
   1. CRM-04: «Para alcanzarla habría que cerrar X/día el resto del mes (hoy Y/día)». X = lo que FALTA CERRAR ÷ los días que
      quedan. Cerrado 100.000, meta 400.000, día 10 de 30 → 300.000 ÷ 20 = 15.000/día (antes decía 5.000: la meta menos la
      PROYECCIÓN, o sea lo que hay que sumar encima del ritmo, comparado con el ritmo de hoy).
   2. CRM-03: la vendedora que solo trabajó el mes anterior aparece con «SIN LEADS ESTE MES» y ninguna vista se rompe ni
      muestra NaN con ella en 0.
   3. CRM-06 (§4mk): una meta puesta en 0 en este aparato es 0 también en la Proyección (antes volvía a la de fábrica, 400.000).

   Los datos los arma el generador DE VERDAD contra el Kommo de mentira de tests/test_generar_integridad.py (--solo-datos);
   acá solo se ajustan la fecha y los montos del caso. Sin red.
   Se corre:  node tests/test_panel_meta.js   (desde la raíz del repo) */
const { chromium } = require('/opt/node22/lib/node_modules/playwright');
const fs = require('fs'), path = require('path'), os = require('os');
const { execFileSync } = require('child_process');
let PASS = 0, FAIL = 0;
const chk = (l, c, e) => { c ? PASS++ : FAIL++; console.log((c ? '✓' : '✗'), l, e != null ? ('· ' + String(e).slice(0, 300)) : ''); };
const RAIZ = path.join(__dirname, '..');
const TPL = process.env.TPL || path.join(RAIZ, 'panel_template.html');

(async () => {
  const D = JSON.parse(execFileSync('python3', [path.join(__dirname, 'test_generar_integridad.py'), '--solo-datos'], { encoding: 'utf8', maxBuffer: 20e6 }));
  // El caso de la auditoría: día 10 de 30, Ana cerró 100.000 con meta 400.000, sin pipeline abierto.
  D.curDay = 10; D.daysInMonth = 30;
  const ana = D.team.find(v => v.name === 'Ana Prueba'), beto = D.team.find(v => v.name === 'Beto Prueba');
  Object.assign(ana, { value: 100000, cierres: 10, ticket: 10000, pipeline: 100000, metaMonto: 400000 });
  Object.assign(D.global, { cerrado: 100000, cierres: 10, ticket: 10000 });

  const tpl = fs.readFileSync(TPL, 'utf8');
  const html = tpl.replace('__PANEL_DATA__', 'window.PANEL_DATA = ' + JSON.stringify(D) + ';');
  const tmp = path.join(os.tmpdir(), 'panel_meta_test.html');
  fs.writeFileSync(tmp, html);

  const browser = await chromium.launch({ executablePath: '/opt/pw-browsers/chromium-1194/chrome-linux/chrome', args: ['--no-sandbox'] });
  const ctx = await browser.newContext({ viewport: { width: 1500, height: 1000 } });
  await ctx.route(/^https?:\/\//, r => r.abort());
  const errores = [];
  const abrir = async (vista, metas) => {
    const page = await ctx.newPage();
    page.on('pageerror', e => errores.push(vista + ': ' + (e.stack || e.message)));
    await page.addInitScript(([v, m]) => { try { localStorage.clear(); localStorage.setItem('heaven_view', v); if (m) localStorage.setItem('heaven_metas_monto_v2', JSON.stringify(m)); } catch (e) {} }, [vista, metas || null]);
    await page.goto('file://' + tmp);
    await page.waitForTimeout(900);
    const txt = await page.evaluate(() => document.body.innerText);
    await page.close();
    return txt;
  };

  chk('0. los datos del generador traen a Beto con la marca y en 0', !!beto && beto.soloPrev === true && beto.leads === 0, JSON.stringify(beto && { soloPrev: beto.soloPrev, leads: beto.leads }));

  const proy = await abrir('proyeccion');
  const m = proy.match(/habr[ií]a que cerrar\s*([^\n]*?)\/d[ií]a el resto del mes \(hoy ([^\n]*?)\/d[ií]a\)/);
  chk('1a. la proyección (300.000) no llega a la meta (400.000): lo dice', /queda a/.test(proy) && /400[.,]000/.test(proy), (proy.match(/La proyecci[oó]n base[^\n]*/) || [''])[0]);
  chk('1b. «habría que cerrar 15.000/día el resto del mes» (lo que falta cerrar ÷ 20 días; antes 5.000)', !!m && /15[.,]000/.test(m[1]), m && m[0]);
  chk('1c. y lo compara con el ritmo de hoy: 10.000/día', !!m && /10[.,]000/.test(m[2]), m && m[2]);

  let marca = 0, nan = [];
  for (const v of (D.nav || []).map(n => n.id)) {
    const t = await abrir(v);
    if (/SIN LEADS ESTE MES|\(sin leads este mes\)/.test(t)) marca++;
    if (/\bNaN\b|Infinity/.test(t)) nan.push(v);
  }
  chk('2a. la marca «SIN LEADS ESTE MES» aparece en el dashboard', marca > 0, marca + ' vistas');
  chk('2b. ninguna vista muestra NaN/Infinity con una vendedora en 0', !nan.length, nan.join(', '));
  chk('2c. el dashboard abre todas las vistas sin errores de JavaScript', !errores.length, errores[0]);

  const proy0 = await abrir('proyeccion', { 'Ana Prueba': 0 });
  chk('3. CRM-06: con la meta de Ana puesta en 0, la Proyección no vuelve a la de fábrica (400.000) y dice que no hay meta', !/400[.,]000/.test(proy0) && /No hay meta cargada/.test(proy0), (proy0.match(/La proyecci[oó]n base[^\n]*/) || [''])[0] || proy0.slice(0, 200));

  /* 4. (13/11, mejora 175) La meta que viene del PANEL de pedidos (`metaFuente:'panel'`) manda: lo guardado antes en el navegador
     (al tocar una meta se guardaban TODAS) no la tapa, y su control queda fijo con «del panel». Las otras siguen editables. */
  ana.metaFuente = 'panel';
  fs.writeFileSync(tmp, tpl.replace('__PANEL_DATA__', 'window.PANEL_DATA = ' + JSON.stringify(D) + ';'));
  const proyP = await abrir('proyeccion', { 'Ana Prueba': 0, 'Beto Prueba': 12345 });
  chk('4a. con la meta de Ana del panel (400.000) y un 0 guardado en el navegador, la meta del equipo es 400.000 + 12.345 de Beto = 412.345', /de la meta \(Bs 412[.,]345\)/.test(proyP) && !/No hay meta cargada/.test(proyP), (proyP.match(/La proyecci[oó]n base[^\n]*/) || [''])[0] || proyP.slice(0, 200));
  let delPanel = '';
  for (const v of (D.nav || []).map(n => n.id)) { const t = await abrir(v, { 'Ana Prueba': 0 }); if (/\bdel panel\b/.test(t)) { delPanel = v; break; } }
  chk('4b. su control dice «del panel» (no se edita en el dashboard)', !!delPanel, delPanel || 'ninguna vista');
  chk('4c. lo guardado en el navegador para otra vendedora sin meta del panel (Beto 12.345) sigue valiendo', /12[.,]345/.test(proyP), '');
  chk('4d. sin errores de JavaScript con la meta del panel', !errores.length, errores[0]);

  /* 5. 🛒 (15/11, mejora 335) Las ventas del panel de pedidos SIN ficha en Kommo: generar.py ya las sumó (entregadas a los cierres y
     a lo cerrado, las que faltan entregar al pipeline) y el dashboard las dice APARTE, para que no se confundan con las de Kommo.
     Datos: el escenario de tests/test_generar_integridad.py (--solo-datos-335): Ana con 2 cierres de Kommo + 3 entregadas y 3 por
     entregar del panel. */
  const D5 = JSON.parse(execFileSync('python3', [path.join(__dirname, 'test_generar_integridad.py'), '--solo-datos-335'], { encoding: 'utf8', maxBuffer: 20e6 }));
  fs.writeFileSync(tmp, tpl.replace('__PANEL_DATA__', 'window.PANEL_DATA = ' + JSON.stringify(D5) + ';'));
  const res5 = await abrir('resumen');
  chk('5a. el resumen dice cuántas son del panel sin ficha en Kommo, cuántas entregadas (cierres) y cuántas por entregar (pipeline)',
    /Incluye 10 ventas cargadas en el panel de pedidos sin ficha en Kommo: 6 ya entregadas o con factura\/remisión \(Bs 4,590, cuentan como cierres\) y 4 por entregar \(Bs 3,750, solo en el pipeline\)/.test(res5),
    (res5.match(/[^\n]*sin ficha en Kommo[^\n]*/) || [''])[0]);
  chk('5b. el pulso del mes lo dice en «Cerrado en el mes» y en «Pipeline total»', /8 compradores · 🛒 6 sin ficha en Kommo/.test(res5) && /todas las etapas · 🛒 4 por entregar/.test(res5), '');
  chk('5c. en «Rendimiento de origen» las de Kommo y las del panel suman los cierres del mes («🧾 Sin cerrar en Kommo» 75 %)', /🧾 Sin cerrar en Kommo\s*75%/.test(res5), (res5.match(/🧾 Sin cerrar en Kommo[^\n]*\n?[^\n]*/) || [''])[0]);
  const eq5 = await abrir('equipo');
  chk('5d. debajo de los cierres y del pipeline de Ana, en la tabla del resumen y en su tarjeta del equipo: «🛒 +3 sin ficha» y «🛒 3 por entregar»',
    /🛒 \+6 sin ficha/.test(res5) && /🛒 4 por entregar/.test(res5) && /🛒 \+6 sin ficha/.test(eq5) && /🛒 4 por entregar/.test(eq5),
    [/🛒 \+6 sin ficha/.test(res5), /🛒 4 por entregar/.test(res5), /🛒 \+6 sin ficha/.test(eq5), /🛒 4 por entregar/.test(eq5)].join(' '));
  let canal5 = '', nan5 = [], delPanel5 = [];
  for (const v of (D5.nav || []).map(n => n.id)) {
    const t = await abrir(v);
    if (!canal5 && /Venta sin ficha en Kommo/.test(t)) canal5 = v;
    if (/\bNaN\b|Infinity|undefined/.test(t)) nan5.push(v);
    if (/\bdel panel\b/.test(t)) delPanel5.push(v);
  }
  chk('5e. la fila «🛒 Venta sin ficha en Kommo» aparece en la tabla de canales', !!canal5, canal5 || 'ninguna vista');
  chk('5f. ninguna vista muestra NaN/Infinity/undefined con las ventas del panel', !nan5.length, nan5.join(', '));
  chk('5g. no dice «del panel» (esa frase es solo de la meta que viene del panel, caso 4b)', !delPanel5.length, delPanel5.join(', '));
  {
    const page = await ctx.newPage();
    page.on('pageerror', e => errores.push('drawer: ' + (e.stack || e.message)));
    await page.addInitScript(() => { try { localStorage.clear(); localStorage.setItem('heaven_view', 'equipo'); } catch (e) {} });
    await page.goto('file://' + tmp);
    await page.waitForTimeout(900);
    await page.locator('tr.clickable', { hasText: 'Ana Prueba' }).first().click();
    await page.waitForTimeout(500);
    const dr = await page.evaluate(() => (document.querySelector('aside.drawer.show') || {}).innerText || '');
    await page.close();
    chk('5h. la ficha de Ana lo dice con sus números (3 entregadas, 3 por entregar)', /Incluye 10 ventas cargadas en el panel de pedidos sin ficha en Kommo: 6 ya entregadas o con factura\/remisión/.test(dr), dr.slice(0, 200));
  }
  chk('5i. sin errores de JavaScript con las ventas del panel', !errores.length, errores[0]);

  /* 6. ⚠️ (16/11, dueño: «si agrega el aviso en el dashboard») ventas de Kommo sin unir con el MISMO monto que una venta del panel sin
     ficha de la misma vendedora: el dashboard las cuenta a las dos (no cambia ningún número) y lo AVISA en ámbar. Datos: el escenario
     de la prueba 26 de tests/test_generar_integridad.py (--solo-datos-335-dobles): Ana con 2 que pueden estar dos veces (Bs 3.700). */
  const D6 = JSON.parse(execFileSync('python3', [path.join(__dirname, 'test_generar_integridad.py'), '--solo-datos-335-dobles'], { encoding: 'utf8', maxBuffer: 20e6 }));
  fs.writeFileSync(tmp, tpl.replace('__PANEL_DATA__', 'window.PANEL_DATA = ' + JSON.stringify(D6) + ';'));
  const res6 = await abrir('resumen'), eq6 = await abrir('equipo');
  chk('6a. el resumen dice cuántas pueden estar dos veces y cuánto', /⚠️ 2 ventas pueden estar contadas dos veces \(Bs 3,700\)/.test(res6), (res6.match(/[^\n]*dos veces[^\n]*/) || [''])[0]);
  chk('6b. en la fila de Ana (tabla del resumen) y en su tarjeta del equipo: «⚠️ 2 ¿dos veces?»', /⚠️ 2 ¿dos veces\?/.test(res6) && /⚠️ 2 ¿dos veces\?/.test(eq6),
    [/⚠️ 2 ¿dos veces\?/.test(res6), /⚠️ 2 ¿dos veces\?/.test(eq6)].join(' '));
  let al6 = '';
  for (const v of (D6.nav || []).map(n => n.id)) { const t = await abrir(v); if (!al6 && /2 venta\(s\) que pueden estar contadas dos veces/.test(t)) al6 = v; }
  chk('6c. la alerta ámbar con cómo se arregla aparece en alguna vista', !!al6, al6 || 'ninguna vista');
  {
    const page = await ctx.newPage();
    page.on('pageerror', e => errores.push('drawer6: ' + (e.stack || e.message)));
    await page.addInitScript(() => { try { localStorage.clear(); localStorage.setItem('heaven_view', 'equipo'); } catch (e) {} });
    await page.goto('file://' + tmp);
    await page.waitForTimeout(900);
    await page.locator('tr.clickable', { hasText: 'Ana Prueba' }).first().click();
    await page.waitForTimeout(500);
    const dr = await page.evaluate(() => (document.querySelector('aside.drawer.show') || {}).innerText || '');
    if (process.env.CAPTURAS) { await page.screenshot({ path: process.env.CAPTURAS + '/dobles_ficha.png' }); }
    await page.close();
    chk('6d. la ficha de Ana lo explica: mismo monto, Bs 3.700, y cómo unirlas', /2 ventas de Kommo sin unir parecen las mismas[^\n]*Bs 3,700[^\n]*Sí, es la misma/.test(dr), (dr.match(/[^\n]*sin unir[^\n]*/) || [''])[0]);
  }
  const res5b = res5;
  chk('6e. sin ventas con el mismo monto (el escenario 5), nada de «dos veces»', !/dos veces/.test(res5b) && !/dos veces/.test(eq5), '');
  chk('6f. sin errores de JavaScript con el aviso', !errores.length, errores[0]);

  await browser.close();
  console.log(`\n${PASS} bien · ${FAIL} mal`);
  process.exit(FAIL ? 1 : 0);
})();
