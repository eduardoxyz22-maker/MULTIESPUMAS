/* 🛏️ LOS NOMBRES VIEJOS DE SUEÑA SON EL PRODUCTO ACTUAL (07/12/2026; dueño con la lista de precios de Sueña de diciembre: «el carioca bahía se
   sigue vendiendo… lo que hay ahí es lo que sigue en venta con su nombre actual»).
   LO QUE CUIDA:
   1. Los códigos viejos (CH1672 Carioca Premier, CH1928 Carioca Río, CD1951 Bahía, CH2157 Somier Carioca Premier, CD1948, CH20532) dan la MISMA
      clave del stock que el código actual (CS1012, CC1002, CS1029, CS1004, CS1028, CC1003).
   2. Escritos a mano sin código («COLCHON CARIOCA PREMIER 140X190», «CARIOCA BAHIA 140X190», «SOMIER CARIOCA BAHIA 140X190») también.
   3. No están discontinuados; el SOMIER BAHIA (CH1299/1506/1499) tampoco. El SOMIER BAHIA BEIGE/NEGRO «T.A.» (Tienda Amiga) sí sigue afuera.
   Se corre:  node tests/test_suena_nombres_viejos.js */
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
  const r = await page.evaluate(()=>{
    var k=function(c, d, m){ var e=CODIGOS[c]||{}; return stockClave({ codigo:c||'', desc:d!=null?d:e.d, medida:m!=null?m:e.m }); };
    var pares=[['CH1672','CS1012'],['CH1681','CS1011'],['CH1928','CC1002'],['CH2030','CC1001'],['CD1951','CS1029'],['CD1948','CS1028'],['CH20532','CC1003'],['CH2157','CS1004'],['CH2158','CS1001']];
    var o={ pares:pares.map(function(p){ return [p[0], k(p[0]), p[1], k(p[1])]; }) };
    o.mano=[ [k('', 'COLCHON CARIOCA PREMIER 140X190', '140x190'), k('CS1012')], [k('', 'CARIOCA BAHIA 140X190', '140x190'), k('CS1029')],
             [k('', 'COLCHON CARIOCA RIO 105*190', '105x190'), k('CC1001')], [k('', 'SOMIER CARIOCA BAHIA 140X190', '140x190'), k('CH1506')],
             [k('', 'SOMIER CARIOCA PREMIER 160X190', '160x190'), k('CS1005')] ];
    o.desc={ cp:stockDescontinuadoK(k('CH1672')), bahia:stockDescontinuadoK(k('CD1951')), somBahia:stockDescontinuadoK(k('CH1506')), somBahia105:stockDescontinuadoK(k('CH1299')),
      ta:stockDescontinuadoK('SOMIER BAHIA BEIGE|140X190'), negro:stockDescontinuadoK('SOMIER BAHIA NEGRO|140X190'), x:['CH1672','CD1951','CH1928','CH2157','CH1506','CH1499'].filter(function(c){ return CODIGOS[c] && CODIGOS[c].x; }) };
    return o; });
  r.pares.forEach(p=>chk('1. el código viejo '+p[0]+' = '+p[2], p[1]===p[3], p));
  r.mano.forEach((p,i)=>chk('2.'+(i+1)+' escrito a mano sin código = el producto actual', p[0]===p[1], p));
  chk('3a. Confort Plus (ex Carioca Premier), Premier Deluxe (ex Bahía) y Somier Bahía 105/140 NO discontinuados', !r.desc.cp && !r.desc.bahia && !r.desc.somBahia && !r.desc.somBahia105 && !r.desc.x.length, r.desc);
  chk('3b. (14/12, dueño: «sí se fabrican, son para Tienda Amiga») el SOMIER BAHIA BEIGE/NEGRO ya no está discontinuado', r.desc.ta===false && r.desc.negro===false, r.desc);
  chk('sin errores de la página', !err.length, err);
  await browser.close(); console.log('\n'+PASS+' bien · '+FAIL+' mal'); process.exit(FAIL?1:0);
})();
