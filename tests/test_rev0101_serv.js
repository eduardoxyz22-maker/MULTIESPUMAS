/* 🎆 LA REVISIÓN DEL 01/01/2027: EL SERVIDOR Y LO QUE VA CON ÉL (ocho errores reproducidos por dos revisiones).
     1. El aviso del efectivo que SALE nombra a todos (la lista va hasta WA_EFE_LISTA_MAX, no 250), con «📌 Aparte» entero; también el respaldo.
     2. Una venta de Kommo completada sin señal con una OC que otra ya tomó: entra con la siguiente; una OC escrita a mano sigue rechazada.
     3. La venta de tienda del 31/12 cargada en enero: la página sola le da 12-xxx y no repite; el servidor no deja dos 01-001.
     4. A quien RETIRA su pedido el bot no le manda «mañana te llevamos…» (sí a lo que va por flota y a la «Calle Retiro»); la página lo sabe.
     5. La cotización (KOMMO_COT) de un cliente que ya compró llega a Kommo.
     6. Un recordatorio que espera en la salida no se encola otra vez a las 19:00.
     7. Bloki: «entregas del 31/12» preguntado en enero es el que pasó.
     8. panel.yml: el mes sin año = la última vez que pasó ese mes.
   Datos INVENTADOS. Google, Meta y Kommo de mentira; nada sale a la red. Reloj clavado en enero de 2027 (Bolivia).
   Se corre:  node tests/test_rev0101_serv.js   (dientes: GS=<otro .gs> PEDIDOS=<otra página> YML=<otro panel.yml>) */
const fs = require('fs'), vm = require('vm'), path = require('path');
const { execFileSync } = require('child_process');
const GS = process.env.GS || path.resolve(__dirname, '..', 'google-apps-script.gs');
const PEDIDOS = process.env.PEDIDOS || path.resolve(__dirname, '..', 'pedidos.html');
let PASS = 0, FAIL = 0;
const chk = (l, c, e) => { c ? PASS++ : FAIL++; console.log((c ? '✓' : '✗'), l, e != null ? ('· ' + (typeof e === 'string' ? e : JSON.stringify(e)).slice(0, 700)) : ''); };

/* ── El servidor de mentira (como test_wa_bot.js) ── */
const HDR = ['id','Fecha','N° OC','Vendedor','Cliente','Productos','Celular','Turno','Zona','Dirección','Link Maps','Pagado','Saldo (Bs)','ts',
  '_productos_json','Método pago','Observaciones','Estado stock','Entregado','Vehículo','Chofer','Garantía (a nombre de)','Nota de venta',
  'A cuenta (Bs)','Facturar a','NIT','N° del día','Verificado','Fotos entrega','Revisión'];
