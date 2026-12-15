/* 💚🛏️ ATC POR MARCA (15/12, dueño: «quiero ver cuántas son de Sueña y cuántas de Heaven en el mes»). La marca es la del PRODUCTO
   (`atciMarcaAtc`, la del informe PDF): la ficha «ATC en el período» lo dice, los botones «De qué marca» cuentan y filtran, y el filtro
   «Marca» de arriba también. Datos inventados.  Se corre:  node tests/test_atc_marca.js */
const { chromium } = require('/opt/node22/lib/node_modules/playwright');
const path = require('path');
let PASS = 0, FAIL = 0;
const chk = (l, c, e) => { c ? PASS++ : FAIL++; console.log((c ? '✓' : '✗'), l, e != null ? ('· ' + (typeof e === 'string' ? e : JSON.stringify(e)).slice(0, 400)) : ''); };
(async () => {
  const browser = await chromium.launch({ executablePath: '/opt/pw-browsers/chromium-1194/chrome-linux/chrome', args: ['--no-sandbox'] });
  const ctx = await browser.newContext({ viewport: { width: 1400, height: 900 }, timezoneId: 'America/La_Paz' });
  await ctx.route(/^https:\/\//, r => r.abort());
  const page = await ctx.newPage(); const errors = []; page.on('pageerror', e => errors.push(e.message));
  await page.clock.setFixedTime(new Date('2026-12-15T11:00:00-04:00'));
  await page.goto('file://' + path.resolve(process.env.PEDIDOS || path.join(__dirname, '..', 'pedidos.html')), { waitUntil: 'load' });
  await page.waitForTimeout(600);
  const r = await page.evaluate(() => {
    CONNECTED = false; UNLOCKED = true;
    var A = function (id, prod, vend, ts) { return { id: id, oc: 'ATC 12-' + id, vendedor: vend, cliente: 'CLI ' + id, celular: '7000000' + id, fecha: '2026-12-21', turno: 'AM', ts: ts,
      productos: [{ desc: prod, medida: '140x190', cant: 1, atc: { mot: 'HUNDIMIENTO', det: 'se hundió en el medio', comp: '2026-01-10', tipo: 'gar' } }] }; };
    var t = Date.parse('2026-12-05T10:00:00-04:00');
    var st = A('02b', 'COLCHON TITANIO ICE', 'Maria Flores', t); st.productos[0].atc.tipo = 'stc';
    STATE = [st, A('01', 'COLCHON TITANIO ICE', 'Isabel Robledo', t), A('02', 'COLCHON ORO ANATOMICO', 'Maria Flores', t), A('03', 'COLCHON SUEÑA SMART', 'Juan Pablo Paredes', t),
             A('04', 'PATAS DE MADERA', 'Eduardo Añez', t), A('05', 'COLCHON TITANIO ICE', 'Isabel Robledo', Date.parse('2026-11-05T10:00:00-04:00'))];
    showView('atc'); document.getElementById('atc-mes').value = '2026-12';
    try { segSet('atc-mode', 'mes'); } catch (e) {}
    renderAtc();
    var tabla = function () { return [].slice.call(document.querySelectorAll('.atc-mx tr')).map(function (tr) { return tr.innerText.replace(/\s+/g, ' ').trim(); }); };
    var o = { t1: tabla(), sub: document.querySelector('#atc-metrics .mc .mc-sub').innerText };
    var bt = document.querySelector('.atc-mx button[data-m="heaven"][data-t="stc"]'); if (bt) bt.click();
    o.heavenStc = atcLista().map(function (p) { return p.oc; }); o.sel = [document.getElementById('atc-marca').value, document.getElementById('atc-tipo').value];
    o.t2 = tabla();
    bt = document.querySelector('.atc-mx button[data-m="heaven"][data-t="stc"]'); if (bt) bt.click();
    o.todas = atcLista().length;
    bt = document.querySelector('.atc-mx button[data-m="suena"][data-t=""]'); if (bt) bt.click();
    o.suena = atcLista().map(function (p) { return p.oc; });
    atcMarcaFiltro('suena', '');
    document.getElementById('atc-marca').value = 'heaven'; document.getElementById('atc-marca').dispatchEvent(new Event('change'));
    o.heaven = atcLista().length; o.val = document.querySelector('#atc-metrics .mc .mc-val').innerText;
    document.getElementById('atc-marca').value = ''; renderAtc();
    return o;
  });
  chk('1 · la tabla dice por marca cuántas son de garantía y cuántas contra costo (solo las del mes)', JSON.stringify(r.t1).toUpperCase() === JSON.stringify(['Marca 🛡️ Garantía 🔧 Contra costo Total', '💚 Heaven 2 1 3', '🛏️ Sueña 1 0 1', '❓ Sin marca 1 0 1', 'Total 4 1 5']).toUpperCase(), r.t1);
  chk('2 · tocar «Heaven · Contra costo» deja solo esa y pone los dos filtros; la tabla sigue mostrando todo', JSON.stringify(r.heavenStc) === '["ATC 12-02b"]' && r.sel.join() === 'heaven,stc' && JSON.stringify(r.t2) === JSON.stringify(r.t1), r);
  chk('3 · tocarlo otra vez lo saca; el total de una marca filtra solo por marca', r.todas === 5 && JSON.stringify(r.suena) === '["ATC 12-03"]', r);
  chk('4 · el filtro «Marca» de arriba también filtra (Heaven: 3) y la ficha no cambia de texto', r.heaven === 3 && r.val === '3' && !/Heaven/.test(r.sub), r);
  chk('sin errores en la página', errors.length === 0, errors);
  await browser.close();
  console.log('\n' + PASS + ' bien · ' + FAIL + ' mal');
  process.exit(FAIL ? 1 : 0);
})();
