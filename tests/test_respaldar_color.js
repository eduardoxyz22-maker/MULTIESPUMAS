/* 🎨 LOS RESPALDARES PRAGA: CADA CÓDIGO ES UN COLOR (03/12/2026, el dueño con la tabla: CH194x CAFE, CH195x PLOMO, CH244x BEIGE, CH245x
   NEGRO). Antes los 12 se llamaban «RESPALDAR PRAG.» en la lista y el stock los juntaba por nombre y medida: el CH1943 (café 160) mostraba
   los 3 CH2443 (beige) de Banzer. Ahora cada código tiene su color en el nombre y su propia fila de stock. Se corre: node tests/test_respaldar_color.js */
const { chromium } = require('/opt/node22/lib/node_modules/playwright');
const path=require('path');
let PASS=0, FAIL=0; const chk=(l,c,e)=>{ c?PASS++:FAIL++; console.log((c?'✓':'✗'), l, e!=null?('· '+JSON.stringify(e).slice(0,300)):''); };
(async()=>{
  const b=await chromium.launch({executablePath:'/opt/pw-browsers/chromium-1194/chrome-linux/chrome',args:['--no-sandbox']});
  const c=await b.newContext({timezoneId:'America/La_Paz'}); await c.route(/^https:\/\//,r=>r.abort());
  const p=await c.newPage(); const err=[]; p.on('pageerror',e=>err.push(e.message));
  await p.goto('file://'+(process.env.PEDIDOS||path.resolve('pedidos.html')),{waitUntil:'load'}); await p.waitForTimeout(300);
  const r=await p.evaluate(()=>{
    var col={CH194:'CAFE',CH195:'PLOMO',CH244:'BEIGE',CH245:'NEGRO'}, med={'1':'105X190','2':'140X190','3':'160X190'}, o={ok:[],mal:[],claves:{}};
    Object.keys(col).forEach(function(pre){ Object.keys(med).forEach(function(d){
      var cd=pre+d, x=CODIGOS[cd], k=x && stockInfo({codigo:cd,desc:x.d,medida:x.m}).k;
      o.claves[k]=(o.claves[k]||0)+1;
      (k==='RESPALDAR PRAG. '+col[pre]+'|'+med[d] ? o.ok : o.mal).push(cd+'→'+k);
    }); });
    return o;
  });
  chk('cada uno de los 12 códigos lleva su color y su medida en la clave del stock', r.ok.length===12, r.mal);
  chk('…y ninguna clave junta dos códigos', Object.keys(r.claves).length===12 && Object.values(r.claves).every(n=>n===1), r.claves);
  chk('sin errores en la página', !err.length, err);
  await b.close(); console.log(`\n${PASS} bien · ${FAIL} mal`); process.exit(FAIL?1:0);
})();
