/* 💵✨ (30/12) La pantalla nueva del retiro: tres pasos, el monto sale de los cobros (dueño: «a mano no pueden anotar monto»), verde lo facturado y violeta lo no
   facturado. Datos SINTÉTICOS. */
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
[[['COLCHON TITANIO ICE','160x190','CH1201',1,600]],[['COLCHON SOFT','140x190','',1,790]],[['COLCHON SUEÑA PREMIER DELUXE','140x190','CS1029',1,1475],['SOMIER BAHIA','140x190','CH1506',1,1110]],[['ALMOHADA','50x70','CD1403',2,455]]].forEach((q,i)=>{ const d=L[i].productos[0]; L[i].productos=q.map(a=>({ desc:a[0], medida:a[1], codigo:a[2], cant:a[3], precio:a[4], fdoc:d.fdoc, fdocn:d.fdocn })); const t=q.reduce((a,b)=>a+b[3]*b[4],0), m=[600,790,870,910][i]; L[i].saldo=t-m; L[i].pagado=t===m; });

(async () => {
  const browser = await chromium.launch({ executablePath:'/opt/pw-browsers/chromium-1194/chrome-linux/chrome', args:['--no-sandbox'] });
  const ctx = await browser.newContext({ viewport:{ width:+(process.env.ANCHO||1280), height:+(process.env.ALTO||900) }, deviceScaleFactor:+(process.env.DPR||1), timezoneId:'America/La_Paz' });
  const page = await ctx.newPage();
  const errores=[]; page.on('pageerror', e => errores.push(e.message)); let ACEPTAR=true; page.on('dialog', d => ACEPTAR ? d.accept() : d.dismiss());
  await ctx.route(/^https?:\/\//, r => r.abort());
  await page.addInitScript(()=>{ window.RET2_PRUEBA=1; window.FOTO_PRUEBA=1; });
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
  const v=()=>ev(()=>({ tot:document.getElementById('ret-monto').value, tipoM:document.getElementById('ret-monto').type, num:_txt('#r2-num'), caja:_txt('.ret-dos'), suma:_txt('#ret-suma2'), est:_txt('#r2-est'), grupos:[].map.call(document.querySelectorAll('.r2-gru h5'),e=>e.innerText.replace(/\s+/g,' ').trim()), tiene:_txt('#r2-tiene'), boton:_txt('#r2-ir'), falta:_txt('#r2-falta'), listo:[1,2,3].map(n=>!document.querySelector('#r2-p'+n+' .r2-li').hidden).join() }));
  await ev(()=>{ abrirRetiros(); }); let r=await v(); chk('1. vacío: dice qué falta', /quién entrega/.test(r.falta) && !r.grupos.length, r);
  await page.selectOption('#ret-entrega','Carola Chavez'); r=await v();
  chk('2. al elegir la persona van todos tildados y el total sale solo', r.tot==='3170' && /3\.170,00/.test(r.num) && /3\.170,00/.test(r.boton) && /todo lo que cobró/.test(r.est) && r.listo==='true,true,false', r);
  chk('3. ⚠️ sin la contraseña no hay dónde escribir el monto ni lo facturado', r.tipoM==='hidden' && await ev(()=>document.getElementById('ret-monto-f').type)==='hidden', r);
  chk('4. separado: con factura 1.510 y con remisión 1.660, en la lista y en los recibos', /Con factura Bs 1\.510,00/.test(r.grupos[0]) && /Con nota de remisión Bs 1\.660,00/.test(r.grupos[1]) && /Facturado Bs 1\.510,00 MARCOS SUÁREZ.*DIEGO PEÑA.*No facturado.*1\.660,00 ELENA ROJAS.*PAOLA VACA/.test(r.caja), r);
  const pr=await ev(()=>[].map.call(document.querySelectorAll('.r2-co'),e=>e.innerText.replace(/\s+/g,' ').trim())); chk('4b. cada cobro dice qué vendió y el precio de la venta', /Titanio Ice 160×190 Bs 600,00/i.test(pr[0]) && /venta completa/.test(pr[0]) && /2 × Almohada 50×70 Bs 910,00/i.test(pr[1]) && /Premier Deluxe 140×190 Bs 1\.475,00 Somier.*Bs 1\.110,00/i.test(pr[3]) && /de una venta de Bs 2\.585,00/.test(pr[3]), pr);
  chk('5. dice cuánto tiene en la mano y desde cuándo', /3\.170,00 en la mano · 4 cobros, el más viejo de hace 3 días/.test(r.tiene), r);
  if(process.env.FOTO){ await page.locator('#ret-form').screenshot({ path:process.env.FOTO }); }
  await tildar('a3'); r=await v(); chk('6. al destildar baja el total y avisa lo que queda sin entregar', r.tot==='2300' && /quedan Bs 870,00 sin entregar, de 1 cliente/.test(r.est), r);
  if(process.env.FOTO2){ await page.locator('#ret-form').screenshot({ path:process.env.FOTO2 }); }
  await tildar('a2'); r=await v(); chk('7. solo con factura: un recibo facturado', r.tot==='1510' && /^Facturado Bs 1\.510,00/.test(r.caja) && !/No facturado/.test(r.caja), r);
  await page.click('.r2-todos'); r=await v(); chk('8. «Tildar todos»', r.tot==='3170', r);
  await page.fill('#ret-nota-nueva','901'); await page.fill('#ret-nota-nueva-r','902'); await ev(()=>{ RET_FORM.fotos=['FOTO1']; ret2Pie(); }); r=await v(); chk('9. con todo cargado: listo', /Todo listo/.test(r.falta) && r.listo==='true,true,true', r);
  await ev(async()=>{ window._g=[]; guardarRetiroForm(); await new Promise(x=>setTimeout(x,300)); });
  const g=await ev(()=>_g.map(x=>{ var y=retiroDe(x); return [y.tipo,y.monto,(y.notas||[]).join(),(y.tick||[]).map(t=>t.id).sort().join()]; })); chk('10. guarda los dos retiros exactos', JSON.stringify(g)===JSON.stringify([['Facturado',1510,'901','a1,a4'],['No facturado',1660,'902','a2,a3']]), g);
  await ev(()=>{ abrirRetiros(); }); await page.selectOption('#ret-entrega','Carola Chavez'); r=await v(); chk('11. ya entregado todo: no hay nada que tildar', r.tot==='' && /no tiene efectivo por entregar/.test(await ev(()=>_txt('#ret-cobros'))), r);
  await ev(()=>{ RETIROS=[]; EFE_MEMO=null; UNLOCKED=true; abrirRetiros(); }); await page.selectOption('#ret-entrega','Carola Chavez'); r=await v(); chk('12. con la contraseña el monto se puede escribir', r.tipoM==='text' && r.tot==='3170', r);
  await page.fill('#ret-monto','1390'); r=await v(); chk('13. y al escribirlo se tildan los que dan justo', /600,00/.test(r.grupos[0]) && /790,00/.test(r.grupos[1]) && r.tot==='1390', r);
  await ev(()=>{ UNLOCKED=false; EFE_MEMO=null; cxRetiro('Carola Chavez', 999); }); r=await v(); chk('14. desde la ficha del efectivo entra con lo que de verdad tiene', r.tot==='3170', r);
  await page.selectOption('#ret-entrega','Isabel Robledo'); r=await v(); chk('15. otra persona empieza de cero', r.tot==='', r);
  chk('16. sin errores de página', !errores.length, errores);
  console.log('\n'+PASS+' bien · '+FAIL+' mal'); await browser.close(); process.exit(FAIL?1:0);
})();
