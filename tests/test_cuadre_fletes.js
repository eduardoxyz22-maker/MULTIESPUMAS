/* 🚚 (29/12) Cuadre → «Transporte»: tocar la ficha dice de qué ventas es el flete, cobrado y por cobrar. Datos inventados. */
const pw=require('playwright'), path=require('path');
const PAG=path.resolve(process.env.PEDIDOS||path.join(__dirname,'..','pedidos.html'));
let ok=0, mal=0; const T=(c,n,x)=>{ if(c){ ok++; console.log('  ok  '+n); } else { mal++; console.log('  MAL '+n+(x!==undefined?' → '+JSON.stringify(x):'')); } };
(async()=>{ const b=await pw.chromium.launch();
  const abrir=async(c22,w)=>{ const p=await b.newPage({ viewport:{ width:w||1280, height:900 }, deviceScaleFactor:process.env.FOTO?2:1 }); p.er=[]; p.on('pageerror',e=>p.er.push(e.message)); await p.clock.setFixedTime(new Date('2026-12-29T11:00:00-04:00')); await p.route(/^https:\/\//,r=>r.abort());
    await p.addInitScript(c=>{ if(c) window.CUA22_PRUEBA=1; window.CLF_PRUEBA=0; },c22); await p.goto('file://'+PAG); await p.waitForTimeout(400);
    await p.evaluate(()=>{ const P=(id,v,cli,d,env,o)=>Object.assign({ id, vendedor:v, cliente:cli, oc:'12-'+id.slice(1), nota:'9'+id.slice(1), fecha:'2026-12-30', turno:'AM', zona:'Norte', direccion:'Calle 1', maps:'', celular:'70000'+id.slice(1), productos:[{desc:'COLCHON SOFT',medida:'140x190',codigo:'COLT0048',cant:1,precio:950}], pagado:true, saldo:0, acuenta:0,
        metodoPago:textoCobros([{metodo:'QR',banco:'BISA',monto:950,fecha:d,nota:id.slice(1)}].concat(env)), entregado:false, ts:Date.parse(d+'T10:00:00-04:00'), rev:1, facturarA:'', nit:'', observaciones:'', estado:'', fotos:[] },o||{});
      const L=[ P('p101','Isabel Robledo','Clara Prado','2026-12-05',[{envio:true,metodo:'Efectivo',monto:40,fecha:'2026-12-06',nota:'501',recibio:'Luis Pierre'}]), P('p102','Maria Flores','Tito Vaca','2026-12-10',[{envio:true,metodo:'QR',banco:'BISA',monto:30,fecha:'2026-12-10',nota:'502'}]),
        P('p103','Maria Flores','Elena Roca','2026-12-20',[{envio:true,metodo:'',banco:'',monto:60}]), P('p104','Isabel Robledo','Sin Flete','2026-12-20',[]), P('p105','Isabel Robledo','Otro Mes','2026-11-20',[{envio:true,metodo:'Efectivo',monto:99,fecha:'2026-11-20',nota:'503'}],{fecha:'2026-11-21'}) ];
      CARGA_GEN++; clearTimeout(CARGA_TIMER); CARGA_ESTADO='ok'; window.apiList=()=>Promise.resolve(JSON.parse(JSON.stringify(L))); STATE=L; ULTIMO_REFRESCO=Date.now(); UNLOCKED=true; mostrarBotonesTodos(); llenarSelectContaVendedor(); showView('conta'); segSet('cta-tab','cuadre'); setContaTab('cuadre'); segSet('cua-mode','mes'); document.getElementById('cua-mes').value='2026-12'; renderCuadre(); });
    await p.waitForTimeout(c22?1500:200); return p; };
  const ficha=(p,t)=>p.evaluate(t=>{ const m=[...document.querySelectorAll('#cua-metrics .mc')].find(e=>e.querySelector('.mc-lbl').textContent.trim()===t); return { v:m.querySelector('.mc-val').textContent, toca:m.classList.contains('mc-toca') }; },t);
  let p=await abrir(false), a=await ficha(p,'🚚 Transporte cobrado'), c=await ficha(p,'🚚 Transporte por cobrar');
  T(/70,00/.test(a.v) && a.toca && /60,00/.test(c.v) && c.toca,'1a las dos fichas se tocan y dicen lo mismo de siempre',[a,c]);
  await p.evaluate(()=>[...document.querySelectorAll('#cua-metrics .mc-toca')].find(e=>/Transporte cobrado/.test(e.textContent)).click());
  let t=await p.evaluate(()=>document.getElementById('flt-lista').innerText);
  T(/Clara Prado/.test(t) && /Tito Vaca/.test(t) && /Elena Roca/.test(t) && !/Sin Flete|Otro Mes/.test(t),'1b las ventas con flete del mes, y ninguna otra',t);
  T(/nota 9101 · OC 12-101 · Isabel Robledo/.test(t) && /Entró el 06\/12 · Efectivo · recibo 501 · lo recibió Luis Pierre/.test(t) && /Se entrega el 30\/12/.test(t),'1c dice nota, vendedora, cuándo entró, cómo y quién lo recibió');
  let r=await p.evaluate(()=>{ const D=fletesDatos(); return [D.cob,D.falta,cuadreFletesPendTotal()]; }); T(r[0]===70 && r[1]===60 && r[2]===60,'1d suma lo mismo que las fichas',r);
  await p.evaluate(()=>document.querySelector('.flt-f').click()); t=await p.evaluate(()=>document.getElementById('modal-box').innerText); T(/Clara Prado/.test(t) && /Volver a la lista de fletes/.test(t),'1e un renglón abre su venta, con «Volver»');
  await p.click('#pc-volver'); T(await p.evaluate(()=>!!document.getElementById('flt-lista')),'1f «Volver» vuelve a la lista'); await p.evaluate(()=>closeModal());
  await p.evaluate(()=>{ document.getElementById('cua-vendedor').value='Maria Flores'; renderCuadre(); abrirFletes(); }); t=await p.evaluate(()=>document.getElementById('flt-lista').innerText); T(/Tito Vaca/.test(t) && !/Clara Prado/.test(t),'1g con una vendedora elegida, solo lo suyo'); await p.evaluate(()=>closeModal());
  await p.evaluate(()=>{ document.getElementById('cua-vendedor').value='Mauricio Merida'; renderCuadre(); }); a=await ficha(p,'🚚 Transporte cobrado'); T(!a.toca,'1h sin fletes, no se toca'); T(!p.er.length,'1i sin errores',p.er); await p.close();
  for(const w of [1280,390]){ p=await abrir(true,w); const s=await p.evaluate(()=>{ const f=document.querySelector('.c22-flete'); return [f&&f.tagName, f&&f.innerText, document.documentElement.scrollWidth-innerWidth]; });
    T(s[0]==='BUTTON' && /Ver de qué ventas/.test(s[1]) && s[2]<=0,'2 '+w+' px · con el diseño nuevo la tarjeta se toca y lo dice',s); if(process.env.FOTO) await (await p.$('.c22-flete')).screenshot({path:process.env.FOTO+'/t'+w+'.png'});
    await p.click('.c22-flete'); T(await p.evaluate(()=>!!document.getElementById('flt-lista')),'2 '+w+' px · y abre la lista'); await p.waitForTimeout(600); if(process.env.FOTO) await p.screenshot({path:process.env.FOTO+'/l'+w+'.png'}); T(!p.er.length,'2 '+w+' px · sin errores',p.er); await p.close(); }
  console.log(`\n${ok} bien, ${mal} mal`); await b.close(); process.exit(mal?1:0); })();
