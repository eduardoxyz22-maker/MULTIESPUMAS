/* ↩️🏦 LO DEVUELTO Y LOS BANCOS EN EL CUADRE (07/12/2026; el dueño, con el Cuadre de noviembre de Andrea: «¿le quitaste los 770 devueltos?… a los
   vendedores de Heaven en vez de mostrar la ficha Sueña debería mostrar "dinero devuelto"… no cuadra lo que ingresó y lo que se devolvió» y «al dar
   clic debería mostrarme las ventas que entraron por banco y tarjeta»).
   LO QUE CUIDA (datos inventados; reloj clavado el 07/12/2026):
   1. «Entró» y «Bancos y tarjeta» muestran lo que ENTRÓ; lo devuelto se dice abajo con el neto. 2. Con una vendedora de Heaven, la ficha de Sueña
   deja su lugar a «↩️ Dinero devuelto» (entró − devuelto = neto). 3. Tocar «Bancos y tarjeta» abre los pagos por forma, con lo devuelto aparte;
   abrir una venta trae «← Volver a bancos y tarjeta». 4. En «Todos» siguen las dos marcas y, con devoluciones, la ficha de lo devuelto.
   5. El cierre por forma de pago (lo del extracto) sigue con la salida en negativo.
   Se corre:  node tests/test_cuadre_devuelto.js   (PEDIDOS=… para correrla contra otra versión) */
