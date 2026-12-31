/* 📌 (2026-12-15-b, dueño 15/12) El efectivo de noviembre que sigue sin retiro va APARTE en el aviso del bot («a ver con Contabilidad»): no
   suma al «sin recoger», no lleva ⚠️ y no esconde lo nuevo de la misma persona. Datos SINTÉTICOS. Se corre: node tests/test_efe_aparte.js */
const fs = require('fs'), vm = require('vm'), path = require('path');
const src = fs.readFileSync(process.env.GS || path.resolve('google-apps-script.gs'), 'utf8');
let PASS = 0, FAIL = 0;
const chk = (l, c, e) => { c ? PASS++ : FAIL++; console.log((c ? '✓' : '✗'), l, e != null ? '· ' + JSON.stringify(e).slice(0, 400) : ''); };
const props = {};
const ctx = { console, Logger: { log() {} }, PropertiesService: { getScriptProperties: () => ({ getProperty: k => props[k] || null, getProperties: () => props, setProperty() {} }) },
  CacheService: { getScriptCache: () => ({ get: () => null, put() {} }) }, LockService: {}, SpreadsheetApp: {}, UrlFetchApp: {}, Session: { getScriptTimeZone: () => 'America/La_Paz' },
  Utilities: { formatDate: (d, tz, f) => { const b = new Date(d.getTime() - 4 * 3600e3), p = n => String(n).padStart(2, '0');
    return f.replace('yyyy', b.getUTCFullYear()).replace('MM', p(b.getUTCMonth() + 1)).replace('dd', p(b.getUTCDate())).replace('HH', p(b.getUTCHours())).replace('mm', p(b.getUTCMinutes())); } } };
vm.createContext(ctx); vm.runInContext(src, ctx);
const ped = (id, vend, mp, ts) => ({ id, oc: '11-' + id, vendedor: vend, cliente: 'CLIENTE ' + id, productos: [{ desc: 'COLCHON', cant: 1, precio: 1000 }], metodoPago: mp, ts: ts || Date.UTC(2026, 10, 1, 16), fecha: '2026-11-10' });
const L = [
  ped('a1', 'Isabel Robledo', 'Efectivo 980 @2026-11-12 #100'),                       // noviembre, sin retiro → aparte
  ped('a2', 'Isabel Robledo', 'Efectivo 500 @2026-12-10 #101', Date.UTC(2026, 11, 9, 16)),   // diciembre → como siempre (⚠️)
  ped('a3', 'Maria Flores', 'Efectivo 140 @2026-12-15 #102', Date.UTC(2026, 11, 15, 16)),
];
const B = { hoy: '2026-12-15', hora: 18, txt: '15/12 18:05' }, T = ctx.waEfeTramo_(B.hoy, 18);
const R = ctx.waEfeResumen_(L, B.hoy, T.de, T.a), Rv = ctx.waEfeDe_(R, false), P = ctx.waEfeParams_(Rv, B, false, T);
const isa = Rv.find(o => o.nombre === 'Isabel Robledo');
chk('1 Isabel: sin recoger solo lo de diciembre (Bs 500 desde 10/12, ⚠️), no los 980 de noviembre', isa && isa.bs === 500 && isa.desde === '2026-12-10' && isa.atr, isa);
chk('2 el total «sin recoger» del aviso no cuenta noviembre (Bs 640 de 2 vendedores)', P[3] === 'Bs 640 de 2 vendedores', P[3]);
chk('3 la lista termina con el renglón aparte', /· 📌 Aparte, a ver con Contabilidad: Isabel Robledo Bs 980 \(nov\.\)$/.test(P[4]), P[4]);
chk('4 la pregunta «efectivo» del dueño lo dice aparte', /📌 Aparte, a ver con Contabilidad \(de noviembre\): Isabel Robledo Bs 980/.test(ctx.waPregEfectivoTxt_(L, B)));
const R11 = ctx.waEfeResumen_(L.slice(0, 1), '2026-11-20', '2026-11-20', '2026-11-20');
chk('5 en noviembre (antes de cerrar el mes) se contaba como siempre', R11[0] && R11[0].bs === 980 && !(R11.aparte || []).length, R11[0]);
const muchos = []; for (let i = 0; i < 25; i++) muchos.push(ped('m' + i, 'Vendedor Numero ' + i, 'Efectivo 100 @2026-12-14 #' + (200 + i), Date.UTC(2026, 11, 13, 16)));
const P2 = ctx.waEfeParams_(ctx.waEfeDe_(ctx.waEfeResumen_(muchos.concat(L), B.hoy, T.de, T.a), false), B, false, T);
chk('6 con la lista larga el renglón aparte entra igual y todo cabe', /📌 Aparte, a ver con Contabilidad: Isabel Robledo Bs 980 \(nov\.\)$/.test(P2[4]) && P2[4].length <= 540 && /y \d+ más/.test(P2[4]), P2[4].length);

