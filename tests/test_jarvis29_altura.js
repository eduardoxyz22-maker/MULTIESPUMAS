/* 📅 (29/11, Jarvis #26) «A esta altura» con los domingos: el orden del domingo (el k-ésimo del mes) vale SOLO para un domingo DEL MES
   COMPARADO. Una venta de noviembre cargada el domingo 25/10 ya existía al 03/11 (tiene que entrar); una de noviembre cargada el domingo
   06/12 todavía no existía al corte del 12/11 (no tiene que entrar). Página (`pryCorteAltura`/`pryEnAltura`) y .gs (`waVbCorte_`/`waEnAltura_`)
   iguales. Datos inventados.  Se corre:  node tests/test_jarvis29_altura.js   (PEDIDOS=… / GS=… contra otra versión) */
const fs = require('fs'), vm = require('vm'), path = require('path');
const { chromium } = require('/opt/node22/lib/node_modules/playwright');
let PASS = 0, FAIL = 0;
const chk = (l, c, e) => { c ? PASS++ : FAIL++; console.log((c ? '✓' : '✗'), l, e != null ? ('· ' + JSON.stringify(e).slice(0, 400)) : ''); };
const PEDIDOS = process.env.PEDIDOS || path.resolve(__dirname, '..', 'pedidos.html');
const GS = process.env.GS || path.resolve(__dirname, '..', 'google-apps-script.gs');
const G = { console }; G.globalThis = G; vm.createContext(G); vm.runInContext(fs.readFileSync(GS, 'utf8'), G);
// [hoy, min, venta {reg, m, st}, ¿entra?, qué es]
const CASOS = [
  ['2026-12-01', 600, { reg: '2026-10-25', m: 600, st: '' }, true,  'venta de noviembre cargada el DOMINGO 25/10: ya existía al corte (03/11)'],
  ['2026-12-01', 600, { reg: '2026-10-24', m: 600, st: '' }, true,  'la misma cargada el sábado 24/10 (control)'],
  ['2026-12-10', 600, { reg: '2026-12-06', m: 540, st: '' }, false, 'venta de noviembre cargada el DOMINGO 06/12: todavía no existía al corte (12/11)'],
  ['2026-12-10', 600, { reg: '2026-12-05', m: 540, st: '' }, false, 'la misma cargada el sábado 05/12 (control)'],
  ['2026-12-10', 600, { reg: '2026-11-01', m: 540, st: '' }, true,  'el 1.er domingo de noviembre contra el 1.er domingo de diciembre (sigue)'],
  ['2026-12-10', 600, { reg: '2026-11-08', m: 540, st: '' }, false, 'el 2.º domingo de noviembre: diciembre lleva uno solo (sigue)'],
  ['2026-12-10', 600, { reg: '2026-11-08', m: 540, st: 'Tienda Banzer' }, true, 'Tienda Banzer: el 08/11 es SU 1.er domingo (sigue)']
];
(async () => {
  const browser = await chromium.launch({ executablePath: '/opt/pw-browsers/chromium-1194/chrome-linux/chrome', args: ['--no-sandbox'] });
  const ctx = await browser.newContext({ timezoneId: 'America/La_Paz' }); await ctx.route(/^https?:\/\//, r => r.abort());
  const page = await ctx.newPage(); const err = []; page.on('pageerror', e => err.push(e.message));
  await page.clock.setFixedTime(new Date('2026-12-10T10:00:00-04:00'));
  await page.goto('file://' + PEDIDOS, { waitUntil: 'load' }); await page.waitForTimeout(300);
  const P = await page.evaluate((CASOS) => CASOS.map(function (c) { var C = pryCorteAltura(c[0], '2026-11', c[1]); return pryEnAltura(c[2], C); }), CASOS);
  CASOS.forEach((c, i) => {
    const gs = G.waEnAltura_(c[2], G.waVbCorte_(c[0], '2026-11', c[1]));
    chk('página: ' + c[4], P[i] === c[3], { entra: P[i] });
    chk('.gs: ' + c[4], gs === c[3], { entra: gs });
  });
  chk('el corte da lo mismo en página y .gs', await page.evaluate(() => JSON.stringify(pryCorteAltura('2026-12-10', '2026-11', 600))) === JSON.stringify(G.waVbCorte_('2026-12-10', '2026-11', 600)));
  chk('sin errores de la página', !err.length, err);
  await browser.close();
  console.log('\n' + PASS + ' bien · ' + FAIL + ' mal'); process.exit(FAIL ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
