/* ⚖️🤖 (12/12) La pre-decisión de Claude en la PÁGINA: se pide sola (con la contraseña y el servidor ≥ 2026-12-12-a), queda en `crv.ia`,
   se ve solo con la contraseña, «Usar esta pre-decisión» llena la ficha de decidir y Eduardo decide; «faltan pruebas» llena «Pedir más
   pruebas»; evidencia nueva → se vuelve a pedir. Datos inventados. Se corre: node tests/test_crv_ia_pagina.js */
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
  const sinFlag = await ev(() => { UNLOCKED = true; SERVER_VER = '2026-12-12-a'; const r = crvIaActivo(); UNLOCKED = false; return r; });
  const r = await ev(async () => {
    const esp = ms => new Promise(r => setTimeout(r, ms));
    window.CRV_IA_PRUEBA = 1; window.CRD_PRUEBA = 1; SERVER_VER = '2026-12-12-a';
    const ahora = Date.now();
    STATE = [{ id: '401', oc: '12-401', vendedor: 'Isabel Robledo', cliente: 'ANA INVENTADA', celular: '70000001', fecha: '2026-12-15', turno: 'AM', ts: ahora - 2 * 86400000, rev: 1,
      productos: [{ desc: 'COLCHON SOFT', medida: '140x190', cant: 1, precio: 1000, crv: { t: ahora - 86400000, por: 'Carola Chavez', vende: 'Isabel Robledo', fot: ['fA', 'fB'], fotK: ['fA'], req: { o: { t: 'mia' }, d: 1 } } }] }];
    saveMirror();
    window.refrescarEstadoYa = () => Promise.resolve();
    window.guardarDurable = p => { const i = STATE.findIndex(x => x.id === p.id); STATE[i] = JSON.parse(JSON.stringify(p)); return Promise.resolve({ ok: true }); };
    const pedidos = []; let respuesta = 'reclama';
    window.apiPost = function (b) {
      if (b.action !== 'crvPredecir') return Promise.resolve({ ok: true });
      pedidos.push(b.id);
      const c = crvDe(findById(b.id));
      const base = crvIaHuella(c);
      if (respuesta === 'faltan') return Promise.resolve({ ok: true, ia: { t: Date.now(), base, pr: 'faltan_pruebas', r: '', caso: 'I', rs: ['6'], m: 'Las capturas están recortadas.', conf: 'media', pedir: 'la captura COMPLETA del chat del 08/12', pa: 'carga', h: [], nf: 2, kok: 1 } });
      return Promise.resolve({ ok: true, ia: { t: Date.now(), base, pr: 'reclama', r: 'Carola Chavez', caso: 'A', rs: ['4.4', '9A'], m: 'La cotización del 08/12 de Carola es del mismo modelo; Isabel solo cobró.', conf: 'alta', pedir: '', pa: '', h: ['Cotización del 08/12'], nf: 2, kok: 1 } });
    };
    const o = {};
    /* sin contraseña: no se pide ni se ve */
    UNLOCKED = false; crvIaAuto(); await esp(50); o.sinClavePide = pedidos.length;
    /* con contraseña: abrir la lista la pide sola */
    UNLOCKED = true; crvAbrir(); await esp(900);
    o.pedidos1 = pedidos.slice(); o.ia = (crvDe(findById('401')) || {}).ia;
    o.lista = (document.querySelector('#modal-box .crv-modal') || {}).innerText || '';
    o.fichaClave = crvFichaHtml(findById('401'));
    UNLOCKED = false; o.fichaVendedora = crvFichaHtml(findById('401')); UNLOCKED = true;
    /* no se vuelve a pedir si la evidencia es la misma */
    CRV_IA.hechas = {}; crvIaAuto(); await esp(300); o.pedidos2 = pedidos.length;
    /* «Usar esta pre-decisión» llena la ficha */
    crvIaUsar('401'); await esp(80);
    o.radio = (document.querySelector('input[name="crvd-r"]:checked') || {}).value;
    o.checks = [...document.querySelectorAll('.crvd-rs input:checked')].map(i => i.value);
    o.motivo = document.getElementById('crvd-m').value;
    o.fichaDec = document.getElementById('modal-box').innerText;
    document.getElementById('crvd-m').value += ' Además el cliente lo confirmó en tienda con Carola.';
    document.getElementById('crvd-ok').click(); await esp(120);
    const c1 = crvDe(findById('401')); o.dec = { r: c1.r, rm: c1.rm, rs: c1.rs, ri: c1.ri };
    o.listaTras = (document.querySelector('#modal-box .crv-modal') || {}).innerText || '';
    o.fichaTras = crvFichaHtml(findById('401'));
    /* la que cargó ve el motivo, no la caja de Claude */
    UNLOCKED = false; crdAbrir('Isabel Robledo'); await esp(80); o.crd = document.getElementById('modal-box').innerText; closeModal(); UNLOCKED = true;
    /* otro caso: faltan pruebas → «Pedir esas pruebas» llena el pedido */
    respuesta = 'faltan';
    STATE.push({ id: '402', oc: '12-402', vendedor: 'Isabel Robledo', cliente: 'LUIS INVENTADO', celular: '70000002', fecha: '2026-12-15', turno: 'AM', ts: ahora - 86400000, rev: 1,
      productos: [{ desc: 'COLCHON SOFT', medida: '140x190', cant: 1, precio: 1000, crv: { t: ahora - 3600000, por: 'Carola Chavez', vende: 'Isabel Robledo', fot: ['fC'], fotK: [], req: { o: { t: 'mia' }, d: 1 } } }] });
    saveMirror(); CRV_IA.hechas = {};
    crvAbrir(); await esp(900);
    o.lista2 = (document.querySelector('#modal-box .crv-modal') || {}).innerText || '';
    crvPruebasAbrir('402', { ia: 1 }); await esp(60);
    o.ppX = document.getElementById('crvp-x').value; o.ppA = [...document.querySelectorAll('.crvp-a')].map(i => i.value + ':' + i.checked);
    closeModal();
    /* evidencia nueva → la vieja dice «llegó evidencia nueva» y se vuelve a pedir */
    const c2 = crvDe(findById('402')); c2.fot.push('fD'); saveMirror();
    o.vieja = /llegó evidencia nueva/.test(crvIaHtml(findById('402')));
    CRV_IA.hechas = {}; const n0 = pedidos.length; crvIaAuto(); await esp(400); o.repide = pedidos.length - n0;
    return o;
  });
  chk('0 · en Playwright sin CRV_IA_PRUEBA queda apagado', sinFlag === false, sinFlag);
  chk('1 · sin la contraseña no se le pide a Claude', r.sinClavePide === 0, r.sinClavePide);
  chk('2 · con la contraseña, abrir la lista la pide sola y queda guardada en la venta', r.pedidos1.join() === '401' && r.ia && r.ia.pr === 'reclama' && r.ia.r === 'Carola Chavez', r.ia);
  chk('3 · la lista la muestra: quién, caso, confianza, motivo y «Usar esta pre-decisión»', /Pre-decisión de Claude: es de Carola Chavez/.test(r.lista) && /Caso A/.test(r.lista) && /confianza alta/.test(r.lista) && /Usar esta pre-decisión/.test(r.lista) && /decidís vos/.test(r.lista), r.lista.slice(0, 500));
  chk('4 · la ficha del pedido: con la contraseña la muestra, sin ella NO', /Pre-decisión de Claude/.test(r.fichaClave) && !/Pre-decisión de Claude/.test(r.fichaVendedora), '');
  chk('5 · con la misma evidencia no se vuelve a pedir', r.pedidos2 === 1, r.pedidos2);
  chk('6 · «Usar esta pre-decisión» llena quién, los puntos y el motivo (Eduardo lo cambia)', r.radio === 'Carola Chavez' && r.checks.join() === '4.4,9A' && /mismo modelo/.test(r.motivo) && /Pre-decisión de Claude/.test(r.fichaDec), { radio: r.radio, checks: r.checks });
  chk('7 · la decisión la guarda Eduardo, con lo que agregó, y queda anotado que partió de Claude', r.dec.r === 'Carola Chavez' && /confirmó en tienda/.test(r.dec.rm) && r.dec.rs.join() === '4.4,9A' && r.dec.ri === 1, r.dec);
  chk('8 · decidida, la caja de Claude ya no sale en la lista ni en la ficha', !/Pre-decisión de Claude/.test(r.listaTras.split('Ya decididas')[0]) && !/Pre-decisión de Claude/.test(r.fichaTras), '');
  chk('9 · la vendedora ve el motivo de Eduardo, nada de Claude', /confirmó en tienda/.test(r.crd) && !/Claude/.test(r.crd), r.crd.slice(0, 300));
  chk('10 · «faltan pruebas»: la lista lo dice y «Pedir esas pruebas» llena qué y a quién', /con esto no alcanza: faltan pruebas/.test(r.lista2) && /Pedir esas pruebas/.test(r.lista2) && /COMPLETA del chat/.test(r.ppX) && r.ppA.join() === 'Carola Chavez:false,Isabel Robledo:true', { x: r.ppX, a: r.ppA });
  chk('11 · llega evidencia nueva: avisa y se vuelve a pedir sola', r.vieja && r.repide === 1, { v: r.vieja, n: r.repide });
  chk('sin errores en la página', errors.length === 0 && !r.__err, errors.concat(r.__err || []));
  await browser.close();
  console.log('\n' + PASS + ' bien, ' + FAIL + ' mal');
  process.exit(FAIL ? 1 : 0);
})();
