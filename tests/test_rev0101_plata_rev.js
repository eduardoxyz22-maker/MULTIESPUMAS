/* 💵 REVISIÓN de los arreglos de plata del 01/01/2027 (tests/test_rev0101_plata.js). Datos INVENTADOS, reloj clavado.
   Una venta cobrada de más a la que se le devolvió la diferencia: el Excel de Ventas tiene que seguir cerrando (TOTAL COBRADO + SALDO = TOTAL VENTA),
   y «Guardar precios y montos» sin tocar nada no mueve lo vendido.
   Se corre:  node tests/test_rev0101_plata_rev.js   (RAIZ=<otra copia> para probar contra la página de antes) */
const { chromium } = require('/opt/node22/lib/node_modules/playwright');
const path=require('path'); const RAIZ=process.env.RAIZ || path.resolve(__dirname, '..');
let PASS=0, FAIL=0; const chk=(l,c,e)=>{ c?PASS++:FAIL++; console.log((c?'✓':'✗'), l, e!=null?('· '+JSON.stringify(e).slice(0,400)):''); };
const ts=(d,h)=>Date.parse(d+'T'+(h||'10:00')+':00-04:00');
let N=0;
const V=(id,vend,f,reg,tot,o,px)=>{ N++; return Object.assign({ id, oc:reg.slice(5,7)+'-'+(100+N), nota:String(800+N), cliente:'CLIENTE '+id.toUpperCase(), celular:'700'+(10000+N), nit:'', facturarA:'',
  fecha:f, turno:'AM', zona:'Norte', direccion:'CALLE '+N, maps:'', vendedor:vend, productos:[Object.assign({ desc:'COLCHON TITANIO ICE', medida:'160x190', codigo:'CH1221', cant:1, precio:tot }, px||{})],
  saldo:0, acuenta:0, pagado:true, metodoPago:'QR BISA '+tot+' @'+reg+' #'+(800+N), chofer:'', vehiculo:'', entregado:false, estado:'', observaciones:'', ts:ts(reg), rev:1 }, o||{}); };
