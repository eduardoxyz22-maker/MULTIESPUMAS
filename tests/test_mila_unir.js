/* 🛏️ LOS MILA DE ROHO SON UNO SOLO (30/11; dueño: «los códigos de los colchones balance mila si lo tenés… unilo en el panel»).
   ROHO escribe el mismo colchón como «COLCHON BALANCE ORTOPEDICO 2 PLAZAS 140X190CM MILA», «BALANCE ORT 2 PLZ … MILA» o «COLCHON MILA 2.0»,
   y el Excel del almacén lo tiene como «MILA» (CH2482 140x190, CH2481 105x190). El somier: «SOMIER 2 PLZ 140X190CM MILA» = «SOMIER ROHO
   MILA» (CH2492 140, CH2493 160). Antes eran filas distintas: el Balance 140 decía stock 0 y «faltan 5» con 11 en PTF + Banzer.
   Se corre: node tests/test_mila_unir.js · Dientes: PEDIDOS=<pedidos.html de antes>. Datos sintéticos. */
const { chromium } = require('/opt/node22/lib/node_modules/playwright');
const path = require('path');
let PASS=0, FAIL=0;
const chk=(l,c,e)=>{ c?PASS++:FAIL++; console.log((c?'✓':'✗'), l, e!=null?('· '+JSON.stringify(e).slice(0,500)):''); };
const PEDIDOS = process.env.PEDIDOS || path.resolve('pedidos.html');
(async()=>{
  const b=await chromium.launch(); const ctx=await b.newContext({timezoneId:'America/La_Paz'});
  await ctx.route(/^https?:\/\//, r=>r.abort());
  const p=await ctx.newPage(); const errs=[]; p.on('pageerror',e=>errs.push(e.message)); p.on('dialog',d=>d.accept());
  await p.clock.setFixedTime(new Date('2026-11-30T10:00:00-04:00'));
  await p.goto('file://'+PEDIDOS,{waitUntil:'load'}); await p.waitForTimeout(300);
  const R=await p.evaluate(()=>{
    const k=(d,m,c)=>stockClave({desc:d,medida:m,codigo:c||''});
    const t=(d,m,c)=>pryTipoProd({desc:d,medida:m,codigo:c||''});
    return {
      c140:[k('COLCHON BALANCE ORTOPEDICO 2 PLAZAS 140X190CM MILA','140x190','DCHRPCM160180'),k('COLCHON BALANCE ORT 2 PLZ 140X190CM MILA','140x190'),k('COLCHON MILA 2.0',''),k('MILA','140X190','CH2482')],
      c105:[k('MILA','105X190','CH2481'),k('COLCHON BALANCE ORTOPEDICO 1.5 PLAZAS 105X190CM MILA','105x190')],
      c160:[k('COLCHON BALANCE ORTOPEDICO 2.5 PLAZAS 160X190CM MILA','160x190','DCHRPCM160181'),k('COLCHON BALANCE ORT 2.5 PLZ 160X190CM MILA','160x190'),k('COLCHON BALANCE ORTOPEDICO 2.5 PLAZAS 160X190CM','160x190')],
      s140:[k('SOMIER 2 PLZ 140X190CM MILA','140x190'),k('SOMIER ROHO MILA','140x190','CH2492')],
      s160:[k('SOMIER 2.5 PLAZAS AZUL 160X190CM MILA','160x190'),k('SOMIER 2.5 PLZ 160X190CM MILA','160x190'),k('SOMIER ROHO MILA','160x190','CH2493')],
      otros:[k('TITANIO ICE','140x190','CH1220'),k('SOMIER ORO','140x190'),k('SOMIER 2P HEAVEN','140x190')],
      tipos:[t('COLCHON BALANCE ORTOPEDICO 2 PLAZAS 140X190CM MILA','140x190'),t('SOMIER 2 PLZ 140X190CM MILA','140x190'),t('SOMIER ROHO MILA','160x190','CH2493')]
    };
  });
  const una=(a)=>a.every(x=>x===a[0]);
  chk('1. Balance Mila 140 (los tres nombres de ROHO y el «MILA» CH2482 del almacén) es UNA clave', una(R.c140) && R.c140[0]==='MILA|140X190', R.c140);
  chk('2. Mila 105 con el código y con el nombre de ROHO: una clave', una(R.c105) && R.c105[0]==='MILA|105X190', R.c105);
  chk('3. Balance Mila 160 (con y sin «MILA», código de ROHO DCHRPCM160181): una clave', una(R.c160) && R.c160[0]==='MILA|160X190', R.c160);
  chk('4. Somier Mila 140 = SOMIER ROHO MILA CH2492', una(R.s140) && R.s140[0]==='SOMIER ROHO MILA|140X190', R.s140);
  chk('5. Somier Mila 160 (también el AZUL) = SOMIER ROHO MILA CH2493', una(R.s160) && R.s160[0]==='SOMIER ROHO MILA|160X190', R.s160);
  chk('6. el colchón y el somier Mila no se mezclan', R.c140[0]!==R.s140[0] && R.c160[0]!==R.s160[0]);
  chk('7. lo demás no cambia (Titanio Ice, Somier Oro, «SOMIER 2P HEAVEN» = Somier Oro)', R.otros[0]==='TITANIO ICE|140X190' && R.otros[1]==='SOMIER ORO|140X190' && R.otros[2]==='SOMIER ORO|140X190', R.otros);
  chk('8. para la proyección el Balance sigue siendo colchón y el somier Mila somier', R.tipos[0]==='colchon' && R.tipos[1]==='somier' && R.tipos[2]==='somier', R.tipos);
  chk('sin errores en la página', !errs.length, errs);
  console.log(`\n${PASS} bien, ${FAIL} mal`); await b.close(); process.exit(FAIL?1:0);
})();
