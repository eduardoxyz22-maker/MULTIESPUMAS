/* 🗑 La cola y el borrado (29/11, auditoría de Jarvis, hallazgos 2 y 7).
   2. Dos altas A y B en la cola sin sello; mientras A espera la red se borra B. Al volver A, la cola NO tiene que mandar la copia
      vieja de B (antes la mandaba y B reaparecía en la planilla).
   7. Una corrección (1 → 2 unidades) espera en la cola sin señal; se intenta borrar y el aparato está desconectado. El borrado no
      sale: la corrección tiene que seguir en la cola (antes se perdía y la planilla se quedaba con 1).
   Datos inventados. Se corre:  node tests/test_borrar_cola_jarvis.js */
const { chromium } = require('/opt/node22/lib/node_modules/playwright');
const path = require('path');
let PASS = 0, FAIL = 0;
const chk = (l, c, e) => { c ? PASS++ : FAIL++; console.log((c ? '✓' : '✗'), l, e != null ? ('· ' + JSON.stringify(e).slice(0, 300)) : ''); };
const PEDIDOS = process.env.PEDIDOS || path.resolve('pedidos.html');

(async () => {
  const browser = await chromium.launch({ executablePath: '/opt/pw-browsers/chromium-1194/chrome-linux/chrome', args: ['--no-sandbox'] });
  const ctx = await browser.newContext({ timezoneId: 'America/La_Paz' });
  await ctx.route(/^https:\/\//, r => r.abort());
  const page = await ctx.newPage();
  page.on('dialog', d => d.accept());
  await page.goto('file://' + PEDIDOS); await page.waitForTimeout(1200);
  await page.evaluate(() => {
    CONNECTED = true; CARGA_GEN++; CARGA_ESTADO = 'ok';
    try { clearTimeout(CARGA_TIMER); clearInterval(CARGA_TIC); if (AUTO_TIMER) clearInterval(AUTO_TIMER); } catch (e) {}
    window.DESH_PRUEBA = 0;
    window._P = (id, cant, rev) => ({ id, oc: '11-9' + id.length, vendedor: 'Vendedora Prueba', cliente: 'CLIENTE ' + id, celular: '', fecha: '2026-12-02', turno: 'AM',
      zona: 'Norte', direccion: 'Calle 1', maps: '', productos: [{ desc: 'COLCHON PRUEBA', medida: '140x190', cant, precio: 1000 }], saldo: 0, acuenta: 0,
      pagado: false, metodoPago: '', observaciones: '', estado: '', entregado: false, ts: 1764000000000, rev: rev || 0, nroDia: 0, fotos: [] });
  });

  /* ── 2 ── */
  const r2 = await page.evaluate(async () => {
    const A = _P('a1', 1), B = _P('b1', 1);
    STATE = [A, B].map(x => JSON.parse(JSON.stringify(x)));
    setPending([A, B]);
    const mandados = []; let soltarA;
    apiSave = function (r) { mandados.push(r.id); if (r.id === 'a1') return new Promise(res => { soltarA = () => res({ ok: true, pedido: Object.assign({}, r, { rev: 1 }) }); }); return Promise.resolve({ ok: true, pedido: Object.assign({}, r, { rev: 1 }) }); };
    apiList = () => Promise.resolve({ ok: true, pedidos: [] });           // B nunca llegó a la planilla
    apiDelete = () => Promise.resolve({ error: 'not found' });
    const f = flushPending();
    await new Promise(r => setTimeout(r, 200));                           // A en el aire
    await realDelete('b1');                                               // se borra B mientras tanto
    const colaTrasBorrar = getPending().map(p => p.id);
    soltarA(); await f; await new Promise(r => setTimeout(r, 200));
    return { mandados, colaTrasBorrar, colaFinal: getPending().map(p => p.id) };
  });
  chk('2a borrar B lo saca de la cola', !r2.colaTrasBorrar.includes('b1'), r2.colaTrasBorrar);
  chk('2b al volver A, la cola NO manda la copia vieja de B (no reaparece en la planilla)', !r2.mandados.includes('b1'), r2.mandados);
  chk('2c A sí se mandó', r2.mandados.includes('a1'), r2.mandados);

  /* ── 7 ── */
  const r7 = await page.evaluate(async () => {
    const enHoja = _P('c1', 1, 5), corregido = _P('c1', 2, 5);
    STATE = [JSON.parse(JSON.stringify(corregido))];
    setPending([corregido]);
    apiSave = () => new Promise(() => {});
    apiList = () => Promise.resolve({ ok: true, pedidos: [enHoja] });
    apiDelete = () => Promise.reject(new Error('Failed to fetch'));
    Object.defineProperty(navigator, 'onLine', { configurable: true, get: () => false });
    await realDelete('c1');
    await new Promise(r => setTimeout(r, 300));
    const p = getPending().find(x => x.id === 'c1');
    const s = (STATE.find(x => x.id === 'c1') || { productos: [{}] }).productos[0].cant;
    return { enCola: !!p, cantCola: p && p.productos[0].cant, cantPantalla: s };
  });
  chk('7a el borrado sin señal no salió: el pedido sigue en pantalla con 2', r7.cantPantalla === 2, r7);
  chk('7b y la corrección a 2 sigue en la cola (no se pierde)', r7.enCola && r7.cantCola === 2, r7);

  await browser.close();
  console.log('\n' + PASS + ' bien · ' + FAIL + ' mal');
  process.exit(FAIL ? 1 : 0);
})();