const { chromium } = require('/opt/node22/lib/node_modules/playwright');
const path = require('path');
let PASS=0, FAIL=0;
const chk=(l,c,e)=>{ c?PASS++:FAIL++; console.log((c?'✓':'✗'), l, e!=null?('· '+(typeof e==='string'?e:JSON.stringify(e)).slice(0,600)):''); };
const PEDIDOS = process.env.PEDIDOS || path.resolve(__dirname, '..', 'pedidos.html');
(async()=>{
  const browser = await chromium.launch({ executablePath:'/opt/pw-browsers/chromium-1194/chrome-linux/chrome', args:['--no-sandbox'] });
  const errores=[];
  const ctx = await browser.newContext({ viewport:{ width:1400, height:900 }, timezoneId:'America/La_Paz' });
  const page = await ctx.newPage();
  page.on('pageerror', e => errores.push(e.message)); page.on('dialog', d => d.accept());
  await ctx.route(/^https:\/\//, r => r.abort());
  await page.clock.setFixedTime(new Date('2026-12-07T11:00:00-04:00'));
  await page.goto('file://' + PEDIDOS, { waitUntil:'load' });
  await page.waitForTimeout(300);
  const r = await page.evaluate(async () => {
    var out={};
    CONNECTED=true; UNLOCKED=true; try{ localStorage.removeItem(LS_PEND); }catch(e){}
    CARGA_GEN++; CARGA_ESTADO='ok'; ULTIMO_ERROR=''; try{ clearTimeout(CARGA_TIMER); clearInterval(CARGA_TIC); }catch(e){}
    if(typeof AUTO_TIMER!=='undefined' && AUTO_TIMER) clearInterval(AUTO_TIMER);
    var esperar=function(ms){ return new Promise(function(r){ setTimeout(r, ms); }); };
    var P=function(id, v, cli, cobros, dia, dvl){ var x={ desc:'COLCHON TITANIO ICE', medida:'160x190', codigo:'CH1201', cant:1, precio:9000 }; if(dvl) x.dvl=dvl;
      return { id:id, oc:'11-'+id.replace(/\D/g,''), vendedor:v, cliente:cli, celular:'70001001', zona:'Norte', turno:'AM', nota:'9'+id.replace(/\D/g,''),
      fecha:dia, productos:[x], saldo:0, acuenta:0, pagado:false, ts:new Date(dia+'T11:00:00-04:00').getTime(),
      metodoPago:textoCobros(cobros.map(function(c, i){ return Object.assign({ nota:String(100+i) }, c); })) }; };
    var L=[
      P('a1', 'Andrea Orias', 'CLIENTE UNO', [{ metodo:'QR', banco:'BISA', monto:3600, fecha:'2026-11-11' }], '2026-11-11',
        [{ t:Date.now(), f:'2026-11-20', bs:770, m:'Transferencia', b:'BNB', e:'Contabilidad', q:'Administración', n:'cambio a una medida más barata' }]),
      P('a2', 'Andrea Orias', 'CLIENTE DOS', [{ metodo:'Tarjeta', monto:5000, fecha:'2026-11-20' }], '2026-11-20'),
      P('a3', 'Andrea Orias', 'CLIENTE TRES', [{ metodo:'Efectivo', monto:1000, fecha:'2026-11-22' }], '2026-11-22'),
      P('s1', 'Juan Pablo Paredes', 'CLIENTE CUATRO', [{ metodo:'QR', banco:'BNB', monto:2000, fecha:'2026-11-15' }], '2026-11-15')
    ];
    apiList=function(){ return Promise.resolve({ ok:true, pedidos:JSON.parse(JSON.stringify(L)) }); };
    apiSave=function(x){ return Promise.resolve({ ok:true, pedido:x }); };
    await refrescarEstado(); await esperar(150);
    showView('conta'); await esperar(150); try{ setContaTab('cuadre'); }catch(e){}
    var ver=function(v){ segSet('cua-mode', 'mes'); document.getElementById('cua-mes').value='2026-11'; document.getElementById('cua-vendedor').value=v||''; renderCuadre(); };
    var leer=function(){ var o={}; [].forEach.call(document.querySelectorAll('#cua-metrics .mc'), function(x){ var l=(x.querySelector('.mc-lbl')||{}).textContent||''; o[l.trim()]={ v:((x.querySelector('.mc-val')||{}).innerText||'').trim(), s:((x.querySelector('.mc-sub')||{}).innerText||'').replace(/\s+/g,' '), toca:x.classList.contains('mc-toca') }; }); return o; };
    ver('Andrea Orias'); await esperar(80); out.andrea=leer();
    abrirBancos(); out.lista=(document.getElementById('bco-lista')||{}).innerText||'';
    var f=[].find.call(document.querySelectorAll('#bco-lista .efe-fila'), function(x){ return /CLIENTE DOS/.test(x.innerText); }); if(f) f.click(); await esperar(80);
    out.volver=((document.getElementById('pc-volver')||{}).innerText||'').trim();
    if(document.getElementById('pc-volver')) document.getElementById('pc-volver').click(); await esperar(80);
    out.volvio=!!document.getElementById('bco-lista'); closeModal();
    abrirBancos('dev'); out.dev=(document.getElementById('bco-lista')||{}).innerText||''; closeModal();
    ver(''); await esperar(80); out.todos=leer();
    out.cierre=CIE_TXT=cuadrePorForma(cuadrePagos()).map(function(x){ return x.forma+' '+x.monto; });
    return out;
  });
  const A=r.andrea, lbl=k=>Object.keys(A).find(x=>x.indexOf(k)>=0);
  const E=A[lbl('Entró')]||{}, B=A[lbl('Bancos')]||{}, D=A[lbl('Dinero devuelto')]||{};
  chk('1a. «Entró» muestra lo que entró (9.600) y dice lo devuelto con el neto', /9\.600,00/.test(E.v) && /770,00 devuelto · neto Bs 8\.830,00/.test(E.s) && /3 pagos/.test(E.s), E);
  chk('1b. «Bancos y tarjeta» = lo que entró al banco (8.600) y dice que salieron 770 por Transferencia BNB', /8\.600,00/.test(B.v) && /770,00 salió por devolución \(Transferencia BNB/.test(B.s) && B.toca, B);
  chk('2a. con Andrea (Heaven) no hay ficha de Sueña: está «↩️ Dinero devuelto» con entró − devuelto = neto', !lbl('Sueña') && /770,00/.test(D.v) && /entró Bs 9\.600,00 − devuelto Bs 770,00 = neto Bs 8\.830,00/.test(D.s) && D.toca, Object.keys(A));
  chk('2b. Heaven es lo que entró (100 %)', /9\.600,00/.test((A[lbl('Heaven')]||{}).v||'') && /100%/.test((A[lbl('Heaven')]||{}).s||''), A[lbl('Heaven')]);
  chk('3a. la lista de bancos: QR BISA y Tarjeta con sus clientes, sin el efectivo, y lo devuelto aparte', /QR BISA[\s\S]*CLIENTE UNO[\s\S]*Tarjeta[\s\S]*CLIENTE DOS/.test(r.lista) && !/CLIENTE TRES/.test(r.lista) && /Dinero devuelto[\s\S]*cambio a una medida más barata[\s\S]*Transferencia BNB/.test(r.lista) && /neto Bs 7\.830,00 en el banco/.test(r.lista), r.lista.slice(0,600));
  chk('3b. abrir una venta desde la lista trae «← Volver a bancos y tarjeta» y vuelve', r.volver==='← Volver a bancos y tarjeta' && r.volvio, r.volver);
  chk('3c. desde «Dinero devuelto», lo devuelto va primero', r.dev.indexOf('Dinero devuelto') < r.dev.indexOf('QR BISA'), r.dev.slice(0,300));
  const T=r.todos, lt=k=>Object.keys(T).find(x=>x.indexOf(k)>=0);
  chk('4. en «Todos» siguen Heaven y Sueña, y está la ficha de lo devuelto', !!lt('Heaven') && /2\.000,00/.test((T[lt('Sueña')]||{}).v||'') && !!lt('Dinero devuelto'), Object.keys(T));
  chk('5. el cierre por forma de pago (el extracto) sigue con la salida en negativo', r.cierre.indexOf('Transferencia BNB -770')>=0, r.cierre);
  chk('sin errores de la página', errores.length===0, errores);
  console.log('\n'+PASS+' bien · '+FAIL+' mal'); await browser.close(); process.exit(FAIL?1:0);
})();
