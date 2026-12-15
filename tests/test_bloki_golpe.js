/* 👊 BLOKI GOLPEA LA PANTALLA CON LAS ALERTAS ROJAS (11/12). El dueño: *«los vendedores no leen a Bloki: que se haga gigante y golpee o rompa la
   pantalla para que les presten atención si tienen alertas ROJAS o graves»*.
   Cuida: con algo en ROJO en el «Para hacer» del vendedor, Bloki golpea (grietas, la lista de lo rojo con «Ver» y «Ya lo veo»); sin rojo,
   no; no a Eduardo, ROHO, internos, ni con la contraseña o el rol de logística/Administración/Contabilidad; no dos veces seguidas por lo mismo,
   sí con algo rojo nuevo o pasados 15 minutos; nunca con una ventana abierta ni mientras escribe. Datos inventados.
   Se corre:  node tests/test_bloki_golpe.js */
const { chromium } = require('/opt/node22/lib/node_modules/playwright');
const path = require('path');
let PASS = 0, FAIL = 0;
const chk = (l, c, e) => { c ? PASS++ : FAIL++; console.log((c ? '✓' : '✗'), l, e != null ? ('· ' + (typeof e === 'string' ? e : JSON.stringify(e)).slice(0, 400)) : ''); };

(async () => {
  const browser = await chromium.launch({ executablePath: '/opt/pw-browsers/chromium-1194/chrome-linux/chrome', args: ['--no-sandbox'] });
  const ctx = await browser.newContext({ viewport: { width: 1300, height: 900 }, timezoneId: 'America/La_Paz' });
  await ctx.route(/^https:\/\//, r => r.abort());
  const page = await ctx.newPage();
  const errors = []; page.on('pageerror', e => errors.push(e.message));
  await page.clock.setFixedTime(new Date('2026-12-11T15:00:00-04:00'));
  await page.goto('file://' + path.resolve(process.env.PEDIDOS || path.join(__dirname, '..', 'pedidos.html')), { waitUntil: 'load' });
  await page.waitForTimeout(600);
  const ev = (f, a) => page.evaluate(f, a).catch(e => ({ __err: String((e && e.message) || e).slice(0, 200) }));

  const sinFlag = await ev(() => blokiGolpeActivo());
  const r = await ev(async () => {
    window.BLOKI_GOLPE_PRUEBA = 1; UNLOCKED = false; CONNECTED = true;
    try { localStorage.removeItem(BLOKI_GOLPE_LS); quienRol(''); } catch (e) {}
    apiList = function () { return Promise.resolve({ ok: true, pedidos: JSON.parse(JSON.stringify(STATE)) }); };
    var P = function (id, v, fecha, ent) { return { id: id, oc: '12-' + id, vendedor: v, cliente: 'ANA RIOS ' + id, celular: '70000001', zona: 'Norte', direccion: 'X',
      fecha: fecha, turno: 'AM', ts: Date.now() - 5 * 86400000, saldo: 0, acuenta: 0, pagado: true, metodoPago: '', entregado: !!ent, vehiculo: 'Carry',
      productos: [{ desc: 'COLCHON SOFT', medida: '140x190', cant: 1, precio: 1000, fdoc: 'F', fdocn: '1' + id }] }; };
    var abierto = function () { var b = document.getElementById('bk-golpe'); return !!b && !b.hidden; };
    var tic = function () { BKG.ult = BKG.ult; blokiGolpeTic(); return abierto(); };
    var o = {};
    var mv = document.getElementById('mis-vendedor');
    /* sin nada rojo */
    STATE = [P('101', 'Carola Chavez', '2026-12-14', false)]; saveMirror(); mv.value = 'Carola Chavez';
    o.sinRojo = tic();
    /* algo rojo: pasó su turno sin entregar (ayer) */
    STATE = [P('101', 'Carola Chavez', '2026-12-10', false), P('102', 'Eduardo Añez', '2026-12-10', false)]; saveMirror();
    o.rojos = (blokiGolpeDatos() || { R: [] }).R.map(function (x) { return x.t; });
    o.golpe = tic();
    var b = document.getElementById('bk-golpe');
    o.txt = b ? b.innerText : '';
    o.grietas = b ? b.querySelectorAll('.bkg-grietas path').length : 0;
    o.yo = !!(b && b.querySelector('img.bkg-yo'));
    await new Promise(r => setTimeout(r, 1000));
    o.pum = b && b.classList.contains('pum');
    blokiGolpeCerrar();
    o.cerrado = !abierto();
    o.otraVez = tic();                                   // lo mismo, enseguida: no vuelve a golpear
    BKG.ult = Date.now() - BLOKI_GOLPE_CADA_MS - 1000;    // pasaron 15 min
    var M = blokiGolpeMem(); M.t = BKG.ult; localStorage.setItem(BLOKI_GOLPE_LS, JSON.stringify(M));
    o.a15 = tic(); blokiGolpeCerrar();
    /* algo rojo NUEVO (otro pedido que pasó su turno): golpea aunque no pasaron 15 min */
    STATE.push(P('103', 'Carola Chavez', '2026-12-09', false)); saveMirror();
    o.nuevo = tic();
    /* «Ver» lleva a la cosa y cierra */
    var btn = document.querySelector('#bk-golpe .bkg-it button'); if (btn) btn.click();
    await new Promise(r => setTimeout(r, 400));
    o.ver = !abierto() && asisVista() === 'mis';
    /* a quién NO */
    localStorage.removeItem(BLOKI_GOLPE_LS); BKG.vistos = {}; BKG.ult = 0;
    mv.value = 'Eduardo Añez'; o.edu = tic(); blokiGolpeCerrar();
    mv.value = 'Carola Chavez'; UNLOCKED = true; o.clave = tic(); blokiGolpeCerrar(); UNLOCKED = false;
    quienRol('logistica'); o.log = tic(); blokiGolpeCerrar(); quienRol('');
    /* con una ventana abierta no interrumpe */
    openModal('<div class="modal-h"><h3>Guardando</h3></div><div class="modal-b">x</div>');
    o.modal = tic(); closeModal();
    /* Esc lo cierra */
    o.denuevo = tic();
    document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' }));
    o.esc = !abierto();
    return o;
  });
  chk('0 · en Playwright sin BLOKI_GOLPE_PRUEBA queda apagado', sinFlag === false, sinFlag);
  chk('1 · sin nada rojo en su «Para hacer», Bloki no golpea', r.sinRojo === false, r);
  chk('2 · con algo rojo (pasó su turno sin entregar) golpea', r.golpe === true && (r.rojos || []).some(t => /turno/.test(t)), r.rojos);
  chk('3 · la pantalla se raja (grietas), Bloki gigante y la lista de lo rojo con su nombre', r.grietas >= 10 && r.yo && /Alerta roja, Carola/i.test(r.txt) && /Pasaron su turno/.test(r.txt), r.txt);
  chk('4 · el golpe pasa (la caja con la lista aparece después de la piña)', r.pum === true, r.pum);
  chk('5 · «Ya lo veo» lo cierra y no vuelve a golpear enseguida por lo mismo', r.cerrado && r.otraVez === false, r);
  chk('6 · pasados 15 minutos con lo mismo en rojo, vuelve a golpear', r.a15 === true, r.a15);
  chk('7 · algo rojo NUEVO golpea aunque no pasaron 15 minutos', r.nuevo === true, r.nuevo);
  chk('8 · «Ver» cierra y lleva a Mis pedidos', r.ver === true, r.ver);
  chk('9 · a Eduardo, con la contraseña y a logística no les pega', r.edu === false && r.clave === false && r.log === false, r);
  chk('10 · con una ventana abierta no interrumpe', r.modal === false, r.modal);
  chk('11 · Esc lo cierra', r.denuevo === true && r.esc === true, r);
  const snd = await ev(async () => {
    var o = {};
    try { localStorage.setItem(ASIS_LS_MUDO, '0'); } catch (e) {}
    window.anuncioPuedeSonar = function () { return true; };
    BKG.au = null; BKG.sono = ''; blokiGolpeSonido();
    await new Promise(r => setTimeout(r, 900));
    o.sono = BKG.sono; o.src = BKG.au && BKG.au.src; o.err = BKG.au && BKG.au.error ? BKG.au.error.code : 0; o.dur = BKG.au && BKG.au.duration;
    try { localStorage.setItem(ASIS_LS_MUDO, '1'); } catch (e) {}
    BKG.sono = ''; blokiGolpeSonido(); o.mudo = BKG.sono;
    try { localStorage.setItem(ASIS_LS_MUDO, '0'); } catch (e) {}
    return o;
  });
  chk('12 · suena el «golpe 3» (bloki-golpe.mp3, se carga y dura ~1,6 s)', snd.sono === 'mp3' && /bloki-golpe\.mp3/.test(snd.src || '') && !snd.err && snd.dur > 1.2 && snd.dur < 2, snd);
  chk('13 · con el 🔇 de Bloki no suena', snd.mudo === '', snd.mudo);
  /* 🟠 (15/12, dueño: «por productos que no hay… debería estar como alerta naranja no roja, y gritalo 1 vez en la mañana la primera vez que
     abren el panel, no cada 3 min») */
  const st = await ev(async () => {
    var o = {}, mv = document.getElementById('mis-vendedor');
    var abierto = function () { var b = document.getElementById('bk-golpe'); return !!b && !b.hidden; };
    var tic = function () { blokiGolpeTic(); return abierto(); };
    blokiGolpeCerrar();
    try { localStorage.removeItem(BLOKI_GOLPE_LS); localStorage.removeItem(BLOKI_STOCK_LS); } catch (e) {}
    BKG.vistos = {}; BKG.ult = 0; UNLOCKED = false; quienRol('');
    STATE = [{ id: 's1', oc: '12-201', vendedor: 'Carola Chavez', cliente: 'LUIS PAZ', celular: '70000002', zona: 'Norte', direccion: 'X', maps: 'https://maps.google.com/?q=-17.78,-63.18',
      fecha: '2026-12-15', turno: 'AM', ts: Date.now() - 86400000, saldo: 0, acuenta: 0, pagado: true, metodoPago: '', entregado: false, vehiculo: 'Carry',
      productos: [{ desc: 'COLCHON SOFT', medida: '140x190', cant: 1, precio: 1000, chk: 'no', fdoc: 'F', fdocn: '1201' }] }];
    saveMirror(); mv.value = 'Carola Chavez';
    var H = misHacerDatos('Carola Chavez', STATE), it = H.filter(function (x) { return /no hay/.test(x.t); })[0];
    o.sev = it && it.sev; o.ic = it && it.ic;
    o.primera = tic();
    var b = document.getElementById('bk-golpe'); o.txt = b ? b.innerText : '';
    blokiGolpeCerrar();
    BKG.ult = Date.now() - BLOKI_GOLPE_CADA_MS - 1000; var M = blokiGolpeMem(); M.t = BKG.ult; localStorage.setItem(BLOKI_GOLPE_LS, JSON.stringify(M));
    o.a15 = tic(); blokiGolpeCerrar();
    BKG.vistos = {}; localStorage.removeItem(BLOKI_GOLPE_LS);
    o.otraApertura = tic(); blokiGolpeCerrar();         // como si abriera el panel de nuevo el mismo día
    var mem = JSON.parse(localStorage.getItem(BLOKI_STOCK_LS) || '{}'); mem[normNombre('Carola Chavez')] = '2026-12-14'; localStorage.setItem(BLOKI_STOCK_LS, JSON.stringify(mem));
    o.otroDia = tic(); blokiGolpeCerrar();             // al día siguiente vuelve a decirlo una vez
    o.aviso = avisoMisHtml(STATE);
    return o;
  });
  chk('14 · «Productos que no hay» va en NARANJA en su «Para hacer» (no rojo)', st.sev === 'a' && st.ic === '🟠', st);
  chk('15 · Bloki lo dice la primera vez que abre el panel ese día, sin «Alerta roja»', st.primera === true && /Ojo, Carola/i.test(st.txt) && /una vez por día/.test(st.txt) && !/Alerta roja/.test(st.txt), st.txt);
  chk('16 · no lo vuelve a decir a los 15 minutos ni en otra apertura del mismo día', st.a15 === false && st.otraApertura === false, st);
  chk('17 · al día siguiente lo dice otra vez (una)', st.otroDia === true, st.otroDia);
  chk('18 · el cartel de Mis pedidos de lo que no hay va en naranja', /var\(--amber-lt\)/.test(st.aviso || '') && !/var\(--red-lt\)/.test(st.aviso || ''), (st.aviso || '').slice(0, 200));
  /* 🧾 (15/12, dueño: «lo de factura 2 veces al día») */
  const dc = await ev(async () => {
    var o = {}, mv = document.getElementById('mis-vendedor'), off = 0, T0 = Date.now(), dn = Date.now;
    Date.now = function () { return T0 + off; };
    var abierto = function () { var b = document.getElementById('bk-golpe'); return !!b && !b.hidden; };
    blokiGolpeCerrar();
    try { localStorage.removeItem(BLOKI_GOLPE_LS); localStorage.removeItem(BLOKI_STOCK_LS); localStorage.removeItem(BLOKI_DOC_LS); } catch (e) {}
    BKG.vistos = {}; BKG.ult = 0; UNLOCKED = false; quienRol('');
    STATE = [{ id: 'd1', oc: '12-301', vendedor: 'Carola Chavez', cliente: 'ALVARO PAZ', celular: '70000004', zona: 'Norte', direccion: 'X', maps: 'https://maps.google.com/?q=-17.78,-63.18',
      fecha: '2026-12-10', turno: 'AM', ts: T0 - 6 * 86400000, saldo: 0, acuenta: 0, pagado: true, metodoPago: '', entregado: true, vehiculo: 'Carry',
      productos: [{ desc: 'COLCHON SOFT', medida: '140x190', cant: 1, precio: 1000 }] }];
    saveMirror(); mv.value = 'Carola Chavez';
    var it = misHacerDatos('Carola Chavez', STATE).filter(function (x) { return /factura/.test(x.t); })[0];
    o.sev = it && it.sev;
    var veces = []; for (var m = 0; m <= 11 * 60; m++) { off = m * 60000; blokiGolpeTic(); if (abierto()) { veces.push(m); o.pie = document.getElementById('bk-golpe').innerText; blokiGolpeCerrar(); } }
    o.veces = veces;
    var mem = blokiDocMem(); mem[normNombre('Carola Chavez')].d = '2026-12-14'; localStorage.setItem(BLOKI_DOC_LS, JSON.stringify(mem));
    off += 16 * 60000; blokiGolpeTic(); o.otroDia = abierto(); blokiGolpeCerrar();
    Date.now = dn;
    return o;
  });
  chk('19 · «Anotá la factura» sigue en ROJO en su «Para hacer»', dc.sev === 'r', dc);
  chk('20 · Bloki la golpea DOS veces por día (al abrir y 4 horas después), no cada 15 minutos', JSON.stringify(dc.veces) === '[0,240]' && /2 veces por día/.test(dc.pie || ''), dc.veces);
  chk('21 · al día siguiente vuelve a empezar', dc.otroDia === true, dc.otroDia);
  chk('sin errores en la página', errors.length === 0, errors);
  await browser.close();
  console.log('\n' + PASS + ' bien, ' + FAIL + ' mal');
  process.exit(FAIL ? 1 : 0);
})();
