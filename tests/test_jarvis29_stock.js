/* 📥 LA AUDITORÍA DE JARVIS DEL 29/11: EXCEL DE EXISTENCIAS Y STOCK (#18, #19, #20, #21, #34).

   LO QUE CUIDA:
   #18 Dos códigos que la lista no conoce con el mismo nombre y medida (ZZ001 = 2, ZZ002 = 4) son dos productos (§4cy). Si al otro día
       ZZ001 se agota (el reporte no lo trae), ZZ002 sigue con SU clave: antes pasaba a la de ZZ001, sin aviso.
   #19 Un renglón con producto y la cantidad EN BLANCO no es «0 unidades»: no se lee, y el archivo no se usa (con «existencia <> 0» el
       panel lo daría por agotado).
   #20 «EXISTENCIAS ALMACEN AL» de MAÑANA no es «sin fecha»: no entra aunque el pie diga hoy.
   #21 Una salida a mano ANULADA (lápida `an`) no se poda mientras siga después del último Excel de su almacén: una copia demorada sin
       base la revivía y el depósito bajaba otra vez.
   #34 Un archivo de varios almacenes sin el «TOTAL :» de alguno no se lee a medias ni entero como uno solo.
   Con las funciones de la página (existLoteDe, existLeer, existNoEsDeHoy, confirmarImportExist, stockPodarControl, stockFusionar), sin red.

   Reloj CLAVADO (viernes 27/11/2026, 10:00 de Bolivia). Solo datos sintéticos.
   Se corre:  node tests/test_jarvis29_stock.js   (PEDIDOS=… para correrla contra otra versión) */
const { chromium } = require('/opt/node22/lib/node_modules/playwright');
const path = require('path');
let PASS=0, FAIL=0;
const chk=(l,c,e)=>{ c?PASS++:FAIL++; console.log((c?'✓':'✗'), l, e!=null?('· '+(typeof e==='string'?e:JSON.stringify(e)).slice(0,400)):''); };
const PEDIDOS = process.env.PEDIDOS || path.resolve('pedidos.html');

