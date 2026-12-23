/* 📅 (23/12) LOS 7 DÍAS DE SEGUIMIENTO en «Ventas en pugna» (dueño, venta 12-311: «no tiene seguimiento en 7 días posterior a la charla, eso
   también se considera»). A. El .gs REAL con un Kommo de mentira (`qaSeguimiento_`, `crvIaSeg_`, el texto para Claude). B. La página
   (`crvSegHtml`). Datos INVENTADOS. Se corre: node tests/test_crv_seguimiento.js · GS=… PEDIDOS=… · FOTOS=<carpeta> deja las capturas. */
const fs = require('fs'), vm = require('vm'), path = require('path');
let PASS = 0, FAIL = 0;
const chk = (l, c, e) => { c ? PASS++ : FAIL++; console.log((c ? '✓' : '✗'), l, e != null ? ('· ' + (typeof e === 'string' ? e : JSON.stringify(e)).slice(0, 400)) : ''); };
const GS = process.env.GS || path.resolve(__dirname, '..', 'google-apps-script.gs');
const PEDIDOS = process.env.PEDIDOS || path.resolve(__dirname, '..', 'pedidos.html');
const AHORA = Date.parse('2026-12-21T18:00:00-04:00'), S = Math.floor(AHORA / 1000), H = 3600, D = 86400;
const U_CAR = 901, U_MAR = 902;
function kommo() {
  const K = {
    pipelines:{ _embedded:{ pipelines:[{ id:500, name:'Ventas', _embedded:{ statuses:[{ id:101, name:'Nueva consulta' }, { id:103, name:'Cotizacion enviada' }, { id:142, name:'Logrado con éxito' }] } }] } },
    usuarios:{ _embedded:{ users:[{ id:U_CAR, name:'Carola Chavez - Tienda Banzer' }, { id:U_MAR, name:'Maria Flores - Buenos Aires' }] } },
    contactos:{}, leads:{}, eventos:[], tareas:[], notas:[]
  };
  const contacto = (id, nombre, tel, leads) => { K.contactos[id] = { id, name:nombre, custom_fields_values:[{ field_code:'PHONE', values:[{ value:tel }] }], _embedded:{ leads:leads.map(x => ({ id:x })) } }; };
  const lead = (id, o) => { K.leads[id] = Object.assign({ id, name:'Lead ' + id, status_id:103, pipeline_id:500, responsible_user_id:U_CAR, created_at:S - 30 * D, updated_at:S - D }, o); };
  const ev = (contactoId, leadId, tipo, ts, quien) => K.eventos.push({ c:contactoId, type:tipo, entity_type:'lead', entity_id:leadId, created_at:ts, created_by:quien || 0 });
  return { K, contacto, lead, ev };
}

