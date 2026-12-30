/* 🗓️ (30/12, dueño: «eduardo NO NECESITA FECHA si entra con clave. sale sin fecha, EL DEFINE FECHA») La proforma sin «Vale hasta». Datos inventados. */
const { chromium } = require('/opt/node22/lib/node_modules/playwright');
const path = require('path');
const fs = require('fs');
let PASS=0, FAIL=0;
const chk=(l,c,e)=>{ c?PASS++:FAIL++; console.log((c?'✓':'✗'), l, e!=null?('· '+(typeof e==='string'?e:JSON.stringify(e)).slice(0,500)):''); };
const PEDIDOS = process.env.PEDIDOS || path.resolve(__dirname, '..', 'pedidos.html');
const HOY = '2026-11-14T10:00:00-04:00';
const CAPT = process.env.CAPTURAS ? '/tmp' : '';

function PREPARAR(){
  var c=document.getElementById('conn-form'); if(c) c.style.display='none';
  CONNECTED=true; UNLOCKED=false; SERVER_VER='2026-11-14-a';
  CARGA_GEN++; CARGA_ESTADO='ok'; ULTIMO_REFRESCO=Date.now(); ULTIMO_ERROR='';
  try{ clearTimeout(CARGA_TIMER); clearInterval(CARGA_TIC); }catch(e){}
  if(typeof AUTO_TIMER!=='undefined' && AUTO_TIMER) clearInterval(AUTO_TIMER);
  loadFromServer=function(){};
  try{ localStorage.removeItem(LS_PEND); localStorage.removeItem('me_cot_cola'); localStorage.removeItem('me_cot_srv'); }catch(e){}
  window._L=[];
  apiList=function(){ return Promise.resolve({ ok:true, pedidos:JSON.parse(JSON.stringify(window._L)) }); };
  window._saves=[];
  apiSave=function(r){ var g=JSON.parse(JSON.stringify(r)); window._saves.push(g); window._L=window._L.filter(function(x){ return x.id!==g.id; }).concat([g]); return Promise.resolve({ ok:true, pedido:g }); };
  /* El servidor de mentira de las cotizaciones: `_modo` = 'ok' | 'red' (sin red) | 'firme' (un «no») | 'espera' (no contesta hasta `_libera()`) */
  window._calls=[]; window._modo='ok'; window._srv={}; window._n=13; window._esperan=[];
  window._resp=function(p){
    if(p.action==='cotGuardar'){ var c=Object.assign({}, window._srv[p.cot.id]||{ estado:'abierta', llamadas:[], bot:'', rev:0 }, p.cot);
      if(!c.num) c.num='COT 11-0'+(++window._n); c.rev=(Number(c.rev)||0)+1; if(!c.dia) c.dia=isoDeTsBolivia(c.ts); delete c._pend; window._srv[c.id]=c; return { ok:true, cot:JSON.parse(JSON.stringify(c)) }; }
    if(p.action==='cotMarcar'){ var d=window._srv[p.id]; if(!d) return { ok:false, error:'no_esta' };
      if(p.estado) d.estado=p.estado; if(p.motivo!=null) d.motivo=p.motivo; if(p.pedido!=null) d.pedido=p.pedido; if(p.prox) d.prox=p.prox;
      if(p.llamada && !(d.llamadas||[]).some(function(l){ return l.t===p.llamada.t; })) d.llamadas=(d.llamadas||[]).concat([p.llamada]);
      return { ok:true, cot:JSON.parse(JSON.stringify(d)) }; }
    if(p.action==='cotLeer') return { ok:true, cots:Object.keys(window._srv).map(function(k){ return JSON.parse(JSON.stringify(window._srv[k])); }) };
    if(p.action==='list') return { ok:true, pedidos:JSON.parse(JSON.stringify(window._L)) };
    return { ok:true };
  };
  apiPost=function(p){
    var q=JSON.parse(JSON.stringify(p)); window._calls.push(q);
    if(p.action==='list') return Promise.resolve(window._resp(q));
    if(window._modo==='red') return Promise.reject(new Error('sin_red'));
    if(window._modo==='firme') return Promise.resolve({ ok:false, error:'productos', motivo:'el producto 1 no tiene nombre' });   // un «no» firme del .gs (§9a: los demás se reintentan)
    if(window._modo==='espera') return new Promise(function(res){ window._esperan.push(function(){ res(window._resp(q)); }); });
    return Promise.resolve(window._resp(q));
  };
  window._libera=function(){ var L=window._esperan; window._esperan=[]; L.forEach(function(f){ f(); }); };
  window._cot=function(){ return window._calls.filter(function(c){ return /^cot/.test(c.action); }); };
  window._esperar=function(ms){ return new Promise(function(r){ setTimeout(r, ms); }); };
  window._toast=function(){ return (document.getElementById('toast')||{}).textContent||''; };
  window._vis=function(id){ var e=document.getElementById(id); return !!e && e.offsetParent!==null; };
  window._mallToques=[]; window.mallCotHecha=function(c){ window._mallToques.push(['fin', { r:'anoto', ref:c && c.id }]); };   /* el gancho del mall (252) que llama la cotización */
  window._copiado=''; copyText=function(t){ window._copiado=String(t); };
  window._bajados=[]; downloadBlob=function(b, nombre){ window._bajados.push(nombre); };
  window._abiertos=[]; window.open=function(u){ window._abiertos.push(String(u)); return null; };
  /* Llena el formulario en 🧾 (ya abierto) */
  window._llenar=function(o){
    o=o||{};
    var s=function(id, v){ var e=document.getElementById(id); e.value=v; e.dispatchEvent(new Event('input',{bubbles:true})); };
    s('f-vendedor', o.vend||'Carola Chavez'); s('f-cliente', o.cli!=null?o.cli:'ANA PRUEBA'); s('f-celular', o.cel!=null?o.cel:'70012345');
    var box=document.getElementById('f-productos'); box.innerHTML='';
    (o.prods||[['COLCHON TITANIO LATEX','160x190','',1,'3500'],['ALMOHADA','50x70','',2,'150']]).forEach(function(x){ addProdRow(x[0], x[1], x[2], x[3], ''); var pe=box.lastElementChild.querySelector('.prod-precio'); pe.value=x[4]; pe.dispatchEvent(new Event('input',{bubbles:true})); });
    refreshDelButtons(); pintarTotalProds();
  };
}

