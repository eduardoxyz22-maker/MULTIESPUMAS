/* ↩️ EL BOT RESTA LO DEVUELTO AL CLIENTE (26/12; la 11-130 contaba Bs 770 de más). `waVentaTotal_` del .gs = `ventaTotal` de la página, en los mismos
   pedidos INVENTADOS. Se corre:  node tests/test_wa_devuelto.js */
const fs = require('fs'), path = require('path'), vm = require('vm'), { chromium } = require('playwright');
const GS = process.env.GS || path.resolve('google-apps-script.gs'), PEDIDOS = process.env.PEDIDOS || path.resolve('pedidos.html');
let PASS = 0, FAIL = 0; const chk = (l, c, e) => { c ? PASS++ : FAIL++; console.log((c ? '✓' : '✗'), l, !c ? '· ' + JSON.stringify(e) : ''); };
const ctx = { console, Date, Utilities:{}, SpreadsheetApp:{}, PropertiesService:{ getScriptProperties:() => ({ getProperty:() => null, getProperties:() => ({}) }) }, CacheService:{ getScriptCache:() => null } }; vm.createContext(ctx); vm.runInContext(fs.readFileSync(GS, 'utf8'), ctx);
const p = (id, mp, mas, dvl) => Object.assign({ id, oc:'12-00' + id, vendedor:'Isabel Robledo', cliente:'X', saldo:0, acuenta:0, pagado:true, metodoPago:mp, productos:[Object.assign({ desc:'COLCHON', cant:1, precio:1 }, dvl ? { dvl } : {}), Object.assign({ desc:'SOMIER', cant:1, precio:1 }, dvl ? { dvl } : {})] }, mas || {});
const L = [p('1', '~QR BISA 3620 @2026-11-11 #1059 + ^QR BISA 30 @2026-11-14 #1059', { acuenta:3620 }, [{ t:1, bs:770, m:'QR' }]), p('2', 'Efectivo 500 @2026-12-01 #1', { saldo:1500, pagado:false }), p('3', 'Efectivo 900 @2026-12-01 #1', {}, [{ t:1, bs:100.55 }, { t:2, bs:'50' }, { t:3, bs:-20 }]),
  p('4', '~Efectivo 800 @2026-12-01 #1 + QR BISA 200.45 @2026-12-02', { acuenta:800 }, []), p('5', 'Efectivo', { saldo:0 })];
(async () => { const b = await chromium.launch(), c = await b.newContext({ timezoneId:'America/La_Paz' }), pg = await c.newPage(); await c.route(/^https?:\/\//, r => r.abort()); await pg.goto('file://' + PEDIDOS);
  const P = await pg.evaluate(L => L.map(x => ventaTotal(x)), L), G = L.map(x => ctx.waVentaTotal_(x));
  chk('1 · con devolución: Bs 2.850, no 3.620', G[0] === 2850 && P[0] === 2850, [G[0], P[0]]); chk('2 · en todos, lo mismo que la página', JSON.stringify(G) === JSON.stringify(P), { G, P });
  await b.close(); console.log(`\n${PASS} bien · ${FAIL} mal`); process.exit(FAIL ? 1 : 0); })();
