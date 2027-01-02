/* TRES COSAS QUE DECIDIÓ EL DUEÑO (02/01/2027). Datos inventados.   node tests/test_tres_0201.js   (PEDIDOS=… contra otra versión)
   1. «Tu panel al día» cuenta también el efectivo del MES ANTERIOR sin entregar (con el emparejamiento del Cuadre, sin meses cerrados, con el color
      de siempre), y «Efectivo en tu mano» lo dice aparte y de qué ventas es. El número del mes no cambia.
   2. El recojo de una ATC y lo que retira el cliente NO se cargan: fuera del total a cargar del WhatsApp, de la Lista de carga y de los camiones;
      se ven aparte. La devolución de una ATC sí se carga.
   3. Mis pedidos: sin la contraseña, una vendedora no ve los pedidos de otra escribiendo su nombre. */
const pw = require('playwright'), path = require('path'); let ok = 0, mal = 0;
const T = (c, n, x) => { c ? ok++ : mal++; console.log((c ? '  ok  ' : '  MAL ') + n + (c ? '' : ' → ' + JSON.stringify(x === undefined ? '' : x).slice(0, 600))); };
const URL = 'file://' + path.resolve(process.env.PEDIDOS || path.join(__dirname, '..', 'pedidos.html'));
const I = 'Isabel Robledo', C = 'Carola Chavez', M = 'Mirian Salazar';
const V = (id, v, cli, o) => Object.assign({ id, oc: 'OC 12-' + id.replace(/\D/g, ''), nota: '9' + id.replace(/\D/g, ''), vendedor: v, cliente: cli, celular: '70001001', zona: 'Norte', direccion: 'Calle 1', turno: 'AM', fecha: '2026-12-30',
  ts: Date.parse('2026-12-10T15:00:00Z'), productos: [{ desc: 'COLCHON SOFT', medida: '140x190', cant: 1, precio: 3000, chk: 'ok', fdoc: 'F', fdocn: '77' }], saldo: 0, acuenta: 0, pagado: true, entregado: true, metodoPago: '' }, o);
