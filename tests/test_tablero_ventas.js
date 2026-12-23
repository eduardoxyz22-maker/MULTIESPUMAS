/* 🤝 (23/12/2026; dueño: «debe coincidir») `ventasTablero` del .gs = «✅ Entregado o facturado / ⏳ Pendiente» de Proyección → Por vendedor.
   Monta la página de verdad y el .gs de verdad con las MISMAS ventas INVENTADAS y compara vendedor por vendedor. PEDIDOS=/GS= otra versión.
   Se corre: node tests/test_tablero_ventas.js */
const fs = require('fs'), vm = require('vm'), path = require('path'), { chromium } = require('playwright');
let ok = 0, mal = 0; const chk = (t, c, e) => { c ? ok++ : mal++; console.log(c ? '✓' : '✗', t, c ? '' : JSON.stringify(e).slice(0, 600)); };
const TS = s => Date.parse(s + ':00-04:00'), AHORA = TS('2026-12-16T15:00');
const p = (id, vend, tot, o) => Object.assign({ id, oc: '12-0' + id.replace(/\D/g, ''), fecha: '2026-12-10', turno: 'AM', vendedor: vend, cliente: 'SECRETO ' + id, celular: '70011122', zona: 'Norte', direccion: 'Calle 1', maps: '', pagado: false,
  saldo: tot, acuenta: 0, metodoPago: '', observaciones: '', estado: '', entregado: false, nota: '', facturarA: '', nit: '', nroDia: 1, verificado: false, fotos: [], garantia: '', vehiculo: '', chofer: '', rev: 1, ts: TS('2026-12-05T10:00'),
  productos: [{ desc: 'COLCHON SOFT', medida: '140x190', cant: 1, precio: tot }] }, o);
const doc = (tot, n, t) => [{ desc: 'COLCHON SOFT', medida: '140x190', cant: 1, precio: tot, fdoc: 'F', fdocn: n, fdocT: t }];
const TI = { zona: 'TIENDA', direccion: 'SALIÓ DE TIENDA · Central', fecha: '' };
const L = [p('a1', 'Fernando Peinado', 1000, { entregado: true }), p('a2', 'Fernando Peinado', 500.5, TI), p('a3', 'Fernando Peinado', 700), p('a4', 'Fernando Peinado', 900, { fecha: '2026-12-28', productos: doc(900, '55', TS('2026-12-12T10:00')) }),
  p('a5', 'Fernando Peinado', 333, { fecha: '2027-01-04', productos: doc(333, '56', TS('2026-12-14T10:00')) }), p('a6', 'Fernando Peinado', 80, { productos: doc(80, '', 0) }), p('b1', 'Isabel Robledo', 2000, { entregado: true, saldo: 500, acuenta: 1500, metodoPago: '~QR 1500 @2026-12-05 #1' }),
  p('b2', 'Isabel Robledo', 4000, { fecha: '2026-11-20', entregado: true, ts: TS('2026-11-10T10:00') }), p('b3', 'Isabel Robledo', 60, { fecha: '', ts: TS('2026-12-15T10:00') }), p('n1', 'Eduardo Añez', 9000, { entregado: true }), p('n2', 'ROHO', 9000, { entregado: true }), p('n3', 'ALBA', 9000, { entregado: true }),
  p('n4', 'Isabel Robledo', 9000, { oc: 'ATC 12-001', entregado: true }), p('n5', 'Isabel Robledo', 9000, { oc: 'RPT 12-001', entregado: true }), p('n6', 'Isabel Robledo', 9000, { estado: 'Borrador Kommo' })];
