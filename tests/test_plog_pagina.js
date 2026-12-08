/* 🏭📲 LO QUE LOGÍSTICA TIENE QUE PEDIR A PRODUCCIÓN: LA CUENTA DE LA PÁGINA (08/12/2026; dueño: «pedidos que entran para de aquí a 5, 7 o
   10 días, logística no lo ve… la idea es que ellos presionen a producción»). `plogDatos` arma, POR PRODUCTO y con el saldo de los Excel, lo
   que falta para las entregas de los próximos 15 días, y `plogGuardar` lo deja en `__prod_log__` para el bot. Datos inventados; reloj clavado
   el lunes 07/12/2026 10:00 de Bolivia.
   1. Sin stock: entrega 08/12 → 🔴 ya no llega; 10/12 → 🟠 hoy es el último día; 15/12 → 🆕 sin pedir.
   2. NO confía en las marcas: «✔ hay» sin stock en el Excel igual falta; con stock que no alcanza para todos por fecha, falta lo de después.
   3. Lo marcado 🏭 no se pide de nuevo (y va en «hoy se pidió»); lo de dentro de más de 15 días y «el cliente avisa» no entran.
   4. La medida especial entra renglón por renglón.  5. La fila del sistema: se guarda una vez y no se repite si no cambió.
   (08/12, revisión de Astra) 8. Lo 🏭 de un cliente ya en el conteo se aparta PRIMERO (no se pierde el pedido de antes); lo de fecha
   pasada que sigue apartado (✗) también; un nombre que nadie conoce = «sin contar»; el renglón ENTERO; la medida especial de otro pedido
   con el código estándar ya no saca el producto entero; lo de más de 15 días sí va al panel (no a la fila); «llegó» cuenta lo que llegó
   en parte; «apurar» solo lo que llega DESPUÉS de la entrega; el stock cambiado en el lugar no deja la cuenta vieja; la fila lleva `lec`.
   Se corre:  node tests/test_plog_pagina.js */
