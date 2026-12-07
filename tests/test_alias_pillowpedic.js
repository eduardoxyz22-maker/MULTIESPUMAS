/* 🛏️ ROHO ESCRIBE «PILLOWPEDIC» PEGADO (07/12/2026; dueño: «sí, uní los pillow pedic»). «COLCHON PILLOWPEDIC 2.5P 160X190CM HEAVEN» y
   «… 3P 180X190CM HEAVEN» son el PILLOW PEDIC del catálogo (CH1683 160, CH1684 180): la misma clave del stock que el código y que la forma
   de ROHO con código (DCHRPCM160007). Los alias de antes (PILLOWFLEX, DYNAMICPEDIC) no cambian.
   Se corre:  node tests/test_alias_pillowpedic.js */
const { chromium } = require('/opt/node22/lib/node_modules/playwright');
const path = require('path');
let PASS=0, FAIL=0;
const chk=(l,c,e)=>{ c?PASS++:FAIL++; console.log((c?'✓':'✗'), l, e!=null?('· '+JSON.stringify(e)):''); };
const PEDIDOS = process.env.PEDIDOS || path.resolve(__dirname, '..', 'pedidos.html');
(async()=>{
  const browser = await chromium.launch({ executablePath:'/opt/pw-browsers/chromium-1194/chrome-linux/chrome', args:['--no-sandbox'] });
  const page = await (await browser.newContext({ timezoneId:'America/La_Paz' })).newPage(); const err=[]; page.on('pageerror', e=>err.push(e.message));
  await page.route(/^https:\/\//, r=>r.abort());
  await page.goto('file://'+PEDIDOS, { waitUntil:'load' }); await page.waitForTimeout(300);
  const r = await page.evaluate(()=>{ var t=function(d,m,c){ return stockClave({desc:d, medida:m, codigo:c||''}); };
    return { a:t('COLCHON PILLOWPEDIC 2.5P 160X190CM HEAVEN','160x190'), b:t('COLCHON PILLOWPEDIC 3P 180X190CM HEAVEN','180x190'),
      c160:t(CODIGOS.CH1683.d, CODIGOS.CH1683.m, 'CH1683'), c180:t(CODIGOS.CH1684.d, CODIGOS.CH1684.m, 'CH1684'),
      roho:t('COLCHON PILLOW PEDIC 2.5 PLAZAS 160X190CM BY HEAVEN','160x190','DCHRPCM160007'),
      dyn:t('COLCHON DYNAMICPEDIC 2.5P 160X190CM HEAVEN','160x190'), pf:t('COLCHON PILLOWFLEX 2.5 PLAZAS 160X190 FLEX','160x190') }; });
  chk('1. «PILLOWPEDIC 2.5P 160X190 HEAVEN» = el PILLOW PEDIC 160 del catálogo (CH1683)', r.a===r.c160 && /PILLOW PEDIC/.test(r.a), r);
  chk('2. «PILLOWPEDIC 3P 180X190 HEAVEN» = el PILLOW PEDIC 180 (CH1684)', r.b===r.c180, [r.b, r.c180]);
  chk('3. y = la forma de ROHO con código (DCHRPCM160007)', r.roho===r.c160, [r.roho, r.c160]);
  chk('4. los alias de antes siguen: DYNAMICPEDIC y PILLOWFLEX', r.dyn==='DYNAMIC PEDIC|160X190' && r.pf==='PILLOW FLEX|160X190', [r.dyn, r.pf]);
  chk('sin errores de la página', !err.length, err);
  await browser.close(); console.log('\n'+PASS+' bien · '+FAIL+' mal'); process.exit(FAIL?1:0);
})();
