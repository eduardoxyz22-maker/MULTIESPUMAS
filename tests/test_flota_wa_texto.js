/* 🚌 (02/12) El texto de WhatsApp del pedido (pedidoText) dice la flota que marcó la vendedora. */
const { chromium } = require('playwright'); const path = require('path');
let PASS = 0, FAIL = 0; const chk = (n, ok, d) => { if (ok) PASS++; else FAIL++; console.log((ok ? '✓ ' : '✗ ') + n + (d === undefined ? '' : ' · ' + JSON.stringify(d))); };
(async () => {
  const b = await chromium.launch(); const ctx = await b.newContext(); await ctx.route(/^https:\/\//, r => r.abort());
  const p = await ctx.newPage(); const errs = []; p.on('pageerror', e => errs.push(String(e)));
  await p.goto('file://' + path.resolve('pedidos.html')); await p.waitForTimeout(500);
  const r = await p.evaluate(() => {
    const base = { id: 'x1', oc: '11-334', nota: '1459', fecha: '2026-12-02', turno: 'AM', cliente: 'SABRINA', celular: '67359400', vendedor: 'Carola Chavez', zona: 'Este', direccion: 'AV. TRES PASOS',
      productos: [{ desc: 'COLCHONETA HEAVEN', medida: '95x65', cant: 1, precio: 730, flota: { e: 'Divino Niño', c: 'TRINIDAD-BENI', r: 'SABRINA NATUSCH', p: 'X' } }], saldo: 730 };
    const sin = JSON.parse(JSON.stringify(base)); delete sin.productos[0].flota;
    const pag = JSON.parse(JSON.stringify(base)); pag.productos[0].flota.p = 'P';
    return { con: pedidoText(base), sin: pedidoText(sin), pag: pedidoText(pag) };
  });
  chk('con flota: la línea con empresa, ciudad, quién lo recibe y el flete por pagar', /🚌 \*VA POR FLOTA:\* Divino Niño → TRINIDAD-BENI · lo recibe allá SABRINA NATUSCH · flete por pagar/.test(r.con), r.con);
  chk('va justo después de la dirección', /📍 Este — AV\. TRES PASOS\n🚌/.test(r.con));
  chk('flete pagado', /flete pagado/.test(r.pag));
  chk('sin flota: no hay línea', !/FLOTA/.test(r.sin));
  chk('sin errores de la página', errs.length === 0, errs);
  console.log('\n' + PASS + ' bien · ' + FAIL + ' mal'); await b.close(); process.exit(FAIL ? 1 : 0);
})();
