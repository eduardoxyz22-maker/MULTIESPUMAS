/* 🕔 (29/11, Jarvis #22) El corte de fábrica (16:30 de Bolivia, `diaArranque`) no depende de la zona horaria del aparato.
   El viernes 27/11 a las 17:15 de Bolivia ya pasó el corte: arranca el sábado 28/11, sale el martes 01/12 y se entrega desde el 02/12,
   también en un aparato con la hora de Los Ángeles (13:15 allá) o de UTC (21:15).
   Se corre: HTTPS_PROXY=http://127.0.0.1:9 TZ=America/La_Paz node tests/test_jarvis29_corte_zona.js  (PEDIDOS=<otro html> para comparar) */
const { chromium } = require('playwright');
const path = require('path');
let PASS = 0, FAIL = 0;
const chk = (l, c, e) => { c ? PASS++ : FAIL++; console.log((c ? '✓' : '✗'), l, e != null ? ('· ' + JSON.stringify(e).slice(0, 300)) : ''); };
(async () => {
  const b = await chromium.launch();
  const caso = async (tz, t) => { const pg = await b.newPage({ timezoneId: tz }); await pg.route(/^https?:\/\//, r => r.abort());
    await pg.clock.install({ time: new Date(t) }); await pg.goto('file://' + path.resolve(process.env.PEDIDOS || 'pedidos.html')); await pg.clock.runFor(500);
    const v = await pg.evaluate(() => { var a = diaArranque(), s = saldoSaleDeFabrica(a); return { a: a, sale: s, desde: sigDiaHabil(s), ms: diaArranque(Date.now()) }; });
    await pg.close(); return v; };
  for (const tz of ['America/La_Paz', 'America/Los_Angeles', 'UTC', 'Asia/Tokyo']) {
    const v = await caso(tz, '2026-11-27T17:15:00-04:00');
    chk(tz + ': viernes 17:15 de Bolivia arranca el sábado 28/11, sale el 01/12 y se entrega desde el 02/12',
      v.a === '2026-11-28' && v.sale === '2026-12-01' && v.desde === '2026-12-02' && v.ms === v.a, v);
    const w = await caso(tz, '2026-11-27T10:00:00-04:00');
    chk(tz + ': viernes 10:00 de Bolivia arranca el mismo viernes 27/11', w.a === '2026-11-27', w);
  }
  console.log(`\n${PASS} bien · ${FAIL} mal`); await b.close(); process.exit(FAIL ? 1 : 0);
})();
