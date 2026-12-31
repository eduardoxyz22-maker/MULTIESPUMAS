/* 🤖🎨 LAS ASISTENCIAS DE CLAUDE CON EL DISEÑO NUEVO PUESTO (31/12; dueño: «verificaciones, comprobaciones y asistencia que hace Claude en el
   panel no se debían romper»). Las pruebas de cada asistencia corren con el diseño apagado: acá se comprueba que con Mis pedidos 25, Ventas 23,
   Cuadre 22 y ATC 24 prendidos cada una SE VE y SE ABRE, en compu y en celular. Datos inventados, servidor de mentira, reloj clavado.
   node tests/test_ia_con_diseno.js */
const pw = require('playwright'), path = require('path'); let ok = 0, mal = 0;
const T = (c, n, x) => { c ? ok++ : mal++; console.log((c ? '  ok  ' : '  MAL ') + n + (c ? '' : ' → ' + JSON.stringify(x === undefined ? '' : x).slice(0, 500))); };
const URL = 'file://' + (process.env.PEDIDOS || path.join(__dirname, '..', 'pedidos.html')), FOTOS = process.env.FOTOS;
const FL = { MIS25_PRUEBA: 1, MIS_TOP_PRUEBA: 1, CUA22_PRUEBA: 1, VTA23_PRUEBA: 1, MAY23_PRUEBA: 1, ATC24_PRUEBA: 1, CX_TOP_PRUEBA: 1, CX_CHIPS2_PRUEBA: 1, CTA_ANCHA_PRUEBA: 1, CTA_NAV_PRUEBA: 1, MODAL_PIE_PRUEBA: 1,
  IAC_SUBIR_PRUEBA: 1, OBS_IA_PRUEBA: 1, ATF_PRUEBA: 1, RET_IA_PRUEBA: 1, ATC_IA_PRUEBA: 1 };
