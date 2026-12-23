/* 📣 DE QUÉ ANUNCIO VINO CADA VENTA, SUEÑA Y HEAVEN POR SEPARADO (23/12/2026; dueño: «para que el panel refleje de dónde vienen las compras o qué anuncio», «solo
   de Sueña»). El .gs REAL (con un Kommo de mentira) arma la hoja «Anuncios» y la PÁGINA REAL lee lo que contesta.
   1. El lead de la venta con anuncio → ése, por el NÚMERO (el nombre del flujo no manda: el paso 24 lo tiene cambiado).
   2. Sin anuncio en su lead (o sin lead) → el lead del mismo celular que entró por un anuncio más cerca ANTES de la venta; uno posterior no.
   3. Sin anuncio dice por qué: `viejo` (lead de antes del 02/11), `mano` (lo creó una persona), `solo` (escribió sin anuncio) o `no` (no está).
      Cada marca en SU Kommo; si uno no contesta, el otro sigue. Eduardo, ATC, RPT, borradores y ventas de antes del 01/11: ni se miran.
   4. A Kommo solo GET y sin candado; si no contesta, no se anota nada y la próxima vuelta sigue.
   5. No repite lo ya mirado; una sin anuncio se vuelve a mirar a las 20 h, hasta 3 veces. KOMMO_ANUNCIOS = 0 o sin token: nada.
   6. Página: el cuadro suma lo vendido de Sueña de «Por vendedor»; junta los anuncios del mismo nombre; las fichas lo dicen; Heaven no.
   7. Con un servidor anterior no pide nada. Entra en 390 px.
   Datos INVENTADOS.   Se corre:  node tests/test_anuncios_suena.js */
const fs=require('fs'), vm=require('vm'), path=require('path');
const { chromium }=require('/opt/node22/lib/node_modules/playwright');
let PASS=0, FAIL=0; const chk=(l,c,e)=>{ c?PASS++:FAIL++; console.log((c?'✓':'✗'), l, e!=null?('· '+JSON.stringify(e).slice(0,600)):''); };
const GS=process.env.GS||path.resolve(__dirname,'..','google-apps-script.gs'), PEDIDOS=process.env.PEDIDOS||path.resolve(__dirname,'..','pedidos.html');
const T=(d,h)=>Date.parse(d+'T'+(h||'12:00')+':00-04:00');
const AHORA=T('2026-12-16','10:00');
const TOP3='120243930013970262', DIEZ='120241402659340262', CALOR1='120251723081080262', CALOR2='120251826435710262', NUEVO='120299999999990262';
const src=fs.readFileSync(GS,'utf8');
function hoja(filas){ const d=filas.map(f=>f.slice()); return { d, getLastRow:()=>d.length, getLastColumn:()=>(d[0]||[]).length, setFrozenRows(){}, getDataRange:()=>({ getValues:()=>d.map(f=>f.slice()) }),
  getRange:(f,c,nf,nc)=>({ setNumberFormat(){ return this; }, getValue:()=>(d[f-1]||[])[c-1], getValues:()=>{ const o=[]; for(let i=0;i<(nf||1);i++){ const r=[]; for(let j=0;j<(nc||1);j++) r.push((d[f-1+i]||[])[c-1+j]); o.push(r); } return o; },
    setValues:(v)=>{ v.forEach((r,i)=>{ d[f-1+i]=d[f-1+i]||[]; r.forEach((x,j)=>{ d[f-1+i][c-1+j]=x; }); }); } }) }; }