const RET = (id, v, monto, dia) => ({ id: '__ret_' + id + '__', fecha: '', cliente: '💵 RETIRO DE EFECTIVO — fila del sistema, NO BORRAR', vendedor: v, chofer: 'Contabilidad', acuenta: monto, zona: 'FACTURADO', nota: '', ts: Date.parse(dia + 'T12:00:00-04:00') });
(async () => {
  const b = await pw.chromium.launch(), er = [];
  const abrir = async (reloj, L, q) => { q = q || {}; const c = await b.newContext({ viewport: { width: 1280, height: 900 }, timezoneId: 'America/La_Paz', reducedMotion: 'reduce' }), p = await c.newPage();
    p.on('pageerror', e => er.push(e.message)); p.on('dialog', d => d.accept()); await p.route(/^https?:/, r => r.abort()); await p.clock.setFixedTime(new Date(reloj));
    await p.addInitScript(q => { Object.assign(window, q.fl || {}); try { if (q.v) { sessionStorage.setItem('me_quien_ok', q.v); localStorage.setItem('me_mis_vendedor', q.v); } if (q.rol) { sessionStorage.setItem('me_quien_ok', q.rol); localStorage.setItem('me_quien_rol', q.rol); } } catch (e) {} }, q);
    await p.goto(URL); await p.waitForTimeout(350);
    await p.evaluate(({ L, clave }) => { try { quienCerrar(); } catch (e) {} CARGA_GEN++; clearTimeout(CARGA_TIMER); CARGA_ESTADO = 'ok'; if (AUTO_TIMER) clearInterval(AUTO_TIMER);
      window.apiSave = x => Promise.resolve({ ok: true, pedido: x }); window.apiList = () => Promise.resolve({ ok: true, pedidos: JSON.parse(JSON.stringify(L)) });
      // los cobros se escriben con el formato de la planilla
      L.forEach(p => { if (p.cob) { p.metodoPago = textoCobros(p.cob.map((c, i) => Object.assign({ metodo: 'Efectivo', nota: String(100 + i) }, c))); delete p.cob; } });
      UNLOCKED = !!clave; return refrescarEstado(); }, { L, clave: q.clave }); await p.waitForTimeout(150); return p; };
  const ef = (p, v, ref) => p.evaluate(([v, ref]) => { AL_DIA_REF = ref || ''; try { const d = alDiaCalcular(v).D.filter(d => d.k === 'ef')[0]; return { sev: d.sev, bs: d.bs, dias: d.dias, s: d.s, corto: alDiaCorto(d) }; } finally { AL_DIA_REF = ''; } }, [v, ref]);
  let r, p;

  console.log('── 1. El efectivo del mes anterior');
  const L1 = [V('e1', I, 'CLIENTE DIC ISA', { cob: [{ monto: 500, fecha: '2026-12-30' }] }), V('e2', I, 'CLIENTE ENE ISA', { fecha: '2027-01-05', cob: [{ monto: 200, fecha: '2027-01-01' }] }),
    V('e3', C, 'CLIENTE DIC CARO', { cob: [{ monto: 900, fecha: '2026-12-20' }] }), V('e4', M, 'CLIENTE DIC MIRI', { cob: [{ monto: 700, fecha: '2026-12-28' }] }), RET('m', M, 700, '2027-01-01'),
    V('e5', 'Jonathan Monje', 'CLIENTE PARCIAL', { cob: [{ monto: 1000, fecha: '2026-12-10' }] }), RET('j', 'Jonathan Monje', 400, '2026-12-15')];
  p = await abrir('2027-01-01T18:00:00Z', L1, { clave: 1, fl: { MIS_TOP_PRUEBA: 1, AL_DIA_PRUEBA: 1, AL_DIA_PALABRAS_PRUEBA: 1 } });
  r = await ef(p, I); T(r.bs === 700 && r.sev === 'a' && r.dias === 2, '1a diciembre + enero, una sola vez; 2 días = ámbar, no rojo el primer día', r);
  T(/desde el 30\/12/.test(r.s) && /500 de diciembre/.test(r.s) && /desde el 30\/12/.test(r.corto), '1b dice desde cuándo y cuánto es de diciembre', r);
  r = await ef(p, C); T(r.bs === 900 && r.sev === 'r' && r.dias === 12 && /desde el 20\/12/.test(r.s), '1c plata vieja de diciembre: rojo desde el 1°', r);
  r = await ef(p, M); T(r.sev === 'v' && r.bs === 0, '1d lo de diciembre que se retiró después (1/1) ya no cuenta', r);
  r = await ef(p, 'Jonathan Monje'); T(r.bs === 600, '1e un retiro parcial: queda la parte sin entregar', r);
  r = await p.evaluate(v => { const E = misEfectivoDatos(v); return [E.tot, E.cobrado, E.retirado, E.viejo, E.pend.length, E.mes]; }, I);
  T(JSON.stringify(r) === JSON.stringify([200, 200, 0, '2027-01-01', 1, '2027-01']), '1f «Efectivo en tu mano» del mes no cambia', r);
  r = await p.evaluate(v => { showView('mis'); document.getElementById('mis-vendedor').value = v; renderMis(); const a = document.querySelector('.td-cash').textContent; document.querySelector('.td-cash').click(); const d = document.querySelector('.t2-det'); return [a, d ? d.textContent : '']; }, C);
  T(/\+ Bs 900 de diciembre sin entregar/.test(r[0]) && /CLIENTE DIC CARO/.test(r[1]) && /20\/12/.test(r[1]), '1g «+ Bs 900 de diciembre sin entregar» y de qué venta es, aunque enero esté en cero', r);
  r = await p.evaluate(v => { renderMis(); MIS_TODOS = true; const e = document.createElement('i'); e.setAttribute('data-v', v); e.setAttribute('data-k', 'ef'); alDiaTocar(e); MIS_TODOS = false; const t = document.getElementById('modal-box').textContent; closeModal(); return t; }, I);
  T(/CLIENTE DIC ISA/.test(r) && /CLIENTE ENE ISA/.test(r) && !/CARO/.test(r), '1h tocar el punto en «👑 Ver todos» muestra sus ventas', r);
  await p.evaluate(v => { window.MIS25_PRUEBA = 1; MIS_EF_ABIERTO = false; document.getElementById('mis-vendedor').value = v; renderMis(); }, C); await p.waitForFunction(() => window.M25 && M25.armado(), null, { timeout: 8000 }).catch(() => {});
  r = await p.evaluate(() => { const a = (document.querySelector('[data-f=efe]') || {}).textContent || ''; if (window.M25) M25.ver('efe'); const t = document.getElementById('modal-box').textContent; closeModal(); return [a, t]; });
  T(/\+ Bs 900 de diciembre sin entregar/.test(r[0]) && /De diciembre, sin entregar/.test(r[1]) && /CLIENTE DIC CARO/.test(r[1]) && !/Todo rendido/.test(r[1]), '1k en el diseño nuevo de Mis pedidos, igual', r);
  await p.context().close();
  p = await abrir('2026-11-10T18:00:00Z', [V('o1', I, 'CLIENTE OCT', { fecha: '2026-10-20', ts: Date.parse('2026-10-15T15:00:00Z'), cob: [{ monto: 500, fecha: '2026-10-20' }] })], { clave: 1 });
  r = await ef(p, I); T(r.sev === 'v', '1i un mes cerrado (octubre) no se le pide a nadie', r); await p.context().close();
  p = await abrir('2026-12-01T07:00:00Z', [V('n1', I, 'CLIENTE NOV', { fecha: '2026-11-20', ts: Date.parse('2026-11-12T15:00:00Z'), cob: [{ monto: 500, fecha: '2026-11-20' }] }), V('n2', C, 'CLIENTE MADRUGADA', { ts: Date.parse('2026-12-01T05:00:00Z'), cob: [{ monto: 300, fecha: '2026-12-01' }] })], { clave: 1 });
  r = [await ef(p, I, '2026-11-30'), await ef(p, C, '2026-11-30')]; T(r[0].bs === 500 && r[0].dias === 10 && r[0].sev === 'r' && r[1].sev === 'v', '1j la foto del lunes 30/11 sacada a la madrugada del 1° se juzga con noviembre, una sola vez', r); await p.context().close();
  /* (revisión) retiros a caballo de los dos meses y el chofer: lo mismo que el Cuadre de enero (le queda en la mano + faltante de diciembre), una sola vez */
  p = await abrir('2027-01-09T18:00:00Z', [
    V('a1', I, 'DIC I', { cob: [{ monto: 500, fecha: '2026-12-30' }] }), V('a2', I, 'ENE I', { fecha: '2027-01-05', ts: Date.parse('2027-01-02T13:00:00Z'), cob: [{ monto: 300, fecha: '2027-01-02' }] }), RET('ra', I, 500, '2027-01-02'),
    V('b1', C, 'DIC C', { cob: [{ monto: 500, fecha: '2026-12-30' }] }), V('b2', C, 'ENE C', { fecha: '2027-01-05', cob: [{ monto: 300, fecha: '2027-01-01' }] }), RET('rb', C, 200, '2027-01-02'),
    V('c1', M, 'DIC M', { cob: [{ monto: 500, fecha: '2026-12-30' }] }), V('c2', M, 'ENE M', { fecha: '2027-01-05', cob: [{ monto: 300, fecha: '2027-01-02' }] }), RET('rc', M, 200, '2027-01-08'),
    V('d1', 'Jonathan Monje', 'DIC EN LA PUERTA', { cob: [{ monto: 400, fecha: '2026-12-29', recibio: 'Omar' }] })], { clave: 1 });
  r = { i: await ef(p, I), c: await ef(p, C), m: await ef(p, M), j: await ef(p, 'Jonathan Monje'),
    cu: await p.evaluate(() => { const o = {}; cuadreEfectivo({ modo: 'mes', val: '2027-01' }, '').filas.forEach(x => { o[x.nombre] = r2(x.falta + x.faltAnt); }); return o; }) };
  T(r.i.bs === 300 && !/diciembre/.test(r.i.s) && r.c.bs === 600 && /300 de diciembre/.test(r.c.s) && r.m.bs === 600 && /500 de diciembre/.test(r.m.s), '1l un retiro de enero que tapó lo de diciembre (entero o en parte) no se cuenta dos veces', [r.i, r.c, r.m]);
  T(r.cu[I] === r.i.bs && r.cu[C] === r.c.bs && r.cu[M] === r.m.bs, '1m da lo mismo que el Cuadre de enero: lo que le queda + el faltante de diciembre', r.cu);
  T(r.j.sev === 'v', '1n lo de diciembre que cobró el chofer en la puerta no es de la vendedora', r.j);
  await p.context().close();

  console.log('── 2. Lo que no se carga');
  const D = '2027-01-05', X = (id, o) => V(id, I, 'CLIENTE ' + id.toUpperCase(), Object.assign({ fecha: D, entregado: false, ts: Date.parse('2027-01-02T15:00:00Z'), vehiculo: 'CARRY', chofer: 'Omar' }, o));
  const colch = (n, o) => [Object.assign({ desc: 'COLCHON SOFT', medida: '140x190', cant: n, precio: 0, chk: 'ok' }, o)];
  p = await abrir('2027-01-04T13:00:00Z', [], { clave: 1 });
  const veh = await p.evaluate(() => Object.keys(VEHICULOS));
  const L2 = [X('v1', { vehiculo: veh[0], productos: colch(2) }), X('r1', { oc: 'ATC 01-001', cliente: 'PARA RECOGER', vehiculo: veh[0], productos: colch(1, { atc: { motivo: 'Hundimiento' } }) }),
    X('d1', { oc: 'ATC 01-002', cliente: 'PARA DEVOLVER', vehiculo: veh[0], productos: [{ desc: 'COLCHON DEVUELTO', medida: '160x190', cant: 1, chk: 'ok', atc: { motivo: 'Hundimiento', pdev: D, pturno: 'AM', rec: '2026-12-28' } }] }),
    X('t1', { cliente: 'PASA A BUSCAR', vehiculo: '', chofer: '', direccion: 'EL CLIENTE RETIRA DE FABRICA PTF', productos: colch(3) }),
    X('r2', { oc: 'ATC 01-003', cliente: 'SOLO RECOJO', vehiculo: veh[1], turno: 'PM', productos: [{ desc: 'COLCHON ROTO', medida: '105x190', cant: 1, atc: { motivo: 'Hundimiento' } }] }),
    X('p1', { oc: 'RPT 01-001', cliente: 'Mia Plaza', vehiculo: veh[2], observaciones: 'EL CLIENTE LO RECOGE EN TIENDA', productos: [{ desc: 'COLCHON REPOSICION', medida: '90x190', cant: 1, chk: 'ok' }] })];
  await p.evaluate(L => { window.apiList = () => Promise.resolve({ ok: true, pedidos: JSON.parse(JSON.stringify(L)) }); return refrescarEstado(); }, L2); await p.waitForTimeout(150);
  r = await p.evaluate(() => { const t = envioTexto('manana'), i = t.indexOf('TOTAL A CARGAR'); return [t, t.slice(i)]; });
  T(/TOTAL A CARGAR\*\s+·\s+4 unidades/.test(r[1]) && /COLCHON SOFT 140x190\s+×2/.test(r[1]) && /COLCHON DEVUELTO 160x190\s+×1/.test(r[1]) && /COLCHON REPOSICION/.test(r[1]), '2a el total del WhatsApp: 4 (venta 2 + devolución 1 + reposición 1)', r[1]);
  T(/TRAER DEL CLIENTE[\s\S]*PARA RECOGER: 1× COLCHON SOFT[\s\S]*SOLO RECOJO[\s\S]*LO RETIRA EL CLIENTE[\s\S]*PASA A BUSCAR: 3×/.test(r[1]), '2b aparte, lo que se trae y lo que retira el cliente', r[1]);
  T(/6 pedidos\s+·\s+9 unidades/.test(r[0]), '2c las unidades del día siguen siendo todas (9)', r[0].slice(0, 300));
  r = await p.evaluate(() => { showView('admin'); CV_DIA = 'manana'; CARGA_DIA = 'manana'; abrirCarga(); const q = s => [...document.querySelectorAll('#carga-body ' + s)];
    return { chk: q('input[data-k]').map(i => i.dataset.k.split('|').slice(1, 3).join('|') + '=' + i.dataset.u), rec: q('.carga-cam .carga-fuera[data-que=rec]').map(e => e.closest('.carga-cam').dataset.veh + ':' + e.textContent), ret: q('.carga-fuera[data-que=ret]').map(e => e.textContent), sinCam: q('.carga-cam[data-veh="Sin vehículo"]').length }; });
  T(r.chk.sort().join(';') === [veh[0] + '|COLCHON DEVUELTO 160x190=1', veh[0] + '|COLCHON SOFT 140x190=2', veh[2] + '|COLCHON REPOSICION 90x190=1'].sort().join(';'), '2d la Lista de carga: se tilda solo lo que se carga (el recojo no suma al colchón igual)', r);
  T(r.rec.length === 2 && r.rec.some(t => t.startsWith(veh[0]) && /Traer del cliente/.test(t) && /PARA RECOGER/.test(t)) && r.rec.some(t => t.startsWith(veh[1]) && /SOLO RECOJO/.test(t)) && r.ret.length === 1 && /Lo retira el cliente/.test(r.ret[0]) && /PASA A BUSCAR/.test(r.ret[0]) && r.sinCam === 0, '2e se ven aparte, el recojo en el camión que va', r);
  r = await p.evaluate(veh => { closeCarga(); const a = cargaVivaDatos(), x = a.porK[veh[0]], y = a.porK[veh[1]]; const o = [x.total, x.est, x.paradas, y.total, y.est, y.paradas, a.pedidos, (a.retira || []).length];
    x.lineas.forEach(l => cargaChkPoner(l.key, true)); const d = cargaVivaDatos().porK[veh[0]]; return { o, d: [d.est, d.dentro, d.total] }; }, veh);
  T(JSON.stringify(r.o) === JSON.stringify([3, 'carga', 3, 0, 'nada', 1, 6, 1]), '2f los camiones: 3 bultos en el primero; el que solo va a traer, ninguno', r);
  T(r.d.join() === 'ok,3,3', '2g con lo suyo tildado, el camión figura completo', r);
  r = await p.evaluate(v => { const q = findById('r1'), t = findById('r2'); return [depCargado(q, q.productos[0]).u, adelantoCargadoEntero(q), adelantoCargadoEntero(t), adelantoCargadoEntero(findById('v1')), cargaChkKey('2027-01-05', v, 'COLCHON SOFT 140x190', '', 'AM')]; }, veh[0]);
  T(r[0] === 0 && !r[1] && !r[2] && r[3] === true && r[4] === '2027-01-05|' + veh[0] + '|COLCHON SOFT 140x190', '2h la tilde del colchón igual no da por cargado el recojo (ni lo adelanta); las claves no cambian', r);
  r = await p.evaluate(veh => { CV_3D = false; CV_ARMADA = false; CV_SEL = veh[1]; cargaVivaPintar(); const t = document.getElementById('cv-panel').textContent; const B = blokiCargar({ t: '', dia: '2027-01-05' }); return [t, B.h, B.filas.map(f => f.s).join('|'), B.sub.join('|')]; }, veh);
  T(/SOLO RECOJO/.test(r[0]) && /Nada para cargar/.test(r[0]) && !/Ningún pedido/.test(r[0]), '2i el panel del camión que solo va a traer lo dice', r[0]);
  T(/falta cargar <b>1<\/b>/.test(r[1]) && !/ROTO/.test(r[2]) && /traer del cliente[^|]*PARA RECOGER, SOLO RECOJO/.test(r[3]) && /PASA A BUSCAR/.test(r[3]), '2j Bloki: falta solo lo que se carga, y lo otro aparte', r);
  r = await p.evaluate(veh => { const D = cargaVivaDatos(); document.querySelector('#carga-viva .cv-caja') && cv3dColsPintar(D); const c = [...document.querySelectorAll('#cv-cols .cvc')]; return [c.filter(e => e.dataset.k === veh[1]).map(e => e.textContent).join(), (document.getElementById('cv-cols') || {}).textContent || '']; }, veh);
  T(/Traer del cliente/.test(r[0]) && !/Ningún pedido/.test(r[0]) && /Lo retira el cliente/.test(r[1]), '2k las fichas de los camiones en 3D, igual', r);
  r = await p.evaluate(() => { const f = (d, o) => cargaFuera({ id: 'z', oc: 'OC 01-900', vendedor: 'Isabel Robledo', fecha: '2027-01-05', direccion: d, observaciones: o || '', productos: [] });
    return [f('Barrio El Retiro, calle 3 #45'), f('Av. El Recojo 120'), f('URB. RETIRO casa 8'), f('Barrio El Retiro', 'EL CLIENTE LO RETIRA DE FABRICA'), f('RETIRA DE TIENDA MIA PLAZA'), f('RETIRO EN FABRICA'), f('Calle 1')]; });
  T(r.join('|') === '|||ret|ret|ret|', '2l «Barrio El Retiro» es una dirección: ese pedido se carga; el que de verdad retira, no', r);
  await p.context().close();

  console.log('── 3. Mis pedidos: cada una lo suyo');
  const L3 = [V('m1', I, 'CLIENTE DE ISABEL'), V('m2', C, 'CLIENTE DE CAROLA'), V('m3', 'Eduardo Añez', 'CLIENTE DE EDUARDO')];
  const mira = async q => { const p = await abrir('2027-01-04T15:00:00Z', L3, Object.assign({ fl: { QUIEN_PRUEBA: 1 } }, q)); await p.evaluate(() => { try { quienCerrar(); } catch (e) {} showView('mis'); window.__v = '';
    new MutationObserver(() => { const t = document.getElementById('view-mis').textContent; ['CAROLA', 'EDUARDO', 'ISABEL'].forEach(n => { if (t.indexOf('CLIENTE DE ' + n) >= 0 && __v.indexOf(n) < 0) __v += n + ' '; }); }).observe(document.getElementById('view-mis'), { childList: true, subtree: true, characterData: true }); }); await p.waitForTimeout(150); return p; };
  const est = p => p.evaluate(() => ({ campo: document.getElementById('mis-vendedor').value, mem: getVendedorMem(), ve: document.getElementById('mis-lista').textContent, vio: __v, toast: document.getElementById('toast').textContent, btn: (document.querySelector('#mis-nosos button') || {}).textContent || '' }));
  const escribe = async (p, t) => { await p.click('#mis-vendedor'); await p.keyboard.press('Control+A'); await p.keyboard.type(t); await p.waitForTimeout(80); };
  p = await mira({ v: I }); r = await est(p); T(r.campo === I && /CLIENTE DE ISABEL/.test(r.ve) && !r.btn, '3a entra con lo suyo, sin carteles', r);
  await p.click('#mis-vendedor'); await p.keyboard.press('Control+A'); await p.keyboard.type('Carola Chave'); r = await est(p);
  T(r.campo === 'Carola Chave' && !r.btn && r.mem === I, '3b mientras escribe no la molesta', r);
  await p.keyboard.type('z'); await p.waitForTimeout(80); r = await est(p);
  T(r.campo === I && r.mem === I && !/CAROLA/.test(r.vio) && /CLIENTE DE ISABEL/.test(r.ve), '3c con el nombre entero de otra vuelve al suyo: no alcanzó a verse ni quedó recordado', r);
  T(/solo tus pedidos/i.test(r.toast) && /¿No sos Isabel\?/.test(r.btn), '3d lo dice, con «¿No sos Isabel?»', r);
  for (let i = 0; i < 9; i++) await p.keyboard.press('Backspace'); r = await est(p); T(r.campo === 'Isabe' && r.mem === I, '3e borrar letras de su nombre, como siempre', r);
  await escribe(p, 'eduardo anez'); r = await est(p); T(r.campo === I && !/EDUARDO/.test(r.vio), '3f tampoco los de Eduardo, sin tildes ni mayúsculas', r);
  await p.evaluate(() => { document.getElementById('mis-vendedor').blur(); setVendedorMem('Carola Chavez'); document.getElementById('mis-vendedor').value = ''; renderMis(); }); r = await est(p); T(r.campo === I && !/CAROLA/.test(r.vio), '3g un nombre recordado por otro lado no abre lo de otra', r);
  await p.click('#mis-nosos button', { timeout: 3000 }).catch(() => {}); await p.locator('#quien .quien-b', { hasText: C }).click({ timeout: 3000 }).catch(() => {}); await p.waitForTimeout(150); r = await est(p);
  T(r.campo === C && r.mem === C && /CLIENTE DE CAROLA/.test(r.ve) && !r.btn, '3h «¿No sos Isabel?» cambia de persona (computadora compartida)', r); await p.context().close();
  for (const [q, n] of [[{ rol: 'logistica' }, 'Logística'], [{ rol: 'admin' }, 'Administración'], [{ rol: 'conta' }, 'Contabilidad'], [{ v: 'Eduardo Añez' }, 'Eduardo'], [{ v: 'ROHO' }, 'ROHO'], [{ v: I, clave: 1 }, 'con la contraseña'], [{}, 'sin nombre elegido'], [{ v: I, fl: {} }, 'sin la ventana de quién usa el panel']]) {
    p = await mira(q); await escribe(p, C); r = await est(p); T(r.campo === C && /CLIENTE DE CAROLA/.test(r.ve) && !r.btn, '3i ' + n + ': igual que hoy', r); await p.context().close(); }
  T(!er.length, 'sin errores en la página', er);
  await b.close(); console.log('\n' + ok + ' bien · ' + mal + ' mal'); process.exit(mal ? 1 : 0);
})().catch(e => { console.error(e); process.exit(2); });
