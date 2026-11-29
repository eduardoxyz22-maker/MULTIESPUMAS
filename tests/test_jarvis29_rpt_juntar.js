/* 🏪 (29/11, Jarvis #29) «📅 Mandarlas el mismo día» (las RPT de una tienda) contaba como movida toda reposición, también la que la hoja
   RECHAZÓ (`dia_cerrado`) o la que quedó en la cola: aviso verde «pasa al 1/12» y la hoja seguía en el día de antes. Ahora (§4hh) solo
   cuenta lo que el servidor aceptó; lo pendiente y lo rechazado se dicen aparte, con el día en que siguen.
   Datos inventados; reloj clavado.  Se corre:  node tests/test_jarvis29_rpt_juntar.js   (PEDIDOS=… contra otra versión) */
const { chromium } = require('/opt/node22/lib/node_modules/playwright');
const path = require('path');
const PEDIDOS = process.env.PEDIDOS || path.resolve('pedidos.html');
let PASS=0, FAIL=0;
const chk=(l,c,e)=>{ c?PASS++:FAIL++; console.log((c?'✓':'✗'), l, e!=null?('· '+JSON.stringify(e).slice(0,500)):''); };
(async () => {
  const browser = await chromium.launch({ executablePath:'/opt/pw-browsers/chromium-1194/chrome-linux/chrome', args:['--no-sandbox'] });
  const errores=[];
  async function caso(modo){
    const page = await browser.newPage({ viewport:{ width:1366, height:950 }, timezoneId:'America/La_Paz' });
    page.on('pageerror', e=>errores.push(e.message)); page.on('dialog', d => d.accept());
    await page.route(/^https?:/, r=>r.abort());
    await page.clock.setFixedTime(new Date('2026-11-27T10:00:00-04:00'));
    await page.goto('file://' + PEDIDOS, { waitUntil:'load' }); await page.waitForTimeout(400);
    const r = await page.evaluate(async (modo) => {
      CONNECTED=true; UNLOCKED=true; CARGA_GEN++; CARGA_ESTADO='ok'; try{ clearTimeout(CARGA_TIMER); clearInterval(CARGA_TIC); }catch(e){}
      if(typeof AUTO_TIMER!=='undefined' && AUTO_TIMER) clearInterval(AUTO_TIMER);
      loadFromServer=function(){}; try{ localStorage.removeItem(LS_PEND); }catch(e){}
      window.RPT_DUP_PRUEBA=1;
      var R=function(id, oc, f, n){ return { id:id, oc:oc, cliente:'Charcas', fecha:f, turno:'AM', nroDia:n, vendedor:'Mirian Salazar', zona:'Centro', direccion:'', vehiculo:'', chofer:'',
        productos:[{ desc:'COLCHON SUEÑA LITE', medida:'105x190', codigo:'CH2531', cant:5, rtipo:'Reposición' }], entregado:false, ts:Date.now()-86400000*n, rev:2, fotos:[] }; };
      STATE=[ R('r1','RPT 11-031','2026-12-01',1), R('r2','RPT 11-029','2026-12-03',2) ];
      var srv=JSON.parse(JSON.stringify(STATE));
      apiPost=function(pl){ var c=JSON.parse(JSON.stringify(pl));
        if(c.action==='save'){
          if(modo==='rechazo') return Promise.resolve({ ok:false, error:'dia_cerrado', version:'2026-11-14-a' });
          if(modo==='red') return Promise.reject(new Error('Failed to fetch'));
          var p=Object.assign({}, c.pedido, { rev:(Number(c.pedido.rev)||0)+1 }); return Promise.resolve({ ok:true, version:'2026-11-14-a', pedido:p, mode:'update', ahora:Date.now() }); }
        return Promise.resolve({ ok:true }); };
      apiList=function(){ return Promise.resolve({ ok:true, pedidos:JSON.parse(JSON.stringify(srv)) }); };
      window._toasts=[]; var t0=toast; toast=function(m,k){ window._toasts.push([String(m),k||'']); try{ return t0.apply(this, arguments); }catch(e){} };
      showView('admin'); QUICK_FILTER='rpt'; ADM_HOY_DEF=false; renderAdmin();
      var res=await rptTiendasJuntar('Charcas'); await new Promise(function(ok){ setTimeout(ok, 300); });
      var ult=window._toasts.filter(function(x){ return /reposici/i.test(x[0]); }).pop()||['',''];
      return { n:res.length, toast:ult[0], tipo:ult[1], todos:window._toasts.map(function(x){ return x[1]+': '+x[0]; }) };
    }, modo);
    await page.close();
    return r;
  }
  let r=await caso('ok');
  chk('aceptada: cuenta 1 y el aviso verde dice que pasa al 01/12', r.n===1 && /pasa al 01\/12\/2026/.test(r.toast) && r.tipo==='ok', r);
  r=await caso('rechazo');
  chk('rechazada (`dia_cerrado`): no la cuenta como movida', r.n===0, r);
  chk('rechazada: el aviso NO es verde ni dice «pasa al 01/12 · van juntas»', r.tipo!=='ok' && !/van juntas/.test(r.toast), r);
  chk('rechazada: dice que la hoja no la aceptó y que sigue el 03/12', /no (la )?acept/i.test(r.toast) && /03\/12/.test(r.toast), r.toast);
  r=await caso('red');
  chk('sin señal: no la cuenta como hecha', r.n===0, r);
  chk('sin señal: dice que quedó pendiente en este dispositivo', /pendiente|cola/i.test(r.toast) && !/van juntas/.test(r.toast), r.toast);
  chk('sin errores de la página', !errores.length, errores.slice(0,3));
  await browser.close();
  console.log('\n'+PASS+' bien · '+FAIL+' mal'); process.exit(FAIL?1:0);
})().catch(e=>{ console.error(e); process.exit(1); });
