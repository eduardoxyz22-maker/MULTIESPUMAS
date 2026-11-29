/* 💵 (29/11, Jarvis #24 y #36) La hora de un retiro (regla del efectivo §4ox: un retiro solo cubre cobros que entraron ANTES; uno cargado
   con la fecha de otro día cuenta como el final de ese día).
   #24. Un retiro retroactivo cargado desde un navegador en UTC: `retTs` ponía el mediodía de ESE navegador (= 08:00 de Bolivia), así que
        ya no era «sin hora» y dejaba afuera el cobro de las 15:00 de ese día (Bs 100 pendientes + Bs 100 de retiro sobrante).
   #36. Corregir solo la observación de un retiro del 27 a las 10:00 le cambiaba la hora al mediodía-marca (= final del día) y pasaba a
        cubrir el cobro de las 15:00, que entró cinco horas DESPUÉS del retiro.
   Datos inventados; reloj clavado.  Se corre:  node tests/test_jarvis29_retiros.js   (PEDIDOS=… contra otra versión) */
const { chromium } = require('/opt/node22/lib/node_modules/playwright');
const path = require('path');
let PASS=0, FAIL=0;
const chk=(l,c,e)=>{ c?PASS++:FAIL++; console.log((c?'✓':'✗'), l, e!=null?('· '+JSON.stringify(e).slice(0,500)):''); };
const PEDIDOS = process.env.PEDIDOS || path.resolve('pedidos.html');
const TSB=(dia, hora)=>new Date(dia+'T'+hora+':00-04:00').getTime();
const VENTA={ id:'v1', oc:'11-301', vendedor:'Isabel Robledo', cliente:'CLIENTE INVENTADO', celular:'70001001', zona:'Norte', turno:'AM', nota:'5301',
  fecha:'2026-12-10', productos:[{ desc:'COLCHON TITANIO ICE', medida:'160x190', codigo:'CH1201', cant:1, precio:100 }], saldo:0, acuenta:0, pagado:true,
  ts:TSB('2026-11-27','15:00'), metodoPago:'Efectivo 100 @2026-11-27 #701' };
const RET=(ts)=>({ id:'__ret_r1__', fecha:'', cliente:'💵 RETIRO DE EFECTIVO — fila del sistema, NO BORRAR', vendedor:'Isabel Robledo', chofer:'Eduardo Añez',
  acuenta:100, zona:'FACTURADO', nota:'9001', ts:ts, garantia:'', observaciones:'' , rev:3});

