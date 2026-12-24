/* 📱 LA LISTA DE JARVIS, PARTE D, EN LA PÁGINA (24/12/2026): K11 (la segunda foto de otra operación), K23 (cuántas unidades ya conté de cada pedido),
   K42 (la copia del teléfono sin lugar) y K44 (la página abierta cuando cambia el tema). Datos inventados, sin red. */
const { chromium }=require('playwright'), path=require('path'); const PAG='file://'+(process.env.PEDIDOS||path.resolve('pedidos.html'));
let ok=0, mal=0; const chk=(l,c,v)=>{ c?ok++:mal++; console.log((c?'✓ ':'✗ ')+l+(v!=null?(' · '+JSON.stringify(v).slice(0,330)):'')); };
(async()=>{
  const b=await chromium.launch(), errs=[]; const abrir=async(hora, antes)=>{ const c=await b.newContext({ timezoneId:'America/La_Paz' }); await c.route(/^https?:/,r=>r.abort()); if(antes) await c.addInitScript(antes); const p=await c.newPage(); p.on('pageerror',e=>errs.push(e.message)); await p.clock.setFixedTime(new Date(hora+'-04:00')); await p.goto(PAG); await p.evaluate(()=>{ CARGA_GEN++; clearTimeout(CARGA_TIMER); clearInterval(AUTO_TIMER); }); return p; };
  let p=await abrir('2026-12-23T11:00:00'), r;
  /* K11 */
  r=await p.evaluate(()=>{ window.CPV_PRUEBA=true; window.IAC_SUBIR_PRUEBA=true; CONNECTED=true; SERVER_VER='2026-12-24-c';
    var L=(m,ref)=>({ cp:true, le:true, m:m, mo:'BOB', f:'2026-12-23', ref:ref, ti:'qr', bd:'BISA' });
    IAC.res={ A:L(1000,'111111'), B:L(300,'222222'), C:L(1000,'333333'), D:L(300,'111111') };
    var V=(id,comps,mas)=>({ id:id, oc:'12-9'+id, vendedor:'Carola Chavez', cliente:'X', ts:Date.now(), fecha:'2026-12-28', pagado:true, saldo:0, acuenta:0, productos:[{desc:'X',cant:1,precio:1000}], metodoPago:textoCobros([{ metodo:'QR', banco:'BISA', monto:1000, fecha:'2026-12-23', nota:'1', comps:comps }].concat(mas||[])) });
    var mira=v=>{ STATE=[v]; STATE_GEN++; SALDO_GEN++; var e=cpvEstado(v); return e?[e.dice,e.anot,e.mas,e.favor]:null; };
    return { extra:mira(V('1',['A','B'])), sola:mira(V('2',['A'])), copia:mira(V('3',['A','C'])), otropago:mira(V('4',['A','B'],[{ metodo:'QR', banco:'BISA', monto:300, fecha:'2026-12-23', nota:'2', comps:['B'] }])), mismoN:mira(V('5',['A','D'])) }; });
  chk('K11a ⚠️ pago de 1.000 con una foto de 1.000 y OTRA operación de 300: lo pregunta (dice 1.300)', r.extra && r.extra[0]===1300 && r.extra[2]===true, r);
  chk('K11b. una foto sola, la misma por dos lecturas, la del otro pago de la venta o el mismo N°: no molesta', [r.sola,r.copia,r.otropago,r.mismoN].every(x=>x && x[2]===false), r);
  /* K23 */
  r=await p.evaluate(()=>{ var P=(id,n,f,x)=>Object.assign({ id:id, oc:'12-1', cliente:'X', vendedor:'Carola Chavez', fecha:f, ts:Date.now(), productos:[{desc:'COLCHON TITANIO ICE',medida:'160x190',codigo:'CH1201',cant:n}] },x);
    var k=stockClave(P('z',1).productos[0]); STATE=[P('a',2,'2026-12-28'),P('b',1,'2026-12-28',{ productos:[{desc:'COLCHON TITANIO ICE',medida:'160x190',codigo:'CH1201',cant:1},{desc:'COLCHON TITANIO ICE',medida:'160x190',codigo:'CH1201',cant:3}] }),P('v',5,'2026-11-02'),P('s',1,'')]; return saldoCantConClave(k); });
  chk('K23. la página manda cuántas unidades ya contó de cada pedido (sumando renglones; lo viejo no)', JSON.stringify(r)==='{"a":2,"b":4,"s":1}', r);
  /* K42 */
  r=await p.evaluate(()=>{ var set=Storage.prototype.setItem, tope=1e9; Storage.prototype.setItem=function(k,v){ if(k===LS_KEY && v.length>tope) throw new DOMException('lleno','QuotaExceededError'); return set.call(this,k,v); };
    var h=Date.now(), N=(i,d)=>({ id:'n'+i, oc:'12-'+i, cliente:'X', vendedor:'Carola Chavez', entregado:true, pagado:true, saldo:0, ts:h-d*864e5, fecha:isoDeTsBolivia(h-d*864e5), productos:[], observaciones:'y'.repeat(300) }); var lee=()=>{ try{ return JSON.parse(localStorage.getItem(LS_KEY)||'null'); }catch(e){ return null; } };
    STATE=[]; for(var i=0;i<100;i++) STATE.push(N(i, i%40)); saveMirror(); var o={ todo:lee().length }; tope=30000; saveMirror(); o.corta=(lee()||[]).length; o.pend=getPending().length; tope=100; saveMirror(); o.nada=(lee()||[]).length; Storage.prototype.setItem=set; return o; });
  chk('K42a. con lugar guarda todo', r.todo===100, r); chk('K42b ⚠️ sin lugar para todo: una copia más corta, no ninguna', r.corta>10 && r.corta<100, r); chk('K42c ⚠️ sin lugar ni para eso: queda la anterior', r.nada===r.corta, r);
  await p.context().close();
  /* K44 */
  p=await abrir('2026-12-30T22:00:00'); const cl=()=>p.evaluate(()=>[document.documentElement.className.match(/tema-[a-z-]+/)[0], TEMA_MES, temaDeFecha(Date.now())]);
  r=await cl(); chk('K44a. el 30/12: Navidad', r.join()==='tema-navidad,navidad,navidad', r);
  r=await p.evaluate(()=>[2026,2027].map(y=>['-10-31','-11-01','-11-13','-11-30','-12-01','-12-30','-12-31'].map(d=>temaDeFecha(Date.parse(y+d+'T12:00:00-04:00'))).join()).concat(['2027-01-02','2027-01-03','2027-05-20','2027-08-06','2027-09-24'].map(d=>temaDeFecha(Date.parse(d+'T12:00:00-04:00'))).join()));
  chk('K44b. el tema de cada fecha, como siempre', r[0]==='halloween,todos-santos,black-friday,black-friday,navidad,navidad,anio-nuevo' && r[1]==='halloween,todos-santos,black-friday,todos-santos,navidad,navidad,anio-nuevo' && r[2]==='anio-nuevo,espuma,madre,patria,santa-cruz', r);
  await p.clock.setFixedTime(new Date('2026-12-31T08:00:00-04:00')); let nav=0; p.on('framenavigated',()=>nav++);
  r=await p.evaluate(()=>{ window.VER_AUTO_PRUEBA=true; CONNECTED=true; EDIT_ID='x'; var a=temaDiaTic(); EDIT_ID=null; return a; }); chk('K44c ⚠️ con alguien corrigiendo un pedido, NO se recarga', r===false && nav===0, [r,nav]);
  const q=await p.evaluate(()=>{ VER_AUTO.toque=0; document.activeElement && document.activeElement.blur(); return [verOcupado(), temaDiaTic()]; }).catch(e=>e.message.slice(0,60)); await p.waitForTimeout(1500);
  r=await cl(); chk('K44d ⚠️ libre, se recarga sola y queda en Año Nuevo (sin «Nochebuena: faltan 357 días»)', nav>=1 && r[0]==='tema-anio-nuevo' && !/357/.test(await p.evaluate(()=>document.body.innerText)), [q,nav,r]);
  r=await p.evaluate(()=>{ window.VER_AUTO_PRUEBA=true; CONNECTED=true; VER_AUTO.toque=0; return temaDiaTic(); }); chk('K44e. y no entra en vueltas', r===false, r);
  r=await p.evaluate(()=>{ var h=document.documentElement.classList; h.remove('tema-anio-nuevo'); h.add('tema-navidad'); return ['2026-12-20','2026-12-24','2026-12-25','2026-12-26','2027-01-01'].map(d=>(hcDatos(d)||{}).b||''); }); chk('K44f. (Fable 7) la cuenta de Navidad se calla después del 25', /4/.test(r[0]) && /Feliz/.test(r[1]) && /Feliz/.test(r[2]) && !r[3] && !r[4], r);
  chk('9. sin errores de JavaScript', !errs.length, errs); await b.close(); console.log(ok+' bien · '+mal+' mal'); process.exit(mal?1:0);
})().catch(e=>{ console.error(e); process.exit(2); });
