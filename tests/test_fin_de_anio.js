/* 🎄 FIN DE AÑO: SUEÑA Y ROHO CON +1 DÍA DEL 20/12 AL 15/01 (15/12/2026, §4oe; dueño, 02/11: «anótalo para recordarme y hacerlo en la fecha que mencionas»).

   Entre STOCK_FINDEANIO_DESDE (20/12) y STOCK_FINDEANIO_HASTA (15/01), los dos inclusive, los colchones y somieres de Sueña y ROHO que
   rotan y no vienen cayendo llevan STOCK_OBJ_EXTRA (+1) sobre el punto de pedido en vez de STOCK_OBJ_EXTRA_ROTA (+5). Heaven no cambia.
   Lo que cae sigue con +1 y sin la etiqueta de fin de año.

   F1  Viernes 18/12 (antes): los tres (Heaven, Sueña, ROHO) «rota» con +5; sin etiqueta «fin de año».
   F2  Lunes 21/12 (adentro): Heaven +5; Sueña y ROHO +1 (objetivo = punto de pedido + μ), `objFinAnio`, la etiqueta «fin de año +1» en el
       Plan, «Cómo se calcula» lo dice, la regla copiable lo nombra; y piden menos que con +5.
   F3  Los bordes: el 20/12 y el 15/01 adentro; el 19/12 y el 16/01 afuera (`stockFinDeAnio` con la fecha).
   F4  Sábado 16/01/2027 (después): vuelve solo a +5 en los tres.
   F5  El que viene cayendo de Sueña: +1, clase «cayendo», sin `objFinAnio`.

   Reloj CLAVADO por tramo, red cortada, datos sintéticos.
   Se corre:  node tests/test_fin_de_anio.js
   Dientes:   PEDIDOS=/ruta/a/pedidos_viejo.html node tests/test_fin_de_anio.js   (contra la página de antes cae F2). */
const { chromium } = require('/opt/node22/lib/node_modules/playwright');
const path = require('path');
let PASS=0, FAIL=0;
const chk=(l,c,e)=>{ c?PASS++:FAIL++; console.log((c?'✓':'✗'), l, e!=null?('· '+(typeof e==='string'?e:JSON.stringify(e)).slice(0,600)):''); };
const PEDIDOS = process.env.PEDIDOS || path.resolve('pedidos.html');

function PREPARAR(){
  var c=document.getElementById('conn-form'); if(c) c.style.display='none';
  CONNECTED=true; UNLOCKED=false;
  try{ localStorage.removeItem(LS_PEND); }catch(e){}
  CARGA_GEN++; CARGA_ESTADO='ok'; ULTIMO_ERROR='';
  try{ clearTimeout(CARGA_TIMER); clearInterval(CARGA_TIC); }catch(e){}
  if(typeof AUTO_TIMER!=='undefined' && AUTO_TIMER) clearInterval(AUTO_TIMER);
  if(typeof MIS_TIMER!=='undefined' && MIS_TIMER) clearInterval(MIS_TIMER);
  window._SRV={ pedidos:[], stock:null };
  apiList=function(){
    var l=JSON.parse(JSON.stringify(window._SRV.pedidos));
    if(window._SRV.stock) l.push({ id:'__stock__', fecha:'', cliente:'📦 STOCK', observaciones:JSON.stringify(window._SRV.stock) });
    return Promise.resolve({ ok:true, pedidos:l });
  };
  apiSave=function(rec){ return Promise.resolve({ ok:true, pedido:rec }); };
  window._copiado=''; copyText=function(t){ window._copiado=String(t); };
  window._LOG='PRODUCTOS TERMINADOS FAB.'; window._BZ='Almacen Distribucion Banzer'; window._IM='IM - PRODUCTOTERMINADO';
  window._k=function(cod, d, m){ return stockInfo({ codigo:cod, desc:d, medida:m }).k; };
  window._stock=function(fn){
    var hoy=todayStr(), t=new Date(hoy+'T08:00:00-04:00').getTime();
    var st={ v:2, pv:3, c:{ f:hoy, hora:'08:00:00', u:{}, solo0:true, alm:_LOG, cod:{}, t:t, inc:false }, e:[], p:[], a:{}, g:{}, al:{}, h:[], det:[], sm:[] };
    st.g[_BZ]={ f:hoy, hora:'08:00:00', u:{}, solo0:true, cod:{}, t:t, rs:{}, inc:false };
    st.g[_IM]={ f:hoy, hora:'08:00:00', u:{}, solo0:true, cod:{}, t:t, rs:{} };
    st.al[_LOG]='log'; st.al[_BZ]='sale'; st.al[_IM]='otro';
    if(fn) fn(st);
    return st;
  };
  window._n=0;
  window._ped=function(fecha, lineas, extra){
    var id='p'+(++window._n);
    return Object.assign({ id:id, oc:'OC 10-'+(800+window._n), fecha:fecha, turno:'AM', cliente:'CLIENTE '+id.toUpperCase(), vendedor:'Maria Flores',
             celular:'70000000', zona:'Norte', productos:lineas }, extra||{});
  };
  /* Ventas ya entregadas: [{f, u, extra}] → una entrega por renglón, con fecha = día de venta (sin `ts`, contaFecha = fecha). */
  window._ventas=function(cod, desc, med, lista, extra){
    return lista.map(function(v){ return _ped(v.f, [{ codigo:cod, desc:desc, medida:med, cant:v.u, precio:1000 }], Object.assign({ entregado:true }, extra||{}, v.extra||{})); });
  };
  window._cargar=async function(pedidos, stock){
    window._SRV.pedidos=pedidos||[]; window._SRV.stock=stock||_stock(); STOCK_CARGADO=false;
    await refrescarEstado(); ULTIMO_ERROR=''; CARGA_ESTADO='ok';
    stockOlvidarIndice();
  };
  window._fila=function(k){ return stockData().lista.filter(function(o){ return o.k===k; })[0]||null; };
  window._txt=function(h){ var d=document.createElement('div'); d.innerHTML=h||''; return (d.innerText||d.textContent||'').replace(/\s+/g,' ').trim(); };
  window._o=function(o){ return o ? { rot:o.rotacion, rota:o.rota, nR:o.nVentasRotacion, vR:o.vendidosRotacion, vU:o.vendidosUnicos, vF:o.vendidosFuera, objS:o.objS, objPP:o.objPP, obj:o.objetivo, pp:o.puntoPedido,
    mu:o.objMu, mu10:o.objMuCorta, sd:o.objSd, tip:o.objTipico, extra:o.objExtra, clase:o.objClase, cae:o.objCaida, porDia:o.porDia, pedir:o.pedir, fab:o.fabricar, rec:o.recoger, aviso:o.aviso, comp:o.comp, dias:o.dias, descont:!!o.descont } : null; };
  /* Los 26 días hábiles de la regla, del más nuevo al más viejo (el mismo calendario que la página). */
  window._habiles=function(n){ return stockObjVentana(todayStr()).dias.slice(0, n); };
}

