// ⚡🐢👆 (31/12) «que en las computadoras lentas no se quede colgado» y «botones que paso el mouse y no hace nada»: la memoria de cada dibujo no cambia ningún
// número ni sobrevive a un guardado, el modo liviano se prende solo y todo botón responde. Node + Playwright, sin red.
const { chromium } = require('playwright'); const path = require('path');
let bien = 0, mal = 0; const ok = (n, c, d) => { c ? bien++ : mal++; console.log((c ? '✓ ' : '✗ ') + n + (c ? '' : ' · ' + JSON.stringify(d))); };
(async () => {
  const b = await chromium.launch(), c = await b.newContext({ viewport: { width: 1366, height: 768 }, timezoneId: 'America/La_Paz' }), p = await c.newPage(); const err = [];
  p.on('pageerror', e => err.push(e.message)); await p.route(/^https?:/, r => r.abort()); await p.goto('file://' + path.resolve(__dirname, '..', 'pedidos.html'));
  let r = await p.evaluate(() => {
    CARGA_GEN++; clearTimeout(CARGA_TIMER); clearInterval(AUTO_TIMER); CARGA_ESTADO = 'ok'; window.apiSave = () => Promise.resolve({ ok: true });
    const hoy = diaNegocio(), P = (id, m, x) => Object.assign({ id, oc: 'OC 01-00' + id, fecha: hoy, turno: 'AM', cliente: 'Cliente ' + id, vendedor: 'Isabel Robledo', productos: [{ desc: 'COLCHON ORO', medida: '140x190', cant: 1, precio: 3000 }], metodoPago: m, pagado: false, acuenta: 0, saldo: 0, ts: Date.now(), chofer: '' }, x);
    STATE = [P('1', 'Efectivo 1000 @' + hoy + ' #10 %AAA %BBB + QR BISA 500 @' + hoy + ' #11 %CCC'), P('2', 'Efectivo', { pagado: true, cobradoBs: 700 }), P('3', '^Efectivo 80 @' + hoy + ' #12', { acuenta: 200 })];
    const o = {}, L = STATE.map(q => JSON.stringify(contaPagos(q)));
    o.igual = dibujando(() => STATE.every((q, i) => JSON.stringify(contaPagos(q)) === L[i] && JSON.stringify(contaPagos(q)) === L[i]));
    o.copia = dibujando(() => { const a = contaPagos(STATE[0]); a[0].monto = 1; a[0].comps.push('X'); return JSON.stringify(contaPagos(STATE[0])) === L[0]; });
    const t = STATE[0].metodoPago, z = parseCobros(t); z[0].monto = 9; z[0].comps.length = 0; o.texto = parseCobros(t)[0].monto === 1000 && parseCobros(t)[0].comps.length === 2;
    o.cambia = dibujando(() => { contaPagos(STATE[1]); STATE[1].metodoPago = 'QR BISA 700 @' + hoy + ' #20 %D'; return contaPagos(STATE[1])[0].metodo; });
    o.guardar = dibujando(() => { esChoferNombre('Pepe Nuevo'); STATE[2].chofer = 'Pepe Nuevo'; persistPedido(STATE[2]); return esChoferNombre('Pepe Nuevo'); });
    o.sinPersist = dibujando(() => { pryVentas(); esChoferNombre('Otro Chofer'); const q = Object.assign({}, STATE[0], { chofer: 'Otro Chofer' }); upsert(q); return esChoferNombre('Otro Chofer'); });
    o.pv = dibujando(() => { const a = pryVentas(), n = a.length; a[0].bs = -5; a.pop(); const d = pryVentas(); STATE.push(P('4', '')); return [d.length === n, d[0].bs !== -5, pryVentas().length === n + 1]; });
    o.err = (() => { try { dibujando(() => { throw new Error('x'); }); } catch (e) { } return DIB === null; })();
    o.sis = [esFilaSistema({ id: '__stock__' }), esFilaSistema({ id: '__ret_1__' }), esFilaSistema({ id: 'abc' }), esFilaSistema(null), esFilaSistema({ id: 5 })];
    o.marca = [sinMarcaReg('QR 5 · REGISTRADO'), sinMarcaReg('QR 5 · registrado '), sinMarcaReg('QR 5'), sinMarcaReg(null)];
    o.alias = prodAlias('ALM/NASA 50X70') === 'ALMOHADA NASA 50X70' && prodAlias('ALM/NASA 50X70') === 'ALMOHADA NASA 50X70';
    return o;
  });
  ok('1. los pagos, iguales con y sin memoria', r.igual, r); ok('2. tocar lo que devuelve no ensucia la memoria', r.copia && r.texto, r); ok('3. un pago que cambia en el medio se lee de nuevo', r.cambia === 'QR', r.cambia);
  ok('4. guardar olvida lo recordado, por cualquier camino', r.guardar === true && r.sinPersist === true, r); ok('5. las ventas: copias, y un pedido más se ve', r.pv.every(Boolean), r.pv); ok('6. un error en el dibujo no deja la memoria prendida', r.err);
  ok('7. filas del sistema, marca de registrado y nombres, como siempre', JSON.stringify(r.sis) === '[true,true,false,false,false]' && r.marca.join('|') === 'QR 5|QR 5|QR 5|' && r.alias, r);
  r = await p.evaluate(async () => { const a = document.documentElement.classList.contains('liviano'); window.LIV_PRUEBA = 1; LIV.toque = 0; const raf = window.requestAnimationFrame, st = window.setTimeout; window.requestAnimationFrame = f => st(() => f(), 90); window.setTimeout = (f, m) => st(f, Math.min(m || 0, 5)); livMirar(); await new Promise(z => st(z, 4000)); window.requestAnimationFrame = raf; window.setTimeout = st;
    return { a, b: document.documentElement.classList.contains('liviano'), g: +localStorage.getItem('me_liviano') > 1e12, h: getComputedStyle(document.querySelector('.header')).animationName }; });
  ok('8. con 11 cuadros por segundo se prende solo el modo liviano, y el encabezado queda quieto', !r.a && r.b && r.g && r.h === 'none', r);
  await p.reload(); r = await p.evaluate(() => { const a = document.documentElement.classList.contains('liviano'); localStorage.setItem('me_liviano', String(Date.now() - 15 * 86400000)); return a; }); ok('9. al volver a entrar arranca liviano', r); await p.reload(); ok('10. a los 14 días se vuelve a medir', await p.evaluate(() => !document.documentElement.classList.contains('liviano')));
  r = await p.evaluate(() => { const s = [...document.styleSheets].map(x => { try { return [...x.cssRules].map(y => y.cssText).join('\n'); } catch (e) { return ''; } }).join('\n'); return [/:where\(button[^{]*:active\s*\{[^}]*scale/.test(s), /:where\(button[^{]*:hover\s*\{[^}]*translateY/.test(s), /:where\(button[^{]*:focus-visible\s*\{[^}]*outline/.test(s)]; });
  ok('11. la regla de base: levanta, hunde y marca', r.every(Boolean), r);
  await p.evaluate(() => { const x = document.createElement('button'); x.id = 'zz'; x.textContent = 'Probar'; x.style.cssText = 'position:fixed;left:500px;top:400px;z-index:99999'; document.body.appendChild(x); }); await p.hover('#zz'); await p.waitForTimeout(260); const h = await p.evaluate(() => getComputedStyle(document.getElementById('zz')).transform); await p.mouse.down(); await p.waitForTimeout(260); const d = await p.evaluate(() => getComputedStyle(document.getElementById('zz')).transform); await p.mouse.up();
  r = await p.evaluate(() => { const s = {}; document.querySelectorAll('[id$="-overlay"],.adm-ov').forEach(o => { const c = o.querySelector(':scope > div.no-print:first-child'); if (!c || o.id === 'pap-overlay') return; const g = getComputedStyle(c).backgroundImage; (s[g] = s[g] || []).push(o.id); }); return s; });
  ok('14. todas las pantallas completas llevan el mismo encabezado', Object.keys(r).length === 1 && Object.values(r)[0].length > 18, r);
  r = await p.evaluate(async () => { window.VN31_PRUEBA = window.MODAL_PIE_PRUEBA = 1; const o = []; for (const f of [abrirCierreDias, metasAbrir, nxCierreAbrir, () => showPedidoModal('1')]) { f(); await 0; await 0; const h = document.querySelector('#modal-box > .modal-h'), v = document.getElementById('modal-box'); o.push([v.classList.contains('vn31'), getComputedStyle(h).backgroundColor]); closeModal(); } return o; });
  ok('15. las ventanas de Administración, con el encabezado blanco; la ficha del pedido, con lo suyo', r.slice(0, 3).every(x => x[0] && x[1] === 'rgb(255, 255, 255)') && !r[3][0], r);
  ok('12. un botón cualquiera se levanta y se hunde de verdad', h !== 'none' && d !== 'none' && h !== d, { h, d }); ok('13. sin errores', !err.length, err);
  console.log(bien + ' bien · ' + mal + ' mal'); await b.close(); process.exit(mal ? 1 : 0);
})();
