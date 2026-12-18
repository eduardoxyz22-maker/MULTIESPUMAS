/* 📒 La foto diaria de las proyecciones (servidor 2026-12-18-c; dueño 18/12: «sí agrégalas a la foto diaria»).
   1. `waPrLiveFoto_` deja la lineal (ritmo) como 4.º dato de cada marca, sin cambiar lo vendido, la oficial ni el método.
   2. `waPdGuardar_` crea la hoja «Proyección diaria» con encabezados y una fila por marca; otra vuelta el MISMO día reemplaza (no duplica).
   Se corre:  node tests/test_proyeccion_diaria.js   (GS=<otro .gs>) */
const fs = require('fs'), vm = require('vm'), path = require('path');
const GS = process.env.GS || path.resolve(__dirname, '..', 'google-apps-script.gs');
let PASS = 0, FAIL = 0;
const chk = (l, c, e) => { c ? PASS++ : FAIL++; console.log((c ? '✓' : '✗'), l, e != null ? ('· ' + JSON.stringify(e).slice(0, 400)) : ''); };
const hojas = {};
const hoja = (n) => { const rows = []; return { rows, getLastRow: () => rows.length, appendRow: r => rows.push(r.slice()),
  getRange: (r, c, nr, nc) => ({ setValues: v => { v.forEach((x, i) => { rows[r - 1 + i] = x.slice(); }); }, getValues: () => rows.slice(r - 1, r - 1 + nr).map(x => x.slice(c - 1, c - 1 + nc)) }),
  setFrozenRows() {} }; };
const ctx = { console, Logger: { log() {} }, SpreadsheetApp: { getActiveSpreadsheet: () => ({ getSheetByName: n => hojas[n] || null, insertSheet: n => (hojas[n] = hoja(n)) }) } };
ctx.globalThis = ctx; vm.createContext(ctx); vm.runInContext(fs.readFileSync(GS, 'utf8'), ctx);
const XC = { proy: { h: '21:15', dt: 13, dr: 9, v: 900000, p: 1300000, b: { heaven: [747961, 1123706, 'c', 936231], suena: [200000, 260000, 'r', 260000] } },
  cap: { capVerificada: true, marcas: { heaven: { total: 835382 }, suena: { total: 240000 } } } };
let n = ctx.waPdGuardar_('2026-12-17', XC, Date.now());
const sh = hojas[ctx.PD_HOJA];
chk('2a. crea la hoja con encabezados y una fila por marca', n === 2 && sh && sh.rows.length === 3 && sh.rows[0][0] === 'Día', sh && sh.rows.map(r => r.slice(0, 10)));
chk('2b. Heaven: vendido, oficial, curva, lineal y prueba', JSON.stringify(sh.rows[1].slice(2, 9)) === JSON.stringify(['Heaven', 747961, 1123706, 'curva', 936231, 835382, 'sí']), sh.rows[1]);
XC.proy.b.heaven[1] = 1100000; n = ctx.waPdGuardar_('2026-12-17', XC, Date.now());
chk('2c. otra vuelta el mismo día reemplaza, no duplica', sh.rows.length === 3 && sh.rows[1][4] === 1100000, sh.rows.length);
ctx.waPdGuardar_('2026-12-18', XC, Date.now());
chk('2d. el día siguiente suma dos filas', sh.rows.length === 5, sh.rows.length);
const src = fs.readFileSync(GS, 'utf8');
chk('1a. waPrLiveFoto_ guarda la lineal como 4.º dato', /b\[g\]=\[o\.v,p,metodo,lineal\]/.test(src));
console.log('\n' + PASS + ' bien · ' + FAIL + ' mal'); process.exitCode = FAIL ? 1 : 0;
