/* 🔐 (09/12) Un «clave» suelto con una clave GUARDADA no pide la clave: se confirma con otra consulta a los 4 s.
     1. el servidor dice `clave` UNA vez y después acepta → no sale la ventana ni el aviso rojo;
     2. el servidor dice `clave` siempre (la clave guardada de verdad no es) → sale la ventana para ponerla;
     3. el aparato SIN clave y el servidor pidiéndola → la ventana sale como siempre, sin esperar.
   Se corre:  node tests/test_clave_confirmar.js   (desde la raíz del repo; HTTPS_PROXY como en correr.sh) */
const path = require('path');
const { chromium } = require('playwright');
const PEDIDOS = process.env.PEDIDOS || path.resolve('pedidos.html');
let PASS = 0, FAIL = 0;
const chk = (l, c, e) => { c ? PASS++ : FAIL++; console.log((c ? '✓' : '✗'), l, e != null ? ('· ' + JSON.stringify(e).slice(0, 300)) : ''); };
(async () => {
  const b = await chromium.launch();
  async function caso(guardada, malas) {
    const ctx = await b.newContext({ viewport: { width: 1280, height: 900 } });
    let n = 0; const acciones = [];
    await ctx.route(/^https:\/\/script\.google(usercontent)?\.com\//, r => {
      let j = {}; try { j = JSON.parse(r.request().postData() || '{}'); } catch (e) {}
      acciones.push(j.action);
      const mala = (j.key !== 'la-buena') || (n++ < malas);
      const res = mala ? { ok: false, error: 'clave', version: '2026-12-08-e' }
                       : { ok: true, version: '2026-12-08-e', ahora: Date.now(), auth: 'clave', pedidos: [], get: {} };
      r.fulfill({ status: 200, contentType: 'application/json', headers: { 'access-control-allow-origin': '*' }, body: JSON.stringify(res) });
    });
    await ctx.route(/^https:\/\/(?!script\.google)/, r => r.abort());
    const p = await ctx.newPage();
    const dialogos = [];
    p.on('dialog', d => { dialogos.push(d.message()); d.dismiss(); });
    await p.addInitScript(() => { window.CLAVE_AUTO_PRUEBA = 1; });
    if (guardada) await p.addInitScript(k => { try { localStorage.setItem('ME_CLAVE_EQUIPO_V1', k); } catch (e) {} }, guardada);
    await p.goto('file://' + PEDIDOS);
    await p.waitForTimeout(7500);
    const st = await p.evaluate(() => ({ rech: CLAVE_RECHAZADA, aviso: (document.getElementById('conn-form') || {}).innerText || '' }));
    await ctx.close();
    return { dialogos, acciones, st };
  }
  const a = await caso('la-buena', 1);
  chk('1. un «clave» suelto con la clave buena guardada: NO pide la clave', a.dialogos.length === 0, a.dialogos);
  chk('1. probó de nuevo con una consulta liviana', a.acciones.includes('getlog'), a.acciones);
  chk('1. y quedó conectado (sin «clave rechazada»)', a.st.rech === false, a.st);
  const c = await caso('otra-vieja', 0);
  chk('2. la clave guardada de verdad no es: pide la clave', c.dialogos.length >= 1 && c.dialogos.some(m => /[Cc]lave/.test(m)), c.dialogos);
  const d = await caso('', 0);
  chk('3. sin clave guardada: pide la clave como siempre', d.dialogos.length >= 1, d.dialogos);
  chk('3. sin clave no hace la prueba de más', !d.acciones.includes('getlog'), d.acciones);
  {
    /* 4. un GUARDADO cae justo en el «clave» suelto: queda en la cola, no sale la ventana y entra solo después */
    const ctx = await b.newContext({ viewport: { width: 1280, height: 900 } });
    let malaUna = false; const guardados = [];
    await ctx.route(/^https:\/\/script\.google(usercontent)?\.com\//, r => {
      let j = {}; try { j = JSON.parse(r.request().postData() || '{}'); } catch (e) {}
      let res;
      if (j.action === 'save' && !malaUna) { malaUna = true; res = { ok: false, error: 'clave', version: '2026-12-08-e' }; }
      else if (j.action === 'save') { guardados.push(j.pedido && j.pedido.id); res = { ok: true, version: '2026-12-08-e', pedido: Object.assign({}, j.pedido, { rev: Date.now() }) }; }
      else res = { ok: true, version: '2026-12-08-e', ahora: Date.now(), auth: 'clave', pedidos: [], get: {} };
      r.fulfill({ status: 200, contentType: 'application/json', headers: { 'access-control-allow-origin': '*' }, body: JSON.stringify(res) });
    });
    await ctx.route(/^https:\/\/(?!script\.google)/, r => r.abort());
    const p = await ctx.newPage();
    const dialogos = []; p.on('dialog', d => { dialogos.push(d.message()); d.dismiss(); });
    await p.addInitScript(() => { window.CLAVE_AUTO_PRUEBA = 1; try { localStorage.setItem('ME_CLAVE_EQUIPO_V1', 'la-buena'); } catch (e) {} });
    await p.goto('file://' + PEDIDOS);
    await p.waitForTimeout(2500);
    await p.evaluate(() => { const rec = { id: 'zz-prueba-1', oc: '12-999', cliente: 'CLIENTE DE PRUEBA', vendedor: 'Isabel Robledo', fecha: '', turno: '', productos: [{ desc: 'X', cant: 1 }] };
      return apiSave(rec).catch(() => { queuePending(rec); }); });
    await p.waitForTimeout(6000);
    await p.evaluate(() => flushPending().catch(() => null));
    await p.waitForTimeout(1500);
    const cola = await p.evaluate(() => getPending().length);
    chk('4. el guardado que cayó en el «clave» suelto no abre la ventana', dialogos.length === 0, dialogos);
    chk('4. y entra solo después (cola vacía, llegó al servidor)', cola === 0 && guardados.includes('zz-prueba-1'), { cola, guardados });
    await ctx.close();
  }
  await b.close();
  console.log(`\n${PASS} bien, ${FAIL} mal`);
  process.exit(FAIL ? 1 : 0);
})();
