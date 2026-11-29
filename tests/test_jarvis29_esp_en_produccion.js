/* 📐 (29/11, Jarvis #31) Una MEDIDA ESPECIAL marcada «🏭 en producción» no acorta su plazo: en la temporada (`ESP_TEMPORADA`, 18/11 al
   31/12) se fabrica en 4 días hábiles desde que se pidió, igual que lo que dice el cuadrito antes de marcarla. Pedida el lunes 23/11
   09:30: sale de fábrica el viernes 27/11 y se entrega desde el sábado 28/11 (antes, marcada, decía que salía el miércoles 25 y se
   entregaba el jueves 26, y así salía en «Lo que nos debe la fábrica»). Una medida estándar marcada sigue con las 48 h.
   Se corre: HTTPS_PROXY=http://127.0.0.1:9 TZ=America/La_Paz node tests/test_jarvis29_esp_en_produccion.js  (PEDIDOS=<otro html>) */
const { chromium } = require('playwright');
const path = require('path');
let PASS = 0, FAIL = 0;
const chk = (l, c, e) => { c ? PASS++ : FAIL++; console.log((c ? '✓' : '✗'), l, e != null ? ('· ' + JSON.stringify(e).slice(0, 400)) : ''); };
(async () => {
  const b = await chromium.launch();
  const pg = await b.newPage({ timezoneId: 'America/La_Paz' }); await pg.route(/^https?:\/\//, r => r.abort());
  pg.on('pageerror', e => chk('sin errores en la página', false, String(e)));
  await pg.clock.install({ time: new Date('2026-11-23T09:30:00-04:00') });
  await pg.goto('file://' + path.resolve(process.env.PEDIDOS || 'pedidos.html')); await pg.clock.runFor(500);
  const r = await pg.evaluate(() => {
    STATE = [];
    var esp = { desc:'TITANIO ICE', medida:'150x200', codigo:'', cant:1 };
    var out = { esEsp: saldoMedidaEspecial(esp) };
    var v0 = saldoVeredictoEspecial({ k:'esp|x', total:1, x:esp }, '', '');
    out.sinMarcar = { sale:v0.sale, min:v0.minimo };
    var x = Object.assign({}, esp, { enProd:true, prodEn:'Moreno', prodF:'2026-11-23', chk:'no' });
    var v1 = saldoVeredictoFab({ k:'fab|x', total:1, fab:x, esp:saldoMedidaEspecial(esp), x:esp }, '', '');
    out.marcada = { llega:v1.llega, min:v1.minimo };
    var std = { codigo:'CH1129', desc:'TITANIO LATEX', medida:'140x190', cant:1, enProd:true, prodEn:'Moreno', prodF:'2026-11-23', chk:'no' };
    var v2 = saldoVeredictoFab({ k:'fab|y', total:1, fab:std, esp:false, x:std }, '', '');
    out.estandar = { llega:v2.llega, min:v2.minimo };
    var p = { id:'pesp1', oc:'OC 11-901', vendedor:'Isabel Robledo', cliente:'Cliente Inventado', fecha:'2026-11-30', turno:'AM',
              ts:new Date('2026-11-23T09:00:00-04:00').getTime(), productos:[x, std] };
    STATE = [p]; STOCK.fd = [];
    out.fd = fdItemsCalc().filter(function(it){ return it.t === 'prod'; }).map(function(it){ return it.esp; });
    out.semana = [semanaLlega(x), semanaLlega(std)];
    return out;
  });
  chk('es medida especial (lo que se quiere probar)', r.esEsp, r);
  chk('sin marcar: sale el viernes 27/11 y se entrega desde el sábado 28/11', r.sinMarcar.sale === '2026-11-27' && r.sinMarcar.min === '2026-11-28', r.sinMarcar);
  chk('marcada «en producción» el mismo lunes: llega el viernes 27/11, se entrega desde el 28/11 (el mismo plazo)', r.marcada.llega === '2026-11-27' && r.marcada.min === '2026-11-28', r.marcada);
  chk('una medida estándar marcada sigue con las 48 h (llega el 25/11)', r.estandar.llega === '2026-11-25' && r.estandar.min === '2026-11-26', r.estandar);
  chk('«Lo que nos debe la fábrica»: la especial se espera el 28/11, la estándar el 26/11', r.fd[0] === '2026-11-28' && r.fd[1] === '2026-11-26', r.fd);
  chk('«Semana»: la especial sale el 27/11, la estándar el 25/11', r.semana[0] === '2026-11-27' && r.semana[1] === '2026-11-25', r.semana);
  console.log(`\n${PASS} bien · ${FAIL} mal`); await b.close(); process.exit(FAIL ? 1 : 0);
})();
