/* 🧮 EL CUADRE NO MUESTRA EL DISEÑO VIEJO ANTES DEL NUEVO (29/12/2026; dueño: «al cargar esto primero sale la versión vieja y luego la nueva»).
   1. Con internet lento: mientras baja el diseño se ve el cartel, nunca las fichas viejas; después, el nuevo · 2. Con el panel abierto un rato ya está bajado:
   abre directo · 3. Si el diseño no baja, se ve el de siempre y no queda el cartel · 4. Si no contesta, el cartel se va a los 4 segundos.
   Se corre:  NODE_PATH=/opt/node22/lib/node_modules node tests/test_cuadre_sin_salto.js     (PEDIDOS=… = otra página, en una carpeta con `cuadre22/`) */
const path=require('path'), { chromium }=require('playwright'), PEDIDOS=process.env.PEDIDOS||path.resolve(__dirname,'../pedidos.html');
let ok=0, mal=0; const chk=(t,c,e)=>{ c?ok++:mal++; console.log((c?'✓ ':'✗ ')+t+' · '+JSON.stringify(e)); };
(async()=>{ const b=await chromium.launch();
  const caso=async(modo, antes)=>{ const c=await b.newContext({ timezoneId:'America/La_Paz' }), p=await c.newPage(); await c.route(/^https:\/\//, r=>r.abort());
    await c.route(/cuadre22\/cuadre22\.(js|css)/, async r=>{ if(modo==='falla') return r.abort(); if(modo==='cuelga') return; if(modo==='lento') await new Promise(f=>setTimeout(f,500)); r.continue(); });
    await p.addInitScript(()=>{ window.CUA22_PRUEBA=1; }); await p.goto('file://'+PEDIDOS); await p.waitForTimeout(antes);
    const V=await p.evaluate(()=>new Promise(fin=>{ const R=[], t0=Date.now(); const ver=()=>{ const q=document.getElementById('cta-pane-cuadre'), m=document.getElementById('cua-metrics');
        R.push([Date.now()-t0, q.classList.contains('c22') ? 'nuevo' : (getComputedStyle(m).visibility==='hidden' ? 'cartel' : 'VIEJO')]); if(Date.now()-t0<4600) setTimeout(ver,60); else fin(R); };
      CONNECTED=false; showView('conta'); segSet('cta-tab','cuadre'); setContaTab('cuadre'); renderCuadre(); ver(); }));
    await c.close(); const s=[]; V.forEach(x=>{ if(!s.length || s[s.length-1][1]!==x[1]) s.push(x); }); return s; };
  const [L,D,F,G]=await Promise.all([caso('lento',200), caso('normal',3200), caso('falla',200), caso('cuelga',200)]);
  chk('1 · internet lento: cartel y después el nuevo, nunca el viejo', L.map(x=>x[1]).join()==='cartel,nuevo', L);
  chk('2 · con el panel abierto un rato abre directo en el nuevo', D.map(x=>x[1]).join()==='nuevo', D);
  chk('3 · si no baja, queda el de siempre', F[F.length-1][1]==='VIEJO' && F[F.length-1][0]<1500, F);
  chk('4 · si no contesta, el cartel se va a los 4 segundos', G.map(x=>x[1]).join()==='cartel,VIEJO' && G[1][0]>3500, G);
  await b.close(); console.log('\n'+ok+' bien · '+mal+' mal'); process.exit(mal?1:0); })();
