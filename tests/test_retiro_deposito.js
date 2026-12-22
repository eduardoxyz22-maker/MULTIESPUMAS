/* 🏦 «DEPOSITADO AL BANCO» EN EL RETIRO DE EFECTIVO (21/12, dueño: «en retiro de efectivo añade la opción DEPOSITADO AL BANCO solo para
   carola, patricia y fabian»).
   1. El botón aparece solo con Carola, Patricia o Fabián en «Quién ENTREGA»; con otra vendedora o un chofer, no.
   2. Tocarlo pone «DEPOSITADO AL BANCO» en «Quién RETIRA» y el N° pasa a ser el del comprobante del depósito; tocarlo otra vez lo saca.
   3. Cambiar a alguien que no deposita saca el depósito.
   4. Guardar con depósito: el retiro queda con retira = DEPOSITADO AL BANCO y la cuenta del efectivo igual (sale de su mano).
   5. Escrito a mano para otra vendedora: no guarda.
   Datos SINTÉTICOS. Se corre:  HTTPS_PROXY=http://127.0.0.1:9 node tests/test_retiro_deposito.js */
const { chromium } = require('/opt/node22/lib/node_modules/playwright');
const path = require('path');
let PASS=0, FAIL=0;
const chk=(l,c,e)=>{ c?PASS++:FAIL++; console.log((c?'✓':'✗'), l, e!=null?('· '+(typeof e==='string'?e:JSON.stringify(e)).slice(0,400)):''); };
const PEDIDOS = process.env.PEDIDOS || path.resolve('pedidos.html');
const TSB=(dia)=>new Date(dia+'T11:00:00-04:00').getTime();
const P=(id, v, m, f)=>({ id:id, oc:'12-'+id.replace(/\D/g,'').padStart(3,'0'), vendedor:v, cliente:'CLIENTE '+id.toUpperCase(), celular:'70001001', zona:'Norte', turno:'AM',
  nota:'8'+id.replace(/\D/g,'').padStart(3,'0'), fecha:'2026-12-20', productos:[{ desc:'COLCHON TITANIO ICE', medida:'160x190', codigo:'CH1201', cant:1, precio:5000, fdoc:'F', fdocn:'55' }],
  saldo:5000-m, acuenta:0, pagado:false, ts:TSB(f), metodoPago:'Efectivo '+m+' @'+f+' #70'+id.replace(/\D/g,'') });
