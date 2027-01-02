/* 🕗⛔ LA ÚLTIMA UNIDAD CON EL EXCEL SIN ACTUALIZAR NO SE PROMETE (31/12; dueño, con el 12-564: «si el Excel no está actualizado… y queda un solo ítem…
   no debería permitirle al vendedor y debería salirle una alerta de confirmar con logística»). Cuida: el cuadrito, la ventana, que NO se guarde, cuándo se
   libera (Excel del día, contraseña, más unidades, otra fecha, almacén al día, ✔ de logística), Eduardo/ROHO, reprogramar y editar.
   Datos inventados (los de `test_saldo_almacen.js`); reloj en el miércoles 23/09/2026 a las 15:00.   node tests/test_saldo_duda.js */
const pw=require('playwright'),path=require('path'),fs=require('fs'); let ok=0,mal=0; const T=(c,n,x)=>{ if(c){ ok++; console.log('✓ '+n); } else { mal++; console.log('✗ '+n, JSON.stringify(x===undefined?'':x).slice(0,900)); } };
const src=fs.readFileSync(path.join(__dirname,'test_saldo_almacen.js'),'utf8'), PRE=src.slice(src.indexOf('function PREPARAR(){'), src.indexOf('/* ── El servidor de verdad'));
const URL='file://'+(process.env.PEDIDOS||path.join(__dirname,'..','pedidos.html')), CAP=process.env.CAP||'';
(async()=>{ const b=await pw.chromium.launch(), er=[], dl=[];
  const abrir=async(o,w)=>{ const p=await (await b.newContext({viewport:{width:w||1366,height:900},timezoneId:'America/La_Paz',deviceScaleFactor:CAP?2:1})).newPage(); p.on('pageerror',e=>er.push(e.message)); p.on('dialog',d=>{ dl.push(d.message()); d.accept(); });
    await p.route(/^https?:/,r=>r.abort()); await p.addInitScript(o=>Object.assign(window,o),Object.assign({FAB_FRENO_PRUEBA:1,PREG_PRUEBA:1},o)); await p.clock.setFixedTime(new Date('2026-09-23T15:00:00-04:00')); await p.goto(URL); await p.waitForTimeout(300); await p.evaluate('void 0;'+PRE+';PREPARAR();void 0'); return p; };
  /* esc = {ban, aca, im, viejo:[almacenes con el Excel de ayer]} */
  const carga=(p,e)=>p.evaluate(async e=>{ const s=_stock(e), ay=_d(-1); (e.viejo||[]).forEach(x=>{ if(x==='aca') s.c.f=ay; if(x==='ban') s.g[BAN].f=ay; if(x==='im') s.g[IMN].f=ay; }); await _escenario(s, e.ped||[]); document.querySelectorAll('.preg-ov .preg-si').forEach(x=>x.click()); _nuevo(); _llenarDatos(e.cli); if(e.vend) document.getElementById('f-vendedor').value=e.vend;
    const f=document.getElementById('f-fecha'); f.value=_d(e.dia||1); f.dispatchEvent(new Event('change')); _renglon(0,Object.assign({},PR.TIT,{cant:e.cant||1})); await _esperar(700); return _caja(0); },e);
  const guarda=p=>p.evaluate(async()=>{ const n=_saves.length; await _guardar(); const m=[...document.querySelectorAll('.preg-ov')].pop(); return { g:_saves.length-n, ab:!!m, t:m?m.innerText:'' }; });
  const todos=['aca','ban','im'], p=await abrir({});
  let c=await carga(p,{ban:{TIT:1},viejo:todos});
  T(/QUEDA 1 SEGÚN EL EXCEL DEL 22\/09/.test(c.txt) && /confirmá con logística/i.test(c.txt) && !/DISPONIBLE ·/.test(c.txt) && /ps-ambar/.test(c.cls),'1. el caso del 12-564: el cuadrito ya no dice «Disponible»',c.txt);
  if(CAP) await p.locator('#f-productos .prod-card').first().screenshot({path:CAP+'/duda1.png'});
  let r=await guarda(p); const visto=r.t+dl.join(' ');
  T(r.g===0 && /Confirmá con logística si este producto está disponible/.test(visto) && /queda 1 y este pedido se lo lleva/.test(visto) && /no está actualizado/.test(visto),'2. no se guarda, y la ventana lo dice',[r,dl]);
  if(CAP && r.ab){ await p.waitForTimeout(400); await p.locator('.preg-c').last().screenshot({path:CAP+'/duda2.png'}); }
  T(/entrega desde el/.test(visto) && /contraseña/.test(visto),'2b. dice qué hacer y desde qué día se fabrica');
  const lib=async(n,e,x)=>{ c=await carga(p,e); if(!c.txt) T(false,n+' (sin cuadrito)'); if(x) await p.evaluate(x); r=await guarda(p); T(!/SEGÚN EL EXCEL/.test(c.txt) || x ? r.g===1 : false, n,[c.txt,r]); await p.evaluate(()=>{ UNLOCKED=false; closeModal(); }); };
  await lib('3. con los Excel de hoy, se guarda',{ban:{TIT:1}}); await lib('4. quedan 2: se guarda',{ban:{TIT:2},viejo:todos}); await lib('5. la tiene un almacén con el Excel al día: se guarda',{aca:{TIT:1},viejo:['ban','im']});
  await lib('6. para cuando ya se llega a fabricar: se guarda',{ban:{TIT:1},viejo:todos,dia:12}); await lib('7. con la contraseña de Administración: se guarda',{ban:{TIT:1},viejo:todos},'UNLOCKED=true'); await lib('8. Eduardo, libre',{ban:{TIT:1},viejo:todos,vend:'Eduardo Añez'},'1');
  c=await carga(p,{ban:{TIT:3},viejo:todos,cant:3}); r=await guarda(p); T(/QUEDAN 3/.test(c.txt) && r.g===0,'9. se lleva las 3 que quedan: tampoco',[c.txt,r.g]);
  c=await carga(p,{im:{TIT:1},viejo:todos,dia:2}); r=await guarda(p); T(/QUEDA 1/.test(c.txt) && r.g===0,'10. la última de Moreno: tampoco',[c.txt,r]);
  c=await carga(p,{ban:{TIT:2},viejo:todos,ped:[]}); c=await p.evaluate(async()=>{ const s=_stock({ban:{TIT:2}}); s.c.f=s.g[BAN].f=s.g[IMN].f=_d(-1); await _escenario(s,[_P({id:'a1',productos:[_linea('TIT',1)]})]); _nuevo(); const f=document.getElementById('f-fecha'); f.value=_d(1); f.dispatchEvent(new Event('change')); _renglon(0,Object.assign({},PR.TIT,{cant:1})); await _esperar(700); return _caja(0); });
  T(/QUEDA 1 SEGÚN/.test(c.txt),'11. hay 2 pero una ya está vendida: queda 1',c.txt);
  /* reprogramar y editar */
  const R=await p.evaluate(async()=>{ const s=_stock({ban:{TIT:1}}); s.c.f=s.g[BAN].f=s.g[IMN].f=_d(-1); const q=(x)=>_P(Object.assign({id:'q1',fecha:_d(8),productos:[_linea('TIT',1)]},x)); await _escenario(s,[q()]); const P0=findById('q1');
    return { ad:fabFrenoPedido(P0,_d(1)).length, at:fabFrenoPedido(Object.assign({},P0,{fecha:_d(1)}),_d(2)).length, ok:fabFrenoPedido(Object.assign({},P0,{productos:[_linea('TIT',1,{chk:'ok'})]}),_d(1)).length, no:reproStockConfirmar(P0,_d(1),'AM') }; });
  T(R.ad===1 && R.no===false,'12. adelantarlo por 📅 Reprogramar también se frena',R); T(R.at===0 && R.ok===0,'13. atrasarlo no; lo que logística ya marcó «✔ hay», tampoco',R);
  const c2=await abrir({},390); c=await carga(c2,{ban:{TIT:1},viejo:todos}); const an=await c2.evaluate(()=>{ const b=document.querySelector('.prod-saldo').getBoundingClientRect(); return b.right<=innerWidth+1; }); T(an && /QUEDA 1/.test(c.txt),'14. en el celular entra');
  /* (02/01/2027, la RPT 01-001) un domingo o feriado el Excel del último día hábil no alcanza para prometer la última unidad */
  const dom=await abrir({}); await dom.clock.setFixedTime(new Date('2026-09-27T15:00:00-04:00')); c=await carga(dom,{ban:{TIT:1},viejo:todos}); r=await guarda(dom); const av=await dom.evaluate(()=>stockCortesViejos().length);
  T(/QUEDA 1 SEGÚN EL EXCEL DEL 26\/09/.test(c.txt) && r.g===0,'14b. un domingo o feriado, con el Excel del último día hábil, tampoco se promete',[c.txt,r]); T(av===0,'14c. y el aviso de «corte viejo» sigue sin reclamarle a logística en su día libre',av);
  T(!er.length,'15. sin errores',er.slice(0,3)); console.log('\n== '+ok+' bien · '+mal+' mal =='); await b.close(); process.exit(mal?1:0); })();
