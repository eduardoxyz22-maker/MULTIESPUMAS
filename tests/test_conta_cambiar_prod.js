/* ✏️ CAMBIAR PRODUCTOS AHÍ MISMO EN CONTABILIDAD (04/12; dueño: «¿por qué manda a Pedidos a editar? por error podrían mover la entrega…
   ¿no hay manera de editar ahí mismo precio y producto?» y «sale que ya está pagado… debería salir para poner la clave para forzar»).
   «Corregir precios y montos» edita producto, medida, código, cantidad y precio; ✕ saca, ＋ agrega; la entrega no se toca; con pagos
   registrados, cambiar productos pide la contraseña del candado. Banco de pruebas de test_rev6_plata_form.js (el .gs real).
   Reloj clavado en el 16/09/2026. Solo datos sintéticos. */
const { chromium } = require('/opt/node22/lib/node_modules/playwright');
const fs = require('fs'), vm = require('vm'), path = require('path');
let PASS=0, FAIL=0;
const chk=(l,c,e)=>{ c?PASS++:FAIL++; console.log((c?'✓':'✗'), l, e!=null?('· '+(typeof e==='string'?e:JSON.stringify(e)).slice(0,400)):''); };
const J = (o) => JSON.stringify(o);
const GS = process.env.GS || path.resolve('google-apps-script.gs');
const PEDIDOS = process.env.PEDIDOS || path.resolve('pedidos.html');
const RELOJ = '2026-09-16T10:00:00-04:00';           // miércoles, 10 de la mañana en Bolivia
const HOY = '2026-09-16', DIA_X = '2026-09-10', DIA_Q = '2026-09-14';
const TS = (d, h) => Date.parse(d + 'T' + (h||'10:00') + ':00-04:00');

