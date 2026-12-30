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
    docPorNit=p=>ventaTieneNit(p) ? 'F' : marcaDe(p.vendedor)==='suena' ? 'R' : '';   // (30/12) la regla de una venta SIN marca (Eduardo, ROHO): Heaven ya no deja nada «sin anotar» (test_efectivo_suena_nit) y acá se prueba esa parte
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
      P('d5', 'Jonathan Monje', 'CLIENTE SIN RETIRO', [{ monto:400, fecha:'2026-10-21' }]),          // octubre cerrado: no se le pide a nadie
      P('d2', 'Jonathan Monje', 'CLIENTE ALGARANAZ', [{ monto:700, fecha:'2026-11-03' }], '2026-11-03'),
      P('d3', 'Jonathan Monje', 'CLIENTE SALAS', [{ monto:2590, fecha:'2026-11-04' }], '2026-11-04'),
      P('d4', 'Jonathan Monje', 'CLIENTE VELEZ', [{ monto:1480, fecha:'2026-11-07' }], '2026-11-07'),
      R('d2', 'Jonathan Monje', 3290, '2026-11-07'),
      P('i2', 'Isabel Robledo', 'CLIENTE PARCIAL', [{ monto:1000, fecha:'2026-11-02' }], '2026-11-02'),
      R('i2', 'Isabel Robledo', 600, '2026-11-04'),
      P('f1', 'Fernando Peinado', 'CLIENTE PROPIO', [{ monto:800, fecha:'2026-11-05' }], '2026-11-05'),
      P('f2', 'Fernando Peinado', 'CLIENTE PUERTA', [{ monto:500, fecha:'2026-11-04', recibio:'Luis Pierre' }], '2026-11-04', 'Equipetrol')
    ];
    var doc=function(id, d, n, nit){ var p=L.filter(function(x){ return x.id===id; })[0]; if(d) p.productos[0].fdoc=d; if(n) p.productos[0].fdocn=n; if(nit) p.nit=nit; };
    L.push(P('d6','Jonathan Monje','CLIENTE REMISION',[{ monto:300, fecha:'2026-11-08' }],'2026-11-08'), P('d7','Jonathan Monje','CLIENTE NIT',[{ monto:200, fecha:'2026-11-08' }],'2026-11-08'), P('d8','Jonathan Monje','CLIENTE SINDOC',[{ monto:100, fecha:'2026-11-08' }],'2026-11-08'));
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
    ver('Jonathan Monje'); await esperar(80);
    out.mc=ficha() ? ficha().innerText.replace(/\s+/g,' ') : ''; ficha().click(); await esperar(150);
    out.gr=[].slice.call(document.querySelectorAll('#efe-mano tbody.efe-gr')).map(function(g){ return [g.getAttribute('data-doc'), g.innerText.replace(/\s+/g,' ')]; });
    out.chips=[].slice.call(document.querySelectorAll('#efe-mano .efe-doc')).map(function(g){ return g.innerText.replace(/\s+/g,' '); });
    var cp=copyText; copyText=function(t){ out.copia=t; }; copiarEfectivoMano('Jonathan Monje'); copyText=cp;
    var b=[].slice.call(document.querySelectorAll('#efe-mano .efe-anotar')); out.nBot=b.length; b[b.length-1].click(); await esperar(200);
    out.ficha={ doc:!!document.getElementById('cta-doc'), cli:document.getElementById('modal-box').innerText.indexOf('CLIENTE SINDOC')>=0 };
    closeModal(); await esperar(80);
    ver('Fernando Peinado'); await esperar(60); ficha().click(); await esperar(120);
    out.chofer=[].slice.call(document.querySelectorAll('#efe-mano .efe-mano-blq')).filter(function(x){ return /Luis Pierre/.test(x.innerText); }).map(function(x){ return x.querySelectorAll('.efe-gr').length; });
    closeModal(); await esperar(60);
    ver(''); await esperar(60); var tx=ficha().innerText.replace(/\s+/g,' '), nu=function(x){ return parseMonto(x); };
    out.sumTodos={ tot:nu((tx.match(/Bs ([\d.,]+)/)||[])[1]), partes:(tx.match(/(con factura|sin factura|sin anotar|con un chofer) Bs [\d.,]+/g)||[]).map(function(x){ return nu(x.replace(/.*Bs /,'')); }), txt:tx };
    var _i2=L.filter(function(p){ return p.id==='i2'; })[0], _mp=_i2.metodoPago; _i2.metodoPago=textoCobros([{ metodo:'Efectivo', monto:600, fecha:'2026-11-02', nota:'100' }]); L.push(R('i9', 'Isabel Robledo', 300, '2026-11-08'));
    await refrescarEstado(); ver('Isabel Robledo'); await esperar(80); out.nada=ficha().innerText.replace(/\s+/g,' '); L.pop(); _i2.metodoPago=_mp; await refrescarEstado(); await esperar(60);
    window.EFE_NOTAS_PRUEBA=1; ver(''); await esperar(60); ficha().click(); await esperar(120);
    var tot=efeManoDatos('').T.mano, nv=function(){ return [].slice.call(document.querySelectorAll('#efe-notas .ep-row')).map(function(g){ return g.innerText.replace(/\s+/g,' '); }); };
    out.nt={ n:nv().length, tot:document.querySelector('#efe-notas .ep-total').innerText.replace(/\s+/g,' '), esp:fmtBs(tot) };
    out.nt.cards=[].slice.call(document.querySelectorAll('#efe-notas .ep-card:not(.ep-total)')).map(function(x){ return x.innerText.replace(/\s+/g,' '); });
    var sp=document.querySelector('#efe-notas [data-epfil=persona]'); sp.value='__ventas__'; sp.dispatchEvent(new Event('change',{ bubbles:true })); out.nt.seVe=sp.offsetWidth>40; out.nt.sinCh=!/Luis Pierre/.test(nv().join()); sp.value='Jonathan Monje'; sp.dispatchEvent(new Event('change',{ bubbles:true })); out.nt.mau=nv();
    document.querySelector('#efe-notas .ep-row').click(); await esperar(150); document.getElementById('pc-volver').click(); await esperar(150); out.nt.vuelve=nv().join()===out.nt.mau.join();
    efeManoVista('persona'); out.nt.persona=!!document.querySelector('#efe-mano .efe-mano-blq'); efeManoVista('notas'); closeModal(); window.EFE_NOTAS_PRUEBA=0; await esperar(60);
    showView('mis'); MIS_TODOS=false; MIS_EF_ABIERTO=true; document.getElementById('mis-vendedor').value='Jonathan Monje'; renderMis(); await esperar(250);
    out.cash=document.querySelector('#mis-top .td-cash').innerText.replace(/\s+/g,' ');
    out.docs=[].slice.call(document.querySelectorAll('#mis-efe-vista .ep-row')).map(function(g){ return g.innerText.replace(/\s+/g,' '); });
    var card=function(k){ return document.querySelector('#mis-efe-vista [data-ept="'+k+'"]'); }, vis=function(){ return [].slice.call(document.querySelectorAll('#mis-efe-vista .ep-row')).map(function(g){ return g.innerText.replace(/\s+/g,' '); }); };
    out.cards=['','F','R','X'].map(function(k){ return card(k) ? card(k).innerText.replace(/\s+/g,' ') : ''; });
    card('R').click(); out.soloR=vis(); card('R').click(); var bq=document.querySelector('#mis-efe-vista input'); bq.value='11-7'; bq.dispatchEvent(new Event('input')); out.busca=vis(); renderMis(); out.sigue=vis();
    bq=document.querySelector('#mis-efe-vista input'); bq.value=''; bq.dispatchEvent(new Event('input'));
    [].slice.call(document.querySelectorAll('#mis-efe-vista .ep-row')).filter(function(x){ return /SINDOC/.test(x.innerText); })[0].click(); await esperar(150); out.anota=!!document.getElementById('cta-doc'); closeModal(); await esperar(60);
    [].slice.call(document.querySelectorAll('#mis-efe-vista .ep-row')).filter(function(x){ return /VELEZ/.test(x.innerText); })[0].click(); await esperar(150); out.abre=document.getElementById('modal-box').innerText.indexOf('CLIENTE VELEZ')>=0 && !document.getElementById('cta-doc'); closeModal(); await esperar(60);
    var E=misEfectivoDatos('Jonathan Monje'), s=0; E.pend.forEach(function(x){ s=r2(s+x.fa); }); out.suma=[E.tot, s];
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
chk('4 · y al tocarlo, las ventas que siguen en la mano con nota, OC y documento', r.docs.length===4 && r.docs.some(x=>/Nota 94 OC 11-4 CLIENTE VELEZ Factura F-55.*Bs 1\.480,00/.test(x)) && r.docs.some(x=>/CLIENTE REMISION.*Sin factura Remisión R-77/.test(x)) && !/SALAS|ALGARANAZ|OC OC/.test(r.docs.join()), r.docs);
  chk('4 · las fichas suman y dicen en qué recibo va cada parte', /2\.080,00.*4 cobros/.test(r.cards[0]) && /1\.680,00.*recibo Facturado/.test(r.cards[1]) && /300,00.*recibo No facturado/.test(r.cards[2]) && /100,00.*falta anotar/.test(r.cards[3]), r.cards);
  chk('4 · tocar «Sin factura» filtra; buscar por OC también, y no se pierde al refrescar', r.soloR.length===1 && /REMISION/.test(r.soloR[0]) && r.busca.length===1 && /CLIENTE NIT/.test(r.busca[0]) && r.sigue.join()===r.busca.join(), [r.soloR, r.busca, r.sigue]);
  chk('4 · lo que falta anotar abre donde se anota; lo demás, su ficha', r.anota && r.abre, [r.anota, r.abre]);
  chk('4 · suman lo mismo que «Efectivo en tu mano», en todos los vendedores', r.suma[0]===2080 && r.suma[1]===2080 && !r.todas.length, [r.suma, r.todas]);
  chk('6 · en el Cuadre, «🧾 Notas y OC»: suma lo mismo que la ficha, filtra por persona y al volver de una venta sigue igual', r.nt.n>=6 && r.nt.tot.replace(/\s/g,'').indexOf(r.nt.esp.replace(/\s/g,''))>=0 && r.nt.seVe && r.nt.sinCh && r.nt.mau.length===4 && r.nt.vuelve && r.nt.persona, r.nt);
  chk('7 · (Fable) con un chofer que tiene efectivo, las partes de la ficha suman el titular', r.sumTodos.partes.length>=3 && Math.abs(r.sumTodos.partes.reduce((a,b)=>a+b,0)-r.sumTodos.tot)<0.005 && /con un chofer Bs 500,00/.test(r.sumTodos.txt), r.sumTodos);
  chk('7b · …y en «Notas y OC» el chofer va en su ficha, no en «Sin anotar»', r.nt.cards.some(x=>/Con un chofer.*500,00.*rinde a Contabilidad/.test(x)) && r.nt.cards.some(x=>/Sin anotar.*500,00.*2 cobros/.test(x)), r.nt.cards);
  chk('8 · (Fable) con 0 en la mano y un retiro de Bs 300 que no tapa nada, la ficha NO dice «✅ Nada»: avisa los 300', !/✅ Nada/.test(r.nada) && /300,00 de retiros sin cobro anotado/.test(r.nada), r.nada);
  chk('5 · lo del chofer no se parte', r.chofer.length===1 && r.chofer[0]===0, r.chofer);
  chk('sin errores de la página', errores.length===0, errores);
  await browser.close();
  console.log('\n'+PASS+' bien · '+FAIL+' mal');
  process.exit(FAIL?1:0);
})();
