/* 🙈 EL MOSTRADOR DE VENTURA MALL, APAGADO (22/12/2026; dueño: «quitalo hasta nuevo aviso que no les salga a nadie»). Con el panel como lo abre una
   persona (sin el modo de prueba): con un vendedor de Ventura elegido, y hasta con la compu marcada como la del mall, no hay barra, ni toque al vender,
   ni «En el mostrador», ni lectura de los toques, ni el botón de Herramientas. Con la rueda prendida (`MALL_RUEDA_VE=true`) la barra vuelve.
   Se corre:  HTTPS_PROXY=http://127.0.0.1:9 TZ=America/La_Paz node tests/test_mall_apagado.js */
const { chromium } = require('/opt/node22/lib/node_modules/playwright');
const path=require('path'); let PASS=0, FAIL=0; const chk=(l,c,e)=>{ c?PASS++:FAIL++; console.log((c?'✓':'✗'), l, e!=null?('· '+JSON.stringify(e).slice(0,300)):''); };
const PEDIDOS=process.env.PEDIDOS||path.resolve(__dirname,'..','pedidos.html');
(async()=>{
  const b=await chromium.launch(), cx=await b.newContext({viewport:{width:1400,height:900},timezoneId:'America/La_Paz'}); await cx.route(/^https?:\/\//,r=>r.abort());
  await cx.addInitScript(()=>{ Object.defineProperty(navigator,'webdriver',{get:()=>false}); try{ sessionStorage.setItem('me_quien_ok','1'); localStorage.setItem('me_mall_aparato','1'); }catch(e){} });
  const p=await cx.newPage(), er=[]; p.on('pageerror',e=>er.push(e.message)); await p.clock.setFixedTime(new Date('2026-12-22T16:00:00-04:00')); await p.goto('file://'+PEDIDOS); await p.waitForTimeout(1500);
  const r=await p.evaluate(()=>{ CARGA_GEN++; clearTimeout(CARGA_TIMER); loadFromServer=function(){}; SERVER_VER='2099-01-01-a'; window._act=[]; apiPost=function(x){ window._act.push(x.action); return Promise.resolve({ok:true,toques:[]}); };
    var o={}; ['Fabián Godoy','Carola Chavez','Patricia Landivar'].forEach(function(v){ setVendedorMem(v); mallArrancar(); mallBarraPintar(true); var el=document.getElementById('mall-barra'); o[v]=[mallEsVendedor(v), !el || el.hidden || !el.offsetHeight, mallTuDiaHtml(v)]; });
    o.venta=mallVentaHecha({ id:'x1', oc:'12-900', vendedor:'Fabián Godoy' }); mallRecoLeer(); o.cola=mallCola().length; o.act=window._act.filter(function(a){ return /^mall/.test(a||''); }); o.btn=getComputedStyle(document.getElementById('mall-ap-btn')).display; return o; });
  const V=['Fabián Godoy','Carola Chavez','Patricia Landivar'];
  chk('1. son de Ventura y no ven la barra', V.every(v=>r[v][0]&&r[v][1]), r);
  chk('2. ni «En el mostrador» en «Tu día»', V.every(v=>r[v][2]===''));
  chk('3. vender no anota ningún toque ni se pide nada del mall', r.venta===null && r.cola===0 && !r.act.length, [r.venta,r.cola,r.act]);
  chk('4. el botón de Herramientas no está', r.btn==='none', r.btn);
  chk('5. prendida otra vez, la barra vuelve', await p.evaluate(()=>{ MALL_RUEDA_VE=true; mallBarraPintar(true); var el=document.getElementById('mall-barra'); return !el.hidden && /Mostrador/.test(el.textContent); }));
  chk('sin errores', !er.length, er);
  await b.close(); console.log('\n'+PASS+' bien · '+FAIL+' mal'); process.exit(FAIL?1:0);
})();