/* Arma tres productos que rotan parejo (Heaven, Sueña, ROHO, 140x190) y uno de Sueña que cae; devuelve lo que dijo la regla. */
async function tramo(browser, hoy){
  const errores=[];
  const page = await browser.newPage({ viewport:{ width:1300, height:1000 }, timezoneId:'America/La_Paz' });
  page.setDefaultTimeout(60000);
  page.on('pageerror', e => errores.push(e.message));
  page.on('dialog', d => d.accept());
  await page.route(/^https?:/, r => r.abort());
  await page.clock.setFixedTime(new Date(hoy+'T12:00:00-04:00'));
  await page.goto('file://' + PEDIDOS, { waitUntil:'load' });
  await page.waitForTimeout(300);
  await page.evaluate(PREPARAR);
  let r;
  try {
    r = await page.evaluate(async () => {
      var cod=function(marca, med, salvo){
        return Object.keys(CODIGOS).filter(function(c){ var x=CODIGOS[c]; return x && x.m===med && !x.x && stockMarcaDeNombre(x.d)===marca && /COLCHON|SOMIER|^[A-Z]/.test(x.d) && c!==salvo && !stockDescontinuadoK(_k(c, x.d, x.m)); })[0];
      };
      var cH=cod('heaven','140x190'), cS=cod('suena','140x190'), cR=cod('roho','140x190'), cS2=cod('suena','160x190');
      var H=_habiles(27);
      var serie=function(c, porDia){ var x=CODIGOS[c], l=[]; for(var i=0;i<27;i++){ var u=porDia(i); if(u>0) l.push({ f:H[i], u:u }); } return _ventas(c, x.d, x.m, l); };
      var K=function(c){ return _k(c, CODIGOS[c].d, CODIGOS[c].m); };
      var parejo=function(i){ return i===0 ? 0 : 2; }, cae=function(i){ return i===0 ? 0 : (i<=15 ? 1 : 3); };
      var ped=[].concat(serie(cH, parejo), serie(cS, parejo), serie(cR, parejo), serie(cS2, cae));
      await _cargar(ped, _stock(function(st){ st.c.u[K(cH)]=3; st.c.u[K(cS)]=3; st.c.u[K(cR)]=3; st.c.u[K(cS2)]=3; }));
      var f=function(c){ var o=_fila(K(c)); if(!o) return null;
        return Object.assign(_o(o), { cod:c, desc:o.desc, bloque:stockBloqueDe(o).k, fin:o.objFinAnio, cp:stockCuantoPedir(o),
          etq:_txt(stockObjClaseHtml(o)), porque:_txt(stockObjClasePorque(o)) }); };
      var b=function(d){ return stockFinDeAnio(_fila(K(cS)), d); };
      return { H:f(cH), S:f(cS), R:f(cR), S2:f(cS2), regla:stockObjReglaTxt(),
        bordes:{ d19:b('2026-12-19'), d20:b('2026-12-20'), e15:b('2027-01-15'), e16:b('2027-01-16'), heaven20:stockFinDeAnio(_fila(K(cH)), '2026-12-21') } };
    });
  } catch(e){ r={ __error:String(e&&e.message||e).slice(0,500) }; }
  r.errores=errores;
  await page.close();
  return r;
}