function hacerPlanilla(filas) {
  const datos = filas.map(f => f.slice());
  return {
    _datos: datos,
    getLastRow: () => datos.length, getLastColumn: () => (datos[0] || []).length,
    getDataRange: () => ({ getValues: () => datos.map(f => f.slice()) }),
    setFrozenRows: () => {}, appendRow: (r) => { datos.push(r.slice()); },
    deleteRow: (n) => { datos.splice(n - 1, 1); }, deleteRows: (n, k) => { datos.splice(n - 1, k); },
    getRange: (fila, col, nFilas, nCols) => ({
      getValue: () => (datos[fila - 1] || [])[col - 1],
      setValue: (v) => { if (!datos[fila - 1]) datos[fila - 1] = []; datos[fila - 1][col - 1] = v; },
      getValues: () => { const out = []; for (let i = 0; i < (nFilas || 1); i++) { const f = datos[fila - 1 + i] || [], r = []; for (let j = 0; j < (nCols || 1); j++) r.push(f[col - 1 + j]); out.push(r); } return out; },
      setValues: (v) => { for (let i = 0; i < v.length; i++) { const r = datos[fila - 1 + i] || (datos[fila - 1 + i] = []); for (let j = 0; j < v[i].length; j++) r[col - 1 + j] = v[i][j]; } },
      setFontWeight: () => {}, setNumberFormat: () => {}
    })
  };
}
const RELOJ = { ms: 0 };
const poner = (txt) => { RELOJ.ms = Date.parse(txt.replace(' ', 'T') + ':00-04:00'); };
class FakeDate extends Date {
  constructor(...a) { if (a.length) super(...a); else super(RELOJ.ms); }
  static now() { return RELOJ.ms; }
}
function servidor(props) {
  const sh = hacerPlanilla([HDR]), hojas = {}, P = Object.assign({}, props || {});
  const meta = { llamadas: [], responder: null, n: 0 };
  const triggers = [];
  const ctx = {
    console, Date: FakeDate, JSON, Math, Number, String, Array, Object, RegExp, encodeURIComponent,
    SpreadsheetApp: { getActiveSpreadsheet: () => ({
      getSheetByName: (n) => n === 'Pedidos' ? sh : (hojas[n] || null),
      insertSheet: (n) => (hojas[n] = hacerPlanilla([])) }) },
    PropertiesService: { getScriptProperties: () => ({ getProperty: (k) => P[k] != null ? P[k] : null, setProperty: (k, v) => { P[k] = String(v); },
      deleteProperty: (k) => { delete P[k]; }, setProperties: (o) => Object.assign(P, o) }) },
    UrlFetchApp: { fetch: (url, o) => {
      const body = o.payload ? JSON.parse(o.payload) : null; meta.llamadas.push({ url, o, body });
      const r = meta.responder ? meta.responder(body, meta.llamadas.length) : null;
      const code = r ? r.code : 200, txt = r ? JSON.stringify(r.body || {}) : JSON.stringify({ messages: [{ id: 'wamid.' + (++meta.n) }] });
      return { getResponseCode: () => code, getContentText: () => txt };
    } },
    LockService: { getScriptLock: () => ({ waitLock() {}, releaseLock() {}, tryLock() { return true; } }) },
    CacheService: { getScriptCache: () => ({ get: () => null, put() {}, putAll() {}, remove() {}, removeAll() {} }) },
    ContentService: { MimeType: { JSON: 'json' }, createTextOutput: (t) => ({ _t: t, setMimeType() { return this; } }) },
    DriveApp: {}, Utilities: { formatDate: (d) => String(d) },
    Session: { getScriptTimeZone: () => 'America/La_Paz', getTemporaryActiveUserKey: () => 'ABCDEFGH' },
    Logger: { log() {} },
    ScriptApp: {
      newTrigger: (fn) => ({ timeBased: () => ({ after: (ms) => ({ create: () => { const t = { fn, tipo: 'after', ms, getHandlerFunction: () => fn }; triggers.push(t); return t; } }),
                                                 everyMinutes: (n) => ({ create: () => { const t = { fn, tipo: 'every', n, getHandlerFunction: () => fn }; triggers.push(t); return t; } }),
                                                 everyDays: () => ({ atHour: () => ({ create: () => { const t = { fn, tipo: 'daily', getHandlerFunction: () => fn }; triggers.push(t); return t; } }) }) }) }),
      getProjectTriggers: () => triggers.slice(),
      deleteTrigger: (t) => { const i = triggers.indexOf(t); if (i >= 0) triggers.splice(i, 1); }
    }
  };
  ctx.globalThis = ctx; vm.createContext(ctx);
  vm.runInContext(fs.readFileSync(GS, 'utf8'), ctx);
  /* Las filas van directo a la hoja (sin pasar por «guardar»: así no se encolan las confirmaciones de cada pedido). */
  const cargar = (lista) => { lista.forEach(p => sh._datos.push(ctx.recToRow(p))); };
  const hoja = () => (hojas['Bot WhatsApp'] ? hojas['Bot WhatsApp']._datos.slice(1) : []);
  const salen = () => meta.llamadas.filter(c => c.body && c.body.template).map(c => ({ to: c.body.to, pl: c.body.template.name, p: c.body.template.components[0].parameters.map(x => x.text),
    bt: c.body.template.components.slice(1).map(x => x.parameters[0].payload) }));
  const limpiar = () => { meta.llamadas.length = 0; };
  const lista = () => sh._datos.slice(1).map(f => ctx.rowToRec_(f));
  return { ctx, sh, P, meta, triggers, cargar, hoja, salen, limpiar, lista, repaso: () => ctx.waRepaso() };
}
const YML = process.env.YML || path.resolve(__dirname, '..', '.github/workflows/panel.yml');
const TS = (f, h) => Date.parse(f + 'T' + (h || '11:00') + ':00-04:00');
const BASE = { WA_ACTIVO: '1', WA_TOKEN: 'tok', WA_PHONE_ID: '123', WA_LOGISTICA: 'Ernesto:59171000001', WA_DUENO: 'Eduardo:59177000007', WA_CONTABILIDAD: 'Conta:59177000008' };
const V = (id, vend, o) => Object.assign({ id, oc: '01-9' + id, vendedor: vend, cliente: 'CLIENTE ' + id.toUpperCase(), fecha: '', turno: 'AM', celular: '70000000', zona: 'Norte', direccion: 'Calle 1',
  maps: 'https://maps.google.com/?q=-17.7,-63.1', productos: [{ desc: 'COLCHON TITANIO', medida: '140x190', cant: 1, precio: 3000, codigo: 'CH1' }], saldo: 0, acuenta: 0, pagado: false, metodoPago: '', estado: '',
  entregado: false, vehiculo: '', chofer: '', nota: '9', ts: 0, fotos: [], rev: 1 }, o || {});
