/* 🙈 (13/12) «¿Quién lo atiende?» SIN NOMBRES para las vendedoras. El dueño: «quita la opción de que los vendedores puedan ver quién lo
   atiende… que les responda si está libre o no está libre, pero que no les diga quién». Administración, logística y la contraseña siguen
   viendo todo. Datos inventados. Se corre: node tests/test_qa_sin_nombres.js */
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
  await page.clock.setFixedTime(new Date('2026-12-13T10:00:00-04:00'));
  await page.goto('file://' + path.resolve(process.env.PEDIDOS || path.join(__dirname, '..', 'pedidos.html')), { waitUntil: 'load' });
  await page.waitForTimeout(600);
  const r = await page.evaluate(() => {
    const ahora = Math.floor(Date.now() / 1000), d = 86400;
    const R = (leads, extra) => Object.assign({ ahora, cuentas: [{ marca: 'heaven', contactos: 1, leads, msgOk: true, tareasOk: true, notasOk: true, usOk: true, etOk: true }] }, extra || {});
    const lead = (o) => Object.assign({ id: '1', cli: 'CLIENTA INVENTADA', t4: '1234', resp: 'Carola Chavez', et: 'Interesado', cerrado: '', creado: ahora - 20 * d, tocado: ahora - 20 * d, pares: [] }, o);
    const casos = {
      otro: R([lead({ par: { ts: ahora - 2 * d, quien: 'Carola Chavez' }, pares: [{ ts: ahora - 2 * d, desde: ahora - 3 * d, quien: 'Carola Chavez' }] })]),
      compro: R([lead({ cerrado: 'ganado', cierre: ahora - 3 * d, tocado: ahora - 3 * d })]),
      libre: R([lead({ par: { ts: ahora - 40 * d, quien: 'Carola Chavez' }, pares: [{ ts: ahora - 40 * d, quien: 'Carola Chavez' }] })]),
      ojo: R([lead({ creado: ahora - 2 * d, tocado: ahora - 2 * d })]),
      tuyo: R([lead({ par: { ts: ahora - 2 * d, quien: 'Isabel Robledo' }, pares: [{ ts: ahora - 2 * d, quien: 'Isabel Robledo' }] })])
    };
    const yo = 'Isabel Robledo', o = {};
    window.QA_VEND_PRUEBA = 1; UNLOCKED = false;
    try { localStorage.removeItem(LS_ADM_DEV); } catch (e) {}
    o.veQuienVend = qaVeQuien();
    try { localStorage.setItem(LS_ADM_DEV, '1'); } catch (e) {}
    try { window.__rolPrev = window.quienRol; window.quienRol = () => 'logistica'; } catch (e) {}
    o.veQuienLog = qaVeQuien();
    try { window.quienRol = window.__rolPrev; localStorage.removeItem(LS_ADM_DEV); } catch (e) {}
    o.vend = {}; Object.keys(casos).forEach(k => { const div = document.createElement('div'); div.innerHTML = qaCartel(qaVeredicto(casos[k], yo), false); o.vend[k] = div.textContent; });
    /* la pestaña entera */
    QA.c8 = '70001234'; QA.nom = ''; QA.busy = false; QA.err = ''; QA.r = casos.otro; qaPintar();
    o.tabVend = (document.getElementById('qa-res') || {}).textContent || ''; o.leadsVend = document.querySelectorAll('#qa-res .qa-lead').length;
    /* con la contraseña, como siempre */
    UNLOCKED = true; o.veQuienAdm = qaVeQuien();
    o.adm = {}; Object.keys(casos).forEach(k => { const div = document.createElement('div'); div.innerHTML = qaCartel(qaVeredicto(casos[k], yo), false); o.adm[k] = div.textContent; });
    qaPintar(); o.tabAdm = (document.getElementById('qa-res') || {}).textContent || ''; o.leadsAdm = document.querySelectorAll('#qa-res .qa-lead').length;
    UNLOCKED = false;
    /* el aviso del formulario del pedido y la pregunta de antes de guardar */
    window.cruceFormQue = () => ({ c8: '70001234', v: 'Isabel Robledo', mk: 'heaven' });
    window.cruceOtros = () => [{ n: 'Carola Chavez', por: 'conv', ts: ahora - 2 * d, ahora }];
    let box = document.getElementById('cruce-form');
    if (!box) { box = document.createElement('div'); box.id = 'cruce-form'; document.body.appendChild(box); }
    CRUCE_F.k = '70001234|' + normNombre('Isabel Robledo'); CRUCE_F.r = casos.otro; box._h = '';
    cruceFormPintar(); o.form = box.textContent;
    UNLOCKED = true; box._h = ''; cruceFormPintar(); o.formAdm = box.textContent; UNLOCKED = false;
    return o;
  });
  const sinNombre = t => !/Carola/.test(t);
  chk('0 · una vendedora no ve quién (sin contraseña ni Administración); con la contraseña, sí', r.veQuienVend === false && r.veQuienAdm === true, [r.veQuienVend, r.veQuienAdm]);
  chk('1 · la atiende otra: «No está libre», sin el nombre', /No está libre: otra asesora lo está atendiendo/.test(r.vend.otro) && sinNombre(r.vend.otro), r.vend.otro);
  chk('2 · ya compró: «No está libre: ya compró», sin el nombre', /No está libre: ya compró/.test(r.vend.compro) && sinNombre(r.vend.compro), r.vend.compro);
  chk('3 · libre: «Libre», sin «la última fue con …»', /^✅Libre/.test(r.vend.libre) && sinNombre(r.vend.libre) && !/La última fue con/.test(r.vend.libre), r.vend.libre);
  chk('4 · el «Ojo» del lead reciente, sin el nombre', /Ojo: tiene un lead reciente de otra asesora/.test(r.vend.ojo) && sinNombre(r.vend.ojo), r.vend.ojo);
  chk('5 · lo suyo sigue diciendo «Lo estás atendiendo vos»', /Lo estás atendiendo vos/.test(r.vend.tuyo), r.vend.tuyo);
  chk('6 · la pestaña no muestra los leads (responsable, quién conversó) y dice que el detalle lo ve Administración', r.leadsVend === 0 && sinNombre(r.tabVend) && /lo ve Administración/.test(r.tabVend), r.tabVend.slice(0, 300));
  chk('7 · con la contraseña, todo como antes: el nombre y los leads', /Lo está atendiendo Carola Chavez/.test(r.adm.otro) && /Ya compró con Carola Chavez/.test(r.adm.compro) && r.leadsAdm >= 1 && /Carola/.test(r.tabAdm), r.adm.otro);
  chk('8 · el aviso del formulario: «puede ser de otra asesora», sin el nombre; con la contraseña, con el nombre', /puede ser de otra asesora/.test(r.form) && sinNombre(r.form) && /puede ser de Carola Chavez/.test(r.formAdm), [r.form, r.formAdm]);
  chk('9 · elegir «Logística» en «¿Quién está usando el panel?» no alcanza: sin la contraseña, sin nombres', r.veQuienLog === false, r.veQuienLog);
  chk('sin errores en la página', errors.length === 0, errors);
  await browser.close();
  console.log('\n' + PASS + ' bien, ' + FAIL + ' mal');
  process.exit(FAIL ? 1 : 0);
})();
