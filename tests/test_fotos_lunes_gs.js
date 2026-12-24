/* 📸 LAS FOTOS DE LOS LUNES Y EL CIERRE COMERCIAL EN EL SERVIDOR (24/12, Jarvis J03, J04, J06 y K63; .gs 2026-12-24-a), con el .gs real:
   1. dos aparatos con la misma copia, una página vieja sin sello y una fila que no se entiende;
   2. un perdón de Administración entra y nadie lo saca;
   3. el cierre comercial pide una página al día;
   4. la misma vendedora escrita con el acento suelto es la misma.
   Se corre:  node tests/test_fotos_lunes_gs.js   (GS=<otro .gs>) */
const fs = require('fs'), vm = require('vm'), path = require('path');
const GS = process.env.GS || path.resolve(__dirname, '..', 'google-apps-script.gs');
let PASS = 0, FAIL = 0;
const chk = (l, c, e) => { c ? PASS++ : FAIL++; console.log((c ? '✓' : '✗'), l, e != null ? ('· ' + JSON.stringify(e).slice(0, 420)) : ''); };
/* ── El servidor: el .gs real con un Google de mentira (igual que test_concurrencia.js) ── */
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
    'A cuenta (Bs)','Facturar a','NIT','N° del día','Verificado','Fotos entrega'];
  const sh = hacerPlanilla([HDR]), shR = hacerPlanilla([]), props = {};
  const cache = { _m:{}, get(k){ return Object.prototype.hasOwnProperty.call(this._m,k)?this._m[k]:null; }, put(k,v){ this._m[k]=String(v); }, putAll(o){ for(const k in o) this._m[k]=String(o[k]); }, remove(k){ delete this._m[k]; } };
  const ctx = {
    console, Date,
    SpreadsheetApp: { getActiveSpreadsheet: () => ({ getSheetByName: (n) => n==='Rechazos' ? shR : sh, insertSheet: (n) => n==='Rechazos' ? shR : sh }), flush: () => {} },
    PropertiesService: { getScriptProperties: () => ({ getProperty:(k)=>props[k]!=null?props[k]:null, setProperty:(k,v)=>{ props[k]=v; },
      deleteProperty:(k)=>{ delete props[k]; }, setProperties:(o)=>{ Object.assign(props,o); } }) },
    UrlFetchApp: { fetch: () => ({ getResponseCode: () => 404, getContentText: () => '{}' }) },
    LockService: { getScriptLock: () => ({ waitLock(){}, releaseLock(){} }) },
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
  return { ctx, sh, shR, post, fila, version: ctx.SCRIPT_VERSION };
}

const ID = '__al_dia_sem__', E = (r, x) => Object.assign({ r, d:r ? 'Factura' : '' }, x || {}), obs = (s) => JSON.stringify({ v:1, s });
const nueva = (s) => { const S = servidor(); S.g = (body) => JSON.parse(S.post(JSON.stringify(Object.assign({ action:'save', fv:1 }, body)))); S.g({ pedido:{ id:ID, fecha:'', cliente:'📸', observaciones:obs(s), rev:0 } });
  S.s = () => { try { return JSON.parse(S.fila(ID).observaciones).s; } catch (e) { return null; } }; S.rev = () => S.fila(ID).rev; return S; };
const fila = (s, rev) => ({ id:ID, fecha:'', cliente:'📸', observaciones:typeof s === 'string' ? s : obs(s), rev:rev || 0 });
const L14 = { t:1, f:'2026-12-14', por:{ Isabel:E(0), Andrea:E(1) } }, M21 = { t:2, f:'2026-12-21', por:{ Isabel:E(1), Andrea:E(0) } };

