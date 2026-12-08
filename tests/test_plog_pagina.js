/* 🏭📲 LO QUE LOGÍSTICA TIENE QUE PEDIR A PRODUCCIÓN: LA CUENTA DE LA PÁGINA (08/12/2026; dueño: «pedidos que entran para de aquí a 5, 7 o
   10 días, logística no lo ve… la idea es que ellos presionen a producción»). `plogDatos` arma, POR PRODUCTO y con el saldo de los Excel, lo
   que falta para las entregas de los próximos 15 días, y `plogGuardar` lo deja en `__prod_log__` para el bot. Datos inventados; reloj clavado
   el lunes 07/12/2026 10:00 de Bolivia.
   1. Sin stock: entrega 08/12 → 🔴 ya no llega; 10/12 → 🟠 hoy es el último día; 15/12 → 🆕 sin pedir.
   2. NO confía en las marcas: «✔ hay» sin stock en el Excel igual falta; con stock que no alcanza para todos por fecha, falta lo de después.
   3. Lo marcado 🏭 no se pide de nuevo (y va en «hoy se pidió»); lo de dentro de más de 15 días y «el cliente avisa» no entran.
   4. La medida especial entra renglón por renglón.  5. La fila del sistema: se guarda una vez y no se repite si no cambió.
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
    var L=[ P('201','2026-12-15',ICE200), P('202','2026-12-10',ICE200), P('203','2026-12-08',ICE200),
            P('204','2026-12-15',Object.assign({}, ICE160, { cant:2 })), P('205','2026-12-12',Object.assign({}, ICE160, { cant:4, chk:'ok' })),
            P('206','2026-12-09',Object.assign({}, ORO140, { chk:'ok', chkDe:'Almacen Distribucion Banzer' })),
            P('207','2026-12-15',Object.assign({ chk:'prod', enProd:true, prodF:'2026-12-07' }, ICE200)),
            P('208','2026-12-15',ESP), P('209','2027-01-10',ICE200), P('210','',Object.assign({ avisa:'2026-12-20' }, ICE200)) ];
    var guardados=[];
    apiList=function(){ return Promise.resolve({ ok:true, pedidos:JSON.parse(JSON.stringify(L)) }); };
    apiSave=function(x){ guardados.push(JSON.parse(JSON.stringify(x))); return Promise.resolve({ ok:true, pedido:Object.assign({}, x, { rev:guardados.length }) }); };
    await refrescarEstado(); await esperar(150);
    var k200=stockClave(ICE200), k160=stockClave(ICE160), kOro=stockClave(ORO140);
    STOCK.c={ f:'2026-12-07', h:'08:00', u:{}, cod:{} }; STOCK.c.u[k200]=0; STOCK.c.u[k160]=5; STOCK.c.u[kOro]=0;
    STOCK.g={ 'Almacen Distribucion Banzer':{ f:'2026-12-07', h:'08:05', u:{}, cod:{} } };
    try{ stockOlvidarIndice(); }catch(e){} try{ SALDO_CACHE=null; }catch(e){} try{ STATE_GEN++; }catch(e){}
    var D=plogDatos();
    var nm=function(L){ return L.map(function(e){ return e[0]+' ×'+e[1]+' '+e[2]+(e[3]?(' ult '+e[3]):''); }); };
    window.PLOG_PRUEBA=true; ULTIMO_REFRESCO=Date.now(); STOCK_CARGADO=true;
    await plogGuardar(true); var n1=guardados.length;
    PLOG_ULT=0; await plogGuardar(false); var n2=guardados.length;
    var fila=guardados[0]||{}, o={}; try{ o=JSON.parse(fila.observaciones||'{}'); }catch(e){}
    LMP_MEMO={ k:'', s:null, d:null }; var LM=lmpDatos(), lmIds=LM.L.map(function(l){ return l.p.id; }).sort();
    return { lmIds:lmIds, lmRojo:LM.rojo, stockJson:JSON.stringify(STOCK), filaJson:JSON.stringify(fila), ta:nm(D.ta), ho:nm(D.ho), nu:nm(D.nu), ph:D.ph, sc:D.sc, ex:D.ex, k200:k200,
             n1:n1, n2:n2, id:fila.id, sis:esFilaSistema(fila), o:{ f:o.f, h:!!o.h, t:!!o.t, ex:o.ex, nTa:(o.ta||[]).length } };
  });
  const en=(L, t)=>L.some(x=>x.indexOf(t)>=0);
  chk('1a. sin stock, entrega 08/12: 🔴 ya no llega', en(r.ta, 'TITANIO ICE 200×200 ×1 2026-12-08'), r.ta);
  chk('1b. entrega 10/12: 🟠 hoy (07/12) es el último día', en(r.ho, 'TITANIO ICE 200×200 ×1 2026-12-10 ult 2026-12-07'), r.ho);
  chk('1c. entrega 15/12: 🆕 sin pedir, a más tardar el viernes 11/12', en(r.nu, 'TITANIO ICE 200×200 ×1 2026-12-15 ult 2026-12-11'), r.nu);
  chk('2a. «✔ hay en Banzer» sin stock en el Excel: igual falta (🔴, entrega 09/12)', en(r.ta, 'SOMIER ORO 140×190 ×1 2026-12-09'), r.ta);
  chk('2b. 5 en PTF para 4 (12/12, marcados «✔ hay») + 2 (15/12): falta 1, el del 15/12', en(r.nu, 'TITANIO ICE 160×190 ×1 2026-12-15'), r.nu);
  chk('3a. lo marcado 🏭 no se vuelve a pedir: el 200×200 del 15/12 es 1 (el 201), no 2', !en(r.nu, 'TITANIO ICE 200×200 ×2'), r.nu);
  chk('3b. …y va en «hoy se pidió»', JSON.stringify(r.ph)===JSON.stringify([['TITANIO ICE 200×200', 1]]), r.ph);
  chk('3c. lo de enero (más de 15 días) y lo que el cliente avisa no entran', !r.ta.concat(r.ho, r.nu).some(x=>/2027|9999/.test(x)), r);
  chk('4. la medida especial, por renglón', en(r.nu, '155×190 (medida especial)'), r.nu);
  chk('4b. la medida especial no cuenta como «sin contar en los Excel»', r.sc===0, r.sc);
  chk('5a. se guarda en la fila del sistema __prod_log__, con los cortes de los Excel', r.n1===1 && r.id==='__prod_log__' && r.sis && r.o.f==='2026-12-07' && r.o.h && r.o.t && r.o.ex===r.ex && r.o.nTa===2, r);
  chk('5b. sin cambios no se vuelve a guardar', r.n2===1, r);
  chk('6. la lista del panel («🏭 Mandar a producir») son los pedidos de la MISMA cuenta: 201, 202, 203, 204 (el 160×190 del 15/12: el stock va primero al del 12/12), 206 y la especial 208',
      JSON.stringify(r.lmIds)===JSON.stringify(['201','202','203','204','206','208']), r.lmIds);
  /* 7. El servidor lee la fila que escribe la página y arma la MISMA clave de los Excel con el __stock__ que la página guarda. */
  {
    const fs=require('fs'), vm=require('vm'); const ctx={ console, JSON, Math, Date, Number, String, Array, Object, RegExp }; vm.createContext(ctx);
    vm.runInContext(fs.readFileSync(path.resolve(__dirname, '..', 'google-apps-script.gs'), 'utf8'), ctx);
    const P=ctx.waPlogLeer_(JSON.parse(r.filaJson)), ex=ctx.waPlogEx_({ observaciones:r.stockJson });
    chk('7. el servidor lee la fila de la página (mismas listas) y su clave de los Excel coincide', P && P.ta.length===2 && P.nu.length===3 && P.ex===ex, { ex, pex:P&&P.ex });
  }
  chk('sin errores de la página', errores.length===0, errores);
  console.log('\n'+PASS+' bien · '+FAIL+' mal'); await browser.close(); process.exit(FAIL?1:0);
})();