(async()=>{
  const browser = await chromium.launch({ executablePath:'/opt/pw-browsers/chromium-1194/chrome-linux/chrome', args:['--no-sandbox'] });
  const errores=[];
  const ctx = await browser.newContext({ viewport:{ width:1440, height:1000 }, timezoneId:'America/La_Paz' });
  const page = await ctx.newPage();
  page.on('pageerror', e => errores.push(e.message)); page.on('dialog', d => d.accept());
  await ctx.route(/^https:\/\//, r => r.abort());
  await page.clock.setFixedTime(new Date('2026-11-27T10:00:00-04:00'));
  await page.goto('file://' + PEDIDOS, { waitUntil:'load' });
  await page.waitForTimeout(300);
  const r = await page.evaluate(async () => {
    CONNECTED=false; CARGA_GEN++; CARGA_ESTADO='ok'; try{ clearTimeout(CARGA_TIMER); clearInterval(CARGA_TIC); }catch(e){}
    var t=[]; var _t=toast; toast=function(m){ t.push(String(m)); };
    var cab=function(al){ return [{ C:'MULTIESPUMAS' }, { C:'MORENO', X:'EXISTENCIAS ALMACEN  AL ', AR:al||'27/11/2026' }, { BC:'(Productos con existencia <> 0)' },
      { F:'Almacén Inicial :', P:'01-05-103  IM - PRODUCTOTERMINADO', AK:'Almacén Final :', AX:'01-05-103  IM - PRODUCTOTERMINADO' }, { C:'Línea de Productos', BA:'Cantidad' },
      { G:'Código Producto', W:'Nombre Producto', AZ:' CUI', BD:'Unidad' }]; };
    var abre=function(cod, alm){ return [{ Y:Number(cod), AE:alm }, { B:'COLCHONES PROPIOS' }, { D:'HEAVEN' }]; };
    var prods=function(ps){ return ps.map(function(p){ var f={ G:p[0], W:p[1], BD:'PZA' }; if(p[2]!==null) f.AY=p[2]; return f; }); };
    var cierra=function(alm, tot){ return [{ Q:'TOTAL :', U:alm, AV:tot }]; };
    var bloque=function(cod, alm, ps){ var tot=0; ps.forEach(function(p){ tot+=Number(p[2])||0; }); return abre(cod, alm).concat(prods(ps), cierra(alm, tot)); };
    var pie=[{ B:'iv380_34', Z:'Página 1 de 1', AZ:'Fecha : 27/11/2026 08:00:00 - logistica' }];
    var PTF='PRODUCTOS TERMINADOS FAB.', IM='IM - PRODUCTOTERMINADO';
    var out={};

    // #18 · el homónimo que se agota
    STOCK=stockVacio();
    var R1=existLeer(cab().concat(bloque('105003', PTF, [['ZZ001','PRODUCTO RARO 140X190',2],['ZZ002','PRODUCTO RARO 140X190',4]]), pie), PTF);
    var k1={}; (R1.items||[]).forEach(function(x){ k1[x.cod]=x.k; });
    STOCK.c={ f:'2026-11-26', hora:'08:00:00', u:{}, cod:R1.cods };
    var R2=existLeer(cab().concat(bloque('105003', PTF, [['ZZ002','PRODUCTO RARO 140X190',4]]), pie), PTF);
    var k2={}; (R2.items||[]).forEach(function(x){ k2[x.cod]=x.k; });
    out.k18={ antes:k1, despues:k2 };

    // #19 · la cantidad en blanco
    STOCK=stockVacio(); var k19=stockClave({ desc:'TITANIO ICE 2.5PLZ 160X190CM', medida:medidaDeTexto('TITANIO ICE 2.5PLZ 160X190CM'), codigo:'CH1201' });
    STOCK.c={ f:'2026-11-26', hora:'08:00:00', u:{ 'X|1':5 }, cod:{} }; STOCK.c.u[k19]=7; out.k19=k19;
    var L19=existLoteDe(cab().concat(bloque('105003', PTF, [['CH1201','TITANIO ICE 2.5PLZ 160X190CM',null],['CH1129','OTRO PRODUCTO 140X190',3]]), pie), '');
    var R19=L19 && L19.lista && L19.lista[0];
    out.malos19=R19 && R19.malos;
    out.items19=R19 && R19.items.map(function(x){ return x.cod+'='+x.cant; });
    if(R19){
      EXIST_IMP=R19; EXIST_COLA=[]; try{ renderImportExist(); }catch(e){ out.err19=String(e); }
      var b=document.getElementById('exist-usar'); out.btn19=b ? !!b.disabled : null;
      t=[]; try{ confirmarImportExist(); }catch(e){ out.err19b=String(e); }
      out.aviso19=((document.getElementById('exist-malos')||{}).textContent||'');
      out.cf19=String(STOCK.c.f||''); out.toast19=t.join(' | '); out.u19=(STOCK.c.u||{})[k19];
      try{ closeModal(); }catch(e){}
      EXIST_IMP=null;
    }

    // #20 · existencias al de MAÑANA, pie de hoy
    STOCK=stockVacio();
    var L20=existLoteDe(cab('28/11/2026').concat(bloque('105003', PTF, [['CH1201','TITANIO ICE 2.5PLZ 160X190CM',3]]), pie), '');
    var R20=L20 && L20.lista && L20.lista[0];
    out.fecha20=R20 && R20.fecha; out.noHoy20=R20 ? existNoEsDeHoy(R20) : 'sin R';
    var R20b=existLeer(cab('27/11/2026').concat(bloque('105003', PTF, [['CH1201','TITANIO ICE 2.5PLZ 160X190CM',3]]), pie), PTF);
    existPonerHora(R20b, existHoraDePie(pie), null);
    out.noHoy20b=existNoEsDeHoy(R20b);

    // #34 · sin subtotales de almacén
    var a34=cab().concat(abre('105003', PTF), prods([['CH1201','TITANIO ICE 2.5PLZ 160X190CM',2]]), abre('105005', IM), prods([['CH1201','TITANIO ICE 2.5PLZ 160X190CM',6]]),
      [{ Q:'TOTAL GENERAL :', AV:8 }], pie);
    var L34a=existLoteDe(a34, ''); out.l34a=L34a && { error:L34a.error, n:(L34a.lista||[]).length };
    var b34=cab().concat(bloque('105003', PTF, [['CH1201','TITANIO ICE 2.5PLZ 160X190CM',2]]), abre('105005', IM), prods([['CH1201','TITANIO ICE 2.5PLZ 160X190CM',6]]),
      [{ Q:'TOTAL GENERAL :', AV:8 }], pie);
    var L34b=existLoteDe(b34, ''); out.l34b=L34b && { error:L34b.error, n:(L34b.lista||[]).length };
    // el de un solo almacén, con su bloque cerrado, sigue igual; y el de los dos bien cerrados también
    var L34c=existLoteDe(cab().concat(bloque('105003', PTF, [['CH1201','TITANIO ICE 2.5PLZ 160X190CM',2]]), bloque('105005', IM, [['CH1201','TITANIO ICE 2.5PLZ 160X190CM',6]]), pie), '');
    out.l34c=L34c && { error:L34c.error, n:(L34c.lista||[]).length };

    // #21 · la salida anulada que revive
    var K='TITANIO ICE|160x190';
    var S=stockVacio(); S.pv=STOCK_PV; S.v=2;
    S.c={ f:'2026-11-20', hora:'08:00:00', u:{}, cod:{} }; S.c.u[K]=10;
    var tsS=new Date('2026-11-22T11:00:00-04:00').getTime();
    var sm={ id:'mJ21', k:K, u:3, f:'2026-11-22', ts:tsS, m:'salida a mano', alm:'', pre:0 };
    var viejo=JSON.parse(JSON.stringify(S)); viejo.sm=[JSON.parse(JSON.stringify(sm))];   // la copia demorada: la salida sin anular
    S.sm=[Object.assign({}, sm, { an:{ t:tsS+60000, m:'anulada' } })];
    stockPodarControl(S, '2026-11-27');
    out.smPodada=(S.sm||[]).map(function(x){ return x.id+(x.an?'†':''); });
    var F=stockFusionar(null, S, viejo);
    out.smFus=(F.sm||[]).map(function(x){ return x.id+(x.an?'†':''); });
    STOCK=F; stockOlvidarIndice();
    out.man21=stockSalidasManuales(((F.sm||[])[0]||{}).k||K); out.c21=STOCK.c && STOCK.c.f; out.sm21=JSON.stringify(STOCK.sm);
    // …y un Excel posterior a la salida la deja podarse (ya está adentro de ese conteo)
    var S2=JSON.parse(JSON.stringify(S)); S2.c={ f:'2026-11-23', hora:'08:00:00', u:{}, cod:{} }; S2.c.u[K]=10;
    stockPodarControl(S2, '2026-11-27');
    out.smTrasExcel=(S2.sm||[]).length;

    toast=_t;
    return out;
  });
  chk('#18a. el primer corte: ZZ001 y ZZ002 con claves distintas', r.k18.antes.ZZ001 && r.k18.antes.ZZ002 && r.k18.antes.ZZ001!==r.k18.antes.ZZ002, r.k18.antes);
  chk('#18b. ZZ001 se agota: ZZ002 sigue con SU clave (antes pasaba a la de ZZ001)', r.k18.despues.ZZ002===r.k18.antes.ZZ002, r.k18);
  /* (29/11, dueño: «que avise») el Excel se usa igual; el renglón sin cantidad avisa y queda con lo que tenía (7), nunca en 0 */
  chk('#19a. la cantidad en blanco no se lee como 0: queda con la del corte anterior (7)', r.malos19===1 && (r.items19||[]).indexOf('CH1201=7')>=0, { malos:r.malos19, items:r.items19 });
  chk('#19b. el botón «Usar» sigue prendido y la vista previa avisa cuál es', r.btn19===false && /CH1201/.test(r.aviso19||'') && /queda en 7/.test(r.aviso19||''), { btn:r.btn19, aviso:r.aviso19 });
  chk('#19c. confirmar usa el Excel y ese producto sigue con 7', r.cf19!=='2026-11-26' && r.u19===7, { f:r.cf19, u:r.u19, t:r.toast19, e:r.err19||r.err19b });
  chk('#20a. «existencias al» de mañana no entra (antes quedaba como de hoy por el pie)', r.noHoy20 && r.noHoy20.txt, { fecha:r.fecha20, noHoy:r.noHoy20 });
  chk('#20b. el de hoy con el pie de hoy sigue entrando', r.noHoy20b===null, r.noHoy20b);
  chk('#34a. dos almacenes sin ningún «TOTAL :» no se leen enteros como uno', r.l34a && !!r.l34a.error, r.l34a);
  chk('#34b. el segundo sin su «TOTAL :» no se lee a medias (solo PTF)', r.l34b && !!r.l34b.error, r.l34b);
  chk('#34c. los dos bien cerrados se leen los dos', r.l34c && !r.l34c.error && r.l34c.n===2, r.l34c);
  chk('#21a. la salida anulada después del Excel vigente no se poda', (r.smPodada||[]).indexOf('mJ21†')>=0, r.smPodada);
  chk('#21b. la copia demorada no la revive', (r.smFus||[]).indexOf('mJ21†')>=0 && (r.smFus||[]).indexOf('mJ21')<0, r.smFus);
  chk('#21c. el depósito no baja otra vez', r.man21===0, [r.man21, r.c21, r.sm21]);
  chk('#21d. con un Excel posterior a la salida, la marca se poda', r.smTrasExcel===0, r.smTrasExcel);
  chk('sin errores en la página', !errores.length, errores.slice(0,3));
  console.log('\n'+PASS+' bien · '+FAIL+' mal');
  await browser.close();
  process.exit(FAIL?1:0);
})();
