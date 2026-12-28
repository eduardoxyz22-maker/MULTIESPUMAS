/* 🧷 CON UNA VENTANA ABIERTA EL FONDO NO SE MUEVE (28/12/2026; dueño, con «Efectivo por retirar» abierto: «quiero usar el scroll y se mueve la hoja
   de atrás de fondo»). 1. la rueda sobre una ventana corta o al final de una larga no mueve la página · 2. la ventana larga sí se mueve · 3. al
   cerrar, la página vuelve a moverse y sigue donde estaba, sin correrse de costado · 4. con una ventana de pantalla completa, igual · 5. con la
   ficha al costado, la página de atrás SÍ se mueve.   Se corre:  node tests/test_fondo_quieto.js */
const { chromium } = require('/opt/node22/lib/node_modules/playwright');
const path = require('path');
let PASS=0, FAIL=0;
const chk=(l,c,e)=>{ c?PASS++:FAIL++; console.log((c?'✓':'✗'), l, e!=null?('· '+(typeof e==='string'?e:JSON.stringify(e)).slice(0,600)):''); };
const PEDIDOS = process.env.PEDIDOS || path.resolve(__dirname, '..', 'pedidos.html');

(async()=>{
  const browser = await chromium.launch({ executablePath:'/opt/pw-browsers/chromium-1194/chrome-linux/chrome', args:['--no-sandbox'] });
  const errores=[];
  const ctx = await browser.newContext({ viewport:{ width:1280, height:900 }, timezoneId:'America/La_Paz' });
  const page = await ctx.newPage();
  page.on('pageerror', e => errores.push(e.message)); page.on('dialog', d => d.accept());
  await ctx.route(/^https:\/\//, r => r.abort());
  await page.clock.setFixedTime(new Date('2026-11-09T19:00:00-04:00'));
  await page.goto('file://' + PEDIDOS, { waitUntil:'load' });
  await page.waitForTimeout(300);
  const y=()=>page.evaluate(()=>Math.round(scrollY)), rueda=async(n)=>{ for(let k=0;k<n;k++){ await page.mouse.wheel(0,400); await page.waitForTimeout(40);} await page.waitForTimeout(120); };
  await page.evaluate(()=>{ document.querySelectorAll('[id^=conn]').forEach(e=>e.style.display='none'); var d=document.createElement('div'); d.style.height='5000px'; document.querySelector('.wrap').appendChild(d); scrollTo(0,300); });
  await page.waitForTimeout(900); await page.mouse.move(640,450);
  const y0=await y(), w0=await page.evaluate(()=>document.querySelector('.wrap').getBoundingClientRect().left);
  await page.evaluate(()=>openModal('<div class="modal-h"><h3>Corta</h3></div><div class="modal-b">hola</div>')); await page.waitForTimeout(100);
  const w1=await page.evaluate(()=>document.querySelector('.wrap').getBoundingClientRect().left);
  await rueda(3); chk('1 · ventana corta: la rueda no mueve la página', (await y())===y0, [y0, await y()]);
  await page.evaluate(()=>openModal('<div class="modal-h"><h3>Larga</h3></div><div class="modal-b"><div style="height:2500px">x</div></div>', true)); await page.waitForTimeout(100);
  await rueda(12); const m=await page.evaluate(()=>{ var o=document.getElementById('modal'), b=[].slice.call(o.querySelectorAll('*')).concat(o).filter(e=>e.scrollTop>0)[0]; return b ? [Math.round(b.scrollTop), b.scrollHeight-b.clientHeight] : null; });
  chk('2 · la larga se mueve hasta el final y la página sigue quieta', m && m[0]>=m[1]-2 && (await y())===y0, [m, await y()]);
  await page.evaluate(()=>closeModal()); await page.waitForTimeout(120); const y1=await y(); await rueda(2);
  chk('3 · al cerrar sigue donde estaba, no se corrió y vuelve a moverse', y1===y0 && w0===w1 && (await y())>y0, [y0, y1, await y(), w0, w1]);
  await page.evaluate(()=>{ var o=document.createElement('div'); o.id='prueba-overlay'; o.className='adm-ov'; o.style.cssText='position:fixed;inset:0;z-index:3000;overflow:auto;background:#fff'; o.innerHTML='<p>chica</p>'; document.body.appendChild(o); }); await page.waitForTimeout(120);
  const y2=await y(); await rueda(2); const y3=await y(); await page.evaluate(()=>document.getElementById('prueba-overlay').remove()); await page.waitForTimeout(120); await rueda(2);
  chk('4 · pantalla completa: quieta mientras está, libre al sacarla', y3===y2 && (await y())>y3, [y2, y3, await y()]);
  await page.evaluate(()=>{ openModal('<div class="modal-h"><h3>Costado</h3></div><div class="modal-b">x</div>'); document.body.classList.add('ficha-costado'); }); await page.waitForTimeout(150); await page.mouse.move(200,500);
  const y4=await y(); await rueda(2); chk('5 · con la ficha al costado, la lista de atrás se mueve', (await y())>y4, [y4, await y()]);
  chk('sin errores de la página', errores.length===0, errores);
  await browser.close(); console.log('\n'+PASS+' bien · '+FAIL+' mal'); process.exit(FAIL?1:0);
})();