const { chromium } = require('/opt/node22/lib/node_modules/playwright');
const path = require('path');
let PASS=0, FAIL=0;
const chk=(l,c,e)=>{ c?PASS++:FAIL++; console.log((c?'✓':'✗'), l, e!=null?('· '+(typeof e==='string'?e:JSON.stringify(e)).slice(0,600)):''); };
const PEDIDOS = process.env.PEDIDOS || path.resolve(__dirname, '..', 'pedidos.html');
(async()=>{
  const browser = await chromium.launch({ executablePath:'/opt/pw-browsers/chromium-1194/chrome-linux/chrome', args:['--no-sandbox'] });
  const errores=[];
  const ctx = await browser.newContext({ viewport:{ width:1300, height:900 }, timezoneId:'America/La_Paz' });
  const page = await ctx.newPage();
  page.on('pageerror', e => errores.push(e.message)); page.on('dialog', d => d.accept());
  await ctx.route(/^https:\/\//, r => r.abort());
  await page.clock.setFixedTime(new Date('2026-12-07T10:00:00-04:00'));
  await page.goto('file://' + PEDIDOS, { waitUntil:'load' });
  await page.waitForTimeout(300);
  const r = await page.evaluate(async () => {
    CONNECTED=true; try{ localStorage.removeItem(LS_PEND); }catch(e){}
    CARGA_GEN++; CARGA_ESTADO='ok'; ULTIMO_ERROR=''; try{ clearTimeout(CARGA_TIMER); clearInterval(CARGA_TIC); }catch(e){}
    if(typeof AUTO_TIMER!=='undefined' && AUTO_TIMER) clearInterval(AUTO_TIMER);
    var esperar=function(ms){ return new Promise(function(r){ setTimeout(r, ms); }); };
    var ICE200={ desc:'COLCHON TITANIO ICE', medida:'200x200', codigo:'CH1222', cant:1, precio:9000 };
    var ICE160={ desc:'COLCHON TITANIO ICE', medida:'160x190', codigo:'CH1201', cant:1, precio:7000 };
    var ORO140={ desc:'SOMIER ORO', medida:'140x190', codigo:'CH0420', cant:1, precio:3000 };
    var ESP={ desc:'COLCHON TITANIO ICE', medida:'155x190', codigo:'', cant:1, precio:8000 };
    var P=function(id, f, x, extra){ return Object.assign({ id:id, oc:'12-'+id, vendedor:'Carola Chavez', cliente:'CLIENTE '+id, celular:'70001001', zona:'Norte', turno:'AM',
      fecha:f, productos:[Object.assign({}, x)], saldo:0, acuenta:0, ts:new Date('2026-12-01T10:00:00-04:00').getTime(), metodoPago:'' }, extra||{}); };
    var ICE180={ desc:'COLCHON TITANIO ICE', medida:'180x190', codigo:'CH1221', cant:1, precio:8000 };
    var SICE160={ desc:'SOMIER TITANIO ICE', medida:'160x190', codigo:'CH1208', cant:1, precio:4000 };
    var SICE180={ desc:'SOMIER TITANIO ICE', medida:'180x190', codigo:'CH1223', cant:1, precio:4000 };
    var SICE140={ desc:'SOMIER TITANIO ICE', medida:'140x190', codigo:'CH1212', cant:1, precio:3500 };
    var L=[ P('201','2026-12-15',ICE200), P('202','2026-12-10',ICE200), P('203','2026-12-08',ICE200),
            P('204','2026-12-15',Object.assign({}, ICE160, { cant:2 })), P('205','2026-12-12',Object.assign({}, ICE160, { cant:4, chk:'ok' })),
            P('206','2026-12-09',Object.assign({}, ORO140, { chk:'ok', chkDe:'Almacen Distribucion Banzer' })),
            P('207','2026-12-15',Object.assign({ chk:'prod', enProd:true, prodF:'2026-12-07' }, ICE200)),
            P('208','2026-12-15',ESP), P('209','2027-01-10',ICE200), P('210','',Object.assign({ avisa:'2026-12-20' }, ICE200)),
            /* 8a: 1 en PTF del 180; el 🏭 del 211 ya llegó y está en el conteo (es de ese cliente); el 212 del 09/12 se queda sin */
            P('211','2026-12-20',Object.assign({}, ICE180, { chk:'prod', enProd:true, prodF:'2026-12-01', prodU:1, prodC:['c1'], prodR:'2026-12-05', prodRm:'excel' })),
            P('212','2026-12-09',ICE180),
            /* 8b: 1 en PTF del somier 160; el 214 (04/12, «✗ no hay», sin ✅) sigue apartado; el 215 se queda sin */
            P('214','2026-12-04',Object.assign({}, SICE160, { chk:'no' })), P('215','2026-12-14',SICE160),
            /* 8c: nadie conoce este producto */
            P('216','2026-12-14',{ desc:'COLCHON INVENTADO DE PRUEBA', medida:'140x190', codigo:'', cant:1, precio:1000 }),
            /* 8d: una medida especial de antes, ENTREGADA, con el código del 160×190 pegado */
            P('217','2026-12-01',Object.assign({}, ICE160, { medida:'155x190' }), { entregado:true }),
            /* 8f: 🏭 del somier 180 pedido hoy: el 218 (entrega 10/12, sale 10/12) llega a tiempo; el 219 (09/12) no */
            P('218','2026-12-10',Object.assign({ chk:'prod', enProd:true, prodF:'2026-12-07' }, SICE180)),
            P('219','2026-12-09',Object.assign({ chk:'prod', enProd:true, prodF:'2026-12-07' }, SICE180)) ];
    var guardados=[];
    apiList=function(){ return Promise.resolve({ ok:true, pedidos:JSON.parse(JSON.stringify(L)) }); };
    apiSave=function(x){ guardados.push(JSON.parse(JSON.stringify(x))); return Promise.resolve({ ok:true, pedido:Object.assign({}, x, { rev:guardados.length }) }); };
    await refrescarEstado(); await esperar(150);
    var k200=stockClave(ICE200), k160=stockClave(ICE160), kOro=stockClave(ORO140), k180=stockClave(ICE180), ks160=stockClave(SICE160), ks140=stockClave(SICE140);
    STOCK.c={ f:'2026-12-07', hora:'08:00', t:1111, u:{}, cod:{} }; STOCK.c.u[k200]=0; STOCK.c.u[k160]=5; STOCK.c.u[kOro]=0; STOCK.c.u[k180]=1; STOCK.c.u[ks160]=1; STOCK.c.u[ks140]=0;
    STOCK.g={ 'Almacen Distribucion Banzer':{ f:'2026-12-07', hora:'08:05', t:2222, u:{}, cod:{} } };
    /* 8e: un «Ya pedí» de 3 somieres 140 del que llegó 1 hoy (en parte) */
    STOCK.p=[{ id:'q1', k:ks140, u:2, total:3, ya:1, f:'2026-12-03', fab:'MORENO', recs:[{ id:'r1', u:1, f:'2026-12-07', ts:1 }] }];
    try{ stockOlvidarIndice(); }catch(e){} try{ SALDO_CACHE=null; }catch(e){} try{ STATE_GEN++; }catch(e){}
    var D=plogDatos(), G=plogAgrupar(D.lineas, D.A);
    var nm=function(L){ return L.map(function(e){ return e[0]+' ×'+e[1]+' '+e[2]+(e[3]?(' ult '+e[3]):''); }); };
    var lin=D.lineas.map(function(l){ return l.p.id+':'+l.u; }).sort();
    SALDO_VISTO=777;
    window.PLOG_PRUEBA=true; ULTIMO_REFRESCO=Date.now(); STOCK_CARGADO=true;
    await plogGuardar(true); var n1=guardados.length;
    PLOG_ULT=0; await plogGuardar(false); var n2=guardados.length;
    var fila=guardados[0]||{}, o={}; try{ o=JSON.parse(fila.observaciones||'{}'); }catch(e){}
    LMP_MEMO={ k:'', s:null, d:null }; var LM=lmpDatos(), lmIds=LM.L.map(function(l){ return l.p.id; }).sort();
    /* 8h: otro aparato dejó una cuenta con una lectura más nueva: al terminar los Excel se relee y se guarda otra vez (una vez) */
    STATE=STATE.filter(function(p){ return String(p.id)!==PLOG_ID; });   // que haya algo para guardar
    var nAntes=guardados.length, vieja=true, lecturas=0, _list=apiList;
    apiList=function(){ lecturas++; return _list(); };
    var _save=apiSave; apiSave=function(x){ guardados.push(JSON.parse(JSON.stringify(x))); if(vieja){ vieja=false; return Promise.resolve({ ok:false, error:'cuenta_vieja' }); } return Promise.resolve({ ok:true, pedido:Object.assign({}, x, { rev:99 }) }); };
    ULTIMO_REFRESCO=Date.now(); var r8h=await plogGuardar(true); apiSave=_save; apiList=_list;
    var reintento={ n:guardados.length-nAntes, ok:!!(r8h&&r8h.ok), lecturas:lecturas };
    /* 8g: el stock cambiado EN EL LUGAR (llegaron 10 del 200×200) y guardado: la cuenta se rehace */
    STOCK.c.u[k200]=10; guardarStock(); var D2=plogDatos(), lin2=D2.lineas.map(function(l){ return l.p.id; });
    return { lmIds:lmIds, lmRojo:LM.rojo, stockJson:JSON.stringify(STOCK), filaJson:JSON.stringify(fila), ta:nm(G.ta), ho:nm(G.ho), nu:nm(G.nu), ph:D.ph, ap:D.ap, ll:D.ll, sc:D.sc, ex:D.ex, k200:k200,
             lin:lin, lin2:lin2, reintento:reintento, n1:n1, n2:n2, id:fila.id, sis:esFilaSistema(fila), o:{ f:o.f, h:!!o.h, t:!!o.t, ex:o.ex, lec:o.lec, v:o.v, L:o.L||[] } };
  });
  const en=(L, t)=>L.some(x=>x.indexOf(t)>=0), tiene=(id)=>r.lin.some(x=>x.split(':')[0]===id);
  chk('1a. sin stock, entrega 08/12: 🔴 ya no llega', en(r.ta, 'TITANIO ICE 200×200 ×1 2026-12-08'), r.ta);
  chk('1b. entrega 10/12: 🟠 hoy (07/12) es el último día', en(r.ho, 'TITANIO ICE 200×200 ×1 2026-12-10 ult 2026-12-07'), r.ho);
  chk('1c. entrega 15/12: 🆕 sin pedir, a más tardar el viernes 11/12 (en el panel, junto con el de enero: ×2)', en(r.nu, 'TITANIO ICE 200×200 ×2 2026-12-15 ult 2026-12-11'), r.nu);
  chk('2a. «✔ hay en Banzer» sin stock en el Excel: igual falta (🔴, entrega 09/12)', en(r.ta, 'SOMIER ORO 140×190 ×1 2026-12-09'), r.ta);
  chk('2b. 5 en PTF para 4 (12/12) + 2 (15/12): falta 1 → el renglón ENTERO del 204 (×2: al marcarlo 🏭 se aparta entero)', en(r.nu, 'TITANIO ICE 160×190 ×2 2026-12-15') && r.lin.indexOf('204:2')>=0, { nu:r.nu, lin:r.lin });
  chk('3a. lo marcado 🏭 no se vuelve a pedir: el 207 no está', !tiene('207'), r.lin);
  chk('3b. …y va en «hoy se pidió» (con los dos 🏭 de los somieres 180)', JSON.stringify(r.ph)===JSON.stringify([['SOMIER TITANIO ICE 180×190', 2], ['TITANIO ICE 200×200', 1]]), r.ph);
  chk('3c. lo de enero (más de 15 días) va al panel pero NO a la fila del WhatsApp; lo que el cliente avisa, a ninguno', tiene('209') && !tiene('210') && !r.o.L.some(e=>/^209\|/.test(e[0])), { lin:r.lin, L:r.o.L.map(e=>e[0]) });
  chk('4. la medida especial, por renglón', en(r.nu, '155×190 (medida especial)'), r.nu);
  chk('8a. el 🏭 del 211 ya en el conteo se aparta PRIMERO: el que se queda sin es el 212 (antes se perdía)', tiene('212') && !tiene('211'), r.lin);
  chk('8b. el «✗ no hay» del 04/12 sigue apartado: el 215 se queda sin; al 214 no se le pide nada', tiene('215') && !tiene('214'), r.lin);
  chk('8c. un producto que nadie conoce = «sin contar» (no se da por 0)', r.sc===1 && !tiene('216'), { sc:r.sc, lin:r.lin });
  chk('8d. la medida especial ENTREGADA con el código del 160×190 ya no saca el 160×190 entero', tiene('204'), r.lin);
  chk('8e. «📥 llegó» cuenta lo que llegó en parte hoy (1 de 3 somieres 140)', JSON.stringify(r.ll).indexOf('SOMIER TITANIO ICE 140×190",1')>=0, r.ll);
  chk('8f. «⏰ apurar» solo lo que llega DESPUÉS de la entrega: el 219 sí, el 218 (llega justo) no', JSON.stringify(r.ap)===JSON.stringify([['SOMIER TITANIO ICE 180×190', 1]]), r.ap);
  chk('8h. «cuenta_vieja» al terminar los Excel: relee la planilla y guarda otra vez, una sola vez', r.reintento.n===2 && r.reintento.ok && r.reintento.lecturas>=1, r.reintento);
  chk('8g. el stock cambiado en el lugar y guardado: la cuenta se rehace (ya no falta el 200×200)', !r.lin2.some(id=>['201','202','203','209'].indexOf(id)>=0), r.lin2);
  chk('5a. se guarda en __prod_log__ (v:2), con los cortes (día, hora y subida) y la lectura (`lec`)', r.n1===1 && r.id==='__prod_log__' && r.sis && r.o.v===2 && r.o.f==='2026-12-07' && r.o.h && r.o.t && r.o.ex===r.ex && /08:00 1111/.test(r.ex) && r.o.lec===777, r.o);
  chk('5a2. cada renglón de la fila con su identidad (pedido|renglón)', r.o.L.length>0 && r.o.L.every(e=>/^\d+\|\d+$/.test(e[0])), r.o.L);
  chk('5b. sin cambios no se vuelve a guardar', r.n2===1, r);
  chk('6. la lista del panel («🏭 Mandar a producir») son los pedidos de la MISMA cuenta',
      JSON.stringify(r.lmIds)===JSON.stringify(['201','202','203','204','206','208','209','212','215']), r.lmIds);
  /* 7. El servidor lee la fila que escribe la página y arma la MISMA clave de los Excel con el __stock__ que la página guarda. */
  {
    const fs=require('fs'), vm=require('vm'); const ctx={ console, JSON, Math, Date, Number, String, Array, Object, RegExp }; vm.createContext(ctx);
    vm.runInContext(fs.readFileSync(path.resolve(__dirname, '..', 'google-apps-script.gs'), 'utf8'), ctx);
    const P=ctx.waPlogLeer_(JSON.parse(r.filaJson)), ex=ctx.waPlogEx_({ observaciones:r.stockJson });
    chk('7. el servidor lee la fila de la página (los mismos renglones) y su clave de los Excel coincide', P && P.L.length===r.o.L.length && P.ex===ex && P.lec===777, { ex, pex:P&&P.ex });
  }
  chk('sin errores de la página', errores.length===0, errores);
  console.log('\n'+PASS+' bien · '+FAIL+' mal'); await browser.close(); process.exit(FAIL?1:0);
})();