(async()=>{
  const browser = await chromium.launch({ executablePath:'/opt/pw-browsers/chromium-1194/chrome-linux/chrome', args:['--no-sandbox'] });
  const cerca=(a,b)=>Math.abs(a-b)<1e-9;
  const mas=(o,d)=>o && cerca(o.objS, Math.max(o.objPP+d*o.mu, o.tip));

  const A = await tramo(browser, '2026-12-18');
  chk('F0. encontró un 140x190 de cada marca en la lista y los tres rotan', A.H && A.S && A.R && A.H.rota && A.S.rota && A.R.rota && A.H.bloque==='heaven' && A.S.bloque==='suena' && A.R.bloque==='roho',
      A.__error || { H:A.H&&[A.H.cod,A.H.desc,A.H.bloque], S:A.S&&[A.S.cod,A.S.desc,A.S.bloque], R:A.R&&[A.R.cod,A.R.desc,A.R.bloque] });
  chk('F1a. viernes 18/12: Heaven, Sueña y ROHO «rota» con +5', [A.H,A.S,A.R].every(o=>o && o.clase==='rota' && o.extra===5 && !o.fin && mas(o,5)), [A.H,A.S,A.R].map(o=>o&&[o.extra,o.clase,o.fin]));
  chk('F1b. …sin etiqueta «fin de año»', [A.H,A.S,A.R].every(o=>o && !/fin de año/.test(o.etq)) && !/fin de año/.test(A.regla||''), A.S && A.S.etq);

  const B = await tramo(browser, '2026-12-21');
  chk('F2a. lunes 21/12: Heaven sigue «rota» +5', B.H && B.H.clase==='rota' && B.H.extra===5 && !B.H.fin && mas(B.H,5), B.H && [B.H.extra, B.H.fin]);
  chk('F2b. Sueña y ROHO: +1 sobre el punto de pedido, clase «rota», `objFinAnio`', [B.S,B.R].every(o=>o && o.clase==='rota' && o.extra===1 && o.fin===true && mas(o,1)), [B.S,B.R].map(o=>o&&[o.extra,o.clase,o.fin,o.objS,o.objPP,o.mu,o.tip]));
  chk('F2c. la etiqueta del Plan dice «fin de año +1» y el porqué', [B.S,B.R].every(o=>o && /rota/.test(o.etq) && /fin de año \+1/.test(o.etq)), B.S && B.S.etq);
  chk('F2d. «Cómo se calcula» dice que es fin de año y que van con 1 día', [B.S,B.R].every(o=>o && /fin de año/.test(o.porque) && /1 día\)/.test(o.porque)), B.S && B.S.porque);
  chk('F2e. la regla para la fábrica nombra el fin de año de Sueña y ROHO', /fin de año/.test(B.regla||'') && /Sueña y ROHO/.test(B.regla||''), B.regla);
  chk('F2f. Sueña y ROHO piden menos que con +5 (mismas ventas, mismo stock); Heaven no cambia', B.S && A.S && B.R && A.R && B.S.cp < A.S.cp && B.R.cp < A.R.cp && B.H.obj===A.H.obj,
      { S:[A.S&&A.S.cp, B.S&&B.S.cp], R:[A.R&&A.R.cp, B.R&&B.R.cp], H:[A.H&&A.H.obj, B.H&&B.H.obj] });
  chk('F3. los bordes: 19/12 no, 20/12 sí, 15/01 sí, 16/01 no; Heaven nunca', B.bordes && B.bordes.d19===false && B.bordes.d20===true && B.bordes.e15===true && B.bordes.e16===false && B.bordes.heaven20===false, B.bordes || B.__error);
  chk('F5. el de Sueña que cae: +1, «cayendo», sin la marca de fin de año', B.S2 && B.S2.clase==='cayendo' && B.S2.extra===1 && !B.S2.fin && !/fin de año/.test(B.S2.etq), B.S2 && [B.S2.clase, B.S2.extra, B.S2.fin, B.S2.etq]);

  const C = await tramo(browser, '2027-01-16');
  chk('F4. sábado 16/01/2027: vuelve solo a +5 en los tres', [C.H,C.S,C.R].every(o=>o && o.clase==='rota' && o.extra===5 && !o.fin && mas(o,5)), C.__error || [C.H,C.S,C.R].map(o=>o&&[o.extra,o.clase,o.fin]));

  const err=[].concat(A.errores||[], B.errores||[], C.errores||[]);
  chk('sin errores de la página', !err.length, err.slice(0,3));
  await browser.close();
  console.log('\n'+PASS+' bien · '+FAIL+' mal');
  process.exit(FAIL?1:0);
})();
