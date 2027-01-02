/* 💵 LOS ERRORES DE PLATA DE LA REVISIÓN DEL 01/01/2027 (cada uno, rojo con la página de antes). Datos INVENTADOS, reloj clavado.
   1. Devolver la diferencia de una venta COBRADA DE MÁS no baja lo vendido dos veces: 2.800 pagada con 3.400 y devueltos 600 sigue en 2.800, en Contabilidad,
      Proyección, el cierre comercial, el `.gs` (`waVentaTotal_`) y el dashboard (`venta_total` de generar.py). Parcial, sin saldo negativo y anulada también.
   2. Cuadre de enero con efectivo de diciembre sin recoger: «Quién tiene el efectivo» lo dice (con y sin el diseño nuevo) y la ficha no dice «se recogió todo».
   3. «De dónde sale lo vendido»: lo devuelto va en su renglón, no como «cobrado de más».
   4. …y cuenta las MISMAS ventas que la ficha: facturada el mes anterior (`fdocT`) y «cuenta en <mes>» (`vmes`).
   5. 🎯 Metas: los escalones de otro mes se ven, y si no van con la mínima o el presupuesto escritos pregunta antes de copiarlos.
   6. «Total equipo» de la tabla = el titular, aunque alguien vendió el otro mes y este todavía no.
   7. «Comisiones si siguen así» dice con las metas de qué mes se calcula.
   Se corre:  node tests/test_rev0101_plata.js   (RAIZ=<otra copia> para probar contra la página de antes) */
const { chromium } = require('/opt/node22/lib/node_modules/playwright');
const path = require('path'), fs = require('fs'), vm = require('vm'), cp = require('child_process');
let PASS=0, FAIL=0;
const chk=(l,c,e)=>{ c?PASS++:FAIL++; console.log((c?'✓':'✗'), l, e!=null?('· '+(typeof e==='string'?e:JSON.stringify(e)).slice(0,500)):''); };
const RAIZ = process.env.RAIZ || path.resolve(__dirname, '..');
const ts = (d,h) => Date.parse(d+'T'+(h||'10:00')+':00-04:00');
let N=0;
const V = (id, vend, f, reg, tot, o, px) => { N++; return Object.assign({ id, oc:reg.slice(5,7)+'-'+(100+N), nota:String(800+N), cliente:'CLIENTE '+id.toUpperCase(), celular:'700'+(10000+N), nit:'', facturarA:'',
  fecha:f, turno:'AM', zona:'Norte', direccion:'CALLE '+N, maps:'', vendedor:vend, productos:[Object.assign({ desc:'COLCHON TITANIO ICE', medida:'160x190', codigo:'CH1221', cant:1, precio:tot }, px||{})],
  saldo:0, acuenta:0, pagado:true, metodoPago:'QR BISA '+tot+' @'+reg+' #'+(800+N), chofer:'', vehiculo:'', entregado:false, estado:'', observaciones:'', ts:ts(reg), rev:1 }, o||{}); };
const SIS = (id, obj) => ({ id, oc:'', cliente:id, fecha:'', vendedor:'', productos:[], observaciones:JSON.stringify(obj), ts:1, rev:1, estado:'' });
const DVL = bs => ({ dvl:[{ t:1, f:'2026-12-15', bs, m:'Efectivo', e:'Contabilidad' }] });
const I='Isabel Robledo', M='Maria Flores', J='Jonathan Monje', MA='Mauricio Merida';

