/* 🛡️ PASAR UN PEDIDO A UN TURNO LLENO CON LA CLAVE PARA FORZAR (22/12/2026; dueño: «Ernesto quiere mover turnos y no le permite forzar»).
   El botón de turno decía «está lleno» y no ofrecía nada. Ahora pregunta y con la clave pasa, como 📅 Reprogramar.
   Se corre:  HTTPS_PROXY=http://127.0.0.1:9 TZ=America/La_Paz node tests/test_turno_forzar.js */
const { chromium } = require('/opt/node22/lib/node_modules/playwright');
const path=require('path'); let PASS=0, FAIL=0; const chk=(l,c,e)=>{ c?PASS++:FAIL++; console.log((c?'✓':'✗'), l, e!=null?('· '+JSON.stringify(e).slice(0,400)):''); };
const PEDIDOS=process.env.PEDIDOS||path.resolve(__dirname,'..','pedidos.html');
(async()=>{
  const b=await chromium.launch(), cx=await b.newContext({viewport:{width:1400,height:900},timezoneId:'America/La_Paz'}); await cx.route(/^https?:\/\//,r=>r.abort());
  await cx.addInitScript(()=>{ window.PREG_PRUEBA=true; window.ADM_FICHAS_PRUEBA=true; window.DESH_PRUEBA=true; });
  const p=await cx.newPage(), er=[]; p.on('pageerror',e=>er.push(e.message)); await p.clock.setFixedTime(new Date('2026-12-22T17:10:00-04:00')); await p.goto('file://'+PEDIDOS); await p.waitForTimeout(700);
  const armar=(clave,llenos)=>p.evaluate(({clave,llenos})=>{
    CARGA_GEN++; clearTimeout(CARGA_TIMER); CARGA_ESTADO='ok'; CONNECTED=true; SERVER_AUTH='clave'; ADMIN_KEY_LOCAL=clave; UNLOCKED=true; localStorage.clear();
    const mk=(id,t)=>({id,fecha:'2026-12-23',turno:t,oc:'12-'+id,cliente:'Cliente '+id,vendedor:'Isabel Robledo',productos:[{cantidad:1,desc:'COLCHON SOFT',medida:'140x190'}],celular:'70000000',zona:'Norte',ts:Date.now()-9e6,rev:1,nroDia:1});
    STATE=[mk('x1','AM')]; for(let i=0;i<llenos;i++) STATE.push(mk('p'+i,'PM'));
    window.SRV=[]; window.MALA=false; window._to=[]; toast=function(m){ window._to.push(String(m)); };
    apiList=function(){ const L=JSON.parse(JSON.stringify(STATE)); return Promise.resolve({ok:true,pedidos:L}); };
    apiPost=function(x){ SRV.push(JSON.parse(JSON.stringify(x))); if(x.action!=='save') return Promise.resolve({ok:true,pedidos:[]});
      if(x.forzar && x.adminKey!=='BUENA') return Promise.resolve({ok:false,error:'admin',motivo:'clave_mal'});
      if(!x.forzar && llenos>=13) return Promise.resolve({ok:false,error:'cupos_llenos',turno:'PM',fecha:'2026-12-23'});
      return Promise.resolve({ok:true,pedido:Object.assign({},x.pedido,{rev:Date.now()})}); };
    PREG_MEMO=null; closeModal(); showView('admin'); renderAdmin(); },{clave,llenos});
  const preg=()=>p.evaluate(()=>{ const o=[...document.querySelectorAll('.preg-ov')].filter(e=>e.offsetHeight); return o.length?o[o.length-1].innerText.replace(/\s+/g,' '):''; });
  const tocar=async re=>{ await p.waitForTimeout(650); const ok=await p.evaluate(r=>{ const o=[...document.querySelectorAll('.preg-ov')].filter(e=>e.offsetHeight).pop(); const bt=o&&[...o.querySelectorAll('button')].find(b=>new RegExp(r).test(b.textContent)); if(bt) bt.click(); return !!bt; },re); await p.waitForTimeout(350); return ok; };
  const est=()=>p.evaluate(()=>({t:(findById('x1')||{}).turno, sv:SRV.filter(x=>x.action==='save'&&x.pedido.id==='x1').map(x=>[x.pedido.turno,!!x.forzar,x.adminKey||'']), to:_to.slice(-3), modal:document.getElementById('modal').classList.contains('on')}));

  await armar('BUENA',16); await p.evaluate(()=>admTurnoCambiar('x1')); await p.waitForTimeout(200); let q=await preg();
  chk('1. turno lleno: UNA sola pregunta, ofrece forzar, con la cuenta', /ya está llena/.test(q) && /16\/13/.test(q) && /quedarían 17/.test(q), q);
  await tocar('Forzar'); let e=await est();
  chk('2. con la clave guardada pasa y el servidor la recibe', e.t==='PM' && e.sv.length===1 && e.sv[0][1] && e.sv[0][2]==='BUENA', e);
  chk('3. dice «forzado», y desde la ficha chica no queda otra ventana abierta', e.to.some(t=>/forzado: van 17 de 13/.test(t)) && !e.modal, e);

  await armar('BUENA',16); await p.evaluate(()=>admTurnoCambiar('x1')); await tocar('No, dejarlo'); e=await est();
  chk('4. «No, dejarlo» no toca nada', e.t==='AM' && !e.sv.length, e);

  await armar('',16); await p.evaluate(()=>admTurnoCambiar('x1')); await tocar('Forzar'); q=await preg();
  chk('5. sin la clave guardada, la pide', /Clave para forzar/.test(q), q); e=await est(); chk('6. y mientras tanto no se movió', e.t==='AM' && !e.sv.length, e);
  await p.evaluate(()=>{ const o=[...document.querySelectorAll('.preg-ov')].filter(x=>x.offsetHeight).pop(), i=o.querySelector('input'); i.value='BUENA'; i.dispatchEvent(new Event('input',{bubbles:true})); }); await tocar('Guardar la clave'); e=await est();
  chk('7. al ponerla sigue solo y pasa', e.t==='PM' && e.sv.length===1 && e.sv[0][2]==='BUENA' && !e.modal, e);

  await armar('MALA',16); await p.evaluate(()=>{ showPedidoModal('x1'); cambiarTurno('x1','PM'); }); await tocar('Forzar'); 
  chk('8. con una clave equivocada el servidor no lo acepta y la olvida', await p.evaluate(()=>ADMIN_KEY_LOCAL==='' && _to.some(t=>/no es la del servidor/.test(t))), await p.evaluate(()=>_to.slice(-3)));

  /* (23/12, auditoría de Fable) «Deshacer» tocado antes de que vuelva el guardado, y lo forzado que quedó en la cola */
  const conSello=()=>p.evaluate(()=>{ window.H=JSON.parse(JSON.stringify(STATE)); window.RED=true; window._rv=100; apiList=function(){ return RED?Promise.resolve({ok:true,pedidos:JSON.parse(JSON.stringify(H))}):Promise.reject(new Error('Failed to fetch')); };
    apiPost=function(x){ SRV.push(JSON.parse(JSON.stringify(x))); if(!RED) return Promise.reject(new TypeError('Failed to fetch')); if(x.action!=='save') return Promise.resolve({ok:true,pedidos:JSON.parse(JSON.stringify(H))});
      return new Promise(z=>setTimeout(()=>{ var i=H.findIndex(q=>q.id===x.pedido.id), v=H[i]; if(Number(v.rev)!==Number(x.pedido.rev)) return z({ok:false,error:'conflicto',actual:JSON.parse(JSON.stringify(v))});
        if(v.turno!==x.pedido.turno && !x.forzar && H.filter(q=>q.turno===x.pedido.turno&&q.fecha===x.pedido.fecha&&q.id!==v.id).length>=(x.pedido.turno==='PM'?13:12)) return z({ok:false,error:'cupos_llenos',turno:x.pedido.turno,fecha:x.pedido.fecha});
        H[i]=Object.assign({},x.pedido,{rev:++_rv}); z({ok:true,pedido:JSON.parse(JSON.stringify(H[i]))}); },1200)); }; });
  const hoja=()=>p.evaluate(()=>{ const v=H.find(q=>q.id==='x1'), l=findById('x1'); return {h:v.turno,l:l.turno,ch:v.vehiculo||'',lc:l.vehiculo||'',cola:getPending().length,to:_to.slice(-5)}; });
  await armar('BUENA',16); await conSello(); await p.evaluate(()=>admTurnoCambiar('x1')); await tocar('Forzar'); await p.evaluate(()=>deshDeshacer()); await p.waitForTimeout(3600); e=await hoja();
  chk('10. «Deshacer» enseguida de forzar: espera y deshace de verdad', e.h==='AM' && e.l==='AM' && !e.to.some(t=>/otra persona/.test(t)), e);
  await armar('BUENA',16); await conSello(); await p.evaluate(()=>{ RED=false; admTurnoCambiar('x1'); }); await tocar('Forzar'); await p.waitForTimeout(3500);
  await p.evaluate(()=>{ var q=findById('x1'); q.vehiculo='Carry'; persistPedido(q); }); await p.waitForTimeout(3500); const off=await hoja();
  await p.evaluate(()=>{ RED=true; return flushPending(); }); await p.waitForTimeout(3000); e=await hoja();
  chk('11. forzado sin señal y después el camión: al volver la red entran los dos', off.h==='AM' && off.cola===1 && e.h==='PM' && e.ch==='Carry' && !e.cola, [off,e]);

  /* (23/12, revisión total de Jarvis) K20, K21 y K22 */
  await armar('BUENA',16); await conSello(); await p.evaluate(()=>{ const f=apiPost; let n=0; apiPost=x=>{ if(x.action==='save' && !n++){ SRV.push(JSON.parse(JSON.stringify(x))); return Promise.resolve({ok:false,error:'busy'}); } return f(x); }; admTurnoCambiar('x1'); });
  await tocar('Forzar'); await p.waitForTimeout(600); await p.evaluate(()=>setVehiculo('x1','Carry')); await p.waitForTimeout(2200); e=await hoja();
  chk('12. K20 · forzado con el servidor ocupado y enseguida el camión: entran los dos', e.h==='PM' && e.ch==='Carry' && !e.cola && !e.to.some(t=>/lleno|otra persona/.test(t)), e);
  await armar('BUENA',16); await conSello(); await p.evaluate(()=>setVehiculo('x1','Carry')); await p.waitForTimeout(100); await p.evaluate(()=>{ closeModal(); admTurnoCambiar('x1'); }); await tocar('Forzar'); await p.waitForTimeout(3600); e=await hoja();
  chk('13. K21 · forzar mientras todavía se guarda el camión: entran los dos y no culpa a «otra persona»', e.h==='PM' && e.l==='PM' && e.ch==='Carry' && !e.cola && !e.to.some(t=>/otra persona/.test(t)), e);
  await armar('BUENA',5); await p.evaluate(()=>{ findById('x1').fecha=todayStr(); STATE.forEach(q=>q.fecha=todayStr()); const q=findById('x1'); q.entregado=true; q.productos[0].eF=todayStr(); cambiarTurno('x1','PM'); }); q=await preg();
  chk('14. K22 · uno ENTREGADO que se pasa a la tarde: pregunta', /figura entregado/i.test(q), q); await tocar('No, dejarlo'); e=await p.evaluate(()=>[findById('x1').turno,findById('x1').entregado]); chk('15. «No» no toca nada', e[0]==='AM' && e[1]===true, e);
  await p.evaluate(()=>{ PREG_MEMO=null; cambiarTurno('x1','PM'); }); await tocar('No se entregó'); await p.waitForTimeout(200); e=await p.evaluate(()=>[findById('x1').turno,findById('x1').entregado,findById('x1').productos[0].eF||'']); chk('16. al aceptar pasa y pierde el ✅', e[0]==='PM' && e[1]===false && !e[2], e);

  await armar('BUENA',5); await p.evaluate(()=>admTurnoCambiar('x1')); await tocar('Pasar a la tarde'); e=await est();
  chk('9. con lugar, como siempre: sin preguntar de más ni forzar', e.t==='PM' && e.sv.length===1 && !e.sv[0][1] && e.to.some(t=>/quedan 7 cupos/.test(t)), e);
  chk('sin errores', !er.length, er);
  await b.close(); console.log('\n'+PASS+' bien · '+FAIL+' mal'); process.exit(FAIL?1:0);
})();
