/* 💵 (29/11, auditoría de Jarvis #14 y #15) «FALTA COBRAR» DE «TU DÍA», SU LISTA Y LA FILA DE «VER TODOS» CUENTAN LAS MISMAS VENTAS.
   14. La venta de tienda sin «pagado» suma a «Falta cobrar» del equipo: la fila de esa vendedora en «Ver todos» no puede decir «✓ al día».
   15. «Saldo por cobrar de este mes» (Para hacer, de cada una y del equipo) lista las ventas del mes de `ventaMes`, como «Tu día»: una
       «avisa cuándo» sin fecha, una marcada «cuenta en noviembre» que se entrega el 01/12 y la tienda impaga. Antes daba Bs 300 y 0 filas.
   Reloj CLAVADO (domingo 29/11/2026, 10:00 de Bolivia). Datos SINTÉTICOS.  Se corre:  node tests/test_tu_dia_cobrar.js */
const { chromium } = require('/opt/node22/lib/node_modules/playwright');
const path = require('path');
let PASS=0, FAIL=0;
const chk=(l,c,e)=>{ c?PASS++:FAIL++; console.log((c?'✓':'✗'), l, e!=null?('· '+(typeof e==='string'?e:JSON.stringify(e)).slice(0,500)):''); };
const PEDIDOS = process.env.PEDIDOS || path.resolve('pedidos.html');
(async () => {
  const browser = await chromium.launch({ executablePath:'/opt/pw-browsers/chromium-1194/chrome-linux/chrome', args:['--no-sandbox'] });
  const page = await browser.newPage({ viewport:{ width:1300, height:900 }, timezoneId:'America/La_Paz' });
  const errores=[]; page.on('pageerror', e => errores.push(e.message));
  page.on('dialog', d => d.accept());
  await page.route(/^https?:/, r => r.abort());
  await page.clock.setFixedTime(new Date('2026-11-29T10:00:00-04:00'));
  await page.goto('file://' + PEDIDOS, { waitUntil:'load' });
  await page.waitForTimeout(1200);
  const r = await page.evaluate(() => {
    var c=document.getElementById('conn-form'); if(c) c.style.display='none';
    CONNECTED=true; UNLOCKED=true; window.MIS_TOP_PRUEBA=1; CARGA_GEN++; CARGA_ESTADO='ok';
    try{ clearTimeout(CARGA_TIMER); clearInterval(CARGA_TIC); }catch(e){} if(typeof AUTO_TIMER!=='undefined' && AUTO_TIMER) clearInterval(AUTO_TIMER);
    var ts=function(f){ return new Date(f+'T11:00:00-04:00').getTime(); }, n=0;
    var P=function(v, o){ n++; return Object.assign({ id:'q'+n, oc:'11-'+(300+n), cliente:'CLIENTE '+n, celular:'7100000'+n, fecha:'2026-11-20', turno:'AM', zona:'Norte', maps:'',
      vendedor:v, productos:[{ desc:'COLCHON TITANIO ICE', medida:'160x190', codigo:'CH1201', cant:1, precio:1000 }], saldo:0, acuenta:0, pagado:true, entregado:false,
      metodoPago:'', ts:ts('2026-11-05'), fotos:[], rev:1 }, o); };
    STATE=[
      P('Carola Chavez', { fecha:'', saldo:100, pagado:false, productos:[{ desc:'COLCHON TITANIO ICE', medida:'160x190', codigo:'CH1201', cant:1, precio:1000, avisa:'2026-12-05' }] }),   // avisa cuándo
      P('Carola Chavez', { fecha:'2026-12-01', saldo:100, pagado:false, productos:[{ desc:'COLCHON TITANIO ICE', medida:'160x190', codigo:'CH1201', cant:1, precio:1000, vmes:'2026-11' }] }),  // cuenta en noviembre
      P('Isabel Robledo', { fecha:'', direccion:DIR_TIENDA, zona:ZONA_TIENDA, entregado:true, saldo:100, pagado:false, ts:ts('2026-11-12') })    // tienda impaga
    ];
    try{ STATE_GEN++; }catch(e){}
    var car=STATE.filter(function(p){ return p.vendedor==='Carola Chavez'; }), isa=STATE.filter(function(p){ return p.vendedor==='Isabel Robledo'; });
    var R=misAnilloDatos(car, true), Ri=misAnilloDatos(isa, true);
    misHacerDatos('Carola Chavez', car); var Lc=(MIS_LISTAS.saldo||{L:[]}).L;
    misHacerDatos('Isabel Robledo', isa); var Li=(MIS_LISTAS.saldo||{L:[]}).L;
    misEqHacerDatos(misEqPedidos(STATE)); var Le=(MIS_LISTAS.eqSaldo||{L:[]}).L;
    var fila='';
    try{ misEqPintar(STATE); var tr=document.querySelector('#mis-top tr[data-v="Isabel Robledo"]'); fila=tr ? tr.innerText : '(sin fila)'; }catch(e){ fila='ERR '+e.message; }
    var suma=function(L){ return L.reduce(function(s,p){ return s+(Number(p.saldo)||0); },0); };
    return { carola:r2(R.cobrar+(R.cobrarTie||0)), isabel:r2(Ri.cobrar+(Ri.cobrarTie||0)), lc:Lc.length, lcBs:suma(Lc), li:Li.length, le:Le.length, leBs:suma(Le), fila:fila };
  });
  chk('Tu día de Carola: Falta cobrar Bs 200 (la «avisa cuándo» y la «cuenta en noviembre»)', r.carola===200, r);
  chk('15 su lista «Saldo por cobrar de este mes» trae esas 2 ventas, Bs 200 (antes 0 filas)', r.lc===2 && r.lcBs===200, r);
  chk('15 la de Isabel trae su venta de tienda impaga', r.isabel===100 && r.li===1, r);
  chk('15 la del equipo, las 3 (Bs 300)', r.le===3 && r.leBs===300, r);
  chk('14 la fila de Isabel en «Ver todos» no dice «al día»: dice lo que falta cobrar', /100/.test(r.fila) && !/al día/.test(r.fila), r.fila);
  chk('sin errores de la página', !errores.length, errores.slice(0,3));
  console.log('\n'+PASS+' bien · '+FAIL+' mal');
  await browser.close(); process.exitCode = FAIL ? 1 : 0;
})();
