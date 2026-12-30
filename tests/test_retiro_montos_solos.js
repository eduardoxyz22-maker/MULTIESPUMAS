/* 💵 (30/12, dueño: «esto debería llenarse solo los montos al marcar… ¿el resto es lo no facturado? ¿y dónde saben cuánto quedó?»)
   Al tildar los cobros se llenan solos el total, lo facturado y lo no facturado; lo escrito a mano no se pisa. Datos SINTÉTICOS. */
const { chromium } = require('/opt/node22/lib/node_modules/playwright');
const path = require('path');
let PASS=0, FAIL=0;
const chk=(l,c,e)=>{ c?PASS++:FAIL++; console.log((c?'✓':'✗'), l, e!=null?('· '+(typeof e==='string'?e:JSON.stringify(e)).slice(0,500)):''); };
const PEDIDOS = process.env.PEDIDOS || path.resolve('pedidos.html');
const TSB=(dia, hora)=>new Date(dia+'T'+(hora||'11:00')+':00-04:00').getTime();
/* Una venta de Carola cobrada en efectivo el día `f`, con factura ('F') o nota de remisión ('R'). */
const P=(id, cli, m, f, doc)=>({ id:id, oc:'11-'+id.replace(/\D/g,'').padStart(3,'0'), vendedor:'Carola Chavez', cliente:cli, celular:'70001001', zona:'Norte', turno:'AM',
  nota:'8'+id.replace(/\D/g,'').padStart(3,'0'), fecha:'2026-12-20', productos:[{ desc:'COLCHON TITANIO ICE', medida:'160x190', codigo:'CH1201', cant:1, precio:9000, fdoc:doc||'', fdocn:doc?'55':'' }],
  saldo:9000-m, acuenta:0, pagado:false, ts:TSB(f), metodoPago:'Efectivo '+m+' @'+f+' #70'+id.replace(/\D/g,'') });
const L=[ P('a1','MARCOS SUÁREZ',600,'2026-11-09','F'), P('a2','ELENA ROJAS',790,'2026-11-10','R'), P('a3','PAOLA VACA',870,'2026-11-11','R'), P('a4','DIEGO PEÑA',910,'2026-11-12','F') ];