/* ── El servidor: el .gs real con un Google de mentira (igual que test_rev5_pedidos.js) ── */
function hacerPlanilla(filas){
  const datos = filas.map(f => f.slice());
  return {
    _datos: datos,
    getLastRow: () => datos.length, getLastColumn: () => (datos[0]||[]).length,
    getDataRange: () => ({ getValues: () => datos.map(f => f.slice()) }),
    setFrozenRows: () => {}, appendRow: (r) => { datos.push(r.slice()); }, deleteRow: (n) => { datos.splice(n-1, 1); },
    getRange: (fila, col, nFilas, nCols) => ({
      getValue: () => (datos[fila-1]||[])[col-1],
      setValue: (v) => { if(!datos[fila-1]) datos[fila-1]=[]; datos[fila-1][col-1]=v; },
      getValues: () => { const out=[]; for(let i=0;i<(nFilas||1);i++){ const f=datos[fila-1+i]||[], r=[]; for(let j=0;j<(nCols||1);j++) r.push(f[col-1+j]); out.push(r); } return out; },
      setValues: (v) => { for(let i=0;i<v.length;i++) datos[fila-1+i]=v[i].slice(); },
      setFontWeight: () => {}
    })
  };
}
function servidor(){
  const HDR = ['id','Fecha','N° OC','Vendedor','Cliente','Productos','Celular','Turno','Zona','Dirección','Link Maps','Pagado','Saldo (Bs)','ts',
    '_productos_json','Método pago','Observaciones','Estado stock','Entregado','Vehículo','Chofer','Garantía (a nombre de)','Nota de venta',
    'A cuenta (Bs)','Facturar a','NIT','N° del día','Verificado','Fotos entrega','Revisión'];
  const sh = hacerPlanilla([HDR]), shR = hacerPlanilla([]), props = {};
  const cache = { _m:{}, get(k){ return Object.prototype.hasOwnProperty.call(this._m,k)?this._m[k]:null; }, put(k,v){ this._m[k]=String(v); }, putAll(o){ for(const k in o) this._m[k]=String(o[k]); }, remove(k){ delete this._m[k]; }, removeAll(){} };
  const ctx = {
    console, Date,
    SpreadsheetApp: { getActiveSpreadsheet: () => ({ getSheetByName: (n) => n==='Rechazos' ? shR : sh, insertSheet: (n) => n==='Rechazos' ? shR : sh }) },
    PropertiesService: { getScriptProperties: () => ({ getProperty:(k)=>props[k]!=null?props[k]:null, setProperty:(k,v)=>{ props[k]=v; },
      deleteProperty:(k)=>{ delete props[k]; }, setProperties:(o)=>{ Object.assign(props,o); } }) },
    UrlFetchApp: { fetch: () => ({ getResponseCode: () => 404, getContentText: () => '{}' }) },
    LockService: { getScriptLock: () => ({ waitLock(){}, releaseLock(){}, tryLock(){ return true; } }) },
    CacheService: { getScriptCache: () => cache },
    ContentService: { MimeType:{JSON:'json'}, createTextOutput: (t) => ({ _t:t, setMimeType(){ return this; } }) },
    DriveApp: { getFoldersByName: () => ({ hasNext:()=>false }), createFolder: () => ({ getId:()=>'f' }), getFileById: () => { throw new Error('no'); } },
    Utilities: { formatDate: (d)=>String(d), base64Decode: () => [], newBlob: () => ({}) },
    Session: { getScriptTimeZone: () => 'America/La_Paz', getTemporaryActiveUserKey: () => 'ABCDEFGH' },
    ScriptApp: { newTrigger: () => ({ timeBased: () => ({ after: () => ({ create: () => ({}) }), everyMinutes: () => ({ create: () => ({}) }), everyDays: () => ({ atHour: () => ({ create: () => ({}) }) }) }) }),
                 getProjectTriggers: () => [], deleteTrigger: () => {} }
  };
  ctx.globalThis = ctx; vm.createContext(ctx);
  vm.runInContext(fs.readFileSync(GS,'utf8'), ctx);
  const post = (bodyTxt) => ctx.doPost({ postData:{ contents: bodyTxt }, parameter:{} })._t;
  const fila = (id) => { const r = sh._datos.find(f => f[0]===id); return r ? ctx.rowToRec_(r) : null; };
  const guardar = (rec) => JSON.parse(post(JSON.stringify({ action:'save', pedido:rec })));
  return { ctx, sh, post, fila, guardar };
}
/* Una venta sintética de Bs 3.000, cargada el 10/09 (el día X), con entrega el viernes 18/09. */
const pedido = (o) => Object.assign({
  fecha:'2026-09-18', oc:'', vendedor:'Mirian Salazar', cliente:'CLIENTE', celular:'70000000', turno:'AM', zona:'Norte',
  direccion:'Calle 1', maps:'', pagado:false, saldo:3000, ts:TS(DIA_X), metodoPago:'', observaciones:'', estado:'',
  entregado:false, vehiculo:'', chofer:'', garantia:'', nota:'1001', acuenta:0, facturarA:'', nit:'', nroDia:1, verificado:false, fotos:[],
  productos:[{desc:'TITANIO LATEX', medida:'140x190', codigo:'CH1129', cant:1, precio:3000}], rev:0
}, o);