function servidor(ventas, KS, props, KH){
  const ctx={ console, JSON, Math, Object, Array, String, Number, RegExp, isNaN, parseInt, parseFloat, encodeURIComponent, decodeURIComponent, Logger:{ log(){} } };
  const R={ ahora:AHORA, req:[], cache:{}, hojas:{}, candados:0, caido:false };
  class F extends Date{ constructor(...a){ a.length?super(...a):super(R.ahora); } static now(){ return R.ahora; } } ctx.Date=F;
  ctx.PropertiesService={ getScriptProperties:()=>({ getProperty:k=>k in props?props[k]:null, getProperties:()=>Object.assign({},props), setProperty:(k,v)=>{ props[k]=String(v); }, deleteProperty:k=>{ delete props[k]; } }) };
  ctx.CacheService={ getScriptCache:()=>({ get:k=>k in R.cache?R.cache[k]:null, put:(k,v)=>{ R.cache[k]=String(v); }, remove:k=>{ delete R.cache[k]; } }) };
  ctx.LockService={ getScriptLock:()=>({ waitLock(){ R.candados++; }, tryLock(){ R.candados++; return true; }, releaseLock(){} }) };
  ctx.SpreadsheetApp={ getActiveSpreadsheet:()=>({ getSheetByName:n=>R.hojas[n]||null, insertSheet:n=>(R.hojas[n]=hoja([])) }) };
  ctx.UrlFetchApp={ fetch:(u,o)=>{ R.req.push([o.method,u]); const r=(c,x)=>({ getResponseCode:()=>c, getContentText:()=>x==null?'':JSON.stringify(x) }); if(R.caido || (R.caidoHv && /eanez/.test(u))) return r(500); const K=/eanez/.test(u)?KH:KS;
    const p=decodeURIComponent(u.replace(/^https:\/\/([^/]+)\/api\/v4/,'')); let m;
    if((m=/^\/leads\/(\d+)/.exec(p))) return K.leads[m[1]]?r(200,K.leads[m[1]]):r(204);
    if((m=/^\/contacts\?query=(\d+)/.exec(p))){ const c=K.cts.filter(x=>JSON.stringify(x).indexOf(m[1])>=0); return c.length?r(200,{ _embedded:{ contacts:c } }):r(204); }
    if(/^\/leads\?/.test(p)){ const ids=[...p.matchAll(/filter\[id\]\[\]=(\d+)/g)].map(x=>x[1]); return r(200,{ _embedded:{ leads:ids.map(i=>K.leads[i]).filter(Boolean) } }); } return r(404); } };
  ctx.Utilities={ formatDate:()=>'', sleep(){} }; ctx.ContentService={ MimeType:{}, createTextOutput:t=>({ setMimeType(){ return this; }, t }) }; ctx.ScriptApp={}; ctx.DriveApp={};
  vm.createContext(ctx); vm.runInContext(src,ctx);
  const H=ctx.HEADERS, fila=v=>H.map(h=>({ id:v.id, 'Fecha':v.fecha, 'N° OC':v.oc, 'Vendedor':v.vendedor, 'Cliente':v.cliente, 'Celular':v.celular, ts:v.ts, '_productos_json':JSON.stringify(v.productos), 'Estado stock':v.estado||'' })[h]??'');
  const ped=hoja([H.slice()].concat(ventas.map(fila))); ctx.getSheet=()=>ped; ctx._R=R; return ctx;
}
const lead=(id,cre,ad,nom)=>({ id, created_at:T(cre)/1000, custom_fields_values:[].concat(ad?[{ field_id:815515, field_code:'META_AD_ID', field_name:'Meta Ads ID del anuncio', values:[{ value:ad }] }]:[], nom?[{ field_id:820575, field_name:'Anuncio Origen', values:[{ value:nom }] }]:[]) });
const cto=(tel,ls)=>({ id:9, custom_fields_values:[{ field_code:'PHONE', values:[{ value:tel }] }], _embedded:{ leads:ls.map(i=>({ id:i })) } });
let n=0; const V=(id,vend,cel,bs,o)=>{ n++; o=o||{}; const x={ desc:'COLCHON LITE', medida:'140x190', cant:1, precio:bs }; if(o.klead) x.klead=String(o.klead);
  return { id, oc:o.oc||('12-'+(100+n)), nota:String(n), vendedor:vend, cliente:'CLIENTE '+n, celular:cel, zona:'Norte', direccion:'Calle 1', fecha:o.fecha||'2026-12-15', turno:'AM', productos:[x], saldo:bs, acuenta:0, pagado:false, metodoPago:'', entregado:false, ts:o.ts||T('2026-12-10'), rev:1, fotos:[], estado:o.estado||'' }; };
