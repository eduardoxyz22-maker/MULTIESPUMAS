/* 💵 PLATA, REVISIÓN DE JARVIS DEL 23/12, PARTE A (24/12/2026): K81-K83 (cobro de un mayorista), K94 (retiro con dos recibos) y K98 (total corto
   con cobro de más). El banco de pruebas es el de test_conta_cambiar_prod.js (la página contra el .gs real). Reloj en el 16/12/2026. Datos inventados. */
const fs=require('fs'), path=require('path');
const pre=fs.readFileSync(path.join(__dirname,'test_conta_cambiar_prod.js'),'utf8').split('(async () => {')[0];
const { chromium, servidor, pedido, INIT, AYUDAS } = new Function('require', pre+'\nreturn {chromium,servidor,pedido,INIT,AYUDAS};')(require);
const PAG=process.env.PEDIDOS || path.resolve('pedidos.html'), D='2026-12-16', TS=(d,h)=>Date.parse(d+'T'+(h||'10:00')+':00-04:00');
let ok=0, mal=0; const chk=(l,c,v)=>{ c?ok++:mal++; console.log((c?'✓ ':'✗ ')+l+(v!=null?(' · '+JSON.stringify(v).slice(0,420)):'')); };
const venta=(id,n,o)=>pedido(Object.assign({ id, ts:TS(D), fecha:'2026-12-18', cliente:'PRUEBA '+id, oc:'12-'+(900+n) }, o));
(async()=>{
  const br=await chromium.launch(); const errs=[];
  const app=async(filas, unlock)=>{
    const s=servidor(); filas.forEach(f=>{ const r=s.guardar(f); if(!r.ok) throw Error('semilla '+JSON.stringify(r)); });
    const ctx=await br.newContext({ timezoneId:'America/La_Paz', viewport:{width:1400,height:900}, serviceWorkers:'block' });
    await ctx.exposeFunction('__gs', b=>s.post(b)); await ctx.addInitScript(INIT); await ctx.route(/^https?:/, r=>r.abort());
    const p=await ctx.newPage(); p.on('pageerror',e=>errs.push(e.message)); p.on('dialog',d=>d.accept()); await p.clock.setFixedTime(new Date(TS(D,'11:00')));
    await p.goto('file://'+PAG); await p.evaluate(AYUDAS);
    await p.evaluate(async(u)=>{ UNLOCKED=u; CONNECTED=true; window.PREG_PRUEBA=true; window.RETIRO_TICK_PRUEBA=true; clearInterval(AUTO_TIMER); CARGA_GEN++; CARGA_ESTADO='ok'; clearTimeout(CARGA_TIMER);
      window._t=[]; toast=function(m){ _t.push(m); }; await refrescarEstado(); window.fin=async function(){ await esperar(70); await quieto(); };
      window.$=function(i){ return document.getElementById(i); }; window.si=function(b){ var e=document.querySelector(b===false?'.preg-no':'.preg-si'); if(e) e.click(); return !!e; };
      window.cbz=function(k, ids){ segSet('cta-tab','mayor'); setContaTab('mayor'); cbzAbrir(); cbzCliAbrir(k); ids.forEach(function(i){ cbzSel(i,true); }); };
      window.llenar=function(n){ $('cbz-banco').selectedIndex=1; $('cbz-nota').value=n; cbzPagoRecordar(); };
      window.subir=function(id){ fotoCronometro=function(){ return Promise.resolve('x'); }; subirFoto=function(){ return Promise.resolve({ok:true,fotoId:id}); }; return cbzPagoSubir({}); };
      window.subirLento=function(id){ fotoCronometro=function(){ return Promise.resolve('x'); }; subirFoto=function(){ return new Promise(function(r){ window.soltar=function(){ r({ok:true,fotoId:id}); }; }); }; window.vuelo=cbzPagoSubir({}); return esperar(20); };
    }, unlock!==false);
    return { s, p, ctx, ev:(f,a)=>p.evaluate(f,a) };
  };
  let A, r;
  /* ── K98: productos por 3.000, total 2.800 ── */
  const F=[['M07',2900,-100],['M08',2800.01,-0.01],['M09',2800,0],['M10',2900,-100],['M11',2900,-100],['M13',3000,-200],['M14',1000,1800]];
  A=await app(F.map(([id,n,sal],j)=>venta(id,j+1,{ turno:j<4?'AM':'PM', saldo:sal, pagado:sal<=0, metodoPago:'Efectivo '+n+' @2026-12-16 #1001 %FOTOA' })));
  const pagar=(id,v)=>A.ev(async([id,v])=>{ closeModal(); _t=[]; showContaModal(id); ctaSetMetodo(id,'QR'); ctaSetBanco(id,'BISA'); CTA_PAGO.comps=['IMG'+id]; showContaModal(id); $('cta-pago-nota').value='1002';
      var prop=$('cta-pago-monto').value, env=!!CTA_FORM_ENV; if(v) $('cta-pago-monto').value=v; if(!env && parseMonto($('cta-pago-monto').value)>0) ctaRegistrarPago(id); await fin();
      var q=(document.querySelector('.preg-c')||{}).innerText||''; if(q){ si(false); await fin(); } var p=findById(id); return { prop:prop, env:env, q:q.slice(0,80), venta:ventaTotal(p), cob:contaCobrado(p), saldo:p.saldo }; },[id,v]);
  r=await pagar('M07'); chk('1a. ⚠️ productos 3.000, cobrados 2.900: propone 100 (no 200) y queda en 3.000 con saldo 0', r.prop==='100' && r.venta===3000 && r.cob===3000 && r.saldo===0, r);
  r=await pagar('M08'); chk('1b. con un centavo cobrado de más: propone 199,99 y queda en 0', parseFloat(r.prop)===199.99 && r.venta===3000 && r.saldo===0, r);
  r=await pagar('M09'); chk('1c. control: sin nada de más propone 200, como siempre', r.prop==='200' && r.venta===3000 && r.saldo===0, r);
  r=await pagar('M10','100,01'); chk('1d. un centavo más de lo que falta pregunta, y con «No» no se anota', !!r.q && r.cob===2900, r);
  r=await pagar('M11','90'); chk('1e. pago parcial: no queda saldo a favor (faltan 10 del total)', r.cob===2990 && r.saldo===0 && r.venta===2990, r);
  r=await pagar('M13'); chk('1f. ya cobrados los 3.000: no propone cobrar nada de la venta', r.cob===3000 && (r.env || !(parseFloat(r.prop)>0)), r);
  r=await pagar('M14','1800'); chk('1g. control: con saldo por cobrar sigue igual (completa el total)', r.cob===2800 && r.venta===3000 && r.saldo===200, r);
  await A.ctx.close();
  /* ── K94: retiro con dos recibos y parte ya entregada ── */
  const cob=(id,m,doc)=>venta(id,Number(id),{ ts:TS('2026-12-15'), fecha:'2026-12-15', saldo:0, pagado:true, metodoPago:'Efectivo '+m+' @2026-12-15 #1'+id, productos:[{desc:'X',cant:1,precio:m,fdoc:doc,fdocn:'1'+id}] });
  const dos=async(titulo, dF, dR, previo)=>{
    A=await app([cob('1',dF,'F'),cob('2',dR,'R')].concat(previo?[{ id:'__ret_a__', vendedor:'Mirian Salazar', acuenta:previo.bs, nota:'900', zona:previo.z, chofer:'Eduardo', ts:TS('2026-12-15','17:00'), cliente:'RETIRO', productos:[], garantia:'efe:'+previo.t }]:[]), false);
    r=await A.ev(async()=>{ window.RET_DOC_PRUEBA=true; EFE_MEMO=null; abrirRetiros(); Object.assign(RET_FORM,{ entrega:'Mirian Salazar', retira:'Eduardo', monto:'80', notas:['005'], tipo:'Ambos', tipoMano:true, fecha:'2026-12-16', montoF:'40', notasR:['006'], fotos:['IMGP'] });
      renderRetiros(); guardarRetiroForm(); await fin(); var c=(document.querySelector('.preg-ov')||{}).innerText||''; return { cartel:c.slice(0,120), n:RETIROS.map(function(x){ return [x.nota,x.acuenta]; }) }; });
    const hoja=['005','006'].map(n=>(A.s.sh._datos.find(f=>String(f[22])===n)||[])[23]);
    chk(titulo, !r.cartel && hoja[0]===40 && hoja[1]===40, { r, hoja }); await A.ctx.close(); };
  await dos('2a. ⚠️ factura de 60 con 20 ya entregados: 40 + 40 se guarda', 60, 40, { bs:20, z:'FACTURADO', t:'1|2026-12-15|60' });
  await dos('2b. lo mismo del lado de la remisión', 40, 60, { bs:20, z:'NO FACTURADO', t:'2|2026-12-15|60' });
  await dos('2c. y con un centavo', 40.01, 40, { bs:0.01, z:'FACTURADO', t:'1|2026-12-15|40.01' });
  await dos('2d. control: sin nada entregado antes', 40, 40, null);
  A=await app([cob('1',60,'F'),cob('2',40,'R')], false);
  r=await A.ev(async()=>{ window.RET_DOC_PRUEBA=true; EFE_MEMO=null; abrirRetiros(); Object.assign(RET_FORM,{ entrega:'Mirian Salazar', retira:'Eduardo', monto:'80', notas:['005'], tipo:'Ambos', tipoMano:true, fecha:'2026-12-16', montoF:'40', notasR:['006'], fotos:['IMGP'], tickMano:true, tick:[{id:'1',f:'2026-12-15',m:60},{id:'2',f:'2026-12-15',m:40}] });
    renderRetiros(); guardarRetiroForm(); await fin(); return { cartel:((document.querySelector('.preg-ov')||{}).innerText||'').slice(0,80), n:RETIROS.length }; });
  chk('2e. ⚠️ si de verdad sobra (60 sin entregar en un recibo de 40), sigue frenando', /suma más/.test(r.cartel) && r.n===0, r); await A.ctx.close();
  /* ── K81-K83: cobro de un mayorista ── */
  const may=(id,n,c)=>venta(id,n,{ vendedor:'Eduardo Añez', cliente:(c||'Multicenter')+' Prueba', nota:'700'+n, fecha:'2026-12-10', ts:TS('2026-12-09') });
  const G=()=>[may('A',1),may('B',2,'Tienda Amiga'),may('C',3)];
  A=await app(G());
  r=await A.ev(async()=>{ cbz('Multicenter',['A','C']); llenar('811'); await subir('IMGA'); $('cbz-pagar').click(); si(); await fin(); return { t:_t[_t.length-1], a:findById('A').saldo, c:findById('C').saldo }; });
  chk('3a. control: una transferencia paga dos OC del mismo cliente', r.a===0 && r.c===0 && /2 de 2/.test(r.t) && A.s.fila('C').saldo===0, r); await A.ctx.close();
  A=await app(G());
  await A.ev(async()=>{ cbz('Multicenter',['A','C']); llenar('811'); await subir('IMGA'); $('cbz-pagar').click(); });
  { const f=A.s.fila('A'); f.cliente='Tienda Amiga Prueba'; A.s.guardar(f); }
  r=await A.ev(async()=>{ await refrescarEstado(); si(); await fin(); return { a:findById('A').saldo, c:findById('C').saldo, sel:Object.keys(CBZ.sel), n:compsArr(CBZ.pago.comps).length, nota:CBZ.pago.nota, t:_t[_t.length-1] }; });
  chk('3b. ⚠️ otra computadora le cambió el cliente a una tildada: no se paga ninguna, se destilda sola y lo dice', r.a===3000 && r.c===3000 && r.sel.join()==='C' && r.n===1 && r.nota==='811' && /Tienda Amiga/.test(r.t), r); await A.ctx.close();
  A=await app(G());
  await A.ev(async()=>{ cbz('Multicenter',['A','C']); llenar('811'); await subir('IMGA'); $('cbz-pagar').click(); });
  { const f=A.s.fila('A'); Object.assign(f,{ saldo:0, pagado:true, metodoPago:'QR Ganadero 3000 @2026-12-16 #922 %EXTERNA' }); A.s.guardar(f); }
  r=await A.ev(async()=>{ await refrescarEstado(); si(false); await fin(); return { c:findById('C').saldo, otra:!!document.querySelector('.preg-si') }; });
  chk('3c. si contesta «No», no vuelve a preguntar aunque el monto haya cambiado', r.c===3000 && !r.otra, r); await A.ctx.close();
  A=await app(G());
  r=await A.ev(async()=>{ cbz('Multicenter',['A']); llenar('811'); await subirLento('IMGA'); $('cbz-pagar').click(); var preg=!!document.querySelector('.preg-si'), t=_t[_t.length-1];
    CBZ.cli=''; CBZ.sel={}; cbzPintar(); cbzCliAbrir('Tienda Amiga'); cbzSel('B',true); llenar('812'); soltar(); await vuelo;
    var enB=compsArr(CBZ.pago.comps).length; $('cbz-pagar').click(); await fin(); var b=findById('B').saldo; cbzCliAbrir('Multicenter');
    return { preg:preg, t:t, enB:enB, b:b, vuelveA:compsArr(CBZ.pago.comps), selA:Object.keys(CBZ.sel), notaA:($('cbz-nota')||{}).value }; });
  chk('3d. ⚠️ con el comprobante subiendo no deja registrar', !r.preg && /termine de subir/.test(r.t), r.t);
  chk('3e. ⚠️ el comprobante que subía para Multicenter no paga a Tienda Amiga', r.enB===0 && r.b===3000, r);
  chk('3f. y al volver a Multicenter está, con lo que se había tildado y el N°', r.vuelveA.join()==='IMGA' && r.selA.join()==='A' && r.notaA==='811', r); await A.ctx.close();
  A=await app(G());
  { const f=A.s.fila('A'); f.direccion='Otra'; A.s.guardar(f); }
  r=await A.ev(async()=>{ cbz('Multicenter',['A','C']); llenar('813'); await subir('IMGR'); $('cbz-pagar').click(); si(); await fin(); await esperar(150);
    var o={ a:findById('A').saldo, c:findById('C').saldo, sel:Object.keys(CBZ.sel), comps:compsArr(CBZ.pago.comps), nota:($('cbz-nota')||{}).value, t:_t.filter(function(x){ return /Pago guardado/.test(x); }).pop() };
    $('cbz-pagar').click(); si(); await fin(); o.a2=findById('A').saldo; o.sel2=Object.keys(CBZ.sel).length; o.comps2=CBZ.pago.comps.length; return o; });
  chk('3g. ⚠️ la planilla rechazó una (la cambiaron recién): la otra entra, y la rechazada queda tildada con su N° y su comprobante', r.a===3000 && r.c===0 && r.sel.join()==='A' && r.comps.join()==='IMGR' && r.nota==='813', r);
  chk('3h. el aviso dice la verdad: 1 de 2, 1 NO se guardó (no «se mandan solas»)', /1 de 2/.test(r.t) && /1 NO se guardó/.test(r.t) && !/solas/.test(r.t), r.t);
  chk('3i. y al registrarla de nuevo entra, una sola vez, y el formulario queda limpio', r.a2===0 && A.s.fila('A').saldo===0 && (A.s.fila('A').metodoPago.match(/#813/g)||[]).length===1 && r.sel2===0 && r.comps2===0, { a2:r.a2, mp:A.s.fila('A').metodoPago }); await A.ctx.close();
  A=await app(G());
  r=await A.ev(async()=>{ cbz('Multicenter',['A']); llenar('814'); await subir('IMGC'); var post=apiPost; apiPost=function(b){ return b.action==='save' ? Promise.reject(new TypeError('Failed to fetch')) : post(b); };
    $('cbz-pagar').click(); si(); await fin(); await esperar(2500); await fin(); return { cola:getPending().length, sel:Object.keys(CBZ.sel).length, comps:CBZ.pago.comps.length, t:_t.filter(function(x){ return /Pago guardado/.test(x); }).pop() }; });
  chk('3j. control: sin señal queda en la cola (no se ofrece de nuevo: se cobraría dos veces)', r.cola===1 && r.sel===0 && r.comps===0 && /1 en la cola/.test(r.t||''), r); await A.ctx.close();
  A=await app(G());
  r=await A.ev(async()=>{ cbz('Multicenter',['A','C']); llenar('815'); await subir('IMGL'); var set=Storage.prototype.setItem; Storage.prototype.setItem=function(k,v){ if(k===LS_PEND && JSON.parse(v).length) throw new DOMException('x','QuotaExceededError'); return set.call(this,k,v); };
    $('cbz-pagar').click(); si(); await fin(); Storage.prototype.setItem=set; var o={ a:findById('A').saldo, c:findById('C').saldo, sel:Object.keys(CBZ.sel).sort().join(), comps:CBZ.pago.comps.join(), nota:($('cbz-nota')||{}).value, t:_t.filter(function(x){ return /Pago guardado/.test(x); }).pop() };
    $('cbz-pagar').click(); si(); await fin(); o.a2=findById('A').saldo; return o; });
  chk('3k. ⚠️ (Fable, H4) sin lugar en el aparato: la pantalla no las da por pagadas, quedan tildadas con todo, y al reintentar entran', r.a===3000 && r.c===3000 && r.sel==='A,C' && r.comps==='IMGL' && r.nota==='815' && /no tiene lugar/.test(r.t) && r.a2===0 && A.s.fila('A').saldo===0 && A.s.fila('C').saldo===0, r); await A.ctx.close();
  chk('9. sin errores de JavaScript', !errs.length, errs);
  await br.close(); console.log(ok+' bien · '+mal+' mal'); process.exit(mal?1:0);
})().catch(e=>{ console.error(e); process.exit(2); });
