/* 📦 (08/12, dueño: «no nos podemos comprometer en entregar una fecha que ellos piden si nosotros no tenemos el stock… salvo que yo te dé la
   orden de que fuerces un día, debes meter según la disponibilidad del camión y la disponibilidad de stock»)
   El primer día en que cada pedido que llega por correo PUEDE entregarse según el stock, con la MISMA cuenta del cuadrito del formulario de
   las vendedoras (`saldoVeredictoFila`: lo libre en PTF + Banzer + Moreno por fecha de entrega, lo que ya viene de fábrica, y si no hay,
   el plazo de producción: 48 h normal, `espDiasProduccion` para la medida especial). Solo lee: abre la página publicada SIN red (no guarda
   nada), le da la planilla que ya leyó `cargar_pedidos.py` y le pregunta, pedido por pedido y en el orden del archivo. Cada pedido mirado
   se agrega a la lista con su día, así el siguiente no cuenta dos veces el mismo stock.
   Uso: node stock_fecha.js <pagina.html> <planilla.json> <pedidos.json>  → imprime JSON {"<clave>": {"desde": "AAAA-MM-DD", "det": [...]}}
   (sin datos de clientes: solo productos, cantidades, tipo y día). */
const fs = require('fs');
let pw; try { pw = require('playwright'); } catch (e) { pw = require('/opt/node22/lib/node_modules/playwright'); }
(async () => {
  const [pagina, planilla, pedidos] = process.argv.slice(2);
  const exe = process.env.CHROME_PATH || (fs.existsSync('/opt/pw-browsers/chromium-1194/chrome-linux/chrome') ? '/opt/pw-browsers/chromium-1194/chrome-linux/chrome' : undefined);
  const b = await pw.chromium.launch(Object.assign({ args: ['--no-sandbox'] }, exe ? { executablePath: exe } : {}));
  const ctx = await b.newContext({ timezoneId: 'America/La_Paz' });
  await ctx.route(/^https?:\/\//, r => r.abort());          // sin red: no lee ni guarda nada afuera
  const page = await ctx.newPage();
  await page.goto('file://' + require('path').resolve(pagina), { waitUntil: 'load' });
  await page.waitForTimeout(500);
  const L = JSON.parse(fs.readFileSync(planilla, 'utf8')), D = JSON.parse(fs.readFileSync(pedidos, 'utf8'));
  const r = await page.evaluate(async ({ L, D }) => {
    CONNECTED = true; try { localStorage.removeItem(LS_PEND); } catch (e) {}
    CARGA_GEN++; CARGA_ESTADO = 'ok'; try { clearTimeout(CARGA_TIMER); clearInterval(CARGA_TIC); } catch (e) {}
    if (typeof AUTO_TIMER !== 'undefined' && AUTO_TIMER) clearInterval(AUTO_TIMER);
    apiList = function () { return Promise.resolve({ ok: true, pedidos: JSON.parse(JSON.stringify(L)) }); };
    apiSave = function () { return Promise.reject(new Error('solo lectura')); };
    apiPost = function () { return Promise.reject(new Error('solo lectura')); };
    await refrescarEstado();
    /* Sin el stock leído o sin ningún Excel de almacén, la revisión NO vale: el cargador no carga nada (no a ciegas). */
    if (!STOCK_CARGADO || !(L || []).some(function (p) { return p && p.id === '__stock__'; })) return { _error: 'la planilla no trae el stock' };
    if (typeof stockHayAlgunExcel === 'function' && !stockHayAlgunExcel()) return { _error: 'no hay ningún Excel de almacén cargado' };
    var out = {}, hoy = todayStr();
    D.forEach(function (d, i) {
      var clave = String(d._i != null ? d._i : (d.clave || ('#' + i))),   // (24/12, Jarvis K37) el lugar del pedido en el archivo: dos clientes pueden tener el mismo número
         fecha = String(d.fecha || hoy);
      if (fecha < hoy) fecha = hoy;   // una fecha pasada aparta desde hoy (el cargador la pasa a un día que viene)
      var p = { id: 'stockfecha-' + i, fecha: fecha, turno: d.turno || 'AM', oc: '99-999', vendedor: 'Eduardo Añez', cliente: String(d.cliente || ''),
        entregado: false, estado: '', ts: Date.now(),
        productos: (d.productos || []).map(function (x) { return { desc: String(x.desc || ''), medida: String(x.medida || ''), codigo: String(x.codigo || '').toUpperCase(),
          cant: Number(x.cant) || 1, precio: Number(x.precio) || 0 }; }) };
      var por = {}, det = [], desde = '';
      p.productos.forEach(function (x) {
        if (!x || esProdDeTienda(x) || !(Number(x.cant) > 0)) return;
        try {
          var xx = saldoMedidaGuardada(x), inf = stockInfo(xx);
          var fl = saldoClasificar({ x: xx, k: inf.k, cat: !!inf.cat, completo: true }, null, true);
          if (!por[fl.g]) por[fl.g] = { f: fl, total: 0, nom: saldoNombre(xx) };
          por[fl.g].total += Number(x.cant) || 0;
        } catch (e) { det.push({ nom: String(x.desc || '') + ' ' + String(x.medida || ''), tipo: 'error', desde: '' }); }
      });
      Object.keys(por).forEach(function (g) {
        var o = por[g], v; o.f.total = o.total;
        try { v = saldoVeredictoFila(o.f, '', fecha); } catch (e) { v = null; }
        var t = v ? v.tipo : 'error', dd = (v && v.desde) || '';
        /* Sin día con cupo en la ventana (`sinCupo`): vale el día que permite el STOCK (`minimo`); el cupo lo busca después el cargador. */
        if (!dd && v && v.sinCupo && v.minimo) dd = v.minimo;
        if (v && v.desconocido) t = 'desconocido';
        det.push({ nom: o.nom, cant: o.total, tipo: t, desde: dd, libres: v && v.libres != null ? v.libres : null });
        if (dd && dd > desde) desde = dd;
      });
      out[clave] = { desde: desde, det: det };
      /* El pedido queda en la lista con su día: el siguiente del archivo ya no cuenta ese stock. */
      p.fecha = (desde && desde > fecha) ? desde : fecha;
      STATE.push(p); try { STATE_GEN++; } catch (e) {} try { SALDO_GEN++; } catch (e) {} SALDO_CACHE = null;
    });
    return out;
  }, { L, D });
  if (r && r._error) { console.error('stock_fecha: ' + r._error); await b.close(); process.exit(1); }
  console.log(JSON.stringify(r));
  await b.close();
})().catch(e => { console.error('stock_fecha: ' + (e && e.message || e)); process.exit(1); });
