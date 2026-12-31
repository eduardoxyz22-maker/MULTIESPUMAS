// 🧷 (31/12, dueño: «arregla lo de los pedidos») dos pestañas guardando pedidos y pagos a la vez sin internet: ninguno se pierde, y ninguno sale dos veces ni vuelve
// si ya se mandó o se borró. Por http, con dos pestañas de verdad. Node + Playwright, sin red.
const { chromium } = require('playwright'); const path = require('path'), http = require('http'), fs = require('fs'), RAIZ = path.resolve(__dirname, '..');
let bien = 0, mal = 0; const ok = (n, c, d) => { c ? bien++ : mal++; console.log((c ? '✓ ' : '✗ ') + n + (c ? '' : ' · ' + JSON.stringify(d))); };
const srv = http.createServer((q, r) => fs.readFile(path.join(RAIZ, decodeURIComponent(q.url.split('?')[0])), (e, d) => { const f = q.url.split('?')[0]; r.writeHead(e ? 404 : 200, { 'content-type': /\.html$/.test(f) ? 'text/html' : /\.js$/.test(f) ? 'text/javascript' : /\.css$/.test(f) ? 'text/css' : 'application/octet-stream' }); r.end(e ? '' : d); }));
(async () => {
  await new Promise(z => srv.listen(0, '127.0.0.1', z)); const U = 'http://127.0.0.1:' + srv.address().port + '/pedidos.html', err = [];
  const b = await chromium.launch(), c = await b.newContext({ timezoneId: 'America/La_Paz' }); await c.route(u => u.hostname !== '127.0.0.1', r => r.abort());
  const pag = async (donde) => { const p = await (donde || c).newPage(); p.on('pageerror', e => err.push(e.message)); await p.goto(U);
    await p.evaluate(() => { CARGA_GEN++; clearTimeout(CARGA_TIMER); clearInterval(AUTO_TIMER); CARGA_ESTADO = 'ok'; window.apiList = () => new Promise(() => {}); window.__envios = []; window.apiSave = (r) => { __envios.push(r.id + '|' + r.saldo); return Promise.resolve(window.__resp ? __resp(r) : { ok: true, pedido: r }); };
      window.P = (id, s, x) => Object.assign({ id: id, oc: 'OC 01-001', fecha: '2027-03-10', turno: 'AM', cliente: 'Cliente ' + id, vendedor: 'Isabel Robledo', productos: [{ desc: 'COLCHON', cant: 1 }], saldo: s || 0, ts: Date.now() }, x);
      window.viejas = () => Object.keys(localStorage).filter(k => k.indexOf('me_pend_r:') === 0).forEach(k => { const o = JSON.parse(localStorage[k]); o.t -= 120000; localStorage[k] = JSON.stringify(o); });
      window.copias = () => Object.keys(localStorage).filter(k => k.indexOf('me_pend_r:') === 0).length; }); return p; };
  const limpia = p => p.evaluate(() => { Object.keys(localStorage).filter(k => k.indexOf('me_pend_r:') === 0 || k === 'ME_PENDING_V1').forEach(k => localStorage.removeItem(k)); });
  const A = await pag(), B = await pag();
  /* 1. las dos a la vez, seis vueltas */
  let perdidos = 0, quedan = 0, pisados = 0;
  for (let v = 0; v < 6; v++) {
    await limpia(A); await A.waitForTimeout(120);
    const m = (p, q) => p.evaluate(async q => { CONNECTED = false; for (let i = 0; i < 5; i++) { guardarDurable(P(q + i, i)); await new Promise(r => setTimeout(r, 15 + Math.random() * 50)); } }, q + v + '-');
    await Promise.all([m(A, 'a'), m(B, 'b')]); await A.waitForTimeout(250);
    pisados += 10 - await A.evaluate(() => getPending().length); await A.evaluate(() => { viejas(); resgRevisar(); }); await A.waitForTimeout(80);
    const n = await A.evaluate(() => new Set(getPending().map(x => x.id)).size); quedan += n; perdidos += 10 - n;
  }
  ok('1. dos pestañas, 60 pedidos sin internet al mismo tiempo: están los 60 (la lista sola había perdido ' + pisados + ')', perdidos === 0 && quedan === 60, { perdidos, pisados });
  /* 2. vuelve internet: salen todos, una vez, y no queda ninguna copia */
  let r = await A.evaluate(async () => { CONNECTED = true; await flushPending(); viejas(); const n = resgRevisar(); return [__envios.length, new Set(__envios).size, getPending().length, copias(), n]; });
  ok('2. al volver internet salen todos, una vez cada uno, y no queda nada guardado', r.join() === '10,10,0,0,0', r);
  /* 3. la otra pestaña pisó la lista, pero este pedido YA llegó a la planilla: no vuelve a salir */
  r = await A.evaluate(async () => { __envios.length = 0; let suelta; window.__resp = () => new Promise(z => suelta = z); const q = P('ya', 5), pr = guardarDurable(q); await new Promise(z => setTimeout(z, 20)); localStorage.setItem('ME_PENDING_V1', '[]'); suelta({ ok: true, pedido: q }); await pr; window.__resp = null; viejas(); return [copias(), resgRevisar(), getPending().length, __envios.length]; });
  ok('3. lo que ya llegó a la planilla no vuelve a mandarse', r.join() === '0,0,0,1', r);
  /* 4. un «no» firme tampoco vuelve */
  r = await A.evaluate(async () => { window.__resp = () => ({ ok: false, error: 'dia_cerrado' }); await guardarDurable(P('no', 5)); window.__resp = null; viejas(); return [copias(), resgRevisar(), getPending().length]; });
  ok('4. lo que el servidor rechazó no vuelve', r.join() === '0,0,0', r);
  /* 5. en camino: no se toca */
  r = await A.evaluate(async () => { let z0; window.__resp = () => new Promise(z => z0 = z); const pr = guardarDurable(P('va', 1)); await new Promise(z => setTimeout(z, 20)); SAVE_EN_VUELO.va = 1; localStorage.setItem('ME_PENDING_V1', '[]'); viejas(); const n = resgRevisar(); delete SAVE_EN_VUELO.va; z0({ ok: true }); await pr; window.__resp = null; return [n, copias()]; });
  ok('5. lo que está en camino se deja quieto', r.join() === '0,0', r);
  /* 6. dos versiones: vale la más nueva */
  r = await A.evaluate(() => { CONNECTED = false; guardarDurable(P('dos', 100, { ts: 1 })); const vieja = localStorage.getItem('ME_PENDING_V1'); viejas(); localStorage.setItem('ME_PENDING_V1', '[]'); guardarDurable(P('dos', 200, { ts: 1 })); viejas(); const n = resgRevisar(); const s = getPending().map(x => x.saldo), k = copias();
    localStorage.setItem('ME_PENDING_V1', vieja); const n2 = resgRevisar(); return [n, s.join('/'), k, n2, getPending().map(x => x.saldo).join('/')]; });
  ok('6. de dos versiones del mismo pedido vale la más nueva, también si la lista quedó con la vieja', r[0] === 0 && r[1] === '200' && r[2] === 1 && r[3] === 1 && r[4] === '200', r); await limpia(A);
  /* 7. borrado */
  r = await A.evaluate(async () => { CONNECTED = false; const q = P('bor', 9); upsert(q); guardarDurable(q); localStorage.setItem('ME_PENDING_V1', '[]'); await realDelete('bor'); viejas(); return [copias(), resgRevisar(), getPending().length]; });
  ok('7. un pedido borrado no vuelve', r.join() === '0,0,0', r);
  /* 8. un retiro sí se cuida; el stock y las tildes no */
  r = await A.evaluate(() => { queuePending(P('__ret_1__', 50)); queuePending({ id: '__stock__', cliente: '', productos: [], observaciones: '{}', ts: 1 }); return [copias(), getPending().length]; }); ok('8. el retiro lleva copia; el stock no (se junta con la planilla)', r.join() === '1,2', r); await limpia(A);
  /* 9. la pestaña que lo cargó se cerró */
  const D = await pag(); await D.evaluate(() => { CONNECTED = false; guardarDurable(P('cerrada', 77)); }); await D.waitForTimeout(150); await B.evaluate(() => localStorage.setItem('ME_PENDING_V1', '[]')); await D.close(); await B.waitForTimeout(120);
  r = await B.evaluate(async () => { CONNECTED = true; __envios.length = 0; viejas(); resgTic(); await new Promise(z => setTimeout(z, 150)); return [__envios.join(), getPending().length, copias()]; }); ok('9. la pestaña se cerró y la lista quedó pisada: la otra lo recupera y lo manda', r.join('|') === 'cerrada|77|0|0', r);
  /* 10. sin lugar en el aparato */
  r = await A.evaluate(() => { const S = Storage.prototype.setItem; Storage.prototype.setItem = function (k, v) { if (String(k).indexOf('me_pend_r:') === 0) throw new DOMException('x', 'QuotaExceededError'); return S.call(this, k, v); }; CONNECTED = false; const q = guardarDurable(P('sinlugar', 1)); Storage.prototype.setItem = S; return getPending().some(x => x.id === 'sinlugar'); }); ok('10. si no entra la copia, el pedido se guarda igual que siempre', r === true, r); await limpia(A);
  /* 10b-10e. (revisión de Fable) lo que quedó viejo no puede volver */
  r = await A.evaluate(async () => { CONNECTED = false; const v1 = P('cor', 1); guardarDurable(v1); localStorage.setItem('ME_PENDING_V1', '[]'); CONNECTED = true; await guardarDurable(P('cor', 2, { rev: 5 })); viejas(); return [copias(), resgRevisar(), getPending().length]; }); ok('10b. llegó la corrección: la versión de antes no sale después (volvía a crear un pedido que otro borró)', r.join() === '0,0,0', r); await limpia(A);
  r = await A.evaluate(() => { CONNECTED = false; localStorage.setItem('ME_PENDING_V1', JSON.stringify([P('vie', 9)])); localStorage.setItem('me_pend_r:zz', JSON.stringify({ t: 1, r: P('vie', 1) })); resgRevisar(); return getPending().map(x => x.saldo).join() + '|' + copias(); }); ok('10c. con la página de antes abierta, su versión más nueva no se pisa', r === '9|0', r); await limpia(A);
  r = await A.evaluate(async () => { const l = window.apiList; window.apiList = () => Promise.resolve({ ok: true, pedidos: [] }); CONNECTED = false; queuePending(P('__ret_8__', 6)); localStorage.setItem('ME_PENDING_V1', '[]'); await Promise.race([borrarEnServidor(P('__ret_8__', 6)), new Promise(z => setTimeout(z, 1500))]); viejas(); const n = resgRevisar(); window.apiList = l; return [copias(), n]; }); ok('10d. un retiro borrado no vuelve', r.join() === '0,0', r); await limpia(A);
  r = await A.evaluate(() => { localStorage.setItem('me_pend_x:vieja', String(Date.now() - 3 * 86400000)); localStorage.setItem('me_pend_x:nueva', String(Date.now())); CONNECTED = false; guardarDurable(P('pod', 1)); resgRevisar(); return [localStorage.getItem('me_pend_x:vieja') === null, localStorage.getItem('me_pend_x:nueva') !== null]; }); ok('10e. las marcas se limpian a los dos días', r.every(Boolean), r); await limpia(A);
  /* 11. práctica */
  const E = await b.newContext(); await E.route(u => u.hostname !== '127.0.0.1', x => x.abort()); await E.addInitScript(() => { try { localStorage.setItem('me_pend_r:x', '{"t":1,"r":{"id":"real","cliente":"De verdad"}}'); sessionStorage.setItem('me_practica', '1'); } catch (e) {} });
  const F = await pag(E); r = await F.evaluate(() => { queuePending(P('juego', 1)); return [window.PRACTICA, resgRevisar(), getPending().some(x => x.id === 'real'), Object.keys(localStorage).filter(k => k.indexOf('me_pend_r:') === 0).length]; }); ok('11. en modo práctica no se mezcla nada de verdad', r[0] === true && r[1] === 0 && r[2] === false && r[3] === 1, r);
  ok('12. sin errores', !err.length, err); console.log(bien + ' bien · ' + mal + ' mal'); await b.close(); srv.close(); process.exit(mal ? 1 : 0);
})();