/* (Fable) Un CHOFER con noviembre sin retiro: «Ya lo recibí» (waErPend_) no lo cuenta, igual que el aviso a Contabilidad. */
const pc = (id, mp, ts) => Object.assign(ped(id, 'Isabel Robledo', mp, ts), {});
const Lc = [ped('c1', 'Juan Pablo Paredes', 'Efectivo 700 @2026-11-20 #300 >Omar'), ped('c2', 'Juan Pablo Paredes', 'Efectivo 300 @2026-12-14 #301 >Omar', Date.UTC(2026, 11, 13, 16))];
const Pe = ctx.waErPend_(Lc, '2026-12-15'), Rc = ctx.waEfeDe_(ctx.waEfeResumen_(Lc, '2026-12-15', T.de, T.a), true);
chk('7 chofer: «Ya lo recibí» pide solo lo de diciembre (Bs 300), lo mismo que el aviso', Pe.length === 1 && Pe[0].bs === 300 && Pe[0].cobs.length === 1 && Rc[0] && Rc[0].bs === 300, Pe);
const Pc = ctx.waEfeParams_(Rc, B, true, T);
chk('8 el aviso del chofer dice Bs 300 y lo de noviembre aparte', Pc[3] === 'Bs 300 de 1 chofer' && /📌 Aparte, a ver con Contabilidad: Omar Bs 700 \(nov\.\)$/.test(Pc[4]), Pc);
const solo = ctx.waEfeParams_(ctx.waEfeDe_(ctx.waEfeResumen_(L.slice(0, 1), '2026-12-15', T.de, T.a), false), B, false, T);
chk('9 solo con algo aparte: «Bs 0» (no «todo recogido») y el renglón aparte', solo[3] === 'Bs 0' && /📌 Aparte/.test(solo[4]), solo);
const varios = []; for (let i = 0; i < 9; i++) varios.push(ped('n' + i, 'Persona Con Nombre Largo ' + i, 'Efectivo 100 @2026-11-1' + (i % 9) + ' #' + (400 + i)));
const Pv = ctx.waEfeParams_(ctx.waEfeDe_(ctx.waEfeResumen_(varios.concat(muchos), B.hoy, T.de, T.a), false), B, false, T);
chk('10 con muchos aparte: el dato entra y el aparte termina en «y N más» sin cortar un nombre', Pv[4].length <= 540 && /📌 Aparte, a ver con Contabilidad: .* y \d+ más$/.test(Pv[4]), [Pv[4].length, Pv[4].slice(-80)]);
/* 📋 (31/12, dueño: «¿quiénes son esos 5 más?») */
const D = Date.UTC(2026, 11, 13, 16), sies = ['Andrea Orias', 'Mauricio Merida', 'Juan Pablo Paredes', 'Fernando Peinado', 'Carola Chavez', 'Valeria Barboza'].map((v, i) => ped('s' + i, v, 'Efectivo ' + (17300 - i * 3000) + ' @2026-12-14 #' + (500 + i), D));
const Rs = ctx.waEfeDe_(ctx.waEfeResumen_(sies.concat(L.slice(0, 1)), B.hoy, '2026-12-14', '2026-12-14'), false); Rs.push({ nombre: 'Patricia Landivar', bs: 0, n: 0, desde: '', atr: false, ing: 99, ingN: 1, ocs: [] });
const Ps = ctx.waEfeParams_(Rs, B, false, { txt: 'ayer' });
chk('11 con seis que deben: los seis nombres, sin «y N más», y no aparece quien ya entregó', sies.every(p => Ps[4].includes(p.vendedor)) && !/ más/.test(Ps[4]) && !/Patricia/.test(Ps[4]) && /de 6 vendedores/.test(Ps[3]), Ps);
chk('12 lo que ingresó sigue contando a quien ya entregó, y el mensaje entero no pasa el tope', /\(7 cobros\)/.test(Ps[2]) && ctx.waCuerpoTopeTodas_([['efectivo_del_dia', 5]], Ps).join('|') === Ps.join('|') && ctx.waPlantillaFijo_('efectivo_del_dia') + Ps.join('').length <= 1000, [Ps[2], Ps.join('').length]);
chk('13 si todos entregaron: «nada pendiente»', ctx.waEfeParams_([{ nombre: 'Patricia Landivar', bs: 0, ing: 99, ingN: 1 }], B, false, { txt: 'ayer' })[4] === 'nada pendiente');
console.log('\n' + PASS + ' bien · ' + FAIL + ' mal'); process.exit(FAIL ? 1 : 0);
