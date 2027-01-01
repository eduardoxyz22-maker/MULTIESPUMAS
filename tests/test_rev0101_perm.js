/* 🔒 SIN LA CONTRASEÑA, UNA VENDEDORA NO VE NI TOCA LO DE OTRA (01/01; sigue lo del dueño del 29/12: «que sin la contraseña no se vean las
   ventas de todos»). Cinco lugares que habían quedado abiertos: los cupos del turno, «🔎 Buscar», lo que Bloki le manda a Claude, la ficha del
   cliente, y de paso «Sugerir camión» con un apóstrofo o comillas en la zona. Datos inventados.   node tests/test_rev0101_perm.js */
const pw = require('playwright'), path = require('path'); let ok = 0, mal = 0;
const T = (c, n, x) => { c ? ok++ : mal++; console.log((c ? '  ok  ' : '  MAL ') + n + (c ? '' : ' → ' + JSON.stringify(x === undefined ? '' : x).slice(0, 420))); };
const URL = 'file://' + (process.env.PEDIDOS || path.join(__dirname, '..', 'pedidos.html'));
const I = 'Isabel Robledo', C = 'Carola Chavez', DIA = '2027-01-06', HOY = '2027-01-04';
const V = (id, v, cli, cel, o) => Object.assign({ id, oc: 'OC 01-' + id.slice(1), nota: '9' + id.slice(1), vendedor: v, cliente: cli, celular: cel, fecha: DIA, turno: 'AM', nroDia: 1, zona: 'Norte', direccion: 'Calle 1', maps: '',
  ts: Date.parse('2027-01-02T15:00:00Z'), productos: [{ desc: 'COLCHON SOFT', medida: '140x190', cant: 1, precio: 3000 }], acuenta: 1000, saldo: 2000, pagado: false, metodoPago: '~Efectivo 1000 @2027-01-02 #1', observaciones: '', estado: '', entregado: false, fotos: [] }, o || {});
const L = [V('v101', I, 'ANA PRUEBA', '70000001'), V('v102', C, 'BETO INVENTO', '70000002'), V('v103', C, 'ANA PRUEBA', '70000001', { fecha: '2027-01-07', productos: [{ desc: 'COLCHON SOFT', medida: '140x190', cant: 1, precio: 7777 }], saldo: 6777 }),
  V('v104', 'Eduardo Añez', 'MULTICENTER', '70000004', { fecha: '2027-01-07' }), V('v105', '', 'SIN DUEÑA', '70000005')];
