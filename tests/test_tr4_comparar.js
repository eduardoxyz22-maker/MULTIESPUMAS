/* ⬆️🔎 COMPARAR CON EL TR4 y 🚚 «ENTREGA AGENDADA / FACTURADO» (10/12/2026; dueño: «entrega agendada / facturado porque eso debe coincidir con
   el tr4», «añade lo del botón subido o no subido al TR4 que yo tengo en Eduardo para todos los vendedores» y «un botón subir Excel… para que
   suban sus ventas exportadas del TR4 y comprueben si están igual en el panel o si están en el TR4 y falta el panel o qué errores hay»).
   Datos INVENTADOS (el repo es público); el Excel del TR4 se arma en la prueba con `buildXlsx`, con los mismos títulos del TR4 (dos «Código» y un
   « Vendedor» con espacio). Reloj clavado el jueves 10/12/2026 12:00 de Bolivia.
   1. La regla: una venta cuenta el día de su entrega agendada o, si ANTES se anotó su factura o remisión, ese día (nunca antes de cargarla;
      solo documentos anotados desde FACT_DESDE). `ventaMes` de la página y `waVentaMes_` del .gs dan lo mismo.
   2. Contabilidad: el botón dice «🚚 Entrega agendada / Facturado» y corta con esa fecha; hay «⬆️ Comparar con el TR4».
   3. La casilla del TR4 para cualquier vendedor (no ROHO, internos ni «👑 Ver todos»).
   4. La comparación: igual por la referencia y por la factura, «parece» sin número, otro monto, otro mes, en el TR4 y no en el panel, en el panel y
      no en el TR4 (con la marca «tildada» si la tenía), todavía sin entregar, repetidos, anulados aparte, otros vendedores no se miran.
   5. El archivo de verdad por el botón (setInputFiles) y «Tildar las N» pone la casilla y guarda.
   9. Los vendedores: NIT y celular con el mismo monto; la «Ref.» de ellos no cuenta; la remisión une por su N°.
   10. Lo de Fable: el recibo de las Observaciones, avisos de recibo/pago, factura de otro Excel, completar la factura/remisión, «parece» ±5 días.
   7. Una sola marca: la casilla del TR4 es el ✅ REGISTRADO de Contabilidad (dueño, 10/12: «sí exactamente»).
   Se corre:  node tests/test_tr4_comparar.js */
const { chromium } = require('/opt/node22/lib/node_modules/playwright');
const path = require('path'), fs = require('fs');
let PASS=0, FAIL=0;
const chk=(l,c,e)=>{ c?PASS++:FAIL++; console.log((c?'✓':'✗'), l, e!=null?('· '+(typeof e==='string'?e:JSON.stringify(e)).slice(0,600)):''); };
const PEDIDOS = process.env.PEDIDOS || path.resolve(__dirname, '..', 'pedidos.html');
const GS = process.env.GS || path.resolve(__dirname, '..', 'google-apps-script.gs');

