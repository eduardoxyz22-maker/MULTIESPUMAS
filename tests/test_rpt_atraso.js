/* 🏪 (17/12, dueño con la captura de la RPT de Central: «no debería salir rojo y perjudicar su puntaje del vendedor») Una REPOSICIÓN de tienda que
   pasó su turno no va en el rojo «Pasaron su turno sin entregar» (la lleva logística): sale aparte, en gris (`atrRptItem`), en «Para hacer» de la
   vendedora y en «👑 Ver todos». Un pedido de cliente atrasado sigue en rojo. El «Panel al día» (`alDiaDatos`) no cambia. Datos ficticios. */
process.env.TZ=process.env.TZ||'America/La_Paz';
const path=require('path');
let chromium; try{ ({chromium}=require('playwright')); }catch(e){ ({chromium}=require('/opt/node22/lib/node_modules/playwright')); }
let B=0,M=0; const chk=(l,c,v)=>{ c?B++:M++; console.log((c?'✓':'✗')+' '+l+(v!==undefined?' · '+JSON.stringify(v).slice(0,300):'')); };
(async()=>{
  const b=await chromium.launch({args:['--proxy-server=http://127.0.0.1:9']});
  try{
    const p=await b.newPage({timezoneId:'America/La_Paz'}); await p.route(/^https?:/,r=>r.abort());
    await p.clock.setFixedTime(new Date('2026-12-16T15:00:00-04:00'));
    await p.goto('file://'+path.resolve('pedidos.html'));
    const r=await p.evaluate(()=>{
      try{ clearInterval(AUTO_TIMER); }catch(e){}
      const base={vendedor:'Isabel Robledo', turno:'AM', fecha:'2026-12-16', productos:[{desc:'COLCHON X',cant:1,precio:1000}], saldo:0, entregado:false, ts:Date.parse('2026-12-14T10:00:00-04:00')};
      const rpt=Object.assign({}, base, {id:'r1', oc:'RPT 12-005', cliente:'Central'}), oc=Object.assign({}, base, {id:'o1', oc:'12-900', cliente:'CLIENTE PRUEBA'});
      const solo=misHacerDatos('Isabel Robledo',[rpt]), ambos=misHacerDatos('Isabel Robledo',[rpt, oc]), eq=misEqHacerDatos([rpt]);
      const rojoAtr=I=>I.filter(o=>o.sev==='r' && /Pasaron su turno/.test(o.t)).map(o=>o.n);
      const gris=I=>I.filter(o=>o.ic==='🏪').map(o=>[o.sev,o.n]);
      return { solo:[rojoAtr(solo), gris(solo)], ambos:[rojoAtr(ambos), gris(ambos)], eq:[rojoAtr(eq), gris(eq)] };
    });
    chk('solo la RPT atrasada: nada en rojo, un renglón gris «reposición de tienda»', !r.solo[0].length && JSON.stringify(r.solo[1])==='[["i",1]]', r.solo);
    chk('RPT + pedido de cliente atrasados: el rojo cuenta solo el del cliente (1), la RPT en gris', JSON.stringify(r.ambos[0])==='[1]' && JSON.stringify(r.ambos[1])==='[["i",1]]', r.ambos);
    chk('«Ver todos» igual: la RPT no va en rojo', !r.eq[0].length && JSON.stringify(r.eq[1])==='[["i",1]]', r.eq);
  } finally { await b.close(); }
  console.log(''); console.log(B+' bien · '+M+' mal'); if(M) process.exitCode=1;
})().catch(e=>{ console.error(e); process.exitCode=2; });
