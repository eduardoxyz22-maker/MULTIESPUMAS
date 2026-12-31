/* 🏬🎯 UNA TIENDA CON SU META APARTE (31/12). El dueño: «1060 es sin ventura… ventura aparte es 150 k» → «con ventura aparte en 150 mil, lo mismo en
   el panel». LO QUE CUIDA (datos inventados; servidor de mentira; reloj clavado el 30/12/2026 a las 11:00):
   1. Sin `ap`, nada cambia: `metaPartes(R)` son las marcas de siempre.
   2. Con Ventura aparte: Heaven sin lo de Ventura, Ventura con su meta, y las partes suman el equipo (vendido, proyección, ventas y unidades).
   3. Se ve en «Cómo van contra la meta», el tablero, la curva, arriba, la ficha de la tienda y «Cada tienda contra su meta»; «Por vendedor» no cambia.
   4. La ventana «🎯 Metas»: el campo de la tienda, la suma, quién no cuenta en la marca, guardar (y vaciar) sin tocar otros meses ni las vendedoras.
   5. Una tienda aparte sin ventas sale con 0; un monto mal escrito no se guarda; en el celular entra.
   Se corre:  node tests/test_meta_aparte.js */
const { chromium } = require('/opt/node22/lib/node_modules/playwright');
const path = require('path');
let PASS=0, FAIL=0;
const chk=(l,c,e)=>{ c?PASS++:FAIL++; console.log((c?'✓':'✗'), l, e!=null?('· '+(typeof e==='string'?e:JSON.stringify(e)).slice(0,500)):''); };
const PEDIDOS = process.env.PEDIDOS || path.resolve(__dirname, '..', 'pedidos.html');
const PREPARAR = (ap) => {
  CONNECTED=true; UNLOCKED=true; try{ localStorage.removeItem(LS_PEND); }catch(e){}
  CARGA_GEN++; CARGA_ESTADO='ok'; try{ clearTimeout(CARGA_TIMER); clearInterval(CARGA_TIC); }catch(e){}
  if(typeof AUTO_TIMER!=='undefined' && AUTO_TIMER) clearInterval(AUTO_TIMER);
  var n=0, L=[];
  var P=function(v, f, bs, cant){ n++; L.push({ id:'h'+n, oc:'12-'+(100+n), nota:String(7000+n), cliente:'CLIENTE '+n, celular:'7100000'+n, fecha:f, turno:'AM', zona:'Norte', direccion:'CALLE '+n, vendedor:v,
    productos:[{ desc:'COLCHON TITANIO ICE', medida:'160x190', codigo:'CH1201', cant:cant||1, precio:bs/(cant||1) }], saldo:0, acuenta:0, pagado:true, metodoPago:'Efectivo '+bs, ts:new Date(f+'T10:00:00-04:00').getTime(), rev:1 }); };
  P('Isabel Robledo','2026-12-10',60000,2); P('Maria Flores','2026-12-11',40000); P('Carola Chavez','2026-12-10',30000); P('Carola Chavez','2026-12-22',10000,3); P('Fabián Godoy','2026-12-23',5000);
  P('Mauricio Merida','2026-12-12',20000); P('Isabel Robledo','2026-11-12',9000);
  var dic={ heaven:200000, suena:50000, t:1, esc:null, vd:{ 'Isabel Robledo':[60000,100000], 'Maria Flores':[60000,100000], 'Carola Chavez':[30000,40000], 'Fabián Godoy':[30000,40000], 'Mauricio Merida':[30000,50000] } };
  if(ap) dic.ap=ap;
  L.push({ id:'__metas__', fecha:'', cliente:'🎯 METAS', observaciones:JSON.stringify({ v:1, m:{ '2026-11':{ heaven:140000, suena:30000, t:1 }, '2026-12':dic } }), rev:3 });
  STATE=L.slice(); window.SRV=JSON.parse(JSON.stringify(L)); window.SAVES=[];
  apiList=function(){ return Promise.resolve({ ok:true, pedidos:JSON.parse(JSON.stringify(window.SRV)) }); };
  apiSave=function(x){ window.SAVES.push(JSON.parse(JSON.stringify(x))); var y=JSON.parse(JSON.stringify(x)); y.rev=(Number(y.rev)||0)+1;
    window.SRV=window.SRV.filter(function(p){ return String(p.id)!==String(x.id); }).concat([y]); return Promise.resolve({ ok:true, pedido:y }); };
  ULTIMO_REFRESCO=Date.now();
};
(async()=>{
  const browser = await chromium.launch(); const errores=[];
  const abrir = async (w, ap) => {
    const ctx = await browser.newContext({ viewport:{ width:w, height:900 }, timezoneId:'America/La_Paz' }), page = await ctx.newPage();
    page.on('pageerror', e => errores.push(e.message)); page.on('dialog', d => d.accept());
    await ctx.route(/^https?:\/\//, r => r.abort());
    await page.addInitScript(()=>{ window.PRY_TABLERO_PRUEBA=1; window.PRY_CURVA_META_PRUEBA=1; window.PRY_TMETA_PRUEBA=1; window.PRY_ENT_PRUEBA=1; window.HDR_META_PRUEBA=1; });
    await page.clock.setFixedTime(new Date('2026-12-30T11:00:00-04:00'));
    await page.goto('file://'+PEDIDOS, { waitUntil:'load' }); await page.waitForTimeout(300);
    await page.evaluate(PREPARAR, ap||null);
    await page.evaluate(()=>{ showView('conta'); segSet('cta-tab','proy'); setContaTab('proy'); document.getElementById('pry-mes').value='2026-12'; renderProyeccion(); });
    await page.waitForTimeout(150); return page;
  };
  const num = page => page.evaluate(()=>{ var R=proyeccionMes('2026-12'), P=metaPartes(R); return { igual:P===R.marcas, eq:R.equipo, p:P.map(m=>({ k:m.g.k, l:m.g.lbl, v:m.tot.vendido, y:m.tot.proy, n:m.tot.n, u:m.tot.u, M:metaParteM(R,m) })),
    filas:JSON.stringify(R.marcas.map(m=>m.filas.map(r=>[r.vendedor,r.vendido,r.proy,r.n]))), mEq:metaEquipo('2026-12'), h:hdrMetaDatos('2026-12'), VM:metaVendidoMes('2026-12'), VM11:metaVendidoMes('2026-11') }; });

  let a = await abrir(1366), A = await num(a);
  chk('1a. sin meta aparte, las partes son las marcas de siempre', A.igual && A.mEq===250000 && A.VM.heaven===145000, A.p);
  chk('1b. y no hay nada de «aparte» en la pantalla', !/Ventura Mall/.test(await a.locator('#pry-metas-box').innerText()+await a.locator('#m416').innerText()) && !/Sin Ventura/i.test(await a.locator('#cx-pry').innerText()));

  let b = await abrir(1366, { 'Ventura Mall':50000 }), B = await num(b);
  const H=B.p.find(x=>x.k==='heaven'), V=B.p.find(x=>x.k==='st|Ventura Mall'), S=B.p.find(x=>x.k==='suena');
  chk('2a. Heaven va sin lo de Ventura y Ventura con su meta', H.v===130000 && H.M===200000 && V.v===15000 && V.M===50000 && S.v===20000, B.p);
  chk('2b. Ventura sale justo después de Heaven', B.p.map(x=>x.k).join()==='suena,heaven,st|Ventura Mall', B.p.map(x=>x.k));
  chk('2c. las partes suman el equipo', Math.abs(H.v+V.v+S.v-B.eq.vendido)<0.01 && Math.abs(H.y+V.y+S.y-B.eq.proy)<0.05 && H.n+V.n+S.n===B.eq.n && H.u+V.u+S.u===B.eq.u, B.eq);
  chk('2d. la meta del equipo suma la tienda, y arriba también', B.mEq===300000 && B.h.M===300000 && Math.abs(B.h.v-B.eq.vendido)<0.01, B.h);
  chk('2e. «Por vendedor» y la proyección no cambian', B.filas===A.filas && B.eq.proy===A.eq.proy);
  chk('2f. lo vendido del mes contra la meta, separado; otro mes sin tienda aparte, como siempre', B.VM.heaven===130000 && B.VM['st|Ventura Mall']===15000 && B.VM11.heaven===9000 && B.VM11['st|Ventura Mall']===undefined, B.VM);

  const caja = await b.locator('#pry-metas-box').innerText();
  chk('3a. «Cómo van contra la meta»: tres tarjetas', (await b.locator('#pry-metas-box .mt-card').count())===3 && /Ventura Mall/.test(caja) && /sin Ventura Mall/.test(caja) && /65%/.test(caja) && /30%/.test(caja), caja);
  const tab = await b.locator('#m416').innerText();
  chk('3b. el tablero trae a Ventura y su vendido', /Ventura Mall/.test(tab) && /15\.000/.test(tab) && /130\.000/.test(tab), tab);
  const cur = await b.locator('#cx-pry').innerText().catch(()=>''), tie = await b.locator('#pry-tiendas').innerText().catch(()=>'');
  chk('3c. la curva de Heaven dice que va sin Ventura', /Sin Ventura Mall \(va aparte\)/i.test(cur+tie), (cur+tie).slice(0,300));
  const tm = await b.evaluate(()=>{ var R=proyeccionMes('2026-12'), D=pryTMetaDatos(R), e=D.filas.find(x=>x.st==='Ventura Mall'), c=D.filas.find(x=>x.st==='Tienda Banzer'); return { v:e.meta, vv:e.vendido, c:c&&c.meta }; });
  chk('3d. la tienda va contra SU meta, no contra la suma de su gente', tm.v===50000 && tm.vv===15000 && tm.c===30000, tm);
  const ent = await b.evaluate(()=>{ var E=pryEntDatos('2026-12'), R=proyeccionMes('2026-12'), P=metaPartes(R); return P.map(m=>{ var o=metaParteEnt(E,R,m); return o ? Math.abs(o.ok.bs+o.pen.bs-m.tot.vendido)<0.01 : m.tot.n===0; }); });
  chk('3e. lo entregado y lo pendiente suman lo vendido de cada parte', ent.every(Boolean), ent);

  await b.evaluate(()=>metasAbrir('2026-12')); await b.waitForTimeout(120);
  chk('4a. la ventana trae el campo de Ventura con lo guardado', (await b.locator('#mt-ap-0').inputValue()).replace(/\D/g,'')==='50000' && /Ventura Mall \(aparte\)/.test(await b.locator('.mt-modal').innerText()));
  chk('4b. la suma del equipo la incluye', /300\.000/.test(await b.locator('#mt-suma').innerText()));
  const pie = await b.locator('#mt-vd-pie-heaven').innerText();
  chk('4c. Carola y Fabián no cuentan en la meta de Heaven', /200\.000/.test(pie) && /cuadra justo/.test(pie) && (await b.locator('.mt-vd-ap', { hasText:'Ventura Mall' }).count())>=2, pie);
  await b.fill('#mt-ap-0', '150.000'); await b.click('#mt-guardar'); await b.waitForTimeout(250);
  let g = await b.evaluate(()=>({ n:SAVES.length, o:JSON.parse(SAVES[SAVES.length-1].observaciones) }));
  chk('4d. guarda la meta de la tienda y respeta lo demás', g.n===1 && g.o.m['2026-12'].ap['Ventura Mall']===150000 && g.o.m['2026-12'].heaven===200000 && g.o.m['2026-12'].vd['Carola Chavez'][1]===40000 && g.o.m['2026-11'].heaven===140000, g.o.m['2026-12']);
  await b.evaluate(()=>metasAbrir('2026-12')); await b.waitForTimeout(120); await b.fill('#mt-ap-0', '12abc'); await b.click('#mt-guardar'); await b.waitForTimeout(150);
  chk('4e. un monto mal escrito no se guarda', (await b.evaluate(()=>SAVES.length))===1);
  await b.fill('#mt-ap-0', ''); await b.click('#mt-guardar'); await b.waitForTimeout(250);
  g = await b.evaluate(()=>({ n:SAVES.length, o:JSON.parse(SAVES[SAVES.length-1].observaciones), igual:metaPartes(proyeccionMes('2026-12')).length }));
  chk('4f. vacío, la tienda vuelve a sumar en su marca', g.n===2 && !g.o.m['2026-12'].ap && g.igual===2, g);

  await b.evaluate(()=>{ var f=STATE.find(p=>p.id==='__metas__'), o=JSON.parse(f.observaciones); o.m['2027-01']={ heaven:100000, suena:0, ap:{ 'Ventura Mall':80000 }, t:1 }; f.observaciones=JSON.stringify(o); document.getElementById('pry-mes').value='2027-01'; renderProyeccion(); });
  await b.waitForTimeout(150);
  chk('5a. una tienda aparte sin ventas sale con su meta y 0', /Ventura Mall[\s\S]*80\.000/.test(await b.locator('#pry-metas-box').innerText()));
  let c = await abrir(390, { 'Ventura Mall':50000 }); await c.evaluate(()=>metasAbrir('2026-12')); await c.waitForTimeout(150);
  const an = await c.evaluate(()=>{ var i=document.getElementById('mt-ap-0').getBoundingClientRect(); return { d:i.right, w:innerWidth, s:document.documentElement.scrollWidth, m:[...document.querySelectorAll('#modal-box *')].filter(e=>e.getBoundingClientRect().right>innerWidth+1 && !e.closest('.mt-scroll')).length }; });
  chk('5b. en el celular el campo entra', an.d<=an.w && !an.m, an);
  chk('6. sin errores de JavaScript', !errores.length, errores.slice(0,3));
  await browser.close(); console.log('\n== '+PASS+' bien · '+FAIL+' mal =='); process.exit(FAIL?1:0);
})();
