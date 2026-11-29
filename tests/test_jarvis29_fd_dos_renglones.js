/* 🏭 (29/11, Jarvis #30) «Lo que nos debe la fábrica» con DOS renglones iguales en el mismo pedido (mismo producto, medida y día pedido):
   los dos comparten la clave `fdLineaClave` (pedido + producto + día). Una recepción de 1 que anotó el Excel no puede valer para los dos:
   uno llegó y al otro le falta 1. Y un lote con 2 unidades le anota una a cada renglón (antes el segundo chocaba con el id del primero).
   Reloj clavado (sábado 28/11/2026 12:00 de Bolivia), datos inventados, red cortada.
   Se corre: HTTPS_PROXY=http://127.0.0.1:9 TZ=America/La_Paz node tests/test_jarvis29_fd_dos_renglones.js  (PEDIDOS=<otro html>) */
const { chromium } = require('playwright');
const path = require('path');
let PASS = 0, FAIL = 0;
const chk = (l, c, e) => { c ? PASS++ : FAIL++; console.log((c ? '✓' : '✗'), l, e != null ? ('· ' + JSON.stringify(e).slice(0, 400)) : ''); };
(async () => {
  const b = await chromium.launch();
  const pg = await b.newPage({ timezoneId: 'America/La_Paz' }); await pg.route(/^https?:\/\//, r => r.abort());
  pg.on('pageerror', e => chk('sin errores en la página', false, String(e)));
  await pg.clock.install({ time: new Date('2026-11-28T12:00:00-04:00') });
  await pg.goto('file://' + path.resolve(process.env.PEDIDOS || 'pedidos.html')); await pg.clock.runFor(500);
  const r = await pg.evaluate(() => {
    var lin = function(){ return { codigo:'CH1129', desc:'TITANIO LATEX', medida:'140x190', cant:1, enProd:true, prodEn:'Moreno', prodF:'2026-11-25', chk:'no' }; };
    var p = { id:'pfd1', oc:'OC 11-900', vendedor:'Isabel Robledo', cliente:'Cliente Inventado', fecha:'2026-12-03', turno:'AM', ts:new Date('2026-11-24T10:00:00-04:00').getTime(),
              productos:[lin(), lin()] };
    STATE = [p]; STOCK.fd = [];
    var l = fdLineaClave(p, p.productos[0]), out = {};
    out.misma = l === fdLineaClave(p, p.productos[1]);
    STOCK.fd = [{ id:'xf:prueba', l:l, u:1, f:'2026-11-27' }];
    var its = fdItemsCalc().filter(function(it){ return it.t === 'prod'; });
    out.uno = its.map(function(it){ return { lleg:it.llegaron, falta:it.falta }; });
    out.faltaUno = its.reduce(function(s, it){ return s + it.falta; }, 0);
    /* Un lote con 2 entradas de ese producto: una para cada renglón. */
    STOCK.fd = [];
    var k = stockClave(p.productos[0]);
    var L = { dia:'2026-11-28', roles:{ log:1, otro:1 }, sinBase:0, dif:{}, conocido:{}, sinCam:{}, det:{} }; L.dif[k] = 2;
    var R = fdLoteAsignar(L, 'loteprueba', '2026-11-28|12:00:00');
    out.anotados = (STOCK.fd || []).length; out.u = (STOCK.fd || []).reduce(function(s, x){ return s + (Number(x.u)||0); }, 0);
    out.ids = (STOCK.fd || []).map(function(x){ return x.id; });
    out.faltaDos = fdItemsCalc().filter(function(it){ return it.t === 'prod'; }).reduce(function(s, it){ return s + it.falta; }, 0);
    /* El mismo lote otra vez no anota nada más. */
    var R2 = fdLoteAsignar(L, 'loteprueba', '2026-11-28|12:00:00'); out.otraVez = (STOCK.fd || []).length;
    /* (29/11) «↩️ No llegó» en UNO de los dos renglones anula solo su unidad: el otro sigue llegado. */
    guardarStock = function(){}; fdRepintar = function(){};
    var it0 = fdItemsCalc().filter(function(it){ return it.t === 'prod'; })[0];
    out.arg = it0.l + '#u=' + it0.deFd;
    fdProdNoLlego(out.arg);
    out.trasNoLlego = fdItemsCalc().filter(function(it){ return it.t === 'prod'; }).map(function(it){ return it.falta; });
    out.anulados = (STOCK.fd || []).filter(function(x){ return x.an; }).length;
    return out;
  });
  chk('los dos renglones comparten la clave (lo que se quiere probar)', r.misma, r);
  chk('una recepción de 1 cubre UN renglón: falta 1 en total', r.faltaUno === 1 && r.uno.length === 2, r.uno);
  chk('un lote de 2 anota una unidad a cada renglón, con ids distintos', r.anotados === 2 && r.u === 2 && r.ids[0] !== r.ids[1], r);
  chk('…y ya no falta nada', r.faltaDos === 0, r);
  chk('el mismo lote otra vez no anota de más', r.otraVez === 2, r);
  chk('«↩️ No llegó» de un renglón anula solo su unidad: falta 1 y el otro sigue llegado', r.anulados === 1 && r.trasNoLlego.reduce((a, x) => a + x, 0) === 1, r);
  console.log(`\n${PASS} bien · ${FAIL} mal`); await b.close(); process.exit(FAIL ? 1 : 0);
})();