const VENTAS=[
  V('kommo-501','Mauricio Merida','70000001',1000), V('b','Fernando Peinado','70000002',2000,{ klead:502 }), V('c','Juan Pablo Paredes','+591 70000003',3000,{ klead:503 }),
  V('d','Mauricio Merida','70000004',4000), V('e','Mauricio Merida','70000005',500), V('f','Mauricio Merida','70000006',600), V('g','Fernando Peinado','70000007',700), V('h','Fernando Peinado','',800),
  V('i','Fernando Peinado','70000009',900,{ klead:509 }), V('vieja','Mauricio Merida','70000001',50,{ ts:T('2026-10-20') }),
  V('hv','Carola Chavez','70000001',9000), V('hv2','Isabel Robledo','70000099',1500), V('edu','Eduardo Añez','70000001',7000), V('m','Mauricio Merida','70000011',610), V('w','Mauricio Merida','70000012',620), V('atc','Mauricio Merida','70000001',0,{ oc:'ATC 12-001' }), V('bor','Mauricio Merida','70000001',10,{ estado:'Borrador Kommo' }) ];
const KOMMO={ leads:{ 501:lead(501,'2026-12-05',TOP3,'AdReel: Top 3 Colchones Sueña'), 502:lead(502,'2026-12-05',DIEZ,'AdPost: El descanso que soñabas'), 503:lead(503,'2026-12-10'),
    601:lead(601,'2026-11-20',TOP3), 602:lead(602,'2026-12-08',CALOR1), 603:lead(603,'2026-12-14',DIEZ), 604:lead(604,'2026-12-09',CALOR2), 605:lead(605,'2026-12-09'), 611:Object.assign(lead(611,'2026-12-09'),{ created_by:77 }), 612:lead(612,'2026-10-09'), 613:Object.assign(lead(613,'2026-12-09'),{ created_by:77 }), 607:lead(607,'2026-12-09',NUEVO,'Otro anuncio'), 509:lead(509,'2026-12-09',NUEVO.replace('9999','8888'),'AdReel: Verano') },
  cts:[ cto('+59170000003',[503,601,602,603]), cto('59170000004',[604]), cto('70000005',[605]), cto('70000011',[611]), cto('70000012',[613,612]), cto('70000007',[607]), cto('70000006999',[601]) ] };

