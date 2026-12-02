/* 🗓️ UN COBRO TILDADO EN UN RETIRO AL QUE DESPUÉS LE CORRIGIERON LA FECHA (02/12/2026, el dueño con el aviso del bot por Ysrael: «¿por qué sale lo
   de Ysrael si en el panel ya no está?»). El retiro del 30/11 (Bs 690) tildó 490 del 26/11 y 200 del 27/11 de la nota 11-317; después esos
   cobros quedaron con el 20/11 y el 26/11. El tilde ya no coincidía por el día, el paso «mismo monto» le dio los 690 a un saldo de octubre de
   justo 690 y el bot volvió a pedir los 690 → Contabilidad tocó «Ya lo recibí» y se cargó un retiro repetido.
   Ahora: si el tilde no coincide por el día, vale el MISMO pedido con el MISMO monto. La página (`efeTapar`) y el servidor (`waEfeTapar_`) igual.
   Datos inventados. Se corre:  node tests/test_efe_tilde_fecha.js   (PEDIDOS=… / GS=… contra otra versión) */
const { chromium } = require('/opt/node22/lib/node_modules/playwright');
const path = require('path'), fs = require('fs'), vm = require('vm');
let PASS=0, FAIL=0;
const chk=(l,c,e)=>{ c?PASS++:FAIL++; console.log((c?'✓':'✗'), l, e!=null?('· '+JSON.stringify(e).slice(0,400)):''); };
const PEDIDOS = process.env.PEDIDOS || path.resolve('pedidos.html');
const GS = process.env.GS || path.resolve('google-apps-script.gs');
const CASOS = {
  /* 1. el de Ysrael: los tildes con el día viejo */
  fecha: { L:[{id:'oct',f:'2026-10-23',m:990,cub:300},{id:'n317',f:'2026-11-20',m:490,cub:0},{id:'n317',f:'2026-11-26',m:200,cub:0}],
           x:{m:690,f:'2026-11-30',t:15*60+29,tick:[{id:'n317',f:'2026-11-26',m:490},{id:'n317',f:'2026-11-27',m:200}]} },
  /* 2. los tildes con el día de verdad siguen igual */
  exacto:{ L:[{id:'oct',f:'2026-10-23',m:990,cub:300},{id:'n317',f:'2026-11-20',m:490,cub:0},{id:'n317',f:'2026-11-26',m:200,cub:0}],
           x:{m:690,f:'2026-11-30',t:15*60+29,tick:[{id:'n317',f:'2026-11-20',m:490},{id:'n317',f:'2026-11-26',m:200}]} },
  /* 3. sin tildes: la regla de siempre (mismo monto) */
  sin:   { L:[{id:'oct',f:'2026-10-23',m:990,cub:300},{id:'n317',f:'2026-11-20',m:490,cub:0},{id:'n317',f:'2026-11-26',m:200,cub:0}],
           x:{m:690,f:'2026-11-30',t:15*60+29,tick:[]} },
  /* 4. un tilde con el día exacto gana sobre otro cobro igual del mismo pedido con el día cambiado */
  dos:   { L:[{id:'p',f:'2026-11-10',m:300,cub:0},{id:'p',f:'2026-11-12',m:300,cub:0}],
           x:{m:300,f:'2026-11-20',t:600,tick:[{id:'p',f:'2026-11-12',m:300}]} },
  /* 5. un tilde de OTRO pedido no se lleva nada por el monto */
  otro:  { L:[{id:'p',f:'2026-11-10',m:300,cub:0}],
           x:{m:300,f:'2026-11-20',t:600,tick:[{id:'q',f:'2026-11-09',m:300}]} },
};
const ESPERA = { fecha:[300,490,200], exacto:[300,490,200], sin:[990,0,0], dos:[0,300], otro:[300] };
function correr(fn){ const out={}; for(const k in CASOS){ const L=JSON.parse(JSON.stringify(CASOS[k].L)); const x=JSON.parse(JSON.stringify(CASOS[k].x)); const resto=fn(L,x); out[k]={cub:L.map(c=>c.cub),resto}; } return out; }

(async()=>{
  const ctx={console}; vm.createContext(ctx); vm.runInContext(fs.readFileSync(GS,'utf8'),ctx);
  const srv = correr((L,x)=>ctx.waEfeTapar_(L,x));
  const browser = await chromium.launch({ executablePath:'/opt/pw-browsers/chromium-1194/chrome-linux/chrome', args:['--no-sandbox'] });
  const bctx = await browser.newContext({ timezoneId:'America/La_Paz' });
  const page = await bctx.newPage(); const errores=[]; page.on('pageerror', e=>errores.push(e.message)); page.on('dialog', d=>d.accept());
  await bctx.route(/^https:\/\//, r=>r.abort());
  await page.clock.setFixedTime(new Date('2026-12-02T10:00:00-04:00'));
  await page.goto('file://'+PEDIDOS, { waitUntil:'load' }); await page.waitForTimeout(300);
  const pag = await page.evaluate(({CASOS})=>{ const out={}; for(const k in CASOS){ const L=JSON.parse(JSON.stringify(CASOS[k].L)); const x=JSON.parse(JSON.stringify(CASOS[k].x)); x.tapa=[]; const resto=efeTapar(L,x); out[k]={cub:L.map(c=>c.cub),resto}; } return out; }, {CASOS});
  await browser.close();
  for(const k in CASOS){
    chk('servidor · '+k, JSON.stringify(srv[k].cub)===JSON.stringify(ESPERA[k]) && srv[k].resto===0, srv[k]);
    chk('página · '+k, JSON.stringify(pag[k].cub)===JSON.stringify(ESPERA[k]), pag[k]);
    chk('página = servidor · '+k, JSON.stringify(pag[k].cub)===JSON.stringify(srv[k].cub));
  }
  chk('sin errores en la página', !errores.length, errores);
  console.log(`\n${PASS} bien · ${FAIL} mal`); process.exit(FAIL?1:0);
})();