(async () => {
  const browser = await chromium.launch({ executablePath:'/opt/pw-browsers/chromium-1194/chrome-linux/chrome', args:['--no-sandbox'] });
  const ctx = await browser.newContext({ viewport:{ width:+(process.env.ANCHO||1280), height:+(process.env.ALTO||900) }, deviceScaleFactor:+(process.env.DPR||1), timezoneId:'America/La_Paz' });
  const page = await ctx.newPage();
  const errores=[]; page.on('pageerror', e => errores.push(e.message)); let ACEPTAR=true; page.on('dialog', d => ACEPTAR ? d.accept() : d.dismiss());
  await ctx.route(/^https?:\/\//, r => r.abort());
  if(process.env.NUEVO) await page.addInitScript(()=>{ window.RET2_PRUEBA=1; });
  await page.clock.setFixedTime(new Date('2026-11-12T19:00:00-04:00'));
  await page.goto('file://' + PEDIDOS, { waitUntil:'load' });
  await page.waitForTimeout(300);
  const ev = async (fn, arg) => { try { return await page.evaluate(fn, arg); } catch(e){ return { __error:String((e&&e.message)||e).slice(0,300) }; } };
  await ev(async (L) => {
    var c0=document.getElementById('conn-form'); if(c0) c0.style.display='none';
    CONNECTED=true; UNLOCKED=false; try{ localStorage.removeItem(LS_PEND); }catch(e){}
    CARGA_GEN++; CARGA_ESTADO='ok'; ULTIMO_ERROR=''; try{ clearTimeout(CARGA_TIMER); clearInterval(CARGA_TIC); }catch(e){}
    if(typeof AUTO_TIMER!=='undefined' && AUTO_TIMER) clearInterval(AUTO_TIMER);
    window._L=JSON.parse(JSON.stringify(L)); window._g=[];
    apiList=function(){ return Promise.resolve({ ok:true, pedidos:JSON.parse(JSON.stringify(window._L)) }); };
    apiSave=function(x){ window._g.push(JSON.parse(JSON.stringify(x))); return Promise.resolve({ ok:true, pedido:x }); };
    await refrescarEstado(); await new Promise(function(r){ setTimeout(r, 150); });
    showView('conta'); await new Promise(function(r){ setTimeout(r, 150); });
    window._txt=function(sel){ var e=document.querySelector(sel); return e ? e.innerText.replace(/\s+/g,' ').trim() : ''; };
    window._tipoOn=function(){ var b=[].slice.call(document.querySelectorAll('#ret-tipo-box [data-tipo]')).filter(function(x){ return /var\(--teal\)/.test(x.getAttribute('style')||'') || x.getAttribute('aria-pressed')==='true'; })[0]; return b ? b.getAttribute('data-tipo') : ''; };
    window._fijar=function(monto){ var s=document.getElementById('ret-entrega'); s.value='Carola Chavez'; retEntregaCambio(); var m=document.getElementById('ret-monto'); m.value=String(monto); retCobrosPintar(); };
  }, L);


  const tildar=async k=>{ await page.locator('#ret-cobros input[data-k^="'+k+'|"]').click(); };
  const v=()=>ev(()=>({ tot:document.getElementById('ret-monto').value, f:(document.getElementById('ret-monto-f')||{}).value, r:(document.getElementById('ret-monto-r')||{innerText:''}).innerText.replace(/\s+/g,' '), tipo:_tipoOn(), caja:_txt('.ret-dos'), suma:_txt('#ret-suma2'), est:_txt('.ret-cob-suma') }));
  await ev(()=>{ abrirRetiros(); }); await page.selectOption('#ret-entrega','Carola Chavez');
  await tildar('a1'); let r=await v(); chk('1. al tildar uno, el monto se llena solo', r.tot==='600' && r.tipo==='Facturado', r);
  await tildar('a2'); r=await v(); chk('2. con uno de cada uno: dos recibos, 600 facturado y 790 no facturado', r.tot==='1390' && r.tipo==='Ambos' && r.f==='600' && /790,00/.test(r.r), r);
  await tildar('a3'); await tildar('a4'); r=await v(); chk('3. ⚠️ lo facturado sigue a lo tildado (antes quedaba clavado en lo primero)', r.tot==='3170' && r.f==='1510' && /1\.660,00/.test(r.r), r);
  chk('4. cada cuadro nombra a sus clientes y abajo está la suma', /Facturado.*MARCOS SUÁREZ.*DIEGO PEÑA.*No facturado.*ELENA ROJAS.*PAOLA VACA/.test(r.caja) && /3\.170,00 = facturado Bs 1\.510,00 \+ no facturado Bs 1\.660,00/.test(r.suma) && /✅/.test(r.est), r);
  if(process.env.FOTO){ await page.locator('#ret-cobros').scrollIntoViewIfNeeded(); await page.locator('#ret-form').screenshot({ path:process.env.FOTO }); }
  await tildar('a4'); r=await v(); chk('5. al destildar baja todo', r.tot==='2260' && r.f==='600' && /1\.660,00/.test(r.r), r);
  await tildar('a4'); await page.fill('#ret-monto-f','1500'); r=await v(); chk('6. lo facturado escrito a mano se respeta y dice la diferencia de los dos lados', r.f==='1500' && /1\.670,00/.test(r.r) && /sobran Bs 10,00/.test(r.caja) && /faltan Bs 10,00/.test(r.caja), r);
  await page.fill('#ret-monto','3000'); await tildar('a2'); r=await v(); chk('7. el monto escrito a mano no se pisa al tildar', r.tot==='3000' && /faltan/.test(r.est), r);
  await page.click('.ret-usar'); r=await v(); chk('8. «Poner … como monto» usa lo tildado', r.tot==='2380' && r.f==='1510' && /870,00/.test(r.r) && /✅/.test(r.est), r);
  await tildar('a2'); await ev(async()=>{ window._g=[]; }); await page.fill('#ret-nota-nueva','901'); await page.fill('#ret-nota-nueva-r','902');
  await ev(()=>{ RET_FORM.fotos=['FOTO1']; }); await ev(async()=>{ guardarRetiroForm(); await new Promise(x=>setTimeout(x,300)); });
  const g=await ev(()=>_g.map(x=>{ var y=retiroDe(x); return [y.tipo,y.monto,(y.notas||[]).join(),(y.tick||[]).map(t=>t.id).join()]; })); chk('9. guarda DOS retiros: 1.510 facturado con sus dos ventas y 1.660 no facturado con las suyas', JSON.stringify(g)===JSON.stringify([['Facturado',1510,'901','a1,a4'],['No facturado',1660,'902','a2,a3']]), g);
  await ev(()=>{ abrirRetiros(); }); await page.selectOption('#ret-entrega','Carola Chavez'); await ev(()=>{ RETIROS=[]; EFE_MEMO=null; retCobrosPintar(); }); await page.fill('#ret-monto','1390'); r=await v(); chk('10. poniendo el monto primero, se tildan solos como siempre', r.tipo==='Ambos' && r.f==='600' && /✅/.test(r.est), r);
  await page.selectOption('#ret-entrega','Isabel Robledo'); r=await v(); chk('11. cambiar de persona no borra un monto escrito', r.tot==='1390', r);
  if(process.env.NUEVO){ r=await ev(()=>{ abrirRetiros(); return { b:_txt('#r2-ir'), f:_txt('#r2-falta'), vac:_txt('#ret-cobros'), ab:document.querySelector('.r2-tipo').open }; });
    chk('N1. vacío: dice qué falta y no abre «Cambiar»', /Registrar retiro/.test(r.b) && /quién entrega/.test(r.f) && /Elegí primero/.test(r.vac) && !r.ab, r);
    await page.selectOption('#ret-entrega','Carola Chavez'); await page.click('.r2-todos'); r=await ev(()=>({ b:_txt('#r2-ir'), t:document.querySelector('.r2-todos').textContent, ab:document.querySelector('.r2-tipo').open }));
    chk('N2. «Tildar todos» y el botón dice el total', /3\.170,00/.test(r.b) && r.t==='Destildar todos' && !r.ab, r);
    await page.fill('#ret-nota-nueva','1'); await page.fill('#ret-nota-nueva-r','2'); await ev(()=>{ retLeerForm(); RET_FORM.fotos=['X']; ret2Pie(); }); r=await ev(()=>_txt('#r2-falta')); chk('N3. con todo cargado dice que está listo', /Todo listo/.test(r), r);
    if(process.env.FOTO2){ await ev(()=>{ RETIROS=[]; [['FERNANDO PEINADO','Facturado',1250],['Carola Chavez','No facturado',860]].forEach(function(a,i){ RETIROS.push(filaDeRetiro({ id:'__ret_'+i+'__', fecha:'2026-11-1'+i, entrega:a[0], retira:'Eduardo Añez', monto:a[2], notas:['88'+i], tipo:a[1], fotos:[], obs:'', tick:[] })); }); abrirRetiros(); }); await page.selectOption('#ret-entrega','Carola Chavez'); await page.screenshot({ path:process.env.FOTO2, fullPage:false }); } }
  chk('12. sin errores de página', !errores.length, errores);
  console.log('\n'+PASS+' bien · '+FAIL+' mal'); await browser.close(); process.exit(FAIL?1:0);
})();