/* Lo que corre ANTES que el panel, en cada carga. */
function INIT(){
  window.__ctl = { log: [] };
  window.esperar = function(ms){ return new Promise(function(r){ setTimeout(r, ms||0); }); };
  window.quieto = async function(max){ max=max||200; for(var i=0;i<max;i++){ await esperar(50); if(typeof SAVE_EN_VUELO==='undefined' || (!Object.keys(SAVE_EN_VUELO).length && !Object.keys(SAVE_EN_ESPERA).length)) break; } await esperar(80); };
  window.fetch = function(url, o){
    var body = (o && o.body) || '{}';
    var P = {}; try { P = JSON.parse(body); } catch(e) {}
    window.__ctl.log.push({ act: P.action || 'save', id: String((P.pedido && P.pedido.id) || P.id || '') });
    return window.__gs(body).then(function(t){ return { ok:true, status:200, json:function(){ return Promise.resolve(JSON.parse(t)); }, text:function(){ return Promise.resolve(t); } }; });
  };
}
/* Ayudas que viven en la página (se instalan después de cargarla). */
function AYUDAS(){
  window.abrirEd = async function(id){
    window._toasts=[]; window.__ctl.log=[];
    showView('mis'); await esperar(150);
    editPedido(id); await esperar(250);
    return { cobrado:document.getElementById('f-cobrado').value, acuenta:document.getElementById('f-acuenta').value,
             saldo:document.getElementById('f-saldo').value, pagado:segVal('f-pagado'), metodo:segVal('f-metodo'), mixto:MIXTO };
  };
  window.tocarSi = async function(){ document.querySelector('#f-pagado button[data-val="SI"]').click(); await esperar(40); return document.getElementById('f-cobrado').value; };
  window.elegirMetodo = function(m, b){ segSet('f-metodo', m); updateBancoVisibility(); if(b) segSet('f-banco', b); };
  window.gato = function(){ var b=document.getElementById('modal-box'); return !!(b && /Falta el comprobante/.test(b.textContent||'')); };
  window.guardarEd = async function(){
    submitPedido(); await esperar(700); await quieto();
    var o={ enForm:document.getElementById('view-form').classList.contains('active'),
            guardados:window.__ctl.log.filter(function(x){ return x.act==='save'; }).length,
            rojos:window._toasts.filter(function(t){ return /^err/.test(t); }),
            verdes:window._toasts.filter(function(t){ return /^ok/.test(t); }), gato:gato() };
    try{ closeModal(); }catch(e){}
    return o;
  };
  /* La plata de una venta como la ven Contabilidad (ficha, «Ya ingresó», lo que falta) y el Cuadre. */
  window.plata = function(id){
    var p=findById(id); if(!p) return null;
    return { mp:p.metodoPago, acuenta:Number(p.acuenta)||0, saldo:Number(p.saldo)||0, pagado:!!p.pagado,
             total:ventaTotal(p), cobrado:contaCobrado(p), falta:contaFaltaCobrar(p), exceso:excesoCobro(p),
             pagos:contaPagos(p).map(function(c){ return [c.anticipo?'ant':(esEnvio(c)?'env':'cobro'), cobroMetodoTxt(c), Number(c.monto)||0, c.fecha||'', limpiaNota(c.nota), compsArr(c.comps!=null?c.comps:c.comp)]; }) };
  };
  window.cuadreDia = function(fecha, id){
    segSet('cua-mode','dia'); document.getElementById('cua-dia').value=fecha;
    var v=document.getElementById('cua-vendedor'); if(v) v.value='';
    return cuadrePagos().filter(function(x){ return x.p.id===id; }).map(function(x){ return [x.metodo+(x.banco?(' '+x.banco):''), x.monto]; });
  };
  window.excelFila = async function(cliente){
    window.__XLSX=null;
    buildXlsx=function(sheets){ window.__XLSX=JSON.parse(JSON.stringify(sheets)); return new Uint8Array([1]); };
    downloadBlob=function(){};
    showView('conta'); await esperar(120);
    segSet('cta-tab','ventas'); setContaTab('ventas');
    segSet('cta-mode','mes'); document.getElementById('cta-mes').value=HOY_MES; setContaModo('mes');
    var s=document.getElementById('cta-search'); if(s) s.value='';
    exportConta();
    if(!window.__XLSX) return null;
    var m=window.__XLSX[0].matrix, h=m[0].map(function(c){ return c&&c.v; }), v=function(x){ return (x&&typeof x==='object')?x.v:x; };
    var iCl=h.indexOf('CLIENTE');
    for(var i=1;i<m.length;i++){ if(v(m[i][iCl])===cliente){
      return { cobrado:Number(v(m[i][h.indexOf('TOTAL COBRADO (Bs)')]))||0, saldo:Number(v(m[i][h.indexOf('SALDO (Bs)')]))||0,
               total:Number(v(m[i][h.indexOf('TOTAL VENTA (Bs)')]))||0, pagado:String(v(m[i][h.indexOf('PAGADO')])||''),
               pagos:String(v(m[i][h.indexOf('PAGOS (fecha · método · monto · nota)')])||'') };
    } }
    return null;
  };
}