function cargar(K, props, falla) {
  props = Object.assign({ KOMMO_TOKEN:'tok-inventado', KOMMO_TOKEN_SUENA:'tok-suena' }, props || {});
  Object.keys(props).forEach(k => { if (props[k] == null) delete props[k]; });
  const hojas = {}, llamadas = [], lock = { veces:0 };
  const hoja = (n) => hojas[n] = hojas[n] || { filas:[], appendRow(r) { this.filas.push(r); }, getRange:() => ({ setFontWeight(){}, setNumberFormat(){} }), setFrozenRows(){} };
  const cache = { _m:{}, get(k) { return this._m[k] != null ? this._m[k] : null; }, put(k, v) { this._m[k] = String(v); }, remove(k) { delete this._m[k]; } };
  const resp = (code, o) => ({ getResponseCode:() => code, getContentText:() => o == null ? '' : JSON.stringify(o) });
  const qs = (u) => { const q = {}; (u.split('?')[1] || '').split('&').forEach(p => { if (!p) return; const i = p.indexOf('='), k = decodeURIComponent(i < 0 ? p : p.slice(0, i)), v = i < 0 ? '' : decodeURIComponent(p.slice(i + 1)); (q[k] = q[k] || []).push(v); }); return q; };
  class FakeDate extends Date { constructor(...a) { a.length ? super(...a) : super(AHORA); } static now() { return AHORA; } }
  const ctx = {
    console, Date:FakeDate,
    SpreadsheetApp:{ getActiveSpreadsheet:() => ({ getSheetByName:(n) => hojas[n] || null, insertSheet:(n) => hoja(n) }), flush:() => {} },
    PropertiesService:{ getScriptProperties:() => ({ getProperty:(k) => props[k] != null ? props[k] : null, getProperties:() => Object.assign({}, props), setProperty:(k, v) => { props[k] = String(v); }, deleteProperty:(k) => { delete props[k]; } }) },
    LockService:{ getScriptLock:() => ({ waitLock() { lock.veces++; }, tryLock() { lock.veces++; return true; }, releaseLock() {} }), getDocumentLock:() => ({ waitLock() { lock.veces++; }, releaseLock() {} }) },
    CacheService:{ getScriptCache:() => cache },
    ContentService:{ MimeType:{ JSON:'json' }, createTextOutput:(t) => ({ _t:t, setMimeType() { return this; } }) },
    Utilities:{ formatDate:(d) => String(d) },
    Session:{ getScriptTimeZone:() => 'America/La_Paz', getTemporaryActiveUserKey:() => 'ABCDEFGH' },
    ScriptApp:{ newTrigger:() => ({ timeBased:() => ({ after:() => ({ create:() => ({}) }) }) }), getProjectTriggers:() => [], deleteTrigger:() => {} },
    UrlFetchApp:{ fetch:(url, op) => {
      op = op || {};
      const metodo = String(op.method || 'get').toLowerCase(), ruta = url.split('/api/v4')[1] || '', p = ruta.split('?')[0], q = qs(ruta);
      llamadas.push({ metodo, p, q, host:url.split('/api/v4')[0] });
      if (metodo !== 'get') return resp(405, {});
      if (/gerencia/.test(url.split('/api/v4')[0]) && !K.enSuena) return resp(204, null);   // el Kommo de Sueña, vacío
      if (falla && falla(p)) return resp(falla(p), { title:'no' });
      if (p === '/users') return resp(200, K.usuarios);
      if (p === '/leads/pipelines') return resp(200, K.pipelines);
      if (p === '/contacts') {
        const t = (q.query || [''])[0];
        const cs = Object.values(K.contactos).filter(c => c.name.toLowerCase().indexOf(t.toLowerCase()) >= 0 || c.custom_fields_values[0].values.some(v => String(v.value).replace(/\D/g, '').indexOf(t) >= 0));   // como Kommo: por los números
        return cs.length ? resp(200, { _embedded:{ contacts:cs } }) : resp(204, null);
      }
      if (p === '/leads') { const L = (q['filter[id][]'] || []).map(i => K.leads[i]).filter(Boolean); return L.length ? resp(200, { _embedded:{ leads:L } }) : resp(204, null); }
      if (p === '/events') {
        const ent = (q['filter[entity][]'] || [])[0], ids = q['filter[entity_id][]'] || [], tipos = q['filter[type][]'] || [], desde = Number((q['filter[created_at][from]'] || ['0'])[0]), hasta = Number((q['filter[created_at][to]'] || ['0'])[0]) || 9e12;
        if (ent !== 'contact') return resp(204, null);   // como Kommo de verdad: por el lead, nada
        const E = K.eventos.filter(e => ids.indexOf(String(e.c)) >= 0 && tipos.indexOf(e.type) >= 0 && e.created_at >= desde && e.created_at <= hasta).sort((a, b) => b.created_at - a.created_at);
        return E.length ? resp(200, { _embedded:{ events:E } }) : resp(204, null);
      }
      if (p === '/tasks') {
        const ids = q['filter[entity_id][]'] || [];
        const et = (q['filter[entity_type]'] || ['leads'])[0], T = K.tareas.filter(t => (t.entity_type || 'leads') === et && ids.indexOf(String(t.entity_id)) >= 0 && !t.is_completed);
        return T.length ? resp(200, { _embedded:{ tasks:T } }) : resp(204, null);
      }
      if (p === '/leads/notes' || p === '/contacts/notes') {   // 📝 (2026-11-21-a) como Kommo: por entidad, tipo y desde cuándo se tocó
        const et = p.split('/')[1], ids = q['filter[entity_id][]'] || [], tipos = q['filter[note_type][]'] || [], desde = Number((q['filter[updated_at][from]'] || ['0'])[0]);
        const N = (K.notas || []).filter(n => (n.et || 'leads') === et && ids.indexOf(String(n.entity_id)) >= 0 && (!tipos.length || tipos.indexOf(n.note_type || 'common') >= 0) && (n.updated_at || n.created_at) >= desde);
        const pg = Number((q['page'] || ['1'])[0]), lim = Number((q['limit'] || ['250'])[0]), P = N.slice((pg - 1) * lim, pg * lim);
        return P.length ? resp(200, Object.assign({ _embedded:{ notes:P } }, N.length > pg * lim ? { _links:{ next:{ href:'x' } } } : {})) : resp(204, null);
      }
      return resp(404, {});
    } }
  };
  ctx.globalThis = ctx;
  vm.createContext(ctx);
  vm.runInContext(fs.readFileSync(GS, 'utf8'), ctx);
  const post = (b) => JSON.parse(ctx.doPost({ postData:{ contents:JSON.stringify(b) }, parameter:{} })._t);
  return { post, llamadas, hojas, lock, ctx, cache };
}