const seccion = async (t, fn) => { console.log('\n── ' + t + ' ──'); try { await fn(); } catch (e) { chk('la sección corre sin reventar', false, String((e && e.stack) || e).split('\n').slice(0, 4).join(' | ')); } };
const post = (S, o) => JSON.parse(S.ctx.doPost({ postData: { contents: JSON.stringify(o) }, parameter: {} })._t);
const guardar = (S, p) => post(S, { action: 'save', pedido: p });

(async () => {
  await seccion('1. El efectivo nombra a todos', () => {
    const ven = ['Maria Flores', 'Isabel Robledo', 'Carola Chavez', 'Mirian Salazar', 'Jonathan Monje', 'Andrea Orias', 'Fernando Peinado', 'Mauricio Merida'];
    const filas = () => ven.map((v, i) => V('e' + i, v, { metodoPago: '~Efectivo ' + (1000 + i * 357) + ' @2027-01-0' + (4 + i % 3) + ' #' + (100 + i), ts: TS('2027-01-0' + (4 + i % 3)) }))
      .concat([V('n1', 'Maria Flores', { metodoPago: '~Efectivo 800 @2026-11-12 #55', ts: TS('2026-11-12') })]);
    const S = servidor(BASE); S.cargar(filas()); poner('2027-01-08 09:02'); S.repaso();
    const m = S.salen().filter(x => x.pl === 'efectivo_del_dia' && x.to === '59177000007')[0];
    chk('1a el mensaje que SALE dice «de 8 vendedores» y nombra a los 8', m && /de 8 vendedores/.test(m.p[3]) && ven.every(v => m.p[4].indexOf(v) >= 0), m && m.p);
    chk('1b …con «📌 Aparte, a ver con Contabilidad» entero y sin «…»', m && /📌 Aparte, a ver con Contabilidad: Maria Flores Bs 800 \(nov\.\)$/.test(m.p[4]) && !/…/.test(m.p[4]), m && m.p[4].slice(-90));
    chk('1c el cuerpo entero sigue bajo las 1.000 letras', m && S.ctx.waCuerpoDe_(m.pl, m.p).length <= 1000, m && S.ctx.waCuerpoDe_(m.pl, m.p).length);
    // Los choferes, a Contabilidad, y Meta sin la plantilla con botón: el respaldo lleva la misma lista
    const ch = ['Omar Vaca', 'Ysrael Rojas', 'Luis Pierre', 'Fernando Suarez', 'Cristhian Lopez', 'Diego Arce', 'Miguel Melgar'];
    const C = servidor(BASE);
    C.cargar(ch.map((n, i) => V('c' + i, 'Carola Chavez', { metodoPago: '~Efectivo ' + (1100 + i * 111) + ' @2027-01-0' + (4 + i % 3) + ' #' + (200 + i) + ' >' + n, ts: TS('2027-01-0' + (4 + i % 3)) })));
    C.meta.responder = (b) => (b && b.template && b.template.name === 'efectivo_del_dia_boton') ? { code: 404, body: { error: { code: 132001, message: 'no existe' } } } : null;
    poner('2027-01-08 09:02'); C.repaso();
    const mc = C.salen().filter(x => x.to === '59177000008');
    chk('1d el de los choferes y su respaldo nombran a los 7', mc.length === 2 && mc[1].pl === 'efectivo_del_dia' && mc.every(x => ch.every(n => x.p[4].indexOf(n) >= 0)), mc.map(x => [x.pl, x.p[4]]));
    chk('1e los demás avisos siguen cortando en 250 (también con `.map(waParam_)`)', ['x'.repeat(300), 'y'.repeat(300)].map(S.ctx.waParam_).every(t => t.length <= 250) && S.ctx.waParamDe_('conf')('z'.repeat(300)).length <= 250);
  });

  await seccion('2. La OC de una venta de Kommo completada', () => {
    const S = servidor({}); poner('2027-01-04 10:00');
    const borr = (id) => S.cargar([V(id, 'Maria Flores', { oc: '', fecha: '', estado: S.ctx.BORRADOR_EST, celular: '70011122', ts: RELOJ.ms - 3600e3, rev: 5 })]);
    borr('kommo-555'); borr('kommo-556');
    chk('2a Isabel guarda la 01-001', guardar(S, V('otra', 'Isabel Robledo', { fecha: '2027-01-06', oc: '01-001', ts: RELOJ.ms, rev: 0 })).pedido.oc === '01-001');
    const r = guardar(S, V('kommo-555', 'Maria Flores', { oc: '01-001', fecha: '2027-01-06', metodoPago: 'QR BISA 3000 @2027-01-04 #77', pagado: true, ts: RELOJ.ms, rev: 5 }));
    const f = S.lista().filter(x => x.id === 'kommo-555')[0];
    chk('2b el borrador completado entra con la siguiente (01-002), con su fecha y su pago, y lo avisa', r.ok && r.pedido.oc === '01-002' && r.pedido.ocCambiada && r.pedido.ocCambiada.de === '01-001' && f.fecha === '2027-01-06' && /77/.test(f.metodoPago), r);
    const r2 = guardar(S, Object.assign({}, f, { oc: '01-001' }));
    chk('2c una venta ya cargada a la que le escriben a mano la OC de otra sigue rechazada', !r2.ok && r2.error === 'oc_repetida', r2);
  });

  await seccion('3. Enero: la serie de la OC (servidor)', () => {
    const S = servidor({}); poner('2027-01-02 10:00');
    guardar(S, V('t1', 'Maria Flores', { oc: '01-001', fecha: '', zona: 'TIENDA', direccion: 'SALIÓ DE TIENDA · Charcas', entregado: true, ts: TS('2026-12-31', '19:00'), rev: 0 }));
    const a = guardar(S, V('n1', 'Isabel Robledo', { oc: '01-001', fecha: '2027-01-05', ts: RELOJ.ms, rev: 0 }));
    chk('3a la 01-001 con fecha del 31/12 ocupa la de enero: la siguiente entra como 01-002', a.ok && a.pedido.oc === '01-002', a.pedido && a.pedido.oc);
    const b = guardar(S, V('t2', 'Maria Flores', { oc: '01-002', fecha: '', zona: 'TIENDA', direccion: 'SALIÓ DE TIENDA · Charcas', entregado: true, ts: TS('2026-12-31', '19:30'), rev: 0 }));
    chk('3b y al revés: otra del 31/12 con 01-002 pasa a 01-003', b.ok && b.pedido.oc === '01-003', b.pedido && b.pedido.oc);
    S.cargar([V('v1', 'Maria Flores', { oc: '01-004', ts: TS('2026-01-10'), rev: 1 })]);
    const c = guardar(S, V('n2', 'Isabel Robledo', { oc: '01-004', fecha: '2027-01-05', ts: RELOJ.ms, rev: 0 }));
    chk('3c la 01-004 de enero de 2026 es de otro año: no choca', c.ok && c.pedido.oc === '01-004', c.pedido && c.pedido.oc);
  });

  await seccion('4. El que retira su pedido', () => {
    const S = servidor(BASE);
    S.cargar([V('r1', 'Maria Flores', { fecha: '2027-01-05', celular: '70000031', direccion: 'CLIENTE RECOGE DE BANZER' }),
              V('r2', 'Maria Flores', { fecha: '2027-01-05', celular: '70000032', direccion: 'Calle Retiro de los Andes 12' }),
              V('r3', 'Maria Flores', { fecha: '2027-01-05', celular: '70000033', direccion: 'Barrio Las Palmas 3' }),
              V('r4', 'Maria Flores', { fecha: '2027-01-05', celular: '70000034', direccion: 'Terminal', observaciones: 'EL CLIENTE RECOGE EN TRINIDAD',
                productos: [{ desc: 'COLCHON TITANIO', medida: '140x190', cant: 1, precio: 3000, flota: { e: 'Flota Inventada', c: 'TRINIDAD', r: 'X', p: 'X' } }] })]);
    poner('2027-01-04 17:02'); S.repaso();
    const a = S.salen().filter(x => /^recordatorio/.test(x.pl)).map(x => x.to).sort();
    chk('4a el recordatorio sale a los otros tres (calle Retiro, a domicilio y por flota), no a quien retira en Banzer', JSON.stringify(a) === '["59170000032","59170000033","59170000034"]', a);
    chk('4b queda anotado por qué no', S.hoja().some(f => f[1] === 'r1' && /lo retira el cliente/.test(f.join('|'))), S.hoja().filter(f => f[1] === 'r1'));
    S.limpiar(); S.cargar([V('r5', 'Maria Flores', { fecha: '2027-01-08', celular: '70000035', direccion: 'RETIRA EN TIENDA CARMELO' })]);
    S.P.WA_COLA = JSON.stringify([{ id: 'r5', t: 'n', ms: RELOJ.ms - 5 * 60000 }, { id: 'r1', t: 'c', de: '2027-01-07|AM', ms: RELOJ.ms - 5 * 60000 }]); poner('2027-01-04 17:10'); S.repaso();
    chk('4c tampoco la confirmación ni el cambio de día; a logística sí le llega', !S.salen().some(x => /^5917000003/.test(x.to)) && S.salen().some(x => x.to === '59171000001'), S.salen().map(x => [x.to, x.pl]));
  });

  await seccion('5. La cotización de un cliente que ya compró', () => {
    const S = servidor({ KOMMO_TOKEN: 't', KOMMO_COT: '1' }); poner('2027-01-04 10:00');
    const pedidos = [];
    S.ctx.kcMeta_ = () => ({ etapas: { 103: 'Cotizacion enviada', 104: 'Agendado / Visita', 555: 'Compradores' }, etapa: '555', embudo: '9', fc: '777', canal: '', canalTienda: '' });
    S.ctx.kcUsuario_ = () => '901';
    S.ctx.kPedir_ = (m, ruta, cuerpo) => { pedidos.push([m, ruta, cuerpo]);
      if (m === 'get' && /^\/contacts/.test(ruta)) return { code: 200, o: { _embedded: { contacts: [{ id: 50, custom_fields_values: [{ field_code: 'PHONE', values: [{ value: '+59170011122' }] }], _embedded: { leads: [{ id: 4003 }] } }] } } };
      if (m === 'get') return { code: 200, o: { _embedded: { leads: [{ id: 4003, status_id: 555, pipeline_id: 9, responsible_user_id: 901, updated_at: TS('2026-10-01') / 1000 }] } } };
      return { code: 200, o: { _embedded: { leads: [{ id: 70002 }] } } }; };
    let r; try { r = S.ctx.cotKommoAlta_({ id: 'c1', num: 'COT 01-001', vendedor: 'Carola Chavez', cliente: 'CLIENTE INVENTADO', celular: '70011122', total: 100, ts: RELOJ.ms, productos: [] }); } catch (e) { r = { err: e.message }; }
    chk('5a crea el lead nuevo y no toca el que ya compró', r.lead === '70002' && !pedidos.some(x => x[0] === 'patch'), r);
  });

  await seccion('6. El recordatorio, una sola vez', () => {
    const S = servidor(BASE); S.cargar([V('a', 'Maria Flores', { fecha: '2027-01-05', celular: '70011122' })]);
    const T = (h) => { poner('2027-01-04 ' + h); S.limpiar(); S.repaso(); return S.salen().filter(x => /^recordatorio/.test(x.pl)).length; };
    S.meta.responder = () => ({ code: 401, body: { error: { code: 190, message: 'token' } } });
    T('17:01'); T('17:06'); T('19:01');
    chk('6a con Meta caída de 17 a 19, queda UN recordatorio esperando', JSON.parse(S.P.WA_SALIDA || '[]').filter(m => m.k === 'rec').length === 1, S.P.WA_SALIDA);
    S.meta.responder = null; const n = T('19:06') + T('19:11');
    chk('6b al volver sale uno solo', n === 1, n);
  });

  await seccion('8. panel.yml: el mes sin año', () => {
    const y = fs.readFileSync(YML, 'utf8'), i = y.indexOf('          EXTRA=""'), j = y.indexOf('python generar.py $EXTRA', i);
    const cod = y.slice(i, j) + 'echo "$EXTRA"';
    const corre = (hoy, mes, anio) => { const c = cod.replace(/\$\{\{ github\.event\.inputs\.month \}\}/g, mes).replace(/\$\{\{ github\.event\.inputs\.year \|\| '(\d+)' \}\}/g, anio || '$1');
      return execFileSync('bash', ['-e', '-c', 'date(){ command date -d "' + hoy + ' 12:00" "$@"; }\n' + c], { env: Object.assign({}, process.env, { MES: mes, ANIO: anio || '' }) }).toString().trim().split('\n').pop(); };
    const r = [corre('2027-02-03', '1'), corre('2027-01-05', '12'), corre('2027-09-10', '08'), corre('2027-02-03', '2'), corre('2027-02-03', '3', '2026')];
    chk('8a enero pedido en febrero = 2027; diciembre pedido en enero = 2026; 08 en septiembre = 2027; el año escrito manda', JSON.stringify(r) === JSON.stringify(['--month 1 --year 2027', '--month 12 --year 2026', '--month 08 --year 2027', '--month 2 --year 2027', '--month 3 --year 2026']), r);
    chk('8b el paso recibe el mes y el año', /MES: \$\{\{ github\.event\.inputs\.month \}\}/.test(y) && /ANIO: \$\{\{ github\.event\.inputs\.year \}\}/.test(y));
  });

  /* ── La página real contra el .gs real ── */
  const { chromium } = require('/opt/node22/lib/node_modules/playwright');
  const b = await chromium.launch(), errores = [];
  const abrir = async (S, iso) => {
    RELOJ.ms = Date.parse(iso);
    const c = await b.newContext({ viewport: { width: 1500, height: 1000 }, timezoneId: 'America/La_Paz' });
    await c.route(/^https?:\/\//, r => r.abort());
    await c.exposeFunction('__gs', (t) => S.ctx.doPost({ postData: { contents: t }, parameter: {} })._t);
    await c.addInitScript(() => { window._red = true; window.fetch = function (u, o) { if (!window._red) return Promise.reject(new TypeError('Failed to fetch'));
      return window.__gs((o && o.body) || '{}').then(t => ({ ok: true, status: 200, headers: { get: () => null }, text: () => Promise.resolve(t), json: () => Promise.resolve(JSON.parse(t)) })); }; });
    const p = await c.newPage(); p.on('pageerror', e => errores.push(e.message)); p.on('dialog', d => d.accept());
    await p.clock.setFixedTime(new Date(iso)); await p.goto('file://' + PEDIDOS, { waitUntil: 'load' }); await p.waitForTimeout(400);
    await p.evaluate(async () => { CARGA_GEN++; CARGA_ESTADO = 'ok'; clearTimeout(CARGA_TIMER); clearInterval(CARGA_TIC); clearInterval(AUTO_TIMER); UNLOCKED = true; window._t = []; const t = toast; toast = function (m) { _t.push(String(m)); return t.apply(this, arguments); }; await refrescarEstado(); });
    return p;
  };
  const una = async (S, p, n, tie, ent) => {
    const hint = await p.evaluate(({ n, tie, ent }) => { _t = []; try { closeModal(); } catch (e) {} showView('form'); resetForm(); if (tie) abrirVentaTienda();
      const s = (e, t) => { e.value = t; for (const k of ['input', 'change']) e.dispatchEvent(new Event(k, { bubbles: true })); }, v = (i, t) => s(document.getElementById(i), t);
      v('f-vendedor', 'Carola Chavez'); v('f-cliente', 'INVENTADO ' + n); v('f-celular', '7111000' + n); v('f-nota', '55' + n); v('f-garantia', 'X');
      if (tie) v('f-fecha-venta', tie); else { v('f-fecha', ent); v('f-zona', 'Norte'); v('f-direccion', 'Calle falsa 123'); v('f-maps', '-17.78,-63.18'); }
      const k = document.querySelector('#f-productos .prod-card'); s(k.querySelector('.prod-desc'), 'COLCHON INVENTADO'); s(k.querySelector('.prod-medida'), '140x190'); s(k.querySelector('.prod-cant'), '1'); s(k.querySelector('.prod-precio'), '100');
      FORM_NOTA_FOTOS = ['nfoto000' + n]; const h = document.getElementById('f-oc-hint').textContent;
      if (tie) { segSet('f-pagado', 'SI'); try { pintarPagado(); } catch (e) {} v('f-cobrado', '100'); document.querySelector('#f-metodo [data-val=Efectivo]').click(); FORM_COMPS = ['cfoto000' + n]; } else v('f-saldo', '100');
      submitPedido(); return h; }, { n, tie, ent });
    await p.waitForTimeout(1300); const f = S.lista().find(x => x.cliente === 'INVENTADO ' + n);
    return { oc: f ? f.oc : 'NO GUARDÓ ' + JSON.stringify(await p.evaluate(() => _t)), hint };
  };

  await seccion('3bis. Enero en la página: la venta de tienda del 31/12', async () => {
    const S = servidor({}); const p = await abrir(S, '2027-01-02T10:00:00-04:00');
    /* La página SOLA: el servidor acepta la OC que le mandan, sin mirar si se repite. */
    S.ctx.ocRepetidaGs_ = () => null;
    const r = []; for (const [n, t] of [[1, ''], [2, '2026-12-31'], [3, ''], [4, '2026-12-31'], [5, '']]) r.push(await una(S, p, n, t, '2027-01-05'));
    chk('3d común, tienda 31/12, común, tienda 31/12, común: sin repetir, y la de diciembre va en la serie de diciembre', JSON.stringify(r.map(x => x.oc)) === '["01-001","12-001","01-002","12-002","01-003"]', r);
    chk('3e el formulario dice el número que va a quedar', /12-001/.test(r[1].hint) && /01-002/.test(r[2].hint), r.map(x => x.hint));
    const q = await p.evaluate(() => { const T = (t) => Date.parse(t + 'T19:00:00-04:00');
      STATE = [{ id: 't1', oc: '01-001', vendedor: 'Maria Flores', fecha: '', direccion: 'SALIÓ DE TIENDA', ts: T('2026-12-31'), productos: [] }]; const sig = nextOcMes(null, 'OC');
      STATE.push({ id: 't2', oc: '01-001', vendedor: 'Isabel Robledo', fecha: '2027-01-05', ts: T('2027-01-02'), productos: [] }); const rep = ocsRepetidas();
      STATE = [{ id: 'v', oc: '01-001', vendedor: 'Maria Flores', fecha: '2026-01-10', ts: T('2026-01-10'), productos: [] }]; const otro = nextOcMes(null, 'OC'); return { sig, rep, otro }; });
    chk('3f con una 01-001 del 31/12 ya en la planilla, la siguiente es 01-002 y una repetida se avisa', q.sig === '01-002' && JSON.stringify(q.rep) === '["01-001"]', q);
    chk('3g la 01-001 de enero de 2026 no cuenta en 2027', q.otro === '01-001', q.otro);
    const h = await p.evaluate(() => { const T = (t) => Date.parse(t + 'T19:00:00-04:00');
      STATE = [{ id: 't1', oc: '01-001', vendedor: 'Maria Flores', fecha: '', direccion: 'SALIÓ DE TIENDA', ts: T('2026-12-31'), productos: [] }, { id: 't2', oc: '01-001', vendedor: 'Isabel Robledo', fecha: '2027-01-05', ts: T('2027-01-02'), productos: [] }];
      segSet('adm-mode', 'mes'); const m = document.getElementById('adm-mes'); m.value = '2027-01'; const ene = avisoOcRepetidasHtml(); m.value = '2026-12'; const dic = avisoOcRepetidasHtml(); return { ene, dic }; });
    chk('3h en «Mes» la repetida sale en enero con su número, y desde diciembre el botón lleva a enero', /N° de OC repetido: 01-001/.test(h.ene) && !/Además/.test(h.ene) && /admIrAlMes\('2027-01'\)/.test(h.dic), h);
    await p.context().close();
  });

  await seccion('2bis. La venta de Kommo completada sin señal', async () => {
    const S = servidor({}); poner('2027-01-04 10:00');
    S.cargar([V('kommo-555', 'Maria Flores', { oc: '', fecha: '', estado: S.ctx.BORRADOR_EST, celular: '70011122', ts: RELOJ.ms - 3600e3, rev: 5 })]);
    const p = await abrir(S, '2027-01-04T10:00:00-04:00');
    await p.evaluate(async () => { _red = false; const rec = JSON.parse(JSON.stringify(borradorDe('kommo-555')));
      Object.assign(rec, { oc: nextOcMes(null, 'OC'), fecha: '2027-01-06', turno: 'AM', estado: '', pagado: true, metodoPago: 'QR BISA 3000 @2027-01-04 #77' });
      upsert(rec); BORRADORES = []; guardarDurable(rec).catch(() => {}); });
    await p.waitForTimeout(3500);
    guardar(S, V('otra', 'Isabel Robledo', { fecha: '2027-01-06', oc: '01-001', ts: RELOJ.ms, rev: 0 }));
    const r = await p.evaluate(async () => { const antes = getPending().length; _red = true; _t = []; await flushPending(); await new Promise(f => setTimeout(f, 1200));
      const q = findById('kommo-555'); return { antes, cola: getPending().length, oc: q && q.oc, pago: q && q.metodoPago, bandeja: BORRADORES.length, t: _t }; });
    chk('2d al volver la señal entra como 01-002 con su pago, sin volver a la bandeja', r.antes === 1 && r.cola === 0 && r.oc === '01-002' && /77/.test(r.pago) && r.bandeja === 0, r);
    await p.context().close();
  });

  await seccion('4bis y 7. La página: quien retira, y Bloki en enero', async () => {
    const S = servidor(BASE); const p = await abrir(S, '2027-01-02T10:00:00-04:00');
    const M = [['CLIENTE RECOGE DE BANZER', ''], ['Calle Retiro de los Andes 12', ''], ['RETIRO EN MIA PLAZA', ''], ['RECOJO DE PTF', ''], ['Barrio Las Palmas 3', ''], ['Zona Norte', 'el cliente lo recoge el sábado'], ['Av. El Retiro', 'recoger colchón viejo'], ['RETIRARÁ EN ALMACÉN', '']]
      .map((m, i) => V('m' + i, 'Maria Flores', { fecha: '2027-01-05', direccion: m[0], observaciones: m[1] })).concat([V('fl', 'Maria Flores', { fecha: '2027-01-05', direccion: 'CLIENTE RECOGE EN TRINIDAD', productos: [{ desc: 'X', cant: 1, flota: { e: 'Flota', c: 'TRINIDAD' } }] })]);
    const r = await p.evaluate((M) => { WA_BOT = true; SERVER_VER = '2026-12-31-b'; const ant = M.map(nxBotManda); SERVER_VER = '2027-01-01-a';
      return { ret: M.map(x => !!nxRetira(x)), ant, nue: M.map(nxBotManda), txt: nxMsgCliente(M[0], 'manana'), dom: nxMsgCliente(M[4], 'manana') }; }, M);
    chk('4d «lo retira» igual en la página y en el servidor', JSON.stringify(r.ret) === JSON.stringify(M.map(x => !!S.ctx.waRetiraSinEnvio_(x))) && JSON.stringify(r.ret) === '[true,false,true,true,false,true,false,true,false]', r.ret);
    chk('4e la página no dice «lo manda el bot» para el que retira (con el servidor nuevo); con el de hoy, sí, porque todavía se lo manda', r.ant.every(Boolean) && JSON.stringify(r.nue) === JSON.stringify(r.ret.map(x => !x)), r);
    chk('4f el mensaje a mano le dice que lo retire, sin «te llevamos» ni la hora de logística', /te espera en Banzer para que lo retires/.test(r.txt) && !/te llevamos|llegamos entre/.test(r.txt) && /te llevamos/.test(r.dom) && /llegamos entre/.test(r.dom), r.txt);
    /* Lo que PARECE retiro y es una entrega a domicilio: si no, ese cliente se queda sin confirmación ni recordatorio. */
    const Q = [['Av. Falsa 120', 'CLIENTE PASARÁ UBICACIÓN POR WHATSAPP'], ['Av. Falsa 120', 'el cliente pasa el saldo por QR'], ['Cliente pasará ubicación', ''], ['Av. Falsa 120', 'CLIENTE VIENE DE VIAJE, LLAMAR ANTES'],
      ['Av. Falsa 120', 'EL CAMION RECOGERA DE TIENDA CENTRAL EL SOMIER'], ['Av. Falsa 120', 'Se recogerá de Tienda Banzer'], ['Av. Falsa 120', 'cliente recoge las almohadas en tienda'], ['Calle 3, se retira colchón viejo', ''],
      ['Zona Norte', 'cliente pasará a recoger'], ['', 'RETIRARÁ DE BANZER'], ['', 'CLIENTE RECOGERÁ DE FÁBRICA'], ['', 'el cliente lo viene a buscar'], ['', 'cliente recoge en su provincia']]
      .map((m, i) => V('q' + i, 'Maria Flores', { fecha: '2027-01-05', direccion: m[0], observaciones: m[1] }));
    const g = await p.evaluate((Q) => ({ ret: Q.map(x => !!nxRetira(x)), fab: nxMsgCliente(Q[10], 'manana'), otro: nxMsgCliente(Q[12], 'manana') }), Q);
    chk('4g lo dudoso («pasará ubicación», «el camión recogerá de tienda», «recoge las almohadas»…) sigue siendo una entrega, igual en los dos lados',
      JSON.stringify(g.ret) === '[false,false,false,false,false,false,false,false,true,true,true,true,true]' && JSON.stringify(g.ret) === JSON.stringify(Q.map(x => !!S.ctx.waRetiraSinEnvio_(x))), [g.ret, Q.map(x => !!S.ctx.waRetiraSinEnvio_(x))]);
    chk('4h el mensaje dice «nuestra fábrica», y si no se sabe dónde no inventa un depósito', /te espera en nuestra fábrica/.test(g.fab) && /ya podés pasar a retirar/.test(g.otro) && !/depósito|PTF/.test(g.fab + g.otro), g);
    const d = await p.evaluate(() => ['entregas del 31/12', 'entregas del 30/12/2026', 'entregas del 05/01', 'entregas del 29/02'].map(q => blokiDia(q).dia));
    chk('7a en enero, «31/12» es el que pasó, «05/01» el de este mes y el año escrito manda', d[0] === '2026-12-31' && d[1] === '2026-12-30' && d[2] === '2027-01-05' && !d[3], d);
    await p.clock.setFixedTime(new Date('2026-11-20T10:00:00-04:00'));
    const n = await p.evaluate(() => ['entregas del 05/01', 'entregas del 18/11'].map(q => blokiDia(q).dia));
    chk('7b en noviembre, «05/01» sigue siendo el año que viene', JSON.stringify(n) === '["2027-01-05","2026-11-18"]', n);
  });
  chk('la página no tiró errores', errores.length === 0, errores);
  await b.close();

  console.log('\n' + PASS + ' bien · ' + FAIL + ' mal');
  process.exit(FAIL ? 1 : 0);
})();
