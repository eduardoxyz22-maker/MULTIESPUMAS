/* 👆🧮 TODO LO QUE SE ABRE EN EL CUADRE (31/12/2026; dueño, con el video de Jarvis: «hay muchas más opciones que abre»). Con datos inventados:
   1 marca · 2 lote del POS · 3 documentos de una persona · 4 aviso entero y retiro del aviso · 5 tramos de la deuda · 6 buscar y separar retiros ·
   7 el cierre mientras se escribe, Enter y lo que no se entiende · 8 Bancos / Falta en sistema y Limpiar · 9 retirado de más con tarjeta · 10 Borrar lo
   contado pregunta · 11 lo que tiene un chofer no abre una lista vacía · 12 la barra llega exacto · 13 Ctrl+K. Se corre: node tests/test_cuadre22_abre.js */
const { chromium } = require('/opt/node22/lib/node_modules/playwright');
const path = require('path');
let PASS=0, FAIL=0; const DLG=[];
const chk=(l,c,e)=>{ c?PASS++:FAIL++; console.log((c?'✓':'✗'), l, e!=null?('· '+(typeof e==='string'?e:JSON.stringify(e)).slice(0,600)):''); };
const PEDIDOS = process.env.PEDIDOS || path.resolve(__dirname, '..', 'pedidos.html');