const DVL=bs=>({ dvl:[{ t:1, f:'2026-12-15', bs, m:'Efectivo', e:'Contabilidad' }] });
const I='Isabel Robledo';
(async()=>{
  const browser=await chromium.launch({ executablePath:'/opt/pw-browsers/chromium-1194/chrome-linux/chrome', args:['--no-sandbox'] });
  const ctx=await browser.newContext({ viewport:{ width:1400, height:900 }, timezoneId:'America/La_Paz', reducedMotion:'reduce' }), page=await ctx.newPage();
  const errs=[], dlg=[]; page.on('pageerror', e=>errs.push(e.message)); page.on('dialog', d=>{ dlg.push(d.message().slice(0,200)); d.accept(); });
  await ctx.route(/^https?:\/\//, r=>r.abort());
  await page.clock.setFixedTime(new Date('2026-12-30T10:20:00-04:00'));
  await page.goto('file://'+RAIZ+'/pedidos.html', { waitUntil:'load' }); await page.waitForTimeout(300);
  const L=[ V('a', I, '2026-12-10','2026-12-08', 2800, { saldo:-600, metodoPago:'QR BISA 3400 @2026-12-10 #55 %aaaaaaaaaaaa1', entregado:true }, DVL(600)),     // de más y devuelta entera
            V('b', I, '2026-12-10','2026-12-08', 2800, { saldo:-600, metodoPago:'QR BISA 3400 @2026-12-10 #56 %aaaaaaaaaaaa2', entregado:true }, DVL(200)),     // devuelta en parte
            V('c', I, '2026-12-10','2026-12-08', 2800, { saldo:-600, metodoPago:'QR BISA 3400 @2026-12-10 #57 %aaaaaaaaaaaa3', entregado:true }),               // de más, sin devolver
            V('d', I, '2026-12-10','2026-12-08', 2800, { saldo:0, metodoPago:'QR BISA 3400 @2026-12-10 #58 %aaaaaaaaaaaa4', entregado:true }, DVL(600)),        // precio bajado y devuelta
            V('e', I, '2026-12-10','2026-12-08', 2800, { saldo:1000, pagado:false, metodoPago:'QR BISA 1800 @2026-12-10 #59 %aaaaaaaaaaaa5', entregado:true }) ]; // debe 1.000
  const r=await page.evaluate(async L=>{
    CARGA_GEN++; clearTimeout(CARGA_TIMER); clearInterval(AUTO_TIMER); try{ clearInterval(CARGA_TIC); }catch(e){} CARGA_ESTADO='ok'; CONNECTED=true; UNLOCKED=true; try{ localStorage.removeItem(LS_PEND); }catch(e){}
    window.__srv=JSON.parse(JSON.stringify(L)); window.apiPost=()=>new Promise(()=>{}); window.W=ms=>new Promise(r=>setTimeout(r,ms));
    window.apiSave=x=>{ var q=JSON.parse(JSON.stringify(x)), i=__srv.findIndex(y=>y.id===q.id); q.rev=(q.rev||0)+1; if(i>=0) __srv[i]=q; else __srv.push(q); return Promise.resolve({ ok:true, pedido:JSON.parse(JSON.stringify(q)) }); };
    window.apiList=()=>Promise.resolve({ ok:true, pedidos:JSON.parse(JSON.stringify(__srv)) });
    await refrescarEstado(); closeModal();
    const o={}, foto=id=>{ var q=findById(id); return { vt:ventaTotal(q), cob:contaCobrado(q), exc:excesoCobro(q), saldo:q.saldo }; };
    showView('conta'); await W(200);
    var cap=null, bx=window.buildXlsx, db=window.downloadBlob; window.buildXlsx=function(h){ cap=h; return new Blob(['x']); }; window.downloadBlob=function(){};
    exportConta(); await W(100); window.buildXlsx=bx; window.downloadBlob=db;
    var H=cap[0].matrix[0].map(c=>c.v), iC=H.indexOf('TOTAL COBRADO (Bs)'), iS=H.indexOf('SALDO (Bs)'), iT=H.indexOf('TOTAL VENTA (Bs)'), iN=H.indexOf('N° NOTA DE VENTA');
    o.xl={}; cap[0].matrix.slice(1).forEach(r=>{ if(r[iC] && r[iC].v!=null) o.xl[r[iN]]=[r[iC].v, r[iS].v, r[iT].v]; });
    o.antes={ a:foto('a'), b:foto('b') };
    for(const id of ['a','b']){ showContaModal(id); await W(200); ctaGuardarMontos(id); await W(400); }
    o.desp={ a:foto('a'), b:foto('b') };
    return o;
  }, L);
  const X=r.xl, cierra=k=>X[k] && Math.abs(X[k][0]+X[k][1]-X[k][2])<0.005;
  chk('1a. devuelta entera: COBRADO 2.800 + SALDO 0 = TOTAL 2.800', cierra('801') && X['801'][1]===0 && X['801'][2]===2800, X['801']);
  chk('1b. devuelta en parte: 3.200 − 400 = 2.800', cierra('802') && X['802'][1]===-400, X['802']);
  chk('1c. de más sin devolver: el saldo de siempre (−600)', cierra('803') && X['803'][1]===-600 && X['803'][2]===2800, X['803']);
  chk('1d. precio bajado (saldo 0) y devuelta: saldo 0', cierra('804') && X['804'][1]===0 && X['804'][2]===2800, X['804']);
  chk('1e. la que debe: saldo 1.000, como siempre', cierra('805') && X['805'][1]===1000, X['805']);
  chk('2. «Guardar precios y montos» sin tocar nada deja lo vendido y lo que sobra como estaban', JSON.stringify(r.antes)===JSON.stringify(r.desp) && r.desp.a.vt===2800 && r.desp.a.exc===0 && r.desp.b.exc===400, r.desp);
  chk('ningún error de JavaScript', !errs.length, errs);
  console.log('\n'+PASS+' bien · '+FAIL+' mal');
  await browser.close(); process.exit(FAIL ? 1 : 0);
})();
