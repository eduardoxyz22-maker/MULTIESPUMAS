/* 🤝 (23/12/2026; dueño: «en el panel facturado no coincide con el dashboard y habíamos quedado que debe coincidir») Los cierres y montos del
   dashboard son los del panel de pedidos. Datos INVENTADOS. Cuida: ventas_panel.py (lo horneado) y ventas-panel.js (lo que se pide al abrir)
   hacen LO MISMO; los totales = los del panel; los canales suman; el mes anterior a esta altura; «Juan Pablo» = «Juan Pablo Paredes»; aplicarlo
   dos veces no suma dos veces; sin respuesta no se toca nada. Se corre: node tests/test_ventas_panel.js */
const path = require('path'), { spawnSync } = require('child_process'), R = path.resolve(__dirname, '..');
global.window = global; const V = require(R + '/ventas-panel.js');
let ok = 0, mal = 0; const chk = (t, c, e) => { c ? ok++ : mal++; console.log(c ? '✓' : '✗', t, c ? '' : JSON.stringify(e).slice(0, 500)); };
const o = (v, g, c, bs, p, pbs, w, wm, sc, sbs) => ({ v, g, c, bs, p, pbs, w, wm, sc, sbs });
const T = { ok: true, ym: '2026-12', hora: '23/12 16:20', a: { '2026-12': { '111': { 'juan pablo paredes': [2, 900.5] }, '999912345678': { 'ana sol': [1, 50] }, '222': { 'otra marca': [9, 9] } } }, m: {
  '2026-12': { 'juan pablo paredes': o('Juan Pablo Paredes', 'suena', 4, 4000.5, 1, 300, [1, 1, 2, 0, 0], [1000, 1000, 2000.5, 0, 0], 4, 4000.5), 'ana sol': o('Ana Sol', 'suena', 2, 500, 0, 0, [2, 0, 0, 0, 0], [500, 0, 0, 0, 0], 2, 500),
    'otra marca': o('Otra Marca', 'heaven', 50, 99999, 0, 0, [50, 0, 0, 0, 0], [99999, 0, 0, 0, 0], 50, 99999) },
  '2026-11': { 'juan pablo paredes': o('Juan Pablo Paredes', 'suena', 10, 10000, 0, 0, [2, 2, 2, 2, 2], [2000, 2000, 2000, 2000, 2000], 7, 7000) } } };
const v = (name, leads, c) => ({ name, suc: 'X', leads, cierres: c, conv: 9, ticket: 1, value: c * 1000, pipeline: c * 1000, metaCierres: 5, panel: { c: 3 }, prev: { leads: 90, cierres: 1, value: 1, ticket: 1 }, weekly: { c: [c, 0, 0, 0, 0], m: [0, 0, 0, 0, 0] }, weeklyPrev: { c: [0, 0, 0, 0, 0], m: [0, 0, 0, 0, 0] } });
const PD = () => ({ ym: '2026-12', team: [v('Ana Sol - Centro'.split(' - ')[0], 200, 1), v('Juan Pablo', 100, 2), v('Cuenta General', 30, 1)], global: { leads: 330, cierres: 4, cerrado: 4000, pipeline: 4000, ticket: 1000 },
  panelSinFicha: { c: 3 }, nav: [{ id: 'alertas', badge: '9' }], alerts: [{ t: 'Conversión 0% — la más baja del equipo', who: 'x' }, { t: '2 venta(s) que pueden estar contadas dos veces (Bs 1)' }, { t: 'Backlog' }],
  channels: [{ name: 'Facebook', cierres: 2, pipeline: 2000, byV: [{ name: 'Juan Pablo', cierres: 2 }] }, { name: 'Venta sin ficha en Kommo', panel: true, carry: true, cierres: 3, pipeline: 5, byV: [] }],
  anuncios: { nom: { '111': 'Aviso Uno' }, ventas: 4, bs: 4000, sin: { leads: 5, ventas: 4, bs: 4000 }, items: [{ name: 'Aviso Uno', ads: 1, leads: 40, ventas: 0, bs: 0, conv: 0, byV: [{ name: 'Juan Pablo', leads: 40, ventas: 0 }] }] },
  history: [{ y: 2026, m: 7, label: 'Jul 26', leads: 10, cierres: 7, cerrado: 7, ticket: 1, conv: 1, team: {} }, { y: 2026, m: 11, label: 'Nov 26', leads: 300, cierres: 1, cerrado: 1, ticket: 1, conv: 1, team: { 'Juan Pablo': { leads: 90, cierres: 1, value: 1, ticket: 1, conv: 1 } } },
    { y: 2026, m: 12, label: 'Dic 26', now: true, leads: 330, cierres: 4, cerrado: 4000, ticket: 1, conv: 1, team: {}, prevSd: { leads: 200, cierres: 0, cerrado: 0, conv: 0 } }],
  wsp: '*📊 X*\n\n*Mes de Diciembre:* 330 leads · 4 cierres (1.2%) · Bs 4.000 cerrado · pipeline Bs 4.000\n_Mes anterior (Nov 26): 1 cierres · Bs 1 cerrado_\n\n*🏆 Ranking de cierres*\n🥇 Z\n\n*⚠️ Focos*\n\n*🎯 Meta del mes:* 9 cierres — faltan 5. ¡Vamos!' });