/* Carola (reclama) y Maria (cargó). `f(k)` pone los mensajes. */
function caso(f, falla, venta) {
  const k = kommo(); k.K.usuarios._embedded.users.push({ id:903, name:'Isabel Robledo - Central' });
  k.contacto(61, 'CLIENTA INVENTADA', '70011122', [71, 72]); k.lead(71, {}); k.lead(72, { responsible_user_id:U_MAR });
  f(k);
  const A = cargar(k.K, {}, falla), p = { ts:(venta || S) * 1000, celular:'70011122', vendedor:'Maria Flores', productos:[] }, c = { por:'Carola Chavez', vende:'Maria Flores' };
  const R = A.ctx.crvIaKommo_(p, c); return { R, seg:R.seg || [], txt:A.ctx.crvIaSegTxt_ ? A.ctx.crvIaSegTxt_(R.seg) : '', A, p, c };
}
const charla = (k, lead, t, u) => { k.ev(61, lead, 'incoming_chat_message', t, 0); k.ev(61, lead, 'outgoing_chat_message', t + 600, u); };

console.log('\n── A. El servidor ──');
{
  let x = caso(k => { charla(k, 71, S - 14 * D, U_CAR); });
  chk('A1 · charla hace 14 días y nada más → «no», 14 días', x.seg[0] && x.seg[0].k === 'no' && x.seg[0].d === 14 && x.seg[0].v === 'Carola Chavez' && x.seg[0].rol === 'reclama', x.seg);
  chk('A1b · la que cargó sin nada en Kommo → «nada», y el texto dice que mire sus capturas (no la acusa)', x.seg[1] && x.seg[1].k === 'nada' && /mirá sus capturas/.test(x.txt), x.txt);
  chk('A1c · el texto para Claude lo dice con la fecha', /Carola Chavez \(la que reclama\).*SIN SEGUIMIENTO/.test(x.txt), x.txt);
  const q = x.A.ctx.crvIaTexto_(Object.assign({ oc:'12-900' }, x.p), x.c, x.R, []);
  chk('A1d · va en la pregunta, sin el nombre ni el celular del cliente', /SEGUIMIENTO DESPUÉS DE LA ÚLTIMA CHARLA/.test(q) && !/CLIENTA|70011122/.test(q), '');
  chk('A1e · el sistema trae el criterio y dice que no decide solo', /SEGUIMIENTO A LOS 7 DÍAS/.test(x.A.ctx.CRV_IA_SISTEMA) && /No decide solo/.test(x.A.ctx.CRV_IA_SISTEMA), '');
  x = caso(k => { charla(k, 71, S - 14 * D, U_CAR); k.ev(61, 71, 'outgoing_chat_message', S - 10 * D, U_CAR); });
  chk('A2 · le volvió a escribir a los 4 días → «si»', x.seg[0].k === 'si' && x.seg[0].sig === S - 10 * D, x.seg[0]);
  x = caso(k => { charla(k, 71, S - 14 * D, U_CAR); k.ev(61, 71, 'outgoing_chat_message', S - 4 * D, U_CAR); });
  chk('A3 · recién a los 10 días → «no», y dice cuándo', x.seg[0].k === 'no' && x.seg[0].sig === S - 4 * D && /recién el/.test(x.txt), x.txt);
  x = caso(k => { charla(k, 71, S - 5 * D, U_CAR); });
  chk('A4 · la charla fue 5 días antes de la venta → «vigente»', x.seg[0].k === 'vigente' && x.seg[0].d === 5, x.seg[0]);
  x = caso(k => { charla(k, 71, S - 14 * D, U_CAR); k.ev(61, 71, 'outgoing_chat_message', S - 12 * D, 0); k.ev(61, 71, 'outgoing_chat_message', S - 12 * D, U_MAR); });
  chk('A5 · lo que escribe el bot u otra asesora no es seguimiento de ella', x.seg[0].k === 'no', x.seg[0]);
  x = caso(k => { charla(k, 71, S - 14 * D, U_CAR); k.ev(61, 72, 'outgoing_chat_message', S - 11 * D, U_CAR); });
  chk('A6 · el seguimiento en OTRO lead del mismo cliente vale', x.seg[0].k === 'si', x.seg[0]);
  x = caso(k => { charla(k, 71, S - 14 * D, U_CAR); k.ev(61, 71, 'outgoing_chat_message', S - 8 * D, U_CAR); }, null, S - 9 * D);
  chk('A7 · se mira hasta la hora de la VENTA: 5 días después de la charla → «vigente»', x.seg[0].k === 'vigente' && x.seg[0].d === 5, x.seg[0]);
  x = caso(k => { charla(k, 71, S - 14 * D, U_CAR); }, p => p === '/events' ? 500 : 0);
  chk('A8 · Kommo sin los mensajes → no se afirma nada', x.seg.every(o => o.k === '') && /no se sabe/.test(x.txt), x.seg);
  x = caso(k => { charla(k, 71, S - 30 * D, U_CAR); charla(k, 72, S - D, U_MAR); });
  chk('A9 · charla de hace 30 días → «no»; la que cargó, ayer → «vigente»', x.seg[0].k === 'no' && x.seg[0].d === 30 && x.seg[1].k === 'vigente' && x.seg[1].d === 1, x.seg);
  const v = cargar(kommo().K).post({ action:'quienAtiende', cel:'70099999', quien:'Maria Flores' });
  chk('A10 · «¿Quién lo atiende?» no cambió (sin `seg`)', !JSON.stringify(v).includes('"seg"'), '');
}