const HV='120250708563070617', KOMMO_H={ leads:{ 901:lead(901,'2026-12-09',HV) }, cts:[ cto('70000001',[901]) ] };
(async()=>{
  const S=servidor(VENTAS,KOMMO,{ KOMMO_TOKEN_SUENA:'inventado', KOMMO_TOKEN:'inventado2' }, KOMMO_H), R=S._R;
  R.caido=true; let r=S.anvRepaso_(); chk('4 Kommo no contesta: no anota nada', r.error && !R.hojas['Anuncios'] && !R.cache.anv_quieto, r);
  R.caido=false; R.caidoHv=true; r=S.anvRepaso_(); let L0=S.anvLeer_(); chk('4a con el Kommo de Heaven caído, Sueña sigue igual', /Heaven/.test(r.error) && !!L0.v.b && !L0.v.hv && !L0.s.hv && !R.cache.anv_quieto, r);
  R.caidoHv=false; r=S.anvRepaso_(); const L=JSON.parse(JSON.stringify(S.anvLeer_()));
  chk('1 por su lead, el NÚMERO', L.v['kommo-501'][0]===TOP3 && L.v['kommo-501'][1]==='lead' && L.v.b[0]===DIEZ, L.v);
  chk('2 por el celular: el más cercano ANTES de la venta (no el del 14/12 ni el del 20/11)', L.v.c[0]===CALOR1 && L.v.c[1]==='cel' && L.v.d[0]===CALOR2, [L.v.c,L.v.d]);
  chk('3 por qué no: solo, a mano, viejo, no está (un número que solo contiene el celular no vale)', L.s.e==='solo' && L.s.m==='mano' && L.s.w==='viejo' && L.s.f==='no' && L.s.h==='no', L.s);
  chk('3a Heaven, en SU Kommo', L.v.hv[0]===HV && L.s.hv2==='no', [L.v.hv,L.s.hv2]);
  chk('3b Eduardo, ATC, borrador y antes del 01/11: ni se miran', !['vieja','edu','atc','bor'].some(i=>L.v[i]||L.s[i]) && r.vistos===2, r);
  chk('4b a Kommo solo GET y sin el candado', R.req.length>5 && R.req.every(q=>q[0]==='get' && /^https:\/\/(gerenciamultiespumasviscarra|eanez)\.kommo\.com\//.test(q[1])) && R.candados===0 && S.KC_CTA==='', R.req.length);
  R.req=[]; S.anvRepaso_(); R.cache={}; const r2=S.anvRepaso_(); chk('5 no repite lo ya mirado', R.req.length===0 && r2.vistos===0, r2);
  R.ahora=AHORA+21*3600000; R.cache={}; const r3=S.anvRepaso_(); R.ahora+=21*3600000; R.cache={}; S.anvRepaso_(); R.ahora+=21*3600000; R.cache={}; const r5=S.anvRepaso_();
  chk('5b sin anuncio: se vuelve a mirar a las 20 h, hasta 3 veces', r3.vistos===6 && r5.vistos===0, [r3,r5]);
  chk('5c lo leído no cambia con las vueltas', JSON.stringify(S.anvLeer_().v)===JSON.stringify(L.v));
  chk('5d apagado', servidor(VENTAS,KOMMO,{}).anvRepaso_().apagado==='sin_token' && servidor(VENTAS,KOMMO,{ KOMMO_TOKEN_SUENA:'x', KOMMO_ANUNCIOS:'0' }).anvRepaso_().apagado==='KOMMO_ANUNCIOS');
  const doP=JSON.parse(S.doPost({ postData:{ contents:JSON.stringify({ action:'anuncios' }) }, parameter:{} }).t); chk('la acción «anuncios» contesta sin tocar el candado', doP.ok && doP.v.b[0]===DIEZ && R.candados===0);

  const br=await chromium.launch({ executablePath:'/opt/pw-browsers/chromium-1194/chrome-linux/chrome', args:['--no-sandbox'] }), err=[];
  const cx=await br.newContext({ viewport:{ width:1366, height:900 }, timezoneId:'America/La_Paz' }); await cx.route(/^https?:\/\//, q=>q.abort());
  const p=await cx.newPage(); p.on('pageerror', e=>err.push(e.message)); p.on('dialog', d=>d.dismiss());
  await p.clock.setFixedTime(new Date(AHORA)); await p.goto('file://'+PEDIDOS,{ waitUntil:'load' }); await p.waitForTimeout(350);
  const antes=await p.evaluate(([VS])=>{ CONNECTED=false; CARGA_GEN++; CARGA_ESTADO='ok'; ULTIMO_ERROR=''; try{ clearTimeout(CARGA_TIMER); clearInterval(CARGA_TIC); clearInterval(AUTO_TIMER); clearInterval(MIS_TIMER); }catch(e){}
    loadFromServer=function(){}; apiList=function(){ return Promise.resolve({ ok:true, pedidos:[] }); }; window.PED=0;
    apiPost=function(b){ if(b.action==='anuncios'){ window.PED++; return Promise.resolve(window.RES); } return Promise.reject(new Error('x')); };
    window.VS=VS; window.PINTAR=function(){ STATE=JSON.parse(JSON.stringify(VS)); UNLOCKED=true; showView('conta'); segSet('cta-tab','proy'); setContaTab('proy'); document.getElementById('pry-mes').value='2026-12'; renderProyeccion(); };
    window.ANV_PRUEBA=1; SERVER_VER='2026-12-23-d'; PINTAR(); return { h:document.getElementById('pry-anuncios').innerHTML, n:window.PED }; },[VENTAS]);
  chk('7 con el servidor de antes: vacío y sin pedir nada', antes.h==='' && antes.n===0, antes);
  await p.evaluate(D=>{ window.RES=D; SERVER_VER='2026-12-23-e'; PINTAR(); }, L); await p.waitForTimeout(150);
  const q=await p.evaluate(()=>{ const X=anvDatos('2026-12','suena'), PM=proyeccionMes('2026-12').marcas, P=PM.filter(m=>m.g.k==='suena')[0], XH=anvDatos('2026-12','heaven'), PH=PM.filter(m=>m.g.k==='heaven')[0];
    return { f:X.filas.map(f=>[f.n,f.ids.length,f.bs,f.gris]), con:X.con, tot:X.tot, hv:XH.filas.map(f=>[f.n,f.ids.length,f.bs]), hvt:XH.tot.bs, hvv:PH.tot.vendido, sec:[...document.querySelectorAll('#pry-anuncios .anv-m h4')].map(e=>e.textContent.trim()), vend:P.tot.vendido, txt:document.getElementById('pry-anuncios').innerText, ped:window.PED }; });
  chk('6 Heaven aparte: suma lo suyo y no se mezcla con Sueña', Math.abs(q.hvt-q.hvv)<0.005 && q.hv[0][0]==='4DIC | NAVIDAD. ALMOHADAS' && q.sec.length===2 && /Sueña/.test(q.sec[0]) && /Heaven/.test(q.sec[1]), [q.hv,q.sec]);
  const f=o=>q.f.find(x=>x[0]===o)||[];
  chk('6 suma lo vendido de Sueña en «Por vendedor»', Math.abs(q.tot.bs-q.vend)<0.005 && Math.abs(q.f.reduce((a,x)=>a+x[2],0)-q.vend)<0.005, [q.tot,q.vend]);
  chk('6b el paso 24 sale con el nombre de Meta, no con el del flujo', f('AdReel: Solo tengo 10bs')[1]===1 && !f('AdPost: El descanso que soñabas').length, q.f);
  chk('6c dos anuncios con el mismo nombre, juntos', f('AdReel: La calor no existe')[1]===2 && f('AdReel: La calor no existe')[2]===7000 && /2 anuncios con este nombre/.test(q.txt));
  chk('6d uno nuevo: el nombre del flujo, y si dice «Otro anuncio», «Anuncio nuevo»', f('AdReel: Verano')[1]===1 && f('Anuncio nuevo …99990262')[1]===1, q.f);
  chk('6e las que no se saben van al final', q.f.slice(-5).every(x=>x[3]) && f('Escribió por su cuenta, sin tocar un anuncio')[1]===1 && f('Vino a la tienda o llamó (lo cargaron a mano en Kommo)')[1]===1 && f('Cliente de antes del 02/11 (Kommo no guardaba el anuncio)')[1]===1 && f('No está en Kommo con ese celular')[1]===2 && f('Venta cargada antes del 01/11')[1]===1 && /Las que no tienen anuncio, y por qué/.test(q.txt), q.f);
  chk('6f pide la hoja una sola vez', q.ped===1, q.ped);
  const fi=await p.evaluate(()=>{ const T=id=>{ const d=document.createElement('div'); d.innerHTML=anvFichaHtml(STATE.find(x=>x.id===id)); return d.innerText; }; return { a:T('b'), c:T('c'), e:T('e'), hv:T('hv'), edu:T('edu'), atc:T('atc') }; });
  chk('6g la ficha lo dice (también por qué no); Eduardo y ATC no', /Solo tengo 10bs.*por su lead/.test(fi.a) && /La calor no existe.*celular/.test(fi.c) && /no entró por un anuncio/.test(fi.e) && /ALMOHADAS/.test(fi.hv) && !fi.edu && !fi.atc, fi);
  const vis=await p.evaluate(()=>{ const o={}; const M=()=>document.getElementById('modal-box').innerText; showMisModal('b'); o.mis=/Solo tengo 10bs/.test(M()); showPedidoModal('b'); const x=document.querySelector('#modal-box .anv-fi'); o.adm=!!x && /Solo tengo 10bs/.test(x.textContent); closeModal(); return o; }).catch(e=>({ e:e.message }));
  chk('6h en la ficha de Mis pedidos y en la de Administración', vis.mis && vis.adm, vis);
  await p.evaluate(()=>{ closeModal(); PINTAR(); document.querySelector('#pry-anuncios .anv-f').open=true; });
  if(process.env.FOTO) await p.addStyleTag({ content:'.header,.pix-bar,#asis,.toast,[id^=asis],#ver-nueva{display:none!important}' }); if(process.env.FOTO) await (await p.$('#anv-box')).screenshot({ path:process.env.FOTO });
  await p.setViewportSize({ width:390, height:844 }); await p.evaluate(()=>PINTAR()); await p.waitForTimeout(100);
  const an=await p.evaluate(()=>{ const b=document.getElementById('anv-box'); return [b.scrollWidth,b.clientWidth]; }); chk('7b entra en 390 px', an[0]<=an[1]+1, an);
  chk('sin errores de JavaScript', !err.length, err); await br.close();
  console.log('\n'+PASS+' bien, '+FAIL+' mal'); process.exit(FAIL?1:0);
})();
