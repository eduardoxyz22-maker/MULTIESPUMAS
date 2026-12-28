/* 🧮 «CUADRA» SOLO SI ESTÁ TODO CONTADO Y CADA FORMA COINCIDE (28/12/2026, hallazgo de Jarvis; regla: Contabilidad cuenta caja y extractos).
   1. con una sola forma contada que coincide: «falta contar 2», nunca «✅ Cuadra» · 2. +50 en un banco y −50 en otro: «2 no cuadran», nunca
   «Cuadra» · 3. todo contado y todo igual: «✅ Cuadra» · 4. un centavo no cuadra. Se mira la ficha, el TOTAL y el texto para copiar.
   Se corre:  node tests/test_cuadre_cierra.js   (contra la página de antes, rojas 1 y 2) */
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
    L=[ P('c1','Maria Flores','UNO',[{ metodo:'QR', banco:'BISA', monto:1000, fecha:'2026-11-05' }],'2026-11-05'), P('c2','Maria Flores','DOS',[{ metodo:'QR', banco:'Ganadero', monto:700, fecha:'2026-11-05' }],'2026-11-05'), P('c3','Maria Flores','TRES',[{ monto:300, fecha:'2026-11-05' }],'2026-11-05') ];
    apiList=function(){ return Promise.resolve({ ok:true, pedidos:JSON.parse(JSON.stringify(L)) }); };
    apiSave=function(x){ return Promise.resolve({ ok:true, pedido:x }); };
    await refrescarEstado(); await esperar(150);
    showView('conta'); await esperar(150);
    try{ setContaTab('cuadre'); }catch(e){}
    var ver=function(v){ segSet('cua-mode', 'mes'); document.getElementById('cua-mes').value='2026-11'; document.getElementById('cua-vendedor').value=v||''; renderCuadre(); };
    var ficha=function(){ var fs=[].slice.call(document.querySelectorAll('#cua-metrics .mc')).filter(function(f){ return /Efectivo por retirar|Se retiró de más/i.test(f.innerText); }); return fs[0]||null; };
    var modal=function(){ var m=document.getElementById('efe-mano'); return m ? m.innerText.replace(/\s+/g,' ') : ''; };
    var titulo=function(){ var h=document.querySelector('.modal-h h3'); return h ? h.innerText : ''; };
    guardarArqueo=function(){};
    var caso=function(o){ Object.keys(ARQUEO).forEach(function(k){ delete ARQUEO[k]; }); ver(''); cuadreCierre().filas.forEach(function(f){ if(o[f.forma]!=null) ARQUEO[cuadreArqueoKey(f.forma)]=o[f.forma]; }); renderCuadre();
      var fs=[].slice.call(document.querySelectorAll('#cua-metrics .mc')).map(function(x){ return x.innerText.replace(/\s+/g,' '); }).filter(function(x){ return /cuadre|Falta plata|Sobra plata|diferencias/i.test(x); })[0]||'';
      var tr=document.querySelectorAll('#cua-cierre tbody tr'); return { ficha:fs, total:tr[tr.length-1].innerText.replace(/\s+/g,' '), txt:cuadreTexto().split('\n').filter(function(l){ return /cierra|en total/.test(l); }).join('|') }; };
    ver(''); out.formas=cuadreCierre().filas.map(function(f){ return [f.forma, f.monto]; });
    var F=out.formas, o1={}, o2={}, o3={}, o4={}; F.forEach(function(x, i){ o3[x[0]]=x[1]; o2[x[0]]=x[1]+(i===0?50:(i===1?-50:0)); o4[x[0]]=x[1]+(i===0?0.01:0); }); o1[F[0][0]]=F[0][1];
    out.a=caso(o1); out.b=caso(o2); out.c=caso(o3); out.d=caso(o4); return out;
  });
  const ok=x=>/✅/.test(x);
  chk('1 · una sola contada: ni la ficha, ni el total, ni el texto dicen que cuadra', r.formas.length===3 && !ok(r.a.ficha) && /Falta contar 2/.test(r.a.ficha) && !ok(r.a.total) && !ok(r.a.txt) && /falta contar 2/.test(r.a.txt), r.a);
  chk('2 · +50 y −50: dos diferencias, no «cuadra»', !ok(r.b.ficha) && /2 no cuadran/.test(r.b.ficha) && /sobran Bs 50,00.*faltan Bs 50,00/.test(r.b.ficha) && !ok(r.b.total) && !ok(r.b.txt), r.b);
  chk('3 · todo contado y todo igual: cuadra', /✅ Cuadra/.test(r.c.ficha) && /✅ cuadra/.test(r.c.total) && /✅ El cuadre cierra/.test(r.c.txt), r.c);
  chk('4 · un centavo de más no cuadra', !ok(r.d.ficha) && /0,01/.test(r.d.ficha) && !ok(r.d.total) && !ok(r.d.txt), r.d);
  chk('sin errores de la página', errores.length===0, errores);
  await browser.close(); console.log('\n'+PASS+' bien · '+FAIL+' mal'); process.exit(FAIL?1:0);
})();
