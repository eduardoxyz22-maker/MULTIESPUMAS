/* 📊 EL CONSOLIDADO DE CRUCES (28/12/2026) en «Ventas en pugna». Se corre:  node tests/test_cruces_consolidado.js */
const path = require('path'), { chromium } = require('playwright');
const PEDIDOS = process.env.PEDIDOS || path.resolve(__dirname, '..', 'pedidos.html');
let PASS = 0, FAIL = 0; const chk = (l, c, e) => { c ? PASS++ : FAIL++; console.log((c ? '✓' : '✗'), l, !c ? '· ' + JSON.stringify(e) : ''); };
(async () => {
  const b = await chromium.launch(), c = await b.newContext({ timezoneId: 'America/La_Paz', viewport: { width: 1280, height: 900 } }), p = await c.newPage(), errs = []; p.on('pageerror', e => errs.push(e.message));
  await c.route(/^https?:\/\//, r => r.abort()); await p.clock.setFixedTime(new Date('2026-12-28T12:00:00-04:00')); await p.goto('file://' + PEDIDOS);
  const r = await p.evaluate(() => {
    CARGA_GEN++; CARGA_ESTADO = 'ok'; var ts = d => new Date(d + 'T10:00:00-04:00').getTime(), S = d => Math.floor(ts(d) / 1000), i = 0;
    var V = (id, vend, cel, dia, bs, x) => Object.assign({ id: id, oc: '12-' + (100 + ++i), nota: '' + i, vendedor: vend, cliente: 'CLIENTE ' + id.toUpperCase(), celular: cel, fecha: dia, turno: 'AM', productos: [{ desc: 'COLCHON SOFT', medida: '140x190', cant: 1 }], saldo: bs, acuenta: 0, pagado: false, metodoPago: '', entregado: false, ts: ts(dia), fotos: [] }, x || {});
    var crv = V('g', 'Isabel Robledo', '70000007', '2026-12-05', 700); crv.productos[0].crv = { t: ts('2026-12-06'), por: 'Maria Flores', vende: 'Isabel Robledo', r: 'Maria Flores', rt: ts('2026-12-07'), rm: 'tenía seguimiento' };
    var L = [V('a', 'Fernando Peinado', '70000001', '2026-12-22', 1000), V('b', 'Fernando Peinado', '70000002', '2026-12-23', 2000), V('a2', 'Fernando Peinado', '70000001', '2026-12-24', 500), V('c', 'Mauricio Merida', '70000003', '2026-12-23', 300),
      V('d', 'Fernando Peinado', '70000004', '2026-12-23', 400), V('e', 'Maria Flores', '70000005', '2026-12-23', 5000), V('f', 'Mirian Salazar', '70000006', '2026-12-23', 6000), crv, V('v', 'Isabel Robledo', '70000008', '2026-11-20', 900),
      { id: CRUREV_ID, oc: '', cliente: 'REVISIÓN', vendedor: '', fecha: '', productos: [], ts: ts('2026-12-21'), observaciones: JSON.stringify({ v: 1, t: ts('2026-12-21'), d: 14, n: 9, i: [
        { id: 'a', v: 'Fernando Peinado', m: 's', o: [['Juan Pablo Paredes', 's', 'c', 0, '1'], ['Carola Chavez', 'h', 'c', 0, '2']], mm: 1, ts: ts('2026-12-22') }, { id: 'b', v: 'Fernando Peinado', m: 's', o: [['Juan Pablo Paredes', 's', 'c', 0, '1'], ['Mauricio Merida', 's', 'c', 0, '3']], mm: 1, ts: ts('2026-12-23') },
        { id: 'd', v: 'Fernando Peinado', m: 's', o: [['Carola Chavez', 'h', 'c', 0, '2']], mm: 0, ts: ts('2026-12-23') } ], h: [['v', 'Isabel Robledo', ['Mirian Salazar'], ts('2026-11-20')]] }) }];
    var esc0 = JSON.stringify(L); STATE = L; STATE_GEN++; CONNECTED = true;
    crxTomar([{ id: 'b', v: 'Fernando Peinado', n: ['Juan Pablo Paredes'], t: S('2026-12-23') }, { id: 'a2', v: 'Fernando Peinado', n: ['Juan Pablo Paredes'], t: S('2026-12-24') }, { id: 'c', v: 'Mauricio Merida', n: ['Juan Pablo Paredes'], t: S('2026-12-23') },
      { id: 'e', v: 'Maria Flores', n: ['Mirian Salazar'], t: S('2026-12-23') }, { id: 'f', v: 'Jonathan Monje', n: ['Mirian Salazar'], t: S('2026-12-23') }, { id: 'borrada', v: 'Fernando Peinado', n: ['Juan Pablo Paredes'], t: S('2026-12-23') }]);
    showView('qa'); QA_PUGNA_ABIERTO = true; if (typeof CZC_ABIERTO !== "undefined") CZC_ABIERTO = true; UNLOCKED = false; qaPugnaPintar(); var sin = !!document.getElementById('czc'); UNLOCKED = true; qaPugnaPintar();
    var D = czcDatos(''), M = k => D.marcas.filter(m => m.g.k === k)[0], q = m => m.at.map(x => [x.d.n, x.suc.join('/'), x.s.cli, x.s.bs, x.a.map(a => [a.d.n, a.d.suc, a.s.cli, a.s.n, a.s.bs])]);
    var hojas = null, B = buildXlsx, dl = downloadBlob; buildXlsx = h => { hojas = h; return new Blob(['']); }; var arch = ''; downloadBlob = (b, n) => { arch = n; }; czcExcel(); buildXlsx = B; downloadBlob = dl;
    var out = { sin, per: D.per, ms: D.meses, s: M('suena').s, h: M('heaven').s, sq: q(M('suena')), hq: q(M('heaven')), su: M('suena').su.map(g => [g.k, g.s.cli]), ve: M('suena').ve.map(g => [g.d.n, g.s.cli]), txt: czcTexto(), box: document.getElementById('czc').innerText, igual: JSON.stringify(L) === esc0, arch, filas: hojas.map(h => h.matrix.length), n1: hojas[0].name, sucHoy: [sucursalDeVendedor('Juan Pablo Paredes', '2026-12-23'), sucursalDeVendedor('Fernando Peinado', '2026-12-23'), sucursalDeVendedor('Mauricio Merida', '2026-12-23')] };
    czcPer('2026-11'); out.nov = czcTexto(); czcPer('todo'); out.todo = document.getElementById('czc').innerText; czcPer('2026-12'); return out;
  });
  const [jp, fe, ma] = r.sucHoy;
  chk('1 · sin la contraseña no sale; con ella, arranca en el mes en curso y ofrece noviembre', !r.sin && r.per === '2026-12' && JSON.stringify(r.ms) === '["2026-12","2026-11"]', [r.sin, r.per, r.ms]);
  chk('2 · Sueña: 3 clientes en 4 ventas, Bs 3.800 (el que compró dos veces cuenta una; el de la otra marca y la venta borrada, no)', r.s.cli === 3 && r.s.n === 4 && r.s.bs === 3800, r.s);
  chk('2b · Heaven: 2 clientes, Bs 5.700 (la venta que ya se corrigió a quien lo atendía no es un cruce)', r.h.cli === 2 && r.h.bs === 5700, r.h);
  chk('3 · quién con quién y en qué sucursal: Juan Pablo → Fernando 2 y Mauricio 1; Mauricio → Fernando 1', JSON.stringify(r.sq) === JSON.stringify([['Juan Pablo Paredes', jp, 3, 3800, [['Fernando Peinado', fe, 2, 3, 3500], ['Mauricio Merida', ma, 1, 1, 300]]], ['Mauricio Merida', ma, 1, 2000, [['Fernando Peinado', fe, 1, 1, 2000]]]]), r.sq);
  chk('3b · de sucursal a sucursal y quién vendió', r.su.some(x => x[0] === jp + ' → ' + fe && x[1] === 2) && JSON.stringify(r.ve) === '[["Fernando Peinado",2],["Mauricio Merida",1]]', [r.su, r.ve]);
  chk('4 · lo decidido también cuenta y se dice', r.hq.some(x => x[0] === 'Maria Flores' && x[4][0][0] === 'Isabel Robledo') && /decidido: es de Maria Flores/.test(await p.evaluate(() => document.getElementById('czc').textContent)), r.hq);
  chk('5 · noviembre sale de las revisiones anteriores; «Todo» los junta', /noviembre/i.test(r.nov) && /Mirian Salazar\*? .*atendía a 1 cliente que compró con/.test(r.nov) && /3\s*clientes · 3 ventas · Bs 6\.600/.test(r.todo.replace(/\n/g, ' ')), [r.nov, r.todo.slice(0, 400)]);
  chk('6 · el Excel: quién con quién y venta por venta', r.arch === 'cruces-de-clientes-2026-12.xlsx' && r.n1 === 'Quién con quién' && r.filas[1] === 7, [r.arch, r.filas]);
  chk('7 · solo mira', r.igual);
  await p.click('.czc-r.czc-f'); await p.waitForTimeout(200); await p.click('.czc-l button'); await p.waitForTimeout(400);
  chk('8 · tocar una fila muestra los clientes, y un cliente abre su pedido', await p.evaluate(() => document.getElementById('modal').classList.contains('on') && /CLIENTE A2/i.test(document.getElementById('modal-box').textContent)));
  await p.evaluate(() => { closeModal(); qaPugnaPintar(); }); chk('8b · al repintarse sigue abierta', await p.evaluate(() => document.querySelector('.czc-r.czc-f').getAttribute('aria-expanded') === 'true' && !document.querySelector('.czc-l').hidden));
  chk('8c · 👆 TODAS las filas se abren y muestran sus clientes, también las tablitas de abajo', await p.evaluate(() => { var B = [].slice.call(document.querySelectorAll('#czc .czc-r')), s = 0; B.forEach(b => { var L = b.nextElementSibling; if (L.hidden) b.click(); var n = +(b.querySelector('.czc-n').textContent.match(/\d+/) || [0])[0]; if (!L.hidden && L.offsetHeight > 20 && L.querySelectorAll('button').length >= n && n > 0) s++; }); return B.length > 8 && s === B.length; }));
  chk('8d · …y abajo dicen quién lo atendía y con quién compró', /la atendía Juan Pablo Paredes · compró con Fernando Peinado/.test(await p.evaluate(() => document.querySelector('.czc-t .czc-l').textContent)));
  await p.setViewportSize({ width: 390, height: 844 }); await p.waitForTimeout(200); chk('9 · en el celular no se sale de la pantalla', await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
  chk('sin errores de JavaScript', !errs.length, errs.slice(0, 3)); await b.close(); console.log(`\n${PASS} bien · ${FAIL} mal`); process.exit(FAIL ? 1 : 0);
})();