/* Las funciones del .gs que hacen falta, sacadas del archivo tal cual. */
function gsFunciones(){
  const s=fs.readFileSync(GS,'utf8');
  const fn=(n)=>{ const i=s.indexOf('function '+n+'('); if(i<0) throw new Error('falta '+n); let d=0, j=s.indexOf('{', i); for(let k=j;k<s.length;k++){ if(s[k]==='{') d++; else if(s[k]==='}'){ d--; if(!d) return s.slice(i, k+1); } } };
  const v=(s.match(/var WA_FACT_DESDE = '[^']+';/)||[''])[0];
  return new Function(v+'\n'+fn('waBo_')+'\n'+fn('waFactMes_')+'\n'+fn('waVentaMes_')+'\nreturn { waVentaMes_:waVentaMes_, WA_FACT_DESDE:WA_FACT_DESDE };')();
}

(async()=>{
  const b=await chromium.launch({ executablePath:'/opt/pw-browsers/chromium-1194/chrome-linux/chrome', args:['--no-sandbox'] });
  const ctx=await b.newContext({ viewport:{width:1300,height:950}, timezoneId:'America/La_Paz' }); await ctx.route(/^https?:\/\//, r=>r.abort());
  const page=await ctx.newPage(); const err=[]; page.on('pageerror',e=>err.push(e.message)); page.on('dialog',d=>d.accept());
  await page.clock.setFixedTime(new Date('2026-12-10T12:00:00-04:00'));
  await page.goto('file://'+PEDIDOS,{waitUntil:'load'}); await page.waitForTimeout(300);
  const GSF=gsFunciones();

  /* ---------- 1. la regla ---------- */
  const casos=await page.evaluate(()=>{
    var ts=function(f){ return new Date(f+'T11:00:00-04:00').getTime(); };
    var V=function(o){ return Object.assign({ id:'x', oc:'12-001', vendedor:'Isabel Robledo', cliente:'CLIENTE', fecha:'2027-01-15', ts:ts('2026-11-26'),
      productos:[{ desc:'COLCHON SOFT', medida:'140x190', cant:1, precio:1000 }] }, o); };
    var doc=function(p, tipo, num, f){ p.productos.forEach(function(x){ x.fdoc=tipo; if(num) x.fdocn=num; if(f) x.fdocT=ts(f); }); return p; };
    var L={
      a:doc(V({}), 'F', '77', '2026-12-01'),                       // facturada el 01/12, se entrega en enero → diciembre
      b:doc(V({}), 'F', '77', '2026-11-30'),                       // facturada antes de FACT_DESDE → como siempre (enero)
      c:doc(V({ ts:ts('2026-12-03') }), 'R', '1950', '2026-12-02'),// el documento «antes» de cargarla → el día de la carga
      d:doc(V({}), 'F', '', '2026-12-02'),                         // sin N° → no cuenta
      e:doc(V({ fecha:'2026-12-04' }), 'F', '9', '2026-12-08'),    // se entregó antes de facturar → el día de la entrega
      f:V({ fecha:'2026-12-20' }),                                 // sin documento → la entrega
      g:(function(){ var p=V({ fecha:'2027-01-05' }); p.productos.forEach(function(x){ x.vmes='2026-11'; }); return p; })(),   // la marca «cuenta en noviembre» sigue
      h:(function(){ var p=doc(V({ fecha:'2027-01-05' }), 'F', '5', '2026-12-04'); p.productos.forEach(function(x){ x.vmes='2026-11'; }); return p; })()
    };
    var out={}; Object.keys(L).forEach(function(k){ out[k]={ dia:fechaEntregaFact(L[k]), mes:ventaMes(L[k]), p:L[k] }; });
    return out;
  });
  chk('1a facturada el 01/12 y se entrega en enero: cuenta el 01/12 (diciembre)', casos.a.dia==='2026-12-01' && casos.a.mes==='2026-12', casos.a);
  chk('1b facturada antes de FACT_DESDE (30/11): no se mueve, cuenta en enero', casos.b.dia==='2027-01-15' && casos.b.mes==='2027-01', casos.b);
  chk('1c nunca antes del día en que se cargó (documento 02/12, carga 03/12 → 03/12)', casos.c.dia==='2026-12-03', casos.c);
  chk('1d un documento sin N° no cuenta', casos.d.dia==='2027-01-15', casos.d);
  chk('1e entregada antes de facturar: el día de la entrega', casos.e.dia==='2026-12-04', casos.e);
  chk('1f sin documento: la entrega agendada, como siempre', casos.f.dia==='2026-12-20' && casos.f.mes==='2026-12', casos.f);
  chk('1g la marca «cuenta en noviembre» (vmes) sigue mandando', casos.g.mes==='2026-11' && casos.h.mes==='2026-11', [casos.g.mes, casos.h.mes]);
  const difGs=Object.keys(casos).filter(k=>GSF.waVentaMes_(casos[k].p, casos[k].p.fecha)!==casos[k].mes);
  chk('1h el servidor (waVentaMes_) da el mismo mes que la página en los 8 casos', difGs.length===0 && GSF.WA_FACT_DESDE==='2026-12-01', difGs.map(k=>k+': gs '+GSF.waVentaMes_(casos[k].p, casos[k].p.fecha)+' página '+casos[k].mes));

  /* ---------- datos para lo demás ---------- */
  await page.evaluate(async()=>{
    CONNECTED=true; UNLOCKED=false; try{ localStorage.removeItem(LS_PEND); }catch(e){}
    CARGA_GEN++; CARGA_ESTADO='ok'; ULTIMO_ERROR=''; try{ clearTimeout(CARGA_TIMER); clearInterval(CARGA_TIC); }catch(e){}
    if(typeof AUTO_TIMER!=='undefined' && AUTO_TIMER) clearInterval(AUTO_TIMER);
    var ts=function(f){ return new Date(f+'T11:00:00-04:00').getTime(); };
    var P=function(id, o, precio){ return Object.assign({ id:id, oc:'12-'+id, vendedor:'Isabel Robledo', cliente:'CLIENTE '+id.toUpperCase(), celular:'70000000', zona:'Norte', turno:'AM',
      fecha:'2026-12-05', nota:'', ts:ts('2026-12-02'), metodoPago:'', saldo:precio||1000, acuenta:0, entregado:true,
      productos:[{ desc:'COLCHON SOFT', medida:'140x190', codigo:'CH1', cant:1, precio:precio||1000 }] }, o); };
    var conDoc=function(p, t, n, f){ p.productos.forEach(function(x){ x.fdoc=t; x.fdocn=n; x.fdocT=ts(f); }); return p; };
    var L=[
      P('i1', { nota:'5001' }, 1500),                                      // igual por la referencia
      conDoc(P('i2', {}, 2000), 'F', '77', '2026-12-04'),                  // igual por la factura
      P('i3', { cliente:'JUAN PEREZ VILLAMONTES', fecha:'2026-12-03' }, 3170), // sin número: parece (monto + cliente + fecha cerca)
      P('i4', { nota:'5004' }, 744),                                       // el TR4 dice 900
      P('i5', { nota:'5005', fecha:'2027-01-10', entregado:false }, 1200), // en el TR4 en diciembre, en el panel en enero
      P('i6', { nota:'5006', fecha:'2026-12-07' }, 800),                   // en el panel y no en el TR4
      (function(){ var p=P('i7', { nota:'5007', fecha:'2026-12-08' }, 600); p.productos[0].tr4c={ t:ts('2026-12-08'), q:'Isabel Robledo' }; return p; })(),   // tildada y no está
      P('i8', { nota:'5008', fecha:'2026-12-10', entregado:false }, 950),  // hoy, sin ✅: todavía sin entregar
      P('i9', { oc:'ATC 12-009', nota:'5009' }, 0),                        // una ATC no es venta
      P('c1', { vendedor:'Carola Chavez', nota:'7001' }, 500),             // otra vendedora
      P('e1', { vendedor:'Eduardo Añez', cliente:'MULTICENTER', nota:'90001' }, 3000),
      P('r1', { vendedor:'Roho', cliente:'Roho', nota:'90002' }, 9000),
      P('a1', { vendedor:'FABRICA', cliente:'ALBA', nota:'8001' }, 100)
    ];
    window.GUARDADOS=[];
    apiList=function(){ return Promise.resolve({ ok:true, pedidos:JSON.parse(JSON.stringify(L)) }); };
    apiSave=function(x){ GUARDADOS.push(JSON.parse(JSON.stringify(x))); return Promise.resolve({ ok:true, pedido:x }); };
    await refrescarEstado(); await new Promise(function(r){ setTimeout(r, 150); });
  });

  /* ---------- 2. Contabilidad ---------- */
  const c2=await page.evaluate(()=>{
    var btn=[].slice.call(document.querySelectorAll('#cta-base button')).map(function(b){ return b.innerText.trim(); });
    var be=document.querySelector('#cta-base button[data-val="entrega"]'); be.click();
    var i2=findById('i2'), base=contaFechaBase(i2);
    var lbl=(document.getElementById('cta-base-lbl')||{}).textContent||'';
    document.querySelector('#cta-base button[data-val="ingreso"]').click();
    return { btn:btn, base:base, lbl:lbl, cmp:!!document.getElementById('tr4-cmp-btn'), cmp2:/Comparar con el TR4/.test(document.body.innerHTML) };
  });
  chk('2a el botón dice «🚚 Entrega agendada / Facturado»', c2.btn.indexOf('🚚 Entrega agendada / Facturado')>=0, c2.btn);
  chk('2b con ese corte, la venta facturada el 04/12 y entregada el 05/12 cuenta el 04/12', c2.base==='2026-12-04' && /factura/.test(c2.lbl), c2);
  chk('2c en Contabilidad está «⬆️ Comparar con el TR4» (escondido sin la contraseña)', c2.cmp, c2);

  /* ---------- 3. la casilla para cualquier vendedor ---------- */
  const c3=await page.evaluate(async()=>{
    var out={}; showView('mis'); var mv=document.getElementById('mis-vendedor');
    var ver=async function(v){ mv.value=v; renderMis(); await new Promise(function(r){ setTimeout(r, 80); });
      return { boton:document.getElementById('mis-tr4-wrap').style.display!=='none', subir:!!document.getElementById('mis-tr4-cmp') && !document.getElementById('mis-tr4-cmp').hidden, sin:tr4Lista(v).sin.map(function(p){ return p.id; }).sort(), hacer:!!tr4HacerItem(v) }; };
    var sinClave=await ver('Isabel Robledo');
    /* 🔒 sin la contraseña: ni el botón de Mis pedidos ni el de Contabilidad, y abrirlo a mano no abre */
    out.cerrado={ mis:!sinClave.subir, conta:document.getElementById('tr4-cmp-btn').hidden, lista:(function(){ tr4Abrir(); var t=/Subir el Excel del TR4/.test(document.getElementById('tr4-lista').innerText); closeModal(); return !t; })(),
      abre:(function(){ TR4_CMP=null; var o=window.avisoVentana, m=''; window.avisoVentana=function(x){ m=x; }; tr4CmpAbrir('Isabel Robledo','mis'); window.avisoVentana=o; return !document.getElementById('tr4-cmp') && /contraseña de Administración/.test(m); })() };
    UNLOCKED=true; mostrarBotonesTodos();
    out.isabel=await ver('Isabel Robledo'); out.conCont=!document.getElementById('tr4-cmp-btn').hidden; out.roho=await ver('Roho'); out.fabrica=await ver('FABRICA');
    return out;
  });
  chk('3a Isabel tiene el botón «📥 TR4», «⬆️ Subir Excel del TR4» y «Para hacer» con SUS ventas (sin la ATC)', c3.isabel.boton && c3.isabel.subir && c3.isabel.hacer && JSON.stringify(c3.isabel.sin)==='["i1","i2","i3","i4","i5","i6","i8"]', c3.isabel);
  chk('3c 🔒 sin la contraseña de Administración «Comparar con el TR4» no se ve (Mis pedidos, la ventana del TR4, Contabilidad) y no abre', c3.cerrado.mis && c3.cerrado.conta && c3.cerrado.lista && c3.cerrado.abre, c3.cerrado);
  chk('3d con la contraseña, el de Contabilidad se ve', c3.conCont, c3.conCont);
  chk('3b ROHO y un interno no', !c3.roho.boton && !c3.roho.hacer && !c3.fabrica.boton && !c3.fabrica.hacer, [c3.roho, c3.fabrica]);

  /* ---------- 4. la comparación ---------- */
  const xlsxB64=await page.evaluate(()=>{
    var ser=function(f){ return Math.round((Date.parse(f+'T00:00:00Z')-Date.UTC(1899,11,30))/864e5); };
    var cab=['Fecha Doc.','Tipo','Nro. Doc.','Nro. Factura','Estado','Código','Nombre Cliente','Total Neto','Mda.','Forma Pago','Almacén','Ref. Tipo','Ref. Nro.','Vendedor','División / Campaña',' Vendedor','NIT','Teléfono(s)','E-Mail','Observaciones','Instrucciones de Envio','Propietario','Código','Nombre Plantilla'];
    var F=function(f, tipo, doc, fac, est, cli, tot, refT, ref, vend, obs){ return [ser(f), tipo, doc, fac, est, 1, cli, tot, 'Bs.', 'CREDITO', 'TIENDA', refT, ref, vend, 'Fabrica', 'Usuario', 0, '', '', obs||'', '', 'EMPRESA', 1003, 'SFE'] ; };
    var M=[cab,
      F('2026-12-05','FFA',1000501,501,'VAL','CLIENTE I1',1500,'OC','5001','Isabel Robledo'),
      F('2026-12-04','FFA',1000077,77,'VAL','CLIENTE I2',2000,'NV','0','Isabel Robledo'),
      F('2026-12-07','FRA',1956,0,'VAL','JUAN PEREZ ( VILLAMONTES - TARIJA',3170,'PED','0','Isabel Robledo'),
      F('2026-12-05','FFA',1000504,504,'VAL','CLIENTE I4',900,'OC','5004','Isabel Robledo'),
      F('2026-12-09','FFA',1000505,505,'VAL','CLIENTE I5',1200,'OC','5005','Isabel Robledo'),
      F('2026-12-06','FFA',1000510,510,'VAL','CLIENTE NUEVO',4300,'OC','5010','Isabel Robledo'),
      F('2026-12-06','FFA',1000511,511,'ANU','CLIENTE ANULADO',999,'OC','5011','Isabel Robledo'),
      F('2026-12-06','FFA',1000512,512,'VAL','CLIENTE DE CAROLA',500,'OC','7001','Carola Chavez'),
      F('2026-12-10','FFA',1000513,513,'VAL','CLIENTE I1 OTRA VEZ',100,'OC','5001','Isabel Robledo')
    ];
    var bytes=buildXlsx([{ name:'Sheet1', matrix:M }]);
    var s=''; for(var i=0;i<bytes.length;i++) s+=String.fromCharCode(bytes[i]); return btoa(s);
  });
  await page.evaluate(()=>tr4CmpAbrir('Isabel Robledo', 'mis'));
  await page.setInputFiles('#tr4-cmp-file', { name:'VENTAS_TR4_PRUEBA.xlsx', mimeType:'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet', buffer:Buffer.from(xlsxB64, 'base64') });
  await page.waitForTimeout(800);
  const R=await page.evaluate(()=>{
    var R=TR4_CMP && TR4_CMP.R; if(!R) return null;
    var ids=function(L){ return L.map(function(o){ return o.p.id+(o.por?(':'+o.por):''); }).sort(); };
    return { n:R.n, otros:R.otros, desde:R.desde, hasta:R.hasta, igual:ids(R.igual), parece:ids(R.parece), monto:R.monto.map(function(o){ return o.p.id+':'+o.bs+'/'+o.d.tot; }),
      fecha:ids(R.fecha), soloTr4:R.soloTr4.map(function(d){ return d.ref+':'+d.tot; }).sort(), soloPanel:R.soloPanel.map(function(o){ return o.p.id+(o.tildada?':tildada':''); }).sort(),
      noEnt:R.noEntregado.map(function(o){ return o.p.id; }), rep:R.repTr4.map(function(x){ return x.k; }), anul:R.anul.map(function(d){ return d.ref+':'+d.est; }),
      totTr4:R.totTr4, totPanel:R.totPanel, sinTildar:R.sinTildar.map(function(p){ return p.id; }).sort(),
      txt:(document.getElementById('tr4-cmp-res')||{}).innerText||'' };
  });
  chk('4a el archivo se lee por los títulos: 7 documentos válidos de Isabel (el anulado aparte), 1 de otra vendedora no se mira, del 04/12 al 10/12', R && R.n===7 && R.otros===1 && R.desde==='2026-12-04' && R.hasta==='2026-12-10', R && { n:R.n, otros:R.otros, desde:R.desde, hasta:R.hasta });
  chk('4b iguales: por la referencia (i1) y por la factura (i2); i3 sin número va APARTE como «parece» (Fable 4)', R && JSON.stringify(R.igual)==='["i1:ref","i2:factura"]' && JSON.stringify(R.parece)==='["i3:parece"]', R && [R.igual, R.parece]);
  chk('4c otro monto: i4 panel 744 / TR4 900', R && JSON.stringify(R.monto)==='["i4:744/900"]', R && R.monto);
  chk('4d otro mes: i5 en el TR4 el 09/12, en el panel en enero', R && JSON.stringify(R.fecha)==='["i5:ref"]', R && R.fecha);
  chk('4e en el TR4 y no en el panel: la 5010 (y la repetida 5001 de Bs 100)', R && JSON.stringify(R.soloTr4)==='["5001:100","5010:4300"]', R && R.soloTr4);
  chk('4f en el panel y no en el TR4: i6 e i7 (i7 tildada «cargada al TR4»); i8 de hoy sin ✅ va aparte, la ATC no cuenta', R && JSON.stringify(R.soloPanel)==='["i6","i7:tildada"]' && JSON.stringify(R.noEnt)==='["i8"]', R && [R.soloPanel, R.noEnt]);
  chk('4g repetido en el TR4 (5001) y el anulado aparte (5011 ANU)', R && JSON.stringify(R.rep)==='["5001"]' && JSON.stringify(R.anul)==='["5011:ANU"]', R && [R.rep, R.anul]);
  chk('4h totales: TR4 13.170 (sin anulados ni otros vendedores); panel 10.014 = las 5 encontradas + las 2 que faltan en el TR4 (sin lo de hoy sin entregar)', R && R.totTr4===13170 && R.totPanel===10014, R && [R.totTr4, R.totPanel]);
  chk('4i la pantalla lo dice', R && /iguales/.test(R.txt) && /Parecen la misma venta/.test(R.txt) && /En el TR4 y NO en el panel/.test(R.txt) && /En el panel y NO en el TR4/.test(R.txt) && /Con otro monto/.test(R.txt) && /Cae en otro mes/.test(R.txt) && /tildada «cargada al TR4» pero no está/.test(R.txt), R && R.txt.slice(0,400));

  if(process.env.TR4_FOTO) await page.locator('#modal-box').screenshot({ path:process.env.TR4_FOTO });   // para mostrarle cómo se ve (datos inventados)
  /* ---------- 5. Tildar las encontradas ---------- */
  const c5=await page.evaluate(async()=>{
    var antes=GUARDADOS.length;
    tr4CmpTildar(); await new Promise(function(r){ setTimeout(r, 300); });
    var marcadas=['i1','i2','i3','i4','i5'].filter(function(id){ return !!tr4De(findById(id)); });
    return { marcadas:marcadas, guardados:GUARDADOS.length-antes, otra:!!tr4De(findById('i6')) };
  });
  chk('5a «Tildar las N» marca solo las unidas POR NÚMERO, con el mismo monto y sin repetir: i2 e i5 (otro mes); no i1 (su OC está dos veces en el TR4), ni i4 (otro monto), ni i3 («parece»), ni la que falta', JSON.stringify(c5.marcadas)==='["i2","i5"]' && !c5.otra && c5.guardados>=2, c5);
  const c5b=await page.evaluate(()=>{ var x=TR4_CMP.R; return { sinTildar:x.sinTildar.length, btn:/Tildar las/.test(document.getElementById('tr4-cmp-res').innerText) }; });
  chk('5b después no queda nada para tildar', c5b.sinTildar===0 && !c5b.btn, c5b);
  const c5c=await page.evaluate(()=>{ var L=tr4CmpLeer([{ A:'hola' }, { A:'chau' }]); return L.error||''; });
  chk('5c un Excel que no es del TR4 lo dice', /Fecha Doc/.test(c5c), c5c);
  const c5d=await page.evaluate(()=>{ contaTab&&0; var v=''; var orig=window.contaAmbito; window.contaAmbito=function(){ return 'mayor'; }; var abre=null; var o=window.tr4CmpAbrir; window.tr4CmpAbrir=function(x){ abre=x; }; tr4CmpDesdeConta(); window.tr4CmpAbrir=o; window.contaAmbito=orig; return abre; });
  chk('5d desde Contabilidad en Mayoristas compara a Eduardo', c5d==='Eduardo Añez', c5d);
  /* 6. Sin ningún número que una (solo «parece») y con otro nombre de vendedor en el Excel */
  const c6=await page.evaluate(()=>{
    var ser=function(f){ return String(Math.round((Date.parse(f+'T00:00:00Z')-Date.UTC(1899,11,30))/864e5)); };
    var cab={ A:'Fecha Doc.', B:'Tipo', C:'Nro. Doc.', D:'Nro. Factura', E:'Estado', G:'Nombre Cliente', H:'Total Neto', L:'Ref. Tipo', M:'Ref. Nro.', N:'Vendedor' };
    var fila=function(f, cli, tot, vend){ return { A:ser(f), B:'FRA', C:'1999', D:'0', E:'VAL', G:cli, H:String(tot), L:'PED', M:'0', N:vend }; };
    var L=tr4CmpLeer([cab, fila('2026-12-08','CLIENTE I6',800,'Isabel Robledo')]);
    var out={}; try{ var R=tr4CmpComparar(L.docs, 'Isabel Robledo'); out.parece=R.parece.map(function(o){ return o.p.id+':'+o.por; }); out.sinTildar=R.sinTildar.length; }catch(e){ out.error=String(e); }
    TR4_CMP={ v:'Isabel Robledo', nombre:'otro.xlsx', docs:tr4CmpLeer([cab, fila('2026-12-08','X',800,'Isabel R.'), fila('2026-12-08','Y',900,'Otra Persona')]).docs };
    tr4CmpAbrir('Isabel Robledo','mis'); TR4_CMP.nombre='otro.xlsx'; TR4_CMP.docs=tr4CmpLeer([cab, fila('2026-12-08','X',800,'Isabel R.'), fila('2026-12-08','Y',900,'Otra Persona')]).docs; tr4CmpPintar();
    out.txt=document.getElementById('tr4-cmp-res').innerText; closeModal();
    return out;
  });
  chk('6a sin ningún número (solo monto, cliente y fecha) se une «por parecido», no revienta y no se ofrece tildar', !c6.error && JSON.stringify(c6.parece)==='["i6:parece"]' && c6.sinTildar===0, c6);
  chk('6b si el Excel no trae a este vendedor NO dice «todo bien»: dice qué vendedores trae', /no hay ningún documento/.test(c6.txt) && /Isabel R\., Otra Persona/.test(c6.txt) && !/coinciden|Todo lo del TR4/.test(c6.txt), c6.txt);
  /* 7. Una sola marca: «cargada al TR4» = ✅ REGISTRADO de Contabilidad */
  const c7=await page.evaluate(async()=>{
    var o={}, esperar=function(ms){ return new Promise(function(r){ setTimeout(r, ms); }); };
    tr4Marcar('i6', true); await esperar(150);
    var p=findById('i6'); o.tildaReg=regEnSistema(p); o.tildaQuien=!!(p.productos[0].tr4c && p.productos[0].tr4c.r);
    var g=GUARDADOS[GUARDADOS.length-1]; o.guardaReg=!!(g && g.id==='i6' && /REGISTRADO\s*$/.test(g.metodoPago||''));
    tr4Marcar('i6', false); await esperar(150); p=findById('i6'); o.destildaReg=regEnSistema(p); o.destildaTr4=!!tr4De(p);
    var q=findById('i8'); q.metodoPago=conMarcaReg(q.metodoPago, true); o.contaCuenta=!!tr4De(q) && tr4Lista('Isabel Robledo').con.some(function(x){ return x.id==='i8'; });
    tr4Marcar('i8', true); await esperar(100); q=findById('i8'); q.metodoPago=conMarcaReg(q.metodoPago, false);   // un pago nuevo la devolvió a «sin cargar»
    o.pagoNuevo=!tr4De(q);
    var v=findById('i3'); v.productos[0].tr4c={ t:Date.now()-86400000, q:'Isabel Robledo' }; o.viejoCuenta=!!tr4De(v) && !porCargarSistema(v);
    showView('conta'); await esperar(80);
    var w=findById('i6'); w.metodoPago=conMarcaReg(w.metodoPago, true); w.productos[0].tr4c={ t:1, q:'x', r:1 };
    try{ ctaToggleRegistrado('i6'); }catch(e){ o.err=String(e); } await esperar(150); w=findById('i6');
    o.contaSaca=!regEnSistema(w) && !tr4Viejo(w); try{ closeModal(); }catch(e){}
    return o;
  });
  chk('7a tildar «cargada al TR4» pone ✅ REGISTRADO (y quién) y lo guarda; destildar lo saca', c7.tildaReg && c7.tildaQuien && c7.guardaReg && !c7.destildaReg && !c7.destildaTr4, c7);
  chk('7b lo que Contabilidad marcó REGISTRADO figura cargado al TR4', c7.contaCuenta, c7);
  chk('7c si un pago nuevo le saca el REGISTRADO, vuelve a «sin cargar» también en el TR4', c7.pagoNuevo, c7);
  chk('7d un tilde del TR4 de antes (sin `r`) sigue valiendo como cargado, también en Contabilidad', c7.viejoCuenta, c7);
  chk('7e desmarcar REGISTRADO en Contabilidad saca también el tilde del TR4', c7.contaSaca && !c7.err, c7);
  /* 8. Los casos de la revisión de Fable (10/12) */
  const c8=await page.evaluate(()=>{
    var ts=function(f){ return new Date(f+'T11:00:00-04:00').getTime(); }, guard=STATE;
    var V=function(id, vend, cli, nota, bs, fecha){ return { id:id, oc:'12-'+id, vendedor:vend, cliente:cli, nota:nota, fecha:fecha, ts:ts('2026-12-02'), entregado:true, metodoPago:'', saldo:bs, acuenta:0, productos:[{ desc:'COLCHON SOFT', medida:'140x190', cant:1, precio:bs }] }; };
    var D=function(f, tipo, doc, fac, cli, tot, ref, vend, obs){ return { i:Math.random(), f:f, tipo:tipo, doc:String(doc), fac:String(fac||''), est:'VAL', cli:cli, tot:tot, refT:'OC', ref:String(ref||''), vend:vend, alm:'', obs:obs||'' }; };
    var o={};
    var c=V('c','Isabel Robledo','PEDRO SUAREZ','555555',2730,'2026-12-06'); c.productos[0].fdoc='F'; c.productos[0].fdocn='88'; c.productos[0].fdocT=ts('2026-12-06');
    STATE=[V('a','Isabel Robledo','ANA RIOS','2730',900,'2026-12-05'), c];
    var R=tr4CmpComparar([D('2026-12-06','FFA',5,88,'PEDRO SUAREZ',2730,'0','Isabel Robledo','SALDO 2730 CONTRA ENTREGA')], 'Isabel Robledo');
    o.obs=R.igual.map(function(x){ return x.p.id+':'+x.por; }).join()+'|'+R.monto.length;
    STATE=[V('a','Isabel Robledo','ANA RIOS','111111',1000,'2026-12-05'), V('b','Isabel Robledo','LUIS SOSA','222222',1500,'2026-12-06')];
    R=tr4CmpComparar([D('2026-12-05','FFA',1,10,'ANA RIOS',1000,'111111','Isabel Robledo','ENTREGA 05/12/2026'), D('2026-12-06','FFA',2,11,'LUIS SOSA',1500,'222222','Isabel Robledo','ENTREGA 06/12/2026 CEL 71234567')], 'Isabel Robledo');
    o.anio=R.repTr4.length;
    STATE=[V('m','Isabel Robledo','MARIA PEREZ','',1230,'2026-12-08')];
    R=tr4CmpComparar([D('2026-12-05','FFA',1,10,'MARIA LOPEZ GUTIERREZ',1230,'0','Isabel Robledo','')], 'Isabel Robledo');
    o.nombre=R.parece.length+R.igual.length;
    STATE=[V('a','Eduardo Añez','MULTICENTER','33278',2000,'2026-12-05'), V('b','Eduardo Añez','MULTICENTER','33300',2000,'2026-12-06')];
    R=tr4CmpComparar([D('2026-12-05','FFA',1,10,'MULTICENTER SRL',2000,'33278','Luis Eduardo Añez',''), D('2026-12-06','FFA',2,11,'MULTICENTER SRL',2000,'33278','Luis Eduardo Añez','')], 'Eduardo Añez');
    o.dup=R.soloPanel.map(function(x){ return x.p.id; }).join()+'|'+R.parece.length+'|'+R.repTr4.length;
    var av=V('v','Isabel Robledo','ANA RIOS','777777',500,''); av.productos[0].avisa='2026-12-20'; av.entregado=false;
    STATE=[av]; R=tr4CmpComparar([D('2026-12-05','FFA',1,10,'OTRO',100,'1','Isabel Robledo','')], 'Isabel Robledo');
    o.avisa=R.noEntregado.length+'|'+R.soloPanel.length;
    o.num=tr4CmpNum('12.000')+'|'+tr4CmpNum('1000438.0');
    STATE=guard; return o;
  });
  chk('8a un número de las observaciones no le gana a la factura (une con la F88, no con la nota «2730» de otra venta)', c8.obs==='c:factura|0', c8.obs);
  chk('8b una fecha o un celular en las observaciones no hacen «repetidos»', c8.anio===0, c8.anio);
  chk('8c «MARIA LOPEZ» no se une con «MARIA PEREZ» aunque el monto sea el mismo', c8.nombre===0, c8.nombre);
  chk('8d la misma OC dos veces en el TR4: la otra venta de Multicenter con OTRA nota queda como «falta en el TR4», no «parece»', c8.dup==='b|0|1', c8.dup);
  chk('8e «el cliente avisa cuándo» sale como todavía sin entregar, no como error', c8.avisa==='1|0', c8.avisa);
  chk('8f «12.000» es doce mil; «1000438.0» es 1000438', c8.num==='12000|1000438', c8.num);
  /* 9. Los vendedores (11/12, dueño con el Excel de Isabel y el de Sueña: «¿por nro de factura? ¿cliente? ¿monto?» y «ellos a veces no facturan,
     usan nota de remisión»): NIT y celular unen con el MISMO monto; la «Ref.» que escriben ellos («OC-39-11-ISABEL») no cuenta. */
  const c9=await page.evaluate(()=>{
    var ts=function(f){ return new Date(f+'T11:00:00-04:00').getTime(); }, guard=STATE, o={};
    var V=function(id, cli, bs, fecha, nit, cel, nota){ return { id:id, oc:'12-'+id, vendedor:'Juan Pablo Paredes', cliente:cli, nota:nota||'', nit:nit||'', celular:cel||'', fecha:fecha, ts:ts('2026-12-02'), entregado:true, metodoPago:'', saldo:bs, acuenta:0, productos:[{ desc:'COLCHON SOFT', medida:'140x190', cant:1, precio:bs }] }; };
    var D=function(tipo, doc, fac, cli, tot, ref, nit, tel, f){ return { i:Math.random(), f:f||'2026-12-08', tipo:tipo, doc:String(doc), fac:String(fac||''), est:'VAL', cli:cli, tot:tot, refT:'PED', ref:tr4CmpNum(ref||''), refRaw:String(ref||''), nit:tr4CmpNit(nit), tel:tr4CmpTel(tel), vend:'Juan Pablo Paredes', alm:'', obs:'' }; };
    var por=function(R){ return R.igual.map(function(x){ return x.p.id+':'+x.por; }).sort().join(); };
    STATE=[V('a','ROSA VACA',1090,'2026-12-08','3904927',''), V('b','JUAN ROCA',1860,'2026-12-08','','75385792')];
    var R=tr4CmpComparar([D('FFA',1,130,'ROSA VACA FLORES',1090,'','3904927','70000000'), D('FRA',1967,'','JUAN ROCA',1860,'','0','75385792')], 'Juan Pablo Paredes');
    o.unen=por(R);
    STATE=[V('a','ROSA VACA',1500,'2026-12-08','3904927','')];
    R=tr4CmpComparar([D('FFA',1,130,'ANA SOTO',1090,'','3904927','')], 'Juan Pablo Paredes');
    o.otroMonto=R.igual.length+'|'+R.soloTr4.length;
    STATE=[V('a','LUIS PAZ',440,'2026-12-08','','12345678'), V('b','MARIA RUIZ',990,'2026-12-08','99001','')];
    R=tr4CmpComparar([D('FRA',2,'','OTRO CLIENTE',440,'','0','12345678'), D('FFA',3,140,'OTRA PERSONA',990,'','99001','')], 'Juan Pablo Paredes');
    o.genericos=R.igual.length;
    STATE=[V('a','ANA RIOS',2000,'2026-12-08','','','3911')];
    R=tr4CmpComparar([D('FFA',4,150,'PEDRO SUAREZ',2790,'OC-39-11-ISABEL','','')], 'Juan Pablo Paredes');
    o.ref=R.igual.length+R.monto.length+R.parece.length;
    STATE=[V('a','EDGAR LIMA',990,'2026-12-05','','76000001'), V('b','EDGAR LIMA',1480,'2026-12-08','','76000001')];
    R=tr4CmpComparar([D('FRA',10,'','EDGAR LIMA',990,'','0','76000001','2026-12-05'), D('FRA',11,'','EDGAR LIMA',1480,'','0','76000001','2026-12-08')], 'Juan Pablo Paredes');
    o.dosCompras=por(R)+'|'+R.repTr4.length;
    var r=V('r','CARLA DIAZ',2260,'2026-12-07','',''); r.productos[0].fdoc='R'; r.productos[0].fdocn='1932'; r.productos[0].fdocT=ts('2026-12-07');
    STATE=[r]; R=tr4CmpComparar([D('FRA',1932,'','CARLA DIAZ',2260,'','0','','2026-12-07')], 'Juan Pablo Paredes');
    o.remision=por(R);
    STATE=guard; return o;
  });
  chk('9a el NIT y el celular unen cuando el monto es el mismo (la remisión no tiene N° de factura)', c9.unen==='a:nit,b:cel', c9.unen);
  chk('9b el mismo NIT con OTRO monto no los une', c9.otroMonto==='0|1', c9.otroMonto);
  chk('9c el NIT 0/99001 y el celular «12345678» no sirven para unir', c9.genericos===0, c9.genericos);
  chk('9d la «Ref.» que escribe la vendedora («OC-39-11-ISABEL») no se toma como número', c9.ref===0, c9.ref);
  chk('9e el mismo cliente con dos compras: cada una con la suya y sin «repetidos»', c9.dosCompras==='a:cel,b:cel|0', c9.dosCompras);
  chk('9f una nota de remisión anotada en Contabilidad une por su N°', c9.remision==='r:remision', c9.remision);
  /* 10. Lo que propuso Fable con los Excel reales (11/12; dueño: «arma 1, 2, 3, 4 y 6») */
  const c10=await page.evaluate(async()=>{
    var ts=function(f){ return new Date(f+'T11:00:00-04:00').getTime(); }, guard=STATE, o={}, esperar=function(ms){ return new Promise(function(r){ setTimeout(r, ms); }); };
    var V=function(id, cli, bs, fecha, nota, mp, nit, vend){ return { id:id, oc:'12-'+id, vendedor:vend||'Juan Pablo Paredes', cliente:cli, nota:nota||'', nit:nit||'', celular:'', fecha:fecha, ts:ts('2026-12-02'), entregado:true, metodoPago:mp||'', saldo:(mp?0:bs), acuenta:0, productos:[{ desc:'COLCHON SOFT', medida:'140x190', cant:1, precio:bs }] }; };
    var D=function(tipo, doc, fac, cli, tot, obs, f, nit){ return { i:Math.random(), f:f||'2026-12-08', tipo:tipo, doc:String(doc), fac:String(fac||''), est:'VAL', cli:cli, tot:tot, refT:'PED', ref:'', refRaw:'', nit:tr4CmpNit(nit||''), tel:'', rec:tr4CmpRecibo(obs), pago:tr4CmpPagoObs(obs), vend:'Juan Pablo Paredes', alm:'', obs:obs||'' }; };
    o.lee=[tr4CmpRecibo('1310 - EF\nSOFT 2,0 PL'), tr4CmpPagoObs('541 - QR'), tr4CmpRecibo('10/12/2026 entrega'), tr4CmpRecibo('2026 algo'), tr4CmpRecibo('SALDO 1310')].join('|');
    o.dos=tr4CmpRecibos('1301- 1311 - QR\nSEMI-ORT 1,5PL').join(',')+'|'+tr4CmpPagoObs('1301- 1311 - QR');
    /* 1: une por la nota o por el N° de recibo de un cobro, con monto o cliente */
    STATE=[V('a','ANA RIOS',990,'2026-12-08','1310','Efectivo 990 @2026-12-08 #1310'), V('b','LUIS PAZ',440,'2026-12-08','1032','QR 440 @2026-12-08 #541'), V('c','EVA SOL',700,'2026-12-08','1400','Efectivo 700 @2026-12-08 #1400')];
    var R=tr4CmpComparar([D('FRA',1968,'','ANA RIOS',990,'1310 - EF'), D('FRA',1934,'','OTRO NOMBRE',440,'541 - QR'), D('FRA',1935,'','OTRA PERSONA',650,'1400 - EF')], 'Juan Pablo Paredes');
    o.une=R.igual.map(function(x){ return x.p.id+':'+x.por; }).sort().join()+'|'+R.soloTr4.length;
    /* 2: «pagó» en el TR4 y sin cobro en el panel; el recibo tipeado distinto en un dígito; el anterior o el siguiente están en el panel */
    STATE=[V('a','ANA RIOS',990,'2026-12-08','',''), V('b','LUIS PAZ',1480,'2026-12-08','1313','Efectivo 1480 @2026-12-08 #1313'), V('c','EVA SOL',700,'2026-12-08','1320','Efectivo 700 @2026-12-08 #1320')];
    R=tr4CmpComparar([D('FFA',1,130,'ANA RIOS',990,'1315 - EF','2026-12-08','3904927'), D('FRA',2,'','LUIS PAZ',1480,'1303 - EF'), D('FRA',3,'','MARIO GIL',990,'1321 - EF')], 'Juan Pablo Paredes');
    o.avisos=R.avisos.map(function(x){ return x.p.id+':'+(/pagó/.test(x.t)?'pago':(/tipeó/.test(x.t)?'tipeo':'?')); }).sort().join();
    o.vecino=R.soloTr4.filter(function(d){ return d.vecino; }).length;
    STATE=[V('a','ANA RIOS',990,'2026-12-08','',''), V('b','LUIS PAZ',1480,'2026-12-08','1313','Efectivo 1480 @2026-12-08 #1313')];
    STATE[0].nit='3904927';
    R=tr4CmpComparar([D('FFA',1,130,'ANA RIOS',990,'1315 - EF','2026-12-08','3904927')], 'Juan Pablo Paredes');
    o.avisoUne=R.igual.length+'|'+R.avisos.length;
    /* 3: la factura anotada es anterior a la primera de este Excel: no falta, va aparte */
    var f=V('f','PEDRO SUAREZ',4570,'2026-12-07','',''); f.productos[0].fdoc='F'; f.productos[0].fdocn='410'; f.productos[0].fdocT=ts('2026-11-28');
    var g=V('g','ROSA VACA',800,'2026-12-07','',''); g.productos[0].fdoc='F'; g.productos[0].fdocn='436'; g.productos[0].fdocT=ts('2026-12-07');
    STATE=[f, g]; R=tr4CmpComparar([D('FFA',1,419,'OTRO',100,'','2026-12-03'), D('FFA',2,440,'OTRO MAS',200,'','2026-12-10')], 'Juan Pablo Paredes');
    o.fuera=R.fuera.map(function(x){ return x.p.id+':'+x.cuando; }).join()+'|'+R.soloPanel.map(function(x){ return x.p.id; }).join();
    /* 4: completar la factura/remisión desde el TR4 (no si es remisión y tiene NIT; el mismo N° de factura de OTRA tienda no frena) */
    var otra=V('z','X',1,'2026-11-02','','','','Isabel Robledo'); otra.productos[0].fdoc='F'; otra.productos[0].fdocn='130';
    STATE=[V('a','ANA RIOS',990,'2026-12-08','1310',''), V('b','LUIS PAZ',1480,'2026-12-08','1311','','4339598'), otra];
    R=tr4CmpComparar([D('FFA',1,130,'ANA RIOS',990,'1310 - EF'), D('FRA',1967,'','LUIS PAZ',1480,'1311 - EF')], 'Juan Pablo Paredes');
    o.compl=R.completar.map(function(x){ return x.p.id+':'+x.t+x.n; }).join()+'|'+R.avisos.filter(function(x){ return /remisión/.test(x.t); }).length;
    TR4_CMP={ v:'Juan Pablo Paredes', R:R, docs:[] };
    var n0=GUARDADOS.length; tr4CmpCompletar(); await esperar(150);
    var a=findById('a'); o.anotada=docVentaDe(a)+docNumDe(a)+'|'+isoDeTsBolivia(docTDe(a))+'|'+(GUARDADOS.length>n0)+'|'+(docVentaDe(findById('b'))||'-');
    /* 6: el «parece» a ±5 días, y entre dos, la factura va con la venta que tiene NIT */
    STATE=[V('a','MARIA LOPEZ',1000,'2026-12-01','',''), V('b','MARIA LOPEZ',1000,'2026-12-09','',''), V('c','MARIA LOPEZ',1000,'2026-12-09','','','4339598')];
    R=tr4CmpComparar([D('FFA',5,150,'MARIA LOPEZ',1000,'','2026-12-08')], 'Juan Pablo Paredes');
    o.parece=R.parece.map(function(x){ return x.p.id; }).join();
    STATE=[V('a','MARIA LOPEZ',1000,'2026-12-01','','')];
    R=tr4CmpComparar([D('FFA',5,150,'MARIA LOPEZ',1000,'','2026-12-08')], 'Juan Pablo Paredes');
    o.lejos=R.parece.length+'|'+R.soloTr4.length;
    STATE=guard; return o;
  });
  chk('10a lee el N° del principio de las Observaciones y cómo pagó (no una fecha, un año ni un número del medio)', c10.lee==='1310|QR|||', c10.lee);
  chk('10a2 «1301- 1311 - QR»: los dos recibos y cómo pagó', c10.dos==='1301,1311|QR', c10.dos);
  chk('10b une por la nota o por el N° de recibo de un cobro, con el monto o el cliente (sin eso no)', c10.une==='a:recibo,b:recibo|1', c10.une);
  chk('10c avisa «pagó en el TR4 y sin cobro en el panel» y el recibo tipeado distinto en un dígito', c10.avisos==='a:pago,b:tipeo', c10.avisos);
  chk('10d el recibo del TR4 que no está, con el siguiente en el panel: «falta cargar esta venta»', c10.vecino===1, c10.vecino);
  chk('10e unida por NIT, el aviso del pago sale igual', c10.avisoUne==='1|1', c10.avisoUne);
  chk('10f la factura anotada anterior a la primera del Excel va aparte («no falta»); la del medio sigue faltando', c10.fuera==='f:antes|g', c10.fuera);
  chk('10g completar: la factura de la unida por número (el mismo N° de otra tienda no frena); la remisión con NIT no, avisa', c10.compl==='a:F130|1', c10.compl);
  chk('10h «Anotar» guarda la factura con el día del TR4 y no toca la otra', c10.anotada==='F130|2026-12-08|true|-', c10.anotada);
  chk('10i «parece» elige la venta con NIT para una factura (desempate) y no mira más allá de 5 días', c10.parece==='c' && c10.lejos==='0|1', c10.parece+' '+c10.lejos);
  chk('sin errores en la página', err.length===0, err);
  await b.close();
  console.log('\n'+PASS+' bien, '+FAIL+' mal');
  process.exit(FAIL?1:0);
})();
