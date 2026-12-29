/* 📋✨ (29/12) Contabilidad → Ventas con el diseño 23 (`ventas23/`) y la vendedora fija en su nombre. Datos inventados, reloj clavado.
   Correr: TZ=America/La_Paz NODE_PATH=... HTTPS_PROXY=http://127.0.0.1:9 node tests/test_ventas23.js */
const pw=require('playwright'), path=require('path');
const PAG=path.resolve(process.env.PEDIDOS||path.join(__dirname,'..','pedidos.html'));
let ok=0, mal=0; const T=(c,n,x)=>{ if(c){ ok++; console.log('  ok  '+n); } else { mal++; console.log('  MAL '+n+(x!==undefined?' → '+JSON.stringify(x):'')); } };
const ts=(d,h)=>Date.parse(d+'T'+(h||'10:00')+':00-04:00');
const V=(id,v,cli,d,bs,o)=>Object.assign({ id, vendedor:v, cliente:cli, oc:'12-'+id.slice(1), nota:'9'+id.slice(1), fecha:'2026-12-28', turno:'AM', zona:'Norte', direccion:'Calle 1', maps:'', celular:'70000'+id.slice(1), productos:[{desc:'COLCHON TITANIO ICE',medida:'160x190',codigo:'CH1201',cant:1,precio:bs}], pagado:true, saldo:0, acuenta:0, metodoPago:'~QR BISA '+bs+' @'+d+' #'+id.slice(1), entregado:true, ts:ts(d), rev:1, facturarA:'', nit:'', observaciones:'', estado:'', fotos:[] }, o||{});
const FIX=[ V('p101','Isabel Robledo','Clara Prado','2026-12-02',5000), V('p102','Isabel Robledo','Elena Roca','2026-12-10',3000,{pagado:false,saldo:1800,acuenta:1200,metodoPago:'~QR BISA 1200 @2026-12-10 #102'}),
  V('p103','Isabel Robledo','Tito Vaca','2026-12-10',2500.5), V('p104','Maria Flores','Rosa Lima','2026-12-15',4100), V('p105','Mauricio Merida','Luis Soto','2026-12-20',900), V('p106','Isabel Robledo','Nora Paz','2026-11-20',700,{fecha:'2026-11-22'}),
  V('p107','Eduardo Añez','MULTICENTER','2026-12-12',8000) ];
