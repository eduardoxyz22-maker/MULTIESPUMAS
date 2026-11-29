/* 🚀 (29/11, auditoría de Jarvis #10) UNA TILDE NO ADELANTA DOS PEDIDOS. Se tilda 1 unidad de A (tarde) y la salida de las 09:00 lo pasa a
   la mañana; si después entra B (tarde, mismo producto y camión) sin cargar, la tilde de la tarde ya no puede decir que B va cargado.
   La tilde de la tarde se descuenta con lo que pasó a la mañana. Datos SINTÉTICOS.  Se corre:  node tests/test_adelanto_dos_salidas.js */
const { chromium } = require('/opt/node22/lib/node_modules/playwright');
const path = require('path');
let PASS=0, FAIL=0;
const chk=(l,c,e)=>{ c?PASS++:FAIL++; console.log((c?'✓':'✗'), l, e!=null?('· '+(typeof e==='string'?e:JSON.stringify(e)).slice(0,500)):''); };
const PEDIDOS = process.env.PEDIDOS || path.resolve('pedidos.html');

(async () => {
  const browser = await chromium.launch({ executablePath:'/opt/pw-browsers/chromium-1194/chrome-linux/chrome', args:['--no-sandbox'] });
  const page = await browser.newPage({ viewport:{ width:1300, height:900 }, timezoneId:'America/La_Paz' });
  const errores=[]; page.on('pageerror', e => errores.push(e.message));
  page.__resp=[]; page.on('dialog', d => { const r=page.__resp.length?page.__resp.shift():true; r?d.accept():d.dismiss(); });
  await page.route(/^https?:/, r => r.abort());
  await page.clock.setFixedTime(new Date('2026-10-14T09:00:00-04:00'));
  await page.goto('file://' + PEDIDOS, { waitUntil:'load' });
  await page.waitForTimeout(1500);
  const ev = async (fn, arg) => { try { return await page.evaluate(fn, arg); } catch(e){ return { __error:String((e&&e.message)||e).slice(0,300) }; } };
  const r = await ev(async () => {
    var c=document.getElementById('conn-form'); if(c) c.style.display='none';
    CONNECTED=true; UNLOCKED=true; CARGA_GEN++; CARGA_ESTADO='ok'; try{ clearTimeout(CARGA_TIMER); clearInterval(CARGA_TIC); }catch(e){}
    try{ localStorage.removeItem('me_adelanto_hecho'); }catch(e){} ADELANTO_MEM={};
    loadFromServer=function(){};
    apiList=function(){ return Promise.resolve({ ok:true, pedidos:JSON.parse(JSON.stringify(STATE)).concat([{ id:'__carga_chk__', observaciones:textoCargaChk(CARGA_CHK), rev:1 }]) }); };
    window._env=[];
    apiPost=function(pl){ var c=JSON.parse(JSON.stringify(pl)); window._env.push(c);
      if(c.action==='save'){ var p=Object.assign({}, c.pedido, { rev:(Number(c.pedido.rev)||0)+1 }); return Promise.resolve({ ok:true, version:'2026-10-14-a', pedido:p, mode:'update', ahora:Date.now() }); }
      return Promise.resolve({ ok:true, version:'2026-10-14-a' }); };
    var hoy=todayStr(), n=0;
    var V=function(o){ n++; return Object.assign({ id:'d'+n, oc:'10-'+(900+n), cliente:'CLI '+n, fecha:hoy, turno:'PM', vendedor:'Mirian Salazar', chofer:'Luis Pierre', vehiculo:'Carry',
      productos:[{ desc:'TITANIO LATEX', medida:'140x190', cant:1, precio:3000, chk:'ok' }], saldo:0, pagado:true, entregado:false, maps:'', ts:1, fotos:[], rev:5 }, o); };
    var kPM=cargaChkKey(hoy,'Carry','TITANIO LATEX 140x190','','PM'), kAM=cargaChkKey(hoy,'Carry','TITANIO LATEX 140x190','','AM');
    var espera=function(ms){ return new Promise(function(res){ setTimeout(res, ms); }); };
    var R={};
    /* 1. A sola en la tarde, tildada (1 unidad) */
    STATE=[ V({ cliente:'A TARDE' }) ]; CARGA_CHK={}; CARGA_CAMBIOS={};
    cargaChkPoner(kPM, true);
    R.qAntes=cargaChkQty(kPM);
    await adelantoAlSalir('Carry', '09:00');
    R.a=findById('d1').turno; R.am=isCargaChk(kAM);
    /* 2. Entra B a la tarde, mismo producto y camión, sin cargar */
    STATE.push(V({ cliente:'B TARDE SIN CARGAR' })); try{ STATE_GEN++; }catch(e){}
    await espera(10);
    var b=findById('d2');
    R.bCargado=depCargado(b, b.productos[0]).u; R.bEntero=adelantoCargadoEntero(b); R.pmTilde=isCargaChk(kPM);
    var nEnv=window._env.length;
    await adelantoAlSalir('Carry', '11:00');
    R.b=findById('d2').turno;
    R.saves2=window._env.filter(function(c, i){ return i>=nEnv && c.action==='save' && String(c.pedido.id).indexOf('__')!==0; }).length;
    /* 3. Dos en la tarde cargados (tilde de 2); C tiene otro producto sin cargar y se queda: su titanio sigue cargado */
    await espera(10);
    STATE=[ V({ id:'e1', cliente:'E TARDE' }), V({ id:'e2', cliente:'C A MEDIAS', productos:[{ desc:'TITANIO LATEX', medida:'140x190', cant:1, chk:'ok' }, { desc:'SOMIER ORO', medida:'140x190', cant:1, chk:'ok' }] }) ];
    CARGA_CHK={}; CARGA_CAMBIOS={}; try{ localStorage.removeItem('me_adelanto_hecho'); }catch(e){} ADELANTO_MEM={}; try{ STATE_GEN++; }catch(e){}
    await espera(10);
    cargaChkPoner(kPM, true); R.q3=cargaChkQty(kPM);
    await adelantoAlSalir('Carry', '09:30');
    await espera(10);
    var cc=findById('e2');
    R.e=findById('e1').turno; R.c=cc.turno; R.cTit=depCargado(cc, cc.productos[0]).u; R.q3d=cargaChkQty(kPM);
    /* 4. Una tilde de antes, sin cantidad: A sola en la tarde → al pasar a la mañana la tilde de la tarde se va */
    STATE=[ V({ id:'g1', cliente:'G TARDE' }) ];
    CARGA_CHK={}; CARGA_CAMBIOS={}; try{ localStorage.removeItem('me_adelanto_hecho'); }catch(e){} ADELANTO_MEM={}; try{ STATE_GEN++; }catch(e){}
    await espera(10);
    CARGA_CHK[kPM]=1;
    await adelantoAlSalir('Carry', '09:40'); await espera(10);
    R.g=findById('g1').turno; R.gPM=!!CARGA_CHK[kPM]; R.gAM=isCargaChk(kAM);
    return R;
  });
  chk('A (la tarde, 1 tildada) sale a las 09:00 y pasa a la mañana con su tilde', r.qAntes===1 && r.a==='AM' && r.am===true, r);
  chk('la tilde de la tarde se descuenta: B (nuevo, mismo producto y camión, sin cargar) NO figura cargado', r.bCargado===0 && r.bEntero===false && r.pmTilde===false, r);
  chk('la segunda salida (11:00) no adelanta a B ni le avisa al cliente', r.b==='PM' && r.saves2===0, r);
  chk('con dos cargados en la tarde, el que pasa a la mañana se lleva solo su unidad: el que queda a medias sigue con su titanio cargado',
      r.q3===2 && r.e==='AM' && r.c==='PM' && r.cTit===1 && r.q3d===1, r);
  chk('una tilde de antes (sin cantidad) también se descuenta: la tarde queda sin tilde y la mañana cargada', r.g==='AM' && r.gPM===false && r.gAM===true, r);
  chk('sin errores de la página', !errores.length, errores.slice(0,3));
  console.log('\n'+PASS+' bien · '+FAIL+' mal');
  await browser.close();
  process.exitCode = FAIL ? 1 : 0;
})();
