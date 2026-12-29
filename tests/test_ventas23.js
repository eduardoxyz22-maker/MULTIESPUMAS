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
  r=await p.evaluate(()=>{ const s=V23.serie(contaLista()); return [s.L.length, r2(s.L.reduce((a,x)=>a+x.bs,0)), s.L.find(x=>x.k==='2026-12-10').bs]; });
  T(r[0]===29 && r[1]===15500.5 && r[2]===5500.5,'2f las barras: una por día hasta hoy y suman lo vendido',r);
  await p.evaluate(()=>V23.dia('2026-12-10')); r=await p.evaluate(()=>[document.querySelectorAll('#v23-lista .v23-r').length, document.getElementById('cx-chips').innerText, CX_TOP_M.vendido]);
  T(r[0]===2 && /Mostrando\s+2\s+de 5 en la lista/.test(r[1]) && r[2]===15500.5,'2g tocar un día filtra SOLO la lista',r); await p.evaluate(()=>V23.dia('2026-12-10'));
  T(await p.evaluate(()=>document.querySelectorAll('#v23-lista .v23-r').length)===5,'2h tocarlo otra vez lo suelta');
  await p.evaluate(()=>V23.cobros()); t=await p.evaluate(()=>document.getElementById('modal-box').innerText);
  T(/13\.700,50/.test(t) && /QR BISA/.test(t) && !/Sin detalle/.test(t),'2i «Cómo pagaron» suma lo cobrado',t.slice(0,300)); await p.evaluate(()=>V23.metodo('QR BISA'));
  T(await p.evaluate(()=>CX_FILTRO && CX_FILTRO.v==='QR BISA' && !document.getElementById('modal').classList.contains('on')),'2j tocar un método filtra la lista'); await p.evaluate(()=>cxFiltro(null));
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
  T(await p.evaluate(()=>/Más acciones/.test(document.activeElement.innerText)),'3j el foco del teclado sigue en el botón que se tocó');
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
  console.log(`\n${ok} bien, ${mal} mal`); await b.close(); process.exit(mal?1:0);
})();