const L=[ P('c1','Carola Chavez',1000,'2026-12-18'), P('p1','Patricia Landivar',800,'2026-12-18'), P('f1','Fabián Godoy',600,'2026-12-18'), P('i1','Isabel Robledo',900,'2026-12-18') ];
(async () => {
  const browser = await chromium.launch({ executablePath:'/opt/pw-browsers/chromium-1194/chrome-linux/chrome', args:['--no-sandbox'] });
  const ctx = await browser.newContext({ viewport:{ width:1280, height:900 }, timezoneId:'America/La_Paz' });
  const page = await ctx.newPage();
  const errores=[]; page.on('pageerror', e => errores.push(e.message)); page.on('dialog', d => d.accept());
  await ctx.route(/^https?:\/\//, r => r.abort());
  await page.clock.setFixedTime(new Date('2026-12-21T18:00:00-04:00'));
  await page.goto('file://' + PEDIDOS, { waitUntil:'load' });
  await page.waitForTimeout(300);
  const ev = async (fn, arg) => { try { return await page.evaluate(fn, arg); } catch(e){ return { __error:String((e&&e.message)||e).slice(0,300) }; } };
  await ev(async (L) => {
    var c0=document.getElementById('conn-form'); if(c0) c0.style.display='none';
    CONNECTED=true; UNLOCKED=true; try{ localStorage.removeItem(LS_PEND); }catch(e){}
    CARGA_GEN++; CARGA_ESTADO='ok'; ULTIMO_ERROR=''; try{ clearTimeout(CARGA_TIMER); clearInterval(CARGA_TIC); }catch(e){}
    if(typeof AUTO_TIMER!=='undefined' && AUTO_TIMER) clearInterval(AUTO_TIMER);
    window._L=JSON.parse(JSON.stringify(L)); window._g=[];
    apiList=function(){ return Promise.resolve({ ok:true, pedidos:JSON.parse(JSON.stringify(window._L)) }); };
    apiSave=function(x){ window._g.push(JSON.parse(JSON.stringify(x))); return Promise.resolve({ ok:true, pedido:x }); };
    await refrescarEstado(); await new Promise(function(r){ setTimeout(r, 150); });
    showView('conta'); await new Promise(function(r){ setTimeout(r, 150); });
    window._ent=function(v){ var s=document.getElementById('ret-entrega'); s.value=v; retEntregaCambio(); return { btn:!!document.getElementById('ret-dep-btn'), ret:document.getElementById('ret-retira').value }; };
  }, L);

  console.log('\n── 1. Quién ve el botón ──');
  let r = await ev(() => { abrirRetiros(); var o={}; ['Carola Chavez','Patricia Landivar','Fabián Godoy','Isabel Robledo'].forEach(function(v){ o[v]=_ent(v).btn; }); return o; });
  chk('1. Carola, Patricia y Fabián lo ven; Isabel no', r['Carola Chavez'] && r['Patricia Landivar'] && r['Fabián Godoy'] && !r['Isabel Robledo'], r);
  r = await ev(() => { var ch=choferesConocidos()[0]; return ch ? _ent(ch).btn : false; });
  chk('1b. un chofer no lo ve', r===false, r);

  console.log('\n── 2-3. Tocarlo y cambiar de vendedora ──');
  r = await ev(() => { _ent('Carola Chavez'); retDepToggle(); return { ret:document.getElementById('ret-retira').value, lbl:document.getElementById('ret-tipo-box').innerText, btn:document.getElementById('ret-dep-btn').innerText }; });
  chk('2. pone «DEPOSITADO AL BANCO» y pide el N° del comprobante del depósito', r.ret==='DEPOSITADO AL BANCO' && /comprobante del depósito/.test(r.lbl) && /✓/.test(r.btn), r);
  r = await ev(() => { retDepToggle(); return document.getElementById('ret-retira').value; });
  chk('2b. tocarlo otra vez vuelve a Eduardo', r==='Eduardo Añez', r);
  r = await ev(() => { retDepToggle(); return _ent('Isabel Robledo'); });
  chk('3. al pasar a Isabel se saca el depósito', r.ret==='Eduardo Añez' && !r.btn, r);

  console.log('\n── 4-5. Guardar ──');
  r = await ev(async () => { abrirRetiros(); _ent('Fabián Godoy'); retDepToggle(); var m=document.getElementById('ret-monto'); m.value='600'; retCobrosPintar();
    document.getElementById('ret-nota-nueva').value='DEP-4455'; retAgregarNota(); window._g=[]; var ok=guardarRetiroForm(); await new Promise(function(x){ setTimeout(x, 200); });
    var R=_g.filter(function(x){ return /^__ret_/.test(x.id); }).map(function(x){ var o=retiroDe(x); return { ent:o.entrega, ret:o.retira, monto:o.monto, notas:o.notas.join(','), tick:o.tick.map(function(t){ return t.id; }).join(',') }; });
    return { ok:ok, R:R }; });
  const g=(r.R||[])[0]||{};
  chk('4. guarda el retiro de Fabián con retira = DEPOSITADO AL BANCO, N° DEP-4455 y su cobro tildado', r.ok===true && r.R.length===1 && g.ent==='Fabián Godoy' && g.ret==='DEPOSITADO AL BANCO' && g.monto===600 && g.notas==='DEP-4455' && g.tick==='f1', r);
  r = await ev(async () => { abrirRetiros(); _ent('Isabel Robledo'); document.getElementById('ret-retira').value='depositado al banco'; var m=document.getElementById('ret-monto'); m.value='900'; retLeerForm(); retCobrosPintar();
    document.getElementById('ret-nota-nueva').value='77'; retAgregarNota(); window._g=[]; var ok=guardarRetiroForm(); await new Promise(function(x){ setTimeout(x, 150); }); return { ok:ok, g:_g.length }; });
  chk('5. escrito a mano para Isabel no guarda', r.ok===false && r.g===0, r);
  r = await ev(async () => {
    var F=async function(quien, dep){ abrirRetiros(); _ent(quien); if(dep) retDepToggle(); var m=document.getElementById('ret-monto'); m.value='1000'; retCobrosPintar(); retTickNada(); retSetTipo('Ambos');
      document.getElementById('ret-monto-f').value='600'; document.getElementById('ret-nota-nueva').value='178'; retAgregarNota(); document.getElementById('ret-nota-nueva-r').value='178'; retAgregarNotaR();
      window._g=[]; var ok=guardarRetiroForm(); await new Promise(function(x){ setTimeout(x, 200); });
      return { ok:ok, R:_g.filter(function(x){ return /^__ret_/.test(x.id); }).map(function(x){ var o=retiroDe(x); return o.tipo+' '+o.monto+' '+o.notas.join(',')+' '+o.retira; }) }; };
    window.retTickNada=function(){ [].forEach.call(document.querySelectorAll('#ret-cobros input[type=checkbox]'), function(c){ c.checked=false; }); retTickToggle(); };
    return { dep:await F('Carola Chavez', true), rec:await F('Carola Chavez', false) }; });
  chk('6. un solo depósito por lo facturado y lo no facturado: el mismo N° entra en los dos retiros', r.dep && r.dep.ok===true && r.dep.R.length===2 && r.dep.R.every(function(x){ return / 178 DEPOSITADO AL BANCO$/.test(x); }), r);
  chk('6b. con recibos firmados, el mismo N° en los dos sigue sin entrar', r.rec && r.rec.ok===false && r.rec.R.length===0, r.rec);
  chk('sin errores de la página', errores.length===0, errores);
  console.log('\n'+PASS+' bien · '+FAIL+' mal');
  await browser.close(); process.exit(FAIL?1:0);
})();
