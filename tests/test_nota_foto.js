/* 📷🧾 LA FOTO DE LA NOTA DE VENTA, OBLIGATORIA PARA LOS VENDEDORES, Y LA REVISIÓN DE CLAUDE (11/12). El dueño: *«nota de venta obligatorio
   para los vendedores, con imagen cargada, y revisión de IA que está llenada»*.
   Cuida: una venta NUEVA de un vendedor del equipo no se guarda sin la foto de la nota (Eduardo, ROHO, internos, ATC y RPT no la piden; editar
   una venta vieja tampoco); la foto queda en el pedido (`nfot` y la columna de fotos, no como foto de la entrega); Claude la lee y lo que no
   coincide (no es una nota, sin llenar, otro N°, otro total) se pregunta al guardar; sin Claude se guarda igual y queda anotado; mientras Claude
   lee, Guardar espera; con la contraseña de Administración se puede guardar sin la foto, preguntando. «Para guardar» y los pasos dicen lo mismo.
   Datos inventados. `PEDIDOS=<archivo>` corre contra otra página.   Se corre:  node tests/test_nota_foto.js */
const { chromium } = require('/opt/node22/lib/node_modules/playwright');
const path = require('path');
let PASS = 0, FAIL = 0;
const deNota = (L) => L.filter(p => !/REPETIDO/.test(p));   // el «¿pedido repetido?» de siempre (mismo cliente inventado) no es de esto
const chk = (l, c, e) => { c ? PASS++ : FAIL++; console.log((c ? '✓' : '✗'), l, e != null ? ('· ' + (typeof e === 'string' ? e : JSON.stringify(e)).slice(0, 500)) : ''); };

