/* 🚚 (01/01/2027) LA REVISIÓN DE LOGÍSTICA DEL 01/01: lo que se arregló.
   1. «Salió» vale por TURNO: con el viaje de la mañana en la calle, lo de la tarde sigue en el depósito (estado, cabecera, día de
      logística, Mis pedidos, historia, Bloki) y «🔴 Sin stock» no se tapa. La salida de la tarde se anota aparte.
   2. «🚚 Salió el camión» no trae tildado lo ✗ no hay ni la devolución de ATC que nadie trajo de la fábrica, y dice por qué.
   3. Los mensajes de WhatsApp y la hoja de ruta dicen si una ATC se recoge o se devuelve.
   4. El filtro «🎧 ATC» muestra las que cuenta su alerta aunque sean de otro mes.
   5. Un pedido que pasa a otro día llega sin el camión ni el chofer del día de antes (no al cambiar solo el turno).
   6. La Lista de carga no manda cargar lo de tienda (protectores, sábanas); el adelanto de la tarde no los espera.
   7-8. Programar la devolución: sin el «✅ Listo» del recojo, sin el cierre del recojo, y la historia no dice «le sacaron el entregado».
   9. La nota: una fecha («15/1 en la tarde») no es una hora.
   10. La nota: la fecha de diciembre/enero se compara con el año que corresponde.
   Datos inventados. Reloj clavado el lunes 04/01/2027 (Bolivia).
   Se corre:  HTTPS_PROXY=http://127.0.0.1:9 node tests/test_rev0101_log.js   (PEDIDOS=<otra página> para ver los rojos) */
const { chromium } = require('/opt/node22/lib/node_modules/playwright');
const path = require('path'), fs = require('fs');
let PASS = 0, FAIL = 0;
const chk = (l, c, e) => { c ? PASS++ : FAIL++; console.log((c ? '✓' : '✗'), l, (e != null && !c) ? ('· ' + (typeof e === 'string' ? e : JSON.stringify(e)).slice(0, 600)) : ''); };
const PEDIDOS = process.env.PEDIDOS || path.resolve(__dirname, '..', 'pedidos.html');
const _src = fs.readFileSync(path.join(__dirname, 'test_stock_rev2_u2_turno.js'), 'utf8');
const PREPARAR = _src.slice(_src.indexOf('function PREPARAR(){'), _src.indexOf('\nconst corre'));

