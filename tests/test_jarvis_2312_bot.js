/* 🛡️ (23/12, revisión total de Jarvis) EL BOT: K30 (un cobro que entra en el medio), K31 (0, «todos» con un monto, DESHACER citando), K33 (confirmación y
   recordatorio juntos) y K34 (el celular corregido mientras salían los mensajes). El .gs REAL con el simulador de `test_wa_er.js`; datos inventados.
   Contra otro .gs: GS=…   node tests/test_jarvis_2312_bot.js */
'use strict';
const fs = require('fs'), path = require('path'), vm = require('vm');
let PASS = 0, FAIL = 0; const chk = (l, c, e) => { c ? PASS++ : FAIL++; console.log((c ? '✓' : '✗'), l, e != null ? ('· ' + JSON.stringify(e).slice(0, 300)) : ''); };
const GS = path.resolve(process.env.GS || path.join(__dirname, '..', 'google-apps-script.gs'));
const cab = fs.readFileSync(path.join(__dirname, 'test_wa_er.js'), 'utf8').split('(async () => {')[0];
const W = vm.runInNewContext(cab + '\n;({poner,servidor,hook,txt,tocar,CONTA,ON,retiros,ultimo,cuerpo})', { console, require: n => n.endsWith('playwright') ? {} : require(n), __dirname, process: { env: { GS } } });
const f0 = '2026-12-22', f1 = '2026-12-23', v = (id, m, nom, n) => ({ id, cliente: 'Prueba', vendedor: 'Demo', oc: '12-' + id, fecha: f0, turno: 'AM', ts: Date.parse(f0 + 'T10:00:00-04:00'), saldo: 0,
  metodoPago: 'Efectivo ' + m + ' @' + f0 + ' #' + (n || id) + ' >' + (nom || 'Lino'), productos: [{ desc: 'X', cant: 1, precio: m }] });
const nuevo = (x) => { W.poner(f1 + ' 17:55'); const s = W.servidor(Object.assign({}, W.ON)); s.cargar([v('101', 500)].concat(x || [])); return s; };
const habla = (s, t) => { const n = s.meta.llamadas.length; W.hook(s, W.CONTA, typeof t === 'string' ? W.txt(t) : t); return n === s.meta.llamadas.length ? '' : W.cuerpo(W.ultimo(s, W.CONTA)); };
const ret = s => W.retiros(s).map(o => o.vendedor + ' ' + o.acuenta).join(', ');
let s, r;
for (const t of ['recibí 0 de Lino', 'recibí 0,00 de Lino', 'recibí -500 de Lino', 'recibí lo del 15/12 de Lino']) { s = nuevo(); r = habla(s, t); chk('K31 · «' + t + '» no anota nada y lo dice', ret(s) === '' && /no anoté nada|No encuentro|De quién/i.test(r), [ret(s), r.slice(0, 90)]); }
s = nuevo(); habla(s, 'recibí de Lino 500'); chk('…«recibí de Lino 500» sí', ret(s) === 'Lino 500', ret(s));
s = nuevo(); habla(s, 'recibí de Lino'); chk('…«recibí de Lino» (sin monto) anota todo lo suyo, como siempre', ret(s) === 'Lino 500', ret(s));
s = nuevo([v('102', 300, 'Pedro')]); habla(s, 'recibí 100'); r = habla(s, 'todos'); chk('K31 · «recibí 100» y después «todos» → no se lleva los 800: pregunta de quién', ret(s) === '' && /De quién/i.test(r), [ret(s), r.slice(0, 120)]);
s = nuevo([v('102', 300, 'Pedro')]); habla(s, 'recibí'); habla(s, 'todos'); chk('…con «recibí» solo, «todos» anota a los dos', ret(s) === 'Lino 500, Pedro 300' || ret(s) === 'Pedro 300, Lino 500', ret(s));
s = nuevo(); { const leer = s.ctx.readAll; let ya = false; s.ctx.readAll = () => { const L = leer(); if (!ya) { ya = true; s.cargar([v('102', 200)]); } return L; }; r = habla(s, 'Lino 500'); chk('K30 · entra otro cobro mientras se anota → no retira 700: avisa que cambió', ret(s) === '' && /cambiaron/.test(r), [ret(s), r.slice(0, 120)]); }
const dos = () => { const s = nuevo([v('102', 300, 'Pedro')]); habla(s, 'Lino 500'); const id = 'wamid.' + s.meta.n; W.poner(f1 + ' 17:56'); habla(s, 'Pedro 300'); return { s, id }; };
let d = dos(); r = habla(d.s, Object.assign({}, W.txt('DESHACER'), { context: { id: d.id } })); chk('K31 · «DESHACER» citando el de Lino → borra el de Lino y deja el de Pedro', ret(d.s) === 'Pedro 300' && /Lino/.test(r), [ret(d.s), r.slice(0, 90)]);
d = dos(); r = habla(d.s, Object.assign({}, W.txt('DESHACER'), { context: { id: 'wamid.otro' } })); chk('…citando cualquier otra cosa → no borra nada y dice cuál fue el último', ret(d.s) === 'Lino 500, Pedro 300' && /Pedro/.test(r), [ret(d.s), r.slice(0, 160)]);
d = dos(); habla(d.s, 'DESHACER'); chk('…sin citar, el último, como siempre', ret(d.s) === 'Lino 500', ret(d.s));

const tel = n => '7000000' + n, ped = (i, hora) => ({ id: 'c' + i, cliente: 'Persona ' + i, vendedor: 'Isabel Robledo', oc: '12-90' + i, fecha: '2026-12-26', turno: 'AM', ts: Date.parse(f1 + 'T' + hora + ':00-04:00'), saldo: 350, celular: tel(i), direccion: 'Lugar ' + i, rev: 1, metodoPago: '', productos: [{ desc: 'X', cant: 1, precio: 350 }] });
const prep = (hora, n) => { const s = W.servidor(Object.assign({}, W.ON, { WA_LOGISTICA: '', WA_DUENO: '', WA_CONTABILIDAD: '' })); W.poner(f1 + ' ' + hora); const fecha = s.ctx.waProximoDia_(f1);
  for (let i = 0; i < n; i++) { const p = Object.assign(ped(i, hora), { fecha }); s.cargar([p]); s.ctx.waAlGuardar_(null, p); } return s; };
const cli = s => s.salen().filter(x => /^confirmacion|^recordatorio/.test(x.pl));
try {
  s = prep('14:20', 2); let cambio = false; s.meta.responder = b => { if (!cambio && b.to === s.ctx.waCel_(tel(0))) { cambio = true; const L = s.lista(), i = L.findIndex(x => x.id === 'c1'), q = L[i]; q.celular = tel(5); q.rev = 2; s.sh._datos[i + 1] = s.ctx.recToRow(q); } };
  W.poner(f1 + ' 14:23'); s.repaso(); const M = cli(s); chk('K34 · se corrige el celular del segundo mientras sale el primero → va al nuevo', cambio && M.length === 2 && M[1].to === s.ctx.waCel_(tel(5)), M.map(x => x.to));
  s = prep('16:57', 1); W.poner(f1 + ' 17:00'); s.repaso(); W.poner(f1 + ' 17:05'); s.repaso(); chk('K33 · cargado 16:57: solo la confirmación, sin el recordatorio pegado', cli(s).map(x => x.pl.split('_')[0]).join() === 'confirmacion', cli(s).map(x => x.pl));
} catch (e) { chk('K33/K34 sin errores', false, String(e.stack).slice(0, 300)); }
console.log('\n' + PASS + ' bien · ' + FAIL + ' mal'); process.exit(FAIL ? 1 : 0);
