/* 🧮✨ EL CUADRE CON EL DISEÑO 22 DE JARVIS (28/12/2026). SOLO PRESENTACIÓN: `cuadre22/` viste lo que `renderCuadre` ya dibujó.
   LO QUE CUIDA (con la bandera CUA22_PRUEBA; datos inventados):
   1. Los montos de las fichas = los de las funciones de siempre, con el desglose con factura / sin factura / sin anotar; tocarlas abre lo de siempre.
   2. El arqueo se guarda por el camino de siempre (`setCuadreArqueo`), el campo se ve con puntos y vuelve al número al entrar, y al repintar
      conserva el foco y lo tipeado. 3. El veredicto = `cuadreVeredicto`: dos diferencias que se compensan NO dicen que cierra; «Por revisar»
      esconde lo que cuadra. 4. Con una vendedora: sin campos de arqueo, lo del chofer aparte. 5. Los filtros: la forma de pago y «Ver el día» usan
      el buscador de siempre; «Ver más» muestra las que faltan. 6. «Ocultar resumen» deja Pagos y Retiros. 7. En 320, 390, 820, 1180 y 1440 nada se
      sale de la pantalla. 8. Repintar no duplica nada. 9. Sin la bandera (o si no baja) el Cuadre es el de siempre.
   Se corre:  node tests/test_cuadre22.js */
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
  await page.addInitScript(()=>{ window.CUA22_PRUEBA=1; window.RET_DOC_PRUEBA=1; window.TARJ_POS_PRUEBA=1; });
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
    apiSave=function(x){ return Promise.resolve({ ok:true, pedido:x }); };
    await refrescarEstado(); await esperar(150);
    showView('conta'); await esperar(150);
    segSet('cta-tab','cuadre'); try{ setContaTab('cuadre'); }catch(e){}
    var ver=function(v){ segSet('cua-mode', 'mes'); document.getElementById('cua-mes').value='2026-11'; document.getElementById('cua-vendedor').value=v||''; renderCuadre(); };
    var ficha=function(){ var fs=[].slice.call(document.querySelectorAll('#cua-metrics .mc')).filter(function(f){ return /Efectivo por retirar|Se retiró de más/i.test(f.innerText); }); return fs[0]||null; };
    var modal=function(){ var m=document.getElementById('efe-mano'); return m ? m.innerText.replace(/\s+/g,' ') : ''; };
    var titulo=function(){ var h=document.querySelector('.modal-h h3'); return h ? h.innerText : ''; };
    ver(''); for(var i=0; i<40 && !window.C22; i++) await esperar(50); await esperar(200);
    var q=function(s){ return document.querySelector('#cta-pane-cuadre '+s); }, tx=function(s){ var e=q(s); return e ? e.innerText.replace(/\s+/g,' ').trim() : ''; }, bs=function(n){ return fmtBs(n).replace(/\s+/g,' '); };
    out.hay=!!window.C22 && q('').id!=='' || !!document.querySelector('#cta-pane-cuadre.c22');
    var pg=cuadrePagos(), tot=0, ef=0, bc=0; pg.forEach(function(c){ tot=r2(tot+c.monto); if(c.metodo==='Efectivo') ef=r2(ef+c.monto); else bc=r2(bc+c.monto); });
    out.f={ entro:[tx('.c22-hero .c22-m'), bs(tot)], caja:[tx('.c22-caja .c22-m'), bs(ef)], banco:[tx('.c22-banco .c22-m'), bs(bc)], ret:[tx('.c22-ret .c22-m'), bs(retirosTotal(retirosDe(cuadrePeriodo(),'')))], mano:[tx('.c22-mano .c22-m'), bs(efeManoDatos('').T.mano)], cobrar:[tx('.c22-deuda .c22-m'), cuadrePendientes().length?bs(cuadreSuma(cuadrePendientes())):'✅ Nada'] };
    out.desg=tx('.c22-mano .c22-av'); out.desgE=efeDocTxt(efeManoDatos('').T.vend, ' ').replace(/\s+/g,' ');
    q('.c22-mano').click(); await esperar(120); out.abre=!!document.getElementById('efe-mano'); closeModal(); await esperar(60);
    /* 2. arqueo */
    var CF=cuadreCierre().filas.map(function(f){ return [f.forma, f.monto]; }); out.formas=CF; var guardo=0, ga=guardarArqueo; guardarArqueo=function(){ guardo++; };
    var campo=function(f){ return [].filter.call(document.querySelectorAll('#cua-cierre input.cua-arqueo'), function(i){ return i.getAttribute('data-forma')===f; })[0]; };
    var pon=async function(f, v){ var i=campo(f); i.focus(); i.value=v; i.dispatchEvent(new Event('change', { bubbles:true })); i.blur(); await esperar(40); };
    await pon(CF[0][0], '1.234,50'); out.arq=[ARQUEO[cuadreArqueoKey(CF[0][0])], campo(CF[0][0]).value, guardo]; campo(CF[0][0]).focus(); out.crudo=campo(CF[0][0]).value;
    campo(CF[1][0]).focus(); campo(CF[1][0]).value='77'; renderCuadre(); out.foco=[document.activeElement.getAttribute('data-forma')===CF[1][0], document.activeElement.value]; document.activeElement.value=''; document.activeElement.blur();
    /* 3. veredicto */
    CF.forEach(function(x, i){ ARQUEO[cuadreArqueoKey(x[0])]=r2(x[1]+(i===0?50:i===1?-50:0)); }); renderCuadre();
    out.comp=[cuadreVeredicto(cuadreCierre()).k, tx('.c22-verd'), tx('.c22-prog')]; q('#c22-solo').click(); out.solo=[].filter.call(document.querySelectorAll('.c22-cie .c22-f'), function(r){ return r.offsetParent!==null; }).length; renderCuadre(); out.solo2=[].filter.call(document.querySelectorAll('.c22-cie .c22-f'), function(r){ return r.offsetParent!==null; }).length; q('#c22-solo').click();
    CF.forEach(function(x){ ARQUEO[cuadreArqueoKey(x[0])]=x[1]; }); renderCuadre(); out.ok=[tx('.c22-verd'), tx('.c22-prog')];
    /* 5. filtros */
    out.vis1=document.querySelectorAll('#cua-detalle tbody tr:not(.c22-x)').length; q('#cua-detalle .c22-masb').click(); out.vis2=document.querySelectorAll('#cua-detalle tbody tr:not(.c22-x)').length; out.total=document.querySelectorAll('#cua-detalle tbody tr').length;
    var se=q('.c22-med-sel select'); se.value='QR Ganadero'; se.dispatchEvent(new Event('change')); await esperar(60); out.fil=[CUA_FORMA, document.querySelectorAll('#cua-detalle tbody tr').length, tx('#cua-detalle .c22-ht small'), q('.c22-med-sel select').value, tx('.c22-hero .c22-m')];
    var _c=STATE.filter(function(p){ return /Efectivo/.test(p.metodoPago||'') && cuadrePagos().some(function(x){ return x.p===p; }); })[0], _qr=cuadrePagos().filter(function(x){ return /^QR/.test(cuadreForma(x)); })[0].p, _cl=_qr.cliente; _qr.cliente='PAGO EN EFECTIVO SRL'; CUA_FORMA='Efectivo'; renderCuadre(); await esperar(60); var _fe=cuadrePorForma(cuadrePagos()).filter(function(f){ return f.forma==='Efectivo'; })[0]; out.exacta=[tx('#cua-detalle .c22-ht small'), _fe.n, fmtBs(_fe.monto)]; _qr.cliente=_cl; CUA_FORMA=''; cuaBuscar('');
    var bar=q('.c22-barra[data-i="5"]'); bar.click(); out.dia=tx('.c22-dia'); q('.c22-verd-b').click(); await esperar(80); out.dia2=[CUA_BUSCA, document.querySelectorAll('#cua-detalle tbody tr').length]; cuaBuscar('');
    /* 8. repintar */
    renderCuadre(); renderCuadre(); out.rep=['.c22-nav','#c22-bento','.c22-bar .c22-oc'].map(function(s){ return document.querySelectorAll(s).length; }).concat([].map.call(document.querySelectorAll('.c22-s'), function(b){ return b.querySelectorAll('.c22-h').length; }));
    var u=renderCuadreDetRetiros; u(); await esperar(30); out.solaUna=!!q('#cua-det-retiros .c22-h');
    /* 6. ocultar */
    document.getElementById('cua-resumen-btn').click(); await esperar(40); out.ocu=[].map.call(document.querySelectorAll('.c22-nav-l button'), function(b){ return b.innerText.trim(); }); document.getElementById('cua-resumen-btn').click(); await esperar(40); out.sec=document.querySelectorAll('.c22-nav-l button').length;
    /* 4. vendedora */
    ver('Fernando Peinado'); await esperar(60); out.vend={ inputs:document.querySelectorAll('#cua-cierre input').length, mano:tx('.c22-mano'), chofer:tx('.c22-mas'), esp:bs(efeManoDatos('').T.mano) }; ver(''); await esperar(60);
    return out;
  });
  const igual=x=>x[0].replace(/\s/g,'')===x[1].replace(/\s/g,'');
  chk('el diseño se pone', r.hay, r.hay);
  Object.keys(r.f).forEach(k=>chk('1 · ficha «'+k+'» = la cuenta de siempre', igual(r.f[k]), r.f[k]));
  chk('1 · «Efectivo por retirar» dice con factura / sin factura / sin anotar', r.desg.indexOf(r.desgE)>=0 && /con factura/.test(r.desg) && /sin anotar/.test(r.desg), [r.desg, r.desgE]);
  chk('1 · tocarla abre la lista de siempre', r.abre, r.abre);
  chk('2 · «1.234,50» se guarda 1234.5 por el camino de siempre y se ve con puntos', r.arq[0]===1234.5 && r.arq[1]==='1.234,50' && r.arq[2]>=1, r.arq);
  chk('2 · al entrar al campo vuelve el número', r.crudo==='1234.5', r.crudo);
  chk('2 · repintar conserva el foco y lo tipeado', r.foco[0] && r.foco[1]==='77', r.foco);
  chk('3 · +50 y −50: no cierra, y dice las dos', r.comp[0]==='comp' && /Todavía no cierra/.test(r.comp[1]) && /sobran Bs 50,00.*faltan Bs 50,00/.test(r.comp[1]) && !/El cuadre cierra/.test(r.comp[1]), r.comp);
  chk('3 · «Por revisar» deja solo las dos, también después de repintar', r.solo===2 && r.solo2===2, [r.solo, r.solo2]);
  chk('3 · todo contado y todo igual: cierra', /El cuadre cierra/.test(r.ok[0]) && new RegExp('^'+r.formas.length+' de '+r.formas.length).test(r.ok[1]), r.ok);
  chk('4 · con una vendedora no hay campos de arqueo; su mano y la del chofer aparte', r.vend.inputs===0 && r.vend.mano.replace(/\s/g,'').indexOf(r.vend.esp.replace(/\s/g,''))>=0 && /Luis Pierre/.test(r.vend.chofer), r.vend);
  chk('5 · «Ver más» muestra las que faltaban', r.vis1===40 && r.vis2>r.vis1 && r.vis2===Math.min(80, r.total), [r.vis1, r.vis2, r.total]);
  chk('5b · (Fable) «Efectivo» es la forma de pago exacta: un cliente «PAGO EN EFECTIVO SRL» que pagó por QR no entra', new RegExp('^'+r.exacta[1]+' de').test(r.exacta[0]) && r.exacta[0].indexOf(r.exacta[2])>=0, r.exacta);
  chk('5 · la forma de pago filtra solo el detalle (con el buscador de siempre)', r.fil[0]==='QR Ganadero' && r.fil[1]===1 && /1 de/.test(r.fil[2]) && r.fil[3]==='QR Ganadero' && igual([r.fil[4], r.f.entro[1]]), r.fil);
  chk('5 · tocar un día y «Ver el día» deja los pagos de ese día', /06\/11/.test(r.dia) && /700,00/.test(r.dia) && r.dia2[0]==='2026-11-06' && r.dia2[1]===1, [r.dia, r.dia2]);
  chk('6 · con el resumen oculto quedan Pagos y Retiros', r.ocu.join()==='Pagos,Retiros' && r.sec>=7, [r.ocu, r.sec]);
  chk('8 · repintar no duplica nada', r.rep.every(n=>n===1) && r.solaUna, r.rep);
  for(const [w,h] of [[320,640],[390,844],[820,1180],[1180,820],[1440,900]]){
    await page.setViewportSize({ width:w, height:h }); await page.evaluate(()=>{ renderCuadre(); }); await page.waitForTimeout(150);
    const o=await page.evaluate(()=>{ const W=document.documentElement.clientWidth, o=[]; document.querySelectorAll('#cta-pane-cuadre *').forEach(e=>{ const b=e.getBoundingClientRect(); if(!b.width||!b.height||e.closest('svg')||e.closest('.c22-esc')) return; if(b.right>W+1||b.left<-1){ let q=e.parentElement, ok=false; while(q && q.id!=='cta-pane-cuadre'){ if(/auto|scroll/.test(getComputedStyle(q).overflowX) && q.getBoundingClientRect().right<=W+1){ ok=true; break; } q=q.parentElement; } if(!ok) o.push(e.className||e.tagName); } });
      document.querySelectorAll('.c22-m').forEach(e=>{ const c=e.closest('.c22-c'); if(c && e.offsetParent && e.getBoundingClientRect().left+e.scrollWidth>c.getBoundingClientRect().right+1) o.push('monto cortado '+e.innerText); }); return { ancho:document.documentElement.scrollWidth<=W, o:o.slice(0,5) }; });
    chk('7 · en '+w+' px nada se sale ni se corta', o.ancho && !o.o.length, o);
  }
  const v=await page.evaluate(()=>{ const q=document.getElementById('cua-vendedor'), f=q.closest('.field'), l=f.querySelector('.lb'), o=q.value, r=[]; const ver=()=>[l.innerText.trim(), l.getBoundingClientRect().width>40, f.classList.contains('c22-uno')];
    q.value=''; renderCuadre(); r.push(ver()); q.value=q.options[1].value; renderCuadre(); r.push(ver()); q.value=o; renderCuadre(); return r; });
  chk('8 · el cuadro del vendedor dice qué se elige, y con alguien elegido se prende', JSON.stringify(v)==='[["Elegir vendedor",true,false],["Vendedor",true,true]]', v);
  await page.emulateMedia({ reducedMotion:'reduce' }); const q0=await page.evaluate(()=>{ renderCuadre(); return [].filter.call(document.querySelectorAll('#cta-pane-cuadre *'), e=>getComputedStyle(e).animationName!=='none').length; });
  chk('con «reducir movimiento» nada se anima', q0===0, q0);
  chk('sin errores de la página', errores.length===0, errores);
  const c2=await browser.newContext({ timezoneId:'America/La_Paz' }), p2=await c2.newPage(); await c2.route(/^https:\/\//, x=>x.abort()); await p2.goto('file://'+PEDIDOS); await p2.waitForTimeout(300);
  const s=await p2.evaluate(()=>{ showView('conta'); segSet('cta-tab','cuadre'); setContaTab('cuadre'); return [document.getElementById('cta-pane-cuadre').className, !!document.querySelector('link[href*=cuadre22]'), document.querySelectorAll('#cua-metrics .mc').length]; });
  chk('9 · sin la bandera es el de siempre', s[0]==='' && !s[1] && s[2]>0, s);
  await browser.close(); console.log('\n'+PASS+' bien · '+FAIL+' mal'); process.exit(FAIL?1:0);
})();