let S = nueva({ '2026-12-14':L14, '2026-12-21':M21 }), rv = S.rev();
const n1 = Object.assign({}, M21, { n:{ t:10, por:{ Isabel:E(0), Andrea:E(0) } } }), n2 = Object.assign({}, M21, { n:{ t:11, por:{ Isabel:E(1), Andrea:E(1) } } });
let a = S.g({ pedido:fila({ '2026-12-14':L14, '2026-12-21':n1 }, rv), juntar:true }), b = S.g({ pedido:fila({ '2026-12-14':L14, '2026-12-21':n2 }, rv), juntar:true });
chk('⚠️ 1a. dos aparatos a las 21:00 con la misma copia: gana la primera foto, la segunda no la pisa y le vuelve la buena', a.ok && b.ok && JSON.parse(b.pedido.observaciones).s['2026-12-21'].n.t === 10 && S.s()['2026-12-21'].n.t === 10, [a.ok, b.error, S.s()['2026-12-21'].n]);
b = S.g({ pedido:fila({ '2026-12-21':M21 }, 0) });
chk('⚠️ 1b. una página vieja (sin sello) con la copia de la mañana no borra la foto de la noche ni la semana anterior', S.s()['2026-12-21'].n && S.s()['2026-12-21'].n.t === 10 && !!S.s()['2026-12-14'], S.s());
b = S.g({ pedido:fila({ '2026-12-28':{ t:20, f:'2026-12-28', por:{ Isabel:E(0) } } }, 0) });
chk('1c. una semana nueva entra y las otras quedan', b.ok && Object.keys(S.s()).length === 3, Object.keys(S.s()));
b = S.g({ fv:0, pedido:fila({ '2027-01-04':{ t:30, f:'2027-01-04', por:{ Isabel:E(1) } } }, 0) });
chk('⚠️ 1e. (Fable) una página de antes, que juzga la foto de la madrugada con el martes, no puede sacarla', !b.ok && b.error === 'actualizar' && !S.s()['2027-01-04'], b.error);
b = S.g({ pedido:fila({ '2026-12-21':null, '2027-01-04':null }, 0) });
chk('1f. (Fable) una semana en null no rompe ni borra nada', b.ok && S.s()['2026-12-21'].n.t === 10 && !('2027-01-04' in S.s()), Object.keys(S.s()));
b = S.g({ pedido:fila('{"v":1,"s":{"2026-', 0) });
chk('⚠️ 1d. si lo que llega no se entiende, no se guarda', !b.ok && b.error === 'fotos_ilegibles' && Object.keys(S.s()).length === 3, b.error);

const perd = JSON.parse(JSON.stringify(S.s())); perd['2026-12-14'].por.Andrea = { r:0, d:'', perdon:'Eduardo', antes:{ r:1, d:'Factura' } };
b = S.g({ pedido:fila(perd, S.rev()), juntar:true });
chk('2a. un perdón de Administración entra', b.ok && S.s()['2026-12-14'].por.Andrea.perdon === 'Eduardo', S.s()['2026-12-14'].por);
b = S.g({ pedido:fila({ '2026-12-14':L14 }, 0) });
chk('⚠️ 2b. y una copia de antes no se lo saca', S.s()['2026-12-14'].por.Andrea.r === 0 && !!S.s()['2026-12-14'].por.Andrea.perdon, S.s()['2026-12-14'].por);
{ const r = S.sh._datos.find(f => f[0] === ID), i = r.findIndex(c => typeof c === 'string' && c.indexOf('"s"') > 0); const roto = r[i].slice(0, 40); r[i] = roto; b = S.g({ pedido:fila({ '2026-12-28':M21 }, 0) });
  chk('⚠️ 2c. si la fila guardada no se entiende, no se pisa', !b.ok && b.error === 'fotos_ilegibles' && r[i] === roto, b.error); }

S = nueva({}); const cie = (x) => S.g(Object.assign({ pedido:{ id:'__cierre_comercial__', fecha:'', cliente:'🏁', observaciones:'{"v":1,"m":{"2026-12":{"c":1}}}', rev:0 } }, x));
a = cie({}); chk('⚠️ 3a. una página vieja no puede cerrar el mes: «actualizar» y no se guarda nada', !a.ok && a.error === 'actualizar' && !S.fila('__cierre_comercial__'), a.error);
b = cie({ cv:1 }); chk('3b. una página al día sí', b.ok && !!S.fila('__cierre_comercial__'), b.ok);
const N = S.ctx.waEfeNorm_;
chk('⚠️ 4a. «Carola Chávez» con el acento suelto = con la tilde = sin tilde', N('Carola Cha\u0301vez') === N('Carola Chávez') && N('Carola Chavez') === N('Carola Chávez'), N('Carola Cha\u0301vez'));
{ /* K63 de punta a punta: la misma vendedora escrita de dos formas es UNA comisión */
  const V = (id, v, bs) => ({ id, amb:'tienda', v, g:'heaven', ym:'2026-12', f:'2026-12-10', reg:'2026-12-10', bs, p:{ id, productos:[{ desc:'COLCHON TITANIO ICE', cant:1, precio:bs }] } });
  const metas = { id:'__metas__', observaciones:JSON.stringify({ v:1, m:{ '2026-12':{ vd:{ 'Carola Chavez':[120000, 140000] }, esc:{ heaven:{ t:[['m', 2]], b:1 } } } } }) };
  const c = S.ctx.waCcmCuenta_([V('a', 'Carola Chávez', 20000), V('b', 'Carola Cha\u0301vez', 110000)], { '__metas__':metas }, '2026-12'), F = c.filas.filter(x => /carola/i.test(x.v));
  chk('⚠️ 4c. en el cierre del servidor, las dos formas de escribir «Chávez» suman en UNA fila (Bs 130.000)', F.length === 1 && Math.abs(F[0].bs - 130000) < 0.01, F.map(x => [x.v, x.bs, x.to])); }
chk('4b. y la ñ', N('Eduardo An\u0303ez') === N('Eduardo Añez'), N('Eduardo An\u0303ez'));
console.log('\n' + PASS + ' bien · ' + FAIL + ' mal'); process.exit(FAIL ? 1 : 0);
