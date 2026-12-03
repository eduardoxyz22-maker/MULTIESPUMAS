/* 📊 CADA TIENDA CONTRA EL MES ANTERIOR (03/12/2026, dueño con la captura de «🏬 Por tienda» de noviembre: «¿y el MoM por tiendas? No sé si
   subieron o bajaron las tiendas»). Cada ficha de tienda dice ▲/▼ % contra el mes de «Comparar con», con lo vendido, las ventas y las unidades
   de ese mes. Mes cerrado → el otro mes entero. Datos inventados, reloj clavado el 02/12/2026. Se corre: node tests/test_pry_tiendas_mom.js */
const { chromium } = require('/opt/node22/lib/node_modules/playwright');
const path=require('path');
let PASS=0, FAIL=0; const chk=(l,c,e)=>{ c?PASS++:FAIL++; console.log((c?'✓':'✗'), l, e!=null?('· '+JSON.stringify(e).slice(0,400)):''); };
(async()=>{
  const b=await chromium.launch({executablePath:'/opt/pw-browsers/chromium-1194/chrome-linux/chrome',args:['--no-sandbox']});
  const c=await b.newContext({timezoneId:'America/La_Paz'}); await c.route(/^https:\/\//,r=>r.abort());
  const p=await c.newPage(); const err=[]; p.on('pageerror',e=>err.push(e.message)); p.on('dialog',d=>d.accept());
  await p.clock.setFixedTime(new Date('2026-12-02T10:00:00-04:00'));
  await p.goto('file://'+(process.env.PEDIDOS||path.resolve('pedidos.html')),{waitUntil:'load'}); await p.waitForTimeout(400);
  const r=await p.evaluate(()=>{
    var n=0, ped=function(v, f, bs, cant){ n++; return { id:'t'+n, fecha:f, oc:f.slice(5,7)+'-'+(100+n), vendedor:v, cliente:'CLIENTE '+n, celular:'7000000'+n, turno:'AM', zona:'Centro', direccion:'x',
      productos:[{desc:'COLCHON TITANIO ICE', medida:'140x190', codigo:'CH1220', cant:cant||1, precio:bs/(cant||1)}], pagado:false, saldo:bs, ts:new Date(f+'T10:00:00-04:00').getTime()-86400000*2,
      metodoPago:'', observaciones:'', estado:'', entregado:true, nota:'', acuenta:0, rev:1 }; };
    STATE=[ ped('Isabel Robledo','2026-10-10',10000), ped('Isabel Robledo','2026-10-20',10000),   // Central: oct 20.000 → nov 30.000 (+50 %)
            ped('Isabel Robledo','2026-11-10',30000,2),
            ped('Jonathan Monje','2026-10-12',40000), ped('Jonathan Monje','2026-11-12',30000) ];  // Mia Plaza: oct 40.000 → nov 30.000 (−25 %)
    var R=proyeccionMes('2026-11'), T=cxPryTiendas(R), TM=cxPryTiendasMom(R), out={};
    T.forEach(function(t){ var d=document.createElement('div'); d.innerHTML=cxPryTiendaMomHtml(TM,t); out[t.k]=d.textContent; });
    return { out:out, cmp:TM && TM.cmp, altura:TM && TM.altura };
  });
  chk('noviembre cerrado: se compara con octubre entero', r.cmp==='2026-10' && r.altura===false, r);
  /* la tienda es el LUGAR: hasta el 31/10 Jonathan vendía en Central e Isabel en Mia Plaza (VENDEDOR_SUCURSAL_ANTES) */
  chk('Central (Isabel en nov, Jonathan en oct): «▼ 25% vs octubre (Bs 40.000 · 1 venta · 1 u.; +1 u.)» y «en octubre vendía ahí: Jonathan Monje»',
      /▼ 25% vs octubre \(Bs 40\.000 · 1 venta · 1 u\.; \+1 u\.\)en octubre vendía ahí: Jonathan Monje/.test(r.out['Central']||''), r.out);
  chk('Mia Plaza (Jonathan en nov, Isabel en oct): «▲ 50% vs octubre (Bs 20.000 · 2 ventas · 2 u.; −1 u.)» y «en octubre vendía ahí: Isabel Robledo»',
      /▲ 50% vs octubre \(Bs 20\.000 · 2 ventas · 2 u\.; −1 u\.\)en octubre vendía ahí: Isabel Robledo/.test(r.out['Mia Plaza']||''), r.out);
  chk('sin errores en la página', !err.length, err);
  await b.close(); console.log(`\n${PASS} bien · ${FAIL} mal`); process.exit(FAIL?1:0);
})();
