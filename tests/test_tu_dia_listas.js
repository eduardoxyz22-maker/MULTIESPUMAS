/* 🧾 «TU DÍA»: VENDIDO, ENTREGADO O FACTURADO Y PENDIENTE SE TOCAN (04/12/2026; dueño: «al dar click debería mostrar la lista de lo vendido y en
   pendientes, lo pendiente»). Revisión de Fable (05/12): no tenía prueba propia.

   LO QUE CUIDA (los mismos datos inventados de test_mis_tienda_equipo; reloj CLAVADO el martes 27/10/2026, 10:00 de Bolivia):
   1. «Vendido en octubre» lista las 4 ventas de Carola (2 que se entregan + 2 de tienda) y suma Bs 8.000 = el número de arriba.
   2. «✅ Entregado o facturado» = 3 ventas, Bs 5.000; «⏳ Pendiente» = 1 venta (CLIENTE 2), Bs 3.000; las dos suman lo vendido.
   3. Los renglones de «Tu día» se tocan (tres «›») y tocar una venta abre su ficha de Mis pedidos.
   Se corre:  node tests/test_tu_dia_listas.js */
const { chromium } = require('/opt/node22/lib/node_modules/playwright');
const path = require('path');
let PASS=0, FAIL=0;
const chk=(l,c,e)=>{ c?PASS++:FAIL++; console.log((c?'✓':'✗'), l, e!=null?('· '+(typeof e==='string'?e:JSON.stringify(e)).slice(0,500)):''); };
const PEDIDOS = process.env.PEDIDOS || path.resolve(__dirname, '..', 'pedidos.html');

function PREPARAR(){
  var c=document.getElementById('conn-form'); if(c) c.style.display='none';
  CONNECTED=true; UNLOCKED=true; window.MIS_TOP_PRUEBA=1;
  try{ localStorage.removeItem(LS_PEND); }catch(e){}
  CARGA_GEN++; CARGA_ESTADO='ok'; ULTIMO_ERROR='';
  try{ clearTimeout(CARGA_TIMER); clearInterval(CARGA_TIC); }catch(e){}
  if(typeof AUTO_TIMER!=='undefined' && AUTO_TIMER) clearInterval(AUTO_TIMER);
  var mes='2026-10', ant='2026-09', ts=function(f){ return new Date(f+'T11:00:00-04:00').getTime(); };
  var n=0, P=function(v, o){ n++; return Object.assign({ id:'q'+n, oc:'10-'+(100+n), nota:String(7000+n), cliente:'CLIENTE '+n, celular:'7100000'+n, fecha:mes+'-20', turno:'AM', zona:'Norte', maps:'https://maps.google.com/?q=-17.78,-63.18',
    vendedor:v, productos:[{ desc:'COLCHON TITANIO ICE', medida:'160x190', codigo:'CH1201', cant:1, precio:3000 }], saldo:0, acuenta:0, pagado:true, entregado:true,
    metodoPago:'QR BISA 3000 @'+mes+'-05 #1'+n, ts:ts(mes+'-05') }, o); };
  var T=function(v, f, bs, o){ return P(v, Object.assign({ fecha:'', direccion:DIR_TIENDA, zona:ZONA_TIENDA, entregado:true, acuenta:0, metodoPago:'Efectivo '+bs+' @'+f+' #9'+n, ts:ts(f), maps:'',
    productos:[{ desc:'COLCHON SUEÑA LITE', medida:'105x190', codigo:'CH2531', cant:2, precio:bs/2 }] }, o)); };
  window._L=[
    P('Carola Chavez', {}),                                                                               // 3.000 para octubre
    P('Carola Chavez', { fecha:mes+'-28', entregado:false, acuenta:0, saldo:2000, pagado:false, metodoPago:'Efectivo 1000 @'+mes+'-06 #55' }),   // 3.000, debe 2.000, efectivo 1.000
    P('Carola Chavez', { fecha:ant+'-15', ts:ts(ant+'-10') }),                                              // septiembre
    T('Carola Chavez', mes+'-10', 1400),                                                                  // tienda de octubre
    T('Carola Chavez', mes+'-12', 600, { pagado:false, acuenta:0, saldo:200, metodoPago:'Efectivo 400 @'+mes+'-12 #77' }),   // tienda, debe 200
    T('Carola Chavez', ant+'-25', 999),                                                                   // tienda de septiembre: no cuenta
    P('Mirian Salazar', { fecha:mes+'-29', maps:'', entregado:false }),                                                    // sin ubicación
    P('Mirian Salazar', { fecha:mes+'-27', turno:'AM', entregado:false, metodoPago:'Efectivo 3000 @'+mes+'-07 #2 >Chofer Dos' }),  // efectivo del chofer
    P('Eduardo Añez', { cliente:'MULTICENTER', fecha:mes+'-15', acuenta:0, metodoPago:'QR BISA 50000 @'+mes+'-05 #3' }),       // fuera del equipo
    T('Eduardo Añez', mes+'-11', 800),
    P('ROHO', { fecha:mes+'-16', acuenta:0, pagado:false, metodoPago:'' })
  ];
  apiList=function(){ return Promise.resolve({ ok:true, pedidos:JSON.parse(JSON.stringify(window._L)) }); };
  apiSave=function(r){ return Promise.resolve({ ok:true, pedido:r }); };
  window._esperar=function(ms){ return new Promise(function(r){ setTimeout(r, ms); }); };
  window._ver=async function(v, todos){ await refrescarEstado(); ULTIMO_ERROR=''; CARGA_ESTADO='ok'; showView('mis'); MIS_TODOS=!!todos; MIS_FILTER='todos';
    var mv=document.getElementById('mis-vendedor'); mv.value=v; renderMis(); await _esperar(250); };
  window._txt=function(id){ var e=document.getElementById(id); return e && !e.hidden && e.offsetParent!==null ? e.innerText.replace(/\s+/g,' ').trim() : ''; };
}