(async () => {
  const b = await pw.chromium.launch(), er = [];
  const una = async (W, H) => {
    const c = await b.newContext({ viewport: { width: W, height: H }, timezoneId: 'America/La_Paz', hasTouch: W < 900, reducedMotion: 'reduce' }), p = await c.newPage(); p.setDefaultTimeout(9000);
    p.on('pageerror', e => er.push(W + ' ' + e.message)); await p.route(/^https?:/, r => r.abort()); await p.clock.setFixedTime(new Date('2026-12-30T15:00:00Z'));
    await p.addInitScript(o => Object.assign(window, o), FL); await p.goto(URL); await p.waitForTimeout(300);
    await p.evaluate(() => {
      CARGA_GEN++; clearTimeout(CARGA_TIMER); CARGA_ESTADO = 'ok'; CONNECTED = true; SERVER_VER = SCRIPT_VERSION_ESPERADA; window.__ped = []; window.__sav = [];
      window.apiList = () => Promise.resolve({ ok: true, pedidos: STATE }); window.apiSave = q => { __sav.push(q.id); return Promise.resolve({ ok: true, pedido: q }); };
      window.apiPost = q => { __ped.push(q); const R = { ok: true, res: {} };
        if (q.action === 'iaComprobantes') (q.fotos || []).forEach(f => { R.res[f] = q.que === 'recibo' ? { rec: 1, L: [{ n: '3801', m: 900 }], dm: 0 } : { cp: true, le: true, m: 1500, ban: 'BISA', f: '2026-12-29', ref: '99887766' }; });
        if (q.action === 'atcFotos') R.ia = { motivo: 'Hundimiento', ve: 'Se ve el colchón hundido al medio', nocubre: false, parrafo: 'Hundimiento al centro.', falta: '' };
        return Promise.resolve(R); };
      const P = (id, oc, v, cli, x) => Object.assign({ id, oc, vendedor: v, cliente: cli, celular: '70000001', fecha: '2026-12-31', turno: 'AM', ts: Date.parse('2026-12-29T14:00:00Z'), zona: 'Norte', saldo: 0, acuenta: 0, pagado: true, metodoPago: 'Efectivo 500 @2026-12-29 #9101', nota: '9101', observaciones: '', fotos: [], productos: [{ desc: 'COLCHON TITANIO ICE', medida: '140x190', codigo: 'CH1200', cant: 1, precio: 2500 }] }, x);
      const a = P('V1', 'OC 12-801', 'Isabel Robledo', 'Tito Vaca', { metodoPago: 'QR BISA 2500 @2026-12-29 #9101 %fotoqr1' }), o = P('V2', 'OC 12-802', 'Isabel Robledo', 'Rosa Lima', { nota: '9102', metodoPago: 'Efectivo 2500 @2026-12-29 #9102' });
      cmpPoner(o, [{ id: 'c1', t: 'Llevarle las fundas el sábado', d: '2026-12-30', c: 'le llevo las fundas', a: 1, e: '' }]); oiaPoner(o, { t: 1, a: [{ c: 'dia', t: 'La nota dice viernes y está para el jueves' }] });
      const t = P('A1', 'ATC 12-803', 'Isabel Robledo', 'Paz Rios', { nota: '', metodoPago: '', pagado: false, fotos: ['fotoatc1'] }); t.productos[0].atc = { mot: 'Otro', det: 'Se hunde al medio del colchón', tipo: 'gar', fcom: '2026-03-10', r_col: 1, fot: ['fotoatc1'] };
      const av = { id: CTA_AV_ID, fecha: '', cliente: 'avisos', observaciones: JSON.stringify({ v: 1, a: [{ id: 'avA', pid: 'V1', vend: 'Isabel Robledo', cli: 'Tito Vaca', nota: '9101', oc: 'OC 12-801', m: 2500, met: 'QR', ban: 'BISA', f: '2026-12-29', k: 'V1|0', t: Date.parse('2026-12-30T13:00:00Z'), tx: ['la foto dice Bs 1.500,00 y está anotado Bs 2.500,00'], ks: ['mm'], fs: ['fotoqr1'], fx: [{ k: 'mm', m: 1500 }] }] }) };
      STATE = [a, o, t, av]; try { STATE_GEN++; } catch (e) {} setVendedorMem('Isabel Robledo'); quienRol(''); try { localStorage.setItem('me_mis_vendedor', 'Isabel Robledo'); } catch (e) {}
    });
    const ve = s => p.evaluate(s => { const L = [...document.querySelectorAll(s)].filter(e => { const r = e.getBoundingClientRect(); return r.width > 20 && r.height > 8 && getComputedStyle(e).visibility !== 'hidden'; }); return L.map(e => e.innerText.replace(/\s+/g, ' ').trim()).join(' | '); }, s);
    let nf = 0; const foto = async () => { if (FOTOS) await p.screenshot({ path: FOTOS + '/iad_' + W + '_' + (++nf) + '.png' }); };
    /* 1. Mis pedidos: los tres avisos de Claude en «Para hacer», y cada uno abre lo suyo */
    await p.evaluate(() => { showView('mis'); renderMis(); }); await p.waitForFunction(() => window.M25 ? document.querySelector('.m25-on, #m25-tar') : document.querySelector('#mis-top'), null, { timeout: 8000 }).catch(() => {}); await p.waitForTimeout(300);
    await p.evaluate(() => { MIS_HACER_MAS = true; renderMis(); }); await p.waitForTimeout(150); const hac = await ve('#m25-tar, #mis-top'); await foto();
    T(/Contabilidad te pide revisar/.test(hac), W + ' · Mis pedidos: el aviso de que la foto no coincide', hac); T(/prometiste/.test(hac), W + ' · Mis pedidos: lo que prometió al cliente', hac); T(/Claude vio algo/.test(hac), W + ' · Mis pedidos: lo que Claude vio en las observaciones', hac);
    for (const [txt, sel, re] of [['Contabilidad te pide revisar', '.ctav-it', /1\.500/], ['prometiste', '#modal.on .modal-b', /fundas/], ['Claude vio algo', '#modal.on .modal-b', /viernes/]]) {
      const hizo = await p.evaluate(txt => { let mejor = null, n = 99; document.querySelectorAll('#m25-tar button, #mis-top button').forEach(b => { let x = b; for (let i = 0; i < 4 && x; i++, x = x.parentElement) if (x.innerText && x.innerText.includes(txt)) { if (i < n && !/^Ver \d+ más|Ver menos/.test(b.innerText)) { n = i; mejor = b; } break; } }); if (!mejor) return false; mejor.click(); return true; }, txt); await p.waitForTimeout(250);
      const v = await ve(sel); T(hizo && re.test(v), W + ' · y «' + txt + '» se abre', [hizo, v]); if (txt[0] === 'C') await foto(); await p.evaluate(() => closeModal()); await p.waitForTimeout(120);
    }
    /* 2. la ficha de la ATC: Claude mira las fotos */
    await p.evaluate(() => { showView('atc'); document.getElementById('atc-mes').value = '2026-12'; renderAtc(); }); await p.waitForFunction(() => window.A24, null, { timeout: 8000 }); await p.evaluate(() => { UNLOCKED = true; mostrarBotonesTodos(); renderAtc(); verAtc('A1'); }); await p.waitForTimeout(250);
    let v = await ve('.atf-ficha'); T(/Mirar las fotos/.test(v), W + ' · ATC: «Mirar las fotos» en la ficha nueva', v); await p.click('.atf-btn'); await p.waitForTimeout(350); v = await ve('.atf-ficha'); T(/Hundimiento/.test(v), W + ' · ATC: y dice lo que Claude ve', v); await foto(); await p.evaluate(() => closeModal());
    v = await ve('#atc-ia'); T(v.length > 10, W + ' · ATC: el resumen de Claude para gerencia', v);
    /* 3. Contabilidad: las fotos con IA se abren desde los botones nuevos, y la ficha lee lo que se le sube */
    await p.evaluate(() => { showView('conta'); segSet('cta-tab', 'ventas'); setContaTab('ventas'); renderConta(); }); await p.waitForFunction(() => window.V23 && document.querySelector('.v23-on'), null, { timeout: 8000 }); await p.waitForTimeout(250);
    const bt = await p.evaluate(() => { const B = [...document.querySelectorAll('#cta-pane-ventas button')].filter(b => b.offsetWidth && /Comprobantes/.test(b.innerText) && !/anotado|sin foto/i.test(b.innerText)); if (!B.length) return 0; B[0].click(); return 1; }); await p.waitForTimeout(300);
    v = await ve('#comps-ia-btn'); T(bt && /Revisar las fotos con IA/.test(v), W + ' · Ventas → Comprobantes → «Revisar las fotos con IA»', [bt, v]); await p.evaluate(() => { document.getElementById('comps-ia-btn').click(); }); await p.waitForTimeout(400); v = await ve('#iac-cuerpo'); T(v.length > 20, W + ' · y abre la revisión', v); await foto(); await p.evaluate(() => closeModal());
    await p.evaluate(() => { iasPegada('V1', 'fotoqr1'); showContaModal('V1'); }); await p.waitForTimeout(600); v = await ve('.ias-peg'); T(/1\.500/.test(v), W + ' · ficha: la foto de un pago se lee sola y dice lo que no coincide', v); await foto(); await p.evaluate(() => closeModal());
    T(await p.evaluate(() => __ped.some(q => q.action === 'iaComprobantes' && (q.fotos || []).includes('fotoqr1'))), W + ' · la lectura se le pide a Claude sola');
    /* 4. el recibo del retiro */
    v = await p.evaluate(async () => { await riaPedir(['fotorec1']); return riaFormHtml({ fotos: ['fotorec1'] }); }); T(/La foto dice/.test(v), W + ' · retiro: lee el recibo', v);
    await c.close();
  };
  await Promise.all([una(1440, 900), una(390, 844)]).catch(e => { mal++; console.log('  MAL se cortó', e.message.slice(0, 400)); });
  T(!er.length, 'sin errores de JavaScript', er); console.log(ok + ' bien · ' + mal + ' mal'); await b.close(); process.exit(mal ? 1 : 0);
})();
