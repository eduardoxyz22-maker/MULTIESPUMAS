/* ⚖️📎 (12/12) La decisión de una revisión de venta lleva MOTIVO y el punto del instructivo, y Administración puede pedir más pruebas.
   El dueño: *«falta la opción que él puede escribir el motivo… o qué respaldo del instructivo está usando… el vendedor… se abre una ficha y
   él pueda leer el motivo… O si Eduardo solicita más pruebas, lo puedan adjuntar ahí»*. Datos inventados.
   Se corre: node tests/test_crv_motivo.js */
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
  await page.clock.setFixedTime(new Date('2026-12-12T10:00:00-04:00'));
  await page.goto('file://' + path.resolve(process.env.PEDIDOS || path.join(__dirname, '..', 'pedidos.html')), { waitUntil: 'load' });
  await page.waitForTimeout(600);
  const ev = (f, a) => page.evaluate(f, a).catch(e => ({ __err: String((e && e.message) || e).slice(0, 300) }));
  const r = await ev(async () => {
    const esp = ms => new Promise(r => setTimeout(r, ms));
    window.CRD_PRUEBA = 1;
    try { localStorage.removeItem(CRD_LS); } catch (e) {}
    const ahora = Date.now();
    const P = (id, v, crv) => ({ id, oc: '12-' + id, vendedor: v, cliente: 'ANA RIOS ' + id, celular: '70000001', zona: 'Norte', direccion: 'X',
      fecha: '2026-12-15', turno: 'AM', ts: ahora - 5 * 86400000, saldo: 0, acuenta: 0, pagado: true, metodoPago: '', entregado: false, rev: 1,
      productos: [{ desc: 'COLCHON SOFT', medida: '140x190', cant: 1, precio: 1000, crv: crv }] });
    STATE = [P('201', 'Isabel Robledo', { t: ahora - 2 * 86400000, por: 'Carola Chavez', vende: 'Isabel Robledo', fot: ['fA', 'fB'], fotK: ['fA'], req: { o: { t: 'mia' }, d: 1 } })];
    saveMirror();
    /* el servidor de mentira: guarda lo que le mandan y la relectura lo devuelve */
    const guard = [];
    window.refrescarEstadoYa = function () { return Promise.resolve(); };
    window.guardarDurable = function (p) { guard.push(JSON.parse(JSON.stringify(p))); const i = STATE.findIndex(x => x.id === p.id); STATE[i] = JSON.parse(JSON.stringify(p)); return Promise.resolve({ ok: true }); };
    window.subirFoto = function () { return Promise.resolve({ ok: true, fotoId: 'fR' + guard.length + Math.random().toString(36).slice(2, 5) }); };
    window.fotoCronometro = function () { return Promise.resolve('data:image/jpeg;base64,AA'); };
    const o = {};
    UNLOCKED = false; crvDecidirAbrir('201', 'Carola Chavez'); o.sinClave = !document.querySelector('#modal-box .crvd');
    UNLOCKED = true;
    /* 1 · decidir pide motivo y punto del instructivo */
    crvAbrir(); await esp(50);
    const bt = [...document.querySelectorAll('#modal-box .crv-it button')].map(b => b.textContent);
    o.botones = bt;
    [...document.querySelectorAll('#modal-box .crv-it button')].find(b => /Pedir más pruebas/.test(b.textContent)).click(); await esp(50);
    o.ppVentana = document.getElementById('modal-box').innerText;
    o.ppChk = [...document.querySelectorAll('.crvp-a')].map(i => i.value + ':' + i.checked);
    document.getElementById('crvp-ok').click(); await esp(30); o.ppFalta = document.getElementById('crvp-falta').textContent;
    document.querySelectorAll('.crvp-a').forEach(i => { i.checked = true; });
    document.getElementById('crvp-x').value = 'Mandame la captura completa del chat de Kommo con las fechas y la cotización.';
    document.getElementById('crvp-ok').click(); await esp(80);
    o.trasPp = !!document.querySelector('#modal-box .crv-modal');   // vuelve a la lista
    const c1 = crvDe(findById('201')); o.pp = c1.pp;
    /* 2 · la vendedora lo ve en «Para hacer» y en Bloki */
    const mine = v => STATE.filter(p => mismoVendedor(p.vendedor, v));
    const it = v => misHacerDatos(v, mine(v)).filter(x => x.ic === '📎')[0] || null;
    o.carola = it('Carola Chavez'); o.isabel = it('Isabel Robledo'); o.maria = it('Maria Flores');
    showView('mis'); await esp(250); document.getElementById('mis-vendedor').value = 'Carola Chavez';
    try { o.bloki = asisAvisos().filter(a => /^crp\|/.test(a.k || '')).map(a => a.t + ' — ' + a.x); } catch (e) { o.bloki = 'ERR ' + e.message; }
    /* 3 · Carola responde con texto y una captura */
    crpAbrir('201', 'Carola Chavez'); await esp(60);
    o.crpVentana = document.getElementById('modal-box').innerText;
    document.getElementById('crp-ok').click(); await esp(30); o.crpFalta = document.getElementById('crp-falta').textContent;
    await crpFotosElegidas({ target: { files: [{ name: 'a.jpg' }], value: '' } }); await esp(40);
    document.getElementById('crp-x').value = 'Ahí está el chat del 10/11 al 14/11 y la cotización COT-55.';
    document.getElementById('crp-ok').click(); await esp(80);
    const c2 = crvDe(findById('201'));
    o.rsp = c2.pp[0].rsp; o.fotProtegida = c2.fot.indexOf(c2.pp[0].rsp[0].fot[0]) >= 0; o.fotReclamo = crvFotosReclamo(c2);
    o.carolaTras = it('Carola Chavez'); o.isabelTras = it('Isabel Robledo');
    /* 4 · Administración ve «mandaron pruebas» y decide con motivo */
    UNLOCKED = true; crvAbrir(); await esp(50);
    o.listaAdm = document.querySelector('#modal-box .crv-modal').innerText;
    crvResolver('201', 'Carola Chavez'); await esp(40);
    o.decVentana = document.getElementById('modal-box').innerText;
    document.getElementById('crvd-ok').click(); await esp(30); o.decFalta = document.getElementById('crvd-falta').textContent;
    document.querySelector('.crvd-rs input[value="4.4"]').checked = true;
    document.querySelector('.crvd-rs input[value="9A"]').checked = true;
    document.getElementById('crvd-m').value = 'La cotización COT-55 de Carola es del mismo modelo y medida; Isabel solo cobró en tienda.';
    document.getElementById('crvd-ok').click(); await esp(80);
    const c3 = crvDe(findById('201')); o.dec = { r: c3.r, rm: c3.rm, rs: c3.rs, rq: c3.rq };
    o.isabelTras2 = it('Isabel Robledo');   // ya decidido: el pedido de pruebas sin responder deja de pedirse
    /* 5 · las dos leen el motivo */
    o.crdIsabel = (misHacerDatos('Isabel Robledo', mine('Isabel Robledo')).filter(x => x.ic === '⚖️' || x.ic === '✅')[0] || {}).s || '';
    crdAbrir('Carola Chavez'); await esp(60); o.crdVentana = document.getElementById('modal-box').innerText;
    o.ficha = crvFichaHtml(findById('201'));
    closeModal();
    /* 6 · cambiar la decisión guarda la de antes */
    crvResolver('201', 'Isabel Robledo'); await esp(40);
    o.cambioPrecargado = document.querySelectorAll('.crvd-rs input:checked').length;
    document.querySelector('.crvd-rs input[value="9B"]').checked = true;
    document.getElementById('crvd-m').value = 'Revisado de nuevo: Carola solo mandó catálogo, Isabel asesoró y cotizó (Caso B).';
    document.getElementById('crvd-ok').click(); await esp(80);
    const c4 = crvDe(findById('201')); o.rh = c4.rh; o.r4 = c4.r;
    o.guardados = guard.length;
    return o;
  });
  chk('0 · sin la contraseña no se abre la ficha de decidir', r.sinClave === true, r.sinClave);
  chk('1 · la lista de Administración ofrece «Es de …» y «📎 Pedir más pruebas»', (r.botones || []).some(b => /Es de Isabel Robledo/.test(b)) && (r.botones || []).some(b => /Pedir más pruebas/.test(b)), r.botones);
  chk('2 · pedir pruebas: a quién (la que reclamó marcada) y qué hace falta, obligatorio', /Pedir más pruebas/.test(r.ppVentana) && r.ppChk.join() === 'Carola Chavez:true,Isabel Robledo:false' && /qué pruebas necesitás/.test(r.ppFalta), { c: r.ppChk, f: r.ppFalta });
  chk('3 · queda anotado (a las dos) y vuelve a la lista', r.pp && r.pp.length === 1 && r.pp[0].a.join() === 'Carola Chavez,Isabel Robledo' && /captura completa/.test(r.pp[0].x) && r.trasPp, r.pp);
  chk('4 · «Para hacer» de las dos en rojo («Administración te pide más pruebas»); a otra vendedora nada', r.carola && r.carola.sev === 'r' && /más pruebas/.test(r.carola.t) && /captura completa/.test(r.carola.s) && r.isabel && r.maria === null, [r.carola, r.maria]);
  chk('5 · Bloki se lo dice', Array.isArray(r.bloki) && r.bloki.length === 1 && /más pruebas/.test(r.bloki[0]), r.bloki);
  chk('6 · la ficha de respuesta muestra el pedido y el enlace al instructivo, y no deja mandar vacío', /captura completa del chat/.test(r.crpVentana) && /Ver el instructivo completo/.test(r.crpVentana) && /escribí tu respuesta/.test(r.crpFalta), r.crpFalta);
  chk('7 · la respuesta queda con texto y captura; la captura también en crv.fot (la cuida el barrido de fotos) y fuera de las del reclamo', r.rsp && r.rsp.length === 1 && r.rsp[0].v === 'Carola Chavez' && /COT-55/.test(r.rsp[0].x) && r.rsp[0].fot.length === 1 && r.fotProtegida && r.fotReclamo.join() === 'fA,fB', { rsp: r.rsp, rec: r.fotReclamo });
  chk('8 · a Carola ya no le pide; a Isabel (que no respondió) sí', r.carolaTras === null && !!r.isabelTras, [r.carolaTras, !!r.isabelTras]);
  chk('9 · Administración ve «mandaron pruebas», lo que respondió y a quién espera', /mandaron pruebas/.test(r.listaAdm) && /Respondió Carola Chavez/.test(r.listaAdm) && /COT-55/.test(r.listaAdm) && /esperando pruebas de Isabel Robledo/.test(r.listaAdm), r.listaAdm.slice(0, 400));
  chk('10 · decidir pide el motivo y el punto del instructivo', /instructivo/.test(r.decVentana) && /Motivo de la decisión/.test(r.decVentana) && /punto del instructivo/.test(r.decFalta) && /motivo/.test(r.decFalta), r.decFalta);
  chk('11 · la decisión queda con motivo, respaldo y quién', r.dec && r.dec.r === 'Carola Chavez' && /COT-55/.test(r.dec.rm) && r.dec.rs.join() === '4.4,9A' && r.dec.rq, r.dec);
  chk('12 · decidido, el pedido de pruebas sin responder deja de pedirse', r.isabelTras2 === null, r.isabelTras2);
  chk('13 · «Para hacer» de la que cargó dice el motivo; la ventana de «Ya decidieron» muestra motivo y puntos del instructivo', /motivo: «La cotización COT-55/.test(r.crdIsabel) && /Motivo:/.test(r.crdVentana) && /4\.4 Aporte comercial concreto/.test(r.crdVentana) && /Caso A/.test(r.crdVentana) && /Ver la ficha completa/.test(r.crdVentana), r.crdVentana.slice(0, 400));
  chk('14 · la ficha del pedido muestra decisión, motivo, respaldo, enlace y las pruebas', /Decidido: es de Carola Chavez/.test(r.ficha) && /Motivo:/.test(r.ficha) && /Caso A/.test(r.ficha) && /1qrk1PCFMSA4hx3LU1Z7TJI32oUL7iHPQ/.test(r.ficha) && /Respondió Carola Chavez/.test(r.ficha), '');
  chk('15 · cambiar la decisión arranca sin los puntos de la otra y guarda la anterior en el historial', r.cambioPrecargado === 0 && r.r4 === 'Isabel Robledo' && r.rh && r.rh.length === 1 && r.rh[0].r === 'Carola Chavez' && /COT-55/.test(r.rh[0].rm), { pre: r.cambioPrecargado, rh: r.rh });
  chk('sin errores en la página', errors.length === 0 && !r.__err, errors.concat(r.__err || []));
  await browser.close();
  console.log('\n' + PASS + ' bien, ' + FAIL + ' mal');
  process.exit(FAIL ? 1 : 0);
})();
