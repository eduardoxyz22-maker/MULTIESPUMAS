/* 🏬 (22/12) Carola Chávez y Fabián Godoy a Ventura Mall para lo CARGADO desde el 21/12; lo anterior sigue en su tienda (dueño).
   La página y el .gs con los mismos datos. */
const { chromium } = require('/opt/node22/lib/node_modules/playwright'); const fs=require('fs'), path=require('path'), vm=require('vm');
const R=path.join(__dirname,'..'); let ok=0, mal=0; const chk=(n,c,x)=>{ if(c){ok++;console.log('  ✅ '+n);} else {mal++;console.log('  ❌ '+n+(x!==undefined?'  → '+JSON.stringify(x):''));} };
const V=['Juan Pablo Paredes','Fernando Peinado','Mauricio Merida','Carola Chavez','Isabel Robledo','Mirian Salazar','Maria Flores','Jonathan Monje','Andrea Orias','Fabián Godoy','Valeria Barboza','Midori Saavedra','Patricia Landivar','Carola Patricia Landívar'];
const D=['2026-10-15','2026-11-01','2026-12-01','2026-12-20','2026-12-21','2026-12-22','2027-01-05'];
const M=[['2026-10','2026-10-05'],['2026-11','2026-10-20'],['2026-12','2026-11-28'],['2026-12','2026-12-20'],['2026-12','2026-12-21'],['2027-01','2026-12-20'],['2027-01','2026-12-21'],['2027-01','2027-01-03'],['2027-02','2026-10-09'],['2026-12','']];
(async()=>{ const b=await chromium.launch({ executablePath:'/opt/pw-browsers/chromium', args:['--no-sandbox'] }).catch(()=>chromium.launch());
  const ctx=await b.newContext({ timezoneId:'America/La_Paz' }); await ctx.route(/^https?:\/\//,r=>r.abort()); const p=await ctx.newPage(); p.on('dialog',d=>d.dismiss());
  await p.clock.setFixedTime(new Date('2026-12-22T15:00:00-04:00')); await p.goto('file://'+(process.env.PEDIDOS||path.join(R,'pedidos.html'))); await p.waitForTimeout(300);
  const ts=(d)=>new Date(d+'T15:00:00-04:00').getTime();
  const PS=[['a','Carola Chavez','2026-12-18','2026-12-10',1000],['b','Carola Chavez','2026-12-23','2026-12-21',3000],['c','Carola Chavez','2027-01-05','2026-12-15',500],['d','Carola Chavez','2027-01-06','2026-12-22',700],
    ['e','Fabian Godoy','2026-12-19','2026-12-19',400],['f','Fabián Godoy','2026-12-24','2026-12-22',600],['g','Isabel Robledo','2026-12-24','2026-12-22',900],['h','Patricia Landivar','2026-12-24','2026-12-22',100]]
    .map(x=>({ id:x[0], oc:'12-'+x[0], vendedor:x[1], cliente:'C '+x[0], fecha:x[2], turno:'AM', ts:ts(x[3]), saldo:x[4], acuenta:0, productos:[{desc:'COLCHON SOFT',medida:'140x190',cant:1,precio:x[4]}] }));
  const pag=await p.evaluate(([V,D,M,PS])=>{ CARGA_GEN++; STATE=PS; const o={ dia:{}, mes:{} };
    V.forEach(v=>{ o.dia[v]=D.map(d=>sucursalDeVendedor(v,d)); o.mes[v]=M.map(m=>sucursalDeVentaMes(v,m[0],m[1])); });
    o.v={}; pryVentas().forEach(x=>o.v[x.id]=[x.ym,x.st]); o.hoy=[sucursalDeVendedor('Carola Chavez'),sucursalDeVendedor('Fabián Godoy')];
    METAS_PRUEBA=1; const R=proyeccionMes('2026-12'); const T=cxPryTiendas(R); o.t={}; T.forEach(t=>o.t[t.st]=t.vendido); o.calor=pryCalorTienda(PS[1],'2026-12')+'|'+pryCalorTienda(PS[2],'2027-01');
    o.dom=TIENDAS_DOMINGO.map(x=>sinTildes(x).toUpperCase()).sort(); o.ini=PRY_DOM_TIENDA; return o; },[V,D,M,PS]);
  await b.close();
  console.log('\n1 · La página');
  chk('Carola: Central en octubre, Banzer desde noviembre, Ventura Mall desde el 21/12', JSON.stringify(pag.dia['Carola Chavez'])===JSON.stringify(['Central','Tienda Banzer','Tienda Banzer','Tienda Banzer','Ventura Mall','Ventura Mall','Ventura Mall']), pag.dia['Carola Chavez']);
  chk('Fabián: Central hasta el 20/12 y Ventura Mall desde el 21/12', JSON.stringify(pag.dia['Fabián Godoy'].slice(1))===JSON.stringify(['Central','Central','Central','Ventura Mall','Ventura Mall','Ventura Mall']), pag.dia['Fabián Godoy']);
  chk('los otros no se mueven', V.filter(v=>!/Chavez|Godoy/.test(v)).every(v=>pag.dia[v][3]===pag.dia[v][4]), pag.dia);
  chk('la lista del dueño, los 13', JSON.stringify(V.slice(0,13).map(v=>pag.dia[v][5]))===JSON.stringify(['Carmelo','Charcas','Mutualista','Ventura Mall','Central','Mia Plaza','Buenos Aires','Mia Plaza','Tienda Banzer','Ventura Mall','Tienda Banzer','Central','Ventura Mall']));
  chk('lo cargado antes del 21/12 queda en su tienda aunque se entregue en enero', pag.v.c[0]==='2027-01' && pag.v.c[1]==='Tienda Banzer' && pag.v.d[1]==='Ventura Mall', pag.v);
  chk('diciembre de Carola se parte: 1.000 en Banzer y 3.000 en Ventura', pag.v.a[1]==='Tienda Banzer' && pag.v.b[1]==='Ventura Mall', pag.v);
  chk('Por tienda: Banzer 1.000 · Central 1.300 · Ventura Mall 3.700, y la suma no cambia', pag.t['Tienda Banzer']===1000 && pag.t['Central']===1300 && pag.t['Ventura Mall']===3700, pag.t);
  chk('el calendario usa la misma tienda', pag.calor==='Ventura Mall|Tienda Banzer', pag.calor);
  console.log('\n2 · El servidor dice lo mismo');
  const C={ console, Logger:{log(){}}, PropertiesService:{getScriptProperties:()=>({getProperty:()=>null,getProperties:()=>({}),setProperty(){}})}, CacheService:{getScriptCache:()=>({get:()=>null,put(){}})}, Utilities:{ formatDate:(d,z,f)=>new Date(d.getTime()-4*3600e3).toISOString().slice(0,10) }, Session:{getScriptTimeZone:()=>'America/La_Paz'} };
  vm.createContext(C); vm.runInContext(fs.readFileSync(process.env.GS||path.join(R,'google-apps-script.gs'),'utf8'),C);
  chk('la tienda por día, los 13 y los días', V.every(v=>JSON.stringify(D.map(d=>C.waSucDeVend_(v,d)))===JSON.stringify(pag.dia[v])));
  chk('la tienda por mes y día de carga', V.every(v=>JSON.stringify(M.map(m=>C.waSucDeVentaMes_(v,m[0],m[1])))===JSON.stringify(pag.mes[v])), V.filter(v=>JSON.stringify(M.map(m=>C.waSucDeVentaMes_(v,m[0],m[1])))!==JSON.stringify(pag.mes[v])));
  chk('la tienda de cada venta', PS.every(q=>C.waTiendaDe_(q,pag.v[q.id][0])===pag.v[q.id][1]), PS.map(q=>[q.id,C.waTiendaDe_(q,pag.v[q.id][0])]));
  const T={ 'Tienda Banzer':{vends:{}}, 'Ventura Mall':{vends:{}} }, k=C.waEfeNorm_('Carola Chavez'); T['Tienda Banzer'].vends[k]={bs:1000,n:1}; T['Ventura Mall'].vends[k]={bs:3000,n:1};
  chk('la meta se parte por lo vendido en cada tienda (25 % y 75 %)', JSON.stringify(C.waMetaPartes_(T,'Carola Chavez','2026-12'))===JSON.stringify([['Tienda Banzer',0.25],['Ventura Mall',0.75]]), C.waMetaPartes_(T,'Carola Chavez','2026-12'));
  chk('sin ventas, la meta va entera a la de la lista', JSON.stringify(C.waMetaPartes_({},'Carola Chavez','2027-01'))===JSON.stringify([['Ventura Mall',1]]));
  console.log('\n3 · Ventura abre los domingos (dueño: «de lunes a lunes de 10 a 22»)');
  const K={ usuarios:{'carola chavez':'1','fabian godoy':'2','patricia landivar':'3','midori saavedra':'4','andrea orias':'5'}, nomDe:{}, dos:{}, sucs:{'1':'Tienda Mall Ventura Sur','2':'Central','3':'Ventura','4':'Ventura','5':'Tienda Banzer'} };
  const RD=vm.runInContext('Date',C); vm.runInContext("var __D=Date; Date=function(a){ return arguments.length ? new __D(a) : new __D(Date.now()); }; Date.now=function(){ return __D.parse('2026-12-27T08:35:00-04:00'); }; Date.parse=__D.parse; Date.UTC=__D.UTC; Date.prototype=__D.prototype;",C);
  const va=n=>!C.waBdDomingo_({nombre:n},K);
  chk('el «Buen día» del domingo les llega a Carola, Fabián, Patricia y Andrea; a Midori (Central) no, diga lo que diga Kommo', va('Carola Chavez') && va('Fabián Godoy') && va('Patricia Landivar') && va('Andrea Orias') && !va('Midori Saavedra'));
  chk('las tiendas del domingo son las mismas en la página', JSON.stringify(Array.from(C.WA_SUC_DOMINGO).sort())===JSON.stringify(pag.dom) && JSON.stringify(C.WA_DOM_TIENDA)===JSON.stringify(pag.ini), [pag.dom,pag.ini]);
  console.log('\n'+(mal?'❌':'✅')+' '+ok+' bien, '+mal+' mal'); process.exit(mal?1:0);
})();
