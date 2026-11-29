/* 🎯 (29/11, auditoría de Jarvis #16 y #27) LAS JORNADAS QUE QUEDAN: UNA SOLA CUENTA.
   16. Pasadas las 21:00 de Bolivia (el día comercial cerró) la tarjeta de meta ya no cuenta hoy, como el cierre del bot y el pronóstico
       (`drPronostico`): jueves 26/11 21:20, faltan Bs 4.000 → 3 jornadas, Bs 1.333 por día (no 4 / Bs 1.000). A las 20:59, 4 / Bs 1.000.
   27. La foto de la proyección guarda las jornadas que usó la cuenta (`dp`): a las 17:01 son 4 (hoy todavía abierto), no las 3 de `dr`.
   Datos SINTÉTICOS.  Se corre:  node tests/test_jarvis29_meta_jornadas.js */
const { chromium } = require('/opt/node22/lib/node_modules/playwright');
const path = require('path');
let PASS=0, FAIL=0;
const chk=(l,c,e)=>{ c?PASS++:FAIL++; console.log((c?'✓':'✗'), l, e!=null?('· '+JSON.stringify(e).slice(0,400)):''); };
const PEDIDOS = process.env.PEDIDOS || path.resolve('pedidos.html');
(async () => {
  const browser = await chromium.launch({ executablePath:'/opt/pw-browsers/chromium-1194/chrome-linux/chrome', args:['--no-sandbox'] });
  const errores=[];
  const medir = async (hora) => {
    const page = await browser.newPage({ timezoneId:'America/La_Paz' });
    page.on('pageerror', e => errores.push(e.message));
    await page.route(/^https?:/, r => r.abort());
    await page.clock.setFixedTime(new Date('2026-11-26T'+hora+':00-04:00'));
    await page.goto('file://' + PEDIDOS, { waitUntil:'load' }); await page.waitForTimeout(800);
    const r = await page.evaluate(() => {
      STATE=[]; try{ STATE_GEN++; }catch(e){}
      metaDe=function(){ return 20000; };
      var R=proyeccionMes('2026-11'), d=metaMarcaDatos(R, { g:{ k:'heaven' }, tot:{ vendido:16000, proy:17000 } });
      var e=pryHistEntrada(R);
      return { dq:d.dq, porDia:Math.round(d.porDia), drP:R.drPronostico, dr:R.dr, dp:e.dp, edr:e.dr };
    });
    await page.close(); return r;
  };
  const a = await medir('21:20'), b = await medir('20:59'), c = await medir('17:01');
  chk('16 a las 21:20 (cerró el día): 3 jornadas, Bs 1.333 por día, como el bot', a.dq===3 && a.porDia===1333, a);
  chk('16 a las 20:59 (hoy todavía cuenta): 4 jornadas, Bs 1.000 por día', b.dq===4 && b.porDia===1000, b);
  chk('16 la tarjeta usa el mismo número que el pronóstico', a.dq===a.drP && b.dq===b.drP, { a, b });
  chk('27 la foto de las 17:01 guarda las 4 jornadas que usó la cuenta (dp), y dr sigue siendo el de siempre', c.dp===4 && c.edr===3, c);
  chk('sin errores de la página', !errores.length, errores.slice(0,3));
  console.log('\n'+PASS+' bien · '+FAIL+' mal');
  await browser.close(); process.exitCode = FAIL ? 1 : 0;
})();