(async () => {
  const browser = await chromium.launch({ executablePath: '/opt/pw-browsers/chromium-1194/chrome-linux/chrome', args: ['--no-sandbox'] });
  const errs = [];
  const nueva = async (hora) => {
    const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 }, timezoneId: 'America/La_Paz' });
    await ctx.route(/^https?:\/\//, r => r.abort());
    await ctx.addInitScript(() => { window.ADM_FICHAS_PRUEBA = 1; window.SALIO_PRUEBA = 1; window.DIA_LOG_PRUEBA = 1; window.ENT_HIST_PRUEBA = 1; window.FH_PRUEBA = 1; });
    const page = await ctx.newPage(); page.on('pageerror', e => errs.push(e.message)); page.on('dialog', d => d.accept());
    await page.clock.setFixedTime(new Date(hora));
    await page.goto('file://' + PEDIDOS, { waitUntil: 'load' }); await page.waitForTimeout(400);
    await page.evaluate('(' + PREPARAR + ')()');
    await page.evaluate(() => {
      UNLOCKED = true;
      window.open = function (u) { window.__abierto = decodeURIComponent(String(u)); return null; };
      copyText = function (t) { window.__copiado = t; };
      apiSave = function (rec) { rec = JSON.parse(JSON.stringify(rec)); rec.rev = (Number(rec.rev) || 0) + 1; var L = window._SRV.pedidos, i = L.findIndex(function (x) { return x.id === rec.id; }); if (i < 0) L.push(rec); else L[i] = rec; return Promise.resolve({ ok: true, pedido: rec }); };
      var tx = window.__toasts = [], t0 = toast; toast = function (t) { tx.push(String(t)); return t0.apply(this, arguments); };
      var V = window.__V = { vehiculo: 'Carry', chofer: 'Omar', saldo: 0, pagado: true };
      window.__P = function (id, f, t, x, o) { return _ped(id, f, t, [_lin('CH1201|TITANIO ICE|160x190', 1, Object.assign({ chk: 'ok' }, x || {}))], Object.assign({ ts: _ts('2026-12-28', '10:00:00') }, V, o || {})); };
      window.__A = function (id, f, t, a, o) { var l = _lin('CH1201|TITANIO ICE|160x190', 1); l.atc = Object.assign({ tipo: 'gar', mot: 'Hundimiento', det: 'hundido en el medio', fcom: '2025-06-10', r_col: 1 }, a || {}); return _ped(id, f, t, [l], Object.assign({ oc: 'ATC 01-' + id.slice(-3), ts: _ts('2026-12-28', '10:00:00') }, V, o || {})); };
      window.__ver = async function (L) {
        await _cargar(L, _stock(function (s) { s.c.u[_K] = 20; }));
        CARGA_CHK = {}; GPS_SALIO = {};
        document.getElementById('admin-lock').style.display = 'none'; document.getElementById('admin-content').style.display = 'block';
        showView('admin'); QUICK_FILTER = '';
        await new Promise(function (z) { setTimeout(z, 250); });   // la lectura que dispara abrir Administración
        renderAdmin();
      };
    });
    return page;
  };
  let p = await nueva('2027-01-04T09:30:00-04:00'), r;

  // ---------- 1. la salida, por turno ----------
  const mirar = () => p.evaluate(() => ({
    am: admFichaEstado(findById('m01')).t, no: admFichaEstado(findById('t01')).t, pm: admFichaEstado(findById('t02')).t,
    viaje: pedidoViajeDatos(findById('t02')).pasos.map(function (x) { return x.lbl; }).join('>'),
    cab: [...document.querySelectorAll('.af-g')].map(function (x) { return x.textContent.replace(/\s+/g, ' '); }).join(' ## '),
    dia: (diaLogDatos().M.find(function (x) { return x.k === 'PM'; }) || {}).s,
    asis: asisLogistica().filter(function (a) { return /^l-cam/.test(a.k); }).map(function (a) { return a.x; }).join(' ')
  }));
  await p.evaluate(async () => { await __ver([__P('m01', '2027-01-04', 'AM'), __P('t01', '2027-01-04', 'PM', { chk: 'no' }), __P('t02', '2027-01-04', 'PM')]); GPS_SALIO[todayStr() + '|Carry'] = '08:50'; renderAdmin(); });
  r = await mirar();
  chk('1a · el GPS lo vio salir a las 8:50: lo de la mañana «Salió», lo de la tarde no', /Salió 08:50/.test(r.am) && !/Salió/.test(r.pm), r);
  chk('1b · el pedido de la tarde sin stock sigue «🔴 Sin stock»', /Sin stock/.test(r.no), r.no);
  await p.evaluate(() => { GPS_SALIO = {}; camionSalioMarcar('Carry', true, { sinPreguntar: true, sinAdelanto: true, sinAviso: true }); renderAdmin(); });
  r = await mirar();
  chk('1c · marcado a mano, igual', /Salió 09:30/.test(r.am) && !/Salió/.test(r.pm) && /Sin stock/.test(r.no), r);
  chk('1d · Mis pedidos: el de la tarde no dice «Salió»', !/Salió/.test(r.viaje), r.viaje);
  chk('1e · la cabecera de la tarde no cuenta ninguno salido', /Mañana[^#]*1 salieron/.test(r.cab) && !/Tarde[^#]*salieron/.test(r.cab), r.cab);
  chk('1f · «El día de logística»: salen a la tarde, 0 de 1', /0 de 1 salieron/.test(r.dia), r.dia);
  chk('1g · Bloki sigue avisando lo que falta cargar para la tarde', /Carry: 0 de \d/.test(r.asis), r.asis);
  // la salida de la tarde se anota aparte
  await p.clock.setFixedTime(new Date('2027-01-04T14:40:00-04:00'));
  await p.evaluate(async () => { salioAbrir('Carry', 'PM'); await salioConfirmar(); closeModal(); renderAdmin(); });
  r = await p.evaluate(() => ({ am: camionSalioTurno(todayStr(), 'Carry', 'AM'), pm: camionSalioTurno(todayStr(), 'Carry', 'PM'), dia: camionSalio(todayStr(), 'Carry'), est: admFichaEstado(findById('t01')).t, ent: findById('t02').entregado, ult: stockCamionSalidas('Carry') })).catch(e => String(e));
  chk('1h · la salida de las 14:40 queda anotada aunque ya estaba la de las 9:30', r.pm === '14:40' && r.am === '09:30' && r.dia === '09:30' && r.ent === true, r);
  chk('1i · y ahora sí lo de la tarde figura «Salió 14:40»; el stock ve las dos salidas', /Salió 14:40/.test(r.est || '') && JSON.stringify(r.ult) === '["09:30","14:40"]', r);
  r = await p.evaluate(() => { CARGA_CHK = {}; GPS_SALIO = {}; var d0 = gpsDiaDe; gpsDiaDe = function () { return { s: '08:50', ul: '14:20', ev: [] }; }; try { return [camionSalioTurno(todayStr(), 'Carry', 'PM'), camionSalioTurno(todayStr(), 'Carry', 'AM'), (CARGA_CHK[cargaChkKey(todayStr(), 'Carry', CARGA_SALIO) + '|14:40'] = 1, camionSalioTurno(todayStr(), 'Carry', 'PM')), camionSalioTurno(todayStr(), 'Carry', 'AM')]; } finally { gpsDiaDe = d0; } }).catch(e => String(e));
  chk('1j · con el GPS, la tarde toma la última salida y la mañana la primera; con la marca de la tarde a mano, también', JSON.stringify(r) === '["14:20","08:50","14:40","08:50"]', r);
  await p.context().close();

  // ---------- 2. lo que no pudo salir no viene tildado ----------
  p = await nueva('2027-01-04T09:30:00-04:00');
  r = await p.evaluate(async () => {
    var d = { rec: '2026-12-28', rturno: 'AM', pdev: '2027-01-04', pturno: 'AM' };
    await __ver([__P('k01', '2027-01-04', 'AM'), __P('n01', '2027-01-04', 'AM', { chk: 'no' }), __P('f01', '2027-01-04', 'AM', { chk: '', enProd: true }),
      __A('at1', '2027-01-04', 'AM', d), __A('at2', '2027-01-04', 'AM', Object.assign({ rf: '2027-01-02' }, d)),
      Object.assign(__P('s01', '2027-01-04', 'AM'), { productos: [_lin('CH1201|TITANIO ICE|160x190', 1, { chk: 'ok' }), _lin('|SABANA|160x190', 1, { chk: 'no' })] })]);
    salioAbrir('Carry', 'AM'); var o = {};
    document.querySelectorAll('.sal-chk').forEach(function (c) { o[c.dataset.id] = [c.checked, c.closest('.sal-r').textContent.replace(/\s+/g, ' ')]; }); return o;
  });
  chk('2a · el ✗ no hay viene SIN tildar y dice por qué', r.n01[0] === false && /⛔ no hay/.test(r.n01[1]), r.n01);
  chk('2b · la devolución que nadie trajo de la fábrica, igual', r.at1[0] === false && /falta traerla de la fábrica/.test(r.at1[1]), r.at1);
  chk('2c · lo demás sigue tildado (también la devolución ya recogida, y una sábana ✗ no frena)', r.k01[0] && r.at2[0] && r.s01[0] && !/⛔/.test(r.s01[1]), r);
  chk('2d · lo que está en producción viene tildado pero lo avisa', r.f01[0] === true && /🏭 en producción/.test(r.f01[1]), r.f01);
  r = await p.evaluate(() => { closeModal(); salioAbrir('', 'AM'); return [...document.querySelectorAll('.sal-chk')].filter(function (c) { return c.checked; }).map(function (c) { return c.dataset.id; }).sort(); });
  chk('2e · en «Todo el turno», la misma regla', JSON.stringify(r) === '["at2","f01","k01","s01"]', r);

  // ---------- 3. recoger o devolver en los mensajes ----------
  r = await p.evaluate(async () => {
    closeModal();
    await __ver([__P('v01', '2027-01-05', 'AM'), __A('ar1', '2027-01-05', 'AM'), __A('ad1', '2027-01-05', 'AM', { rec: '2026-12-28', pdev: '2027-01-05', pturno: 'AM' }),
      __A('hr1', '2027-01-04', 'AM', {}, { entregado: true }), __A('hd1', '2027-01-04', 'AM', { rec: '2026-12-28', pdev: '2027-01-04', pturno: 'AM', ent: '2027-01-04' }, { entregado: true })]);
    var o = { man: envioTexto('manana'), hoy: envioTexto('hoy') };
    RUTA_DIA = 'manana'; renderRuta(); o.ruta = document.getElementById('ruta-body').textContent; rutaWhatsapp(0); o.wa = window.__copiado; return o;
  });
  const dos = t => /🎧 ATC · RECOGER del cliente/.test(t) && /🔁 ATC · DEVOLVER al cliente/.test(t);
  chk('3a · «Pedidos de mañana» dice cuál se recoge y cuál se devuelve', dos(r.man) && (r.man.match(/ATC · /g) || []).length === 2, r.man);
  chk('3b · el cierre del día dice «recogido» y «devuelto»', /🎧 ATC · RECOGIDO del cliente/.test(r.hoy) && /🔁 ATC · DEVUELTO al cliente/.test(r.hoy), r.hoy);
  chk('3c · la hoja de ruta también', dos(r.ruta), r.ruta);
  chk('3d · y el WhatsApp del chofer', dos(r.wa || ''), r.wa);

  // ---------- 4. el filtro ATC con las de otro mes ----------
  r = await p.evaluate(async () => {
    await __ver([__A('b28', '2026-12-28', 'AM'), __A('b29', '2026-12-29', 'AM'), __A('b15', '2026-12-15', 'AM', {}, { entregado: true }), __P('v01', '2027-01-04', 'AM')]);
    segSet('adm-mode', 'mes'); document.getElementById('adm-mes').value = '2027-01'; renderAdmin();
    var chip = function () { return [...document.querySelectorAll('#adm-chips .qchip')].find(function (b) { return b.dataset.k === 'atc'; }); };
    var o = { chip: chip().textContent.replace(/\s+/g, ' ') }; chip().click();
    o.ids = [...document.querySelectorAll('#adm-fichas .af-f')].map(function (x) { return x.dataset.pid; }).sort();
    document.getElementById('adm-search').value = 'B28'; renderAdmin(); o.busca = admFilter().length; document.getElementById('adm-search').value = '';
    setQuick(''); o.todos = admFilter().map(function (x) { return x.id; }); return o;
  });
  chk('4a · el filtro cuenta las 2 que avisa', /ATC 2 🔴 2 por marcar/.test(r.chip), r.chip);
  chk('4b · y al tocarlo las muestra, sin sumar las demás del mes pasado', JSON.stringify(r.ids) === '["b28","b29"]', r.ids);
  chk('4c · con algo en el buscador y sin el filtro, el período sigue mandando', r.busca === 0 && JSON.stringify(r.todos) === '["v01"]', r);

  // ---------- 5. otro día, sin el camión de antes ----------
  r = await p.evaluate(async () => {
    await __ver([__P('v01', '2027-01-04', 'AM'), __P('v02', '2027-01-04', 'AM'), __P('v03', '2027-01-04', 'PM'), __P('v04', '2027-01-04', 'AM', {}, { entregado: true }), __P('w01', '2027-01-06', 'AM', {}, { chofer: 'Ysrael' })]);
    var c = function (id) { var q = findById(id); return q.fecha.slice(5) + '|' + q.turno + '|' + q.vehiculo + '|' + q.chofer; }, o = {};
    window.__toasts.length = 0; reprogramarPedido('v01'); reproSetFecha('2027-01-06'); reproConfirmar(); o.v01 = c('v01'); o.aviso = window.__toasts.join(' ## '); closeModal();
    await reproAplicar(findById('v02'), '2027-01-04', 'PM', true); o.v02 = c('v02');
    await reproAplicar(findById('v03'), '2027-01-04', 'AM', true, { adelanto: 1 }); o.v03 = c('v03');
    await reproAplicar(findById('v04'), '2027-01-02', 'AM', true); o.v04 = c('v04');
    o.srv = window._SRV.pedidos.find(function (x) { return x.id === 'v01'; }).vehiculo; o.ch = camChoferDelDia('Carry', '2027-01-06'); return o;
  });
  chk('5a · reprogramado a otro día: sin camión ni chofer, también en la planilla', r.v01 === '01-06|AM||' && r.srv === '', r);
  chk('5b · y lo avisa', /quedó sin camión/.test(r.aviso), r.aviso);
  chk('5c · el chofer de ese día es el que ya estaba asignado', r.ch === 'Ysrael', r.ch);
  chk('5d · cambiar solo el turno o adelantar la tarde no lo toca', r.v02 === '01-04|PM|Carry|Omar' && r.v03 === '01-04|AM|Carry|Omar', r);
  chk('5e · corregir el día de uno ya entregado tampoco', r.v04 === '01-02|AM|Carry|Omar', r.v04);
  await p.evaluate(async () => { var q = __P('e01', '2027-01-04', 'AM', { precio: 3000 }, { metodoPago: 'QR BISA 3000 @2026-12-28 #101', direccion: 'CALLE 1', nota: '901', cliente: 'CLIENTE UNO', celular: '70012345' }); await __ver([q]); editPedido('e01'); });
  await p.waitForTimeout(250);
  r = await p.evaluate(async () => { window.__toasts.length = 0; var f = document.getElementById('f-fecha'); f.value = '2027-01-06'; f.dispatchEvent(new Event('change')); submitPedido(); await new Promise(function (z) { setTimeout(z, 900); }); var q = window._SRV.pedidos.find(function (x) { return x.id === 'e01'; }); return [q.fecha, q.vehiculo, q.chofer, window.__toasts.join(' ## ')]; });
  chk('5f · cambiado desde ✏️ Editar, igual (y lo dice)', r[0] === '2027-01-06' && r[1] === '' && r[2] === '' && /quedó sin camión/.test(r[3]), r);

  // ---------- 6. la Lista de carga sin lo de tienda ----------
  r = await p.evaluate(async () => {
    closeModal();
    var q = __P('c01', '2027-01-04', 'PM'); q.productos.push(_lin('|SABANA|160x190', 2, { chk: 'ok' }), _lin('|PROTECTOR DE COLCHON|160x190', 1, { chk: 'ok' }));
    var b = __P('c02', '2027-01-04', 'AM', {}, { oc: 'RPT 01-002', cliente: 'Central' }); b.productos = [_lin('|BOLSAS PARA COLCHON|', 5, { chk: 'ok' })];
    await __ver([q, b]); CV_DIA = 'hoy'; var D = cargaVivaDatos(), o = { lin: D.porK.Carry.lineas.map(function (l) { return l.u + ' ' + l.kk; }), tot: D.porK.Carry.total };
    CARGA_DIA = 'hoy'; abrirCarga(); o.html = [...document.querySelectorAll('[data-carga-lugar]')].map(function (x) { return x.textContent; }).join(' '); o.par = document.getElementById('carga-body').textContent; closeCarga();
    CARGA_CHK[cargaChkKey('2027-01-04', 'Carry', 'TITANIO ICE 160x190', '', 'PM')] = 1; o.entero = adelantoCargadoEntero(findById('c01')); return o;
  });
  chk('6a · se carga el colchón y las bolsas de la reposición; sábanas y protector, no', r.tot === 6 && /TITANIO/.test(r.lin.join()) && /BOLSAS/.test(r.lin.join()) && !/SABANA|PROTECTOR/.test(r.lin.join() + r.html), r);
  chk('6b · en la parada del pedido se siguen leyendo', /SABANA/.test(r.par), (r.par || '').slice(0, 400));
  chk('6c · un pedido de la tarde con el colchón tildado va entero (la sábana no lo frena)', r.entero === true, r.entero);

  r = await p.evaluate(async () => {
    var mk = function (id, v) { var q = __P(id, '2027-01-04', 'AM', {}, { vendedor: v, cliente: 'CLIENTE ' + id }); q.productos.push(_lin('|PROTECTOR DE COLCHON|160x190', 4, { chk: 'ok' })); return q; };
    await __ver([mk('y01', 'Eduardo Añez'), mk('y02', 'ROHO'), mk('y03', 'Isabel Robledo')]);
    CV_DIA = 'hoy'; return cargaVivaDatos().porK.Carry.lineas.filter(function (l) { return /PROTECTOR/.test(l.kk); }).map(function (l) { return l.u; });
  });
  chk('6d · lo de un mayorista o de ROHO no pasa por ninguna tienda: sus protectores siguen en la lista', JSON.stringify(r) === '[8]', r);
  await p.clock.setFixedTime(new Date('2027-01-04T10:00:00-04:00'));
  r = await p.evaluate(async () => {
    await __ver([__P('m01', '2027-01-04', 'AM'), __P('t02', '2027-01-04', 'PM')]);
    CARGA_CHK[cargaChkKey('2027-01-04', 'Carry', CARGA_SALIO) + '|09:30'] = 1; CARGA_CHK[cargaChkKey('2027-01-04', 'Carry', cargaProdKey(findById('m01').productos[0]), '', 'AM')] = 1;
    var a = blokiCargar({}).filas[0].m; CARGA_CHK[cargaChkKey('2027-01-04', 'Carry', cargaProdKey(findById('t02').productos[0]), '', 'PM')] = 1;
    return [a, blokiCargar({}).filas[0].m];
  });
  chk('6e · Bloki, con la mañana en la calle: «faltan» lo de la tarde, no «salió 09:30»', /faltan 1/.test(r[0]) && /salió 09:30/.test(r[1]), r);
  /* el Excel de la tarde: la salida de la mañana no prueba que salió lo de la tarde */
  r = await p.evaluate(() => { var v = { hasta: '2027-01-04' }, sv = stockSalioVentana; stockSalioVentana = function () { return true; }; try { var o = Object.keys(existLoteSinCamion(v, '')).map(function (k) { return existLoteSinCamion(v, '')[k]; }); return o; } finally { stockSalioVentana = sv; } });
  chk('6f · al subir el Excel, lo de la tarde que nadie vio salir no cuenta como salido', JSON.stringify(r) === '[1]', r);

  // ---------- 7 y 8. del recojo a la devolución ----------
  r = await p.evaluate(async () => {
    await __ver([__A('at1', '2027-01-04', 'AM', {}, { verificado: true })]);
    await cierreEntAplicar({ ids: ['at1'], antes: { at1: { fecha: '2027-01-04', hoy: true } }, dias: { at1: '2027-01-04' }, quien: 'Ernesto', hoy: '2027-01-04', ts: Date.now(), cam: {} });
    var o = { rec: findById('at1').entregado };
    abrirProgramarDevAtc('at1'); document.getElementById('pdev-fecha').value = '2027-01-11'; guardarProgramarDevAtc('at1');
    await new Promise(function (z) { setTimeout(z, 300); });
    var q = window._SRV.pedidos[0], x = q.productos[0]; o.q = [q.fecha, q.entregado, !!q.verificado, q.vehiculo, q.chofer]; o.eF = x.eF || ''; o.eH = x.eH;
    o.quien = entHistHtml(findById('at1')); o.hist = pedHistHtml(findById('at1')); o.toast = window.__toasts.slice(-1)[0];
    /* cambiar una devolución que ya estaba «Lista» no le saca la marca */
    var w = findById('at1'); w.verificado = true; w.vehiculo = 'Carry'; w.chofer = 'Omar'; abrirProgramarDevAtc('at1'); segSet('pdev-turno', 'PM'); guardarProgramarDevAtc('at1'); w = findById('at1'); o.cam = [w.fecha, w.turno, w.verificado, w.vehiculo];
    w.vehiculo = 'Fotón nuevo'; w.chofer = 'Fernando'; quitarProgramarDevAtc('at1'); w = findById('at1'); o.vuelve = [w.fecha, w.vehiculo, w.chofer, w.entregado, (atcDe(w) || {}).pdev];
    return o;
  });
  chk('7a · al programar la devolución se va el «✅ Listo» del recojo', r.rec === true && r.q[0] === '2027-01-11' && r.q[1] === false && r.q[2] === false, r.q);
  chk('7b · cambiar solo el turno de una devolución ya «Lista» no lo toca (ni el camión)', JSON.stringify(r.cam) === '["2027-01-11","PM",true,"Carry"]', r.cam);
  chk('5g · la devolución programada también queda sin el camión del recojo, y lo dice', r.q[3] === '' && r.q[4] === '' && /quedó sin camión/.test(r.toast), [r.q, r.toast]);
  chk('7c · quitar la devolución: vuelve al recojo con el camión y el chofer que lo recogió', JSON.stringify(r.vuelve) === '["2027-01-04","Carry","Omar",true,""]', r.vuelve);
  chk('8a · la historia dice que pasó a la devolución, no «le sacaron el entregado» desde el cierre', !/Le sacaron/.test(r.quien) && /pasó a la devolución/.test(r.quien) && !/Cierre de entregas/.test(r.quien.split('<li>')[1] || ''), r.quien);
  chk('8b · la Historia del pedido, igual', !/le sacó el ✅/.test(r.hist) && /pasó a la devolución/.test(r.hist), r.hist);
  chk('8c · el registro del cierre del recojo no queda pegado a la devolución', r.eF === '', r.eF);

  // ---------- 9 y 10. la nota ----------
  const N = (obs, f, t) => p.evaluate(([o, f, t]) => { var q = { id: 'x', observaciones: o, fecha: f || '2027-01-15', turno: t || 'PM', productos: [], celular: '' }, n = fichaNota(q); return { h: n.hora, t: n.horaT, f: n.fechaNota, c: fichaContras(q, n) }; }, [obs, f, t]);
  for (const [o, f, t] of [['Entregar el 15/1 en la tarde. Tocar el timbre.'], ['5/1 por la tarde', '2027-01-05'], ['el 04/01 en la tarde', '2027-01-04'], ['15/01/27 en la tarde'], ['30/12 en la mañana', '2026-12-30', 'AM'], ['entrega 15/1 PM'], ['15-1 en la tarde'], ['cel 70012345 15/1 en la tarde']]) {
    r = await N(o, f, t); chk('9 · «' + o + '»: sin hora inventada, con su turno y sin aviso falso', r.h === '' && r.t === (t || 'PM') && !r.c.length, r);
  }
  for (const [o, h] of [['10/11 am', 'a las 11 am'], ['entregar el 15/1 a las 10', 'a las 10'], ['de 10-11 de la mañana', 'entre las 10 y las 11 am'], ['el 15/1 de 3 a 5 pm', 'entre las 3 y las 5 pm'], ['entregar 3/5 de la tarde', 'a las 5 pm'], ['10/11 de la mañana', 'a las 11 am'], ['a las 2:30 de la tarde', 'a las 2:30 pm'], ['colchon de 2 1/2 plazas, a las 4 pm', 'a las 4 pm']]) {
    r = await N(o); chk('9 · «' + o + '» sigue siendo una hora', r.h === h, r);
  }
  r = [await N('el 4/12 de la tarde', '2026-12-10'), await N('4/12 pm', '2026-12-04')];
  chk('9 · «el 4/12 de la tarde» y el día de la entrega con «pm» son fechas', r[0].h === '' && r[1].h === '' && r[1].t === 'PM', r);
  r = [await N('entregar de 10-12 am', '2027-01-15', 'AM'), await N('9/12 hrs', '2027-01-15', 'AM'), await N('horario 11-12', '2027-01-15', 'AM'), await N('entregar el 9/12', '2027-01-15', 'AM')];
  chk('10e · en enero, «10-12» o «9/12» es un horario, no una fecha de diciembre; «el 9/12», sí', !r[0].c.length && !r[1].c.length && !r[2].c.length && /habla del 09\/12/.test(r[3].c.join()), r);
  r = [await N('entregar el 04/01', '2026-12-30', 'AM'), await N('entregar el 30/12', '2027-01-04', 'AM'), await N('entregar el 28/12', '2026-12-30', 'AM'), await N('compró el 04/01/2026', '2026-12-30', 'AM'), await N('entregar el 15/06', '2026-12-30', 'AM')];
  chk('10a · entrega 30/12 con «04/01» en la nota: avisa', /habla del 04\/01/.test(r[0].c.join()), r[0]);
  chk('10b · entrega 04/01 con «30/12»: avisa', /habla del 30\/12/.test(r[1].c.join()), r[1]);
  chk('10c · en el mismo año, como siempre', /habla del 28\/12/.test(r[2].c.join()), r[2]);
  chk('10d · una fecha con su año lejos de la entrega, o a más de 60 días, no avisa', !r[3].c.length && !r[4].c.length, r);

  chk('sin errores de JavaScript', !errs.length, errs);
  await browser.close();
  console.log('\n' + PASS + ' bien · ' + FAIL + ' mal'); process.exit(FAIL ? 1 : 0);
})();
