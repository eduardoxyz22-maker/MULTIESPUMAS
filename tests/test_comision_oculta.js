/* 🙈 LA COMISIÓN NO SE VE EN MIS PEDIDOS (31/12; dueño: «que ni un vendedor pueda ver su comisión, y su % hasta nuevo aviso»). Con el diseño 25 y con el de
   antes, con y sin la contraseña puesta: ni el monto, ni el %, ni los escalones, ni el monto del bono, en la pantalla o en lo que se abre. La meta
   sigue. Datos inventados (`mis25_datos.js`).  node tests/test_comision_oculta.js */
const pw=require('playwright'),path=require('path'),D=require('./mis25_datos.js'); let ok=0,mal=0; const T=(c,n,x)=>{ if(c){ ok++; console.log('✓ '+n); } else { mal++; console.log('✗ '+n, JSON.stringify(x===undefined?'':x).slice(0,900)); } };
const URL='file://'+(process.env.PEDIDOS||path.join(__dirname,'..','pedidos.html')); const er=[];
const F={ MIS_TOP_PRUEBA:1, AL_DIA_PRUEBA:1, AL_DIA_PALABRAS_PRUEBA:1, AL_DIA_BONO_PRUEBA:1, META_DIA_PRUEBA:1, COM_ESCALERA_PRUEBA:1, TD_ENT_PRUEBA:1, MIS_COBRAR_PRUEBA:1 };
(async()=>{ const b=await pw.chromium.launch();
  const abrir=async o=>{ const p=await (await b.newContext({viewport:{width:1366,height:900},timezoneId:'America/La_Paz',reducedMotion:'reduce'})).newPage(); p.on('pageerror',e=>er.push(e.message));
    await p.route(/^https?:/,r=>r.abort()); await p.clock.setFixedTime(new Date('2026-12-30T22:20:00Z')); await p.addInitScript(o=>Object.assign(window,o),Object.assign({MIS25_PRUEBA:1},F,o)); await p.goto(URL); await p.waitForTimeout(300);
    await p.evaluate(L=>{ CARGA_GEN++; clearTimeout(CARGA_TIMER); clearInterval(AUTO_TIMER); CARGA_ESTADO='ok'; CONNECTED=true; window.autoAbrirAvisos=()=>{}; window.apiSave=()=>Promise.resolve({ok:true}); window.apiList=()=>Promise.resolve({ok:true,pedidos:L});
      return refrescarEstado().then(()=>{ UNLOCKED=false; setVendedorMem('Isabel Robledo'); showView('mis'); document.getElementById('mis-vendedor').value='Isabel Robledo'; renderMis(); closeModal(); }); },D());
    if(o.MIS25_PRUEBA!==0) await p.waitForFunction(()=>window.M25 && document.querySelector('.m25-on') && document.querySelector('.m25-gr'),{timeout:25000}); return p; };
  /* todo lo que se ve y todo lo que se abre */
  const leer=p=>p.evaluate(async()=>{ const w=ms=>new Promise(r=>setTimeout(r,ms)), mis=document.getElementById('view-mis'); [...mis.querySelectorAll('details')].forEach(d=>d.open=true); const pant=mis.innerText+' '+[...mis.querySelectorAll('[aria-label],[title]')].filter(e=>e.getClientRects().length).map(e=>(e.getAttribute('aria-label')||'')+' '+(e.title||'')).join(' '), ab={};
    for(const f of [...new Set([...document.querySelectorAll('#m25 [data-f]')].map(e=>e.dataset.f))]){ const e=[...document.querySelectorAll('#m25 [data-f]')].find(x=>x.dataset.f===f); if(!e) continue; e.click(); await w(30); ab[f]=document.getElementById('modal').classList.contains('on')?document.getElementById('modal-box').innerText:''; closeModal(); await w(95); }
    if(window.M25 && document.getElementById('m25')) for(const k of ['calc','sig','niv','sem','check','pre','dia']){ closeModal(); await w(95); document.getElementById('modal-box').innerHTML=''; M25.ver(k); await w(30); ab['ver:'+k]=document.getElementById('modal-box').innerText; } closeModal();
    const o=misComisionDatos('Isabel Robledo'); return { pant, ab, to:o.to, bo:o.bo, pc:o.pc, met:o.meta, com:!!document.getElementById('mis-com') }; });
  const nm=n=>Math.round(n).toLocaleString('es-BO').replace(/\./g,'\\.');
  const malo=(r)=>{ const re=new RegExp('comisi|escal[oó]n|(^|\\D)('+[r.to,r.bo].filter(x=>x>1).map(nm).join('|')+')(\\D|$)|(^|[^\\d])'+String(r.pc).replace('.',',')+'\\s*%','i'), L=[]; const m=re.exec(r.pant); if(m) L.push(['pantalla',r.pant.slice(Math.max(0,m.index-60),m.index+60)]);
    Object.keys(r.ab).forEach(k=>{ const q=re.exec(r.ab[k]); if(q) L.push([k,r.ab[k].slice(Math.max(0,q.index-60),q.index+60)]); }); return L; };
  await Promise.all([
  (async()=>{ const r=await leer(await abrir({})); T(r.com && r.to>0 && malo(r).length>3,'0. prendida, la prueba la encuentra (control)',r.to); })(),
  (async()=>{ const p=await abrir({COM_OCULTA_PRUEBA:1}), r=await leer(p), m=malo(r); T(!r.com && !m.length,'1. diseño nuevo: nada de la comisión en la pantalla ni en lo que se abre ('+Object.keys(r.ab).length+' ventanas)',m);
    T(new RegExp(nm(r.met)).test(r.pant) && /presupuesto|mínima/i.test(r.pant),'2. la meta sigue a la vista'); T(['calc','sig','niv'].every(k=>!r.ab['ver:'+k]) && /Bono Titanio/.test(r.ab['ver:sem']),'3. las ventanas de la comisión no abren; la de los lunes, sin monto',r.ab['ver:sem']);
    T(await p.evaluate(()=>document.getElementById('m25-com').hidden && !document.getElementById('m25-pre').hidden),'4. sin hueco: la caja de la comisión no está');
    const u=await p.evaluate(()=>{ UNLOCKED=true; renderMis(); return document.getElementById('view-mis').innerText; }); T(!/comisi/i.test(u),'5. con la contraseña puesta tampoco'); })(),
  (async()=>{ const r=await leer(await abrir({COM_OCULTA_PRUEBA:1,MIS25_PRUEBA:0})), m=malo(r); T(!r.com && !m.length,'6. el diseño de antes tampoco la muestra',m); })(),
  (async()=>{ const p=await abrir({COM_OCULTA_PRUEBA:1}); const r=await p.evaluate(()=>{ UNLOCKED=true; const C=ccmCuenta('2026-12'); return C.filas.some(f=>f.to>0) && COM_VENDEDORA_VE===false; }); T(r,'7. la cuenta de gerencia sigue, y de fábrica viene apagada'); })()]);
  T(!er.length,'8. sin errores',er.slice(0,3)); console.log('\n== '+ok+' bien · '+mal+' mal =='); await b.close(); process.exit(mal?1:0); })();
