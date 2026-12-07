/* ⏰🏭 EL ÚLTIMO DÍA PARA MANDAR A PRODUCIR (07/12/2026; dueño, con el 11-337: un Titanio Ice 200x200 para el 08/12 que nadie mandó a fabricar →
   «si armalo y publica»). Datos inventados; reloj clavado el lunes 07/12/2026 10:00 de Bolivia.
   1. Sin stock y entrega el 15/12: «pedir a más tardar» el viernes 11/12, ámbar.  2. Entrega el 10/12: HOY es el último día, rojo.
   3. Entrega mañana 08/12: ya no llega.  4. Lo que hay en el depósito, lo marcado 🏭 y lo «el cliente avisa» no entran.
   5. «Para hacer» de logística lo cuenta en rojo y abre la lista.  6. La vendedora lo ve en su pedido.
   Se corre:  node tests/test_mandar_producir.js */
const { chromium } = require('/opt/node22/lib/node_modules/playwright');
const path = require('path');
let PASS=0, FAIL=0;
const chk=(l,c,e)=>{ c?PASS++:FAIL++; console.log((c?'✓':'✗'), l, e!=null?('· '+(typeof e==='string'?e:JSON.stringify(e)).slice(0,500)):''); };
const PEDIDOS = process.env.PEDIDOS || path.resolve(__dirname, '..', 'pedidos.html');
(async()=>{
  const browser = await chromium.launch({ executablePath:'/opt/pw-browsers/chromium-1194/chrome-linux/chrome', args:['--no-sandbox'] });
  const errores=[];
  const ctx = await browser.newContext({ viewport:{ width:1300, height:900 }, timezoneId:'America/La_Paz' });
  const page = await ctx.newPage();
  page.on('pageerror', e => errores.push(e.message)); page.on('dialog', d => d.accept());
  await ctx.route(/^https:\/\//, r => r.abort());
  await page.clock.setFixedTime(new Date('2026-12-07T10:00:00-04:00'));
  await page.goto('file://' + PEDIDOS, { waitUntil:'load' });
  await page.waitForTimeout(300);
  const r = await page.evaluate(async () => {
    CONNECTED=true; UNLOCKED=true; try{ localStorage.removeItem(LS_PEND); }catch(e){}
    CARGA_GEN++; CARGA_ESTADO='ok'; ULTIMO_ERROR=''; try{ clearTimeout(CARGA_TIMER); clearInterval(CARGA_TIC); }catch(e){}
    if(typeof AUTO_TIMER!=='undefined' && AUTO_TIMER) clearInterval(AUTO_TIMER);
    var esperar=function(ms){ return new Promise(function(r){ setTimeout(r, ms); }); };
    var ICE200={ desc:'COLCHON TITANIO ICE', medida:'200x200', codigo:'CH1222', cant:1, precio:9000 };
    var ICE160={ desc:'COLCHON TITANIO ICE', medida:'160x190', codigo:'CH1201', cant:1, precio:7000 };
    var P=function(id, f, x, extra){ return Object.assign({ id:id, oc:'12-'+id, vendedor:'Carola Chavez', cliente:'CLIENTE '+id, celular:'70001001', zona:'Norte', turno:'AM',
      fecha:f, productos:[Object.assign({}, x)], saldo:0, acuenta:0, ts:new Date('2026-12-01T10:00:00-04:00').getTime(), metodoPago:'' }, extra||{}); };
    var L=[ P('101','2026-12-15',ICE200), P('102','2026-12-10',ICE200), P('103','2026-12-08',ICE200), P('104','2026-12-15',ICE160),
            P('105','2026-12-15',Object.assign({ chk:'prod', enProd:true, prodF:'2026-12-07' }, ICE200)), P('106','',Object.assign({ avisa:'2026-12-20' }, ICE200)) ];
    apiList=function(){ return Promise.resolve({ ok:true, pedidos:JSON.parse(JSON.stringify(L)) }); };
    apiSave=function(x){ return Promise.resolve({ ok:true, pedido:x }); };
    await refrescarEstado(); await esperar(150);
    var k160=stockClave({ desc:'COLCHON TITANIO ICE', medida:'160x190', codigo:'CH1201' });
    STOCK.c={ f:'2026-12-07', h:'08:00', u:{}, cod:{} }; STOCK.c.u[k160]=5; STOCK.g={};
    LMP_MEMO={ k:'', s:null, d:null };
    var D=lmpDatos(), por={}; D.L.forEach(function(l){ por[l.p.id]=l; });
    var H=lmpHacer();
    lmpAbrir(); var lista=(document.getElementById('lmp-lista')||{}).innerText||''; closeModal();
    var div=document.createElement('div'); div.innerHTML=lmpMisHtml(STATE.find(function(p){ return p.id==='102'; })); var mis=div.innerText;
    var card=misCardHtmlBase(STATE.find(function(p){ return p.id==='101'; }), 1);
    var qd=QUICK_DEFS.find(function(d){ return d.k==='producir'; }), qi=QUICK_DEFS.findIndex(function(d){ return d.k==='producir'; }), si=QUICK_DEFS.findIndex(function(d){ return d.k==='semana'; });
    var chip={ al:qd&&qd.alerta(), n:STATE.filter(function(p){ return qd.test(p); }).map(function(p){ return p.id; }).sort(), junto:qi===si+1 };
    return { chip:chip, ids:D.L.map(function(l){ return l.p.id; }).sort(), u101:por['101']&&por['101'].ult, r101:por['101']&&por['101'].rojo, u102:por['102']&&por['102'].ult, r102:por['102']&&por['102'].rojo,
             t103:por['103']&&por['103'].tarde, H:H&&{ sev:H.sev, n:H.n, t:H.t }, lista:lista, mis:mis, card:/esperando que logística lo mande a producir/.test(card) };
  });
  chk('1. sin stock, entrega 15/12: «pedir a más tardar» el viernes 11/12, ámbar', r.u101==='2026-12-11' && r.r101===false, r);
  chk('2. entrega 10/12: HOY (07/12) es el último día, en rojo', r.u102==='2026-12-07' && r.r102===true, r);
  chk('3. entrega mañana 08/12: ya no llega', r.t103===true, r);
  chk('4. no entran lo que hay en el depósito (104), lo marcado 🏭 (105) ni lo que el cliente avisa (106)', JSON.stringify(r.ids)==='["101","102","103"]', r.ids);
  chk('5a. «Para hacer» de logística: rojo, cuenta los 2 de hoy/mañana o que ya no llegan', r.H && r.H.sev==='r' && r.H.n===2, r.H);
  chk('5b. la lista dice el último día y abre el pedido', /Pedir a más tardar/.test(r.lista) && /12-101/.test(r.lista) && /HOY/.test(r.lista) && /ya no llega/.test(r.lista), r.lista.slice(0,400));
  chk('6. la vendedora lo ve en su pedido: «esperando que logística lo mande a producir»', /esperando que logística lo mande a producir \(HOY es el último día\)/.test(r.mis) && r.card, r.mis);
  chk('7. el chip «🏭 Producir» va al lado de «Semana», muestra esos pedidos y parpadea con los 2 del último día', r.chip.junto && JSON.stringify(r.chip.n)==='["101","102","103"]' && r.chip.al===2, r.chip);
  chk('sin errores de la página', errores.length===0, errores);
  console.log('\n'+PASS+' bien · '+FAIL+' mal'); await browser.close(); process.exit(FAIL?1:0);
})();
