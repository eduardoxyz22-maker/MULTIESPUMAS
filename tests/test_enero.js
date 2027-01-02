/* 🌅 ENERO · «VUELTA A RUTA» (02/01/2027, diseño de Jarvis, Drive «27 · Enero»). La cabecera con Santa Cruz al amanecer y el camión, del 2 al 31/1.
   SOLO DIBUJO: si la imagen no carga queda la calle de siempre. */
const pw=require(process.env.PLAYWRIGHT||'playwright'), path=require('path'), fs=require('fs');
let bien=0, mal=0; const ok=(c,t,d)=>{ if(c){ bien++; console.log('✓ '+t); } else { mal++; console.log('✗ '+t+(d!==undefined?' · '+JSON.stringify(d):'')); } };
(async()=>{
  const src=fs.readFileSync(path.join(__dirname,'../enero/ruta.js'),'utf8');
  ok(!/fetch\(|XMLHttpRequest|localStorage|apiPost|apiSave|STATE|https?:/.test(src), '0a el archivo solo dibuja: ni red, ni guardado, ni datos del panel');
  const b=await pw.chromium.launch();
  async function abrir(f, o){ o=o||{}; const c=await b.newContext({ viewport:{ width:o.w||1480, height:o.h||950 }, timezoneId:'America/La_Paz', reducedMotion:o.quieto?'reduce':'no-preference' }); const p=await c.newPage(); p.er=[]; p.on('pageerror',e=>p.er.push(e.message));
    await c.route(/^https?:/, r=>r.abort()); if(o.sinCamion) await c.route(/camion\.webp/, r=>r.abort());
    await p.clock.install({ time:new Date(f) }); await p.addInitScript(x=>{ if(!x.no) window.ENERO_PRUEBA=1; window.NOCHE_DIC_PRUEBA=1; if(x.liv) localStorage.setItem('me_liviano','1'); }, { no:!!o.apagado, liv:!!o.liviano });
    await p.goto('file://'+path.join(__dirname,'../pedidos.html')); await p.clock.runFor(1200); await p.waitForTimeout(500); await p.clock.runFor(300); return p; }
  const ver=p=>p.evaluate(()=>{ const h=document.querySelector('.header'), c=h.querySelector('.ene-capa'), r=h.querySelector('.h-ruta'); return { tema:/tema-([a-z-]+)/.exec(document.documentElement.className)[1], capa:!!c && getComputedStyle(c).visibility==='visible', ok:h.classList.contains('ene-ok'), calle:getComputedStyle(r).visibility,
    alto:c?Math.round(c.getBoundingClientRect().height):0, debe:Math.round(r.getBoundingClientRect().bottom-h.getBoundingClientRect().top), clic:c?getComputedStyle(c).pointerEvents:'', ancho:document.documentElement.scrollWidth-innerWidth }; });
  let p=await abrir('2027-01-02T14:00:00-04:00'), r=await ver(p);
  ok(r.tema==='enero' && r.ok && r.capa && r.calle==='hidden', '1a el 2/1 sale la cabecera de enero y la calle de antes se esconde', r);
  ok(Math.abs(r.alto-r.debe)<=2 && r.clic==='none' && r.ancho<=0, '1b la escena mide justo la cabecera, no recibe clics y nada se sale', r);
  const t=await p.evaluate(()=>eneroRuta().tiempo); await p.clock.runFor(1500); await p.waitForTimeout(150); const t2=await p.evaluate(()=>eneroRuta().tiempo); ok(t2!==t, '1c el camión se mueve', [t,t2]);
  const col=await p.evaluate(()=>{ eneroRuta().mostrar(5.52); const c=eneroRuta().lienzo, x=c.getContext('2d'), a=x.getImageData(Math.round(c.width*.5), Math.round(c.height*.8), 1, 1).data; eneroRuta().mostrar(0); const q=x.getImageData(Math.round(c.width*.5), Math.round(c.height*.8), 1, 1).data; return [[...a],[...q]]; }).catch(e=>String(e));
  ok(/tainted|insecure/i.test(col) || JSON.stringify(col[0])!==JSON.stringify(col[1]), '1d parado en el medio a los 5 s, afuera al empezar', col);
  await p.setViewportSize({ width:390, height:844 }); await p.clock.runFor(400); await p.waitForTimeout(200); r=await ver(p); ok(r.capa && Math.abs(r.alto-r.debe)<=2 && r.ancho<=0, '1e en el celular se acomoda sola', r);
  ok(!p.er.length, '1f sin errores', p.er); await p.context().close();
  p=await abrir('2027-01-31T20:00:00-04:00'); ok((await ver(p)).ok, '2a el 31/1 sigue'); await p.context().close();
  p=await abrir('2027-02-01T09:00:00-04:00'); r=await ver(p); ok(r.tema==='espuma' && !r.ok && r.calle==='visible', '2b el 1/2 se va sola', r); await p.context().close();
  p=await abrir('2027-01-10T09:00:00-04:00',{ sinCamion:1 }); r=await ver(p); ok(!r.ok && !r.capa && r.calle==='visible' && !p.er.length, '3a si la imagen no carga, queda la calle de siempre', r); await p.context().close();
/* 🐢 (02/01, dueño: «está estático todo arriba») en una compu lenta o con las animaciones del sistema apagadas el camión anda igual, en su lienzo chico */
  const tras=q=>q.evaluate(()=>{ const c=document.querySelector('.ene-camion'); return { ligero:eneroRuta().ligero, ve:!c.hidden, x:c.hidden?null:Math.round(new DOMMatrix(getComputedStyle(c).transform).e), t:eneroRuta().tiempo, ancho:document.documentElement.scrollWidth-innerWidth, base:c.getBoundingClientRect().bottom-document.querySelector('.ene-capa').getBoundingClientRect().bottom }; });
  for(const [n,o] of [['con las animaciones del sistema apagadas',{ quieto:1 }],['en una compu lenta',{ liviano:1 }]]){ p=await abrir('2027-01-10T09:00:00-04:00',o); await p.evaluate(()=>{ const a=document.querySelector('.ene-camion').getAnimations()[0]; a.currentTime=1000; }); const q1=await tras(p);
    await p.evaluate(()=>{ document.querySelector('.ene-camion').getAnimations()[0].currentTime=3000; }); const q2=await tras(p); ok(q1.ligero && q1.ve && q2.x<q1.x-60 && q2.ancho<=0 && Math.abs(q1.base)<2, '3b '+n+' el camión anda (en su lienzo chico)', [q1,q2]);
    await p.evaluate(()=>document.documentElement.classList.add('np-quieto')); await p.waitForTimeout(150); const q3=await tras(p); ok(!q3.ligero && !q3.ve && q3.t===5.52, '3b2 …y «Sin movimiento» lo deja quieto en el medio', q3); ok(!p.er.length,'3b3 sin errores',p.er); await p.context().close(); }
  p=await abrir('2027-01-10T09:00:00-04:00',{ apagado:1 }); r=await ver(p); ok(r.tema==='enero' && !r.ok, '3c en las otras pruebas no se baja', r); await p.context().close();
  await b.close(); console.log('enero: '+bien+' bien · '+mal+' mal'); process.exit(mal?1:0);
})().catch(e=>{ console.log('✗ se cayó: '+e.message); process.exit(1); });
