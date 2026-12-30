/* 29/12 (dueño: «las que llevan NIT son con factura en Sueña y las que no tienen NIT son sin factura… debería salir directo sin factura»). */
const {chromium}=require('playwright');let ok=0,mal=0;const T=(c,t)=>{c?ok++:mal++;if(!c)console.log('  ✗ '+t)};
(async()=>{const b=await chromium.launch(),p=await b.newPage({viewport:{width:1366,height:900},timezoneId:'America/La_Paz'}),er=[];p.on('pageerror',e=>er.push(e.message));p.on('dialog',d=>d.dismiss());await p.route(/^https?:/,r=>r.abort());
await p.clock.setFixedTime(new Date('2026-12-29T20:00:00Z'));await p.goto('file://'+require('path').resolve(process.env.PEDIDOS||'pedidos.html'));await p.waitForTimeout(500);
const r=await p.evaluate(()=>{const v=(id,ven,bs,nit,doc,num)=>({id,ts:Date.parse('2026-12-29T15:00:00Z'),fecha:'',turno:'',oc:'OC 12-'+id,nota:id,cliente:'CLI '+id,celular:'71200'+id,vendedor:ven,zona:'',direccion:'',maps:'',productos:[Object.assign({desc:'COLCHON SOFT',medida:'140x190',codigo:'CS1',cant:1,precio:bs},doc?{fdoc:doc,fdocn:num||''}:{})],entregado:true,saldo:0,acuenta:0,pagado:true,metodoPago:'~Efectivo '+bs+' @2026-12-29 #'+id,estado:'',fotos:[],nroDia:0,nit:nit||'',facturarA:'',rev:1,observaciones:''});
 CARGA_GEN++;clearTimeout(CARGA_TIMER);CARGA_ESTADO='ok';window.apiPost=()=>Promise.resolve({ok:true});window.apiList=()=>Promise.resolve(STATE);RETIROS=[];
 STATE=[v('901','Fernando Peinado',990),v('902','Fernando Peinado',1480,'3872344'),v('903','Fernando Peinado',950,'','F','77'),v('904','Isabel Robledo',500),v('905','Isabel Robledo',600,'3872344')];
 UNLOCKED=true;mostrarBotonesTodos();showView('conta');setContaTab('cuadre');const R={},g=id=>STATE.find(x=>x.id===id);
 R.c=['901','902','903','904','905'].map(i=>efeDocDe(g(i))).join('');R.r=['901','902','903','904','905'].map(i=>docEfeDe(g(i))||'-').join('');
 abrirEfectivo('Fernando Peinado','mano');R.t=document.getElementById('modal-box').innerText;closeModal();
 abrirRetiros();const e=document.getElementById('ret-entrega');e.value='Fernando Peinado';e.dispatchEvent(new Event('change',{bubbles:true}));const m=document.getElementById('ret-monto');m.value='990';m.dispatchEvent(new Event('input',{bubbles:true}));m.dispatchEvent(new Event('change',{bubbles:true}));
 return R;});await p.waitForTimeout(400);
const q=await p.evaluate(()=>({c:document.getElementById('ret-cobros').innerText,t:RET_FORM.tipo,x:retDocCruzado(docEfeDe(STATE[0]),'Facturado')}));
T(r.c==='RFFFF','Sueña sin NIT = sin factura, con NIT = con factura, lo anotado manda, Heaven siempre con factura (dueño, 30/12): '+r.c);
T(r.r===r.c,'el retiro dice lo mismo que la ficha del Cuadre: '+r.r);
T(!/Sin anotar[^]{0,40}990/i.test(r.t)&&!/❓/.test(r.t),'la lista de Fernando no tiene nada sin anotar');T(/Sin factura/i.test(r.t)&&/990/.test(r.t),'dice «Sin factura» con Bs 990');
T(/sin factura/i.test(q.c)&&!/ni remisión anotada/.test(q.c),'al cargar el retiro cada cobro lo dice');T(q.t==='No facturado','tildado solo lo sin factura, el recibo va «No facturado»: '+q.t);T(/No facturado/.test(q.x),'si va en un recibo Facturado, avisa');
T(!er.length,'sin errores '+er[0]);console.log(ok+' bien, '+mal+' mal');await b.close();process.exit(mal?1:0)})();
