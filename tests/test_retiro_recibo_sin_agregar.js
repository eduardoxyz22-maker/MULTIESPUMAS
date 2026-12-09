/* 🧾 EL N° DEL RECIBO SIN TOCAR «＋ AGREGAR» (09/12/2026, dueño con una foto: «no cierra el retiro de efectivo… no funciona el botón»).
   Escribir el N° del recibo en el campo y tocar «💵 Registrar retiro» sin «＋ Agregar» no guardaba («Anotá el N° del recibo» con el
   número a la vista). Ahora lo escrito se agrega solo al guardar (también los dos recibos de «Las dos»), y «＋ Agregar» con el campo
   vacío dice qué hacer. Datos SINTÉTICOS, clics de verdad.
   Se corre:  HTTPS_PROXY=http://127.0.0.1:9 node tests/test_retiro_recibo_sin_agregar.js */
const { chromium } = require('/opt/node22/lib/node_modules/playwright');
const path = require('path');
let PASS=0, FAIL=0;
const chk=(l,c,e)=>{ c?PASS++:FAIL++; console.log((c?'✓':'✗'), l, e!=null?('· '+(typeof e==='string'?e:JSON.stringify(e)).slice(0,400)):''); };
const PEDIDOS = process.env.PEDIDOS || path.resolve('pedidos.html');
const TSB=(dia,h)=>new Date(dia+'T'+(h||'11:00')+':00-04:00').getTime();
const P=(id,cli,m,f,doc)=>({ id, oc:'12-0'+id.replace(/\D/g,''), vendedor:'Carola Chavez', cliente:cli, celular:'70001001', zona:'Norte', turno:'AM', nota:'50'+id.replace(/\D/g,''),
  fecha:'2026-12-12', productos:[{ desc:'COLCHON TITANIO ICE', medida:'160x190', codigo:'CH1201', cant:1, precio:m, fdoc:doc||'', fdocn:doc?'55':'' }],
  saldo:0, acuenta:0, pagado:true, ts:TSB(f), metodoPago:'Efectivo '+m+' @'+f+' #70'+id.replace(/\D/g,'') });
