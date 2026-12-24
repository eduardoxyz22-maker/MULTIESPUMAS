/* 🎁 EL REGALO DE NOCHEBUENA DE JARVIS (22/12/2026, `nochebuena.js`): sale SOLO el 24 (hora de Bolivia), una vez por PERSONA (23/12), después del ingreso y de los
   anuncios; el 23 y el 25 ni se baja; si el panel quedó abierto desde el 23 sale solo al llegar el 24; si el archivo falla, el saludo de siempre; se cierra
   con Escape o la ✕ y no toca el pedido que se estaba escribiendo; entra entero en compu, pantalla grande (panel agrandado), iPad y celular.
   Se corre:  HTTPS_PROXY=http://127.0.0.1:9 TZ=America/La_Paz node tests/test_regalo_nochebuena.js      (CAP=<carpeta> deja capturas; PARTE=1|2|3 corre una parte) */
const { chromium } = require('/opt/node22/lib/node_modules/playwright');
const path=require('path'), CAP=process.env.CAP; let PASS=0, FAIL=0; const chk=(l,c,e)=>{ c?PASS++:FAIL++; console.log((c?'✓':'✗'), l, e!=null?('· '+JSON.stringify(e).slice(0,300)):''); };
const PEDIDOS=process.env.PEDIDOS||path.resolve(__dirname,'..','pedidos.html');
const D=t=>new Date(t+'-04:00');
(async()=>{
  /* Por http y no file://: con archivos locales Chromium a veces abre la página siguiente con el almacenamiento vacío, y acá se mide justamente lo guardado. */
  const fs=require('fs'), DIR=path.dirname(PEDIDOS), srv=require('http').createServer((q,z)=>{ const f=path.join(DIR,decodeURIComponent(q.url.split('?')[0])); fs.readFile(f,(e,d)=>{ if(e){ z.writeHead(404); return z.end(); }
    z.writeHead(200,{'Content-Type':/\.js$/.test(f)?'text/javascript':/\.html$/.test(f)?'text/html; charset=utf-8':'application/octet-stream'}); z.end(d); }); });
  await new Promise(z=>srv.listen(0,'127.0.0.1',z)); const URL0='http://127.0.0.1:'+srv.address().port+'/'+path.basename(PEDIDOS);
  const b=await chromium.launch(), er=[];
  async function abrir(cuando, o){ o=o||{};
    const cx=o.cx||await b.newContext(Object.assign({viewport:{width:1400,height:900},timezoneId:'America/La_Paz'},o.ctx||{}));
    if(!o.cx){ await cx.route(/^https?:\/\/(?!127\.0\.0\.1)/,r=>r.abort()); cx._pide=0; await cx.route(/nochebuena\.js/,r=>{ cx._pide++; return o.falla?r.abort():(o.lento?new Promise(z=>setTimeout(z,o.lento)).then(()=>r.continue()):r.continue()); });
      await cx.addInitScript(({x,t0})=>{ window.NB_PRUEBA=true; if(t0){ window._t=t0; Date.now=()=>window._t; } const si=window.setInterval; window.setInterval=(f,ms,...a)=>si(f, ms===60000?250:(ms===1500?200:ms), ...a);
        if(x) try{ localStorage.setItem('me_mis_vendedor',x); }catch(e){} }, {x:o.nombre||'', t0:o.propio?+D(cuando):0}); }
    const p=await cx.newPage(); p.on('pageerror',e=>er.push(e.message)); p._cx=cx; if(!o.propio) await p.clock.setFixedTime(D(cuando)); await p.goto(URL0+(o.q||''),{waitUntil:o.lento?'domcontentloaded':'load'}); return p; }
  const lista=p=>p.waitForFunction(()=>{ const h=document.getElementById('nb-ov'), d=h&&h.shadowRoot&&h.shadowRoot.querySelector('dialog'); return d&&d.style.visibility==='visible'; },null,{timeout:20000}).then(()=>1,()=>0);
  const hay=p=>p.evaluate(()=>!!document.getElementById('nb-ov'));
  const en=(p,f,a)=>p.evaluate(({f,a})=>{ const r=document.getElementById('nb-ov').shadowRoot; return (new Function('r','a','return ('+f+')(r,a)'))(r,a); },{f:f.toString(),a});

  let p; const PARTE=process.env.PARTE||'';
  if(!PARTE||PARTE==='1'){
  for(const d of ['2026-12-23T10:00:00','2026-12-25T00:05:00']){ const p=await abrir(d); await p.waitForTimeout(1300); chk('1. el '+d.slice(8,10)+' no sale ni se baja', !(await hay(p)) && !p._cx._pide, p._cx._pide); await p._cx.close(); }

  p=await abrir('2026-12-24T08:30:00',{nombre:'Isabel Robledo'});
  chk('2. el 24 sale solo', await lista(p)); 
  const t=await en(p,r=>[r.querySelector('#titulo').textContent, r.querySelector('.firma').textContent, r.querySelector('.texto').textContent, r.querySelector('.gracias').textContent]);
  const quien=await p.evaluate(()=>String(getVendedorMem()||'').split(' ')[0]);
  chk('3. con el nombre de quien usa el panel y la firma de Eduardo', t[0]===(quien?('Para vos, '+quien):'Para vos') && /Con cariño, Eduardo/.test(t[1]) && /primera llamada a la última entrega/.test(t[2]) && /Gracias por ser un equipo\./.test(t[3]), [t[0],t[1],quien]);
  chk('4. a la vista sin tocar: NO se da por visto, frena la recarga sola y Bloki de la esquina espera', await p.evaluate(()=>!localStorage.getItem('me_nb_dos') && verOcupado()==='ventana' && (!document.getElementById('asis') || document.getElementById('asis').style.visibility==='hidden')));
  if(CAP){ await p.waitForTimeout(3500); await p.screenshot({path:CAP+'/pc1.png'}); }
  await p.evaluate(()=>document.getElementById('nb-ov').shadowRoot.querySelector('#regalo').click()); await p.waitForTimeout(8200);
  const G=()=>p.evaluate(()=>JSON.parse(localStorage.getItem('me_nb_dos')||'{}'));
  { const g=await G(), m=await en(p,r=>[!r.querySelector('.mensaje').hidden, r.querySelector('.firma').textContent, !r.querySelector('.segundo').hidden, r.querySelector('.volver').hidden]);
    chk('5. el primero, de Eduardo: aparece su dedicatoria y se ofrece abrir el segundo (todavía no está dado por visto)', g.d==='2026-12-24' && g.u.length===1 && !g.p.length && m[0] && /Eduardo/.test(m[1]) && m[2] && m[3], [g,m]); }
  if(CAP) await p.screenshot({path:CAP+'/pc2.png'});
  await p.evaluate(()=>document.getElementById('nb-ov').shadowRoot.querySelector('.segundo').click()); await p.waitForTimeout(8200);
  { const g=await G(), m=await en(p,r=>[r.querySelector('.firma').textContent, r.querySelector('.texto').textContent, !r.querySelector('.volver').hidden]);
    chk('5b. el segundo, de Logística: «Con cariño, Ernesto y Alba», y ahí sí queda anotado', g.p.length===1 && m[0]==='Con cariño, Ernesto y Alba' && /Entregado/.test(m[1]) && m[2], [g,m]); }
  if(CAP) await p.screenshot({path:CAP+'/pc3.png'});
  await p.evaluate(()=>{ document.getElementById('f-cliente').value='EN CURSO'; }); await p.keyboard.press('Escape'); await p.waitForTimeout(150);
  chk('6. Escape la cierra, Bloki vuelve y el pedido sigue escrito', !(await hay(p)) && await p.evaluate(()=>document.getElementById('f-cliente').value==='EN CURSO' && (!document.getElementById('asis') || document.getElementById('asis').style.visibility!=='hidden')));
  const p2=await abrir('2026-12-24T15:00:00',{cx:p._cx}); await p2.waitForTimeout(1300); chk('7. al volver a abrir el mismo día no sale otra vez', !(await hay(p2)));
  chk('8. a pedido (nbSaludo(true)) se repite, una sola tarjeta', await p2.evaluate(async()=>{ const a=nbSaludo(true), z=nbSaludo(true); await a; await z; return document.querySelectorAll('#nb-ov').length===1; }));
  await p._cx.close();

  p=await abrir('2026-12-24T08:30:00',{nombre:'Isabel Robledo'}); await p.evaluate(()=>localStorage.setItem('me_nb_saludo', JSON.stringify({d:'2026-12-24',p:['v:isabel robledo']}))); await lista(p);
  await p.evaluate(()=>document.getElementById('nb-ov').shadowRoot.querySelector('#regalo').click()); await p.waitForTimeout(1500); await p.keyboard.press('Escape'); await p.waitForTimeout(1300);
  const mol=await hay(p), q2=await abrir('2026-12-24T11:00:00',{cx:p._cx}), s7=await lista(q2), t7=s7&&await en(q2,r=>[r.querySelector('.intro .epigrafe').textContent, r.querySelector('#regalo span').textContent]);
  chk('8b. el que cierra con uno solo abierto: no insiste, y la próxima vez que abre el panel empieza en el segundo', !mol && s7 && /REGALO 2 DE 2/.test(t7[0]) && /segundo/.test(t7[1]), [mol,t7]);
  await q2.keyboard.press('Escape'); const q3=await abrir('2026-12-24T12:00:00',{cx:p._cx}); await q3.waitForTimeout(1300); chk('8c. y si cierra ese, ya no sale más', !(await hay(q3))); await p._cx.close();

  p=await abrir('2026-12-23T23:59:00',{propio:1}); await p.waitForTimeout(900); const antes=await hay(p); await p.evaluate(t=>{ window._t=t; }, +D('2026-12-24T00:00:30'));
  chk('9. abierto desde el 23: al llegar el 24 sale solo', !antes && await lista(p) && await p.evaluate(()=>document.documentElement.classList.contains('nochebuena'))); await p._cx.close();

  p=await abrir('2026-12-24T08:30:00',{falla:true}); await p.waitForFunction(()=>document.querySelector('#nb-ov .nb-card'),null,{timeout:8000}).catch(()=>{});
  chk('10. si el archivo no baja, el saludo de Bloki de siempre', await p.evaluate(()=>{ const o=document.querySelector('#nb-ov .nb-card'); return !!o && /Feliz Nochebuena/.test(o.textContent) && (JSON.parse(localStorage.getItem('me_nb_dos')||'{}').d==='2026-12-24' && JSON.parse(localStorage.getItem('me_nb_dos')).p.length===1); }));
  await p.evaluate(()=>document.getElementById('nb-ok').click()); chk('11. y se cierra', !(await hay(p))); await p._cx.close();

  p=await abrir('2026-12-24T08:30:00'); await lista(p); await p.reload(); chk('15. una recarga sin haberlo abierto no lo pierde: vuelve a salir', await lista(p)); 
  await p.evaluate(()=>document.getElementById('nb-ov').shadowRoot.querySelector('#cerrar').click()); chk('16. cerrarlo con la ✕ lo da por visto', await p.evaluate(()=>(JSON.parse(localStorage.getItem('me_nb_dos')||'{}').d==='2026-12-24' && JSON.parse(localStorage.getItem('me_nb_dos')).p.length===1))); await p._cx.close();

  p=await abrir('2026-12-24T08:30:00',{lento:2500}); await p.waitForTimeout(700); await p.click('#f-cliente'); await p.keyboard.type('JUAN PEREZ',{delay:20}); await p.waitForTimeout(3500);
  chk('17. con un pedido a medio cargar espera (no se come las letras)', !(await hay(p)) && await p.evaluate(()=>document.getElementById('f-cliente').value==='JUAN PEREZ' && !localStorage.getItem('me_nb_dos')));
  await p.evaluate(()=>{ resetForm(); document.activeElement.blur(); }); chk('18. al terminar el pedido, sale', await lista(p)); await p._cx.close();

  p=await abrir('2026-12-24T23:59:00',{propio:1}); await lista(p); await p.keyboard.press('Escape'); await p.evaluate(t=>{ window._t=t; }, +D('2026-12-25T00:01:00')); await p.waitForTimeout(800);
  chk('19. el 25 se apagan los adornos sin recargar', await p.evaluate(()=>!document.documentElement.classList.contains('nochebuena') && !document.querySelector('.nb-nieve-hdr'))); await p._cx.close();

  p=await abrir('2026-12-24T08:30:00',{q:''}); await p.evaluate(()=>{ const q=document.createElement('div'); q.className='login-ov'; q.id='_tapa'; document.body.appendChild(q); }); await p.waitForTimeout(1500);
  const conTapa=await hay(p); await p.evaluate(()=>document.getElementById('_tapa').remove()); chk('12. espera a que termine el ingreso', !conTapa && await lista(p), conTapa); await p._cx.close();

  }
  if(!PARTE||PARTE==='2'){
  for(const [n,ctx] of [['pc grande',{viewport:{width:2200,height:1100}}],['ipad',{viewport:{width:1180,height:820},hasTouch:true}],['ipad parado',{viewport:{width:820,height:1180},hasTouch:true}],['celular',{viewport:{width:390,height:844},hasTouch:true,isMobile:true}],['celular acostado',{viewport:{width:844,height:390},hasTouch:true,isMobile:true}]]){
    p=await abrir('2026-12-24T08:30:00',{ctx}); const ok=await lista(p); await p.waitForTimeout(1500);
    const m=()=>en(p,r=>{ const q=r.querySelector('.carta').getBoundingClientRect(), x=r.querySelector('#cerrar').getBoundingClientRect(); return {l:Math.round(q.left),t:Math.round(q.top),r:Math.round(innerWidth-q.right),b:Math.round(innerHeight-q.bottom),x:Math.round(Math.min(x.width,x.height)),ox:x.right<=innerWidth&&x.top>=0}; });
    const a=await m(); if(CAP) await p.screenshot({path:CAP+'/'+n.replace(/ /g,'_')+'1.png'});
    await p.evaluate(()=>document.getElementById('nb-ov').shadowRoot.querySelector('#regalo').click()); await p.waitForTimeout(7600); if(CAP) await p.screenshot({path:CAP+'/'+n.replace(/ /g,'_')+'2.png'});
    const c=await en(p,r=>{ const q=r.querySelector('.carta').getBoundingClientRect(); return [...r.querySelectorAll('h2,.texto,.gracias,.firma')].every(e=>{ const z=e.getBoundingClientRect(); return z.left>=q.left-2&&z.right<=q.right+2&&z.top>=q.top&&z.bottom<=q.bottom; }); });
    chk('13. '+n+': la tarjeta y el texto entran enteros', ok && Math.min(a.l,a.t,a.r,a.b)>=0 && a.ox && c, [a,c]); 
    await p.evaluate(()=>document.getElementById('nb-ov').shadowRoot.querySelector('.segundo').click()); await p.waitForTimeout(7600); if(CAP) await p.screenshot({path:CAP+'/'+n.replace(/ /g,'_')+'3.png'});
    chk('13b. '+n+': el segundo también entra entero', await en(p,r=>{ const q=r.querySelector('.carta').getBoundingClientRect(); return [...r.querySelectorAll('h2,.texto,.gracias,.firma,.volver')].every(e=>{ const z=e.getBoundingClientRect(); return z.width>0&&z.left>=q.left-2&&z.right<=q.right+2&&z.top>=q.top&&z.bottom<=q.bottom+2; }); })); await p._cx.close(); }

  p=await abrir('2026-12-24T08:30:00',{ctx:{reducedMotion:'reduce'}}); chk('14. con «reducir movimiento» también', await lista(p)); await p._cx.close();
  }
  if(!PARTE||PARTE==='3'){
  /* 👤 una vez por persona en la misma computadora (quién usa el panel = lo que eligió al entrar) */
  const entra=(p,v,rol)=>p.evaluate(({v,rol})=>{ quienElegir(v,rol); const o=document.querySelector('.preg-ov .preg-no'); if(o) o.click(); try{ closeModal(); }catch(e){} document.querySelectorAll('.preg-ov').forEach(x=>x.remove()); }, {v:v||'',rol:rol||''});
  const dice=(p,rx)=>p.waitForFunction(x=>{ const h=document.getElementById('nb-ov'), d=h&&h.shadowRoot&&h.shadowRoot.querySelector('dialog'), q=h&&h.shadowRoot&&h.shadowRoot.querySelector('#titulo'); return d&&d.style.visibility==='visible'&&q&&new RegExp(x).test(q.textContent); },rx,{timeout:15000}).then(()=>1,()=>0);
  const tit=p=>en(p,r=>r.querySelector('#titulo').textContent), cerrar=p=>p.evaluate(()=>document.getElementById('nb-ov').shadowRoot.querySelector('#cerrar').click());
  p=await abrir('2026-12-24T08:30:00'); await entra(p,'Maria Flores'); await dice(p,'Maria'); const t1=await tit(p); await cerrar(p); await p.waitForTimeout(1300);
  chk('20. María: «Para vos, Maria», y no le vuelve a salir', t1==='Para vos, Maria' && !(await hay(p)), t1);
  await entra(p,'Isabel Robledo'); const s2=await lista(p), t2=s2&&await tit(p); if(s2) await cerrar(p); await p.waitForTimeout(1300);
  chk('21. en la MISMA computadora entra Isabel: le sale el suyo, con su nombre', s2 && t2==='Para vos, Isabel', t2);
  await entra(p,'Maria Flores'); await p.waitForTimeout(1500); chk('22. vuelve María: no se repite', !(await hay(p)));
  await p.evaluate(()=>{ setVendedorMem('Jonathan Monje'); }); await p.waitForTimeout(1500); chk('23. mirar los pedidos de OTRA vendedora no le muestra el regalo de ella', !(await hay(p)));
  await p.evaluate(()=>quienLogNombre('Ernesto')); await entra(p,'','logistica'); const s3=await lista(p), t3=s3&&await tit(p); if(s3) await cerrar(p);
  await p.evaluate(()=>quienLogNombre('Alba')); const s4=await lista(p), t4=s4&&await tit(p); if(s4) await cerrar(p);
  chk('24. logística, con el nombre que escribió: Ernesto y después Alba', t3==='Para vos, Ernesto' && t4==='Para vos, Alba', [t3,t4]);
  await entra(p,'','conta'); const s5=await lista(p), t5=s5&&await tit(p); chk('25. sin un nombre de persona: «Para vos»', t5==='Para vos', t5);
  await entra(p,'Juan Pablo Paredes'); await dice(p,'Juan');
  chk('26. si entra otra persona con el regalo abierto, se cierra y sale el suyo (nunca el nombre de antes)', await hay(p) && await tit(p)==='Para vos, Juan'); await cerrar(p);
  const o=await p.evaluate(()=>JSON.parse(localStorage.getItem('me_nb_dos'))); chk('27. queda anotada cada persona, una vez', o.d==='2026-12-24' && o.p.length>=6 && new Set(o.p).size===o.p.length && ['v:maria flores','v:isabel robledo','logistica:ernesto','logistica:alba','conta:','v:juan pablo paredes'].every(k=>o.p.indexOf(k)>=0) && o.p.indexOf('v:jonathan monje')<0, o);
  const p3=await abrir('2026-12-24T15:00:00',{cx:p._cx}); await entra(p3,'Isabel Robledo'); await p3.waitForTimeout(1400); chk('28. otra pestaña, Isabel de nuevo: no se repite', !(await hay(p3)));
  /* 🎄 el cartel rojo */
  await p3.evaluate(()=>{ window.CUENTA_PRUEBA=1; hcArmar(); hcPintar(); }); const c=await p3.evaluate(()=>{ const e=document.getElementById('hdr-cuenta'); return { t:e.innerText, toca:e.classList.contains('toca'), rol:e.getAttribute('role'), tit:e.title }; });
  await p3.evaluate(()=>{ document.getElementById('f-cliente').value='EN CURSO'; document.getElementById('hdr-cuenta').click(); }); const s6=await lista(p3), t6=s6&&await tit(p3);
  chk('29. tocar el cartel rojo lo vuelve a mostrar, con su nombre', c.toca && c.rol==='button' && /volver a ver el regalo/.test(c.tit) && t6==='Para vos, Isabel', [c,t6]);
  if(CAP){ await p3.waitForTimeout(3300); await p3.screenshot({path:CAP+'/isabel.png'}); }
  await cerrar(p3); chk('30. y al cerrarlo el pedido sigue como estaba', await p3.evaluate(()=>document.getElementById('f-cliente').value==='EN CURSO')); await p._cx.close();
  p=await abrir('2026-12-25T10:00:00',{nombre:'Isabel Robledo'}); await p.waitForTimeout(1300); const solo=await hay(p);
  await p.evaluate(()=>{ window.CUENTA_PRUEBA=1; hcArmar(); hcPintar(); document.getElementById('hdr-cuenta').click(); }); chk('31. el 25 no sale solo, pero tocando el cartel sí', !solo && await lista(p)); await p._cx.close();
  p=await abrir('2026-12-23T10:00:00',{nombre:'Isabel Robledo'}); chk('32. el 23 el cartel no se toca', await p.evaluate(()=>{ window.CUENTA_PRUEBA=1; hcArmar(); hcPintar(); hcTocar(); return !document.getElementById('hdr-cuenta').classList.contains('toca') && !document.getElementById('nb-ov'); })); await p._cx.close();
  p=await abrir('2026-12-23T10:00:00',{nombre:'Isabel Robledo',q:'?nochebuena=1'}); const f1=await lista(p); await cerrar(p); await p.waitForTimeout(1500); chk('33. la prueba con ?nochebuena=1 sale una vez y no se reabre sola', f1 && !(await hay(p))); await p._cx.close();
  }
  chk('sin errores', !er.length, er);
  await b.close(); console.log('\n'+PASS+' bien · '+FAIL+' mal'); process.exit(FAIL?1:0);
})();