const FL={ VTA23_PRUEBA:1, CX_TOP_PRUEBA:1, TBL_PRUEBA:1 };
(async()=>{
  const b=await pw.chromium.launch();
  const abrir=async(o)=>{ o=o||{}; const c=await b.newContext({ viewport:{ width:o.w||1366, height:o.h||800 }, reducedMotion:o.quieto?'reduce':'no-preference' }); const p=await c.newPage(); p.er=[]; p.on('pageerror',e=>p.er.push(e.message));
    await p.clock.setFixedTime(new Date('2026-12-29T11:00:00-04:00')); await p.route(/^https:\/\//,r=>r.abort()); if(o.sinArchivo) await p.route(/ventas23\.js/,r=>r.abort());
    await p.addInitScript(o=>{ Object.assign(window,o.fl); if(o.soy){ window.QUIEN_PRUEBA=1; sessionStorage.setItem('me_quien_ok',o.soy); if(o.rol) localStorage.setItem('me_quien_rol',o.rol); else localStorage.setItem('me_mis_vendedor',o.soy); } },{ fl:Object.assign({},FL,o.fl||{}), soy:o.soy, rol:o.rol });
    await p.goto('file://'+PAG); await p.waitForTimeout(500);
    await p.evaluate(({F,clave})=>{ CARGA_GEN++; clearTimeout(CARGA_TIMER); CARGA_ESTADO='ok'; window.apiList=()=>Promise.resolve(JSON.parse(JSON.stringify(F))); STATE=JSON.parse(JSON.stringify(F)); ULTIMO_REFRESCO=Date.now(); if(clave) UNLOCKED=true; mostrarBotonesTodos(); llenarSelectContaVendedor(); showView('conta'); },{F:FIX,clave:!!o.clave});
    await p.waitForFunction(()=>window.V23 && document.querySelector('#v23-cab h4'),null,{timeout:6000}).catch(()=>{}); await p.waitForTimeout(150); return p; };
  const top=p=>p.evaluate(()=>document.getElementById('cx-top').innerText);

  console.log('1. La vendedora que entró ve solo lo suyo');
  let p=await abrir({ soy:'Isabel Robledo' });
  let r=await p.evaluate(()=>{ const s=document.getElementById('cta-vendedor'); return { v:s.value, n:s.options.length, dis:s.disabled, h:document.querySelector('#v23-cab h4').innerText, html:document.getElementById('cta-pane-ventas').innerText }; });
  T(r.v==='Isabel Robledo' && r.n===1 && r.dis,'1a el desplegable tiene solo su nombre, sin «Todos»',r);
  T(/^Mis ventas\s*3$/.test(r.h),'1b «Mis ventas» y las 3 de diciembre',r.h);
  T(!/Maria Flores|Mauricio Merida|Rosa Lima|Luis Soto/.test(r.html),'1c ni un nombre ni una venta de los demás');
  await p.evaluate(()=>{ document.getElementById('cta-vendedor').value=''; renderConta(); });
  T(await p.evaluate(()=>document.getElementById('cta-vendedor').value)==='Isabel Robledo','1d si algo vacía el filtro, vuelve a su nombre');
  await p.evaluate(()=>{ segSet('cta-tab','mayor'); setContaTab('mayor'); segSet('cta-tab','ventas'); setContaTab('ventas'); });
  T(await p.evaluate(()=>contaLista().every(x=>x.vendedor==='Isabel Robledo') && contaLista().length===3),'1e ir a Mayoristas y volver no abre lo de todos');
  r=await p.evaluate(()=>{ cbzAbrir(); return { t:document.getElementById('cbz').innerText, sel:!!document.getElementById('cbz-vend'), v:CBZ.vend }; });
  T(!r.sel && r.v==='Isabel Robledo' && !/Maria Flores/.test(r.t),'1f Cobranza: también fija, sin selector',r.v);
  await p.evaluate(()=>{ closeModal(); UNLOCKED=true; mostrarBotonesTodos(); });
  r=await p.evaluate(()=>{ const s=document.getElementById('cta-vendedor'); return [s.disabled,s.options[0].text,s.options.length>5]; });
  T(!r[0] && r[1]==='Todos' && r[2],'1g con la contraseña de Administración vuelve «Todos»',r);
  await p.evaluate(()=>{ document.getElementById('cta-vendedor').value=''; renderConta(); UNLOCKED=false; mostrarBotonesTodos(); });
  T(await p.evaluate(()=>document.getElementById('cta-vendedor').value==='Isabel Robledo' && contaLista().length===3),'1h al cerrar Administración queda otra vez en su nombre');
  r=await p.evaluate(()=>{ quienPassPedir=function(){}; quienElegir('Maria Flores'); const a=[document.getElementById('cta-vendedor').value,contaLista().length]; quienElegir('','conta'); const s=document.getElementById('cta-vendedor'); return a.concat([s.value,s.options.length>5,contaLista().length]); });
  T(r[0]==='Maria Flores' && r[1]===1,'1i «¿No sos…?» con otro nombre: pasa a ese',r); T(r[2]==='' && r[3] && r[4]===5,'1j entrar como Contabilidad: todos',r);
  T(!p.er.length,'1k sin errores',p.er); await p.context().close();
  p=await abrir({ soy:'Eduardo Añez' }); T(await p.evaluate(()=>!document.getElementById('cta-vendedor').disabled && document.getElementById('cta-vendedor').options[0].text==='Todos'),'1l Eduardo no queda fijo'); await p.context().close();
  p=await abrir({ soy:'logistica', rol:'logistica' }); T(await p.evaluate(()=>!document.getElementById('cta-vendedor').disabled),'1m Logística no queda fija'); await p.context().close();

  p=await abrir({ soy:'Isabel Robledo' });
  r=await p.evaluate(()=>{ sessionStorage.removeItem('me_quien_ok'); renderConta(); return [document.getElementById('cta-vendedor').value, contaLista().length]; });
  T(r[0]==='Isabel Robledo' && r[1]===3,'1n sin decir quién es, vale el último nombre del aparato y nunca todos',r); await p.context().close();

  console.log('2. Los números y los botones');
  p=await abrir({ clave:1 }); let t=await top(p);
  T(/15\.500,50/.test(t) && /13\.700,50/.test(t) && /1\.800/.test(t),'2a vendido, cobrado y falta del equipo',t.slice(0,400));
  T(/88,4/.test(t),'2b el anillo: 88,4 %'); T(/Todo el equipo/.test(t) && /Heaven/.test(t) && /Sueña/.test(t),'2c con todos, un renglón por marca');
  T(/Cobrar Bs 1\.800/.test(t) && /Elena Roca · Nota 9102 · OC 12-102/.test(t) && /Abrir nota/.test(t),'2d un solo saldo: dice de quién es y abre la nota');
  await p.evaluate(()=>[...document.querySelectorAll('.v23-t')].find(b=>/Cobrar/.test(b.innerText)).click());
  T(await p.evaluate(()=>document.getElementById('modal').classList.contains('on') && /Elena Roca/.test(document.getElementById('modal-box').innerText)),'2e y la abre'); await p.evaluate(()=>closeModal());
  T(await p.evaluate(()=>!/Ventas por día/.test(document.getElementById('cx-top').innerText)),'2f sin el gráfico de ventas por día (dueño, 29/12: «no le veo utilidad»)');
  await p.evaluate(()=>V23.cobros()); t=await p.evaluate(()=>document.getElementById('modal-box').innerText);
  T(/13\.700,50/.test(t) && /QR BISA/.test(t) && !/Sin detalle/.test(t),'2i «Cómo pagaron» suma lo cobrado',t.slice(0,300)); await p.evaluate(()=>V23.metodo('QR BISA'));
  T(await p.evaluate(()=>CX_FILTRO && CX_FILTRO.v==='QR BISA' && !document.getElementById('modal').classList.contains('on')),'2j tocar un método filtra la lista'); await p.evaluate(()=>cxFiltro(null));
  t=await p.evaluate(()=>[...document.querySelectorAll('.v23-bot>button')].map(b=>{ const c=b.cloneNode(true); c.querySelectorAll('.v23-emj').forEach(e=>e.remove()); return c.textContent.trim(); })); T(JSON.stringify(t)==='["Venta de tienda","Retiro de efectivo","Cierre del mes","Comprobantes","Más acciones"]' && await p.evaluate(()=>document.querySelector('.v23-bot>button').classList.contains('v23-b0') && [...document.querySelectorAll('.v23-bot>button:not(.v23-bm)')].every(b=>b.querySelector('.v23-emj'))),'2j-b los que más usan, en el orden del dueño',t);
  await p.evaluate(()=>V23.acciones()); t=await p.evaluate(()=>document.querySelector('.v23-bot').innerText);
  T(['Venta de tienda','Retiro de efectivo','Cobranza','Excel','Cierre del mes','Recargos por vendedor','Productos del mes','Comprobantes','Comparar con el TR4'].every(x=>t.includes(x)),'2k están todos los botones',t);
  r=await p.evaluate(()=>{ const O=cxHacerDatos; cxHacerDatos=function(){ const I=O.apply(null,arguments); I.unshift({sev:'r',ic:'🆕',n:7,t:'Un aviso que todavía no existe',s:'x',b:'Ver',fn:"toast('x')"}); return I; }; renderConta(); const h=document.querySelector('.v23-ts').innerText; cxHacerDatos=O; renderConta(); return h; });
  T(/Un aviso que todavía no existe/.test(r),'2l un aviso nuevo del panel sale igual');

  console.log('3. La lista');
  T(await p.evaluate(()=>V23.forma()==='simple' && document.querySelectorAll('#tbl-conta tr').length===0),'3a en la compu arranca simple y la tabla no se dibuja de gusto');
  await p.evaluate(()=>V23.ver('tabla')); r=await p.evaluate(()=>[document.querySelectorAll('#tbl-conta thead th').length, document.querySelectorAll('#tbl-conta tbody tr').length, document.getElementById('v23-lista').hidden]);
  T(r[0]===14 && r[1]===5 && r[2],'3b «14 columnas» es la tabla de siempre',r);
  await p.evaluate(()=>V23.ver('fichas')); T(await p.evaluate(()=>document.querySelectorAll('.v23-f').length)===5,'3c fichas'); await p.evaluate(()=>V23.ver('simple'));
  await p.evaluate(()=>ctaSort('tot')); T(await p.evaluate(()=>/Luis Soto/.test(document.querySelector('#v23-lista .v23-r').innerText)),'3d ordenar por importe'); await p.evaluate(()=>tblQuitarOrden('conta'));
  r=await p.evaluate(()=>{ const a=document.querySelector('#v23-lista .v23-r'), c=document.querySelector('.v23-hero'); renderConta(); renderConta(); return [a===document.querySelector('#v23-lista .v23-r'), c===document.querySelector('.v23-hero')]; });
  T(r[0] && r[1],'3e la lectura de cada minuto no vuelve a dibujar (ni repite animaciones)',r);
  await p.focus('#cta-search'); await p.keyboard.type('elena'); await p.waitForTimeout(700); r=await p.evaluate(()=>[document.activeElement.id, document.querySelectorAll('#v23-lista .v23-r').length, document.getElementById('cx-top').innerText]);
  T(r[0]==='cta-search' && r[1]===1 && /Solo lo que coincide con «elena»/.test(r[2]),'3f buscar no pierde el foco y lo dice arriba',r.slice(0,2)); await p.evaluate(()=>V23.sinBusqueda());
  T(await p.evaluate(()=>{ const f=document.querySelector('#cta-pane-ventas .filters'); return getComputedStyle(f).position; })==='sticky','3g los filtros quedan a la vista');
  await p.evaluate(()=>V23.resumen()); T(await p.evaluate(()=>getComputedStyle(document.getElementById('cx-top')).display==='none' && /15\.500,50/.test(document.getElementById('v23-mini').innerText)),'3h el ojo esconde el resumen y deja los números en un renglón'); await p.evaluate(()=>V23.resumen());
  r=await p.evaluate(()=>{ STATE.find(x=>x.id==='p102').cliente='<img src=x onerror=window.XSS=1>'; renderConta(); V23.ver('fichas'); V23.ver('simple'); return document.getElementById('cta-pane-ventas').querySelectorAll('img[src="x"]').length; }); await p.waitForTimeout(100);
  T(r===0 && !(await p.evaluate(()=>window.XSS)),'3i lo escrito a mano no se mete en la página');

  console.log('3b. Lo que pidió Fable');
  await p.evaluate(()=>{ STATE.find(x=>x.id==='p102').cliente='Elena Roca'; renderConta(); document.querySelector('.v23-bm').focus(); document.activeElement.click(); });
  T(await p.evaluate(()=>/Más/.test(document.activeElement.innerText) && document.activeElement.classList.contains('v23-bm')),'3j el foco del teclado sigue en el botón que se tocó');
  r=await p.evaluate(()=>{ const q=STATE.find(x=>x.id==='p101'); const m=q.metodoPago; q.metodoPago+=' ; ~QR BISA 100 @2026-12-03 #101'; q.id="a'1"; renderConta(); const el=[...document.querySelectorAll('#v23-lista .v23-r')].find(e=>e.getAttribute('data-id')==="a'1"); el.click(); const ok=document.getElementById('modal').classList.contains('on'); closeModal(); q.id='p101'; q.metodoPago=m; renderConta(); return ok; });
  T(r,'3k un código con apóstrofo abre igual');
  r=await p.evaluate(()=>{ const O=V23.lista; V23.lista=function(){ throw new Error('x'); }; renderConta(); const q=document.getElementById('cta-pane-ventas'), v=[q.classList.contains('v23-sint'), document.querySelectorAll('#tbl-conta tbody tr').length, document.getElementById('v23-lista').hidden]; V23.lista=O; renderConta(); return v; });
  T(!r[0] && r[1]===5 && r[2],'3l si la lista nueva falla, queda la tabla de siempre',r);

  console.log('4. Mayoristas y el respaldo');
  r=await p.evaluate(()=>{ segSet('cta-tab','mayor'); setContaTab('mayor'); const q=document.getElementById('cta-pane-ventas'); return [q.classList.contains('v23-on'), document.getElementById('v23-cab').hidden, document.getElementById('v23-lista').hidden, document.querySelectorAll('#tbl-conta tbody tr').length, document.getElementById('cta-metrics').offsetHeight>0]; });
  T(!r[0] && r[1] && r[2] && r[3]===1 && r[4],'4a Mayoristas sigue como estaba',r); T(!p.er.length,'4b sin errores',p.er); await p.context().close();
  p=await abrir({ clave:1, sinArchivo:1 }); await p.waitForTimeout(300);
  r=await p.evaluate(()=>[!!window.V23, document.getElementById('cta-pane-ventas').classList.contains('v23-viene'), document.querySelectorAll('#cx-top .lb-tres').length, document.querySelectorAll('#tbl-conta tbody tr').length]);
  T(!r[0] && !r[1] && r[2]===1 && r[3]===5,'4c si el diseño no baja, se ve lo de antes',r); await p.context().close();
  p=await abrir({ soy:'Isabel Robledo', sinArchivo:1 }); T(await p.evaluate(()=>contaLista().length===3 && document.getElementById('cta-vendedor').options.length===1),'4d y el nombre fijo vale igual'); await p.context().close();

  console.log('5. Pantallas');
  for(const [w,h] of [[1600,1120],[1366,768],[1180,820],[820,1180],[390,844],[320,700]]){ p=await abrir({ clave:1, w, h, quieto:w===320 });
    for(const f of ['', 'tabla', 'fichas']){ await p.evaluate(f=>{ if(f) V23.ver(f); },f); const x=await p.evaluate(()=>document.documentElement.scrollWidth-innerWidth); T(x<=0,'5 '+w+' px'+(f?' · '+f:'')+': nada se sale de la pantalla',x); }
    if(w>=900){ await p.evaluate(()=>V23.ver('simple')); await p.waitForTimeout(120); const g=await p.evaluate(()=>{ const f=document.querySelector('#cta-pane-ventas .filters').offsetHeight, t=parseFloat(getComputedStyle(document.querySelector('.v23-tb th')).top), h=parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--hdr-h')); return [t-h-6, f]; }); T(g[0]>=g[1]-2,'5 '+w+' px: los títulos de la lista no quedan debajo de los filtros',g); }
    if(w===390){ T(await p.evaluate(()=>V23.forma())==='fichas','5b en el celular arranca en fichas'); T(await p.evaluate(()=>document.querySelector('.v23-izq').getBoundingClientRect().top<document.querySelector('.v23-der').getBoundingClientRect().top),'5c primero «Para hacer»');
      T(await p.evaluate(()=>getComputedStyle(document.querySelector('.v23-ok-l')||document.body).display)==='none','5d «Al día» plegado'); await p.evaluate(()=>V23.filtros()); T(await p.evaluate(()=>document.getElementById('cta-vendedor').offsetWidth>200 && document.getElementById('cta-base').offsetWidth>200),'5e el botón del mes abre los filtros'); }
    if(w===320) T(await p.evaluate(()=>getComputedStyle(document.querySelector('.v23-col img')).animationName)==='none','5f con «reducir movimiento», quieto');
    T(!p.er.length,'5 '+w+' px: sin errores',p.er); await p.context().close(); }
  /* 7 · Mayoristas con el diseño nuevo (el dueño: «mayoristas sigue sin estilo nuevo») */
  { const M=[['MULTICENTER',2000,0,'2026-12-10'],['MULTICENTER',1500,1,'2026-12-11'],['JOSE CARLOS COPACABA',900.5,0,'2026-12-02'],['TIENDA AMIGA ER S.A.',700,0,'2026-12-12'],['Roho',650,0,'2026-12-13'],['KARINA PRUEBA',400,0,'2026-12-03'],['LUIS FRANCO',300,1,'2026-12-14']].map((x,i)=>({id:'may'+i,ts:Date.parse(x[3]+'T15:00:00Z'),fecha:x[3],turno:'AM',oc:'OC 12-9'+i,nota:'M'+i,cliente:x[0],vendedor:'Eduardo Añez',celular:'',productos:[{desc:'COLCHON SOFT',medida:'140x190',cant:1,precio:x[1]}],acuenta:0,saldo:x[2]?0:x[1],pagado:!!x[2],metodoPago:x[2]?'~QR BISA '+x[1]+' @'+x[3]+' #9'+i:''}));
    const c=await b.newContext({viewport:{width:1366,height:900}}), p=await c.newPage(); const er=[]; p.on('pageerror',e=>er.push(e.message)); await p.route(/^https:\/\//,r=>r.abort()); await p.clock.setFixedTime(new Date('2026-12-28T15:00:00Z'));
    await p.addInitScript(()=>Object.assign(window,{VTA23_PRUEBA:1,MAY23_PRUEBA:1,CX_TOP_PRUEBA:1,CX_CHIPS2_PRUEBA:1})); await p.goto('file://'+(process.env.PEDIDOS||require('path').join(__dirname,'..','pedidos.html'))); await p.waitForTimeout(400);
    await p.evaluate(A=>{ CARGA_GEN++; clearTimeout(CARGA_TIMER); CARGA_ESTADO='ok'; const E=Object.assign({},A[0],{id:'eq1',oc:'OC 12-001',vendedor:'Isabel Robledo',cliente:'DEL EQUIPO',pagado:true,saldo:0,metodoPago:'~QR 2000 @2026-12-10'}); const L=A.concat([E]); window.apiList=()=>Promise.resolve(L); STATE=L.slice(); UNLOCKED=true; mostrarBotonesTodos(); llenarSelectContaVendedor(); showView('conta'); },M); await p.waitForTimeout(700);
    await p.evaluate(()=>document.querySelector('#cta-tab [data-val=mayor]').click()); await p.waitForTimeout(400);
    const lee=()=>p.evaluate(()=>{ const T=document.getElementById('cx-top'), t=e=>e?e.textContent.replace(/\s+/g,' ').trim():''; return { on:document.getElementById('cta-pane-ventas').classList.contains('v23-esmay'), tit:t(T.querySelector('.v23-per')), cif:[...T.querySelectorAll('.v23-cif')].map(t), dat:t(T.querySelector('.v23-dat')), cli:[...T.querySelectorAll('.v23-may-g>button')].map(t), hacer:[...T.querySelectorAll('.v23-t strong')].map(t), fn:CX_HACER_ULT.map(o=>o.fn), filas:document.querySelectorAll('#v23-lista .v23-r').length, cab:t(document.querySelector('#v23-cab h4')), ban:document.getElementById('cta-banner').offsetHeight, bot:[...T.querySelectorAll('.v23-bot button')].map(t), w:document.documentElement.scrollWidth }; });
    let r=await lee(); T(r.on && /Eduardo Añez/.test(r.tit) && /Mayoristas/.test(r.tit) && !r.ban,'7 Mayoristas lleva el diseño nuevo',r); T(/6\.450,50/.test(r.cif[0]) && /1\.800/.test(r.cif[1]) && /4\.650,50/.test(r.cif[2]) && /7 ventas/.test(r.dat) && /7 unidades/.test(r.dat),'7a sus números, sin lo del equipo',[r.cif,r.dat]);
    T(r.cli.length===4 && /^Multicenter2 ventas · 2 unidades · paga a 60 díasBs 3\.500falta Bs 2\.000$/.test(r.cli[0]),'7b los clientes juntos, el que más compró primero',r.cli);
    T(r.hacer.some(x=>/Vencidas/.test(x)&&/1\.301/.test(x)) && !r.fn.some(f=>/nxPst|crsAbrir|abrirRetiros|sdoc/.test(f)),'7c avisa lo vencido y nada de la caja del equipo',[r.hacer,r.fn]); T(r.filas===7 && /Ventas a mayoristas 7/.test(r.cab),'7d la lista',[r.filas,r.cab]); T(/Cobranza/.test(r.bot[0]) && !r.bot.some(x=>/Cierre del mes/.test(x)),'7e primero Cobranza',r.bot);
    await p.evaluate(()=>V23.clientes()); r=await lee(); T(r.cli.length===6,'7f ver todos los clientes',r.cli); await p.evaluate(()=>document.querySelector('.v23-may-g>button').click()); await p.waitForTimeout(150); r=await lee(); T(r.filas===2 && await p.evaluate(()=>/2 de 7/.test(document.getElementById('cx-chips').textContent)),'7g tocar un cliente filtra sus ventas',r.filas);
    await p.evaluate(()=>document.querySelector('.v23-may-g>button').click()); r=await lee(); T(r.filas===7,'7h tocarlo otra vez las muestra todas',r.filas);
    await p.evaluate(()=>[...document.querySelectorAll('.v23-t')].find(e=>/Vencidas/.test(e.textContent)).click()); await p.waitForTimeout(200); T(await p.evaluate(()=>!!document.querySelector('#modal.on #cbz')),'7i «Vencidas» abre la Cobranza'); await p.evaluate(()=>closeModal());
    for(const w of [820,390,320]){ await p.setViewportSize({width:w,height:900}); await p.evaluate(()=>renderConta()); await p.waitForTimeout(150); r=await lee(); T(r.w<=w,'7j '+w+' px: nada se sale',r.w); } await p.setViewportSize({width:1366,height:900});
    await p.evaluate(()=>document.querySelector('#cta-tab [data-val=ventas]').click()); await p.waitForTimeout(200); r=await lee(); T(!r.on && !r.cli.length && /2\.000/.test(r.cif[0]) && r.filas===1,'7k al volver a Ventas, lo del equipo',r); T(!er.length,'7l sin errores',er); await c.close(); }
  /* 8 · la ficha: repintarla (método, banco, dos métodos) no la lleva arriba ni pierde lo tipeado (Fable) */
  for(const [w,h] of [[390,844],[820,1180],[1366,640]]){ const c=await b.newContext({viewport:{width:w,height:h}}), p=await c.newPage(); const er=[]; p.on('pageerror',e=>er.push(e.message)); await p.route(/^https:\/\//,r=>r.abort()); await p.clock.setFixedTime(new Date('2026-12-28T15:00:00Z'));
    await p.addInitScript(()=>Object.assign(window,{VTA23_PRUEBA:1,MAY23_PRUEBA:1,CX_TOP_PRUEBA:1,CTA_ANCHA_PRUEBA:1,CTA_NAV_PRUEBA:1,MODAL_PIE_PRUEBA:1,V23_FIESTA:1})); await p.goto('file://'+(process.env.PEDIDOS||require('path').join(__dirname,'..','pedidos.html'))); await p.waitForTimeout(400);
    await p.evaluate(()=>{ CARGA_GEN++; clearTimeout(CARGA_TIMER); CARGA_ESTADO='ok'; const V=(i,x)=>Object.assign({id:'f'+i,ts:Date.parse('2026-12-1'+i+'T15:00:00Z'),fecha:'2026-12-20',turno:'AM',oc:'OC 12-80'+i,nota:'8'+i,cliente:'CLIENTE '+i,vendedor:'Isabel Robledo',celular:'70000001',productos:[{desc:'COLCHON TITANIO',medida:'160x190',cant:1,precio:3000}],acuenta:0,saldo:3000,pagado:false,metodoPago:''},x||{}); const L=[1,2,3].map(i=>V(i)).concat([V(4,{vendedor:'Eduardo Añez',cliente:'MULTICENTER'}),V(5,{cliente:'MULTICENTER'})]); window.apiList=()=>Promise.resolve(L); STATE=L.slice(); UNLOCKED=true; mostrarBotonesTodos(); llenarSelectContaVendedor(); showView('conta'); }); await p.waitForTimeout(700);
    await p.evaluate(()=>V23.abrir('f2')); await p.waitForTimeout(300); T(await p.evaluate(()=>document.getElementById('modal-box').classList.contains('v23-ficha')),'8 '+w+' px: la ficha vestida');
    await p.evaluate(()=>{ const m=document.getElementById('cta-pago-monto'); m.value='321'; m.scrollIntoView({block:'center'}); }); await p.waitForTimeout(100); const y=()=>p.evaluate(()=>{ const m=document.getElementById('cta-pago-monto'); return [Math.round(m.getBoundingClientRect().top), m.value]; }); const a=await y(), Q=[];
    for(const f of ["ctaSetMetodo('f2','QR')","ctaSetBanco('f2',bancosDeVendedor('Isabel Robledo')[0])","ctaSetMetodo('f2','Tarjeta')","ctaSetMetodo('f2','Efectivo')"]){ await p.evaluate(f); await p.waitForTimeout(150); Q.push(await y()); }
    T(Q.every(q=>Math.abs(q[0]-a[0])<=40 && q[1]==='321'),'8a '+w+' px: tocar QR, el banco o el método no mueve la pantalla ni borra el monto',[a,Q]);
    T(await p.evaluate(()=>{ const i=document.getElementById('modal-box').getAttribute('aria-labelledby'); return !!i && !!document.getElementById(i); }),'8b la ventana conserva su nombre'); await p.evaluate(()=>closeModal());
    if(w===1366){ await p.evaluate(()=>{ document.querySelector('#cta-tab [data-val=mayor]').click(); }); await p.waitForTimeout(200); await p.evaluate(()=>V23.cliente('Multicenter')); T(await p.evaluate(()=>CX_FILTRO&&CX_FILTRO.k)==='cli','8c filtro de un mayorista'); await p.evaluate(()=>document.querySelector('#cta-tab [data-val=ventas]').click()); await p.waitForTimeout(200); T(await p.evaluate(()=>!CX_FILTRO && document.querySelectorAll('#v23-lista .v23-r').length)===4,'8d no pasa a Ventas');
      T(await p.evaluate(()=>{ const w0=window.V23, d=V23_PIDE; window.V23=undefined; V23_PIDE=Date.now()-V23_TOPE_MS-1; const r=may23Va(); V23_PIDE=Date.now(); const s=may23Va(); window.V23=w0; V23_PIDE=d; return [r,s]; }).then(x=>x[0]===false && x[1]===true),'8e si el diseño no llega, Mayoristas queda con la planilla de siempre'); }
    T(!er.length,'8f '+w+' px: sin errores',er); await c.close(); }
  /* 9 · el color de cada venta (el dueño: «les falta color como en Mis pedidos») */
  { const c=await b.newContext({viewport:{width:1366,height:900}}), p=await c.newPage(); const er=[]; p.on('pageerror',e=>er.push(e.message)); await p.route(/^https:\/\//,r=>r.abort()); await p.clock.setFixedTime(new Date('2026-12-28T15:00:00Z')); await p.addInitScript(()=>Object.assign(window,{VTA23_PRUEBA:1,CX_TOP_PRUEBA:1})); await p.goto('file://'+(process.env.PEDIDOS||require('path').join(__dirname,'..','pedidos.html'))); await p.waitForTimeout(400);
    await p.evaluate(()=>{ CARGA_GEN++; clearTimeout(CARGA_TIMER); CARGA_ESTADO='ok'; const V=(i,x,d)=>Object.assign({id:'c'+i,ts:Date.parse('2026-12-1'+i+'T15:00:00Z'),fecha:'2026-12-15',turno:'AM',oc:'OC 12-60'+i,nota:'6'+i,cliente:'COLOR '+i,vendedor:'Isabel Robledo',celular:'7000001'+i,productos:[Object.assign({desc:'COLCHON TITANIO',medida:'160x190',cant:1,precio:1000},d?{fdoc:'F',fdocn:'55'+i}:{})],acuenta:0,saldo:0,pagado:true,entregado:true,metodoPago:'~QR BISA 1000 @2026-12-1'+i+' #6'+i},x||{});
      const L=[V(1,{pagado:false,saldo:1000,metodoPago:'',estado:'x'},0),V(2,{},0),V(3,{},1),V(4,{},1)]; L[3].registrado='SI'; L[2].productos.push({desc:'SOMIER A',cant:1,precio:200},{desc:'ALMOHADA B',cant:2,precio:50}); L[2].metodoPago='~QR BISA 1300 @2026-12-13 #63'; window.apiList=()=>Promise.resolve(L); STATE=L.slice(); window.regEnSistema=p=>p.id==='c4'; UNLOCKED=true; mostrarBotonesTodos(); llenarSelectContaVendedor(); showView('conta'); }); await p.waitForFunction(()=>window.V23,{timeout:8000}); await p.waitForTimeout(200); await p.evaluate(()=>V23.ver('fichas')); await p.waitForTimeout(200);
    const q=()=>p.evaluate(()=>[...document.querySelectorAll('#v23-lista [data-id]')].reduce((o,e)=>{ o[e.dataset.id]=(e.className.match(/v23-q-(\w+)/)||[])[1]; return o; },{})); let r=await q(); T(r.c1==='debe'&&r.c2==='falta'&&r.c3==='carga'&&r.c4==='lista','9 fichas: rojo debe, naranja falta factura, azul falta cargarla, verde lista',r);
    T(await p.evaluate(()=>document.querySelector('.v23-ley').textContent.replace(/\s+/g,' ').trim())==='Debe 1Falta factura o revisar 1Pagada, falta cargarla 1Lista 1','9a la referencia de colores, con cuántas hay'); T(await p.evaluate(()=>{ const e=document.querySelector('[data-id=c3]'); return e.querySelectorAll('.v23-p').length===2 && /1 producto más/.test(e.textContent) && /100/.test(e.querySelector('.v23-p-mas').textContent); }),'9b con más de dos productos, dos y «1 más» con su monto');
    await p.evaluate(()=>V23.ver('simple')); r=await q(); T(r.c1==='debe'&&r.c2==='falta'&&r.c3==='carga'&&r.c4==='lista' && await p.evaluate(()=>document.querySelectorAll('[data-id=c3] .v23-p').length)===3,'9c la lista simple, los mismos colores y todos los productos',r); T(!er.length,'9d sin errores',er); await c.close(); }
  console.log(`\n${ok} bien, ${mal} mal`); await b.close(); process.exit(mal?1:0);
})();