(async () => {
  const browser = await chromium.launch({ executablePath:'/opt/pw-browsers/chromium-1194/chrome-linux/chrome', args:['--no-sandbox'] });
  const errores=[];
  async function abrir(w, h, init){
    const ctx = await browser.newContext({ viewport:{ width:w||1440, height:h||950 }, timezoneId:'America/La_Paz' });
    await ctx.route(/^https?:\/\//, r=>r.abort());
    if(init) await ctx.addInitScript(init);
    const page = await ctx.newPage(); page.on('pageerror', e=>errores.push(e.message)); page.on('dialog', d=>d.accept());
    await page.clock.setFixedTime(new Date(HOY));
    await page.goto('file://' + PEDIDOS, { waitUntil:'load' }); await page.waitForTimeout(350);
    await page.evaluate(PREPARAR);
    page._ctx=ctx; return page;
  }
  const ev=(page, f, a)=>page.evaluate(f, a).catch(e=>({ __err:String((e&&e.message)||e).slice(0,300) }));


  const FOTO=process.env.FOTO||'';
  let page=await abrir(1440, 950, ()=>{ window.COT_PRUEBA=1; window.FOTO_PRUEBA=1; }), r;
  await ev(page, () => { SERVER_VER='2026-12-30-b'; UNLOCKED=false; showView('form'); resetForm(); cotEmpezar(); _llenar({}); cotFormPintar(); });
  r=await ev(page, () => ({ v:document.getElementById('f-cot-vence').value, rq:document.getElementById('f-cot-vence-req').textContent, b:document.getElementById('f-cot-vence-bt').innerText }));
  chk('1. una vendedora, igual que siempre: con fecha, obligatoria y sin el botón «Sin fecha»', /^\d{4}-/.test(r.v) && r.rq==='*' && !/Sin fecha/.test(r.b), r);
  r=await ev(page, async () => { document.getElementById('f-cot-vence').value=''; submitPedido(); await _esperar(80); return [_cot().length, _toast()]; });
  chk('2. la vendedora no puede guardarla sin fecha', r[0]===0 && /hasta cuándo vale/.test(r[1]), r);
  r=await ev(page, () => { document.getElementById('f-cot-vence').value=''; cotFormPintar(); UNLOCKED=true; cotFormPintar(); return { v:document.getElementById('f-cot-vence').value, rq:document.getElementById('f-cot-vence-req').textContent, b:document.getElementById('f-cot-vence-bt').innerText.replace(/\s+/g,' '), on:(document.querySelector('#f-cot-vence-bt .on')||{}).textContent, paso:fxPasosEstado()[2] }; });
  chk('3. al poner la contraseña, la fecha que se había puesto sola se va: opcional, «Sin fecha» marcado y listo para guardar', r.v==='' && r.rq==='(opcional)' && r.on==='Sin fecha' && /sale sin fecha/.test(r.b) && r.paso===true, r);
  r=await ev(page, async () => { _llenar({ vend:'Eduardo Añez' }); cotFormPintar(); submitPedido(); await _esperar(250); const c=_cot()[0]; return { n:_cot().length, vence:c && c.cot.vence, sv:c && c.cot.sinVence, txt:cotTexto(COT.ultima), h:document.getElementById('cotv-canvas').height, est:cotEstado(COT.ultima) }; });
  chk('4. se guarda sin fecha y lo pide así al servidor', r.n===1 && r.vence==='' && r.sv===1 && r.est==='abierta', r);
  chk('5. el texto para WhatsApp no dice «Vale hasta» ni un día de entrega, ni deja un renglón suelto', !/Vale hasta|Entrega desde|\d\/\d|null|undefined/.test(r.txt) && /se coordina al confirmar/.test(r.txt) && /Precios en bolivianos/.test(r.txt) && !/respondé/.test(r.txt), r.txt);
  if(FOTO){ const d=await page.evaluate(()=>document.getElementById('cotv-canvas').toDataURL('image/png')); require('fs').writeFileSync(FOTO+'-img.png', Buffer.from(d.split(',')[1],'base64')); }
  const h0=r.h;
  r=await ev(page, () => { closeModal(); COT.filtro='mis'; COT.vend=''; return cotVerImagen ? (cotTodas().map(function(c){ return cotEstado(c); }).join()) : ''; });
  chk('6. nunca queda «vencida»', r==='abierta', r);
  r=await ev(page, async () => { closeModal(); _calls=[]; resetForm(); cotEmpezar(); _llenar({ vend:'Eduardo Añez' }); const e=document.getElementById('f-cot-vence'); const vac=e.value; e.value='2027-02-15'; e.dispatchEvent(new Event('change',{bubbles:true})); cotFormPintar(); const q=e.value; submitPedido(); await _esperar(250); return { vac, q, v:_cot()[0].cot.vence, sv:_cot()[0].cot.sinVence, txt:/Vale hasta el lunes 15\/02/.test(cotTexto(COT.ultima)), h:document.getElementById('cotv-canvas').height }; });
  chk('7. si él pone una fecha, vale esa (también después de fin de mes) y sale en la imagen', r.vac==='' && r.q==='2027-02-15' && r.v==='2027-02-15' && !r.sv && r.txt && r.h-h0===84, r);
  r=await ev(page, () => { closeModal(); resetForm(); cotEmpezar(); SERVER_VER='2026-12-30-a'; cotFormPintar(); const a=document.getElementById('f-cot-vence').value; SERVER_VER='2026-12-30-b'; return a; });
  chk('8. con el servidor de antes sigue pidiendo fecha (ese le inventaba una)', /^\d{4}-/.test(r), r);
  r=await ev(page, () => { cotFormPintar(); const f=document.getElementById('f-cot-vence'), a=fcliVig(); f.value='2027-01-07'; const b=fcliVig(); UNLOCKED=false; const c=fcliVig(); UNLOCKED=true; return [a,b,c]; });
  chk('9. la ficha dice SIEMPRE la fecha del formulario, con o sin la contraseña; sin fecha, nada', r[0]==='' && r[1]==='7 de enero de 2027' && r[2]===r[1], r);
  r=await ev(page, async () => { window.LISTA_PRUEBA=1; const lp=lpVa; lpVa=()=>true; UNLOCKED=false; const f=document.getElementById('f-cot-vence'); f.value='2027-01-07'; f.dispatchEvent(new Event('change',{bubbles:true})); const o=[f.value, _toast(), fcliVig()]; UNLOCKED=true; f.value='2027-01-07'; f.dispatchEvent(new Event('change',{bubbles:true})); o.push(f.value, fcliVig()); lpVa=lp; return o; });
  chk('9b. sin la contraseña no se puede pasar de fin de mes, y se dice; con ella, sí', r[0]==='2026-11-30' && /contraseña de Administración/.test(r[1]) && r[2]==='30 de noviembre de 2026' && r[3]==='2027-01-07' && r[4]==='7 de enero de 2027', r);
  if(FOTO){ const d2=await page.evaluate(()=>{ const c=document.createElement('canvas'); cotImagenDibujar(COT.ultima, c); return c.toDataURL('image/png'); }); require('fs').writeFileSync(FOTO+'-img2.png', Buffer.from(d2.split(',')[1],'base64')); }
  if(FOTO){ await ev(page, () => { document.getElementById('f-cot-vence').value=''; cotFormPintar(); _llenar({ vend:'Eduardo Añez' }); cotFormPintar(); }); await page.waitForTimeout(300); await page.locator('#wrap-cot').screenshot({ path:FOTO+'-form.png' }); }
  r=await ev(page, async () => { closeModal(); _calls=[]; saldoVeredictoFila=function(){ return { tipo:'hay', desde:'2026-11-17' }; }; const o=[];
    for(const li of [true,false]){ UNLOCKED=li; resetForm(); cotEmpezar(); _llenar(li ? { vend:'Eduardo Añez' } : {}); submitPedido(); await _esperar(250); o.push(_cot()[_cot().length-1].cot.entregaDesde); closeModal(); }
    UNLOCKED=true; o.push(cotTexto(Object.assign({}, COT.ultima, { entregaDesde:'2026-11-17' }))); return o; });
  chk('11. nadie manda un día de entrega, y una de antes que lo tenía tampoco lo muestra', r[0]==='' && r[1]==='' && !/17\/11/.test(r[2]), r);
  chk('10. sin errores', !errores.length, errores);
  console.log(PASS+' bien · '+FAIL+' mal'); await browser.close(); process.exit(FAIL?1:0);
})();