async function abrir(browser, tz, L){
  const ctx = await browser.newContext({ viewport:{ width:1280, height:900 }, timezoneId:tz });
  const page = await ctx.newPage();
  page.errores=[]; page.on('pageerror', e => page.errores.push(e.message)); page.on('dialog', d => d.accept());
  await ctx.route(/^https?:\/\//, r => r.abort());
  await page.clock.setFixedTime(new Date('2026-11-29T10:00:00-04:00'));
  await page.goto('file://' + PEDIDOS, { waitUntil:'load' });
  await page.waitForTimeout(300);
  await page.evaluate(async (L) => {
    CONNECTED=true; UNLOCKED=true; try{ localStorage.removeItem(LS_PEND); }catch(e){}
    CARGA_GEN++; CARGA_ESTADO='ok'; ULTIMO_ERROR=''; try{ clearTimeout(CARGA_TIMER); clearInterval(CARGA_TIC); }catch(e){}
    if(typeof AUTO_TIMER!=='undefined' && AUTO_TIMER) clearInterval(AUTO_TIMER);
    window._L=JSON.parse(JSON.stringify(L)); window._guardados=[];
    apiList=function(){ return Promise.resolve({ ok:true, pedidos:JSON.parse(JSON.stringify(window._L)) }); };
    apiSave=function(x){ window._guardados.push(JSON.parse(JSON.stringify(x)));
      window._L=window._L.filter(function(y){ return String(y.id)!==String(x.id); }).concat([JSON.parse(JSON.stringify(x))]);
      return Promise.resolve({ ok:true, pedido:x }); };
    await refrescarEstado(); await new Promise(function(r){ setTimeout(r, 150); });
  }, L);
  return page;
}
const cub=(page)=>page.evaluate(async ()=>{ await refrescarEstado(); await new Promise(function(r){ setTimeout(r, 100); });
  try{ EFE_PAREO_MEMO=null; }catch(e){}
  var PR=efePareo(), o={ cub:null, sobra:null };
  for(var k in PR.cob) PR.cob[k].forEach(function(c){ if(c.id==='v1') o.cub=c.cub; });
  PR.ret.forEach(function(x){ if(/^__ret_/.test(x.id)) o.sobra=(o.sobra||0)+x.sobra; });
  return o; });

(async()=>{
  const browser = await chromium.launch({ executablePath:'/opt/pw-browsers/chromium-1194/chrome-linux/chrome', args:['--no-sandbox'] });
  // ===== #24: el navegador en UTC carga un retiro retroactivo (27/11) =====
  for(const tz of ['America/La_Paz','UTC','Asia/Tokyo']){
    const page=await abrir(browser, tz, [VENTA]);
    const R=await page.evaluate(async ()=>{
      var f=filaDeRetiro({ id:'__ret_r9__', fecha:'2026-11-27', entrega:'Isabel Robledo', retira:'Eduardo Añez', monto:100, notas:['9009'], tipo:'Facturado', tick:[] });
      var hoy=filaDeRetiro({ id:'__ret_r8__', fecha:'2026-11-29', entrega:'Isabel Robledo', retira:'Eduardo Añez', monto:1, notas:['9008'], tipo:'Facturado', tick:[] });
      return { dia:isoDeTsBolivia(f.ts), sinHora:efeHoraRet(f.ts)===Infinity, hoyEsAhora:hoy.ts===Date.now(), f:f };
    });
    chk('#24 ['+tz+'] el retiro del 27 queda el 27 en Bolivia', R.dia==='2026-11-27', R.dia);
    chk('#24 ['+tz+'] y «sin hora» (= el final de ese día, como dice la regla)', R.sinHora, R.f.ts);
    chk('#24 ['+tz+'] un retiro de HOY (Bolivia) lleva la hora de ahora', R.hoyEsAhora);
    await page.evaluate((f)=>{ window._L.push(f); }, R.f);
    const C=await cub(page);
    chk('#24 ['+tz+'] cubre el cobro de las 15:00 del 27 (pendiente 0, sobra 0)', C.cub===100 && C.sobra===0, C);
    chk('#24 ['+tz+'] sin errores de la página', !page.errores.length, page.errores);
    await page.context().close();
  }
  // ===== #36: corregir solo la observación no le cambia la hora =====
  const ts0=TSB('2026-11-27','10:00');
  const page=await abrir(browser, 'America/La_Paz', [VENTA, RET(ts0)]);
  const A=await cub(page);
  chk('#36 antes: el retiro de las 10:00 NO cubre el cobro de las 15:00', A.cub===0, A);
  const E=await page.evaluate(async ()=>{
    var esp=function(ms){ return new Promise(function(r){ setTimeout(r, ms); }); };
    abrirRetiros(); await esp(80); editarRetiro('__ret_r1__'); await esp(80);
    var o=document.getElementById('ret-obs'); if(o){ o.value='nota corregida'; o.dispatchEvent(new Event('input',{bubbles:true})); o.dispatchEvent(new Event('change',{bubbles:true})); }
    RET_FORM.obs='nota corregida';
    var n0=window._guardados.length; guardarRetiroForm(); await esp(250);
    var g=window._guardados.slice(n0).filter(function(x){ return x.id==='__ret_r1__'; })[0]||null;
    try{ closeRetiros(); }catch(e){}
    return g ? { ts:g.ts, obs:g.observaciones } : null;
  });
  chk('#36 se guardó la corrección (con la observación nueva)', !!E && /corregida/.test(E.obs||''), E);
  chk('#36 la hora del retiro NO cambió (27/11 10:00)', !!E && E.ts===ts0, E && { ts:E.ts, esperado:ts0 });
  const B=await cub(page);
  chk('#36 después: sigue sin cubrir el cobro de las 15:00', B.cub===0, B);
  chk('#36 sin errores de la página', !page.errores.length, page.errores);
  await browser.close();
  console.log('\n'+PASS+' bien · '+FAIL+' mal'); process.exit(FAIL?1:0);
})().catch(e=>{ console.error(e); process.exit(1); });
