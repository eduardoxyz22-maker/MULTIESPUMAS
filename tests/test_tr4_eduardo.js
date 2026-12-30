/* 📥 CARGADO AL TR4 (07/12/2026; dueño: «un botón en mis pedidos, exactamente en el perfil de Eduardo, en el cual yo tique lo que ya he cargado al
   TR4 y lo que no… únicamente para mí»). Datos inventados; reloj clavado el 07/12/2026 10:00.
   1. Con Eduardo y, desde el 10/12, con cualquier vendedora (cada una sus ventas): el botón «📥 TR4», la casilla en cada pedido y «Para hacer».  2. Entran sus pedidos de diciembre (no los de noviembre, ni
   ATC, RPT, internos ni de otra vendedora).  3. Tildar guarda `tr4c` en el pedido y lo pasa a «Ya cargados»; destildar lo saca.
   4. Editar el pedido no pierde la marca (`heredarMarcas`).  Se corre:  node tests/test_tr4_eduardo.js */
const { chromium } = require('/opt/node22/lib/node_modules/playwright');
const path = require('path');
let PASS=0, FAIL=0;
const chk=(l,c,e)=>{ c?PASS++:FAIL++; console.log((c?'✓':'✗'), l, e!=null?('· '+(typeof e==='string'?e:JSON.stringify(e)).slice(0,500)):''); };
const PEDIDOS = process.env.PEDIDOS || path.resolve(__dirname, '..', 'pedidos.html');
(async()=>{
  const b=await chromium.launch({ executablePath:'/opt/pw-browsers/chromium-1194/chrome-linux/chrome', args:['--no-sandbox'] });
  const ctx=await b.newContext({ viewport:{width:1300,height:900}, timezoneId:'America/La_Paz' }); await ctx.route(/^https?:\/\//, r=>r.abort());
  const page=await ctx.newPage(); const err=[]; page.on('pageerror',e=>err.push(e.message)); page.on('dialog',d=>d.accept());
  await page.clock.setFixedTime(new Date('2026-12-07T10:00:00-04:00'));
  await page.goto('file://'+PEDIDOS,{waitUntil:'load'}); await page.waitForTimeout(300);
  const r=await page.evaluate(async()=>{
    CONNECTED=true; UNLOCKED=false; try{ localStorage.removeItem(LS_PEND); }catch(e){}
    CARGA_GEN++; CARGA_ESTADO='ok'; ULTIMO_ERROR=''; try{ clearTimeout(CARGA_TIMER); clearInterval(CARGA_TIC); }catch(e){}
    if(typeof AUTO_TIMER!=='undefined' && AUTO_TIMER) clearInterval(AUTO_TIMER);
    var esperar=function(ms){ return new Promise(function(r){ setTimeout(r, ms); }); };
    var X={ desc:'ESPECIAL SEMIORTOPEDICO', medida:'140x190', codigo:'CH1107', cant:1, precio:1641.5 };
    var P=function(id, oc, v, cli, ts){ return { id:id, oc:oc, vendedor:v, cliente:cli, celular:'', zona:'PARQUE INDUSTRIAL', turno:'AM', fecha:'2026-12-09', nota:'3'+id.replace(/\D/g,''),
      productos:[Object.assign({}, X)], saldo:1641.5, acuenta:0, ts:new Date(ts+'T11:00:00-04:00').getTime(), metodoPago:'' }; };
    var L=[ P('e1','12-074','Eduardo Añez','MULTICENTER','2026-12-07'), P('e2','12-075','Eduardo Añez','MULTICENTER','2026-12-03'),
            P('e3','11-401','Eduardo Añez','MULTICENTER','2026-11-30'), P('e4','ATC 12-001','Eduardo Añez','CLIENTE ATC','2026-12-01'),
            P('e5','12-050','Carola Chavez','CLIENTE CAROLA','2026-12-04'), P('e6','12-051','Eduardo Añez','ALZER','2026-12-04') ];
    var GUARDADOS=[];
    apiList=function(){ return Promise.resolve({ ok:true, pedidos:JSON.parse(JSON.stringify(L)) }); };
    apiSave=function(x){ GUARDADOS.push(JSON.parse(JSON.stringify(x))); return Promise.resolve({ ok:true, pedido:x }); };
    await refrescarEstado(); await esperar(150);
    var out={};
    showView('mis'); var mv=document.getElementById('mis-vendedor');
    mv.value='Carola Chavez'; renderMis(); await esperar(80);
    out.carolaBoton=document.getElementById('mis-tr4-wrap').style.display; out.carolaCasilla=!!document.querySelector('.tr4-c'); out.carolaHacer=!!tr4HacerItem('Carola Chavez'); out.carolaSin=tr4Lista('Carola Chavez').sin.map(function(p){ return p.id; });
    mv.value='Eduardo Añez'; renderMis(); await esperar(80);
    out.edBoton=document.getElementById('mis-tr4-wrap').style.display; out.edBotonTxt=document.getElementById('mis-tr4-btn').innerText;
    var T=tr4Lista(); out.sin=T.sin.map(function(p){ return p.id; }).sort();
    var H=tr4HacerItem('Eduardo Añez'); out.hacer=H && { n:H.n, t:H.t };
    out.casilla=!!document.querySelector('.tr4-c');
    tr4Marcar('e1', true); await esperar(80);
    var g=GUARDADOS[GUARDADOS.length-1]; out.guardo=!!(g && g.id==='e1' && g.productos[0].tr4c && g.productos[0].tr4c.t);
    T=tr4Lista(); out.sin2=T.sin.map(function(p){ return p.id; }); out.con2=T.con.map(function(p){ return p.id; });
    tr4Abrir(); out.lista=(document.getElementById('tr4-lista')||{}).innerText||''; closeModal();
    var p=findById('e1'); var nuevos=heredarMarcas([{ desc:'ESPECIAL SEMIORTOPEDICO', medida:'140x190', codigo:'CH1107', cant:1, precio:1641.5 }], p.productos);
    out.hereda=!!(nuevos[0] && nuevos[0].tr4c);
    tr4Marcar('e1', false); await esperar(80);
    showMisModal('e1'); await esperar(80); var fc=document.querySelector('#modal-box .tr4-c'); out.fichaCas=!!fc && /✗\s*NO cargado al TR4\s*Ya lo cargué/.test(fc.innerText);
    if(fc){ var cb=fc.querySelector('input'); cb.checked=true; cb.dispatchEvent(new Event('change',{bubbles:true})); await esperar(80); }
    var fc2=document.querySelector('#modal-box .tr4-c'); out.fichaCas2=!!fc2 && /✓\s*Cargado al TR4/.test(fc2.innerText); closeModal();
    tr4Marcar('e1', false); await esperar(80); out.sin3=tr4Lista().sin.map(function(p){ return p.id; }).sort();
    return out;
  });
  /* 👥 (10/12, dueño: «para todos los vendedores») otra vendedora también lo tiene, con SUS ventas (antes era solo de Eduardo) */
  chk('1a. otra vendedora también tiene el botón, la casilla y el aviso del TR4, solo con SUS ventas', r.carolaBoton!=='none' && r.carolaCasilla && r.carolaHacer && JSON.stringify(r.carolaSin)==='["e5"]', r);
  chk('1b. con Eduardo está el botón «📥 TR4» con lo sin cargar, la casilla en sus pedidos y el aviso en «Para hacer»', r.edBoton==='' && /2 sin cargar/.test(r.edBotonTxt) && r.casilla && r.hacer && r.hacer.n===2, r);
  chk('2. entran solo sus pedidos de diciembre: no el de noviembre, la ATC, el interno (ALZER) ni el de Carola', JSON.stringify(r.sin)==='["e1","e2"]', r.sin);
  chk('3a. tildar guarda la marca en el pedido (tr4c) y lo pasa a «Ya cargados»', r.guardo && JSON.stringify(r.sin2)==='["e2"]' && JSON.stringify(r.con2)==='["e1"]', r);
  chk('3b. la lista muestra «Sin cargar» y «Ya cargados»', /Sin cargar \(1/.test(r.lista) && /Ya cargados \(1\)/.test(r.lista), r.lista.slice(0,300));
  chk('4. editar el pedido no pierde la marca (heredarMarcas)', r.hereda, r);
  chk('5. la casilla está también en la ficha del pedido y se repinta al tildarla', r.fichaCas && r.fichaCas2, r);
  chk('3c. destildar lo vuelve a «sin cargar»', JSON.stringify(r.sin3)==='["e1","e2"]', r.sin3);
  chk('sin errores de la página', err.length===0, err);
  console.log('\n'+PASS+' bien · '+FAIL+' mal'); await b.close(); process.exit(FAIL?1:0);
})();
