/* 🧾🛑 EL RECIBO DEL RETIRO TIENE QUE COINCIDIR (24/12/2026; dueño: «¿por qué permitís guardar un retiro si el comprobante no coincide y tampoco lo
   marcado?»). La página contra el .gs real (banco de test_conta_cambiar_prod.js); lo que «lee» Claude lo pone la prueba. Datos inventados.
   La parte del servidor (la pregunta, la hoja, la limpieza) está en test_retiro_recibo_gs.js. */
const fs=require('fs'), path=require('path');
const pre=fs.readFileSync(path.join(__dirname,'test_conta_cambiar_prod.js'),'utf8').split('(async () => {')[0];
const { chromium, servidor, pedido, INIT, AYUDAS } = new Function('require', pre+'\nreturn {chromium,servidor,pedido,INIT,AYUDAS};')(require);
const PAG=process.env.PEDIDOS || path.resolve('pedidos.html'), D='2026-12-16', TS=(d,h)=>Date.parse(d+'T'+(h||'10:00')+':00-04:00');
let ok=0, mal=0; const chk=(l,c,v)=>{ c?ok++:mal++; console.log((c?'✓ ':'✗ ')+l+(v!=null?(' · '+JSON.stringify(v).slice(0,460)):'')); };
const V=(id,m,doc,f)=>pedido({ id, vendedor:'Mauricio Merida', cliente:'V '+id, oc:'12-9'+id, nota:'10'+id, ts:TS(f||'2026-12-14'), fecha:f||'2026-12-14', saldo:0, pagado:true, metodoPago:'~Efectivo '+m+' @'+(f||'2026-12-14')+' #10'+id, productos:[{desc:'X',cant:1,precio:m,fdoc:doc,fdocn:'8'+id}] });
const R=(id,m,nota,t,fotos,o)=>Object.assign({ id, vendedor:'Mauricio Merida', acuenta:m, nota, zona:'FACTURADO', chofer:'Eduardo Añez', ts:TS('2026-12-14','19:00'), cliente:'RETIRO', productos:[], garantia:t?('efe:'+t):'', fotos:fotos||[] }, o);
/* lo que Claude leería en cada foto */
const F={ F3568:{ L:[{n:'3568',m:1480,l:1480,nt:['1044']}] }, F3569:{ L:[{n:'3569',m:1000,l:1000,nt:['1045']}] }, FDUDA:{ L:[{n:'3570',m:1960,l:1860,nt:[]}] }, FUS:{ L:[{n:'3600',m:0,l:0,us:120,nt:[]}] },
  FTC:{ L:[{n:'3601',m:0,l:0,us:100,tc:6.96,nt:[]}] }, FDOS:{ L:[{n:'71',m:60,l:60,nt:[]},{n:'72',m:40,l:40,nt:[]}] }, FCOL:{ L:[] }, FBORR:{ le:false, L:[] }, FDEP:{ L:[], dm:1000, dn:'99887' }, FDEP100:{ L:[], dm:100, dn:'5' }, FSINN:{ L:[{n:'',m:1000,l:1000,nt:[]}] }, FMIT:{ L:[{n:'81',m:50,l:50,nt:[]},{n:'82',m:50,l:50,nt:[]}] } };
