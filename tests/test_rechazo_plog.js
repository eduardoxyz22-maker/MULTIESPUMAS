/* 🏭 LA CUENTA DE PRODUCCIÓN NO ES «UN GUARDADO QUE EL SERVIDOR NO ACEPTÓ» (08/12/2026; dueño, con la captura del cartel rojo «El servidor NO
   aceptó 3 guardados… 🏭 LO QUE HAY QUE PEDIR A PRODUCCIÓN — cuenta_vieja»: «¿qué es esa falla?»). `cuenta_vieja` = el panel guardó SOLO la
   cuenta de producción y el servidor se quedó con una más nueva de otro aparato: está bien, no hay nada que rehacer.
   1. Un `cuenta_vieja` nuevo no se anota.  2. Los que ya habían quedado anotados no se muestran.  3. Un rechazo de verdad sigue saliendo.
   Se corre:  node tests/test_rechazo_plog.js */
const { chromium } = require('/opt/node22/lib/node_modules/playwright');
const path = require('path');
let PASS=0, FAIL=0;
const chk=(l,c,e)=>{ c?PASS++:FAIL++; console.log((c?'✓':'✗'), l, e!=null?('· '+(typeof e==='string'?e:JSON.stringify(e)).slice(0,500)):''); };
const PEDIDOS = process.env.PEDIDOS || path.resolve(__dirname, '..', 'pedidos.html');
(async()=>{
  const browser = await chromium.launch({ executablePath:'/opt/pw-browsers/chromium-1194/chrome-linux/chrome', args:['--no-sandbox'] });
  const errores=[];
  const ctx = await browser.newContext({ viewport:{ width:1300, height:900 }, timezoneId:'America/La_Paz' });
  const page = await ctx.newPage();
  page.on('pageerror', e => errores.push(e.message)); page.on('dialog', d => d.accept());
  await ctx.route(/^https:\/\//, r => r.abort());
  await page.clock.setFixedTime(new Date('2026-12-08T10:00:00-04:00'));
  await page.goto('file://' + PEDIDOS, { waitUntil:'load' });
  await page.waitForTimeout(300);
  const r = await page.evaluate(() => {
    var el=document.getElementById('mis-cola'); if(!el){ el=document.createElement('div'); el.id='mis-cola'; document.body.appendChild(el); }
    var ahora=Date.now();
    localStorage.setItem(LS_RECHAZOS, JSON.stringify([
      { ts:ahora-1000, id:'__prod_log__', cliente:'🏭 LO QUE HAY QUE PEDIR A PRODUCCIÓN (no tocar: lo lee el bot de WhatsApp)', error:'cuenta_vieja' },
      { ts:ahora-2000, id:'__prod_log__', cliente:'🏭 LO QUE HAY QUE PEDIR A PRODUCCIÓN (no tocar: lo lee el bot de WhatsApp)', error:'cuenta_vieja' } ]));
    renderColaAviso(); var t1=el.innerText;
    rechazoRecordar({ id:'__prod_log__', cliente:'🏭 LO QUE HAY…' }, { error:'cuenta_vieja' });
    var guardados=JSON.parse(localStorage.getItem(LS_RECHAZOS)||'[]').length;
    rechazoRecordar({ id:'p1', cliente:'CLIENTE UNO' }, { error:'cupos_llenos' });
    renderColaAviso(); var t2=el.innerText;
    return { t1:t1, guardados:guardados, t2:t2 };
  });
  chk('1-2. con dos «cuenta_vieja» viejos de la cuenta de producción, el cartel rojo NO sale', !/NO aceptó/.test(r.t1), r.t1);
  chk('1. un «cuenta_vieja» nuevo no se anota', r.guardados===2, r.guardados);
  chk('3. un rechazo de verdad (cupos llenos) sí sale, y solo él', /NO aceptó 1 guardado/.test(r.t2) && /CLIENTE UNO/.test(r.t2) && !/PRODUCCIÓN/.test(r.t2), r.t2);
  chk('sin errores de la página', errores.length===0, errores);
  console.log('\n'+PASS+' bien · '+FAIL+' mal'); await browser.close(); process.exit(FAIL?1:0);
})();