const L=[ P('x1','CLIENTE A',1470,'2026-12-07','R'), P('x2','CLIENTE B',800,'2026-12-08','F') ];
(async () => {
  const browser = await chromium.launch({ executablePath:'/opt/pw-browsers/chromium-1194/chrome-linux/chrome', args:['--no-sandbox'] });
  const ctx = await browser.newContext({ viewport:{ width:1366, height:768 }, timezoneId:'America/La_Paz' });
  const page = await ctx.newPage(); const errores=[]; page.on('pageerror', e => errores.push(e.message)); page.on('dialog', d => d.dismiss());
  await ctx.route(/^https?:\/\//, r => r.abort());
  await page.clock.setFixedTime(new Date('2026-12-09T16:00:00-04:00'));
  await page.goto('file://'+PEDIDOS, { waitUntil:'load' }); await page.waitForTimeout(300);
  await page.evaluate(async (L) => { CONNECTED=true; UNLOCKED=true; CARGA_GEN++; CARGA_ESTADO='ok'; try{ clearTimeout(CARGA_TIMER); clearInterval(CARGA_TIC); }catch(e){}
    if(typeof AUTO_TIMER!=='undefined' && AUTO_TIMER) clearInterval(AUTO_TIMER); try{ localStorage.removeItem(LS_PEND); }catch(e){}
    window._g=[]; apiList=function(){ return Promise.resolve({ ok:true, pedidos:JSON.parse(JSON.stringify(L)) }); };
    apiSave=function(x){ window._g.push(JSON.parse(JSON.stringify(x))); return Promise.resolve({ ok:true, pedido:x }); };
    await refrescarEstado(); showView('conta'); await new Promise(r=>setTimeout(r,200)); }, L);
  const abrir = async (monto) => { await page.evaluate(() => { abrirRetiros(); window._g=[]; }); await page.waitForTimeout(150);
    await page.selectOption('#ret-entrega','Carola Chavez'); await page.waitForTimeout(150);
    await page.fill('#ret-monto', String(monto)); await page.locator('#ret-monto').dispatchEvent('input'); await page.locator('#ret-monto').dispatchEvent('change'); await page.waitForTimeout(150); };
  const guardados = () => page.evaluate(() => window._g.filter(x => /^__ret_/.test(x.id)));
  const toast = () => page.evaluate(() => document.getElementById('toast').textContent);

  // 1. «＋ Agregar» con el campo vacío dice qué hacer
  await abrir(2270);
  await page.click('#ret-tipo-box button:has-text("Agregar")'); await page.waitForTimeout(100);
  chk('1. «＋ Agregar» vacío avisa que hay que escribir el N°', /Escribí el N° del recibo/.test(await toast()), await toast());

  // 2. El N° escrito y SIN «＋ Agregar»: «Registrar retiro» guarda con ese recibo
  await page.evaluate(() => retSetTipo('No facturado')); await page.waitForTimeout(100);
  await page.fill('#ret-nota-nueva', '440');
  await page.click('#ret-form button:has-text("Registrar retiro")'); await page.waitForTimeout(300);
  let g = await guardados();
  chk('2. se guarda sin tocar «＋ Agregar»', g.length===1, { n:g.length, toast:await toast() });
  chk('2b. con el recibo escrito', g.length===1 && /440/.test(JSON.stringify(g[0])), g[0] && g[0].observaciones);

  // 3. Con «＋ Agregar» sigue como siempre
  await abrir(2270); await page.evaluate(() => retSetTipo('No facturado')); await page.waitForTimeout(100);
  await page.fill('#ret-nota-nueva', '441'); await page.click('#ret-tipo-box button:has-text("Agregar")'); await page.waitForTimeout(100);
  await page.click('#ret-form button:has-text("Registrar retiro")'); await page.waitForTimeout(300);
  g = await guardados();
  chk('3. con «＋ Agregar» se guarda como siempre (un solo recibo, sin repetir)', g.length===1 && (JSON.stringify(g[0]).match(/441/g)||[]).length===1, g.length);

  // 4. «Las dos»: los dos N° escritos sin «＋ Agregar» → dos retiros
  await abrir(2270); await page.evaluate(() => retSetTipo('Ambos')); await page.waitForTimeout(150);
  await page.fill('#ret-monto-f', '800'); await page.locator('#ret-monto-f').dispatchEvent('input');
  await page.fill('#ret-nota-nueva', '442'); await page.fill('#ret-nota-nueva-r', '443');
  await page.click('#ret-form button:has-text("Registrar retiro")'); await page.waitForTimeout(400);
  g = await guardados();
  chk('4. «Las dos» con los dos N° escritos sin «＋ Agregar»: dos retiros', g.length===2 && /442/.test(JSON.stringify(g)) && /443/.test(JSON.stringify(g)), { n:g.length, toast:await toast() });

  // 4b. (Fable) Un guardado que se FRENA no se lleva el número: queda escrito en su campo, y el corregido no se suma al equivocado
  await abrir(2270); await page.evaluate(() => retSetTipo('No facturado')); await page.waitForTimeout(100);
  await page.fill('#ret-retira', ''); await page.fill('#ret-nota-nueva', '731');
  await page.click('#ret-form button:has-text("Registrar retiro")'); await page.waitForTimeout(250);
  let st = await page.evaluate(() => ({ campo:document.getElementById('ret-nota-nueva').value, notas:RET_FORM.notas.slice(), g:window._g.length }));
  chk('4b. se frena (falta quién retira): nada guardado y el 731 sigue escrito en el campo', st.g===0 && st.campo==='731' && st.notas.length===0, st);
  await page.fill('#ret-retira', 'Contabilidad'); await page.fill('#ret-nota-nueva', '732');
  await page.click('#ret-form button:has-text("Registrar retiro")'); await page.waitForTimeout(300);
  g = await guardados();
  chk('4c. corregido a 732: se guarda SOLO el 732 (no «731, 732»)', g.length===1 && /732/.test(JSON.stringify(g[0])) && !/731/.test(JSON.stringify(g[0])), g[0] && g[0].observaciones);
  await abrir(2270); await page.evaluate(() => retSetTipo('Ambos')); await page.waitForTimeout(150);
  await page.fill('#ret-monto-f', '800'); await page.locator('#ret-monto-f').dispatchEvent('input');
  await page.fill('#ret-nota-nueva', '444'); await page.fill('#ret-nota-nueva-r', '444');
  await page.click('#ret-form button:has-text("Registrar retiro")'); await page.waitForTimeout(250);
  st = await page.evaluate(() => ({ a:document.getElementById('ret-nota-nueva').value, b:document.getElementById('ret-nota-nueva-r').value, n:RET_FORM.notas.length, nr:RET_FORM.notasR.length, g:window._g.length }));
  chk('4d. «Las dos» con el mismo N° en los dos: se frena y los dos números siguen escritos', st.g===0 && st.a==='444' && st.b==='444' && st.n===0 && st.nr===0, st);
  await page.fill('#ret-nota-nueva-r', '445');
  await page.click('#ret-form button:has-text("Registrar retiro")'); await page.waitForTimeout(400);
  g = await guardados();
  chk('4e. corregido el segundo a 445: dos retiros, 444 y 445', g.length===2 && /444/.test(JSON.stringify(g)) && /445/.test(JSON.stringify(g)), g.length);

  // 5. Sin ningún N° sigue sin guardar
  await abrir(2270); await page.evaluate(() => retSetTipo('No facturado')); await page.waitForTimeout(100);
  await page.click('#ret-form button:has-text("Registrar retiro")'); await page.waitForTimeout(200);
  g = await guardados();
  chk('5. sin N° de recibo no se guarda y lo pide', g.length===0 && /Anotá el N° del recibo/.test(await toast()), await toast());

  chk('sin errores de la página', errores.length===0, errores);
  console.log('\n'+PASS+' bien · '+FAIL+' mal');
  await browser.close(); process.exit(FAIL?1:0);
})();