(async () => {
  const browser = await chromium.launch({ executablePath:'/opt/pw-browsers/chromium-1194/chrome-linux/chrome', args:['--no-sandbox'] });
  const errores = [];
  let contextos = [];
  const abrir = async (S) => {
    const context = await browser.newContext({ viewport:{width:1300,height:900}, timezoneId:'America/La_Paz' });
    contextos.push(context);
    await context.exposeFunction('__gs', (body) => S.post(body));
    await context.addInitScript(INIT);
    await context.route(/^https?:/, r => r.abort());
    const page = await context.newPage();
    page.__dialogos = []; page.__respuestas = [];
    page.on('pageerror', e => errores.push(e.message));
    page.on('dialog', d => { page.__dialogos.push(d.message()); const si = page.__respuestas.length ? page.__respuestas.shift() : true; if (typeof si==='string') d.accept(si); else if (si) d.accept(); else d.dismiss(); });
    await page.clock.setFixedTime(new Date(RELOJ));
    await page.goto('file://' + PEDIDOS, { waitUntil:'load' });
    await page.waitForTimeout(350);
    await page.evaluate(async (mes) => {
      var c=document.getElementById('conn-form'); if(c) c.style.display='none';
      UNLOCKED=true; CONNECTED=true;
      if(typeof AUTO_TIMER!=='undefined' && AUTO_TIMER) clearInterval(AUTO_TIMER);
      if(typeof MIS_TIMER!=='undefined' && MIS_TIMER) clearInterval(MIS_TIMER);
      CARGA_GEN++; CARGA_ESTADO='ok';
      if(CARGA_TIMER){ clearTimeout(CARGA_TIMER); CARGA_TIMER=null; }
      if(CARGA_TIC){ clearInterval(CARGA_TIC); CARGA_TIC=null; }
      window.HOY_MES=mes;
      window._toasts=[]; var _t=toast; toast=function(m,k,ms){ window._toasts.push(String(k||'')+': '+String(m)); return _t(m,k,ms); };
      await refrescarEstado();
    }, HOY.slice(0,7));
    await page.evaluate(AYUDAS);
    return page;
  };
  const cerrar = async () => { for (const c of contextos) { try { await c.close(); } catch(e){} } contextos = []; };
  const esc = async (titulo, fn) => { console.log('\n── '+titulo+' ──'); try { await fn(); } catch(e) { chk('(el escenario no terminó) '+titulo, false, String(e && e.stack || e).slice(0,300)); } await cerrar(); };
  const MP = '~Efectivo 500 @'+DIA_X+' #1101 %IMGA1 + QR BISA 1000 @'+DIA_Q+' #1750 %IMGQ1';
  const abrirFicha = (A, id) => A.evaluate(async (id) => { showView('conta'); await esperar(150); showContaModal(id); await esperar(120);
    var d=document.getElementById('cta-mas'); if(d) d.open=true; return !!document.querySelector('#cta-edit .cta-pd'); }, id);
  const guardar = (A, id) => A.evaluate(async (id) => { window._toasts=[]; window.__ctl.log=[]; ctaGuardarMontos(id); await esperar(400); await quieto();
    return { saves:window.__ctl.log.filter(function(x){ return x.act==='save'; }).length, toasts:window._toasts.slice(), conta:document.getElementById('view-conta').classList.contains('active') }; }, id);
  const fila = (A, i, o) => A.evaluate(({i,o}) => { var f=document.querySelectorAll('#cta-prods-ed .cta-pf')[i];
    var put=function(c,v){ if(v==null) return; var e=f.querySelector('.'+c); e.value=v; e.dispatchEvent(new Event('input',{bubbles:true})); };
    put('cta-pd',o.d); put('cta-pm',o.m); put('cta-pc',o.c); put('cta-pq',o.q); put('cta-pr',o.p); if(o.fuera) f.querySelector('.cta-pdel').click(); }, {i,o});

  await esc('1. Cambiar el producto AHÍ MISMO, sin tocar la entrega', async () => {
    const S = servidor();
    S.guardar(pedido({ id:'c1', cliente:'CAMBIO UNO', oc:'09-101', metodoPago:MP, acuenta:500, saldo:1500 }));
    const A = await abrir(S);
    chk('la ficha de Contabilidad trae los productos para editar (producto, medida, código, cantidad, precio)', await abrirFicha(A, 'c1'));
    const b = await A.evaluate(async () => { var b=[].slice.call(document.querySelectorAll('#modal-box button')).find(function(x){ return /Cambiar productos/.test(x.textContent); }); b.click(); await esperar(300);
      return { form:document.getElementById('view-form').classList.contains('active'), modal:document.getElementById('modal').classList.contains('on'), edit:EDIT_ID }; });
    chk('«✏️ Cambiar productos» NO manda al formulario de Pedidos: se queda en la ficha', !b.form && b.modal && !b.edit, b);
    await fila(A, 0, { d:'TITANIO ICE', c:'', p:'2800' });
    await A.evaluate(() => { ctaUsarSuma(); });
    const r = await guardar(A, 'c1');
    const f = S.fila('c1');
    chk('se guarda una vez', r.saves===1, r);
    chk('el producto quedó cambiado (TITANIO ICE, Bs 2.800)', f.productos.length===1 && f.productos[0].desc==='TITANIO ICE' && f.productos[0].precio===2800, f.productos);
    chk('la entrega NO se movió (misma fecha y turno)', f.fecha==='2026-09-18' && f.turno==='AM', { fecha:f.fecha, turno:f.turno });
    chk('los pagos registrados quedan tal cual', f.metodoPago===MP, f.metodoPago);
    chk('«Usar la suma» dejó el saldo en 1.300', Number(f.saldo)===1300, f.saldo);
  });

  await esc('2. Devolución: ✕ saca un producto', async () => {
    const S = servidor();
    S.guardar(pedido({ id:'d1', cliente:'DEVOLUCION', oc:'09-102', metodoPago:MP, acuenta:500, saldo:2200,
      productos:[{desc:'TITANIO LATEX', medida:'140x190', codigo:'CH1129', cant:1, precio:3000},{desc:'ALMOHADA', medida:'50x70', codigo:'CD1403', cant:2, precio:350}] }));
    const A = await abrir(S);
    await abrirFicha(A, 'd1');
    await fila(A, 1, { fuera:true });
    await A.evaluate(() => { ctaUsarSuma(); });
    const r = await guardar(A, 'd1');
    const f = S.fila('d1');
    chk('quedó solo el colchón y el saldo baja a 1.500', r.saves===1 && f.productos.length===1 && f.productos[0].desc==='TITANIO LATEX' && Number(f.saldo)===1500, { p:f.productos, s:f.saldo });
    chk('los pagos quedan tal cual', f.metodoPago===MP);
  });

  await esc('3. Agregar un producto y cambiar la cantidad', async () => {
    const S = servidor();
    S.guardar(pedido({ id:'g1', cliente:'AGREGA', oc:'09-103', metodoPago:MP, acuenta:500, saldo:1500 }));
    const A = await abrir(S);
    await abrirFicha(A, 'g1');
    await A.evaluate(() => ctaProdAgregar());
    await fila(A, 1, { d:'ALMOHADA', m:'50x70', c:'CD1403', q:'2', p:'350' });
    await A.evaluate(() => { ctaUsarSuma(); });
    await guardar(A, 'g1');
    const f = S.fila('g1');
    chk('quedan los dos productos, la almohada × 2 a Bs 350', f.productos.length===2 && f.productos[1].desc==='ALMOHADA' && f.productos[1].cant===2 && f.productos[1].precio===350, f.productos);
    chk('el saldo sube a 2.200 y los pagos quedan', Number(f.saldo)===2200 && f.metodoPago===MP, { s:f.saldo });
  });

  await esc('4. Venta con pagos: cambiar productos pide la contraseña del candado', async () => {
    const S = servidor();
    S.guardar(pedido({ id:'k1', cliente:'CLAVE', oc:'09-104', metodoPago:'~QR BISA 3000 @'+DIA_X+' #1104 %IMGK1', acuenta:3000, saldo:0, pagado:true }));
    const A = await abrir(S);
    await A.evaluate(() => { UNLOCKED=false; try{ localStorage.setItem(LS_ADMIN, sha256('clave-de-prueba')); }catch(e){} });
    await abrirFicha(A, 'k1');
    await fila(A, 0, { d:'TITANIO ICE', c:'', p:'2500' });
    A.__dialogos.length=0; A.__respuestas=['otra-cosa'];
    let r = await guardar(A, 'k1');
    chk('con una contraseña equivocada NO se guarda', r.saves===0 && S.fila('k1').productos[0].desc==='TITANIO LATEX' && A.__dialogos.some(d=>/contraseña|pagos registrados/i.test(d)), { r, dlg:A.__dialogos.map(d=>d.slice(0,60)) });
    A.__respuestas=['clave-de-prueba'];
    r = await guardar(A, 'k1');
    const f = S.fila('k1');
    chk('con la contraseña buena se guarda el cambio', r.saves===1 && f.productos[0].desc==='TITANIO ICE', { r, p:f.productos });
    chk('…y avisa que quedó cobrada de más (para corregir el pago devuelto)', r.toasts.some(t=>/cobrada de M[ÁA]S/i.test(t)), r.toasts);
    await A.evaluate(() => { UNLOCKED=true; });
  });

  await esc('5. Solo cambiar un precio no pide contraseña', async () => {
    const S = servidor();
    S.guardar(pedido({ id:'p1', cliente:'PRECIO', oc:'09-105', metodoPago:MP, acuenta:500, saldo:1500 }));
    const A = await abrir(S);
    await A.evaluate(() => { UNLOCKED=false; });
    await abrirFicha(A, 'p1');
    A.__dialogos.length=0;
    await fila(A, 0, { p:'3200' });
    await A.evaluate(() => { document.getElementById('cta-saldo').value='1700'; });
    const r = await guardar(A, 'p1');
    chk('se guarda sin preguntar contraseña', r.saves===1 && S.fila('p1').productos[0].precio===3200 && !A.__dialogos.some(d=>/contraseña/i.test(d)), { r, dlg:A.__dialogos });
  });

  await esc('6. «↩️ Se devolvió la diferencia»: una salida el día de hoy', async () => {
    const S = servidor();
    S.guardar(pedido({ id:'v1', cliente:'DEVUELVE', oc:'09-106', metodoPago:'~QR BISA 3400 @'+DIA_X+' #1106 %IMGV1', acuenta:3400, saldo:0, pagado:true,
      productos:[{desc:'TITANIO LATEX', medida:'140x190', codigo:'CH1129', cant:1, precio:3400}] }));
    const A = await abrir(S);
    await abrirFicha(A, 'v1');
    await fila(A, 0, { d:'TITANIO ICE', c:'', p:'2800' });
    await guardar(A, 'v1');
    const r0 = await A.evaluate(async () => { await refrescarEstado(); var p=findById('v1'); showContaModal('v1'); await esperar(100);
      return { total:ventaTotal(p), cob:contaCobrado(p), btn:!!document.querySelector('.cdv-b'), txt:(document.querySelector('.cdv-av')||{}).textContent||'' }; });
    chk('con los productos en 2.800 y 3.400 cobrados, la ficha ofrece «↩️ Se devolvió la diferencia» (600)', r0.btn && /600/.test(r0.txt), r0);
    const r1 = await A.evaluate(async ({hoy}) => { document.querySelector('.cdv-b').click(); await esperar(150);
      document.getElementById('cdv-n').value='cambio de producto'; CDV.comps=['fotodev1234567890']; ctaDevGuardar('v1'); await esperar(400); await quieto(); await refrescarEstado();
      var p=findById('v1'); return { total:ventaTotal(p), cob:contaCobrado(p), falta:contaFaltaCobrar(p), dvl:devolucionesDe(p), hoy:cuadreDia(hoy,'v1') }; }, {hoy:HOY});
    const f = S.fila('v1');
    chk('queda guardada (600, hoy, efectivo, Contabilidad, el motivo) en el pedido', f.productos[0].dvl && f.productos[0].dvl.length===1 && f.productos[0].dvl[0].bs===600 && f.productos[0].dvl[0].f===HOY && f.productos[0].dvl[0].e==='Contabilidad' && /cambio/.test(f.productos[0].dvl[0].n), f.productos[0].dvl);
    chk('el pago original NO se toca (QR 3.400 del 10/09)', f.metodoPago==='~QR BISA 3400 @'+DIA_X+' #1106 %IMGV1', f.metodoPago);
    chk('la venta queda en 2.800 cobrados y vendidos, sin saldo', r1.total===2800 && r1.cob===2800 && r1.falta===0, r1);
    chk('el Cuadre de HOY tiene la salida de −600', JSON.stringify(r1.hoy)===JSON.stringify([['Efectivo',-600]]), r1.hoy);
    const cx = await A.evaluate(({x}) => cuadreDia(x,'v1'), {x:DIA_X});
    chk('el Cuadre del día del pago sigue con el QR de 3.400', JSON.stringify(cx)===JSON.stringify([['QR BISA',3400]]), cx);
    const r2 = await A.evaluate(async () => { showContaModal('v1'); await esperar(100); return { btn:!!document.querySelector('.cdv-b'), lista:(document.querySelector('.cdv-r')||{}).textContent||'' }; });
    chk('ya no ofrece devolver más y muestra la devolución en los pagos', !r2.btn && /Devolución al cliente/.test(r2.lista) && /600/.test(r2.lista), r2);
    const r3 = await A.evaluate(async () => { ctaDevAnular('v1', 0); await esperar(400); await quieto(); await refrescarEstado(); var p=findById('v1'); return { total:ventaTotal(p), dvl:devolucionesDe(p).length }; });
    chk('🗑 la anula: la venta vuelve a 3.400 cobrados', r3.total===3400 && r3.dvl===0 && !(S.fila('v1').productos[0].dvl||[]).length, r3);
  });

  await esc('7. Sin la contraseña, la devolución no se anota', async () => {
    const S = servidor();
    S.guardar(pedido({ id:'w1', cliente:'SIN CLAVE', oc:'09-107', metodoPago:'~QR BISA 3400 @'+DIA_X+' #1107 %IMGW1', acuenta:3400, saldo:0, pagado:true,
      productos:[{desc:'TITANIO LATEX', medida:'140x190', codigo:'CH1129', cant:1, precio:2800}] }));
    const A = await abrir(S);
    await A.evaluate(() => { UNLOCKED=false; try{ localStorage.setItem(LS_ADMIN, sha256('clave-de-prueba')); }catch(e){} });
    A.__respuestas=['equivocada'];
    const r = await A.evaluate(async () => { showContaModal('w1'); cdvAbrir('w1'); await esperar(150); CDV.comps=['fotodev1234567890']; window.__ctl.log=[]; ctaDevGuardar('w1'); await esperar(300);
      return window.__ctl.log.filter(function(x){ return x.act==='save'; }).length; });
    chk('con la contraseña equivocada no se guarda nada', r===0 && !(S.fila('w1').productos[0].dvl||[]).length, r);
  });

  console.log('\n'+(errores.length ? ('Errores de la página: '+errores.slice(0,3).join(' | ')) : 'Sin errores de la página'));
  console.log(PASS+' bien · '+FAIL+' mal');
  await browser.close();
  process.exit(FAIL ? 1 : 0);
})();
