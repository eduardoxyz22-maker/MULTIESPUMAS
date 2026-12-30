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
  const pr=await ev(()=>[].map.call(document.querySelectorAll('.r2-co'),e=>e.innerText.replace(/\s+/g,' ').trim())); chk('4b. cada cobro va en pocas letras: cliente, producto principal, cuántos más y lo cobrado', /MARCOS SUÁREZ Colchón Titanio Ice 160×190 Ver/i.test(pr[0]) && /PAOLA VACA Colchón Sueña Premier Deluxe 140×190 ＋1 más .*pagó una parte Bs 870,00/i.test(pr[3]) && !/1\.110,00/.test(pr.join()), pr);
  const pop=()=>ev(()=>{ var e=document.getElementById('r2-pop'); if(!e || e.hidden) return null; var b=e.getBoundingClientRect(); return { t:e.innerText.replace(/\s+/g,' ').trim(), dentro:b.left>=0 && b.right<=innerWidth+1 && b.top>=0 && b.bottom<=innerHeight+1 }; });
  const f3=page.locator('.r2-co').nth(3); await f3.scrollIntoViewIfNeeded(); const tot0=(await v()).tot;
  if((process.env.ANCHO||1366)>700){ await f3.hover(); await page.waitForTimeout(350); const a=await pop(); chk('4c. al pasar el mouse sale el detalle con todos los productos y precios', a && a.dentro && /Premier Deluxe 140×190 Bs 1\.475,00 Somier.*Bs 1\.110,00 Total de la venta Bs 2\.585,00 Cobró en efectivo Bs 870,00 Le falta pagar al cliente Bs 1\.715,00/i.test(a.t), a);
    if(process.env.FOTO3) await page.screenshot({ path:process.env.FOTO3 }); await page.mouse.move(3,3); await page.waitForTimeout(120); chk('4d. al sacar el mouse se va', (await pop())===null, await pop()); }
  await f3.locator('.r2-mas').click(); await page.waitForTimeout(400); const b=await pop(); chk('4e. tocando «＋1 más» queda abierto y no destilda', b && b.dentro && /✕/.test(b.t) && /1\.110,00/.test(b.t) && (await v()).tot===tot0, [b,(await v()).tot]);
  if(process.env.FOTO4) await page.screenshot({ path:process.env.FOTO4 });
  await page.keyboard.press('Escape'); chk('4f. Escape cierra solo la ventanita', (await pop())===null && await ev(()=>!!document.getElementById('ret-form')), 0);
  chk('5. dice cuánto tiene en la mano y desde cuándo', /3\.170,00 en la mano · 4 cobros, el más viejo de hace 3 días/.test(r.tiene), r);
  if(process.env.FOTO){ await page.locator('#ret-form').screenshot({ path:process.env.FOTO }); }
  await tildar('a3'); r=await v(); chk('6. al destildar baja el total y avisa lo que queda sin entregar', r.tot==='2300' && /quedan Bs 870,00 sin entregar, de 1 cliente/.test(r.est), r);
  if(process.env.FOTO2){ await page.locator('#ret-form').screenshot({ path:process.env.FOTO2 }); }
  await tildar('a2'); r=await v(); chk('7. solo con factura: un recibo facturado', r.tot==='1510' && /^Facturado Bs 1\.510,00/.test(r.caja) && !/No facturado/.test(r.caja), r);
  await page.click('.r2-todos'); r=await v(); chk('8. «Tildar todos»', r.tot==='3170', r);
  await page.fill('#ret-nota-nueva','901'); await page.fill('#ret-nota-nueva-r','902'); const f0=await v(); chk('P1. dos recibos piden dos fotos, cada una en su recuadro', /la foto del facturado · la foto del no facturado/.test(f0.falta) && await ev(()=>[].map.call(document.querySelectorAll('.r2-foto'),e=>e.closest('.ret-lado').className.replace('ret-lado ','')+':'+e.querySelector('.lb').innerText.trim()).join('|'))==='f:📷 Foto del recibo facturado|r:📷 Foto del recibo no facturado', f0.falta);
  await ev(()=>{ window._n=0; window._bor=[]; window.fotoCronometro=()=>new Promise(k=>setTimeout(()=>k('data:x'),120)); window.subirFoto=()=>Promise.resolve({ ok:true, fotoId:'FOTO'+(++_n) }); window.apiBorrarFoto=f=>{ _bor.push(f); return Promise.resolve({ok:true}); }; HTMLInputElement.prototype.click=function(){ if(this.id==='ret-foto-input') window._lado=this.dataset.lado; }; });
  const sube=async (lado,n)=>{ await page.locator('.r2-foto[data-lado="'+lado+'"] .btn').first().click(); return ev(async()=>{ const i=document.getElementById('ret-foto-input'); const p=onRetFotoElegida({ target:{ files:[{name:'a.jpg'}], dataset:{ lado:i.dataset.lado } } }); const m=[].map.call(document.querySelectorAll('.r2-sube'),e=>e.innerText).join('|'); await p; await new Promise(k=>setTimeout(k,60)); return m; }); };
  const s1=await sube('R'); const m1=await ev(()=>[RET_FORM.fotos.join(),RET_FORM.fotosR.join()]); const m1f=await v(); chk('P2. la del no facturado queda del lado no facturado, y sigue faltando la otra', m1.join('|')==='|FOTO1' && /Subiendo la foto/.test(s1) && /la foto del facturado/.test(m1f.falta) && !/no facturado/.test(m1f.falta), [s1,m1,m1f.falta]);
  await sube(''); chk('P3. la del facturado, del suyo; lo escrito en los N° no se pierde', (await ev(()=>[RET_FORM.fotos.join(),RET_FORM.fotosR.join(),document.getElementById('ret-nota-nueva').value,document.getElementById('ret-nota-nueva-r').value])).join('|')==='FOTO2|FOTO1|901|902', 0);
  if(process.env.FOTO5) await page.locator('#ret-form').screenshot({ path:process.env.FOTO5 });
  const u1=await ev(()=>{ const R=RET_FORM, o=R.tipo; R.tipo='Facturado'; const a=retFotosLado(R,'').join(); R.tipo=o; const c=[R.fotos,R.fotosR,R.retira]; R.fotosR=[]; const b=retFotosLado(R,'R').join(); R.retira=RET_DEPOSITO; const d=retFotosLado(R,'R').join(); R.retira=c[2]; RIA.res.FOTO2={ L:[{n:'902',m:1660}] }; const e=retFotosLado(R,'R').join(); delete RIA.res.FOTO2; R.fotosR=c[1]; return [a,b,d,e]; });
  chk('P4. un solo recibo junta las dos; un solo depósito vale para los dos; y la foto donde se ven los dos recibos también', JSON.stringify(u1)==='["FOTO2,FOTO1","","FOTO2","FOTO2"]', u1);
  chk('P5. los tildes llevan el color de su grupo aunque el tema del mes los pinte', await ev(()=>{ document.documentElement.classList.add('v-barras','tema-black-friday'); const c=[].map.call(document.querySelectorAll('.r2-co input'),e=>getComputedStyle(e).accentColor); document.documentElement.classList.remove('tema-black-friday'); return new Set(c).size===2; }), 0);
   r=await v(); chk('9. con todo cargado: listo', /Todo listo/.test(r.falta) && r.listo==='true,true,true', r);
  await ev(async()=>{ window._g=[]; guardarRetiroForm(); await new Promise(x=>setTimeout(x,300)); });
  const g=await ev(()=>_g.map(x=>{ var y=retiroDe(x); return [y.tipo,y.monto,(y.notas||[]).join(),(y.tick||[]).map(t=>t.id).sort().join(),compsArr(y.fotos).join()]; })); chk('10. guarda los dos retiros exactos', JSON.stringify(g)===JSON.stringify([['Facturado',1510,'901','a1,a4','FOTO2'],['No facturado',1660,'902','a2,a3','FOTO1']]), g);
  await ev(()=>{ abrirRetiros(); }); await page.selectOption('#ret-entrega','Carola Chavez'); r=await v(); chk('11. ya entregado todo: no hay nada que tildar', r.tot==='' && /no tiene efectivo por entregar/.test(await ev(()=>_txt('#ret-cobros'))), r);
  await ev(()=>{ RETIROS=[]; EFE_MEMO=null; UNLOCKED=true; abrirRetiros(); }); await page.selectOption('#ret-entrega','Carola Chavez'); r=await v(); chk('12. con la contraseña el monto se puede escribir', r.tipoM==='text' && r.tot==='3170', r);
  await page.fill('#ret-monto','1390'); r=await v(); chk('13. y al escribirlo se tildan los que dan justo', /600,00/.test(r.grupos[0]) && /790,00/.test(r.grupos[1]) && r.tot==='1390', r);
  await ev(()=>{ UNLOCKED=false; EFE_MEMO=null; cxRetiro('Carola Chavez', 999); }); r=await v(); chk('14. desde la ficha del efectivo entra con lo que de verdad tiene', r.tot==='3170', r);
  await page.selectOption('#ret-entrega','Isabel Robledo'); r=await v(); chk('15. otra persona empieza de cero', r.tot==='', r);
  /* lo que encontró Fable (30/12) */
  await ev(()=>{ UNLOCKED=true; EFE_MEMO=null; abrirRetiros(); }); await page.selectOption('#ret-entrega','Carola Chavez'); await page.fill('#ret-monto','1000'); const u=await ev(()=>_txt('.ret-usar')); await page.click('.ret-usar'); r=await v(); chk('F1. «Usar Bs X» pone X', /1\.390,00/.test(u) && r.tot==='1390' && /600,00/.test(r.grupos[0]) && /790,00/.test(r.grupos[1]), [u,r]);
  await ev(()=>{ UNLOCKED=false; window._g=[]; RETIROS=[filaDeRetiro({ id:'__ret_x__', fecha:'2026-11-12', entrega:'Carola Chavez', retira:'Eduardo Añez', monto:600, notas:['77'], tipo:'Facturado', fotos:['F'], obs:'', tick:[{id:'a1',f:'2026-11-09',m:600}] })]; EFE_MEMO=null; abrirRetiros(); editarRetiro('__ret_x__'); });
  await page.selectOption('#ret-entrega','Isabel Robledo'); r=await ev(async()=>{ window.avisoVentana=t=>{ window._av=t; }; guardarRetiroForm(); await new Promise(x=>setTimeout(x,200)); return { n:_g.length, av:window._av }; }); chk('F2. corregir uno viejo y cambiar la persona no guarda plata que no cobró', r.n===0 && /suma Bs 0,00/.test(r.av||''), r);
  r=await ev(async()=>{ EFE_MEMO=null; abrirRetiros(); editarRetiro('__ret_x__'); guardarRetiroForm(); await new Promise(x=>setTimeout(x,300)); return _g.map(x=>retiroDe(x).monto); }); chk('F2b. corregirlo sin tocar la plata lo deja igual', JSON.stringify(r)==='[600]', r);
  await ev(()=>{ RETIROS=[]; EFE_MEMO=null; window._g=[]; window._av=''; abrirRetiros(); }); await page.selectOption('#ret-entrega','Carola Chavez'); await page.fill('#ret-nota-nueva','901'); await page.fill('#ret-nota-nueva-r','902');
  r=await ev(async()=>{ RET_FORM.fotos=['F']; document.getElementById('ret-monto').value='5000'; guardarRetiroForm(); await new Promise(x=>setTimeout(x,250)); return { m:_g.map(x=>retiroDe(x).monto), av:window._av }; }); chk('F8. con dos recibos tampoco se guarda más de lo tildado', !r.m.length || JSON.stringify(r.m)==='[1510,1660]', r);
  /* 🧾 (30/12) Carola, venta de Heaven sin nada anotado: con factura en la ficha y en el retiro */
  r=await ev(()=>{ RETIROS=[]; EFE_MEMO=null; const p=STATE.find(x=>x.id==='a3'); p.productos.forEach(q=>{ delete q.fdoc; delete q.fdocn; }); p.nit=''; const o={ c:efeDocDe(p), r:docEfeDe(p) }; abrirRetiros(); return o; }); await page.selectOption('#ret-entrega','Carola Chavez'); const h=await v();
  chk('17. Heaven sin factura anotada va en FACTURADO, y lo dice', r.c==='F' && r.r==='F' && /Con factura Bs 2\.380,00/.test(h.grupos[0]) && /falta anotar el N° de factura/.test(await ev(()=>_txt('#ret-cobros'))), [r,h.grupos]);
  const antes18=(await v()).tot; for(const k of ['a1','a2','a4']) await tildar(k); const dsp18=(await v()).tot;
  r=await ev(async()=>{ retSetTipo('No facturado'); const rojo=document.querySelectorAll('.ret-cob-cruz').length, cr=retCruzados(RET_FORM).length, g=[].map.call(document.querySelectorAll('.r2-gru.x h5'),e=>e.innerText).join(); STATE.find(x=>x.id==='a3').nit='1234567'; const con=retCruzados(RET_FORM).length; STATE.find(x=>x.id==='a3').nit=''; UNLOCKED=false; return { tipo:RET_FORM.tipo, rojo, cr, g, con }; });
  chk('18. el 1 de cada 100: Heaven sin NIT marcado «No facturado» a mano no se discute; con NIT, sí avisa', r.tipo==='No facturado' && r.rojo===0 && r.cr===0 && /870,00/.test(r.g) && r.con===1, [antes18,dsp18,r]);
  await ev(()=>{ UNLOCKED=true; EFE_MEMO=null; abrirRetiros(); }); await page.selectOption('#ret-entrega','Carola Chavez'); const w0=(await v()).tot; await tildar('a1'); const w1=(await v()).tot; await tildar('a4'); const w2=(await v()).tot; await tildar('a1'); const w3=(await v()).tot; await ev(()=>{ UNLOCKED=false; });
  chk('19. con la contraseña, tildar y destildar también mueve el total', [w0,w1,w2,w3].join()==='3170,2570,1660,2260', [w0,w1,w2,w3]);
  chk('16. sin errores de página', !errores.length, errores);
  console.log('\n'+PASS+' bien · '+FAIL+' mal'); await browser.close(); process.exit(FAIL?1:0);
})();
