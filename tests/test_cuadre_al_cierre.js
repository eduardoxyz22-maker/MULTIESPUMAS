/* 📅 EFECTIVO POR RETIRAR AL CIERRE (05/12/2026; el dueño, con el Cuadre de noviembre de Mirian: «el libro mayor y todo muestra correcto diciembre,
   pero el dashboard en noviembre no debería quedar mostrando un saldo por retirar… así como muestra el libro?… mirian cerró el mes teniendo
   dinero de noviembre pero se entregó en diciembre»).

   LO QUE CUIDA (datos inventados; reloj CLAVADO el sábado 05/12/2026 11:00 de Bolivia):
   1. Noviembre de Mirian, todo retirado el 02/12: la ficha dice «Efectivo por retirar al cierre» con lo que tenía en la mano al 30/11 (= el Mayor)
      y «se retiró después, en diciembre», en verde, y se toca.
   2. Con algo de noviembre todavía sin retirar: el total al cierre suma las dos partes y dice cuánto sigue en la mano (ámbar).
   3. Diciembre de Mirian: la ficha de siempre (no «al cierre»), con lo de noviembre como retirado de antes.
   4. Un mes con todo retirado DENTRO del mes: la ficha de siempre, sin «al cierre».
   6. El total «al cierre» es el saldo del Mayor al último día del período (`mysSaldos`), por vendedora y del equipo.
   7-10 (05/12, revisión de Fable): con plata todavía en la mano (Isabel) el toque lleva a la lista de quién la tiene; mirando un DÍA, un retiro del
   mismo mes no dice «en diciembre»; en «Todo» no hay «al cierre»; lo que cobró un CHOFER por una venta de Mirian no se suma a lo de ella.
   Se corre:  node tests/test_cuadre_al_cierre.js   (PEDIDOS=… para correrla contra otra versión) */
const { chromium } = require('/opt/node22/lib/node_modules/playwright');
const path = require('path');
let PASS=0, FAIL=0;
const chk=(l,c,e)=>{ c?PASS++:FAIL++; console.log((c?'✓':'✗'), l, e!=null?('· '+(typeof e==='string'?e:JSON.stringify(e)).slice(0,600)):''); };
const PEDIDOS = process.env.PEDIDOS || path.resolve(__dirname, '..', 'pedidos.html');