(async()=>{
  const browser = await chromium.launch({ executablePath:'/opt/pw-browsers/chromium-1194/chrome-linux/chrome', args:['--no-sandbox'] });
  const errores=[];
  const ctx = await browser.newContext({ viewport:{ width:1440, height:1000 }, timezoneId:'America/La_Paz' });
  const page = await ctx.newPage();
  page.on('pageerror', e => errores.push(e.message)); page.on('dialog', d => d.accept());
  await ctx.route(/^https:\/\//, r => r.abort());
  await page.clock.setFixedTime(new Date('2026-10-27T10:00:00-04:00'));
  await page.goto('file://' + PEDIDOS, { waitUntil:'load' });
  await page.waitForTimeout(300);
  await page.evaluate(PREPARAR); await page.evaluate(() => { window.TD_ENT_PRUEBA=1; });
  const r = await page.evaluate(async () => {
    var o={}; await _ver('Carola Chavez', false);
    var big=document.querySelector('#mis-top .td-big'); o.big=big?big.textContent:'';
    o.taps=[].map.call(document.querySelectorAll('#mis-top [onclick*="tdLista"]'), function(e){ return e.getAttribute('onclick'); });
    var leer=async function(q){ tdLista(q); await _esperar(120); var mb=document.getElementById('modal-box'); var t=mb?mb.innerText.replace(/\s+/g,' '):'';
      var n=mb?mb.querySelectorAll('.tdl-r').length:0; return { t:t.slice(0,500), n:n }; };
    o.ven=await leer(''); closeModal(); await _esperar(60);
    o.cer=await leer('cer'); closeModal(); await _esperar(60);
    o.pen=await leer('pen');
    var b=document.querySelector('#modal-box .tdl-r'); if(b) b.click(); await _esperar(250);
    var mb=document.getElementById('modal-box'); o.ficha=mb?mb.innerText.replace(/\s+/g,' ').slice(0,300):'';
    try{ closeModal(); }catch(e){}
    return o; });
  chk('1. «Vendido en octubre» lista 4 ventas por Bs 8.000 (= el número de arriba)', r.ven.n===4 && /Bs 8\.000/.test(r.ven.t) && r.big==='Bs 8.000', [r.ven, r.big]);
  chk('2a. «Entregado o facturado»: 3 ventas, Bs 5.000', r.cer.n===3 && /Bs 5\.000/.test(r.cer.t), r.cer);
  chk('2b. «Pendiente»: 1 venta, CLIENTE 2, Bs 3.000', r.pen.n===1 && /CLIENTE 2\b/.test(r.pen.t) && /Bs 3\.000/.test(r.pen.t), r.pen);
  chk('3a. «Tu día»: Vendido, Entregado o facturado y Pendiente se tocan', ['todo','cer','pen'].every(q=>r.taps.some(t=>t.indexOf("'"+q+"'")>=0)), r.taps);
  chk('3b. tocar la venta abre su ficha (CLIENTE 2)', /CLIENTE 2\b/.test(r.ficha), r.ficha);
  chk('sin errores de la página', !errores.length, errores);
  await browser.close();
  console.log('\n'+PASS+' bien · '+FAIL+' mal'); process.exit(FAIL?1:0);
})();
