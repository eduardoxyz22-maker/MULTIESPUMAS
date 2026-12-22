/* 🎨 LA CABECERA Y LOS 7 BOTONES DE JARVIS (22/12/2026; la versión 17, verde pino y dorado). Solo dibujo: qué cuida esta prueba.
   1. Sin `CAB3D_PRUEBA`, en Playwright no cambia nada (sin la clase `cab3d`).
   2. Prendido: los textos de las pestañas y del encabezado son LOS MISMOS que sin él, y cada pestaña abre lo suyo.
   3. Lo escondido sigue escondido (Bot, ¿Quién lo atiende?, Chofer, la campanita, el contador en 0).
   4. El arbolito, el robot 3D y las dos letras existen en `cabecera3d/` y los carga la página.
   5. En 1680, 1366, 1180 y 820 px: un renglón en el encabezado, uno de pestañas y nada se sale de la pantalla; en 390 y 360 nada tapa el nombre.
   6-7. Claro u oscuro según el tema; al pasar el mouse cada pestaña alumbra con SU color.
   Se corre:  HTTPS_PROXY=http://127.0.0.1:9 TZ=America/La_Paz node tests/test_cabecera3d.js */
const { chromium } = require('/opt/node22/lib/node_modules/playwright');
const path=require('path'), fs=require('fs');
let PASS=0, FAIL=0; const chk=(l,c,e)=>{ c?PASS++:FAIL++; console.log((c?'✓':'✗'), l, e!=null?('· '+JSON.stringify(e).slice(0,400)):''); };
const RAIZ=path.resolve(__dirname,'..'), PEDIDOS=process.env.PEDIDOS||path.join(RAIZ,'pedidos.html');
(async()=>{
  const b=await chromium.launch();
  const abrir=async(w,h,on,tema)=>{ const cx=await b.newContext({viewport:{width:w,height:h},timezoneId:'America/La_Paz'}); await cx.route(/^https?:\/\//,r=>r.abort());
    await cx.addInitScript(on=>{ if(on) window.CAB3D_PRUEBA=1; window.CUENTA_PRUEBA=1; window.NOCHE_DIC_PRUEBA=1; }, on); const p=await cx.newPage(); p.er=[]; p.bajo=[]; p.on('pageerror',e=>p.er.push(e.message)); p.on('requestfinished',r=>p.bajo.push(r.url()));
    await p.clock.setFixedTime(new Date('2026-12-22T10:00:00-04:00')); await p.goto('file://'+PEDIDOS+'?tema='+(tema||'navidad')); await p.waitForTimeout(700);
    await p.evaluate(()=>{ try{ CARGA_GEN++; CARGA_ESTADO='ok'; clearTimeout(CARGA_TIMER); clearInterval(CARGA_TIC); }catch(e){} loadFromServer=function(){}; }); return p; };
  const txt=p=>p.evaluate(()=>[...document.querySelectorAll('.nav button, .header-in')].map(x=>x.textContent.replace(/\s+/g,' ').trim()));
  const A=await abrir(1680,1000,false), B=await abrir(1680,1000,true);
  chk('1. apagado en Playwright', await A.evaluate(()=>!document.documentElement.classList.contains('cab3d')));
  chk('2a. mismos textos', JSON.stringify(await txt(A))===JSON.stringify(await txt(B)) && await B.evaluate(()=>document.documentElement.classList.contains('cab3d')));
  const vis=await B.evaluate(()=>['tab-bot','tab-qa','tab-chofer','vivo-btn'].map(i=>{ var e=document.getElementById(i); return [i,e.hidden,e.offsetWidth]; }));
  chk('3. lo escondido no se ve', vis.every(x=>!x[1]||x[2]===0) && vis.some(x=>x[1]), vis);
  const ab=[]; for(const v of ['mis','conta','atc','form']){ await B.click('#tab-'+v); await B.waitForTimeout(80); ab.push(await B.evaluate(v=>document.getElementById('view-'+v).classList.contains('active') && document.getElementById('tab-'+v).classList.contains('active'), v)); }
  chk('2b. cada pestaña abre lo suyo', ab.every(Boolean), ab);
  await B.click('#pal-btn'); await B.waitForTimeout(150); chk('2c. Buscar abre el buscador', await B.evaluate(()=>!!document.querySelector('.pal-ov'))); await B.keyboard.press('Escape');
  const html=fs.readFileSync(PEDIDOS,'utf8'), us=[...new Set([...html.matchAll(/url\((cabecera3d\/[\w.-]+)/g)].map(m=>m[1]))];
  chk('4a. los archivos existen', us.length===4 && us.every(u=>fs.existsSync(path.join(RAIZ,u))), us.length);
  chk('4b. la página los carga', ['arbol'].every(n=>B.bajo.some(u=>u.includes(n+'.webp'))));
  await Promise.all([[1680,1000],[1366,900],[1180,820],[820,1180],[390,844],[360,740]].flatMap(([w,h])=>['navidad','espuma'].map(async t=>{ const p=await abrir(w,h,true,t);
    const r=await p.evaluate(()=>{ ['tab-bot','tab-qa','vivo-btn'].forEach(i=>document.getElementById(i).hidden=false); hdrPintar(proximoDiaEntrega(),0,1); hdrMedir(true);
      var tp=[...document.querySelectorAll('.nav button')].filter(x=>x.offsetWidth).map(x=>Math.round(x.getBoundingClientRect().top)), rg=document.createRange(); rg.selectNodeContents(document.querySelector('.logo-h'));
      var fin=rg.getBoundingClientRect().right, der=Math.min(...[...document.querySelectorAll('.header-in > *:not(.logo)')].filter(x=>x.offsetWidth).map(x=>x.getBoundingClientRect().left));
      return { x:document.documentElement.scrollWidth-innerWidth, filas:new Set(tp).size, env:innerWidth>560 && hdrEnvuelto(), pisa:fin>der+1, an:Math.round(document.getElementById('h-anillos').getBoundingClientRect().right-innerWidth) }; });
    chk('5. '+w+' px · '+t, r.x<=0 && r.filas===1 && !r.env && !r.pisa && r.an<=0 && !p.er.length, [r,p.er]); await p.context().close(); })));
  for(const [t,osc] of [['navidad',1],['espuma',0],['halloween',1],['black-friday',1]]){ const p=await abrir(1400,900,true,t); const c=await p.evaluate(()=>{ var b=document.getElementById('tab-mis'), l=s=>{ var m=s.match(/[\d.]+/g); return (+m[0]+ +m[1]+ +m[2])/3; }; return { letra:l(getComputedStyle(b).color), dib:getComputedStyle(b.querySelector('svg')).stroke, bot:getComputedStyle(document.querySelector('#tab-bot .t-ic'),'::before').backgroundImage.includes('nav-bot.webp') }; });
    chk('6. '+t+': '+(osc?'letra clara y dibujo dorado':'letra oscura y dibujo verde'), (osc ? c.letra>200 && c.dib==='rgb(255, 219, 131)' : c.letra<90 && c.dib==='rgb(6, 109, 99)') && c.bot, c); await p.context().close(); }
  for(const t of ['navidad','espuma']){ const p=await abrir(1500,900,true,t); const v=[]; await p.evaluate(()=>document.getElementById('tab-bot').hidden=false); for(const id of ['mis','conta','atc','admin','bot']){ await p.hover('#tab-'+id); await p.waitForTimeout(350); v.push(await p.evaluate(i=>getComputedStyle(document.querySelector('#tab-'+i+' .t-ic')).color, id)); }
    chk('7. cada pestaña alumbra con su color al pasar el mouse · '+t, new Set(v).size===5, v); await p.context().close(); }
  chk('sin errores', !A.er.length && !B.er.length, [A.er,B.er]);
  await b.close(); console.log('\n'+PASS+' bien · '+FAIL+' mal'); process.exit(FAIL?1:0);
})();
