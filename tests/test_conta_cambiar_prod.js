/* ✏️ «CAMBIAR PRODUCTOS» DESDE CONTABILIDAD (04/12; dueño: «quiero desde Contabilidad editar un producto / precio, para hacer ajuste, por si
   hubo cambio, error o devolución… no me deja cambiar producto o editar producto, solo corregir precio»). La ficha de Contabilidad trae
   «✏️ Cambiar productos»: abre el pedido en el formulario de siempre (`editPedido`). Se cambia el producto, se saca un renglón (devolución) o
   se corrige el precio; los pagos registrados quedan tal cual; guardar o «Cancelar edición» vuelve a Contabilidad.
   Banco de pruebas de test_rev6_plata_form.js (el panel contra el .gs real). Reloj clavado en el 16/09/2026. Solo datos sintéticos. */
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
    page.on('dialog', d => { page.__dialogos.push(d.message()); const si = page.__respuestas.length ? page.__respuestas.shift() : true; if (si) d.accept(); else d.dismiss(); });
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
  const abrirFicha = async (A, id) => A.evaluate(async (id) => { showView('conta'); await esperar(150); showContaModal(id); await esperar(100);
    var b=[].slice.call(document.querySelectorAll('#modal-box button')).find(function(x){ return /Cambiar productos/.test(x.textContent); });
    return { boton:!!b }; }, id);
  const tocarCambiar = async (A) => A.evaluate(async () => { window._toasts=[]; window.__ctl.log=[];
    var b=[].slice.call(document.querySelectorAll('#modal-box button')).find(function(x){ return /Cambiar productos/.test(x.textContent); });
    b.click(); await esperar(300);
    return { form:document.getElementById('view-form').classList.contains('active'), edit:String(EDIT_ID), desde:EDIT_DESDE,
             modal:document.getElementById('modal').classList.contains('on'), n:document.querySelectorAll('#f-productos .prod-card').length }; });

  await esc('1. Cambiar el producto por otro (cambio o error de carga)', async () => {
    const S = servidor();
    S.guardar(pedido({ id:'c1', cliente:'CAMBIO UNO', oc:'09-101', metodoPago:MP, acuenta:500, saldo:1500 }));
    const A = await abrir(S);
    const f0 = await abrirFicha(A, 'c1');
    chk('la ficha de Contabilidad trae «✏️ Cambiar productos»', f0.boton, f0);
    const t = await tocarCambiar(A);
    chk('tocarlo abre el pedido en el formulario, para editar (desde Contabilidad)', t.form && t.edit==='c1' && t.desde==='conta' && !t.modal && t.n===1, t);
    const r = await A.evaluate(async () => {
      var c=document.querySelector('#f-productos .prod-card');
      c.querySelector('.prod-desc').value='TITANIO ICE'; c.querySelector('.prod-codigo').value='';
      c.querySelector('.prod-precio').value='2800'; document.getElementById('f-saldo').value='1300';
      var o=await guardarEd(); o.vista=document.getElementById('view-conta').classList.contains('active'); return o; });
    const f = S.fila('c1');
    chk('se guarda una vez, sin errores', r.guardados===1 && !r.rojos.length, r);
    chk('el producto quedó cambiado (TITANIO ICE, Bs 2.800)', f.productos.length===1 && f.productos[0].desc==='TITANIO ICE' && f.productos[0].precio===2800, f.productos);
    chk('los pagos registrados quedan tal cual (adelanto 10/09 y QR 14/09, con sus fotos)', f.metodoPago===MP, f.metodoPago);
    chk('el saldo se recalcula: 1.300, no pagada', Number(f.saldo)===1300 && f.pagado===false, { saldo:f.saldo, pagado:f.pagado });
    chk('al guardar vuelve a Contabilidad', r.vista, r);
  });

  await esc('2. Devolución: se saca un producto de la venta', async () => {
    const S = servidor();
    S.guardar(pedido({ id:'d1', cliente:'DEVOLUCION', oc:'09-102', metodoPago:MP, acuenta:500, saldo:2200,
      productos:[{desc:'TITANIO LATEX', medida:'140x190', codigo:'CH1129', cant:1, precio:3000},{desc:'ALMOHADA', medida:'50x70', codigo:'CD1403', cant:2, precio:350}] }));
    const A = await abrir(S);
    await abrirFicha(A, 'd1');
    const t = await tocarCambiar(A);
    chk('el formulario trae los DOS productos', t.n===2, t);
    const r = await A.evaluate(async () => {
      var c=document.querySelectorAll('#f-productos .prod-card')[1];
      c.querySelector('.prod-desc').value=''; c.querySelector('.prod-codigo').value=''; c.querySelector('.prod-precio').value='';
      document.getElementById('f-saldo').value='1500';
      return guardarEd(); });
    const f = S.fila('d1');
    chk('se guarda sin errores', r.guardados===1 && !r.rojos.length, r);
    chk('quedó solo el colchón (las almohadas devueltas salieron)', f.productos.length===1 && f.productos[0].desc==='TITANIO LATEX', f.productos);
    chk('los pagos quedan tal cual y el saldo baja a 1.500', f.metodoPago===MP && Number(f.saldo)===1500, { mp:f.metodoPago, saldo:f.saldo });
  });

  await esc('3. «Cancelar edición» vuelve a Contabilidad sin tocar nada', async () => {
    const S = servidor();
    S.guardar(pedido({ id:'e1', cliente:'CANCELA', oc:'09-103', metodoPago:MP, acuenta:500, saldo:1500 }));
    const A = await abrir(S);
    await abrirFicha(A, 'e1');
    await tocarCambiar(A);
    const r = await A.evaluate(async () => { window.__ctl.log=[]; cancelEdit(); await esperar(200);
      return { conta:document.getElementById('view-conta').classList.contains('active'), edit:EDIT_ID, saves:window.__ctl.log.filter(function(x){ return x.act==='save'; }).length }; });
    chk('vuelve a Contabilidad, sin edición abierta ni guardado', r.conta && !r.edit && r.saves===0, r);
    chk('la venta quedó igual', S.fila('e1').metodoPago===MP && Number(S.fila('e1').saldo)===1500);
  });

  await esc('4. Lo que no es una venta no trae el botón', async () => {
    const S = servidor();
    const A = await abrir(S);
    const r = await A.evaluate(() => ({ sis:ctaCambiarProdHtml({ id:'__dias_cerrados__', oc:'', productos:[] }), ok:!!ctaCambiarProdHtml({ id:'x9', oc:'09-109', productos:[] }) }));
    chk('una fila del sistema no lo trae; una venta sí', r.sis==='' && r.ok, r);
  });

  console.log('\n'+(errores.length ? ('Errores de la página: '+errores.slice(0,3).join(' | ')) : 'Sin errores de la página'));
  console.log(PASS+' bien · '+FAIL+' mal');
  await browser.close();
  process.exit(FAIL ? 1 : 0);
})();