const d = PD(); chk('aplica', V.aplicar(d, T, 'suena') === true);
const JP = d.team.find(t => t.name === 'Juan Pablo'), A = d.team.find(t => t.name === 'Ana Sol'), G = d.global;
chk('⚠️ los totales son los del panel (y solo de esta marca)', G.cierres === 6 && G.cerrado === 4500.5 && G.pipeline === 4800.5 && G.ticket === 750, G);
chk('⚠️ por vendedor, con el nombre corto de Kommo', JP.cierres === 4 && JP.value === 4000.5 && JP.pipeline === 4300.5 && JP.conv === 4 && A.cierres === 2 && A.conv === 1, [JP, A]);
chk('una cuenta de Kommo sin ventas en el panel queda en 0: la suma da', d.team.reduce((s, t) => s + t.cierres, 0) === 6 && d.team[0].name === 'Juan Pablo', d.team.map(t => t.cierres));
chk('el mes anterior, a esta altura y entero', JP.prev.cierres === 7 && JP.prev.value === 7000 && JP.prev.cierresFull === 10 && JP.weekly.c[2] === 2, JP.prev);
chk('⚠️ los canales suman los cierres del mes', d.channels.length === 2 && d.channels.reduce((s, c) => s + c.cierres, 0) === 6 && d.channels[1].cierres === 4 && d.channels[1].pipeline === 2500.5 && d.channels[1].byV.length === 2, d.channels);
chk('la alerta de conversión se rehace y la de «dos veces» se va', d.alerts.length === 2 && /Conversión 0% /.test(d.alerts[0].t) && d.alerts[0].who === 'Cuenta General' && d.nav[0].badge === '2' && !d.panelSinFicha, d.alerts);
chk('los anuncios: lo vendido del panel, con su nombre', d.anuncios.ventas === 7 && d.anuncios.bs === 4800.5 && d.anuncios.items[0].name === 'Aviso Uno' && d.anuncios.items[0].ventas === 2 && d.anuncios.items[0].conv === 5 && d.anuncios.items[1].name === 'Anuncio nuevo …12345678' && d.anuncios.sin.ventas === 4 && d.anuncios.sin.bs === 3850, d.anuncios);
chk('la evolución usa el panel desde que hay panel', d.history[0].cierres === 7 && d.history[1].cierres === 10 && d.history[1].team['Juan Pablo'].value === 10000 && d.history[2].cerrado === 4500.5 && d.history[2].prevSd.cierres === 7, d.history);
V.wsp(d); chk('el resumen de WhatsApp, con los números de ahora', /330 leads · 6 cierres \(1\.8%\) · Bs 4\.501 cerrado · pipeline Bs 4\.801/.test(d.wsp) && /🥇 Juan \(X\): 4 cierres · Bs 4\.001/.test(d.wsp) && /Nov 26\): 10 cierres · Bs 10\.000/.test(d.wsp) && /\* 15 cierres — faltan 9/.test(d.wsp) && /Focos/.test(d.wsp), d.wsp);
const una = PD(), dos = PD(); V.aplicar(una, T, 'suena'); V.aplicar(dos, T, 'suena'); V.aplicar(dos, T, 'suena'); chk('⚠️ dos veces = una vez', JSON.stringify(una) === JSON.stringify(dos));
const s0 = PD(); chk('sin respuesta o sin ese mes: no se toca nada', V.aplicar(s0, null, 'suena') === false && V.aplicar(s0, { m: {} }, 'suena') === false && JSON.stringify(s0) === JSON.stringify(PD()));
const py = spawnSync('python3', ['-B', '-c', 'import sys,json;sys.path.insert(0,sys.argv[1]);import ventas_panel as v;d,T=json.load(sys.stdin);v.aplicar(d,T,"suena");print(json.dumps(d))', R], { input: JSON.stringify([PD(), T]), encoding: 'utf8' });
const igual = (a, b) => typeof a === 'number' && typeof b === 'number' ? Math.abs(a - b) < 0.006 : (a && b && typeof a === 'object' ? Object.keys(a).length === Object.keys(b).length && Object.keys(a).every(k => igual(a[k], b[k])) : a === b);
chk('⚠️ Python y JavaScript dan lo mismo', !py.status && igual(una, JSON.parse(py.stdout || '{}')), py.stderr || JSON.parse(py.stdout));
console.log('\n' + ok + ' bien · ' + mal + ' mal'); process.exit(mal ? 1 : 0);