(async () => {
  console.log('\n── B. La página ──');
  const { chromium } = require('/opt/node22/lib/node_modules/playwright');
  const br = await chromium.launch({ executablePath:'/opt/pw-browsers/chromium', args:['--no-sandbox'] });
  for (const w of [1300, 390]) {
    const cx = await br.newContext({ viewport:{ width:w, height:900 }, deviceScaleFactor:process.env.FOTOS ? 2 : 1, timezoneId:'America/La_Paz' });
    await cx.route(/^https:\/\//, r => r.abort());
    const page = await cx.newPage(), errs = []; page.on('pageerror', e => errs.push(e.message));
    await page.clock.setFixedTime(new Date('2026-12-23T12:00:00-04:00'));
    await page.goto('file://' + path.resolve(PEDIDOS), { waitUntil:'load' }); await page.waitForTimeout(500);
    const r = await page.evaluate(() => {
      window.CRV_IA_PRUEBA = 1; window.CRD_PRUEBA = 1; CARGA_GEN++; CARGA_ESTADO = 'ok'; UNLOCKED = true; SERVER_VER = '2026-12-23-b';
      window.refrescarEstadoYa = () => Promise.resolve(); window.crvIaAuto = () => {};
      const t = s => Math.floor(new Date(s + '-04:00').getTime() / 1000), ahora = Date.now();
      const crv = { t:ahora - 86400000, por:'Carola Chavez', vende:'Maria Flores', fot:[], req:{ o:{ t:'mia' }, d:1 } };
      const mk = seg => { crv.ia = { t:ahora, base:crvIaHuella(crv), pr:'carga', r:'Maria Flores', caso:'B', rs:['4.4', '4.5'], conf:'media', nf:6, nt:6, kok:1, h:[], seg,
        m:'La que cargó cotizó dos modelos, coordinó la visita para medir y siguió conversando con la clienta. La que reclama le pasó la dirección de la tienda el 07/12 y no le volvió a escribir en los 7 días siguientes.' };
        STATE = [{ id:'900', oc:'12-900', vendedor:'Maria Flores', cliente:'ANA INVENTADA', celular:'70000001', fecha:'2026-12-22', turno:'PM', ts:t('2026-12-21T18:00:00') * 1000, rev:1, productos:[{ desc:'COLCHON TITANIO ICE', medida:'160x200', cant:1, precio:6010, crv }] }]; };
      const txt = seg => { const d = document.createElement('div'); d.innerHTML = crvSegHtml({ seg }); return d.innerText || d.textContent; };
      const o = {};
      o.viejo = crvSegHtml({}); o.si = txt([{ v:'Carola Chavez', rol:'reclama', k:'si', ch:t('2026-12-07T15:00:00'), sig:t('2026-12-10T10:00:00'), d:14 }]);
      o.tarde = txt([{ v:'Carola Chavez', rol:'reclama', k:'no', ch:t('2026-12-07T15:00:00'), sig:t('2026-12-17T10:00:00'), d:14 }]);
      o.nada = txt([{ v:'Maria Flores', rol:'carga', k:'nada', d:0 }]); o.hoy = txt([{ v:'Maria Flores', rol:'carga', k:'vigente', ch:t('2026-12-21T09:00:00'), d:0 }]);
      mk([{ v:'Carola Chavez', rol:'reclama', k:'no', ch:t('2026-12-07T15:09:00'), sig:0, ult:0, d:14 }, { v:'Maria Flores', rol:'carga', k:'vigente', ch:t('2026-12-20T18:00:00'), d:1 }]);
      crvAbrir(); return o;
    });
    await page.waitForTimeout(400);
    const c = await page.evaluate(() => { const b = document.querySelector('#modal-box .crv-seg'); if (!b) return null; const q = b.getBoundingClientRect(); return { t:b.innerText, ancho:b.scrollWidth <= b.clientWidth + 1, dentro:q.right <= innerWidth + 1, pag:document.documentElement.scrollWidth <= innerWidth + 1 }; });
    chk(w + ' · B1 · la caja sale con las dos: «Sin seguimiento» y «Al día»', c && /Sin seguimiento/.test(c.t) && /última charla el .*no le volvió a escribir antes de la venta \(14 días/.test(c.t) && /Al día/.test(c.t), c);
    chk(w + ' · B2 · entra en la pantalla', c && c.ancho && c.dentro && c.pag, c && [c.ancho, c.dentro, c.pag]);
    chk(w + ' · B3 · dice que Kommo no ve llamadas y pide la captura', c && /no ve llamadas/.test(c.t), '');
    if (w > 1000) {
      chk('B4 · una pre-decisión de antes (sin `seg`) no muestra nada', r.viejo === '', r.viejo);
      chk('B5 · «Dio seguimiento», con las dos fechas y sin el aviso', /Dio seguimiento/.test(r.si) && /le volvió a escribir el/.test(r.si) && !/no ve llamadas/.test(r.si), r.si);
      chk('B6 · recién a los 10 días', /Sin seguimiento/.test(r.tarde) && /no le volvió a escribir hasta el/.test(r.tarde), r.tarde);
      chk('B7 · sin nada en Kommo: «Sin datos»; el mismo día', /Sin datos/.test(r.nada) && /el mismo día de la venta/.test(r.hoy), [r.nada, r.hoy]);
    }
    chk(w + ' · B8 · sin errores', !errs.length, errs);
    if (process.env.FOTOS) { const el = await page.$('#modal-box .crv-ia'); if (el) await el.screenshot({ path:path.join(process.env.FOTOS, 'seg' + w + '.png') }); }
    await cx.close();
  }
  await br.close();
  console.log('\n' + PASS + ' bien, ' + FAIL + ' mal'); process.exit(FAIL ? 1 : 0);
})();