(async()=>{
  const browser = await chromium.launch({ executablePath:'/opt/pw-browsers/chromium-1194/chrome-linux/chrome', args:['--no-sandbox'] });
  const errores=[], dlg=[];
  const abrir = async (L, ahora, flags) => {
    const ctx = await browser.newContext({ viewport:{ width:1400, height:900 }, timezoneId:'America/La_Paz', reducedMotion:'reduce' }), page = await ctx.newPage();
    page.on('pageerror', e => errores.push(e.message)); page.on('dialog', d => { dlg.push(d.message()); d.accept(); });
    await ctx.route(/^https?:\/\//, r => r.abort());
    await page.addInitScript(x => Object.assign(window, x), flags||{});
    await page.clock.setFixedTime(new Date(ahora));
    await page.goto('file://'+RAIZ+'/pedidos.html', { waitUntil:'load' }); await page.waitForTimeout(300);
    await page.evaluate(L => {
      CARGA_GEN++; clearTimeout(CARGA_TIMER); clearInterval(AUTO_TIMER); try{ clearInterval(CARGA_TIC); }catch(e){} CARGA_ESTADO='ok'; CONNECTED=true; UNLOCKED=true; try{ localStorage.removeItem(LS_PEND); }catch(e){}
      window.__srv=JSON.parse(JSON.stringify(L)); window.__env=[]; window.apiPost=()=>new Promise(()=>{}); window.W=ms=>new Promise(r=>setTimeout(r,ms));
      window.apiSave=x=>{ var q=JSON.parse(JSON.stringify(x)), i=__srv.findIndex(y=>y.id===q.id); __env.push(q); q.rev=(q.rev||0)+1; if(i>=0) __srv[i]=q; else __srv.push(q); return Promise.resolve({ ok:true, pedido:JSON.parse(JSON.stringify(q)) }); };
      window.apiList=()=>Promise.resolve({ ok:true, pedidos:JSON.parse(JSON.stringify(__srv)) });
      return refrescarEstado().then(()=>{ closeModal(); });
    }, L);
    return { ctx, page };
  };

  /* ── 1 · la devolución de una venta cobrada de más, por la pantalla ── */
  {
    const { ctx, page } = await abrir([ V('d1', I, '2026-12-10', '2026-12-08', 2800, { saldo:2800, pagado:false, metodoPago:'', entregado:true }) ], '2026-12-30T10:20:00-04:00');
    const r = await page.evaluate(async () => {
      const o={}, foto=()=>{ var q=findById('d1'); return { vt:ventaTotal(q), cob:contaCobrado(q), exc:excesoCobro(q), saldo:q.saldo, pry:proyeccionMes('2026-12').equipo.vendido, ccm:ccmDatos('2026-12').filas.filter(f=>/Isabel/.test(f.v))[0].bs }; };
      showView('conta'); showContaModal('d1'); await W(300);
      CTA_PAGO.metodo='QR'; CTA_PAGO.banco='BISA'; CTA_PAGO.comps=['aaaaaaaaaaaa1'];
      document.getElementById('cta-pago-monto').value='3400'; document.getElementById('cta-pago-nota').value='55'; document.getElementById('cta-pago-fecha').value='2026-12-10';
      ctaRegistrarPago('d1'); await W(500); o.pago=foto();
      const dev=async bs=>{ showContaModal('d1'); cdvAbrir('d1'); await W(150); CDV.comps=['fotodev1234567890']; if(bs) document.getElementById('cdv-bs').value=bs; ctaDevGuardar('d1'); await W(250); };
      await dev('200'); o.parcial=foto(); o.filaP=JSON.parse(JSON.stringify(findById('d1')));
      await dev(''); o.todo=foto(); o.fila=JSON.parse(JSON.stringify(findById('d1'))); o.toast=(document.getElementById('toast')||{}).textContent||'';
      showContaModal('d1'); await W(150); o.ficha=document.getElementById('modal-box').innerText.replace(/\s+/g,' ');
      ctaDevAnular('d1', 1); await W(250); o.anulada=foto();
      o.sin0=(()=>{ var q=JSON.parse(JSON.stringify(o.fila)); q.saldo=0; return [ventaTotal(q), q]; })();
      return o;
    });
    chk('1a. pagada con 3.400 una de 2.800: la venta vale 2.800 y sobran 600', r.pago.vt===2800 && r.pago.exc===600 && r.pago.saldo===-600, r.pago);
    chk('1b. devueltos 200: la venta sigue en 2.800, cobrado 3.200, sobran 400', r.parcial.vt===2800 && r.parcial.cob===3200 && r.parcial.exc===400, r.parcial);
    chk('1c. devueltos los 600: 2.800 en Contabilidad, en Proyección y en el cierre comercial, y ya no sobra nada', r.todo.vt===2800 && r.todo.cob===2800 && r.todo.exc===0 && r.todo.pry===2800 && r.todo.ccm===2800, r.todo);
    chk('1d. la ficha no dice «cobrada de MÁS» ni «de más»', !/cobrada de MÁS|de más/i.test(r.ficha), (r.ficha.match(/.{40}de más.{20}/i)||[''])[0]);
    chk('1e. anular la segunda vuelve a 200 devueltos (sobran 400, la venta igual)', r.anulada.vt===2800 && r.anulada.exc===400, r.anulada);
    chk('1f. con el precio ya corregido (saldo 0) la devolución baja la venta como siempre: 3.400 − 600', r.sin0[0]===2800, r.sin0[0]);
    const c={ console, Utilities:{}, PropertiesService:{ getScriptProperties:()=>({ getProperty:()=>null }) } }; vm.createContext(c); vm.runInContext(fs.readFileSync(RAIZ+'/google-apps-script.gs','utf8'), c);
    const filas=[r.filaP, r.fila, r.sin0[1]], gs=filas.map(f=>c.waVentaTotal_(f));
    chk('1g. el `.gs` da lo mismo en los tres casos', gs.join()==='2800,2800,2800', gs);
    const py=cp.spawnSync('python3', ['-c', 'import sys,json,os\nos.environ.setdefault("KOMMO_TOKEN","x")\nsys.path.insert(0,sys.argv[1])\nsys.argv=["generar.py"]\nimport generar as G\nprint("R"+json.dumps([G.venta_total(p) for p in json.load(sys.stdin)]))', RAIZ], { input:JSON.stringify(filas), encoding:'utf8', cwd:require('os').tmpdir() });
    const pv=((/R(\[.*\])/.exec(py.stdout||'')||[])[1])||'';
    chk('1h. y el dashboard (`venta_total`) también', pv && JSON.parse(pv).join()==='2800,2800,2800', pv||String(py.stderr).slice(-300));
    await ctx.close();
  }

  /* ── 2 · el efectivo de diciembre en el Cuadre de enero ── */
  const EFE=[ V('a1', I, '2026-12-20', '2026-12-18', 5950, { metodoPago:'Efectivo 5950 @2026-12-20 #1', entregado:true }), V('a2', M, '2027-01-04', '2027-01-04', 300, { metodoPago:'QR BISA 300 @2027-01-04 #2' }) ];
  const cuadre = async (L, flags) => {
    const { ctx, page } = await abrir(L, '2027-01-05T10:00:00-04:00', flags);
    await page.evaluate(() => { showView('conta'); segSet('cta-tab','cuadre'); setContaTab('cuadre'); }); await page.waitForTimeout(flags ? 1500 : 500);
    const r = await page.evaluate(async () => {
      const t=s=>{ var e=document.querySelector(s); return e ? e.textContent.replace(/\s+/g,' ') : ''; };
      const o={ caja:t('#cx-mano'), vivo:(document.querySelector('#cx-mano .c22-ht small')||{}).textContent||'', ficha:[...document.querySelectorAll('#cua-resumen .mc')].map(m=>m.textContent.replace(/\s+/g,' ')).filter(x=>/^\s*Efectivo por retirar/.test(x))[0]||'', alDia:alDiaDatos('Isabel Robledo').D.filter(d=>d.k==='ef')[0], mano:misEfectivoDatos('Isabel Robledo').tot };
      const b=document.querySelector('#cx-mano .cx-mano-ant button'); if(b){ b.click(); await W(200); o.abre=document.getElementById('modal-box').innerText.replace(/\s+/g,' ').slice(0,900); }
      return o;
    });
    await ctx.close(); return r;
  };
  {
    const r=await cuadre(EFE);
    chk('2a. «Quién tiene el efectivo» nombra a Isabel con Bs 5.950 de diciembre y no dice que se recogió todo', /Falta recoger de diciembre: Isabel Robledo Bs 5\.950/.test(r.caja) && !/Todo el efectivo cobrado ya se recogió/.test(r.caja), r.caja);
    chk('2b. la ficha dice el faltante y no «se recogió todo»', /5\.950,00 faltante de diciembre/.test(r.ficha) && !/se recogió todo/.test(r.ficha), r.ficha);
    chk('2c. tocar el nombre abre de qué cliente es', /CLIENTE A1/.test(r.abre||''), r.abre);
    const d=await cuadre(EFE, { CUA22_PRUEBA:1 });
    chk('2d. con el diseño nuevo, el subtítulo dice los Bs 5.950 de diciembre (no «todo recogido»)', /5\.950,00 de diciembre sin recoger/.test(d.vivo) && !/todo recogido/.test(d.vivo), d.vivo);
    const conE=await cuadre(EFE.concat([ V('a3', M, '2027-01-04', '2027-01-04', 700, { metodoPago:'Efectivo 700 @2027-01-04 #3' }) ]), { CUA22_PRUEBA:1 });
    chk('2e. con algo de enero también por recoger, se ven los dos', /700,00 por recoger · 1 persona · .*5\.950,00 de diciembre sin recoger/.test(conE.vivo) && /Falta recoger de diciembre/.test(conE.caja), conE.vivo);
    const ret={ id:'__ret_1__', fecha:'', cliente:'💵 RETIRO DE EFECTIVO — fila del sistema, NO BORRAR', vendedor:I, chofer:'Eduardo', acuenta:5950, zona:'FACTURADO', nota:'1', fotos:[], observaciones:'', direccion:'', ts:ts('2026-12-28'), garantia:'', productos:[], rev:1 };
    const s=await cuadre(EFE.concat([ret, V('a4', M, '2027-01-04', '2027-01-04', 100, { metodoPago:'Efectivo 100 @2027-01-04 #4' }), Object.assign({}, ret, { id:'__ret_2__', vendedor:M, acuenta:100, ts:ts('2027-01-04','16:00') })]));
    chk('2f. con todo retirado sigue diciendo lo de siempre', /Todo el efectivo cobrado ya se recogió/.test(s.caja) && /se recogió todo el efectivo del período/.test(s.ficha) && !/diciembre/.test(s.caja), [s.caja, s.ficha]);
    chk('2g. «Efectivo en tu mano» sigue siendo del mes; «Tu panel al día» ya cuenta lo de diciembre (02/01, lo decidió el dueño)', r.alDia && r.alDia.sev==='r' && r.alDia.bs===5950 && /desde el 20\/12/.test(r.alDia.s) && r.mano===0, [r.alDia, r.mano]);
  }

  /* ── 3 y 4 · de dónde sale lo vendido ── */
  {
    const L=[ V('p1', I, '2026-12-10', '2026-12-08', 2800, { metodoPago:'QR BISA 3400 @2026-12-09 #1' }, DVL(600)),                      // devuelta, saldo 0
      V('p2', I, '2026-12-11', '2026-12-08', 2600, { saldo:-400, metodoPago:'QR BISA 3000 @2026-12-09 #2' }),                              // 400 de más de verdad
      V('p3', M, '2026-12-12', '2026-12-09', 2800, { saldo:-600, metodoPago:'QR BISA 3400 @2026-12-09 #3' }, DVL(600)),                     // de más y devuelta
      V('p4', M, '2027-01-05', '2026-12-29', 1640, {}, { fdoc:'F', fdocn:'9001', fdocT:ts('2026-12-30') }),                                // facturada en diciembre
      V('p5', J, '2027-01-06', '2026-12-30', 4135, { saldo:1000, pagado:false, metodoPago:'QR BISA 3135 @2026-12-30 #5' }, { vmes:'2026-12' }), // «cuenta en diciembre»
      V('p6', J, '2027-01-07', '2026-12-30', 2000) ];
    const { ctx, page } = await abrir(L, '2027-01-02T10:00:00-04:00');
    const r = await page.evaluate(() => {
      var una=function(ym){ var G=pryPlata(ym), R=proyeccionMes(ym), g=G.equipo; return { g:g, ficha:R.equipo.vendido, n:R.equipo.n, cierra:r2(g.mes+g.antes+g.despues+g.sinF+g.faltaMes+g.faltaAntes+g.sinMonto-g.deMas-(g.dev||0)) }; };
      var d=document.createElement('div'); d.innerHTML=pryPlataHtml('2026-12'); return { dic:una('2026-12'), ene:una('2027-01'), txt:d.textContent.replace(/\s+/g,' ') };
    });
    chk('3a. «cobrado de más» = solo los 400 de verdad; los 1.200 devueltos van aparte', r.dic.g.deMas===400 && r.dic.g.dev===1200, r.dic.g);
    chk('3b. se ve el renglón «↩️ Devuelto al cliente −Bs 1.200»', /↩️ Devuelto al cliente−Bs 1\.200,00/.test(r.txt), (r.txt.match(/Cobrado de más.{0,120}/)||[''])[0]);
    chk('3c. y la cuenta cierra con lo vendido', r.dic.cierra===r.dic.g.vendido && r.ene.cierra===r.ene.g.vendido, [r.dic.cierra, r.dic.g.vendido, r.ene.cierra, r.ene.g.vendido]);
    chk('4a. diciembre: las mismas ventas que la ficha (con la facturada y la de «cuenta en diciembre»)', r.dic.g.vendido===r.dic.ficha && r.dic.g.n===r.dic.n && r.dic.n===5, [r.dic.g.vendido, r.dic.ficha, r.dic.g.n, r.dic.n]);
    chk('4b. enero: también', r.ene.g.vendido===r.ene.ficha && r.ene.g.n===r.ene.n && r.ene.n===1, [r.ene.g.vendido, r.ene.ficha, r.ene.g.n, r.ene.n]);
    await ctx.close();
  }

  /* ── 5, 6 y 7 · metas, la tabla y las comisiones, con enero sin metas ── */
  {
    const TR=[[95000,2],[105000,2.5],[120000,2.75],[150000,3]], vd={}; [I,M,J].forEach(v=>{ vd[v]=[95000,120000,TR]; }); vd[MA]=[60000,80000];
    const L=[ SIS('__metas__', { v:1, m:{ '2026-12':{ heaven:500000, suena:160000, vd } } }) ];
    for(let d=1; d<=28; d++){ const f='2026-12-'+String(d).padStart(2,'0'); if(new Date(f+'T12:00:00Z').getUTCDay()===0) continue; [I,M,J,MA].forEach((v,j)=>{ if((d+j)%2===0) L.push(V('q'+d+'x'+j, v, f, f, 1600+j*100)); }); }
    L.push(V('n1', I, '2027-01-06', '2027-01-04', 2280), V('n2', M, '2027-01-06', '2027-01-04', 4750));   // Jonathan y Mauricio, nada en enero todavía
    const { ctx, page } = await abrir(L, '2027-01-04T17:00:00-04:00', { PFC_PRUEBA:1, CCM_SIGUE_PRUEBA:1, PREG_PRUEBA:1 });
    const r = await page.evaluate(async () => {
      const o={}, R=proyeccionMes('2027-01'), A=pryAltura(R), t=document.createElement('div'); t.innerHTML='<div>'+pfcTablaHtml(R, A)+'</div>';
      o.tot=[...t.querySelectorAll('tr.pfc-tot td')].map(x=>x.textContent); o.eq=A.ant.equipo; o.filas=t.querySelectorAll('tbody tr').length-1;
      const com=document.createElement('div'); com.innerHTML=ccmSigueHtml(R, ccmSigueDatos('2027-01', null, R)); o.com=com.textContent;
      metasAbrir('2027-01'); await W(300);
      const box=()=>document.getElementById('modal-box'), poner=(v,a,b)=>{ const i=META_ED.vs.findIndex(x=>x.v===v), x=document.getElementById('mt-vd-mi-'+i), y=document.getElementById('mt-vd-pr-'+i); x.value=a; y.value=b; x.dispatchEvent(new Event('input',{bubbles:true})); };
      o.ventana=box().innerText.replace(/\s+/g,' ');
      document.getElementById('mt-in-heaven').value='520000'; poner('Isabel Robledo','110000','140000');
      const guardo=()=>{ const g=__env.filter(x=>x.id==='__metas__').pop(); return g ? JSON.parse(g.observaciones).m['2027-01'] : null; };
      const preg=()=>[...document.querySelectorAll('button')].filter(b=>/Guardar igual/.test(b.textContent) && b.offsetParent)[0];
      metasGuardar(); await W(400); const b=preg(); o.pregunta=b ? document.body.innerText.slice(document.body.innerText.indexOf('Los escalones son')).replace(/\s+/g,' ').slice(0,420) : ''; o.antes=guardo();
      if(b){ const no=[...document.querySelectorAll('button')].filter(x=>/Volver/.test(x.textContent) && x.offsetParent && x.closest('div').contains(b))[0]; if(no) no.click(); await W(300); o.trasNo=guardo(); o.sigue=document.getElementById('mt-vd-mi-'+META_ED.vs.findIndex(x=>x.v==='Isabel Robledo')).value;
        metasGuardar(); await W(400); const c=preg(); if(c) c.click(); await W(700); }
      o.despues=guardo();
      return o;
    });
    chk('5a. la ventana muestra los escalones de diciembre y que se copian', /📶 Sus escalones de diciembre: 2 % desde 95\.000/.test(r.ventana) && /También se copian sus escalones/.test(r.ventana), (r.ventana.match(/📶.{0,120}/)||[''])[0]);
    chk('5b. con otra mínima y otro presupuesto pregunta antes de guardar, nombrando solo a Isabel', /Isabel Robledo: mínima Bs 110\.000, pero cobra 2 % desde Bs 95\.000 · presupuesto Bs 140\.000, pero el 2,75 % empieza en Bs 120\.000/.test(r.pregunta) && !/Maria Flores: /.test(r.pregunta) && !r.antes, r.pregunta);
    chk('5c. «Volver» no guarda nada y deja lo escrito', r.trasNo===null && /110/.test(r.sigue||''), [r.trasNo, r.sigue]);
    chk('5d. «Guardar igual» guarda', r.despues && r.despues.heaven===520000 && r.despues.vd['Isabel Robledo'][0]===110000 && r.despues.vd['Isabel Robledo'][2].length===4, r.despues);
    chk('6a. hay quien vendió en diciembre y no en enero (2 filas de 4 vendedores)', r.filas===2 && r.eq.n>0, [r.filas, r.eq.n]);
    const bs=Math.round(r.eq.bs).toLocaleString('es-BO');
    chk('6b. el total compara contra el equipo ENTERO de diciembre en Bs, ventas y unidades', r.tot[5].indexOf(bs+' → ')>=0 && r.tot[6].indexOf(r.eq.n+' → 2')>=0 && r.tot[7].indexOf(r.eq.u+' → 2')>=0, [bs, r.eq.n, r.eq.u, r.tot]);
    chk('7a. las comisiones dicen que van con las metas de diciembre', /Con las metas de diciembre como sugerencia: las de enero todavía no están guardadas/.test(r.com), r.com.slice(0,200));
    /* con las metas ya guardadas no dice nada ni pregunta */
    const s = await page.evaluate(async () => { const R=proyeccionMes('2027-01'), d=document.createElement('div'); d.innerHTML=ccmSigueHtml(R, ccmSigueDatos('2027-01', null, R)); metasAbrir('2027-01'); await W(300); const o={ com:d.textContent, v:document.getElementById('modal-box').innerText }, n=__env.length; metasGuardar(); await W(600); o.guardo=__env.length>n; return o; });
    chk('7b. …y con las de enero guardadas no dicen nada, ni la ventana de Metas pregunta', /Comisiones de enero/.test(s.com) && !/sugerencia/.test(s.com) && !/Sus escalones de/.test(s.v) && s.guardo, [s.guardo]);
    await ctx.close();
  }
  chk('ningún error de JavaScript', errores.length===0, errores.slice(0,4));
  await browser.close();
  console.log('\n'+PASS+' bien · '+FAIL+' mal');
  process.exit(FAIL?1:0);
})().catch(e=>{ console.log('✗ se cortó', e.message); process.exit(1); });
