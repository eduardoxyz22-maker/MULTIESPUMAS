/* 🧾📄 EL EFECTIVO POR RETIRAR, CON FACTURA Y SIN FACTURA (28/12/2026; dueño: «los vendedores de Sueña tienen problemas, porque no distinguen
   qué es con factura y qué sin factura, y al dar clic debería salir su nota u OC»).
   LO QUE CUIDA: 1. la ventana separa cada persona en con factura / sin factura / sin anotar, con su suma, y las tres suman el total · 2. con NIT y
   sin anotar cuenta como factura · 3. cada venta dice su nota, su OC y su N° de documento, y lo que falta anotar tiene su botón · 4. «Tu día» dice
   el desglose y al tocarlo salen SOLO las ventas que siguen en la mano, que suman lo mismo que «Efectivo en tu mano» · 5. lo del chofer no se parte.
   Se corre:  node tests/test_efectivo_factura.js */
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
  await page.addInitScript(()=>{ window.MIS_TOP_PRUEBA=1; });
  await page.clock.setFixedTime(new Date('2026-11-09T19:00:00-04:00'));
  await page.goto('file://' + PEDIDOS, { waitUntil:'load' });
  await page.waitForTimeout(300);
  const r = await page.evaluate(async () => {
    var out={};
    if(typeof abrirEfectivoMano!=='function'){ out.falta=true; }
    var c0=document.getElementById('conn-form'); if(c0) c0.style.display='none';
    CONNECTED=true; UNLOCKED=true; try{ localStorage.removeItem(LS_PEND); }catch(e){}
    CARGA_GEN++; CARGA_ESTADO='ok'; ULTIMO_ERROR=''; try{ clearTimeout(CARGA_TIMER); clearInterval(CARGA_TIC); }catch(e){}
    if(typeof AUTO_TIMER!=='undefined' && AUTO_TIMER) clearInterval(AUTO_TIMER);
    var esperar=function(ms){ return new Promise(function(r){ setTimeout(r, ms); }); };
    var P=function(id, v, cli, cobros, ts, zona){ return { id:id, oc:'11-'+id.replace(/\D/g,''), vendedor:v, cliente:cli, celular:'70001001', zona:zona||'Norte', turno:'AM', nota:'9'+id.replace(/\D/g,''),
      fecha:'2026-11-20', productos:[{ desc:'COLCHON TITANIO ICE', medida:'160x190', codigo:'CH1201', cant:1, precio:9000 }], saldo:0, acuenta:0, pagado:false,
      ts:new Date((ts||'2026-10-05')+'T11:00:00-04:00').getTime(), metodoPago:textoCobros(cobros.map(function(c, i){ return Object.assign({ metodo:'Efectivo', nota:String(100+i) }, c); })) }; };
    var R=function(id, v, monto, dia){ return { id:'__ret_'+id+'__', fecha:'', cliente:'💵 RETIRO DE EFECTIVO — fila del sistema, NO BORRAR', vendedor:v, chofer:'Contabilidad',
      acuenta:monto, zona:'FACTURADO', nota:'', ts:new Date(dia+'T12:00:00-04:00').getTime() }; };
    var L=[
      P('m2', 'Mirian Salazar', 'CLIENTE SARAVIA', [{ monto:2140, fecha:'2026-11-03' }], '2026-11-03'),
      R('m2', 'Mirian Salazar', 2140, '2026-11-03'),
      P('d5', 'Mauricio Merida', 'CLIENTE SIN RETIRO', [{ monto:400, fecha:'2026-10-21' }]),          // octubre cerrado: no se le pide a nadie
      P('d2', 'Mauricio Merida', 'CLIENTE ALGARANAZ', [{ monto:700, fecha:'2026-11-03' }], '2026-11-03'),
      P('d3', 'Mauricio Merida', 'CLIENTE SALAS', [{ monto:2590, fecha:'2026-11-04' }], '2026-11-04'),
      P('d4', 'Mauricio Merida', 'CLIENTE VELEZ', [{ monto:1480, fecha:'2026-11-07' }], '2026-11-07'),
      R('d2', 'Mauricio Merida', 3290, '2026-11-07'),
      P('i2', 'Isabel Robledo', 'CLIENTE PARCIAL', [{ monto:1000, fecha:'2026-11-02' }], '2026-11-02'),
      R('i2', 'Isabel Robledo', 600, '2026-11-04'),
      P('f1', 'Fernando Peinado', 'CLIENTE PROPIO', [{ monto:800, fecha:'2026-11-05' }], '2026-11-05'),
      P('f2', 'Fernando Peinado', 'CLIENTE PUERTA', [{ monto:500, fecha:'2026-11-04', recibio:'Luis Pierre' }], '2026-11-04', 'Equipetrol')
    ];
    var doc=function(id, d, n, nit){ var p=L.filter(function(x){ return x.id===id; })[0]; if(d) p.productos[0].fdoc=d; if(n) p.productos[0].fdocn=n; if(nit) p.nit=nit; };
    L.push(P('d6','Mauricio Merida','CLIENTE REMISION',[{ monto:300, fecha:'2026-11-08' }],'2026-11-08'), P('d7','Mauricio Merida','CLIENTE NIT',[{ monto:200, fecha:'2026-11-08' }],'2026-11-08'), P('d8','Mauricio Merida','CLIENTE SINDOC',[{ monto:100, fecha:'2026-11-08' }],'2026-11-08'));
    doc('d4','F','F-55'); doc('d6','R','R-77'); doc('d7','','','1234567'); L.filter(function(x){ return x.id==='d8'; })[0].fecha='2026-11-08';
    apiList=function(){ return Promise.resolve({ ok:true, pedidos:JSON.parse(JSON.stringify(L)) }); };
    apiSave=function(x){ return Promise.resolve({ ok:true, pedido:x }); };
    await refrescarEstado(); await esperar(150);
    showView('conta'); await esperar(150);
    try{ setContaTab('cuadre'); }catch(e){}
    var ver=function(v){ segSet('cua-mode', 'mes'); document.getElementById('cua-mes').value='2026-11'; document.getElementById('cua-vendedor').value=v||''; renderCuadre(); };
    var ficha=function(){ var fs=[].slice.call(document.querySelectorAll('#cua-metrics .mc')).filter(function(f){ return /Efectivo por retirar|Se retiró de más/i.test(f.innerText); }); return fs[0]||null; };
    var modal=function(){ var m=document.getElementById('efe-mano'); return m ? m.innerText.replace(/\s+/g,' ') : ''; };
    var titulo=function(){ var h=document.querySelector('.modal-h h3'); return h ? h.innerText : ''; };
    ver('Mauricio Merida'); await esperar(80);
    out.mc=ficha() ? ficha().innerText.replace(/\s+/g,' ') : ''; ficha().click(); await esperar(150);
    out.gr=[].slice.call(document.querySelectorAll('#efe-mano tbody.efe-gr')).map(function(g){ return [g.getAttribute('data-doc'), g.innerText.replace(/\s+/g,' ')]; });
    out.chips=[].slice.call(document.querySelectorAll('#efe-mano .efe-doc')).map(function(g){ return g.innerText.replace(/\s+/g,' '); });
    var cp=copyText; copyText=function(t){ out.copia=t; }; copiarEfectivoMano('Mauricio Merida'); copyText=cp;
    var b=[].slice.call(document.querySelectorAll('#efe-mano .efe-anotar')); out.nBot=b.length; b[b.length-1].click(); await esperar(200);
    out.ficha={ doc:!!document.getElementById('cta-doc'), cli:document.getElementById('modal-box').innerText.indexOf('CLIENTE SINDOC')>=0 };
    closeModal(); await esperar(80);
    ver('Fernando Peinado'); await esperar(60); ficha().click(); await esperar(120);
    out.chofer=[].slice.call(document.querySelectorAll('#efe-mano .efe-mano-blq')).filter(function(x){ return /Luis Pierre/.test(x.innerText); }).map(function(x){ return x.querySelectorAll('.efe-gr').length; });
    closeModal(); await esperar(60);
    showView('mis'); MIS_TODOS=false; MIS_EF_ABIERTO=true; document.getElementById('mis-vendedor').value='Mauricio Merida'; renderMis(); await esperar(250);
    out.cash=document.querySelector('#mis-top .td-cash').innerText.replace(/\s+/g,' ');
    out.docs=[].slice.call(document.querySelectorAll('#mis-top .t2-doc')).map(function(g){ return [g.getAttribute('data-doc'), g.innerText.replace(/\s+/g,' ')]; });
    var E=misEfectivoDatos('Mauricio Merida'), s=0; E.pend.forEach(function(x){ s=r2(s+x.fa); }); out.suma=[E.tot, s];
    out.todas=VENDEDORES.filter(function(v){ var e=misEfectivoDatos(v), z=0; (e.pend||[]).forEach(function(x){ z=r2(z+x.fa); }); return Math.abs(z-e.tot)>0.005; });
    return out;
  });
  const G=(L,k)=>((L||[]).filter(x=>x[0]===k)[0]||['',''])[1];
  chk('1 · con factura 1.680 (la anotada + la del NIT), sin factura 300, sin anotar 100', /Con factura.*Bs 1\.680,00/.test(G(r.gr,'F')) && /Sin factura.*Bs 300,00/.test(G(r.gr,'R')) && /Sin anotar.*Bs 100,00/.test(G(r.gr,'X')), r.gr);
  chk('1 · dice en qué recibo va', /FACTURADO/.test(G(r.gr,'F')) && /NO FACTURADO/.test(G(r.gr,'R')), r.chips);
  chk('1 · la ficha del Cuadre dice el total 2.080 y su desglose', /Bs 2\.080,00/.test(r.mc) && /con factura Bs 1\.680,00/.test(r.mc) && /sin factura Bs 300,00/.test(r.mc) && /sin anotar Bs 100,00/.test(r.mc), r.mc);
  chk('2 · con NIT y sin anotar va con factura y lo dice', /CLIENTE NIT.*Tiene NIT/.test(G(r.gr,'F')), G(r.gr,'F'));
  chk('3 · cada venta con su nota, su OC y su N°', /CLIENTE VELEZ.*11-4.*nota 94.*Fact\. F-55/.test(G(r.gr,'F')) && /CLIENTE REMISION.*11-6.*nota 96.*Rem\. R-77/.test(G(r.gr,'R')), r.gr);
  chk('3 · «Anotar» abre la ficha de esa venta en su factura / remisión', r.nBot>=1 && r.ficha.doc && r.ficha.cli, [r.nBot, r.ficha]);
  chk('3 · la copia dice de qué tipo es cada una', /🧾 .*CLIENTE VELEZ/.test(r.copia) && /📄 .*CLIENTE REMISION/.test(r.copia) && /❓ .*CLIENTE SINDOC/.test(r.copia), r.copia);
  chk('4 · «Tu día» dice el desglose', /con factura Bs 1\.680,00 · 📄 sin factura Bs 300,00 · ❓ sin anotar Bs 100,00/.test(r.cash), r.cash);
  chk('4 · y al tocarlo, las ventas que siguen en la mano con nota y OC', r.docs.length===3 && /CLIENTE VELEZ.*Nota 94 · OC 11-4 .*Factura F-55/.test(G(r.docs,'F')) && !/SALAS|ALGARANAZ/.test(JSON.stringify(r.docs)) && !/OC OC/.test(JSON.stringify(r.docs)), r.docs);
  chk('4 · suman lo mismo que «Efectivo en tu mano», en todos los vendedores', r.suma[0]===2080 && r.suma[1]===2080 && !r.todas.length, [r.suma, r.todas]);
  chk('5 · lo del chofer no se parte', r.chofer.length===1 && r.chofer[0]===0, r.chofer);
  chk('sin errores de la página', errores.length===0, errores);
  await browser.close();
  console.log('\n'+PASS+' bien · '+FAIL+' mal');
  process.exit(FAIL?1:0);
})();
