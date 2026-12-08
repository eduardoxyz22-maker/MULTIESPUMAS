/* ⚠️ EL EXCEL DE ADMINISTRACIÓN CON LOS ATRASADOS (08/12/2026; dueño: «descarga su planilla de Excel para ver el día o mañana… pero no salen los
   atrasados; deberían salir en rojo… lleva 4 días»). Los atrasados = los del ✅ Cierre de entregas (fecha pasada, hasta 14 días, sin ✅).
   1. El Excel de hoy y el de mañana los traen ARRIBA, en rojo, con su día y «⚠️ ATRASADO N días»; solo los de fecha de ESTE mes (08/12).
   2. Lo entregado (✅) y lo de más de 14 días no. 3. El de «Este mes» los pinta en rojo donde estén. 4. El resumen y el aviso lo dicen.
   Datos inventados; reloj clavado el martes 08/12/2026 10:00 de Bolivia.  Se corre:  node tests/test_excel_atrasados.js */
const { chromium } = require('/opt/node22/lib/node_modules/playwright');
const path = require('path');
let PASS=0, FAIL=0;
const chk=(l,c,e)=>{ c?PASS++:FAIL++; console.log((c?'✓':'✗'), l, e!=null?('· '+(typeof e==='string'?e:JSON.stringify(e)).slice(0,600)):''); };
const PEDIDOS = process.env.PEDIDOS || path.resolve(__dirname, '..', 'pedidos.html');
(async()=>{
  const browser = await chromium.launch({ executablePath:'/opt/pw-browsers/chromium-1194/chrome-linux/chrome', args:['--no-sandbox'] });
  const errores=[];
  const ctx = await browser.newContext({ viewport:{ width:1300, height:900 }, timezoneId:'America/La_Paz' });
  const page = await ctx.newPage();
  page.on('pageerror', e => errores.push(e.message)); page.on('dialog', d => d.accept());
  await ctx.route(/^https:\/\//, r => r.abort());
  await page.clock.setFixedTime(new Date('2026-12-08T10:00:00-04:00'));
  await page.goto('file://' + PEDIDOS, { waitUntil:'load' });
  await page.waitForTimeout(300);
  const r = await page.evaluate(async () => {
    CONNECTED=true; try{ localStorage.removeItem(LS_PEND); }catch(e){}
    CARGA_GEN++; CARGA_ESTADO='ok'; ULTIMO_ERROR=''; try{ clearTimeout(CARGA_TIMER); clearInterval(CARGA_TIC); }catch(e){}
    if(typeof AUTO_TIMER!=='undefined' && AUTO_TIMER) clearInterval(AUTO_TIMER);
    var X={ desc:'COLCHON TITANIO ICE', medida:'160x190', codigo:'CH1201', cant:1, precio:7000 };
    var P=function(id, f, extra){ return Object.assign({ id:id, oc:'12-'+id, vendedor:'Carola Chavez', cliente:'CLIENTE '+id, celular:'70001001', zona:'Norte', turno:'AM',
      fecha:f, productos:[Object.assign({}, X)], saldo:0, acuenta:0, ts:new Date('2026-12-01T10:00:00-04:00').getTime(), metodoPago:'' }, extra||{}); };
    var L=[ P('301','2026-12-04'), P('302','2026-12-07'), P('303','2026-12-05', { entregado:true }), P('304','2026-11-10'), P('307','2026-11-28'),
            P('305','2026-12-08'), P('306','2026-12-09') ];
    apiList=function(){ return Promise.resolve({ ok:true, pedidos:JSON.parse(JSON.stringify(L)) }); };
    await refrescarEstado(); await new Promise(function(r){ setTimeout(r, 150); });
    var cap=[], _b=buildXlsx, _d=downloadBlob, toasts=[], _t=toast;
    buildXlsx=function(sh){ cap.push(JSON.parse(JSON.stringify(sh))); return new Uint8Array(1); };
    downloadBlob=function(){}; toast=function(m){ toasts.push(String(m)); };
    exportExcel('hoy'); exportExcel('mes');
    buildXlsx=_b; downloadBlob=_d; toast=_t;
    var filas=function(c){ return c[0].matrix.slice(1).filter(function(r){ return r[0] && r[0].v!=='' ; }).map(function(r){ return { f:String(r[0].v), oc:String(r[15].v), s:r[0].s, sp:r[2].s }; }); };
    return { hoy:filas(cap[0]), mes:filas(cap[1]), res:JSON.stringify(cap[0][1].matrix), toasts:toasts };
  });
  const oc = L => L.map(x => x.oc);
  chk('1a. el Excel de HOY trae los atrasados ARRIBA (el más viejo primero) y después lo de hoy', JSON.stringify(oc(r.hoy))===JSON.stringify(['12-301','12-302','12-305']), r.hoy);
  chk('1b. …en rojo (la fila y el producto), con su día adelante: «2026-12-04 ⚠️ ATRASADO 4 días»', r.hoy[0] && r.hoy[0].s===13 && r.hoy[0].sp===13 && r.hoy[0].f==='2026-12-04 ⚠️ ATRASADO 4 días' && r.hoy[1].f==='2026-12-07 ⚠️ ATRASADO 1 día', r.hoy);
  chk('1c. lo de hoy NO va en rojo', r.hoy[2] && r.hoy[2].s!==13 && r.hoy[2].f==='2026-12-08', r.hoy[2]);
  chk('2. lo entregado (303) y lo de más de 14 días (304) no son atrasados', !oc(r.hoy).includes('12-303') && !oc(r.hoy).includes('12-304'), oc(r.hoy));
  chk('2b. lo del mes pasado (307, 28/11, dentro de los 14 días) tampoco: solo los de ESTE mes (dueño, 08/12: «así empezamos limpios»)', !oc(r.hoy).includes('12-307'), oc(r.hoy));
  const m303 = r.mes.find(x=>x.oc==='12-303'), m301 = r.mes.find(x=>x.oc==='12-301');
  chk('3. en «Este mes» el atrasado va en rojo donde está y el entregado no', m301 && m301.s===13 && m303 && m303.s!==13, r.mes);
  chk('4. el resumen y el aviso lo dicen', /Atrasados sin entregar \(fecha pasada, sin ✅\): 2 — van en rojo, arriba de todo/.test(r.res) && /2 atrasados en rojo/.test(r.toasts[0]||''), { res:r.res.slice(0,300), t:r.toasts });
  chk('sin errores de la página', errores.length===0, errores);
  console.log('\n'+PASS+' bien · '+FAIL+' mal'); await browser.close(); process.exit(FAIL?1:0);
})();
