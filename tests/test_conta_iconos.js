/* 🎨 (29/12) Contabilidad con los íconos de línea del Cuadre en vez de los emojis (`ctaIconos`): solo a la vista. */
const pw=require('playwright'),path=require('path'); let ok=0,mal=0; const T=(c,n,x)=>{ if(c) ok++; else { mal++; console.log('  MAL '+n, x===undefined?'':JSON.stringify(x)); } };
const D=(i,o)=>Object.assign({id:'q'+i,ts:Date.parse('2026-12-'+String(10+i%15).padStart(2,'0')+'T15:00:00Z'),fecha:'2026-12-20',turno:'AM',oc:'OC 12-'+String(i).padStart(3,'0'),nota:String(500+i),cliente:'CLIENTE '+i,celular:'7000000'+i,zona:'Norte',vendedor:'Isabel Robledo',productos:[{desc:'COLCHON TITANIO LATEX',medida:'160x190',cant:1,precio:1000}],acuenta:0,saldo:0,pagado:true,metodoPago:'~'+['Efectivo','QR BISA','Tarjeta'][i%3]+' 1000 @2026-12-1'+(i%9)+' #90'+i,registrado:i%2?'SI':''},o||{});
const L=[...Array(9)].map((_,i)=>D(i)).concat([D(20,{pagado:false,saldo:1000,metodoPago:''}),D(30,{vendedor:'Eduardo Añez'}),D(31,{vendedor:'Eduardo Añez',pagado:false,saldo:1000,metodoPago:''})]);
const EMO=/[\u{1F300}-\u{1FAFF}\u231A-\u23FF\u2600-\u2712\u2714-\u27BF\u2B05-\u2B07\u2630]/u;
(async()=>{ const b=await pw.chromium.launch();
  const abrir=async(fl,w)=>{ const c=await b.newContext({viewport:{width:w||1366,height:900}}), p=await c.newPage(); p.er=[]; p.on('pageerror',e=>p.er.push(e.message)); await p.route(/^https:\/\//,r=>r.abort()); await p.clock.setFixedTime(new Date('2026-12-28T15:00:00Z'));
    await p.addInitScript(f=>Object.assign(window,f),fl); await p.goto('file://'+path.resolve(process.env.PEDIDOS||path.join(__dirname,'..','pedidos.html'))); await p.waitForTimeout(400);
    await p.evaluate(A=>{ CARGA_GEN++; clearTimeout(CARGA_TIMER); CARGA_ESTADO='ok'; window.apiList=()=>Promise.resolve(A); STATE=A.slice(); UNLOCKED=true; mostrarBotonesTodos(); llenarSelectContaVendedor(); showView('conta'); },L); await p.waitForTimeout(700); return p; };
  const mirar=p=>p.evaluate(()=>{ const x=s=>[...document.querySelectorAll(s)].filter(e=>e.offsetWidth), t=e=>e.textContent.replace(/\s+/g,' ').trim(); return { tab:x('#cta-tab button').map(t), chip:x('#cx-chips .cx-chip').map(t), gr:x('#cx-grupos .btn').map(t), svg:x('#cta-tab button, #cx-chips .cx-chip, #cx-grupos .btn').filter(e=>!e.querySelector('svg.cta-i')).map(t), dob:x('#cta-tab button, #cx-chips .cx-chip').filter(e=>e.querySelectorAll('svg.cta-i').length>1).length, w:document.documentElement.scrollWidth }; });
  for(const flg of [{CX_CHIPS2_PRUEBA:1,CTA_ICO_PRUEBA:1},{CX_CHIPS2_PRUEBA:1,CTA_ICO_PRUEBA:1,VTA23_PRUEBA:1,CX_TOP_PRUEBA:1}]) for(const w of [1366,820,390]){
    const p=await abrir(flg,w), q=await abrir({CX_CHIPS2_PRUEBA:1},w), n='['+(flg.VTA23_PRUEBA?'diseño 23':'de siempre')+' '+w+'] ', lim=s=>s.replace(new RegExp(EMO.source,'gu'),'').replace(/\uFE0F/g,'').replace(/\s+/g,' ').trim();
    let a=await mirar(p), z=await mirar(q);
    T(a.chip.length>=5 && a.tab.length===4, n+'están las pestañas y los filtros', a); T(![...a.tab,...a.chip,...a.gr].some(x=>EMO.test(x.replace('✓',''))), n+'sin emojis', a); T(!a.svg.length && !a.dob, n+'cada uno con UN ícono', [a.svg,a.dob]);
    T(JSON.stringify(a.chip)===JSON.stringify(z.chip.map(lim)), n+'los mismos filtros, en el mismo orden y con los mismos números', [a.chip,z.chip]); T(a.w<=w, n+'nada se sale de la pantalla', a.w);
    await p.evaluate(()=>{ [...document.querySelectorAll('#cx-chips .cx-chip')].find(e=>/Con saldo/.test(e.textContent)).click(); }); await p.waitForTimeout(200);
    a=await mirar(p); T(await p.evaluate(()=>CX_FILTRO&&CX_FILTRO.k)==='debe' && !a.svg.length && !a.dob, n+'filtra y sigue con sus íconos', a); await p.evaluate(()=>cxFiltro(null));
    await p.evaluate(()=>document.querySelector('#cta-tab [data-val=mayor]').click()); await q.evaluate(()=>document.querySelector('#cta-tab [data-val=mayor]').click()); await p.waitForTimeout(500); a=await mirar(p); z=await mirar(q);
    T(await p.evaluate(()=>contaTab())==='mayor' && a.gr.length>=6 && !a.svg.length && !a.dob, n+'Mayoristas: todos los botones con ícono', a); T(JSON.stringify(a.gr)===JSON.stringify(z.gr.map(lim)), n+'Mayoristas: los mismos botones', [a.gr,z.gr]); T(a.w<=w, n+'Mayoristas entra', a.w);
    await p.evaluate(()=>document.querySelector('#cta-tab [data-val=cuadre]').click()); await p.waitForTimeout(400); T(await p.evaluate(()=>contaTab())==='cuadre', n+'las pestañas andan');
    T(!p.er.length, n+'sin errores', p.er); await p.context().close(); await q.context().close(); }
  const s=await abrir({CX_CHIPS2_PRUEBA:1}); T(await s.evaluate(()=>!document.querySelector('.cta-i') && /📋 Ventas/.test(document.querySelector('#cta-tab').textContent)),'sin la bandera queda como siempre');
  console.log(`\n${ok} bien, ${mal} mal`); await b.close(); process.exit(mal?1:0);
})();