(async()=>{
  const browser = await chromium.launch({ executablePath:'/opt/pw-browsers/chromium-1194/chrome-linux/chrome', args:['--no-sandbox'] });
  const errores=[];
  const ctx = await browser.newContext({ viewport:{ width:1280, height:900 }, timezoneId:'America/La_Paz' });
  const page = await ctx.newPage();
  page.on('pageerror', e => errores.push(e.message)); page.on('dialog', d => d.accept());
  await ctx.route(/^https:\/\//, r => r.abort());
  await page.clock.setFixedTime(new Date('2026-12-05T11:00:00-04:00'));
  await page.goto('file://' + PEDIDOS, { waitUntil:'load' });
  await page.waitForTimeout(300);
  const r = await page.evaluate(async () => {
    var out={};
    var c0=document.getElementById('conn-form'); if(c0) c0.style.display='none';
    CONNECTED=true; UNLOCKED=true; try{ localStorage.removeItem(LS_PEND); }catch(e){}
    CARGA_GEN++; CARGA_ESTADO='ok'; ULTIMO_ERROR=''; try{ clearTimeout(CARGA_TIMER); clearInterval(CARGA_TIC); }catch(e){}
    if(typeof AUTO_TIMER!=='undefined' && AUTO_TIMER) clearInterval(AUTO_TIMER);
    var esperar=function(ms){ return new Promise(function(r){ setTimeout(r, ms); }); };
    var P=function(id, v, cli, cobros, ts){ return { id:id, oc:'11-'+id.replace(/\D/g,''), vendedor:v, cliente:cli, celular:'70001001', zona:'Norte', turno:'AM', nota:'9'+id.replace(/\D/g,''),
      fecha:ts, productos:[{ desc:'COLCHON TITANIO ICE', medida:'160x190', codigo:'CH1201', cant:1, precio:9000 }], saldo:0, acuenta:0, pagado:false,
      ts:new Date(ts+'T11:00:00-04:00').getTime(), metodoPago:textoCobros(cobros.map(function(c, i){ return Object.assign({ metodo:'Efectivo', nota:String(100+i) }, c); })) }; };
    var R=function(id, v, monto, dia){ return { id:'__ret_'+id+'__', fecha:'', cliente:'💵 RETIRO DE EFECTIVO — fila del sistema, NO BORRAR', vendedor:v, chofer:'Contabilidad',
      acuenta:monto, zona:'FACTURADO', nota:'', ts:new Date(dia+'T12:00:00-04:00').getTime() }; };
    var L=[
      P('m1', 'Mirian Salazar', 'CLIENTE UNO', [{ monto:1560, fecha:'2026-11-27' }], '2026-11-27'),
      P('m2', 'Mirian Salazar', 'CLIENTE DOS', [{ monto:1000, fecha:'2026-11-29' }], '2026-11-29'),
      R('m1', 'Mirian Salazar', 2560, '2026-12-02'),
      P('i1', 'Isabel Robledo', 'CLIENTE TRES', [{ monto:700, fecha:'2026-11-26' }], '2026-11-26'),
      P('i2', 'Isabel Robledo', 'CLIENTE CUATRO', [{ monto:500, fecha:'2026-11-28' }], '2026-11-28'),
      R('i1', 'Isabel Robledo', 700, '2026-12-01'),
      P('j1', 'Jonathan Monje', 'CLIENTE CINCO', [{ monto:900, fecha:'2026-11-10' }], '2026-11-10'),
      R('j1', 'Jonathan Monje', 900, '2026-11-12'),
      P('c1', 'Carola Chavez', 'CLIENTE SIETE', [{ monto:400, fecha:'2026-12-03' }], '2026-12-03'),
      R('c1', 'Carola Chavez', 400, '2026-12-04'),
      P('m3', 'Mirian Salazar', 'CLIENTE SEIS', [{ monto:800, fecha:'2026-11-28', recibio:'Omar' }], '2026-11-28'),
      R('o1', 'Omar', 800, '2026-12-03')
    ];
    apiList=function(){ return Promise.resolve({ ok:true, pedidos:JSON.parse(JSON.stringify(L)) }); };
    apiSave=function(x){ return Promise.resolve({ ok:true, pedido:x }); };
    await refrescarEstado(); await esperar(150);
    showView('conta'); await esperar(150);
    try{ setContaTab('cuadre'); }catch(e){}
    var ver=function(mes, v){ segSet('cua-mode', 'mes'); document.getElementById('cua-mes').value=mes; document.getElementById('cua-vendedor').value=v||''; renderCuadre(); };
    var ficha=function(){ var fs=[].slice.call(document.querySelectorAll('#cua-metrics .mc')).filter(function(f){ return /Efectivo por retirar|Se retiró de más/i.test(f.innerText); }); return fs[0]||null; };
    var leer=function(){ var f=ficha(); return f ? { txt:f.innerText.replace(/\s+/g,' '), toca:f.classList.contains('mc-toca'), color:f.getAttribute('style')||'' } : null; };
    ver('2026-11', 'Mirian Salazar'); await esperar(80); out.mirNov=leer();
    var f=ficha(); if(f) f.click(); await esperar(150);
    var mo=document.getElementById('modal-box'); out.modal=mo ? mo.innerText.replace(/\s+/g,' ').slice(0,400) : '';
    try{ closeModal(); }catch(e){}
    ver('2026-11', 'Isabel Robledo'); await esperar(80); out.isaNov=leer();
    var fi=ficha(); if(fi) fi.click(); await esperar(150);
    mo=document.getElementById('modal-box'); out.modalIsa=mo ? mo.innerText.replace(/\s+/g,' ').slice(0,4000) : '';
    try{ closeModal(); }catch(e){}
    var verDia=function(d, v){ segSet('cua-mode', 'dia'); document.getElementById('cua-dia').value=d; document.getElementById('cua-vendedor').value=v||''; renderCuadre(); };
    verDia('2026-12-03', 'Carola Chavez'); await esperar(80); out.carDia=leer();
    verDia('2026-11-29', 'Mirian Salazar'); await esperar(80); out.mirDia=leer();
    segSet('cua-mode', 'todo'); document.getElementById('cua-vendedor').value=''; renderCuadre(); await esperar(80); out.todo=leer();
    ver('2026-12', 'Mirian Salazar'); await esperar(80); out.mirDic=leer();
    ver('2026-11', 'Jonathan Monje'); await esperar(80); out.jonNov=leer();
    ver('2026-11', ''); await esperar(80); out.todosNov=leer();
    var S=mysSaldos('2026-11-30'); out.mayor={ tot:S.tot.pos }; S.filas.forEach(function(o){ out.mayor[o.nombre]=o.saldo; });
    return out;
  });
  const n=s=>s?s.txt:'';
  chk('1. noviembre de Mirian: «por retirar al cierre» Bs 2.560', /por retirar al cierre/i.test(n(r.mirNov)) && /2\.560/.test(n(r.mirNov)), r.mirNov);
  chk('1b. …y dice que se retiró después, en diciembre, sin «sigue en la mano»', /se retiró después, en diciembre/i.test(n(r.mirNov)) && !/sigue en la mano/.test(n(r.mirNov)), n(r.mirNov));
  chk('1c. …en verde (teal) y se toca', r.mirNov && r.mirNov.toca && /teal/.test(r.mirNov.color), r.mirNov);
  chk('1d. tocarla abre la lista de los cobros', /CLIENTE UNO|CLIENTE DOS/.test(r.modal), r.modal);
  chk('2. Isabel: al cierre 1.200, sigue en la mano 500 y 700 se retiró en diciembre (ámbar)',
    /por retirar al cierre/i.test(n(r.isaNov)) && /1\.200/.test(n(r.isaNov)) && /sigue en la mano.*500/.test(n(r.isaNov)) && /700,00 se retiró después/.test(n(r.isaNov)) && /amber/.test(r.isaNov.color), r.isaNov);
  chk('3. diciembre de Mirian: la ficha de siempre (no «al cierre»)', r.mirDic && !/al cierre/i.test(n(r.mirDic)), r.mirDic);
  chk('4. Jonathan, todo retirado dentro de noviembre: sin «al cierre»', r.jonNov && !/al cierre/i.test(n(r.jonNov)), r.jonNov);
  chk('5. todo el equipo en noviembre: al cierre 4.560 (2.560 + 1.200 + 800 del chofer), sigue en la mano 500',
    /por retirar al cierre/i.test(n(r.todosNov)) && /4\.560/.test(n(r.todosNov)) && /sigue en la mano.*500/.test(n(r.todosNov)), r.todosNov);
  const bs=s=>{ const m=n(s).match(/Bs ([\d.]+,\d\d)/); return m?parseFloat(m[1].replace(/\./g,'').replace(',','.')):NaN; };
  chk('6. la ficha al cierre = el saldo del Mayor al 30/11 (Mirian, Isabel y el equipo)',
    bs(r.mirNov)===r.mayor['Mirian Salazar'] && bs(r.isaNov)===r.mayor['Isabel Robledo'] && bs(r.todosNov)===r.mayor.tot, { mir:[bs(r.mirNov), r.mayor['Mirian Salazar']], isa:[bs(r.isaNov), r.mayor['Isabel Robledo']], tot:[bs(r.todosNov), r.mayor.tot] });
  chk('7. Isabel (ámbar): tocar la ficha abre lo que sigue en la mano (CLIENTE CUATRO, no CLIENTE TRES ya retirado)',
    /CLIENTE CUATRO/.test(r.modalIsa) && !/CLIENTE TRES/.test(r.modalIsa), r.modalIsa);
  chk('8. mirando el día 03/12 de Carola (retirado el 04/12): «al cierre» y «se retiró después», sin «en diciembre»',
    /por retirar al cierre/i.test(n(r.carDia)) && /400,00 se retiró después/.test(n(r.carDia)) && !/en diciembre/i.test(n(r.carDia)), r.carDia);
  chk('9. mirando el día 29/11 de Mirian: «se retiró después, en diciembre»', /se retiró después, en diciembre/i.test(n(r.mirDia)) && /1\.000/.test(n(r.mirDia)), r.mirDia);
  chk('10. en «Todo» no hay «al cierre»', !r.todo || !/al cierre/i.test(n(r.todo)), r.todo);
  chk('11. lo que cobró el chofer por la venta de Mirian no se le suma a ella (sigue 2.560 = su Mayor)', bs(r.mirNov)===2560 && r.mayor['Mirian Salazar']===2560, [n(r.mirNov), r.mayor]);
  chk('sin errores de la página', !errores.length, errores);
  await browser.close();
  console.log('\n'+PASS+' bien · '+FAIL+' mal'); process.exit(FAIL?1:0);
})();