class RD extends Date { constructor(...a) { if (a.length) super(...a); else super(AHORA); } static now() { return AHORA; } }
const mem = {}, ctx = { console, Date: RD, CacheService: { getScriptCache: () => ({ get: k => mem[k] || null, put: (k, v) => { mem[k] = v; } }) }, PropertiesService: { getScriptProperties: () => ({ getProperty: k => k === 'PANEL_KEY' ? 'clave' : null, getProperties: () => ({ PANEL_KEY: 'clave' }) }) },
  Utilities: {}, Session: { getScriptTimeZone: () => 'America/La_Paz' }, ContentService: { MimeType: { JSON: 'j' }, createTextOutput: t => ({ _t: t, setMimeType() { return this; } }) } };
vm.createContext(ctx); vm.runInContext(fs.readFileSync(process.env.GS || path.resolve('google-apps-script.gs'), 'utf8'), ctx);
let leidas = 0; ctx.readAll = () => { leidas++; return JSON.parse(JSON.stringify(L)); }; ctx.anvMapa_ = () => ({ a1: { est: 'ok', ad: '111' }, a3: { est: 'ok', ad: '111' }, n1: { est: 'ok', ad: '9' }, a2: { est: 'no', ad: '' } });
(async () => {
  const T = JSON.parse(ctx.doPost({ postData: { contents: '{"action":"ventasTablero"}' }, parameter: {} })._t), M = (T.m || {})['2026-12'] || {}, F = M['fernando peinado'] || {}, I = M['isabel robledo'] || {};
  chk('contesta sin la clave del equipo', T.ok && T.ym === '2026-12', T);
  chk('⚠️ y solo totales: ni un cliente, celular ni OC', !/SECRETO|70011122|12-0/.test(JSON.stringify(T)));
  chk('sin Eduardo, ROHO, internos, ATC, RPT ni borradores', Object.keys(M).sort().join() === 'fernando peinado,isabel robledo', Object.keys(M));
  chk('⚠️ cerrado = ✅, de tienda o con factura (aunque se entregue en enero); pendiente aparte', F.c === 4 && F.bs === 2733.5 && F.p === 2 && F.pbs === 780, F);
  chk('por semana y hasta hoy: suman lo cerrado, nada en el futuro', F.w.join() === '1,1,2,0,0' && F.wm.reduce((a, b) => a + b, 0) === 2733.5 && F.sc === 4, F);
  chk('el mes anterior aparte', T.m['2026-11']['isabel robledo'].bs === 4000, T.m['2026-11']);
  chk('los anuncios: las vendidas del mes, por vendedor', JSON.stringify(T.a) === '{"2026-12":{"111":{"fernando peinado":[2,1700]}}}', T.a);
  ctx.doPost({ postData: { contents: '{"action":"ventasTablero"}' }, parameter: {} }); chk('la segunda sale de la caché', leidas === 1, leidas);
  const r = JSON.parse(ctx.doPost({ postData: { contents: '{"action":"list"}' }, parameter: {} })._t); chk('la planilla sigue pidiendo la clave', r.ok === false && !r.pedidos, r);
  const b = await chromium.launch(), c = await b.newContext({ timezoneId: 'America/La_Paz' }), q = await c.newPage(); await q.addInitScript(() => { window.PRY_ENT_PRUEBA = true; });
  await c.route(/^https?:\/\//, x => x.abort()); await q.clock.setFixedTime(new Date(AHORA)); await q.goto('file://' + (process.env.PEDIDOS || path.resolve('pedidos.html'))); await q.waitForTimeout(400);
  const E = await q.evaluate(l => { CARGA_GEN++; clearTimeout(CARGA_TIMER); STATE = l.filter(x => String(x.estado) !== BORRADOR_EST); return pryEntDatos('2026-12'); }, L);
  for (const k of ['fernando peinado', 'isabel robledo']) { const e = E['tienda|' + k], s = M[k]; chk('⚠️ ' + k + ': el panel y el dashboard dicen lo mismo', e.ok.n === s.c && e.ok.bs === s.bs && e.pen.n === s.p && e.pen.bs === s.pbs, [e, s]); }
  await b.close(); console.log('\n' + ok + ' bien · ' + mal + ' mal'); process.exit(mal ? 1 : 0);
})();
