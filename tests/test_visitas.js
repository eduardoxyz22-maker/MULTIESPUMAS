/* 🚶 LAS PERSONAS ATENDIDAS EN VENTURA MALL (29/12/2026; dueño: «necesito en el panel para carola, patricia y fabian un contador o lugar donde anoten sus
   visitas o personas atendidas en el ventura mall al finalizar su turno cada día para tener métricas»). Con VIS_PRUEBA y datos inventados:
   1. Solo la ven las de Ventura · 2. El contador suma en el aparato y pasa a «Cerrar mi día» · 3. Guardar: una fila por vendedora y mes, propone las ventas
   del día y no deja números que no cierran · 4. «No trabajé» y los días atrasados en rojo · 5. Dos vendedoras a la vez: ninguna pisa a la otra ·
   6. Las métricas cuadran y piden la contraseña · 7. La fila no es un pedido ni una venta · 8. Sin la bandera, nada.
   Se corre:  NODE_PATH=/opt/node22/lib/node_modules node tests/test_visitas.js */
const path=require('path'), { chromium }=require('playwright'), PEDIDOS=process.env.PEDIDOS||path.resolve(__dirname,'../pedidos.html');
let ok=0, mal=0; const chk=(t,c,e)=>{ c?ok++:mal++; console.log((c?'✓ ':'✗ ')+t+' · '+JSON.stringify(e)); };
(async()=>{ const b=await chromium.launch(), errs=[];
  const abrir=async flag=>{ const c=await b.newContext({ timezoneId:'America/La_Paz' }), p=await c.newPage(); p.on('pageerror',e=>errs.push(e.message)); await c.route(/^https?:/, r=>r.abort());
    await p.clock.setFixedTime(new Date('2027-01-14T18:30:00-04:00')); if(flag) await p.addInitScript(()=>{ window.VIS_PRUEBA=1; window.MIS_TOP_PRUEBA=1; }); await p.goto('file://'+PEDIDOS); await p.waitForTimeout(300);
    await p.evaluate(async()=>{ CONNECTED=true; UNLOCKED=false; CARGA_GEN++; CARGA_ESTADO='ok'; clearTimeout(CARGA_TIMER); clearInterval(AUTO_TIMER);
      window.H={}; const v=(id,vend,t)=>({ id, oc:'01-'+id, fecha:'2027-01-16', turno:'AM', vendedor:vend, cliente:'C '+id, productos:[{ desc:'COLCHON SOFT', medida:'140x190', cant:1, precio:900 }], saldo:900, ts:new Date(t).getTime() });
      [v('a1','Carola Chavez','2027-01-14T12:00:00-04:00'), v('a2','Carola Chavez','2027-01-14T15:00:00-04:00'), v('a3','Carola Chavez','2027-01-13T15:00:00-04:00')].forEach(x=>H[x.id]=x);
      for(let i=7;i<=12;i++){ const f='2027-01-'+('0'+i).slice(-2); ['Carola Chavez','Patricia Landivar','Fabián Godoy'].forEach(n=>{ const id=visId(n,'2027-01'), o=H[id] ? visLeer(H[id]) : { v:1, n, d:{} }; o.d[f]={ p:10, c:2, t:1 }; H[id]=filaSistema(id,'x',JSON.stringify(o)); }); }
      apiList=()=>Promise.resolve({ ok:true, pedidos:JSON.parse(JSON.stringify(Object.values(H))) }); apiSave=x=>{ H[x.id]=JSON.parse(JSON.stringify(x)); return Promise.resolve({ ok:true, pedido:x }); };
      await refrescarEstado(); window.ver=n=>{ showView('mis'); document.getElementById('mis-vendedor').value=n; renderMis(); return document.getElementById('mis-top').innerText; }; });
    return p; };
  const p=await abrir(1);
  const r1=await p.evaluate(()=>['Carola Chavez','Patricia Landivar','Fabián Godoy','Isabel Robledo','Juan Pablo Paredes','Eduardo Añez'].map(n=>/Personas que atendiste hoy/.test(ver(n)))); chk('1 · solo las tres de Ventura', r1.join()==='true,true,true,false,false,false', r1);
  const r2=await p.evaluate(()=>{ ver('Carola Chavez'); const m=document.querySelector('.vis-td .vis-mas'); for(let i=0;i<9;i++) m.click(); document.querySelector('.vis-td button').click(); const n=document.getElementById('vis-n').textContent; renderMis(); const q=document.getElementById('vis-n').textContent; document.querySelector('.vis-td .vis-go').click(); return [n, q, VIS_FORM.p, VIS_FORM.c, document.querySelector('.modal').innerText.includes('2 ventas tuyas')]; });
  chk('2 · 9 toques y uno menos = 8, sigue después de repintar y pasa a la ventana con las 2 ventas de ese día', JSON.stringify(r2)==='["8","8",8,2,true]', r2);
  const r3=await p.evaluate(async()=>{ const R=[]; VIS_FORM.c=9; visGuardar(); R.push(!!VIS_FORM); VIS_FORM.c=2; VIS_FORM.m={ precio:7 }; visGuardar(); R.push(!!VIS_FORM); VIS_FORM.m={ precio:2, miro:3 }; visGuardar(); await new Promise(f=>setTimeout(f,80)); const o=visLeer(H['__visitas__2027-01__carola-chavez']); R.push(o.d['2027-01-14'], o.d['2027-01-12'].p, VIS_FORM&&VIS_FORM.f); return R; });
  chk('3 · no deja lo que no cierra; guarda sin perder los días de antes y sigue con el 13, que faltaba', r3[0] && r3[1] && r3[2].p===8 && r3[2].c===2 && r3[2].m.miro===3 && r3[3]===10 && r3[4]==='2027-01-13', r3);
  const r4=await p.evaluate(async()=>{ closeModal(); const a=ver('Carola Chavez'); visAbrir('Carola Chavez','2027-01-13'); visGuardar(1); await new Promise(f=>setTimeout(f,80)); await refrescarEstado(); const z=ver('Carola Chavez'); return [/Falta anotar tus visitas de un día/.test(a), /Falta(n)? anotar tus visitas/.test(z), /8 personas atendidas/.test(z), visLeer(H['__visitas__2027-01__carola-chavez']).d['2027-01-13'].no]; });
  chk('4 · el día atrasado va en «Para hacer» y con «no trabajé» se va', r4.join()==='true,false,true,1', r4);
  const r5=await p.evaluate(async()=>{ ['Patricia Landivar','Fabián Godoy'].forEach((n,i)=>{ visAbrir(n,'2027-01-14'); VIS_FORM.p=12+i; VIS_FORM.c=3; visGuardar(); }); await new Promise(f=>setTimeout(f,120)); closeModal(); await refrescarEstado(); return ['patricia-landivar','fabian-godoy','carola-chavez'].map(k=>visLeer(H['__visitas__2027-01__'+k]).d['2027-01-14'].p); });
  chk('5 · las tres quedan guardadas', r5.join()==='12,13,8', r5);
  const r6=await p.evaluate(()=>{ const M=visMes('2027-01'), R={ ym:'2027-01', estado:'curso' }; visPryPoner(R); const s=document.getElementById('pry-visitas').innerHTML; UNLOCKED=true; visPryPoner(R); const t=document.getElementById('pry-visitas').textContent; let x=null; const d=downloadBlob, bx=buildXlsx; downloadBlob=()=>{}; buildXlsx=h=>{ x=h; return ''; }; visExcel('2027-01'); downloadBlob=d; buildXlsx=bx; UNLOCKED=false; return [M.T.p, M.T.c, s, /213/.test(t) && /Día por día/.test(t), x.length, x[0].matrix.slice(3).reduce((a,f)=>a+f[2].v,0), M.L.map(o=>[o.v,o.d,o.no,o.falta])]; });
  chk('6 · el mes suma 213 atendidas y 44 compraron en pantalla y Excel, y sin la contraseña no se ve', r6[0]===213 && r6[1]===44 && r6[2]==='' && r6[3] && r6[4]===2 && r6[5]===213, r6);
  const r7=await p.evaluate(()=>{ const f=STATE.filter(esFilaVisitas); return [f.length, f.every(esFilaSistema), f.every(x=>fueraDeConta(x)), pryVentas().length, cuposDelTurno('2027-01-16','AM').length]; });
  chk('7 · son filas del sistema: ni venta ni cupo', r7.join()==='3,true,true,3,3', r7);
  const q=await abrir(0), r8=await q.evaluate(()=>[/Personas que atendiste/.test(ver('Carola Chavez')), visHacerItem('Carola Chavez')]); chk('8 · sin la bandera, nada', !r8[0] && !r8[1], r8);
  chk('sin errores de la página', !errs.length, errs); await b.close(); console.log('\n'+ok+' bien · '+mal+' mal'); process.exit(mal?1:0); })();
