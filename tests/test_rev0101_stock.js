/* 🏭 (01/01/2027) Los cuatro errores de stock y fábrica de la revisión del 01/01:
   1. lo mandado a fabricar ayer para uno no le saca la unidad a otro que ya la tenía (revisión automática, WhatsApp a logística y su propio cuadrito),
      y el que se cargó después no se lleva lo que llegó para esa cola (por orden de carga, `stockFabRecAparta`);
   2. lo marcado 🏭 un día en que producción no trabaja (sábado, 31/12) o después del corte cuenta las 48 h desde que la fábrica arranca (página = .gs);
   3. con el Excel atrasado, un pedido con dos renglones iguales se puede atrasar;
   4. el aviso de la última unidad nombra el Excel del almacén donde está esa unidad.
   Datos SINTÉTICOS. NODE_PATH=/opt/node22/lib/node_modules node tests/test_rev0101_stock.js (PEDIDOS=… y GS=… para otra versión) */
const path=require('path'), fs=require('fs'), vm=require('vm'), { chromium }=require('playwright');
const PEDIDOS=process.env.PEDIDOS||path.resolve(__dirname,'../pedidos.html'), GS=process.env.GS||path.resolve(__dirname,'../google-apps-script.gs');
const src=fs.readFileSync(path.join(__dirname,'test_saldo_almacen.js'),'utf8'), PRE=src.slice(src.indexOf('function PREPARAR(){'), src.indexOf('/* ── El servidor de verdad'));
let ok=0, mal=0; const errs=[], chk=(t,c,e)=>{ c?ok++:mal++; console.log((c?'✓ ':'✗ ')+t+(c?'':' · '+JSON.stringify(e))); };
(async()=>{
  const b=await chromium.launch();
  const abrir=async f=>{ const p=await (await b.newContext({ viewport:{ width:1366, height:900 }, timezoneId:'America/La_Paz' })).newPage(); p.on('pageerror',e=>errs.push(e.message)); p.on('dialog',d=>d.accept());
    await p.route(/^https?:/, r=>r.abort()); await p.addInitScript(()=>{ window.FAB_FRENO_PRUEBA=1; window.PREG_PRUEBA=1; }); await p.clock.setFixedTime(new Date(f+'-04:00')); await p.goto('file://'+PEDIDOS); await p.waitForTimeout(400);
    await p.evaluate('void 0;'+PRE+';PREPARAR();void 0');
    await p.evaluate(()=>{ window.FAB=(n,f,o)=>_linea('TIT', n, Object.assign({ chk:'no', enProd:true, prodEn:'Moreno', prodF:f }, o||{}));
      window.MIRAR=()=>{ stockOlvidarIndice(); const a=stockAsignar(), P=plogDatos(), o=stockData().lista.find(x=>x.k===K.TIT); const m={};
        (a.pedidos||[]).forEach(q=>(q.lineas||[]).forEach(l=>{ m[(q.p||q).id]=l.ahora; }));
        return { rev:m, faltan:(a.faltan||[]).map(x=>x.u), sinResp:(a.sinRespaldo||[]).map(x=>x.id), plog:(P.lineas||[]).map(l=>[l.p.id, l.u]), fabricar:o&&o.fabricar }; }; });
    return p; };

  /* ---- 1. Beto y Carla con 1 cada uno, 2 en PTF, y a Ana le mandaron a fabricar el suyo ---- */
  let p=await abrir('2027-01-05T10:00:00');
  const caso=(chkBC, prodFAna, extra)=>p.evaluate(async ([chkBC,prodFAna,extra])=>{
    await _escenario(_stock({ aca:{ TIT:2 } }), [_P({ id:'B', oc:'01-001', cliente:'BETO', fecha:'2027-01-07', productos:[_linea('TIT',1,chkBC?{chk:chkBC}:{})] }),
      _P({ id:'C', oc:'01-002', cliente:'CARLA', fecha:'2027-01-08', productos:[extra==='carlaFab'?FAB(1,'2027-01-05'):_linea('TIT',1,chkBC?{chk:chkBC}:{})] }), _P({ id:'A', oc:'01-003', cliente:'ANA', fecha:'2027-01-11', productos:[FAB(1,prodFAna)] })]);
    return MIRAR(); }, [chkBC,prodFAna,extra||'']);
  let r=await caso('', '2027-01-04');
  chk('1a. sin marcar: Beto ✔ y Carla ✔ (las 2 de PTF alcanzan), nada que producir', r.rev.B==='ok' && r.rev.C==='ok' && !r.faltan.length && !r.plog.length, r);
  let b1=await p.evaluate(async()=>{ await _escenario(_stock({ aca:{ TIT:2 } }), [_P({ id:'B', fecha:'2027-01-08', productos:[_linea('TIT',1)] }), _P({ id:'C', fecha:'2027-01-08', productos:[_linea('TIT',1)] }), _P({ id:'A', fecha:'2027-01-06', productos:[FAB(1,'2027-01-04')] }), _P({ id:'A2', fecha:'2027-01-06', productos:[FAB(1,'2027-01-04')] })]);
    const v=saldoVeredicto(K.TIT, 1, 'B', '2027-01-07', true); return { tipo:v.tipo, freno:fabFrenoPedido(findById('B'), '2027-01-07') }; });
  chk('1b. Beto ya tenía la suya: su cuadrito sigue «hay» y adelantarlo un día no se frena, aunque lo mandado a fabricar ayer se entregue antes', b1.tipo==='hay' && !b1.freno.length, b1);
  r=await caso('ok', '2027-01-04');
  chk('1c. ya marcados ✔ por logística: ninguno queda sin respaldo y el WhatsApp no pide nada', !r.sinResp.length && !r.plog.length, r);
  await p.clock.setFixedTime(new Date('2027-01-06T10:00:00-04:00'));
  r=await caso('', '2027-01-04', 'carlaFab');
  chk('1d. al otro día, también 🏭 lo de Carla: Beto sigue ✔ y no se pide nada', r.rev.B==='ok' && !r.plog.length, r);
  r=await p.evaluate(async()=>{ await _escenario(_stock({ aca:{ TIT:2 } }), [_P({ id:'B', fecha:'2027-01-08', productos:[_linea('TIT',1)] }), _P({ id:'C', fecha:'2027-01-11', productos:[_linea('TIT',1)] }), _P({ id:'A', fecha:'2027-01-12', productos:[FAB(1,'2026-12-28')] })]); return MIRAR(); });
  chk('1e. con las 48 h cumplidas sigue como estaba: la unidad de Ana se aparta y a Carla le falta 1', r.rev.B==='ok' && r.rev.C==='no' && r.plog.length===1, r);
  await p.clock.setFixedTime(new Date('2027-01-05T10:00:00-04:00'));
  r=await p.evaluate(async()=>{ const caja=async (ped,st,cant)=>{ await _escenario(st, ped); _nuevo(); _llenarDatos(); const f=document.getElementById('f-fecha'); f.value='2027-01-06'; f.dispatchEvent(new Event('change')); _renglon(0, Object.assign({}, PR.TIT, { cant:cant||1 })); await _esperar(600); return _caja(0).txt; };
    return { dueno:await caja([1,2,3].map(i=>_P({ id:'o'+i, fecha:'2027-01-06', productos:[FAB(1,'2027-01-04')] })), _stock({ ban:{ TIT:3 } })), viejo:await caja([_P({ id:'o', fecha:'2027-01-06', productos:[FAB(1,'2026-12-28')] })], _stock({ ban:{ TIT:1 } })) }; });
  chk('1f. lo del dueño sigue: 3 en Banzer y 3 pedidos que los esperan → para uno nuevo no hay', /NO HAY/.test(r.dueno), r.dueno);
  chk('1g. …y el texto no dice que «ya salió de fábrica» lo que se mandó ayer', !/ya salió de fábrica/.test(r.dueno) && /3 🏭 pedidas a fábrica para otro cliente, que ya las espera/.test(r.dueno), r.dueno);
  chk('1h. con las 48 h cumplidas el texto sigue igual', /1 🏭 hecho a pedido para otro cliente, que ya salió de fábrica/.test(r.viejo), r.viejo);

  /* (revisión) Por orden de carga: el que se cargó DESPUÉS de los mandados a fabricar no se lleva lo que llegó para ellos (dueño, 30/12) */
  r=await p.evaluate(async()=>{ const T=d=>new Date(d+'-04:00').getTime(), cola=[_P({ id:'F1', fecha:'2027-01-07', ts:T('2026-12-20T10:00'), productos:[FAB(1,'2026-12-28')] }), _P({ id:'F2', fecha:'2027-01-08', ts:T('2027-01-03T10:00'), productos:[FAB(1,'2027-01-04')] }), _P({ id:'F3', fecha:'2027-01-08', ts:T('2027-01-04T09:00'), productos:[FAB(1,'2027-01-04')] })];
    const N=o=>_P(Object.assign({ id:'N', fecha:'2027-01-06', ts:T('2027-01-05T09:00'), productos:[_linea('TIT',1)] }, o||{})), R={};
    await _escenario(_stock({ ban:{ TIT:3 } }), cola.concat([N()])); R.nuevo=MIRAR(); const v=saldoVeredicto(K.TIT, 1, 'N', '2027-01-09', true); R.cuadrito=[v.tipo, v.libres];
    await _escenario(_stock({ ban:{ TIT:3 } }), cola.concat([N({ productos:[_linea('TIT',1,{ chk:'ok', chkDe:BAN })] })])); R.marcado=MIRAR();
    await _escenario(_stock({ ban:{ TIT:3 } }), cola.concat([N({ ts:T('2027-01-02T09:00') })])); R.antes=MIRAR();
    await _escenario(_stock({ ban:{ TIT:4 } }), cola.concat([N()])); R.cuatro=MIRAR(); return R; });
  chk('1i. 3 en Banzer, 3 que los esperan y uno cargado DESPUÉS sin marcar: la revisión no le da «✔ hay» y el WhatsApp pide producir el suyo', r.nuevo.rev.N==='no' && r.nuevo.faltan.join()==='1' && JSON.stringify(r.nuevo.plog)==='[["N",1]]', r.nuevo);
  chk('1j. …y al editarlo para después de esa cola, su cuadrito tampoco dice que hay', r.cuadrito[0]!=='hay' && r.cuadrito[1]<=0, r.cuadrito);
  chk('1k. si logística ya se lo marcó ✔, es suyo: no queda sin respaldo ni se pide nada', !r.marcado.sinResp.length && !r.marcado.plog.length, r.marcado);
  chk('1l. cargado ANTES de los mandados a fabricar ayer: conserva su unidad', r.antes.rev.N==='ok' && !r.antes.plog.length, r.antes);
  chk('1m. con 4 en Banzer hay para todos', r.cuatro.rev.N==='ok' && !r.cuatro.plog.length, r.cuatro);

  /* ---- 3 y 4. La última unidad con el Excel sin actualizar ---- */
  r=await p.evaluate(async()=>{ const R={};
    const ed=async (ls, f)=>{ resetForm(); const s=_stock({ aca:{ TIT:2 } }); s.c.f=s.g[BAN].f=s.g[IMN].f=_d(-1); await _escenario(s, [_P({ id:'dd', fecha:'2027-01-06', productos:ls.map(l=>_linea('TIT', l[0], Object.assign({ precio:10 }, l[1]?{ chk:l[1] }:{}))) })]); editPedido('dd'); await _esperar(800);
      const e=document.getElementById('f-fecha'); e.value=f; e.dispatchEvent(new Event('change')); await _esperar(300); const n=fabFrenoForm(findById('dd'), true, false).length; try{ closeModal(); }catch(x){} resetForm(); return n; };
    R.dos=await ed([[1],[1]], '2027-01-07'); R.uno=await ed([[2]], '2027-01-07'); R.adelanta=await ed([[1],[1]], '2027-01-05'); R.okAd=await ed([[1,'ok'],[1,'ok']], '2027-01-05'); R.medioOk=await ed([[1,'ok'],[1]], '2027-01-05'); return R; });
  chk('3a. dos renglones de 1: pasarlo del 06 al 07/01 no se frena (como con un renglón de 2)', r.dos===0 && r.uno===0, r);
  chk('3b. adelantarlo sí se frena, salvo que logística haya marcado ✔ los dos', r.adelanta===1 && r.medioOk===1 && r.okAd===0, r);
  r=await p.evaluate(async()=>{ const R={}; const caja=async (op, f)=>{ const s=_stock(op); f(s); await _escenario(s, []); _nuevo(); _llenarDatos(); const e=document.getElementById('f-fecha'); e.value='2027-01-06'; e.dispatchEvent(new Event('change')); _renglon(0, Object.assign({}, PR.TIT, { cant:1 })); await _esperar(600); return _caja(0).txt; };
    R.ptf=await caja({ aca:{ TIT:1 }, im:{ ORO:3 } }, s=>{ s.c.f='2027-01-04'; s.g[IMN].f='2026-12-15'; }); R.ban=await caja({ aca:{ ORO:1 }, ban:{ TIT:1 } }, s=>{ s.c.f='2026-12-28'; s.g[BAN].f='2027-01-04'; }); return R; });
  chk('4a. la unidad está en PTF (Excel del 04/01) y Moreno, sin ninguna, quedó en el 15/12: dice 04/01', /QUEDA 1 SEGÚN EL EXCEL DEL 04\/01/.test(r.ptf), r.ptf);
  chk('4b. lo mismo con la unidad en Banzer y el Excel viejo en PTF', /QUEDA 1 SEGÚN EL EXCEL DEL 04\/01/.test(r.ban), r.ban);

  /* ---- 2. Desde cuándo cuentan las 48 h ---- */
  r=await p.evaluate(()=>{ const x=_linea('TIT',1,{ chk:'no', enProd:true, prodEn:'Moreno', prodF:'2027-01-04', prodArr:'2027-01-05' }), h=heredarMarcas([_linea('TIT',1)], [x])[0], otra=heredarMarcas([_linea('TIT',2)], [x])[0]; prodQuitarProduccion(x); return { h:h.prodArr, otra:otra.prodArr, q:('prodArr' in x) }; });
  chk('2a. el arranque anotado sigue al corregir el pedido (no con otra cantidad) y se va al sacar el 🏭', r.h==='2027-01-05' && r.otra===undefined && !r.q, r);
  for(const [f,pf,arr] of [['2027-01-02T09:00:00','2027-01-02','2027-01-04'],['2026-12-31T10:00:00','2026-12-31','2027-01-04'],['2027-01-05T17:00:00','2027-01-05','2027-01-06'],['2027-01-05T10:00:00','2027-01-05','2027-01-05']]){
    const q=await abrir(f); r=await q.evaluate(async([viejo])=>{ await _escenario(_stock({}), [_P({ id:'q1', fecha:'2027-01-20', productos:[_linea('TIT',1)] })]); const P=()=>findById('q1'), antes=saldoVeredicto(K.TIT, 1, 'q1', '2027-01-20', true), E1=sigDiaHabil(saldoSaleDeFabrica(diaArranque()));
      setProdProduccion('q1', 0, 'Moreno'); const un=x=>{ const c=Object.assign({}, x); return { sale:semanaLlega(c), fd:(fdItemsCalc().find(i=>i.t==='prod')||{}).esp, antesFrena:fabFrenoPedido(P(), stockSumarDias(E1,-1)).length, justo:fabFrenoPedido(P(), E1).length, sem:[semanaLinea(Object.assign({}, P(), { fecha:stockSumarDias(E1,-1) }), c), semanaLinea(Object.assign({}, P(), { fecha:E1 }), c)] }; };
      const x=P().productos[0], R={ E1:E1, sale0:saldoSaleDeFabrica(diaArranque()), antesSale:antes.sale, arr:x.prodArr, pf:x.prodF, con:un(x) }; if(viejo){ delete x.prodArr; stockOlvidarIndice(); R.sin=un(x); } return R; }, [arr!==pf && !/17:00/.test(f)]);
    const bien=u=>u.sale===r.sale0 && u.fd===r.E1 && u.antesFrena===1 && u.justo===0 && u.sem[0]==='tarde' && u.sem[1]==='prod';
    chk('2b. marcado 🏭 '+f.replace('T',' ').slice(0,16)+': arranca el '+arr+' y todo promete lo mismo que antes de marcarlo', r.pf===pf && r.arr===arr && r.antesSale===r.sale0 && bien(r.con), r);
    if(r.sin) chk('2c. …y lo ya marcado ese día sin el dato nuevo, igual', bien(r.sin), r.sin);
    await q.context().close(); }
  const c={ console }; vm.createContext(c); vm.runInContext(fs.readFileSync(GS,'utf8'), c);
  const S=await p.evaluate(()=>{ const o=[]; let f='2026-12-28'; for(let i=0;i<30;i++){ for(const a of [undefined, diaArranque(new Date(f+'T17:00:00-04:00').getTime()), '2026-12-01']) for(let j=1;j<7;j++){ const x=_linea('TIT',1,{ chk:'no', enProd:true, prodEn:'Moreno', prodF:f }); if(a) x.prodArr=a; const fe=stockSumarDias(f,j); o.push([x, fe, semanaLinea({ fecha:fe }, x)]); } f=stockSumarDias(f,1); } return { hoy:todayStr(), o:o }; });
  const dif=S.o.filter(x=>c.waPhLinea_({ fecha:x[1] }, x[0], { hoy:S.hoy, hora:10 })!==x[2]);
  chk('2d. la página y el servidor dan lo mismo ('+S.o.length+' casos)', !dif.length, dif.slice(0,3).map(x=>[x[0].prodF, x[0].prodArr, x[1], x[2]]));
  chk('2e. el servidor: lo marcado el 31/12 o el sábado 02/01 no llega para el 06/01 y sí para el 07/01', ['2026-12-31','2027-01-02'].every(f=>{ const x={ desc:'TITANIO ICE', codigo:'CH1201', cant:1, enProd:true, prodF:f }, B={ hoy:'2027-01-02', hora:9 }; return c.waPhLinea_({ fecha:'2027-01-06' }, x, B)==='tarde' && c.waPhLinea_({ fecha:'2027-01-07' }, x, B)==='prod'; }), 0);
  chk('5. sin errores de la página', !errs.length, errs);
  console.log(ok+' bien · '+mal+' mal'); await b.close(); process.exit(mal?1:0);
})().catch(e=>{ console.log('✗ se cortó: '+e.message); process.exit(1); });