(async()=>{
  const browser = await chromium.launch({ executablePath:'/opt/pw-browsers/chromium-1194/chrome-linux/chrome', args:['--no-sandbox'] });
  const errores=[];
  const ctx = await browser.newContext({ viewport:{ width:+(process.env.W||1440), height:900 }, reducedMotion:'reduce', timezoneId:'America/La_Paz' });
  const page = await ctx.newPage();
  page.on('pageerror', e => errores.push(e.message)); page.on('dialog', d => { DLG.push(d.message()); d.accept(); });
  await ctx.route(/^https:\/\//, r => r.abort());
  await page.addInitScript(()=>{ window.CUA22_PRUEBA=1; window.RET_DOC_PRUEBA=1; window.TARJ_POS_PRUEBA=1; });
  await page.clock.setFixedTime(new Date('2026-11-09T19:00:00-04:00'));
  await page.goto('file://' + PEDIDOS, { waitUntil:'load' });
  await page.waitForTimeout(300);
  const base = await page.evaluate(async () => {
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
    L.push(P('q1','Maria Flores','CLIENTE QR',[{ metodo:'QR', banco:'BISA', monto:1000, fecha:'2026-11-05' }],'2026-11-05'), P('q2','Maria Flores','CLIENTE GANA',[{ metodo:'QR', banco:'Ganadero', monto:700, fecha:'2026-11-06' }],'2026-11-06'));
    for(var z=0; z<60; z++) L.push(P('z'+z,'Maria Flores','CLIENTE N'+z,[{ metodo:'QR', banco:'BISA', monto:10, fecha:'2026-11-07' }],'2026-11-07'));
    apiList=function(){ return Promise.resolve({ ok:true, pedidos:JSON.parse(JSON.stringify(L)) }); };
    L.push(P('t1','Maria Flores','CLIENTE TARJ A',[{ metodo:'Tarjeta', monto:900, fecha:'2026-11-05' }],'2026-11-05'), P('t2','Maria Flores','CLIENTE TARJ B',[{ metodo:'Tarjeta', monto:600, fecha:'2026-11-06' }],'2026-11-06'));
    L.push(R('x9','Isabel Robledo',900,'2026-11-05')); L[L.length-1].nota='5506'; L[L.length-1].zona='NO FACTURADO'; L.push(P('j1','Juan Pablo Paredes','CLIENTE CHOFER',[{ monto:350, fecha:'2026-11-04', recibio:'Luis Pierre' }],'2026-11-04')); window.EFE_NOTAS_PRUEBA=1;
    [['s1','2026-11-08',1000],['s2','2026-10-20',2000],['s3','2026-08-20',3000]].forEach(function(q){ var p=P(q[0],'Maria Flores','DEBE '+q[0].toUpperCase(),[{ monto:100, fecha:'2026-11-08' }],q[1]); p.fecha=q[1]; p.saldo=q[2]; p.pagado=false; L.push(p); });
    apiList=function(){ return Promise.resolve({ ok:true, pedidos:JSON.parse(JSON.stringify(L)) }); };
    window.__env=[]; apiSave=function(x){ __env.push(x.id); return Promise.resolve({ ok:true, pedido:x }); }; apiPost=function(){ return new Promise(function(){}); };
    mergePending(JSON.parse(JSON.stringify(L))); leerCierresDeLista(L, true);
    showView('conta'); setContaTab('cuadre'); setCuadreModo && setCuadreModo('mes'); renderCuadre();
    for(var k=0;k<60 && !(window.C22 && document.getElementById('c22-bento'));k++) await esperar(100);
    renderCuadre(); await esperar(300);
    return { c22:!!window.C22, n:STATE.length, falta:out.falta };
  });
  chk('0 el Cuadre con el diseño nuevo', base.c22 && !base.falta, base);
  const X=await page.evaluate(async()=>{
    const w=ms=>new Promise(r=>setTimeout(r,ms)), $=q=>document.querySelector(q), $$=q=>[...document.querySelectorAll(q)], o={}, num=t=>parseMonto(String(t).replace(/[^\d.,]/g,''))||0, on=()=>$('#modal').classList.contains('on'), h3=()=>$('#modal-box h3').textContent.trim(), suma=()=>r2($$('#modal-box .c22-re strong').reduce((t,x)=>t+num(x.textContent),0));
    const M=totalPorMarca(cuadrePagos());
    $('[data-c=marcas]').click(); o.m1=[h3(), suma(), r2(M.heaven.bs+M.suena.bs+M.otros.bs)]; $('#modal-box [data-w]').click(); o.m2=[/^Pagos ·/.test(h3()), !!$('.c22-wv'), $$('#modal-box [data-v]').length]; $('#modal-box [data-v]').click(); o.m3=[!!$('#pc-volver'), MODAL_KIND]; $('#pc-volver').click(); o.m4=h3(); $('.c22-wv').click(); o.m5=[h3(), !$('.c22-wv')]; closeModal();
    const g=tjPosDatos(cuadrePeriodo()).L[0], fr=$('#cua-tarjeta tbody tr'); fr.click(); o.l=[on(), suma(), g.bs, $$('#modal-box [data-v]').length, g.n]; closeModal();
    const dr=$$('#cua-doc tbody tr').find(r=>/Mauricio/.test(r.textContent)); dr.focus(); dr.dispatchEvent(new KeyboardEvent('keydown',{key:'Enter',bubbles:true})); o.d=[h3(), $$('#modal-box [data-r]').length, $$('#modal-box [data-v]').length]; $('#modal-box [data-r]').click(); o.d2=$('#retiros-overlay').style.display==='flex' && !on() && !!RET_FORM.id; $('#retiros-overlay').style.display='none';
    ALERTA_DET_TODO={}; CUA_AV_ABIERTO={}; cuadreAlertas(cuadrePagos()).forEach(a=>{ CUA_AV_ABIERTO[a.k]=true; }); renderCuadre(); await w(120); const mas=$('.cua-chip-mas'); o.a0=!!mas; if(mas){ const k=/alertaDetTodo\("([^"]+)"/.exec(mas.getAttribute('onclick'))[1]; mas.click(); o.a=[on(), $$('#modal-box .c22-re').length, ALERTA_DET_TODO[k].length]; closeModal(); }
    o.rm=/verRetiro\(/.test(alertaDetHtml([{txt:'X · Bs 1', ret:'r'}], 'retmal'));
    $('#cua-mode button[data-val=todo]').click(); renderCuadre(); await w(150); const tr=$$('#cua-pendientes .tramo-b'), vis=()=>$$('#cua-pendientes tr[data-tr]').filter(r=>!r.hidden).length, t0=vis(); if(tr.length){ tr[tr.length-1].click(); o.t=[t0, vis(), tr[tr.length-1].getAttribute('aria-pressed')]; tr[tr.length-1].click(); o.t.push(vis()); } else o.t=[t0,'sin tramos'];
    abrirPorCobrar('cuadre'); const pt=$$('#pc-lista .tramo-b'), pv=()=>$$('#pc-lista tr.pc-fila').filter(r=>!r.closest('.pc-ant') && !r.hidden).length, p0=pv(); if(pt.length){ pt[0].click(); o.pc=[p0, pv()]; } closeModal(); $('#cua-mode button[data-val=mes]').click(); renderCuadre(); await w(150);
    const rv=()=>$$('#cua-det-retiros tbody tr').filter(r=>r.offsetParent && !/^TOTAL/.test(r.innerText.trim())).length, ri=$('.c22-rb input'), r0=rv(); ri.value='5506'; ri.dispatchEvent(new Event('input')); o.r=[r0, rv(), $('.c22-rs').innerText.replace(/\s+/g,' ')]; renderCuadre(); await w(80); o.r2=rv(); $('.c22-rs .c22-lim').click(); o.r3=rv(); $$('.c22-rt button')[2].click(); o.r4=[rv(), retirosDe(cuadrePeriodo(),'').filter(r=>r.tipo!=='Facturado').length]; $$('.c22-rt button')[0].click();
    CUA_FORMA='@banco'; renderCuadre(); await w(80); o.b=[cuaFiltrar(cuadrePagos()).every(c=>c.metodo!=='Efectivo'), cuaFiltrar(cuadrePagos()).length, $('.c22-med-sel select').value]; $('.c22-avb .c22-lim').click(); await w(80); o.b2=CUA_FORMA; CUA_FORMA='@sis'; o.s=cuaFiltrar(cuadrePagos()).every(c=>!regEnSistema(c.p)); CUA_FORMA=''; renderCuadre(); await w(60);
    const E=cuadreEfectivo().filas.find(x=>/Isabel/.test(x.nombre)), cd=$$('#cx-mano .cx-mano').find(c=>/Isabel/.test(c.textContent)); o.i=[E && E.sobra, !!cd, cd && cd.innerText.replace(/\s+/g,' ')]; if(cd){ cd.querySelector('.cx-mano-n').click(); o.i2=on(); closeModal(); }
    const ef=$$('#cua-retiros tbody tr').find(r=>/Mirian/.test(r.textContent)); ef.cells[0].click(); o.f=[on(), /Mirian/.test($('#modal-box').innerText)]; closeModal();
    $('#cua-vendedor').value='Juan Pablo Paredes'; $('#cua-vendedor').dispatchEvent(new Event('change')); await w(100); abrirEfectivoMano(''); await w(100); o.ch=[$('#efe-notas').innerText.includes('CLIENTE CHOFER') && /350/.test($('#efe-notas .ep-total').innerText), efeManoDatos('').T.mano, efeManoDatos('').T.aparte, $('#efe-notas').innerText.replace(/\s+/g,' ').slice(0,160)]; closeModal(); $('#cua-vendedor').value=''; $('#cua-vendedor').dispatchEvent(new Event('change')); await w(100);
    UNLOCKED=true; o.k=[palBuscar('5506').filter(x=>x.g==='Recibos de retiro').length, palBuscar('arqueo').some(x=>/Cierre por forma/.test(x.t)), palBuscar('pos').some(x=>/POS/.test(x.t))]; UNLOCKED=false; o.k2=palBuscar('5506').filter(x=>x.g==='Recibos de retiro').length; UNLOCKED=true; o.env=__env.length; return o; });
  chk('1a la marca abre su ventana y las partes suman lo que entró', X.m1[0]==='Ingresos por marca' && Math.abs(X.m1[1]-X.m1[2])<0.01, X.m1); chk('1b vendedor → venta → «Volver» vuelve paso a paso', X.m2[0] && X.m2[1] && X.m2[2]>0 && X.m3[0] && X.m3[1]==='conta' && /^Pagos ·/.test(X.m4) && X.m5[0]==='Ingresos por marca' && X.m5[1], [X.m2,X.m3,X.m4,X.m5]);
  chk('2 el lote abre sus cobros, y suman el abono', X.l[0] && Math.abs(X.l[1]-X.l[2])<0.01 && X.l[3]===X.l[4], X.l); chk('3 la persona abre sus recibos con sus ventas (con el teclado), y el recibo, su retiro', /Mauricio/.test(X.d[0]) && X.d[1]>=1 && X.d[2]>=1 && X.d2, X.d);
  chk('4 el aviso largo se abre entero, y un retiro del aviso abre el suyo', X.a0 && X.a[0] && X.a[1]===X.a[2] && X.a[2]>8 && X.rm, [X.a0,X.a,X.rm]); chk('5 el tramo deja solo los suyos, y vuelve', X.t[1]<X.t[0] && X.t[2]==='true' && X.t[3]===X.t[0] && X.pc && X.pc[1]<X.pc[0], [X.t,X.pc]);
  chk('6 retiros: buscar por recibo, seguir después de repintar, limpiar y separar', X.r[1]===1 && /1 de/.test(X.r[2]) && /900/.test(X.r[2]) && X.r2===1 && X.r3===X.r[0] && X.r4[0]===X.r4[1], [X.r,X.r2,X.r3,X.r4]); chk('8 «Bancos y tarjeta», «Falta en sistema» y «Limpiar»', X.b[0] && X.b[1]>60 && X.b[2]==='@banco' && X.b2==='' && X.s, [X.b,X.b2,X.s]);
  chk('9 quien tiene un retiro de más tiene tarjeta, y abre su detalle', X.i[0]>0 && X.i[1] && /de más/.test(X.i[2]) && X.i2, X.i); chk('9b la fila del efectivo abre a la persona', X.f[0] && X.f[1], X.f); chk('11 lo que tiene el chofer sale en la lista', X.ch[0], X.ch); chk('13 Ctrl+K: secciones y recibos (los recibos, solo con la contraseña)', X.k[0]===1 && X.k[1] && X.k[2] && X.k2===0, [X.k,X.k2]);
  chk('14 mirar no guarda nada', X.env===0, X.env);
  /* 7. el cierre, con el teclado de verdad */
  const F=await page.evaluate(()=>[...document.querySelectorAll('#cua-cierre input.cua-arqueo')].map(x=>x.dataset.forma)), est=f=>page.evaluate(f=>{ const i=[...document.querySelectorAll('#cua-cierre input.cua-arqueo')].find(x=>x.dataset.forma===f), r=i.closest('tr'); return [r.dataset.e, r.querySelector('.c22-est').textContent.trim(), r.cells[4].textContent.trim(), i===document.activeElement]; },f);
  await page.focus('#cua-cierre input.cua-arqueo'); await page.keyboard.type('1'); const c1=await est(F[0]), g1=await page.evaluate(()=>Object.keys(ARQUEO).length); await page.keyboard.press('Enter'); await page.waitForTimeout(250); const c2=await est(F[0]), c3=await est(F[1]);
  chk('7a escribir ya dice la diferencia, sin guardar por tecla', c1[0]==='falta' && /−/.test(c1[2]) && g1===0, [c1,g1]); chk('7b Enter guarda y pasa a la forma siguiente', c2[0]==='falta' && c3[3] && await page.evaluate(()=>Object.keys(ARQUEO).length)===1, [c2,c3]);
  await page.keyboard.type('1e3'); await page.keyboard.press('Tab'); await page.waitForTimeout(150); const c4=await est(F[1]); chk('7c lo que no se entiende queda en «Revisar» y no se guarda', /Revisar/.test(c4[1]) && await page.evaluate(()=>Object.keys(ARQUEO).length)===1, c4);
  DLG.length=0; await page.evaluate(()=>limpiarArqueo()); chk('10 borrar lo contado pregunta antes', DLG.length===1 && /Borrar lo contado/.test(DLG[0]) && await page.evaluate(()=>Object.keys(ARQUEO).length)===0, DLG); await page.evaluate(()=>renderCuadre());
  /* 12. la barra */
  const N=[]; for(const id of ['cua-detalle','cua-alertas','cx-mano','cua-det-retiros']){ await page.evaluate(()=>window.scrollTo(0,0)); await page.waitForTimeout(250); await page.evaluate(id=>C22.ir(id),id); await page.waitForTimeout(900); N.push(await page.evaluate(id=>{ const n=document.getElementById('c22-nav').getBoundingClientRect().bottom, t=document.getElementById(id).getBoundingClientRect().top, fin=innerHeight+scrollY>=document.documentElement.scrollHeight-3; return [id, Math.round(t-n), fin, C22.estado.seccion]; },id)); }
  chk('12 la barra deja la sección justo debajo, y marca esa', N.every(x=>(Math.abs(x[1]-10)<=8 || x[2]) && x[3]===x[0]), N);
  chk('15 ni un error', !errores.length, errores); console.log(PASS+' bien · '+FAIL+' mal'); await browser.close(); process.exit(FAIL?1:0);
})();
