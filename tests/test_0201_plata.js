/* ↩️📅🏆 02/01/2027 — lo que pidió el dueño ese día (datos inventados, reloj clavado):
   1. «Fernando devolvió 650 a un cliente… debe tener dónde subir la constancia»: «↩️ Devolver dinero al cliente» anula la venta sin borrar el pago, exige la foto,
      y si la entregó la vendedora con su efectivo se le descuenta (acá y en el `.gs`, IGUAL). Deshacerla la deja como estaba.
   2. «Doy clic a ver quiénes y sale nada»: los botones del cierre abren el mes que se cierra.
   3. «¿Dónde elijo el mes en Mis pedidos?» y «¿quién cobra el bono Titanio y por qué?» en «Ver todos».
   4. El bot no le confirma al cliente un producto que no hay (`waSinUnidad_`).
   Se corre:  node tests/test_0201_plata.js */
const { chromium } = require('/opt/node22/lib/node_modules/playwright'); const path=require('path'), fs=require('fs'), vm=require('vm');
let PASS=0, FAIL=0; const chk=(l,c,e)=>{ c?PASS++:FAIL++; console.log((c?'✓':'✗'), l, e!=null?('· '+JSON.stringify(e).slice(0,600)):''); };
const R=path.resolve(__dirname,'..'), PED=process.env.PEDIDOS||path.join(R,'pedidos.html'), GS=process.env.GS||path.join(R,'google-apps-script.gs');
const G=(()=>{ const c={console,Date,Math,JSON,PropertiesService:{getScriptProperties:()=>({getProperty:()=>null})},Logger:{log(){}},Utilities:{formatDate:d=>String(d)},Session:{getScriptTimeZone:()=>'America/La_Paz'}}; c.globalThis=c; vm.createContext(c); vm.runInContext(fs.readFileSync(GS,'utf8'),c); return c; })();
(async()=>{
  const b=await chromium.launch({ executablePath:'/opt/pw-browsers/chromium-1194/chrome-linux/chrome', args:['--no-sandbox'] }), er=[];
  const c=await b.newContext({ viewport:{ width:1500, height:950 }, timezoneId:'America/La_Paz' }), p=await c.newPage(); p.on('pageerror',e=>er.push(e.message)); p.on('dialog',d=>d.accept());
  await c.route(/^https:\/\//,r=>r.abort()); await p.clock.setFixedTime(new Date('2027-01-02T11:00:00-04:00'));
  await p.addInitScript(()=>{ window.MIS_TOP_PRUEBA=1; window.AL_DIA_BONO_PRUEBA=1; });
  await p.goto('file://'+PED); await p.waitForTimeout(300);
  await p.evaluate(()=>{ CARGA_GEN++; clearTimeout(CARGA_TIMER); clearInterval(CARGA_TIC); if(AUTO_TIMER) clearInterval(AUTO_TIMER); CARGA_ESTADO='ok'; ULTIMO_ERROR=''; CONNECTED=true; UNLOCKED=true; localStorage.removeItem(LS_PEND);
    window.W=ms=>new Promise(r=>setTimeout(r,ms)); var ts=(f,h)=>new Date(f+'T'+(h||'10:00')+':00-04:00').getTime(), n=0;
    window.V=(id,v,f,bs,o)=>{ n++; return Object.assign({ id:id, oc:'12-'+(100+n), nota:String(1250+n), cliente:'CLIENTE '+id.toUpperCase(), celular:'7000'+(1000+n), zona:'Norte', turno:'AM', direccion:'x', maps:'https://www.google.com/maps?q=-17.7,-63.1', fecha:f, vendedor:v, ts:ts(f), entregado:false,
      productos:[{ desc:'COLCHON SEMIORTOP.', medida:'90x190', codigo:'COLT0045', cant:1, precio:bs }], saldo:0, acuenta:0, pagado:true, metodoPago:'~Efectivo '+bs+' @'+f+' #'+(1250+n) }, o||{}); };
    window.RET=(id,v,f,bs,tick)=>filaDeRetiro({ id:'__ret_'+id+'__', fecha:f, ts:ts(f,'17:00'), entrega:v, retira:'Eduardo Añez', monto:bs, tipo:'No facturado', notas:['2287'], garantia:'', tick:tick||[] });
    window.L=[]; window.S=[]; apiList=()=>Promise.resolve({ ok:true, pedidos:JSON.parse(JSON.stringify(L)) }); apiSave=x=>{ S.push(JSON.parse(JSON.stringify(x))); var i=L.findIndex(y=>y.id===x.id); if(i>=0) L[i]=JSON.parse(JSON.stringify(x)); else L.push(x); return Promise.resolve({ ok:true, pedido:x }); };
    window.poner=async l=>{ L=l; await refrescarEstado(); ULTIMO_ERROR=''; await W(150); };
    window.efe=(v,ym)=>{ var o=cuadreEfectivo({ modo:'mes', val:ym },'').filas.find(x=>mismoVendedor(x.nombre,v))||{}; return { cob:o.cobrado, ret:o.ret, falta:o.falta, sobra:o.sobra, dev:o.dev||0, repo:o.repo||0 }; };
    window.cubs=()=>{ var P=efePareo(), o={}; for(var k in P.cob) P.cob[k].forEach(c=>{ o[c.id+'|'+c.j]=c.cub; }); return o; };
  });
  const gs=async()=>{ const L=await p.evaluate(()=>JSON.parse(JSON.stringify(L))); const K=G.waEfeCuentas_(L), S={}; for(const k in K.cob) K.cob[k].forEach(x=>{ S[x.id+'|'+x.j]=Math.round(x.cub*100)/100; }); return S; };
  { const g=fs.readFileSync(path.join(R,'guia-devoluciones.html'),'utf8'), im=[...g.matchAll(/src="([^"]+)"/g)].map(m=>m[1]); chk('0. la guía de devoluciones existe, con sus fotos, y nombra los botones como en el panel', im.length===6 && im.every(f=>fs.existsSync(path.join(R,f))) && ['↩️ Devolver dinero al cliente','💾 Guardar la devolución','📷 Subir la constancia','Se devolvió la diferencia'].every(t=>g.indexOf(t)>=0 && fs.readFileSync(PED,'utf8').indexOf(t)>=0), im); }
  console.log('\n── 1. Devolver toda la venta ──');
  let r=await p.evaluate(async()=>{ await poner([ V('har','Fernando Peinado','2026-12-12',650,{ fecha:'2027-01-05' }), V('otr','Fernando Peinado','2026-12-20',1000), RET('a','Fernando Peinado','2026-12-14',650) ]); showView('conta'); showContaModal('har'); await W(150);
    var o={ antes:efe('Fernando Peinado','2026-12'), btn:!!document.querySelector('.cdv-abre button') }; document.querySelector('.cdv-abre button').click(); await W(200);
    o.guia=[...document.querySelectorAll('.cdv-guia')].map(a=>a.getAttribute('href')).join(); o.form=!!document.getElementById('cdv-f'); o.bs=document.getElementById('cdv-bs').value; ctaDevGuardar('har'); await W(100); o.sinFoto=S.length; o.toast=(document.getElementById('toast')||{}).textContent||'';
    CDV.comps=['constancia123456']; document.getElementById('cdv-e').value='Fernando Peinado'; document.getElementById('cdv-n').value='se arrepintió'; ctaDevGuardar('har'); await W(300);
    var q=findById('har'); o.v={ tot:ventaTotal(q), cob:contaCobrado(q), pagos:contaPagos(q).length, desc:q.productos[0].desc, f:q.fecha, dvl:q.productos[0].dvl, falta:docVentaFalta(q), anu:ventaAnulada(q), uni:pryUnidadesDe(q).u, tienda:esProdDeTienda(q.productos[0]), uso:fotoEnUso('constancia123456'), saldo:q.saldo };
    o.ficha=(document.querySelector('.cdv')||{}).innerText||''; o.img=document.querySelectorAll('.cdv-r .cdv-im').length; o.dic=efe('Fernando Peinado','2026-12'); o.ene=efe('Fernando Peinado','2027-01'); o.cubs=cubs(); o.cua=cuadrePagos({ modo:'mes', val:'2027-01' },'').map(x=>[x.fecha,x.monto,!!x.dev]); return o; });
  chk('1a. la ficha de una venta con pagos ofrece «Devolver dinero al cliente», por todo lo cobrado', r.btn && r.form && r.bs==='650', r.bs);
  chk('1a2. con la guía a mano', r.guia==='guia-devoluciones.html', r.guia);
  chk('1b. sin la constancia no se guarda', r.sinFoto===0 && /constancia/i.test(r.toast), r.toast);
  chk('1c. la venta queda anulada en Bs 0, sin día y sin reservar stock; el pago NO se borra', r.v.tot===0 && r.v.cob===0 && r.v.pagos===1 && r.v.desc==='VENTA ANULADA' && r.v.f==='' && r.v.anu && r.v.uni===0 && r.v.tienda && r.v.saldo===0, r.v);
  chk('1d. la constancia queda guardada, se ve en la ficha y no se puede tirar', r.v.dvl[0].c[0]==='constancia123456' && r.img===1 && r.v.uso && /anulada/i.test(r.ficha), r.ficha);
  chk('1e. no le pide factura', r.v.falta===false);
  chk('1f. la entregó la vendedora: se le descuenta de lo que tenía (1.000 − 650)', r.antes.falta===1000 && r.dic.falta===350, [r.antes, r.dic, r.ene]);
  chk('1g. sale del Cuadre el día de la devolución', JSON.stringify(r.cua)===JSON.stringify([['2027-01-02',-650,true]]), r.cua);
  chk('1h. el servidor descuenta lo mismo, cobro por cobro', JSON.stringify(await gs())===JSON.stringify(r.cubs), [await gs(), r.cubs]);
  r=await p.evaluate(async()=>{ ctaDevAnular('har',0); await W(250); var q=findById('har'); return { tot:ventaTotal(q), desc:q.productos[0].desc, f:q.fecha, t:q.turno, n:devolucionesDe(q).length, ef:efe('Fernando Peinado','2026-12').falta }; });
  chk('1i. deshacerla devuelve la venta como estaba', r.tot===650 && r.desc==='COLCHON SEMIORTOP.' && r.f==='2027-01-05' && r.t==='AM' && r.n===0 && r.ef===1000, r);
  r=await p.evaluate(async()=>{ await poner([ V('har','Fernando Peinado','2026-11-28',650,{ fecha:'2026-12-03', turno:'PM' }) ]); var o={}, q=()=>findById('har'), mes0=ventaMes(q()); showContaModal('har'); cdvAbrir('har',true); await W(150); CDV.comps=['constancia123456']; ctaDevGuardar('har'); await W(250);
    o.f=q().fecha; var n=S.length; editPedido('har'); toggleEntregado('har'); ctaBorrarPago('har',0); ctaCambiarProductos('har'); repetirPedido('har'); cambiarTurno('har','AM'); await W(150); o.frena=S.length===n && ventaAnulada(q()) && !EDIT_ID; showContaModal('har'); await W(150); o.bot=[...document.querySelectorAll('#modal-box button')].filter(b=>b.offsetParent && !b.closest('.cdv') && !b.classList.contains('modal-x')).map(b=>b.textContent.trim());
    o.hereda=!!heredarMarcas([{ desc:ANU_TXT, cant:1 }], q().productos)[0].anu; o.tr4=tr4EsVenta(q()); o.cli=cliEntra(q()); ctaDevAnular('har',0); await W(250); o.vuelve=[q().fecha, q().turno, ventaMes(q())===mes0, ventaTotal(q()), q().productos[0].desc];
    o.sinM=(()=>{ var z=V('sm','Maria Flores','2026-12-02',500,{ metodoPago:'Efectivo %abcdefghijkl' }); return z; })(); await poner([ o.sinM ]); findById('sm').cobradoBs=500; showContaModal('sm'); CTA_DEV_AB='sm'; CDV={ id:'sm', comps:['constancia123456'], v:{ todo:true }, sube:0 }; n=S.length; ctaDevGuardar('sm'); await W(150); o.sm=S.length===n; delete o.sinM;
    await poner([ V('tt','Fernando Peinado','2026-12-12',1000), V('tu','Fernando Peinado','2026-12-13',650) ]); showContaModal('tu'); cdvAbrir('tu',true); await W(150); CDV.comps=['constancia123456']; document.getElementById('cdv-e').value='Fernando Peinado'; ctaDevGuardar('tu'); await W(250); var T=cuadreEfectivo({ modo:'todo', val:'' },'').filas.find(x=>/Fernando Pei/.test(x.nombre)); o.todo=T.falta; return o; });
  chk('1n. (Fable) una venta con el día pasado conserva su mes al anularla y al deshacerla', r.f==='2026-12-03' && JSON.stringify(r.vuelve)===JSON.stringify(['2026-12-03','PM',true,650,'COLCHON SEMIORTOP.']), r.vuelve);
  chk('1o. (Fable) la anulada no se edita, no se marca, no se repite ni se le borran pagos; la ficha es solo para leer', r.frena && r.bot.join()==='Cerrar' && r.hereda && !r.tr4 && !r.cli, r);
  chk('1p. (Fable) una «PAGADA sin monto» primero pide el monto', r.sm);
  chk('1q. (Fable) en «Todo» el Cuadre también descuenta lo que devolvió', r.todo===1000, r.todo);
  chk('1r. el bot no le escribe al cliente de una venta anulada', (G.waNoCliente_({ id:'x', oc:'12-1', fecha:'2027-01-05', vendedor:'Maria Flores', celular:'70001001', productos:[{ desc:'VENTA ANULADA', anu:{} }] },'2027-01-02')||{}).m==='venta anulada');
  r=await p.evaluate(async()=>{ await poner([ V('har','Fernando Peinado','2026-12-12',650), RET('a','Fernando Peinado','2026-12-14',650) ]); var A=async q=>{ showContaModal('har'); cdvAbrir('har',true); await W(150); CDV.comps=['constancia123456']; document.getElementById('cdv-e').value=q; document.getElementById('cdv-f8').value='2026-12-21'; ctaDevGuardar('har'); await W(250); var e=efe('Fernando Peinado','2026-12'); return e; };
    var o={ caja:await A('Contabilidad') }; ctaDevAnular('har',0); await W(200); o.mano=await A('Fernando Peinado'); o.cubs=cubs(); document.getElementById('cua-mes').value='2026-12'; segSet('cua-mode','mes'); segSet('cta-tab','cuadre'); setContaTab('cuadre'); await W(150); o.tab=document.getElementById('cua-retiros').innerText.replace(/\s+/g,' '); return o; });
  chk('1j. si la entregó la caja, a la vendedora no le falta ni le sobra nada', r.caja.falta===0 && !r.caja.sobra && !r.caja.repo, r.caja);
  chk('1k. si la puso de su bolsillo (ya había entregado todo), dice que hay que reponérsela', r.mano.falta===0 && r.mano.repo===650 && /reponérselos/.test(r.tab), [r.mano, r.tab.slice(0,300)]);
  chk('1l. y el servidor igual', JSON.stringify(await gs())===JSON.stringify(r.cubs));
  /* azar: página y servidor emparejan igual con devoluciones de la mano */
  let mal=0, N=0; for(let i=0;i<60;i++){ const W1=await p.evaluate(async i=>{ var s=i*7919+13, rnd=()=>{ s=(s*1103515245+12345)&0x7fffffff; return s/0x7fffffff; }, VN=['Fernando Peinado','Maria Flores'], l=[], k=3+Math.floor(rnd()*7), dia=()=>'2026-12-'+('0'+(1+Math.floor(rnd()*28))).slice(-2);
      for(var j=0;j<k;j++){ var f=dia(), bs=100*(1+Math.floor(rnd()*9)), v=VN[Math.floor(rnd()*2)], q=V('z'+j,v,f,bs); if(rnd()<0.4) q.productos[0].dvl=[{ t:new Date(f+'T18:00:00-04:00').getTime(), f:dia(), bs:bs, m:'Efectivo', e:VN[Math.floor(rnd()*2)], h:rnd()<0.8?1:0, c:['x'] }]; l.push(q); }
      for(var j=0;j<2+rnd()*3;j++) l.push(RET('r'+j, VN[Math.floor(rnd()*2)], dia(), 100*(1+Math.floor(rnd()*15)))); L=l; STATE=mergePending(JSON.parse(JSON.stringify(l))); EFE_MEMO=null; return cubs(); }, i); N++; if(JSON.stringify(W1)!==JSON.stringify(await gs())) mal++; }
  chk('1m. 60 combinaciones al azar: la página y el servidor dan lo mismo', mal===0, [N,mal]);
  console.log('\n── 2. Los botones del cierre ──');
  r=await p.evaluate(async()=>{ await poner([ V('d1','Midori Saavedra','2026-12-10',3000,{ pagado:false, saldo:2000, metodoPago:'~QR BISA 1000 @2026-12-10 #9 %abcdefghijkl' }), V('e1','Midori Saavedra','2027-01-02',500) ]); segSet('cta-tab','ventas'); setContaTab('ventas'); segSet('cta-mode','mes'); document.getElementById('cta-mes').value='2027-01'; setContaModo('mes'); await W(100);
    nxCierreAbrir(); document.getElementById('nx-cierre-mes').value='2026-12'; nxCierreResumen(); var q=t=>[...document.querySelectorAll('.c3-it')].find(x=>t.test(x.innerText)), o={}; q(/con saldo/).querySelector('button').click(); await W(250);
    o.mes=document.getElementById('cta-mes').value; o.cua=document.getElementById('cua-mes').value; o.txt=document.getElementById('modal-box').innerText; return o; });
  chk('2. «Ver quiénes» abre diciembre y nombra al que debe', r.mes==='2026-12' && r.cua==='2026-12' && /CLIENTE D1/.test(r.txt), [r.mes, r.txt.slice(0,160)]);
  console.log('\n── 3. El mes en Mis pedidos y el bono ──');
  r=await p.evaluate(async()=>{ closeModal(); var M={ m:{ '2026-12':{ vd:{ 'Isabel Robledo':[1000,2000], 'Maria Flores':[1000,2000], 'Midori Saavedra':[9000,9999] } } } }, tit={ desc:'COLCHON TITANIO ICE', medida:'160x190', codigo:'CH1201', cant:1 };
    var T=(id,v,f,bs)=>V(id,v,f,bs,{ entregado:true, productos:[Object.assign({ precio:bs, fdoc:'F', fdocn:'1' }, tit)] });
    var S={ v:1, s:{} }; ['2026-12-07','2026-12-14','2026-12-21','2026-12-28'].forEach(function(l,i){ var por={ 'Isabel Robledo':{ r:0 }, 'Maria Flores':{ r:i===1?1:0, d:i===1?'Factura (2 ventas)':'' }, 'Midori Saavedra':{ r:0 } }; S.s[l]={ t:1, por:por, n:{ t:1, por:por } }; });
    await poner([ T('i1','Isabel Robledo','2026-12-10',5000), T('m1','Maria Flores','2026-12-11',5000), T('s1','Midori Saavedra','2026-12-12',5000), T('s2','Midori Saavedra','2027-01-02',700), filaSistema(META_ID,'metas',JSON.stringify(Object.assign({ v:1 },M))), filaSistema(AL_DIA_SEM_ID,'foto',JSON.stringify(S)) ]);
    showView('mis'); MIS_TODOS=true; renderMis(); await W(250); var B={}; bonoTitDatos('2026-12').forEach(x=>{ B[x.v]=[x.est, bonoTitPorque(x).join(' | ')]; }); var o={ B:B, caja:(document.getElementById('bono-tit')||{}).innerText||'' };
    MIS_TODOS=false; document.getElementById('mis-vendedor').value='Midori Saavedra'; renderMis(); await W(200); o.op=[...document.getElementById('mis-mes').options].map(x=>x.text); misMesElegir('2026-12'); await W(200); o.res=document.getElementById('mis-mes-res').innerText; o.lista=document.getElementById('mis-lista').innerText; misMesElegir(''); await W(150); o.lista2=document.getElementById('mis-lista').innerText; UNLOCKED=false; MIS_TODOS=true; o.sinClave=bonoTitEqHtml(); return o; });
  chk('3a. cobra la que pasó la mínima y estuvo al día', r.B['Isabel Robledo'] && r.B['Isabel Robledo'][0]==='si', r.B);
  chk('3b. no cobra la que tuvo un lunes en rojo, y dice cuál y qué', r.B['Maria Flores'][0]==='no' && /14\/12 en rojo: Factura/.test(r.B['Maria Flores'][1]), r.B['Maria Flores']);
  chk('3c. ni la que no llegó a la mínima', r.B['Midori Saavedra'][0]==='no' && /no llegó a su mínima/.test(r.B['Midori Saavedra'][1]), r.B['Midori Saavedra']);
  chk('3d. la caja está en «Ver todos», con diciembre puesto, y no sin la contraseña', /Diciembre de 2026/.test(r.caja) && /Lo cobran 1 de 3/.test(r.caja) && r.sinClave==='', r.caja.slice(0,160));
  chk('3e. en Mis pedidos se elige el mes: solo lo de diciembre, con lo vendido y su bono', r.op.length===3 && /Bs 5\.000/.test(r.res) && /no cobra/.test(r.res) && /CLIENTE S1/i.test(r.lista) && !/CLIENTE S2/i.test(r.lista) && /CLIENTE S2/i.test(r.lista2), [r.op, r.res]);
  r=await p.evaluate(async()=>{ UNLOCKED=true; MIS_TODOS=false; var E=(id,c,f,o)=>V(id,'Eduardo Añez',f,1000,Object.assign({ cliente:c },o||{}));
    await poner([ E('k1','MULTICENTER','2026-12-10',{ pagado:false, saldo:1000, metodoPago:'' }), E('k2','Multicenter.','2027-01-04'), E('k3','TIENDA AMIGA ER S.A.','2026-12-11'), E('k4','Roho','2026-12-12'), V('k5','Maria Flores','2026-12-12',500) ]);
    var mv=document.getElementById('mis-vendedor'), S=document.getElementById('mis-cli'), n=()=>document.getElementById('mis-lista').children.length, o={}; mv.value='Eduardo Añez'; renderMis(); await W(200); o.op=[...S.options].map(x=>x.text); o.ve=!S.hidden;
    misCliElegir('Multicenter'); await W(200); o.multi=document.getElementById('mis-lista').innerText; o.res=document.getElementById('mis-mes-res').innerText; misMesElegir('2026-12'); await W(200); o.dic=STATE.filter(misFiltroPasa).filter(x=>mismoVendedor(x.vendedor,'Eduardo Añez')).map(x=>x.id); mv.value='Maria Flores'; renderMis(); await W(200); o.maria=S.hidden; o.cli=MIS_CLI; return o; });
  chk('3f. Eduardo filtra por cliente (los nombres escritos distinto van juntos) y ve cuánto debe', r.ve && r.op.length===4 && /^Multicenter \(2\) · debe Bs 1\.000/.test(r.op[1]) && !/TIENDA AMIGA/i.test(r.multi) && /Multicenter/.test(r.res) && /Falta cobrar Bs 1\.000/.test(r.res), [r.op, r.res]);
  chk('3g. se combina con el mes, y las demás vendedoras no lo tienen', JSON.stringify(r.dic)==='["k1"]' && r.maria && r.cli==='', r);
  console.log('\n── 4. El bot no confirma lo que no hay ──');
  const P=(x,o)=>Object.assign({ id:'q1', fecha:'2027-01-04', oc:'01-001', vendedor:'Maria Flores', productos:[Object.assign({ desc:'TITANIO ICE', medida:'160x190', codigo:'CH1201', cant:1 }, x)] }, o), B={ hoy:'2027-01-02', hora:17 };
  const log=(f,l)=>({ [G.WA_PLOG_ID||'__prod_log__']:{ observaciones:JSON.stringify({ v:2, f, h:'15:10', t:1, L:[l], Ln:1 }) } }), l=['q1|0','TITANIO ICE 160×190',1,'2027-01-04','','ta'];
  chk('4a. marcado ✗: no sale; marcado ✔ o sin marcar: sale', !!G.waSinUnidad_(P({ chk:'no' }),{},B) && !G.waSinUnidad_(P({ chk:'ok' }),{},B) && !G.waSinUnidad_(P({}),{},B));
  chk('4b. el Excel de hoy lo dejó sin unidad: no sale (salvo que logística lo marcó ✔)', !!G.waSinUnidad_(P({}),log('2027-01-02',l),B) && !G.waSinUnidad_(P({ chk:'ok' }),log('2027-01-02',l),B) && !G.waSinUnidad_(P({}),log('2027-01-01',l),B));
  chk('4d. lo marcado «📥 recoger» lo trae logística: no lo frena', !G.waSinUnidad_(P({ chk:'im' }),log('2027-01-02',l),B));
  chk('4c. un protector o una sábana no lo frenan', !G.waSinUnidad_(P({ desc:'PROTECTOR', codigo:'', chk:'no' }),{},B));
  chk('5. sin errores en la página', !er.length, er); console.log('\n'+PASS+' bien · '+FAIL+' mal'); await b.close(); process.exit(FAIL?1:0);
})();
