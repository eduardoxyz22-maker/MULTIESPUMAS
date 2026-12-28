/* 🪶 LAS VENTAS DE SOLO ALMOHADAS, APARTE en «📊 A esta altura» (28/12/2026). Se corre:  node tests/test_ventas_almohadas.js */
const path = require('path'), { chromium } = require('playwright');
const PEDIDOS = process.env.PEDIDOS || path.resolve(__dirname, '..', 'pedidos.html');
let PASS = 0, FAIL = 0; const chk = (l, c, e) => { c ? PASS++ : FAIL++; console.log((c ? '✓' : '✗'), l, !c ? '· ' + JSON.stringify(e) : ''); };
(async () => {
  const b = await chromium.launch(), c = await b.newContext({ timezoneId: 'America/La_Paz' }), p = await c.newPage(), errs = []; p.on('pageerror', e => errs.push(e.message));
  await c.route(/^https?:\/\//, r => r.abort()); await p.clock.setFixedTime(new Date('2026-12-28T11:00:00-04:00')); await p.goto('file://' + PEDIDOS);
  const r = await p.evaluate(() => {
    CARGA_GEN++; CARGA_ESTADO = 'ok'; UNLOCKED = true; var i = 0;
    var V = (dia, bs, prods, v) => { i++; return { id: 'v' + i, oc: '12-' + (100 + i), nota: '' + i, vendedor: v || 'Maria Flores', cliente: 'CLIENTE ' + i, fecha: dia, turno: 'AM', productos: prods, saldo: bs, acuenta: 0, pagado: false, metodoPago: '', entregado: false, ts: new Date(dia + 'T09:00:00-04:00').getTime(), fotos: [] }; };
    var P = (d, m, n) => ({ desc: d, medida: m, cant: n }), col = P('COLCHON ORO ANATOMICO', '140x190', 1), alm = P('ALMOHADA', '50x70', 2);
    STATE = [V('2026-12-10', 3000, [col]), V('2026-12-11', 3200, [col, alm]), V('2026-12-12', 200, [alm]), V('2026-12-14', 300, [P('NASA ALTO FREEZE', '50x70', 1), P('ALMOHADA FIBRA SILICONADA', '50x90', 2)]),
      V('2026-12-15', 250, [P('PROTECTOR DE COLCHON', '140x190', 1)]), V('2026-11-10', 4000, [col]), V('2026-11-11', 100, [P('Almohada', '50x70', 1)]),
      V('2026-12-10', 900, [col], 'Juan Pablo Paredes'), V('2026-11-10', 900, [col], 'Juan Pablo Paredes')]; STATE_GEN++;
    showView('conta'); PRY_CMP = ''; setContaTab('proy'); document.getElementById('pry-mes').value = '2026-12'; renderProyeccion();
    var bl = g => { var e = document.querySelector('#pry-altura .pry-altura[data-g="' + g + '"]'); return e ? e.textContent.replace(/\s+/g, ' ') : ''; }, A = pryAltura(proyeccionMes('2026-12'));
    return { h: A.act.heaven, hea: bl('heaven'), sue: bl('suena'), s: [[], [alm], [alm, col], [P('PROTECTOR DE ALMOHADA', '', 1)], [P('Almohadas', '', 3)]].map(x => pryAlmohadasSolas({ productos: x })) };
  });
  chk('1 · qué es «solo almohadas»: sin productos no, con colchón no, un protector de almohada no', JSON.stringify(r.s) === '[0,2,0,0,3]', r.s);
  chk('2 · las cuentas: 5 ventas, 2 de solo almohadas (5 almohadas, Bs 500), y la plata entera', r.h.n === 5 && r.h.an === 2 && r.h.au === 5 && r.h.abs === 500 && r.h.bs === 6950, r.h);
  chk('3 · la tabla dice 3 ventas contra 1 y +200%, con lo vendido entero', /Diciembre al día 28Bs 6\.950322/.test(r.hea) && /Noviembre al día \d+[^B]*Bs 4\.10011/.test(r.hea) && /\+200%/.test(r.hea), r.hea);
  chk('4 · y las de almohadas, aparte', /Solo almohadas, aparte: 2 ventas · 5 almohadas · Bs 500 \(noviembre: 1 venta · 1 almohada · Bs 100\)/.test(r.hea), r.hea);
  chk('5 · sin ventas de solo almohadas no sale el renglón', r.sue && !/Solo almohadas/.test(r.sue), r.sue);
  chk('sin errores de JavaScript', !errs.length, errs.slice(0, 3)); await b.close(); console.log(`\n${PASS} bien · ${FAIL} mal`); process.exit(FAIL ? 1 : 0);
})();
