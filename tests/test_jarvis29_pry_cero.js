/* 📈 (29/11, Jarvis #17) Una marca SIN ventas del mes: la proyección de la marca y del equipo tienen que dar lo mismo que la suma de sus
   filas («Por vendedor») y que el bot (`waPrLiveFoto_` del .gs). Antes la página daba el promedio de los meses cerrados por la curva para la
   marca (Bs 2.000) y 0 en cada vendedor y en el bot. Historial inventado solo en octubre (20 ventas, Bs 2.000); corte 02/11 21:20.
   Se corre:  node tests/test_jarvis29_pry_cero.js   (PEDIDOS=… / GS=… contra otra versión) */
const fs = require('fs'), vm = require('vm'), path = require('path');
const { chromium } = require('/opt/node22/lib/node_modules/playwright');
let PASS = 0, FAIL = 0;
const chk = (l, c, e) => { c ? PASS++ : FAIL++; console.log((c ? '✓' : '✗'), l, e != null ? ('· ' + JSON.stringify(e).slice(0, 500)) : ''); };
const PEDIDOS = process.env.PEDIDOS || path.resolve(__dirname, '..', 'pedidos.html');
const GS = process.env.GS || path.resolve(__dirname, '..', 'google-apps-script.gs');
const AHORA = '2026-11-02T21:20:00-04:00';
const TS = (d, h) => new Date(d + 'T' + (h || '10:00') + ':00-04:00').getTime();
const L = [];
const DIAS = ['2026-10-01','2026-10-02','2026-10-03','2026-10-05','2026-10-06','2026-10-07','2026-10-08','2026-10-09','2026-10-10','2026-10-12',
              '2026-10-13','2026-10-14','2026-10-15','2026-10-16','2026-10-17','2026-10-19','2026-10-20','2026-10-21','2026-10-22','2026-10-23'];
DIAS.forEach((d, i) => L.push({ id: 'o' + i, oc: '10-' + (100 + i), nota: String(900 + i), vendedor: i % 2 ? 'Isabel Robledo' : 'Mirian Salazar', cliente: 'CLIENTE ' + i,
  fecha: d, turno: 'AM', productos: [{ desc: 'COLCHON SOFT', medida: '140x190', cant: 1, precio: 100 }], saldo: 100, acuenta: 0, pagado: false, metodoPago: '',
  entregado: false, ts: TS(d), rev: TS(d), fotos: [] }));
(async () => {
  const browser = await chromium.launch({ executablePath: '/opt/pw-browsers/chromium-1194/chrome-linux/chrome', args: ['--no-sandbox'] });
  const ctx = await browser.newContext({ timezoneId: 'America/La_Paz' }); await ctx.route(/^https?:\/\//, r => r.abort());
  const page = await ctx.newPage(); const err = []; page.on('pageerror', e => err.push(e.message)); page.on('dialog', d => d.dismiss());
  await page.clock.setFixedTime(new Date(AHORA));
  await page.goto('file://' + PEDIDOS, { waitUntil: 'load' }); await page.waitForTimeout(350);
  const R = await page.evaluate((L) => {
    CONNECTED = false; CARGA_GEN++; CARGA_ESTADO = 'ok';
    try { clearTimeout(CARGA_TIMER); clearInterval(CARGA_TIC); if (AUTO_TIMER) clearInterval(AUTO_TIMER); } catch (e) {}
    loadFromServer = function () {}; STATE = L;
    var P = proyeccionMes('2026-11'), o = {};
    P.marcas.forEach(function (m) { o[m.g.k] = { proy: m.tot.proy, filas: m.filas.reduce(function (s, r) { return s + r.proy; }, 0), vendido: m.tot.vendido }; });
    var oct = proyeccionMes('2026-10'), h = 0; oct.marcas.forEach(function (m) { if (m.g.k === 'heaven') h = m.tot.vendido; });
    return { m: o, equipo: P.equipo.proy, equipoFilas: P.marcas.reduce(function (s, m) { return s + m.filas.reduce(function (a, r) { return a + r.proy; }, 0); }, 0) + P.sinMarca.filas.reduce(function (a, r) { return a + r.proy; }, 0), oct: h };
  }, L);
  chk('octubre: Heaven vendió Bs 2.000 (la historia de la prueba)', R.oct === 2000, R.oct);
  chk('noviembre, Heaven sin ventas: la marca proyecta lo mismo que la suma de sus filas', R.m.heaven && R.m.heaven.proy === R.m.heaven.filas, R.m.heaven);
  chk('noviembre: el equipo proyecta lo mismo que la suma de sus filas', R.equipo === R.equipoFilas, { equipo: R.equipo, filas: R.equipoFilas });
  // el bot
  const G = { console }; G.globalThis = G; vm.createContext(G); vm.runInContext(fs.readFileSync(GS, 'utf8'), G);
  const ms = new Date(AHORA).getTime(), B = G.waBo_(ms), F = G.waPrLiveFoto_(G.waPvVentas_(L), B, ms, false);
  const hv = F.b && F.b.heaven ? F.b.heaven[1] : 0;
  chk('el bot (waPrLiveFoto_) da lo mismo que la página para Heaven', Math.abs(hv - R.m.heaven.proy) < 0.01, { bot: hv, pagina: R.m.heaven.proy });
  chk('el bot da lo mismo que la página para el equipo', Math.abs(F.p - R.equipo) < 0.01, { bot: F.p, pagina: R.equipo });
  chk('sin errores de la página', !err.length, err);
  await browser.close();
  console.log('\n' + PASS + ' bien · ' + FAIL + ' mal'); process.exit(FAIL ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
