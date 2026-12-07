/* 🔗 VARIAS OC, UNA ENTREGA (30/11; dueño: «la idea es adelantar y hacer 1 solo viaje… debe especificar que son distintas OC» → «si armalo»).
   Dos o más pedidos del mismo cliente (Multicenter con sus nombres, Tienda Amiga…), el mismo día y turno y la misma dirección («…, Santa Cruz»
   = «…, Santa Cruz de la Sierra.») van en UNA caja violeta en Administración, la ficha dice con cuáles va y la Lista de carga lo dice arriba.
   Cada OC sigue siendo su pedido. Se corre: node tests/test_una_entrega.js · Dientes: PEDIDOS=<pedidos.html de antes>. Datos inventados. */
const { chromium } = require('/opt/node22/lib/node_modules/playwright');
const path = require('path');
let PASS=0, FAIL=0;
const chk=(l,c,e)=>{ c?PASS++:FAIL++; console.log((c?'✓':'✗'), l, e!=null?('· '+JSON.stringify(e).slice(0,400)):''); };
const PEDIDOS = process.env.PEDIDOS || path.resolve('pedidos.html');
const CD='ALMACENES MULTICENTER — Centro de Distribución Santa Cruz';
const pr=(c,d,m,extra)=>[Object.assign({desc:d,medida:m,codigo:c,cant:1,precio:100},extra||{})];
const P=(id,oc,cli,f,t,dir,nota,prods,o)=>Object.assign({id,oc,cliente:cli,fecha:f,turno:t,direccion:dir,nota,productos:prods,vendedor:'Eduardo Añez',zona:'PARQUE INDUSTRIAL',nroDia:1,entregado:false,vehiculo:'',chofer:'',observaciones:'',estado:'',ts:Date.now()},o||{});
const L=[
  P('a1','11-358','MULTICENTER','2026-12-01','AM',CD,'34214',pr('CH1201','TITANIO ICE','160x190')),
  P('a2','11-401','MULTICENTER','2026-12-01','AM',CD,'34239',pr('CH1107','ESPECIAL SEMIORTOPEDICO','140x190',{adel:'2026-12-04'})),
  P('a3','11-402','Multi Center','2026-12-01','AM',CD+'.','34318',pr('CH1456','ESPECIAL ORTOPEDICO D/C','160x190',{adel:'2026-12-04'})),
  P('b1','11-347','TIENDA AMIGA ER S.A.','2026-12-01','AM','Almacenes Ferrotodo, Bodega 14, Parque Industrial, Santa Cruz de la Sierra.','260600276',pr('CH1222','TITANIO ICE','200x200'),{vehiculo:'Carry'}),
  P('b2','11-403','TIENDA AMIGA ER S.A.','2026-12-01','AM','Almacenes Ferrotodo, Bodega 14, Parque Industrial, Santa Cruz','260600294',pr('COLT0062','COLCHON SOFT','105x190')),
  P('c1','11-404','MULTICENTER','2026-12-01','PM',CD,'34400',pr('CH1107','ESPECIAL SEMIORTOPEDICO','140x190')),
  P('c2','11-405','MULTICENTER','2026-12-01','AM','Av. Banzer 4to anillo casa 12','34401',pr('CH1107','ESPECIAL SEMIORTOPEDICO','140x190')),
  P('d1','ATC 11-010','MULTICENTER','2026-12-01','AM',CD,'',pr('CH1107','ESPECIAL SEMIORTOPEDICO','140x190')),
  P('e1','11-406','Juan Perez','2026-12-01','AM','Calle 1','',pr('CH1107','ESPECIAL SEMIORTOPEDICO','140x190'))
];
(async()=>{
  const b=await chromium.launch(); const ctx=await b.newContext({timezoneId:'America/La_Paz',viewport:{width:1400,height:900}});
  await ctx.route(/^https?:\/\//, r=>r.abort());
  await ctx.addInitScript(()=>{ window.JNT_PRUEBA=1; window.ADM_FICHAS_PRUEBA=1; });
  const p=await ctx.newPage(); const errs=[]; p.on('pageerror',e=>errs.push(e.message)); p.on('dialog',d=>d.accept());
  await p.clock.setFixedTime(new Date('2026-11-30T10:00:00-04:00'));
  await p.goto('file://'+PEDIDOS,{waitUntil:'load'}); await p.waitForTimeout(300);
  const R=await p.evaluate(async(L)=>{
    CONNECTED=true; UNLOCKED=true; CARGA_GEN++; CARGA_ESTADO='ok';
    try{ clearTimeout(CARGA_TIMER); clearInterval(CARGA_TIC); if(AUTO_TIMER) clearInterval(AUTO_TIMER);}catch(e){}
    apiList=function(){ return Promise.resolve({ok:true,pedidos:JSON.parse(JSON.stringify(L))}); };
    apiSave=function(x){ return Promise.resolve({ok:true,pedido:x}); };
    await refrescarEstado(); await new Promise(r=>setTimeout(r,200));
    const by=oc=>STATE.find(x=>x.oc===oc);
    const g=x=>{ const j=jntDe(by(x)); return j?j.ps.map(q=>q.oc).join(','):''; };
    showView('admin'); ADM_HOY_DEF=false; QUICK_FILTER='manana'; try{ admVistaPoner('fichas'); }catch(e){} renderAdmin();
    await new Promise(r=>setTimeout(r,200));
    const cajas=[].map.call(document.querySelectorAll('.jnt-box'), e=>({h:e.querySelector('.jnt-h').innerText.replace(/\s+/g,' '), n:e.querySelectorAll('.af-f').length}));
    const fichas=document.querySelectorAll('#adm-fichas .af-f').length;
    const fi=document.createElement('div'); fi.innerHTML=jntFichaHtml(by('11-401'));
    const ca=document.createElement('div'); ca.innerHTML=jntCargaHtml(STATE.filter(x=>x.fecha==='2026-12-01'));
    const her=heredarMarcas(JSON.parse(JSON.stringify([{desc:'ESPECIAL SEMIORTOPEDICO',medida:'140x190',codigo:'CH1107',cant:1,precio:100}])), by('11-401').productos);
    return { mc:g('11-358'), ta:g('11-403'), pm:g('11-404'), dom:g('11-405'), atc:g('ATC 11-010'), otro:g('11-406'), cajas, fichas,
      ficha:fi.innerText.replace(/\s+/g,' '), carga:ca.innerText.replace(/\s+/g,' '), adel:her[0].adel, sinFicha:jntFichaHtml(by('11-406')) };
  }, L);
  chk('1. las 3 OC de Multicenter al CD el mismo día y turno van juntas («Multi Center» y el punto final también)', R.mc==='11-358,11-401,11-402', R.mc);
  chk('2. Tienda Amiga: «…, Santa Cruz» = «…, Santa Cruz de la Sierra.»', R.ta==='11-347,11-403', R.ta);
  chk('3. otro turno, otra dirección, una ATC o un pedido solo: no se agrupan', !R.pm && !R.dom && !R.atc && !R.otro, [R.pm,R.dom,R.atc,R.otro]);
  chk('4. Administración: 2 cajas violetas con sus fichas adentro (3 y 2) y ninguna ficha se pierde', R.cajas.length===2 && R.cajas.map(c=>c.n).sort().join()==='2,3' && R.fichas===9, R);
  const mcC=(R.cajas.find(c=>/Multicenter/.test(c.h))||{}).h||'';
  chk('5. la caja dice «1 entrega · 3 OC distintas», cada N° con su OC y «adelantada del viernes 04/12»', /1 entrega · 3 OC distintas/.test(mcC) && /11-401 · OC 34239 adelantada del viernes 04\/12/.test(mcC) && /11-358 · OC 34214/.test(mcC), mcC);
  const taC=(R.cajas.find(c=>/Tienda Amiga/.test(c.h))||{}).h||'';
  chk('6. camiones distintos en la misma entrega: avisa en rojo; sin camión: lo pide', /camiones distintos/.test(taC) && /Sin camión todavía/.test(mcC), [taC,mcC]);
  chk('7. la ficha dice con cuáles va y que son OC distintas', /Va en la MISMA entrega que otras 2 OC de Multicenter/.test(R.ficha) && /Son OC distintas/.test(R.ficha) && /11-358 · OC 34214/.test(R.ficha) && /adelantada del viernes 04\/12 para ir en este viaje/.test(R.ficha), R.ficha);
  chk('8. la Lista de carga lo dice arriba, una OC por renglón', /Van juntas/.test(R.carga) && /11-402 · OC 34318/.test(R.carga) && /11-403 · OC 260600294/.test(R.carga), R.carga);
  chk('9. un pedido solo no muestra nada', R.sinFicha==='', R.sinFicha);
  chk('10. editar el pedido conserva «adelantada» (heredarMarcas pasa `adel`)', R.adel==='2026-12-04', R.adel);
  const apagado = await p.evaluate(()=>{ var p=window.JNT_PRUEBA; window.JNT_PRUEBA=0; var r={ act:JNT_ACTIVO, va:jntVa() }; window.JNT_PRUEBA=p; return r; });
  chk('11. APAGADO (07/12, dueño: «que entren individual y no las junten»): sin la bandera de prueba no se junta nada', apagado.act===false && apagado.va===false, apagado);
  chk('sin errores en la página', !errs.length, errs);
  console.log(`\n${PASS} bien, ${FAIL} mal`); await b.close(); process.exit(FAIL?1:0);
})();