(async () => {
  const b = await pw.chromium.launch(), er = [];
  const abrir = async q => { const c = await b.newContext({ viewport: { width: 1280, height: 900 }, timezoneId: 'America/La_Paz', reducedMotion: 'reduce' }), p = await c.newPage(); p.on('pageerror', e => er.push(e.message)); p.on('dialog', d => d.accept());
    await p.route(/^https?:/, r => r.abort()); await p.clock.setFixedTime(new Date(HOY + 'T15:00:00Z'));
    await p.addInitScript(q => { Object.assign(window, { QUIEN_PRUEBA: 1, CLF_PRUEBA: 1 }); try { if (q.v) { sessionStorage.setItem('me_quien_ok', q.v); localStorage.setItem('me_mis_vendedor', q.v); } if (q.rol) { sessionStorage.setItem('me_quien_ok', q.rol); localStorage.setItem('me_quien_rol', q.rol); } if (q.adm) localStorage.setItem('me_adm_dev', '1'); } catch (e) {} }, q);
    await p.goto(URL); await p.waitForTimeout(350);
    await p.evaluate(({ L, clave }) => { try { quienCerrar(); } catch (e) {} CARGA_GEN++; clearTimeout(CARGA_TIMER); CARGA_ESTADO = 'ok'; window.__sav = []; window.apiSave = x => { __sav.push(JSON.parse(JSON.stringify(x))); return Promise.resolve({ ok: true }); }; window.guardarDurable = x => { __sav.push(JSON.parse(JSON.stringify(x))); return Promise.resolve({ ok: true }); };
      window.apiList = () => Promise.resolve(JSON.parse(JSON.stringify(STATE))); STATE = JSON.parse(JSON.stringify(L)); UNLOCKED = !!clave; }, { L, clave: q.clave }); return p; };
  const modal = p => p.evaluate(() => { const m = document.getElementById('modal'), on = m.classList.contains('on'); return { on, k: on ? MODAL_KIND : '', t: on ? document.getElementById('modal-box').innerText : '', aviso: (document.getElementById('toast') || document.body).textContent.indexOf('otra vendedora') >= 0 }; });
  const cerrar = p => p.evaluate(() => { try { palCerrar(); } catch (e) {} closeModal(); });
  const fila = async (p, n) => { await p.evaluate(f => { closeModal(); verCuposTurno(f, 'AM'); }, DIA); await p.locator('.cupv-l > li').nth(n).click(); return modal(p); };
  const nFila = (p, id) => p.evaluate(({ f, id }) => cuposDelTurno(f, 'AM').findIndex(x => x.id === id), { f: DIA, id });

  const p = await abrir({ v: I }), m = await abrir({ v: I, adm: 1 }); let r;
  console.log('── 1. Los cupos del turno');
  await p.evaluate(f => verCuposTurno(f, 'AM'), DIA); r = await p.innerText('.cupv-l');
  T(/ANA PRUEBA/.test(r) && /01-102/.test(r) && /Carola Chavez/.test(r) && /Norte/.test(r) && !/BETO/.test(r), '1a lo de otra queda en la lista con su OC, zona y vendedora, sin el cliente', r);
  r = await fila(p, await nFila(p, 'v102')); T(r.on && /Turno AM/.test(r.t) && !/70000002/.test(r.t), '1b tocar lo de otra no abre nada', r);
  r = await fila(p, await nFila(p, 'v101')); T(r.on && r.k === 'mis' && /ANA PRUEBA/.test(r.t), '1c lo suyo abre su ficha de Mis pedidos', r);
  r = await fila(p, await nFila(p, 'v105')); T(r.on && /SIN DUEÑA/.test(r.t), '1d un pedido sin vendedora no es «de otra»', r);
  await cerrar(p); await p.evaluate(() => showPedidoModal('v102')); r = await modal(p); T(!r.on && r.aviso, '1e la ficha de Administración de otra no abre y lo dice', r);
  r = await p.evaluate(() => { __sav = []; markPaid('v102', 'Efectivo'); admCobrarEfectivo('v102', '', 'ficha'); setProdChk('v102', 0, 'no'); setProdProduccion('v102', 0); setEstado('v102', 'No hay'); setVehiculo('v102', 'Carry'); setChofer('v102', 'Omar'); fichaSugUsar('v102', 'Carry'); const q = findById('v102'); return { n: __sav.length, pag: q.pagado, s: q.saldo, v: q.vehiculo || '', e: q.estado, c: q.productos[0].chk || '' }; });
  T(r.n === 0 && !r.pag && r.s === 2000 && !r.v && !r.e && !r.c, '1f cobrar, marcar stock o camión en lo de otra no guarda nada', r);
  r = await p.evaluate(() => { __sav = []; markPaid('v101', 'Efectivo'); return [__sav.length, findById('v101').saldo]; }); T(r[0] === 1 && r[1] === 0, '1g en lo suyo, como siempre', r); await cerrar(p);
  for (const [q, n] of [[{ v: I, clave: 1 }, 'con la contraseña'], [{ rol: 'logistica' }, 'Logística'], [{ rol: 'admin' }, 'Administración'], [{ rol: 'conta' }, 'Contabilidad'], [{ v: 'Eduardo Añez' }, 'Eduardo']]) {
    const x = await abrir(q); r = await fila(x, await nFila(x, 'v102')); await cerrar(x); const s = await x.evaluate(() => palBuscar('carola').filter(o => o.g === 'Pedidos').length); T(r.on && r.k === 'admin' && /BETO INVENTO/.test(r.t) && s === 2, '1h ' + n + ': sigue igual', [r.k, s]); await x.context().close(); }
  console.log('── 2. Los avisos del formulario siguen, sin abrir lo de otra');
  r = await p.evaluate(() => { showView('form'); document.getElementById('f-vendedor').value = 'Isabel Robledo'; document.getElementById('f-cliente').value = 'BETO INVENTO'; document.getElementById('f-celular').value = '70000002'; fxDupPintar(); const e = document.getElementById('fx-dup'); return [e.hidden, e.textContent, e.querySelectorAll('button').length]; });
  T(!r[0] && /BETO INVENTO/.test(r[1]) && /Carola Chavez/.test(r[1]) && /de otra vendedora/.test(r[1]) && r[2] === 0, '2a «¿es el mismo pedido?» avisa con la vendedora, sin «Ver»', r);
  r = await p.evaluate(() => { const a = STATE.find(x => x.id === 'v101'); a.saldo = 2000; a.pagado = false; document.getElementById('f-cliente').value = 'ANA PRUEBA'; document.getElementById('f-celular').value = '70000001'; fxDupPintar(); return document.getElementById('fx-dup').querySelectorAll('button').length; }); T(r === 1, '2b lo suyo sí tiene «Ver»', r);
  console.log('── 3. Buscar');
  r = await p.evaluate(() => [palBuscar('carola').filter(o => o.g === 'Pedidos').length, palBuscar('beto').filter(o => o.g === 'Pedidos').length, palBuscar('ana prueba').filter(o => o.g === 'Pedidos').map(o => o.t).join('|')]);
  T(r[0] === 0 && r[1] === 0 && /01-101/.test(r[2]) && !/01-103/.test(r[2]), '3a solo encuentra lo suyo', r);
  r = await m.evaluate(() => palBuscar('carola').filter(o => o.g === 'Pedidos').length); T(r === 0, '3b tampoco en una compu donde alguna vez se puso la contraseña', r);
  r = await p.evaluate(() => { palAbrir(); const i = document.getElementById('pal-in'); i.value = 'beto invento'; palPintar(); const t = document.getElementById('pal-res').textContent; palCerrar(); return t; }); T(/entre tus pedidos/.test(r) && !/Carola/.test(r), '3c y dice que buscó entre lo suyo', r);
  console.log('── 4. Lo que Bloki le manda a Claude');
  const ctx = async (x, q) => { return x.evaluate(async q => { SERVER_VER = '2099-01-01-a'; BLOKI_P.iaVuelo = 0; let c = null; const a = window.apiPost; window.apiPost = b => { if (b.action === 'bloki') c = b; return Promise.resolve({ ok: true, respuesta: 'ok' }); }; blokiClaude({ q, yo: blokiIdent() }); await new Promise(f => setTimeout(f, 30)); window.apiPost = a; return c ? c.contexto : 'NO MANDÓ'; }, q); };
  const Q = 'ventas de Carola este mes';
  for (const rol of ['conta', 'admin', 'logistica']) { const x = await abrir({ rol }); r = await ctx(x, Q); T(/no ve montos/.test(r) && !/Carola/.test(r) && !/FALTA COBRAR/.test(r), '4a ' + rol + ' sin la contraseña: nada de plata de nadie', r);
    if (rol === 'conta') { T(/contraseña del panel/.test(r), '4b y Claude sabe que es con la contraseña', r); await x.evaluate(() => { UNLOCKED = true; }); r = await ctx(x, Q); T(/- Carola Chavez \(/.test(r) && /FALTA COBRAR \(lo que/.test(r), '4c con la contraseña, todo', r); } await x.context().close(); }
  r = await ctx(m, Q); T(/TUS VENTAS \(Isabel Robledo\)/.test(r) && /TU FALTA COBRAR \(Isabel Robledo/.test(r) && !/Carola/.test(r), '4d Isabel en una compu marcada: solo lo suyo', r);
  r = await ctx(p, Q); T(/TUS VENTAS \(Isabel Robledo\)/.test(r) && !/Carola/.test(r), '4e y en la suya, igual que antes', r);
  r = await m.evaluate(() => { const f = t => JSON.stringify(blokiResponder(blokiEntender(t)) || {}); return [f('cuánto le falta pagar a beto invento'), f('¿quién vendió más?')]; }); T(!/2\.000|Carola/.test(r[0]) && !/Carola/.test(r[1]), '4f ni en las respuestas directas', r);
  { const x = await abrir({ v: 'Eduardo Añez', adm: 1 }); r = await ctx(x, 'mis ventas'); T(/TUS VENTAS \(Eduardo/.test(r) && /TU FALTA COBRAR \(Eduardo[^:]*: 2\.000 Bs en 1 ventas/.test(r) && !/Carola/.test(r), '4g Eduardo: lo suyo, con lo que le deben sus mayoristas', r); await x.context().close(); }
  console.log('── 5. Sugerir camión con apóstrofo o comillas en la zona');
  { const x = await abrir({ rol: 'admin', clave: 1 }), px = await x.evaluate(() => proximoDiaEntrega());
    await x.evaluate(({ L, px }) => { const Z = ["Barrio D'Angelo", "Barrio D'Angelo", 'Urb. "Las Lomas"', 'Los Lotes']; STATE = Z.map((z, i) => Object.assign(JSON.parse(JSON.stringify(L[0])), { id: 'z' + i, oc: 'OC 01-20' + i, cliente: 'CLI ' + i, celular: '', fecha: px, zona: z, direccion: '', vehiculo: '', chofer: '' })); localStorage.removeItem('me_sug_oculto'); let e = document.getElementById('nx-sug'); document.body.appendChild(e); e.hidden = false; nxSugPintar(); }, { L, px });
    for (const z of ["D'Angelo", 'Lomas', 'Lotes']) { const g = x.locator('.nx-sug-grupo', { hasText: z }).first(); await g.locator('.nx-sug-uno summary').click().catch(() => {}); await x.waitForTimeout(40); await x.evaluate(z => { const q = [...document.querySelectorAll('.nx-sug-grupo')].find(e => e.textContent.indexOf(z) >= 0); q.querySelector('.nx-sug-gcab .nx-btn').click(); }, z); await x.waitForTimeout(40); }
    r = await x.evaluate(() => [STATE.map(q => !!q.vehiculo), Object.keys(NX_SUG_ABIERTOS).length]); T(r[0].every(Boolean), '5a «✓ Aceptar los N» asigna los tres grupos', r); T(r[1] === 3, '5b «uno por uno» recuerda cuál está abierto', r);
    r = await x.evaluate(() => { STATE.forEach(q => { q.vehiculo = ''; q.chofer = ''; }); nxSugPintar(); const g = [...document.querySelectorAll('.nx-sug-grupo')].find(e => /Angelo/.test(e.textContent)), s = g.querySelector('.nx-sug-gsel'); const o = [...s.options].map(k => k.value).find(k => k !== s.value); s.value = o; s.dispatchEvent(new Event('change')); return [o, nxSugElegido('z0'), nxSugElegido('z1')]; }); T(r[0] === r[1] && r[0] === r[2], '5c cambiar el camión del grupo también', r); await x.context().close(); }
  console.log('── 6. La ficha del cliente');
  await p.evaluate(L => { STATE = JSON.parse(JSON.stringify(L)); showView('mis'); clfAbrir('v101', 'mis'); }, L); r = await modal(p);
  T(/3\.000/.test(r.t) && !/7\.777|10\.777|6\.777|8\.777/.test(r.t) && /2\.000/.test(r.t) && !/Carola/.test(r.t), '6a suma solo sus ventas', r.t); T(/También le compró a otra vendedora \(1 venta\)/.test(r.t), '6b y avisa que también le compró a otra', r.t);
  r = await p.evaluate(() => { clfVer('pagos'); const n = document.querySelectorAll('.clf-l > li').length; clfVer('compras'); return [n, document.querySelectorAll('.clf-l > li').length]; }); T(r[0] === 1 && r[1] === 1, '6c pagos y compras, los suyos', r);
  await cerrar(p); await p.evaluate(() => { clfAbrir('v103', 'mis'); }); r = await modal(p); T(!r.on, '6d la ficha desde una venta ajena no abre', r); await p.evaluate(() => { clfAbrir('v101', 'mis'); clfAbrirPedido('v103'); }); r = await modal(p); T(r.k !== 'mis' || !/7\.777/.test(r.t), '6e ni la venta ajena desde la ficha', r.k);
  await cerrar(p); await p.evaluate(() => { UNLOCKED = true; clfAbrir('v101', 'mis'); }); r = await modal(p); T(/10\.777/.test(r.t) && /Carola Chavez/.test(r.t) && !/otra vendedora/.test(r.t), '6f con la contraseña, como siempre', r.t);
  T(!er.length, '7 ni un error en la página', er); console.log(`\n${ok} bien, ${mal} mal`); await b.close(); process.exit(mal ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
