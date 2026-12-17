/* 🗑 Borrar un pedido con una corrección sin enviar no la pierde (17/12, Jarvis D29).
   «Borrar con deshacer» saca de la cola la corrección de ese pedido durante los 5 s; si el borrado después no sale, tiene que volver.
   1. Los 5 s: la corrección sale de la cola y queda guardada con la intención de borrar (`q`).
   2. Recargar la página en los 5 s: al retomar el borrado y fallar (servidor ocupado), la corrección vuelve a la cola.
   3. Google no confirma el borrado (incierto): la corrección CON sello vuelve a la cola (si el borrado entró, el servidor la rechaza
      «borrado»); una SIN sello no vuelve (podría crear de nuevo el pedido).
   4. Si en la cola ya hay otra versión más nueva del pedido, no se repone la vieja.
   Datos INVENTADOS. Se corre:  HTTPS_PROXY=http://127.0.0.1:9 node tests/test_borrar_correccion.js   (`PEDIDOS=<archivo>` contra otra página) */
const { chromium } = require('playwright');
const path = require('path');
let PASS = 0, FAIL = 0;
const chk = (l, c, e) => { c ? PASS++ : FAIL++; console.log((c ? '✓' : '✗'), l, e != null ? ('· ' + JSON.stringify(e).slice(0, 400)) : ''); };
const URL = 'file://' + path.resolve(process.env.PEDIDOS || 'pedidos.html');
(async () => {
  const browser = await chromium.launch();
  const ctx = await browser.newContext({ viewport: { width: 1400, height: 950 }, timezoneId: 'America/La_Paz' });
  await ctx.route(/^https:\/\//, r => r.abort());
  await ctx.addInitScript(() => { window.DESH_PRUEBA = true; window.PREG_PRUEBA = true; });
  const preparar = async (page) => {
    await page.goto(URL, { waitUntil: 'load' });
    await page.waitForTimeout(400);
    await page.evaluate(() => {
      var c = document.getElementById('conn-form'); if (c) c.style.display = 'none';
      CONNECTED = true; CARGA_GEN++; CARGA_ESTADO = 'ok'; try { clearTimeout(CARGA_TIMER); clearInterval(CARGA_TIC); } catch (e) {}
      window.FILA = function (o) { return Object.assign({ id: 'p01', oc: '12-901', fecha: '2026-12-21', turno: 'PM', vendedor: 'Eduardo Añez', cliente: 'CLIENTE INVENTADO',
        observaciones: 'Versión inicial', productos: [{ desc: 'COLCHON DE PRUEBA', medida: '90x190', cant: 1, precio: 486 }], pagado: false, saldo: 486, acuenta: 0,
        metodoPago: '', ts: 1765900000000, rev: 1, fotos: [] }, o || {}); };
      /* La planilla de mentira: tiene el pedido como estaba; borrar contesta lo que diga MODO. */
      window.MODO = 'ocupado'; window.BORRADOS = [];
      apiList = function () { return Promise.resolve({ ok: true, pedidos: [FILA()] }); };
      apiDelete = function (id) { BORRADOS.push(id);
        if (MODO === 'ocupado') return Promise.resolve({ ok: false, error: 'ocupado' });
        if (MODO === 'red') return Promise.reject(new TypeError('Failed to fetch'));
        return Promise.resolve({ ok: true }); };
      flushPending = function () { return Promise.resolve(0); };   // que la cola no se mande sola: se mira tal cual
    });
  };
  const cola = (page) => page.evaluate(() => getPending().filter(q => q && q.id === 'p01').map(q => q.observaciones + '|' + (q.rev || 0)));

  /* 1 y 2: borrar con «deshacer», recargar en los 5 s, retomar con el servidor ocupado */
  let page = await ctx.newPage();
  await preparar(page);
  const r1 = await page.evaluate(() => {
    STATE = [FILA()]; setPending([FILA({ observaciones: 'Subir al segundo piso' })]); saveMirror();
    borrarConDeshacer('p01');
    var x = borrarPendLeer()['p01'];
    return { enCola: getPending().length, q: x && x.q ? x.q.map(q => q.observaciones) : null, hayDesh: !!DESH };
  });
  chk('1 en los 5 s la corrección sale de la cola y queda con la intención de borrar', r1.hayDesh && r1.enCola === 0 && JSON.stringify(r1.q) === '["Subir al segundo piso"]', r1);
  /* «se cierra la página»: la intención ya es vieja (más de 5 s + 10 s) y nadie la terminó */
  await page.evaluate(() => { var m = borrarPendLeer(); m.p01.t = Date.now() - 60000; lsPoner(LS_BORRAR_PEND, JSON.stringify(m)); DESH = null; });
  await page.close();
  page = await ctx.newPage();
  await preparar(page);
  const r2 = await page.evaluate(async () => {
    BORRAR_PEND_MIO = {}; var antes = getPending().filter(q => q.id === 'p01').length;
    await borrarPendRetomar(); await new Promise(r => setTimeout(r, 300));
    return { antes: antes, borrados: BORRADOS.slice(), queda: !!borrarPendLeer()['p01'], vista: (findById('p01') || {}).observaciones || null };
  });
  const c2 = await cola(page);
  chk('2 tras recargar, el borrado retomado no sale (ocupado) y la corrección vuelve a la cola', r2.antes === 0 && r2.borrados.join() === 'p01' && c2.join() === 'Subir al segundo piso|1' && !r2.queda, { r2, c2 });

  /* 3: Google no confirma el borrado: con sello vuelve, sin sello no */
  const r3 = await page.evaluate(async () => {
    setPending([]); MODO = 'red'; BORRADOS = []; STATE = [FILA()]; saveMirror();
    setPending([FILA({ observaciones: 'Con sello' })]);
    await realDelete('p01');
    var conSello = getPending().filter(q => q.id === 'p01').map(q => q.observaciones + '|' + q.rev);
    setPending([]); STATE = [FILA()]; delete BORRADO_AQUI.p01;
    setPending([FILA({ observaciones: 'Sin sello', rev: 0 })]);
    await realDelete('p01');
    var sinSello = getPending().filter(q => q.id === 'p01').map(q => q.observaciones);
    return { conSello: conSello, sinSello: sinSello, intentos: BORRADOS.length };
  });
  chk('3 incierto: la corrección CON sello vuelve a la cola; una sin sello no (no puede volver a crear el pedido)',
      r3.conSello.join() === 'Con sello|1' && r3.sinSello.length === 0 && r3.intentos === 4, r3);

  /* 4: con otra versión más nueva en la cola, no se repone la vieja */
  const r4 = await page.evaluate(async () => {
    setPending([]); MODO = 'ocupado'; STATE = [FILA()]; delete BORRADO_AQUI.p01; saveMirror();
    setPending([FILA({ observaciones: 'Vieja' })]);
    borrarConDeshacer('p01');
    setPending(getPending().concat([FILA({ observaciones: 'Más nueva' })]));   // otra pestaña o el formulario la volvió a guardar
    deshCumplir(); await new Promise(r => setTimeout(r, 400));
    return getPending().filter(q => q.id === 'p01').map(q => q.observaciones);
  });
  chk('4 si en la cola ya hay una versión más nueva del pedido, la vieja no se repone encima', r4.join() === 'Más nueva', r4);

  await browser.close();
  console.log('\n' + PASS + ' bien · ' + FAIL + ' mal'); process.exitCode = FAIL ? 1 : 0;
})().catch(e => { console.error(e); process.exitCode = 2; });