(async () => {
  const browser = await chromium.launch({ executablePath: '/opt/pw-browsers/chromium-1194/chrome-linux/chrome', args: ['--no-sandbox'] });
  const ctx = await browser.newContext({ viewport: { width: 1600, height: 1000 }, timezoneId: 'America/La_Paz' });
  await ctx.route(/^https:\/\//, r => r.abort());
  const page = await ctx.newPage();
  const errors = []; page.on('pageerror', e => errors.push(e.message));
  let DIALOGO = 'aceptar', preguntas = [];
  page.on('dialog', d => { preguntas.push(d.message().slice(0, 300)); return DIALOGO === 'aceptar' ? d.accept() : d.dismiss(); });
  await page.clock.install({ time: new Date('2026-12-11T10:00:00-04:00') });   // viernes
  await page.goto('file://' + path.resolve(process.env.PEDIDOS || path.join(__dirname, '..', 'pedidos.html')), { waitUntil: 'load' });
  await page.clock.runFor(400);
  const ev = (f, a) => page.evaluate(f, a).catch(e => ({ __err: String((e && e.message) || e).slice(0, 200) }));
  const espera = (ms) => ev((ms) => new Promise(r => setTimeout(r, ms)), ms);

  const sinFlag = await ev(() => notaFotoActiva());
  await ev(() => {
    window.NOTA_FOTO_PRUEBA = 1;
    var cf = document.getElementById('conn-form'); if (cf) cf.style.display = 'none';
    CONNECTED = true; UNLOCKED = false;
    window._pl = []; window._saves = 0; window._subidas = 0; window._borradas = []; window._leer = 0;
    apiSave = function (rec) { window._saves++; var g = JSON.parse(JSON.stringify(rec));
      window._pl = window._pl.filter(function (x) { return x.id !== g.id; }).concat([g]); return Promise.resolve({ ok: true, pedido: g }); };
    apiList = function () { return Promise.resolve({ ok: true, pedidos: JSON.parse(JSON.stringify(window._pl)) }); };
    apiBorrarFoto = function (fid) { window._borradas.push(fid); return Promise.resolve({ ok: true }); };
    fotoCronometro = function () { return Promise.resolve('data:image/jpeg;base64,QUJDRA=='); };
    window._subir = function () { return Promise.resolve({ ok: true, fotoId: 'NF' + (++window._subidas) }); };
    subirFoto = function () { return window._subir(); };
    window._leerResp = function () { return Promise.resolve({ ok: true, nota: window._nota }); };
    var _ap = apiPost; apiPost = function (b) { if (b && b.action === 'leerNota') { window._leer++; window._leerMt = b.mt; return window._leerResp(); } return _ap(b); };
    servidorTiene = function (v) { return v === NOTA_SERVIDOR; };
    cruceAntesDeGuardar = function () { return true; };
    window._notaBien = { es_nota_venta: true, legible: true, nota: '1234', cliente: 'ANA RIOS', productos: [{ desc: 'TITANIO LATEX', medida: '160x190', cant: 1, precio: 3000, codigo: '' }], total: 3000 };
    STATE = []; saveMirror();
  });

  const llenar = (o) => ev((o) => {
    o = o || {};
    showView('form'); resetForm();
    if (o.tienda) { try { abrirVentaTienda(); } catch (e) { VENTA_TIENDA = true; try { pintarModoTienda(); } catch (x) {} } }
    document.getElementById('f-fecha').value = '2026-12-14'; segSet('f-turno', 'AM');
    if (o.tipo) { segSet('f-doc-tipo', o.tipo); setDocTipo(); }
    var fv = document.getElementById('f-vendedor'); fv.value = o.vend || 'Carola Chavez'; applyVendedorLite(); fv.dispatchEvent(new Event('change'));
    if (o.tipo === 'RPT') { var s = document.getElementById('f-rpt-suc'); s.value = 'Mia Plaza'; try { sucursalElegida(); } catch (e) {} }
    document.getElementById('f-cliente').value = 'ANA RIOS';
    document.getElementById('f-celular').value = String(70000000 + Math.floor(Math.random() * 9000000));
    document.getElementById('f-zona').value = 'Norte';
    document.getElementById('f-direccion').value = 'CALLE FALSA 1';
    var n = document.getElementById('f-nota'); if (n) n.value = o.nota || '1234';
    if (o.tipo === 'ATC') {
      segSet('f-atc-tipo', 'gar'); document.getElementById('f-atc-motivo').value = 'Hundimiento';
      document.getElementById('f-atc-detalle').value = 'hundido en el medio, no retoma su forma';
      document.getElementById('f-atc-compra').value = '2025-03-10';
      var pz = document.getElementById('f-pz-col'); if (pz) pz.checked = true;
      document.getElementById('f-fecha').value = '2026-12-14';
    }
    var box = document.getElementById('f-productos'); box.innerHTML = '';
    addProdRow('TITANIO LATEX', '160x190', '', 1, ''); box.lastElementChild.querySelector('.prod-precio').value = '3000';
    refreshDelButtons();
    if (!o.tienda && o.tipo !== 'ATC' && o.tipo !== 'RPT') { segSet('f-pagado', 'NO'); document.getElementById('f-saldo').value = '3000'; }
    try { updateMetodoVisibility(); } catch (e) {}
    notaFotoPintar();
  }, o);
  const subir = () => ev(async () => { await notaFotoSubir(new File(['x'], 'nota.jpg', { type: 'image/jpeg' })); await new Promise(r => setTimeout(r, 60)); return { fotos: FORM_NOTA_FOTOS.slice(), html: (document.getElementById('nota-foto-box') || {}).innerText || '' }; });
  const guardar = (ms) => ev(async (ms) => {
    var n0 = window._saves; submitPedido();
    await new Promise(r => setTimeout(r, ms || 450));
    var ult = window._pl[window._pl.length - 1] || null;
    return { guardo: window._saves > n0, toast: (document.getElementById('toast') || {}).textContent || '', ult: ult,
      x0: ult && ult.productos && ult.productos[0], err: !!(document.getElementById('nota-foto-box') || {}).classList && document.getElementById('nota-foto-box').classList.contains('err') };
  }, ms);

  chk('0 · en Playwright sin NOTA_FOTO_PRUEBA queda apagado (las pruebas de siempre guardan ventas sin foto)', sinFlag === false, sinFlag);

  /* 1. sin la foto no se guarda */
  await llenar({});
  const c1 = await ev(() => ({ pide: notaFotoPide(), visible: !document.getElementById('nota-foto-box').hidden, txt: document.getElementById('nota-foto-box').innerText,
    chk: paraGuardarChk().filter(function (c) { return c[0] === 'Foto de la nota'; }), pasos: fxPasosEstado()[0] }));
  chk('1a · una venta nueva de una vendedora pide la foto: la caja se ve con «Subir la foto de la nota»', c1.pide && c1.visible && /Subir la foto de la nota/.test(c1.txt), c1);
  chk('1b · «Para guardar» y los pasos la piden (lo mismo que Guardar)', c1.chk.length === 1 && c1.chk[0][1] === false && c1.pasos === false, c1);
  let g = await guardar();
  chk('1c · sin la foto NO se guarda y la caja queda en rojo, el aviso la nombra', !g.guardo && g.err && /foto de la nota/i.test(g.toast), g.toast);

  /* 2. quién no la pide */
  const noPide = {};
  for (const o of [{ vend: 'Eduardo Añez' }, { vend: 'ROHO' }, { vend: 'ALBA' }, { tipo: 'ATC' }, { tipo: 'RPT' }]) {
    await llenar(o); noPide[o.vend || o.tipo] = await ev(() => notaFotoPide());
  }
  chk('2a · Eduardo, ROHO, los internos, la ATC y la RPT no la piden', Object.values(noPide).every(x => x === false), noPide);
  await llenar({ vend: 'Eduardo Añez' }); g = await guardar();
  chk('2b · la venta de Eduardo se guarda sin foto', g.guardo, g.toast);
  await llenar({ tienda: true });
  const c2t = await ev(() => notaFotoPide());
  chk('2c · la venta de tienda de una vendedora SÍ la pide', c2t === true, c2t);

  /* 3. con la foto y Claude de acuerdo */
  await ev(() => { window._nota = window._notaBien; });
  await llenar({});
  let s = await subir();
  chk('3a · la foto sube y Claude la lee (una vez): «coincide con el pedido»', s.fotos[0] === 'NF' + (await ev(() => window._subidas)) && /coincide/.test(s.html) && (await ev(() => window._leer)) === 1, s);
  const pasos3 = await ev(() => ({ chk: paraGuardarChk().filter(function (c) { return c[0] === 'Foto de la nota'; })[0], p: fxPasosEstado()[0] }));
  chk('3b · con la foto, «Para guardar» la da por lista', pasos3.chk && pasos3.chk[1] === true, pasos3);
  preguntas = [];
  g = await guardar();
  const fid3 = s.fotos[0];
  chk('3c · se guarda sin preguntar nada', g.guardo && deNota(preguntas).length === 0, { t: g.toast, preguntas });
  chk('3d · la foto queda en el pedido (nfot) y en la columna de fotos', g.x0 && JSON.stringify(g.x0.nfot) === JSON.stringify([fid3]) && (g.ult.fotos || []).indexOf(fid3) >= 0, { nfot: g.x0 && g.x0.nfot, fotos: g.ult && g.ult.fotos });
  chk('3e · lo que dijo Claude queda anotado: N° 1234, total 3000, todo bien', g.x0 && g.x0.nfia && g.x0.nfia.ok === true && g.x0.nfia.n === '1234' && g.x0.nfia.t === 3000, g.x0 && g.x0.nfia);
  const ent3 = await ev((id) => { var p = window._pl.filter(function (x) { return x.id === id; })[0]; return fotosEntregaDe(p); }, g.ult.id);
  chk('3f · no cuenta como foto de la ENTREGA', Array.isArray(ent3) && ent3.indexOf(fid3) < 0, ent3);
  const id3 = g.ult.id;

  /* 4. Claude lee otro número: pregunta */
  await ev(() => { window._nota = Object.assign({}, window._notaBien, { nota: '1243' }); });
  await llenar({}); s = await subir();
  chk('4a · debajo de la foto dice «La foto dice nota N° 1243 y escribiste 1234»', /1243 y escribiste 1234/.test(s.html), s.html);
  DIALOGO = 'cancelar'; preguntas = [];
  g = await guardar();
  chk('4b · al guardar pregunta; «Corregir» no guarda', !g.guardo && preguntas.some(p => /1243/.test(p)), { preguntas });
  DIALOGO = 'aceptar'; preguntas = [];
  g = await guardar();
  chk('4c · «Guardar igual» guarda y deja anotado que no coincidía y que se guardó igual', g.guardo && g.x0.nfia && g.x0.nfia.ok === false && (g.x0.nfia.av || []).indexOf('num') >= 0 && g.x0.nfia.g === 1, g.x0 && g.x0.nfia);

  /* 5. no es una nota / sin llenar / otro total */
  await llenar({});
  const probl = await ev(() => {
    var b = window._notaBien, o = {};
    o.noEs = notaFotoProblemas(Object.assign({}, b, { es_nota_venta: false })).map(function (x) { return x.c; });
    o.vacia = notaFotoProblemas({ es_nota_venta: true, legible: true, nota: '1234', cliente: '', productos: [], total: 0 }).map(function (x) { return x.c; });
    o.total = notaFotoProblemas(Object.assign({}, b, { total: 3500 })).map(function (x) { return x.c; });
    o.sinNum = notaFotoProblemas(Object.assign({}, b, { nota: '' })).map(function (x) { return x.c; });
    o.borrosa = notaFotoProblemas(Object.assign({}, b, { legible: false, nota: '' })).map(function (x) { return x.c; });
    o.ceros = notaFotoProblemas(Object.assign({}, b, { nota: '01234' })).length;
    return o;
  });
  await llenar({});
  chk('5a · una foto que no es una nota de venta lo dice (y nada más)', JSON.stringify(probl.noEs) === '["no_es"]', probl.noEs);
  chk('5b · una nota sin llenar (sin cliente, productos ni total) lo dice', probl.vacia.indexOf('vacia') >= 0, probl.vacia);
  chk('5c · el total de la nota distinto de lo que suman los productos lo dice', JSON.stringify(probl.total) === '["total"]', probl.total);
  chk('5d · sin el N° en la foto lo dice; borrosa dice borrosa (no «sin número»)', JSON.stringify(probl.sinNum) === '["sin_num"]' && JSON.stringify(probl.borrosa) === '["borrosa"]', probl);
  chk('5e · «01234» y «1234» son el mismo N°', probl.ceros === 0, probl.ceros);
  await ev(() => { window._nota = { es_nota_venta: false, legible: true, nota: '', cliente: '', productos: [], total: 0 }; });
  await llenar({}); s = await subir();
  DIALOGO = 'cancelar'; preguntas = []; g = await guardar();
  chk('5f · con una foto que no es la nota, al guardar pregunta y «Corregir» no guarda', !g.guardo && preguntas.some(p => /no parece una nota/.test(p)), preguntas);
  DIALOGO = 'aceptar';

  /* 6. Claude no está: se guarda igual */
  await ev(() => { window._leerResp = function () { return Promise.resolve({ ok: false, error: 'tope', tope: 80 }); }; });
  await llenar({}); s = await subir(); preguntas = [];
  g = await guardar();
  chk('6a · sin Claude (tope del día) se ve «No se pudo revisar… se guarda igual»', /No se pudo revisar con Claude/.test(s.html) && /tope/.test(s.html), s.html);
  chk('6b · y se guarda sin preguntar, con el motivo anotado', g.guardo && deNota(preguntas).length === 0 && g.x0.nfia && g.x0.nfia.err === 'tope', g.x0 && g.x0.nfia);
  await ev(() => { window._leerResp = function () { return Promise.reject(new Error('red')); }; });
  await llenar({}); s = await subir(); g = await guardar();
  chk('6c · sin conexión con Claude, igual', g.guardo && g.x0.nfia && g.x0.nfia.err, g.x0 && g.x0.nfia);

  /* 7. Guardar mientras Claude lee: espera y guarda solo cuando contesta */
  await ev(() => { window._leerResp = function () { return new Promise(function (r) { window._soltar = function () { r({ ok: true, nota: window._notaBien }); }; }); }; });
  await llenar({});
  await ev(() => { notaFotoSubir(new File(['x'], 'nota.jpg', { type: 'image/jpeg' })); });
  await espera(80);
  const c7a = await ev(async () => { var n0 = window._saves; submitPedido(); await new Promise(r => setTimeout(r, 400)); return { guardo: window._saves > n0, vuelo: NOTA_FOTO.vuelo, t: (document.getElementById('toast') || {}).textContent || '' }; });
  chk('7a · con Claude leyendo, Guardar espera (no guarda todavía) y lo dice', !c7a.guardo && c7a.vuelo && /revisando/i.test(c7a.t), c7a);
  const c7b = await ev(async () => { var n0 = window._saves; window._soltar(); await new Promise(r => setTimeout(r, 800)); var u = window._pl[window._pl.length - 1]; return { guardo: window._saves > n0, nfia: u && u.productos[0].nfia }; });
  chk('7b · cuando Claude contesta, la venta se guarda sola (una vez) con lo que dijo', c7b.guardo && c7b.nfia && c7b.nfia.ok === true, c7b);
  await ev(() => { NOTA_FOTO_ESPERA_MS = 1000; window._leerResp = function () { return new Promise(function () {}); }; });
  await llenar({});
  await ev(() => { notaFotoSubir(new File(['x'], 'nota.jpg', { type: 'image/jpeg' })); });
  await espera(80);
  const c7c = await ev(async () => { var n0 = window._saves; submitPedido(); await new Promise(r => setTimeout(r, 1800)); var u = window._pl[window._pl.length - 1]; return { guardo: window._saves > n0, nfia: u && u.productos[0].nfia }; });
  chk('7c · si Claude no contesta a tiempo, se guarda igual (la venta nunca queda trabada) y queda «sin_esperar»', c7c.guardo && c7c.nfia && c7c.nfia.err === 'sin_esperar', c7c);
  await ev(() => { NOTA_FOTO_ESPERA_MS = 25000; window._leerResp = function () { return Promise.resolve({ ok: true, nota: window._notaBien }); }; window._nota = window._notaBien; });

  /* 8. la foto todavía subiendo */
  await ev(() => { window._subir = function () { return new Promise(function (r) { window._soltarSubida = function () { r({ ok: true, fotoId: 'NF' + (++window._subidas) }); }; }); }; });
  await llenar({});
  await ev(() => { notaFotoSubir(new File(['x'], 'nota.jpg', { type: 'image/jpeg' })); });
  await espera(60);
  g = await guardar();
  chk('8a · con la foto subiendo, Guardar no guarda y dice que espere', !g.guardo && /Esperá que termine de subir la foto de la nota/.test(g.toast), g.toast);
  await ev(() => { window._soltarSubida(); window._subir = function () { return Promise.resolve({ ok: true, fotoId: 'NF' + (++window._subidas) }); }; });
  await espera(150);

  /* 9. quitar y reset */
  await llenar({}); s = await subir();
  const c9 = await ev(() => { var f = FORM_NOTA_FOTOS[0]; notaFotoQuitar(); return { f: f, queda: FORM_NOTA_FOTOS.length, borradas: window._borradas.slice() }; });
  chk('9a · quitar la foto recién subida la borra de Drive y la saca del formulario', c9.queda === 0 && c9.borradas.indexOf(c9.f) >= 0, c9);
  s = await subir();
  const c9b = await ev(() => { resetForm(); return FORM_NOTA_FOTOS.length; });
  chk('9b · un pedido nuevo empieza sin la foto de antes', c9b === 0, c9b);

  /* 10. editar */
  const c10 = await ev(async (id) => {
    STATE = JSON.parse(JSON.stringify(window._pl)); saveMirror();
    editPedido(id); await new Promise(r => setTimeout(r, 300));
    var o = { pide: notaFotoPide(), fotos: FORM_NOTA_FOTOS.slice() };
    var n0 = window._saves; submitPedido(); await new Promise(r => setTimeout(r, 500));
    var u = window._pl.filter(function (x) { return x.id === id; })[0];
    o.guardo = window._saves > n0; o.nfot = u.productos[0].nfot; o.fotos2 = u.fotos; o.nfia = u.productos[0].nfia;
    return o;
  }, id3);
  chk('10a · editar una venta guardada con la foto la sigue pidiendo (21/12: no se puede sacar) y la guarda con lo que dijo Claude sin volver a subirla', c10.pide && c10.guardo && JSON.stringify(c10.nfot) === JSON.stringify([fid3]) && (c10.fotos2 || []).indexOf(fid3) >= 0 && c10.nfia && c10.nfia.ok === true, c10);
  const c10b = await ev(async () => {
    var viejo = { id: 'viejo1', oc: '11-500', nota: '999', vendedor: 'Carola Chavez', cliente: 'LUIS PAZ', celular: '71111111', zona: 'Norte', direccion: 'X', fecha: '2026-12-15', turno: 'AM',
      ts: Date.now() - 86400000 * 5, saldo: 1000, acuenta: 0, pagado: false, metodoPago: '', productos: [{ desc: 'TITANIO LATEX', medida: '160x190', cant: 1, precio: 1000 }], fotos: [] };
    window._pl.push(viejo); STATE = JSON.parse(JSON.stringify(window._pl)); saveMirror();
    editPedido('viejo1'); await new Promise(r => setTimeout(r, 300));
    var n0 = window._saves; submitPedido(); await new Promise(r => setTimeout(r, 500));
    return { pide: notaFotoPide(), guardo: window._saves > n0 };
  });
  chk('10b · una venta de antes, sin foto, se corrige y guarda sin pedirla', !c10b.pide && c10b.guardo, c10b);

  /* 11. con la contraseña de Administración */
  await ev(() => { UNLOCKED = true; });
  await llenar({});
  DIALOGO = 'cancelar'; preguntas = []; g = await guardar();
  chk('11a · con la contraseña, sin foto pregunta; «Subir la foto» no guarda', !g.guardo && preguntas.some(p => /Falta la foto de la nota/.test(p)), preguntas);
  DIALOGO = 'aceptar'; preguntas = []; g = await guardar();
  chk('11b · «Guardar sin la foto» guarda y queda anotado quién', g.guardo && g.x0.nfia && g.x0.nfia.err === 'sin_foto' && g.x0.nfia.g === 1, g.x0 && g.x0.nfia);
  await ev(() => { UNLOCKED = false; });

  chk('sin errores en la página', errors.length === 0, errors);
  await browser.close();
  console.log('\n' + PASS + ' bien, ' + FAIL + ' mal');
  process.exit(FAIL ? 1 : 0);
})();