(async()=>{
  const br=await chromium.launch(), errs=[];
  const app=async(filas, unlock)=>{
    const s=servidor(); filas.forEach(f=>{ const r=s.guardar(f); if(!r.ok) throw Error('semilla '+JSON.stringify(r)); });
    const ctx=await br.newContext({ timezoneId:'America/La_Paz', serviceWorkers:'block', viewport:{width:1300,height:900} }); await ctx.exposeFunction('__gs', b=>s.post(b)); await ctx.addInitScript(INIT); await ctx.route(/^https?:/, r=>r.abort());
    const p=await ctx.newPage(); p.on('pageerror',e=>errs.push(e.message)); p.on('dialog',d=>d.accept()); await p.clock.setFixedTime(new Date(TS(D,'16:00'))); await p.goto('file://'+PAG); await p.evaluate(AYUDAS);
    await p.evaluate(async([u,F])=>{ UNLOCKED=u; CONNECTED=true; window.PREG_PRUEBA=true; window.RET_IA_PRUEBA=true; window.RETIRO_TICK_PRUEBA=true; clearInterval(AUTO_TIMER); CARGA_GEN++; clearTimeout(CARGA_TIMER); window._t=[]; toast=function(m){ _t.push(m); };
      window._ia=[]; window._demora=0; var post=apiPost; apiPost=async function(b){ if(b.action!=='iaComprobantes') return post(b); if(b.que!=='recibo') return { ok:true, res:{} }; _ia.push([b.leer?'leer':'gasta', b.fotos.join()]); if(_demora) await esperar(_demora); if(window._cae) throw new Error('tardo');
        var res={}; if(!b.leer) b.fotos.forEach(function(f){ if(F[f]) res[f]=Object.assign({ rec:1, le:true, L:[] }, F[f]); }); return { ok:true, res:res, pendientes:[], estado:window._estado||'' }; };
      await refrescarEstado(); SERVER_VER='2026-12-24-c'; EFE_MEMO=null;
      window.carga=async function(o, espera){ RIA.res={}; RIA.err={}; RIA.lee={}; RIA.parado=0; _t=[]; abrirRetiros(); Object.assign(RET_FORM,{ entrega:'Mauricio Merida', retira:'Eduardo Añez', monto:'1000', notas:['3569'], tipo:'Facturado', tipoMano:true, fecha:'2026-12-16', fotos:['F3569'] }, o); renderRetiros(); guardarRetiroForm(); await esperar(espera||700); await quieto(); return ver(); };
      window.ver=function(){ var q=document.querySelector('.preg-ov'); return { cartel:q?q.innerText.replace(/\s+/g,' ').slice(0,420):'', t:_t[_t.length-1]||'', form:RET_FORM.monto }; };
      window.toca=async function(si){ var b=document.querySelector(si?'.preg-si':'.preg-no')||document.querySelector('.preg-ov button'); if(b) b.click(); await esperar(300); await quieto(); };
    }, [unlock===true, F]);
    const n=()=>s.sh._datos.filter(f=>/^__ret_/.test(f[0])).length; return { s, p, ctx, n, ev:(f,a)=>p.evaluate(f,a) };
  };
  let A, r;
  /* ── 1. El caso real: Bs 1.000 «recibo 3569» con la foto del 3568 por 1.480 ── */
  A=await app([V('44',1480,'F'),V('45',1000,'F'),R('__ret_a__',1480,'1044','44|2026-12-14|1480',['F3568'])]);
  r=await A.ev(()=>carga({ fotos:['F3568'] }));
  chk('1a. ⚠️ la foto es del recibo 3568 por Bs 1.480 y el retiro dice 1.000 con el 3569: NO se guarda, y dice qué lee', A.n()===1 && /3568/.test(r.cartel) && /1\.480/.test(r.cartel) && /1\.000/.test(r.cartel) && /administración/.test(r.cartel) && r.form==='1000', r);
  chk('1b. ⚠️ y avisa que esa foto ya es de otro retiro', /Esa foto es la del retiro de Bs 1\.480/.test(r.cartel), r.cartel);
  await A.ev(()=>toca(false));
  r=await A.ev(()=>carga({})); chk('1c. control: con la foto del 3569 por Bs 1.000 se guarda solo, sin preguntar', A.n()===2 && !r.cartel, r);
  r=await A.ev(()=>carga({})); chk('1d. ⚠️ otra vez (como el del 16/12): ya no queda ninguna venta sin recoger y el recibo ya está usado: NO se guarda', A.n()===2 && /No hay ventas en efectivo/.test(r.cartel) && /recibo 3569 ya está/.test(r.cartel), r);
  await A.ctx.close();
  /* ── 2. Con la contraseña ── */
  A=await app([V('45',1000,'F')], true);
  r=await A.ev(()=>carga({ fotos:['F3568'] })); chk('2a. con la contraseña pregunta', A.n()===0 && /Guardar igual|guardar igual/.test(r.cartel), r);
  await A.ev(()=>toca(false)); chk('2b. «Volver» no guarda', A.n()===0);
  r=await A.ev(async()=>{ await carga({ fotos:['F3568'] }); await toca(true); return { mal:retirosMal().length, rok:(retirosTodos()[0]||{}).rok }; });
  chk('2c. «Está bien» lo guarda, queda anotado quién lo aceptó y no sale en rojo', A.n()===1 && r.mal===0 && r.rok && !!r.rok.q, r);
  r=await A.ev(async()=>{ RIA.res={}; RIA.err={}; await refrescarEstado(); var x=retirosTodos()[0]; var ok1=retAceptado(x); x.monto=999; return { ok1:ok1, ok2:retAceptado(x) }; });
  chk('2d. lo aceptado vuelve de la planilla, y vale solo para ese monto', r.ok1===true && r.ok2===false, r); await A.ctx.close();
  /* ── 3. Lo que se lee ── */
  const mira=(o)=>A.ev(o=>{ RIA.res={}; Object.keys(o.F).forEach(k=>RIA.res[k]=Object.assign({rec:1,le:true,L:[]},o.F[k])); RETIROS=[]; return riaMirar(Object.assign({ id:'', monto:1000, notas:['3569'], fotos:['F3569'], entrega:'Mauricio Merida', retira:'Eduardo', fecha:'2026-12-16' }, o.r)); }, { F, r:o });
  A=await app([]);
  chk('3a. el N° con ceros es el mismo (003569)', (await mira({ notas:['003569'] })).k==='ok');
  chk('3b. ⚠️ mismo monto pero otro N° de recibo: no coincide', (r=await mira({ notas:['3571'] })).k==='no' && /3569/.test(r.txt), r);
  chk('3c. si anotaron la nota de venta que dice el concepto (#1045), vale', (await mira({ notas:['1045'] })).k==='ok');
  chk('3d. casilla y letras no dicen lo mismo (1.960 / 1.860): vale cualquiera de las dos', (await mira({ monto:1860, notas:['3570'], fotos:['FDUDA'] })).k==='ok');
  chk('3e. en dólares sin tipo de cambio: por verificar, no frena', (r=await mira({ monto:1167, notas:['3600'], fotos:['FUS'] })).k==='pe', r);
  chk('3f. en dólares con tipo de cambio: hace la cuenta', (await mira({ monto:696, notas:['3601'], fotos:['FTC'] })).k==='ok');
  chk('3g. dos recibos en la foto que suman el retiro', (await mira({ monto:100, notas:['71','72'], fotos:['FDOS'] })).k==='ok');
  chk('3h. ⚠️ la foto no es un recibo', (r=await mira({ fotos:['FCOL'] })).k==='no', r);
  chk('3i. ⚠️ (Fable 1) borrosa: pide una más clara, no se guarda', (r=await mira({ fotos:['FBORR'] })).k==='no' && /más clara/.test(r.txt), r);
  chk('3j. depósito al banco por ese monto', (await mira({ retira:'DEPOSITADO AL BANCO', notas:['1'], fotos:['FDEP'] })).k==='ok');
  chk('3j2. ⚠️ (Fable 2) un comprobante de banco no respalda plata que recibió una persona', (r=await mira({ fotos:['FDEP'] })).k==='no' && /DEPOSITADO/i.test(r.txt), r);
  chk('3j3. ⚠️ (Fable 3) recibo sin el N° a la vista: no', (r=await mira({ fotos:['FSINN'] })).k==='no' && /N° del recibo/.test(r.txt), r);
  chk('3j4. (Fable 7) el N° pegado a letras es el mismo', (await Promise.all(['N°3569','Nº3569','R-3569','Rec.3569','3.569','3569-A'].map(n=>mira({ notas:[n] })))).every(x=>x.k==='ok'));
  chk('3j5. (Fable 10) un chofer con otra foto no se frena', (await mira({ fotos:['FCOL'], entrega:'Ysrael' })).k==='ok');
  chk('3k. ⚠️ sin foto: una vendedora, no; un chofer, sí', (await mira({ fotos:[] })).k==='sf' && (await mira({ fotos:[], entrega:'Ysrael' })).k==='ok');
  chk('3l. sin leer todavía: por verificar', (await mira({ fotos:['OTRA'] })).k==='pe'); await A.ctx.close();
  /* ── 4. Que nunca trabe ni guarde otra cosa ── */
  A=await app([V('45',1000,'F')]);
  r=await A.ev(async()=>{ window._cae=true; var x=await carga({}); window._cae=false; return x; }); chk('4a. si Claude no contesta, se guarda y queda «por verificar»', A.n()===1 && !r.cartel, r); await A.ctx.close();
  A=await app([V('45',1000,'F')]);
  r=await A.ev(async()=>{ window._demora=600; carga({}, 1500); await esperar(250); document.getElementById('ret-monto').value='10'; await esperar(1600); return ver(); }); chk('4b. ⚠️ si cambia el formulario mientras se lee, no se guarda nada y lo dice', A.n()===0 && /cambiaste el formulario/.test(r.t), r); await A.ctx.close();
  A=await app([V('45',1000,'F')]);
  r=await A.ev(async()=>{ SERVER_VER='2026-12-24-a'; return carga({ fotos:['F3568'] }); }); chk('4c. con el servidor de antes no se pide la lectura (no la entiende) y se guarda', A.n()===1 && (await A.ev(()=>_ia.length))===0, r); await A.ctx.close();
  A=await app([V('45',1000,'F')]);
  r=await A.ev(()=>carga({ monto:'1500' })); chk('4d. ⚠️ más plata que las ventas tildadas (1.500 con 1.000): no se guarda', A.n()===0 && /expliquen Bs 500/.test(r.cartel), r); await A.ctx.close();
  /* ── 5. Las dos ── */
  A=await app([V('46',60,'F'),V('47',40,'R')]);
  r=await A.ev(()=>carga({ monto:'100', montoF:'60', notas:['71'], notasR:['72'], tipo:'Ambos', fotos:['FDOS'] })); chk('5a. «Las dos»: cada mitad con su recibo de la misma foto, se guardan', A.n()===2 && !r.cartel, r); await A.ctx.close();
  A=await app([V('46',60,'F'),V('47',40,'R')]);
  r=await A.ev(()=>carga({ monto:'100', montoF:'60', notas:['71'], notasR:['73'], tipo:'Ambos', fotos:['FDOS'] })); chk('5b. ⚠️ si una mitad no coincide, ninguna', A.n()===0 && /No facturado: La foto es del recibo 72/.test(r.cartel), r); await A.ctx.close();
  A=await app([V('46',50,'F'),V('47',50,'R')]);
  r=await A.ev(async()=>{ var x=await carga({ monto:'100', montoF:'50', notas:['81'], notasR:['82'], tipo:'Ambos', fotos:['FMIT'] }); x.mal=retirosMal().map(y=>y.txt); return x; }); chk('5c. ⚠️ (Fable 11) mitades iguales: se guardan y NO salen en rojo', A.n()===2 && !r.cartel && !r.mal.length, r); await A.ctx.close();
  A=await app([V('46',60,'F'),V('47',40,'R')]);
  r=await A.ev(async()=>{ RET_DEPOSITAN.push('Mauricio Merida'); var x=await carga({ retira:RET_DEPOSITO, monto:'100', montoF:'60', notas:['5'], notasR:['5'], tipo:'Ambos', fotos:['FDEP100'] }); x.mal=retirosMal().map(y=>y.txt); return x; }); chk('5d. ⚠️ (Fable 5) un solo depósito para las dos mitades: se guardan y no salen en rojo', A.n()===2 && !r.cartel && !r.mal.length, r); await A.ctx.close();
  /* ── 5e. Corregir lo que ya estaba ── */
  A=await app([V('46',60,'F','2026-11-14'),R('__ret_v__',60,'9','',[],{ts:TS('2026-11-14','12:00')}),V('45',1000,'F'),R('__ret_w__',1000,'3569','45|2026-12-14|1000',['FUS'],{ts:TS('2026-12-14','12:00')})]);
  r=await A.ev(async()=>{ abrirRetiros(); editarRetiro('__ret_v__'); await esperar(200); document.getElementById('ret-obs').value='corregida'; guardarRetiroForm(); await esperar(500); await quieto(); return ver(); }); chk('5e. (Fable 6) un retiro de noviembre sin foto se corrige como siempre', !r.cartel && /corregida/.test(A.s.fila('__ret_v__').observaciones), r);
  r=await A.ev(async()=>{ UNLOCKED=true; RIA.res={}; await riaPedir(['FUS']); renderRetiros(); var b=document.getElementById('ret-pe'); return { t:b?b.innerText.replace(/\s+/g,' '):'', rojo:retirosMal().length }; }); chk('5f. ⚠️ (Fable 1) lo que no se pudo verificar se ve, en ámbar', /por verificar/i.test(r.t) && /dólares/.test(r.t) && r.rojo===0, r); await A.ctx.close();
  A=await app([V('45',1000,'F')]);
  r=await A.ev(async()=>{ window._demora=500; carga({}, 1); await esperar(150); document.getElementById('retiros-overlay').style.display='none'; await esperar(900); return ver(); }); chk('5g. (Fable 13) cerrar la ventana mientras se lee: no se guarda, y lo dice', A.n()===0 && /cerraste la ventana/.test(r.t), r); await A.ctx.close();
  /* ── 6. Lo ya cargado se marca en rojo ── */
  A=await app([V('44',1480,'F'),V('45',1000,'F'),R('__ret_a__',1480,'1044','44|2026-12-14|1480',['F3568']),R('__ret_b__',1000,'3569','45|2026-12-14|1000',['F3568'],{ts:TS('2026-12-14','12:00')}),R('__ret_c__',1000,'3569','',['F3568'],{ts:TS('2026-12-16','12:00')}),R('__ret_d__',300,'9','',[],{observaciones:'🤖 Lo cargó el bot: x', vendedor:'Ysrael'})], true);
  r=await A.ev(async()=>{ abrirRetiros(); await esperar(900); var b=document.getElementById('ret-mal'); segSet('cua-mode','mes'); document.getElementById('cua-mes').value='2026-12'; return { ids:retirosMal().map(x=>x.r.id).sort(), txt:b?b.innerText.replace(/\s+/g,' '):'', al:(cuadreAlertas(cuadrePagos()).filter(x=>x.k==='retmal')[0]||{}).txt, ia:_ia, rep:!!document.getElementById('ret-repetidos') }; });
  chk('6a. ⚠️ los tres de Mauricio: el de 1.480 está bien, los dos de 1.000 salen en rojo (y el del 16 además sin ventas)', r.ids.join()==='__ret_b__,__ret_c__' && /No tiene ninguna venta detrás/.test(r.txt) && /3568/.test(r.txt), r);
  chk('6b. sale también en el Cuadre, y el repetido aparte', /2<\/b> retiros/.test(r.al||'') && r.rep, r.al);
  chk('6c. cada foto se pide una sola vez, y primero lo ya leído (no gasta)', JSON.stringify(r.ia)==='[["leer","F3568"],["gasta","F3568"]]', r.ia);
  r=await A.ev(async()=>{ retirosMalOk('__ret_b__'); await toca(true); return retirosMal().map(x=>x.r.id); }); chk('6d. «Está bien así» (con la contraseña) lo saca', r.join()==='__ret_c__' && /rok/.test(JSON.stringify(A.s.fila('__ret_b__').productos)), r);
  r=await A.ev(async()=>{ UNLOCKED=false; retirosMalOk('__ret_c__'); var q=!!document.querySelector('.preg-si'); UNLOCKED=true; return { q:q, n:retirosMal().length }; }); chk('6e. sin la contraseña, no', !r.q && r.n===1, r);
  await A.ctx.close();
  A=await app([V('46',60,'F'),V('99',5,'F','2026-12-15'),R('__ret_e__',100,'71','46|2026-12-14|60;47|2026-12-14|40',['FDOS'])], true);
  r=await A.ev(async()=>{ abrirRetiros(); await esperar(700); return (retirosMal()[0]||{txt:[]}).txt.join(' '); }); chk('6f. ⚠️ una venta tildada que después borraron: lo dice con todas las letras', /La venta de Bs 40,00 del 14\/12\/2026 .*ya no está en el panel/.test(r), r);
  r=await A.ev(async()=>{ await toca(false); retirosMalOk('__ret_e__'); await toca(true); var a=retirosMal().length; STATE=STATE.filter(p=>p.id!=='46'); SALDO_GEN++; EFE_MEMO=null; return { a:a, b:(retirosMal()[0]||{txt:[]}).txt.join(' ') }; }); chk('6g. ⚠️ (Fable 12) «está bien así» calla lo que se aceptó, pero no una venta borrada DESPUÉS', r.a===0 && /Bs 60,00 del 14/.test(r.b), r);
  await A.ctx.close();
  /* ── 7. Quién ve qué, y dónde ── */
  const dos=[V('44',1480,'F'),V('45',1000,'F'),R('__ret_b__',1000,'3569','45|2026-12-14|1000',['F3568']),R('__ret_f__',500,'77','',[],{vendedor:'Fernando Peinado'}),R('__ret_g__',500,'77','',[],{vendedor:'Fernando Peinado'})];
  const donde=(rol,yo,un)=>A.ev(async([rol,yo,un])=>{ UNLOCKED=un; quienRol(rol||''); localStorage.setItem('me_mis_vendedor', yo||''); RIA.res={}; RIA.pedidas={}; _ia.length=0; showView('conta'); setContaTab('cuadre'); segSet('cua-mode','mes'); document.getElementById('cua-mes').value='2026-12'; renderCuadre(); await esperar(700); await quieto(); renderCuadre();
    var c=document.getElementById('cua-det-retiros'), b=document.getElementById('cua-ret-mal'); return { caja:b?b.innerText.replace(/\s+/g,' '):'', marcas:(c.innerText.match(/no coincide\b/g)||[]).length, rep:retirosRepetidos().length, ia:JSON.stringify(_ia), al:cuadreAlertas(cuadrePagos()).filter(x=>x.k==='retmal'||x.k==='retdup').length, ventana:document.getElementById('retiros-overlay')&&getComputedStyle(document.getElementById('retiros-overlay')).display }; }, [rol,yo,un]);
  A=await app(dos, true);
  r=await donde('', '', true); chk('7a. ⚠️ con la contraseña: la caja sale abajo, en el detalle de los retiros, SIN abrir «Registrar retiro», con los de todos y la marca en cada renglón', /Mauricio/.test(r.caja) && /Fernando/.test(r.caja) && r.marcas>=3 && r.ventana==='none' && r.rep===1 && r.al===2, r);
  r=await donde('conta', '', false); chk('7b. Contabilidad sin la contraseña: los de todos', /Mauricio/.test(r.caja) && /Fernando/.test(r.caja), r);
  r=await donde('', 'Mauricio Merida', false); chk('7c. ⚠️ una vendedora ve SOLO lo suyo (ni la caja, ni las marcas, ni los repetidos, ni «Revisar antes de cerrar»)', !/Fernando/.test(r.caja) && r.rep===0, r);
  chk('7c2. ⚠️ y su aparato no gasta leyendo fotos: solo lo ya leído', !/gasta/.test(r.ia), r.ia);
  r=await A.ev(()=>{ RIA.res.F3568={ rec:1, le:true, L:[{n:'3568',m:1480,l:1480,nt:['1044']}] }; renderCuadre(); var b=document.getElementById('cua-ret-mal'); return b?b.innerText:''; }); chk('7c3. con la foto ya leída, ve su propio error', /Mauricio/.test(r) && !/Fernando/.test(r), r);
  r=await donde('', 'Carola Chavez', false); chk('7d. ⚠️ otra vendedora no ve nada', !r.caja && !r.marcas && !r.al && !r.rep, r);
  r=await donde('logistica', '', false); chk('7e. logística sin la contraseña, tampoco', !r.caja && !r.al, r);
  /* ── 8. Dólares (el 3661 de Fabián: «cien dólares», TC 11,67 en la observación) ── */
  r=await A.ev(()=>{ RIA.res.FUL={ rec:1, le:true, L:[{n:'3661',m:0,l:100,us:100,nt:['1507']}] }; var b={ id:'', monto:1167, notas:['3661'], fotos:['FUL'], entrega:'Fabián Godoy', retira:'Eduardo', fecha:'2026-12-23' }; return [riaMirar(Object.assign({obs:'SE RECIBIO  EN DOLARES AL  TC 11,67'},b)), riaMirar(Object.assign({obs:''},b)), riaMirar(Object.assign({},b,{obs:'TC 6,96'})), riaMirar(Object.assign({obs:''},b,{monto:100}))]; });
  chk('8. ⚠️ $us 100 no son Bs 100: con el TC de la observación da justo; sin TC, por verificar; con otro TC, no', r[0].k==='ok' && r[1].k==='pe' && r[2].k==='no' && r[3].k!=='ok', r);
  await A.ctx.close(); chk('9. sin errores de JavaScript', !errs.length, errs);
  await br.close(); console.log(ok+' bien · '+mal+' mal'); process.exit(mal?1:0);
})().catch(e=>{ console.error(e); process.exit(2); });
