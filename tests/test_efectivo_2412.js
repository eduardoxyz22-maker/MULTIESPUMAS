/* 💵 EFECTIVO, REVISIÓN DE JARVIS DEL 23/12, PARTE C (24/12/2026): K89 (una entrega parcial se reparte en el orden en que se tildó, aunque después le
   corrijan la fecha a un cobro; la página y el .gs iguales), K77 (el mismo retiro cargado dos veces se ve y se pregunta con la planilla recién leída)
   y K92 (el bot sin candado no pisa lo que otro anotó). Banco de pruebas de test_conta_cambiar_prod.js. Datos inventados. */
const fs=require('fs'), path=require('path');
const pre=fs.readFileSync(path.join(__dirname,'test_conta_cambiar_prod.js'),'utf8').split('(async () => {')[0];
const { chromium, servidor, pedido, INIT, AYUDAS } = new Function('require', pre+'\nreturn {chromium,servidor,pedido,INIT,AYUDAS};')(require);
const PAG=process.env.PEDIDOS || path.resolve('pedidos.html'), D='2026-12-16', TS=(d,h)=>Date.parse(d+'T'+(h||'10:00')+':00-04:00');
let ok=0, mal=0; const chk=(l,c,v)=>{ c?ok++:mal++; console.log((c?'✓ ':'✗ ')+l+(v!=null?(' · '+JSON.stringify(v).slice(0,380)):'')); };
(async()=>{
  const br=await chromium.launch(), errs=[], s=servidor(), G=s.ctx;
  const ctx=await br.newContext({ timezoneId:'America/La_Paz', serviceWorkers:'block' }); await ctx.exposeFunction('__gs', b=>s.post(b)); await ctx.addInitScript(INIT); await ctx.route(/^https?:/, r=>r.abort());
  const p=await ctx.newPage(); p.on('pageerror',e=>errs.push(e.message)); p.on('dialog',d=>d.accept()); await p.clock.setFixedTime(new Date(TS(D,'16:00'))); await p.goto('file://'+PAG); await p.evaluate(AYUDAS);
  await p.evaluate(()=>{ UNLOCKED=true; CONNECTED=true; window.PREG_PRUEBA=true; clearInterval(AUTO_TIMER); CARGA_GEN++; clearTimeout(CARGA_TIMER); window._t=[]; toast=function(m){ _t.push(m); }; window.fin=async function(){ await esperar(60); await quieto(); }; });
  /* ── K89 ── cobros: [id, [[monto, recibo, día, qr?]…]] · retiro: monto + tildes */
  const mk=(id,L)=>pedido({ id, vendedor:'Mirian Salazar', cliente:'V '+id, oc:'12-9'+id, ts:TS('2026-12-14'), fecha:'2026-12-14', saldo:0, pagado:true, rev:1, productos:[{desc:'X',cant:1,precio:500}], metodoPago:L.map(([m,r,f,qr])=>(qr?'QR BISA ':'Efectivo ')+m+' @'+f+' #'+r).join(' + ') });
  const ret=(m,t)=>({ id:'__ret_a__', vendedor:'Mirian Salazar', acuenta:m, nota:'5', zona:'FACTURADO', chofer:'Eduardo', ts:TS('2026-12-15','18:00'), cliente:'RETIRO', productos:[], garantia:'efe:'+t, rev:1 });
  const A='2026-12-15', H='2026-12-16';
  const casos=[
    ['⚠️ parcial 150 (A 100, B 100) y después A cambia de día: a A le tocan 100 y quedan 50 de B', [mk('A',[[100,1,H]]),mk('B',[[100,2,A]]),ret(150,'A|'+A+'|100;B|'+A+'|100')], {A:0,B:50}],
    ['control: sin cambios, igual', [mk('A',[[100,1,A]]),mk('B',[[100,2,A]]),ret(150,'A|'+A+'|100;B|'+A+'|100')], {A:0,B:50}],
    ['⚠️ y si a A le corrigieron el MONTO (100 → 120)', [mk('A',[[120,1,H]]),mk('B',[[100,2,A]]),ret(150,'A|'+A+'|100;B|'+A+'|100')], {A:20,B:50}],
    ['dos cobros iguales del mismo pedido, uno con el día cambiado: cada tilde se queda con el suyo', [mk('A',[[100,1,H],[100,1,A]]),ret(200,'A|2026-12-14|100;A|'+A+'|100')], {A:0}],
    ['control: el tildado pasó a QR, no se lleva otro efectivo de esa venta', [mk('A',[[100,1,A,1],[140,3,H]]),ret(100,'A|'+A+'|100')], {A:140}],
    ['control: entrega completa con los dos corregidos', [mk('A',[[100,1,H]]),mk('B',[[100,2,H]]),ret(200,'A|'+A+'|100;B|'+A+'|100')], {A:0,B:0}]
  ];
  for(const [t,filas,esp] of casos){
    const pg=await p.evaluate(F=>{ STATE=F.filter(x=>x.id.indexOf('__')<0); RETIROS=F.filter(x=>x.id.indexOf('__')===0); EFE_MEMO=null; const o={}; Object.values(efePareo().cob).flat().forEach(c=>{ o[c.id]=r2((o[c.id]||0)+c.m-(c.cub||0)); }); return o; }, filas);
    const gs={}; const K=G.waEfeCuentas_(JSON.parse(JSON.stringify(filas))); Object.values(K.cob).flat().forEach(c=>{ gs[c.id]=Math.round(((gs[c.id]||0)+c.m-(c.cub||0))*100)/100; });
    chk('1. '+t, JSON.stringify(pg)===JSON.stringify(gs) && Object.keys(esp).every(k=>pg[k]===esp[k]), { pagina:pg, servidor:gs });
  }
  /* al azar: página y servidor, siempre iguales, y nunca se tapa más que el cobro ni que el retiro */
  let sem=7; const az=n=>{ sem=(Math.imul(sem,1664525)+1013904223)>>>0; return sem%n; }, dias=['2026-12-02','2026-12-14',A,H], mon=[0.01,50,100,100,119.99,33.33];
  const lotes=Array.from({length:400},()=>{ const it=[], tk=[]; 'ABC'.split('').forEach(id=>{ const m=mon[az(6)], f=dias[az(4)]; tk.push(id+'|'+f+'|'+m); const L=[[m,1,az(3)?f:dias[az(4)],az(9)===0]]; if(az(2)) L.push([mon[az(6)],2,dias[az(4)]]); it.push(mk(id,L)); }); it.push(ret(mon[az(6)]+mon[az(6)], tk.slice(az(2)).join(';'))); return it; });
  const web=await p.evaluate(Q=>Q.map(F=>{ STATE=F.filter(x=>x.id.indexOf('__')<0); RETIROS=F.filter(x=>x.id.indexOf('__')===0); EFE_MEMO=null; return Object.values(efePareo().cob).flat().map(c=>[c.id,c.f,c.m,c.cub||0]); }), lotes);
  let dif=0, exc=0; lotes.forEach((F,i)=>{ const g=Object.values(G.waEfeCuentas_(JSON.parse(JSON.stringify(F))).cob).flat().map(c=>[c.id,c.f,c.m,c.cub||0]); if(JSON.stringify(g)!==JSON.stringify(web[i])) dif++; const tot=web[i].reduce((t,c)=>t+c[3],0); if(web[i].some(c=>c[3]>c[2]+0.005) || tot>F[3].acuenta+0.005) exc++; });
  chk('1z. 400 casos al azar: la página y el servidor reparten igual y nadie tapa de más', dif===0 && exc===0, { dif, exc });
  /* ── K77 ── */
  const R=(id,o)=>Object.assign({ id, vendedor:'Mirian Salazar', acuenta:1000, nota:'3569', zona:'FACTURADO', chofer:'Eduardo', ts:TS('2026-12-14','18:00'), cliente:'RETIRO', productos:[], garantia:'', observaciones:'', rev:1 }, o);
  const rep=(L)=>p.evaluate(L=>{ RETIROS=L; EFE_MEMO=null; return retirosRepetidos().map(g=>g.map(x=>x.id)); }, L);
  let r=await rep([R('__ret_1__'),R('__ret_2__',{ ts:TS('2026-12-16') })]); chk('2a. ⚠️ mismo recibo, monto, tipo y persona en dos filas: se avisa', JSON.stringify(r)==='[["__ret_1__","__ret_2__"]]', r);
  r=await rep([R('__ret_1__'),R('__ret_2__',{ nota:'3570' }),R('__ret_3__',{ acuenta:900 }),R('__ret_4__',{ zona:'NO FACTURADO' }),R('__ret_5__',{ vendedor:'Carola Chavez' }),R('__ret_6__',{ observaciones:'🤖 Lo cargó el bot: x' }),R('__ret_7__',{ ts:TS('2026-10-20') })]);
  chk('2b. no: otro recibo, otro monto, la otra mitad de «Las dos», otra persona, el del bot, un mes cerrado', r.length===0, r);
  r=await p.evaluate(L=>{ RETIROS=L; abrirRetiros(); const b=document.getElementById('ret-repetidos'); segSet('cua-mode','mes'); document.getElementById('cua-mes').value='2026-12'; const a=cuadreAlertas(cuadrePagos()).filter(x=>x.k==='retdup')[0]; return { txt:b?b.innerText:'', n:b?b.querySelectorAll('button').length:0, al:a&&a.det[0].txt, bt:!!(a&&cxAvisoBtn(a)) }; }, [R('__ret_1__',{garantia:'efe:A|2026-12-14|1000'}),R('__ret_2__',{ ts:TS('2026-12-16') })]);
  chk('2c. en la ventana de retiros se ven los dos con «Corregir» y «Borrar este», y el Cuadre lo avisa', /dos veces/.test(r.txt) && /sin ventas tildadas/.test(r.txt) && r.n===4 && /3569/.test(r.al) && r.bt, r);
  /* antes de cargar uno nuevo se lee la planilla: ve el que otra computadora cargó recién */
  s.guardar(R('__ret_otro__',{ rev:0, acuenta:40, nota:'002' }));
  r=await p.evaluate(async()=>{ RETIROS=[]; window.RET_LEER_PRUEBA=true; abrirRetiros(); Object.assign(RET_FORM,{ entrega:'Mirian Salazar', retira:'Eduardo', monto:'40', notas:['002'], tipo:'Facturado', tipoMano:true, fecha:'2026-12-16', fotos:['IMG'] }); renderRetiros(); guardarRetiroForm(); await esperar(400); await fin();
    const q=(document.querySelector('.preg-ov')||document.body).innerText.slice(0,200); const n=document.querySelector('.preg-no'); if(n) n.click(); await fin(); return { q, monto:RET_FORM.monto }; });
  chk('2d. ⚠️ pregunta «ya hay uno igual» aunque este aparato no lo tuviera leído; con «No» no se carga y el formulario queda', /retiro igual/i.test(r.q) && r.monto==='40' && s.sh._datos.filter(f=>/^__ret_/.test(f[0])).length===1, r);
  /* (auditoría de Fable, H1) lo que se guarda es lo que la persona mandó, no lo que haya en el formulario al volver la lectura */
  const n0=()=>s.sh._datos.filter(f=>/^__ret_/.test(f[0])).length, lento=(que)=>p.evaluate(async que=>{ RETIROS=[]; RET_LEIDO_T=0; var L=apiList; apiList=async function(){ await esperar(500); return L(); }; abrirRetiros(); await esperar(30);
      Object.assign(RET_FORM,{ entrega:'Mirian Salazar', retira:'Eduardo', monto:'80', notas:['0'+(que==='nada'?'91':'90')], tipo:'Facturado', tipoMano:true, fecha:'2026-12-16', fotos:['IMG'] }); renderRetiros(); window._t=[]; guardarRetiroForm(); await esperar(100);
      if(que==='otro'){ RETIROS=(await _pL()).filter(function(z){ return z.id==='__ret_otro__'; }); editarRetiro('__ret_otro__'); document.getElementById('ret-monto').value='5'; }
      if(que==='sigue') document.getElementById('ret-monto').value='8';
      await esperar(700); apiList=L; await fin(); var b=document.querySelector('.preg-si'); if(b){ b.click(); await fin(); } return { t:_t.filter(function(z){ return /NO se guardó/.test(z); }).length }; }, que);
  await p.evaluate(()=>{ window._pL=async function(){ return (await apiPost({action:'list'})).pedidos; }; });
  const antes=n0(), otro=()=>s.sh._datos.find(f=>f[0]==='__ret_otro__')[23];
  r=await lento('otro'); chk('2e. ⚠️ abrir ✏️ de otro retiro mientras revisa: no guarda ninguno de los dos y lo dice', r.t===1 && n0()===antes && otro()===40, { r, n:n0(), otro:otro() });
  r=await lento('sigue'); chk('2f. ⚠️ seguir escribiendo el monto mientras revisa: no guarda y lo dice', r.t===1 && n0()===antes, r);
  r=await lento('nada'); chk('2g. control: sin tocar nada, se guarda solo una vez con lo que mandó', r.t===0 && n0()===antes+1 && s.sh._datos.filter(f=>/^__ret_/.test(f[0]) && f[23]===80).length===1, { r, n:n0() });
  /* ── K92 ── */
  G.PropertiesService.getScriptProperties().setProperty('WA_ER', JSON.stringify({ '591':{ hechos:[{ id:'x', t:Date.now(), g:1, nombre:'Lino', bs:500 }] } }));
  const lk=G.LockService.getScriptLock; G.LockService.getScriptLock=()=>({ waitLock(){ throw new Error('ocupado'); }, releaseLock(){}, tryLock(){ return false; } });
  const res=G.waErEstPoner_('592', { paso:'elegir', id:'q', t:Date.now() }); const q1=JSON.parse(G.PropertiesService.getScriptProperties().getProperty('WA_ER')); G.LockService.getScriptLock=lk;
  chk('3a. ⚠️ sin candado el bot no escribe (y lo dice): el «DESHACER» de Lino sigue', res===false && q1['591'] && q1['591'].hechos.length===1 && !q1['592'], { res, q1 });
  chk('3b. control: con candado, sí', G.waErEstPoner_('592', { paso:'elegir', id:'q', t:Date.now() })===true && !!JSON.parse(G.PropertiesService.getScriptProperties().getProperty('WA_ER'))['592']);
  chk('9. sin errores de JavaScript', !errs.length, errs);
  await br.close(); console.log(ok+' bien · '+mal+' mal'); process.exit(mal?1:0);
})().catch(e=>{ console.error(e); process.exit(2); });
