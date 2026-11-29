/* 🗑️ (29/11, Jarvis #37) «Productos del mes» con el MISMO corte que Contabilidad: una venta que se está borrando (los 5 s de «Deshacer»)
   no entra ni se exporta; si se deshace, vuelve. Datos SINTÉTICOS.   Se corre:  node tests/test_jarvis29_productos_borrado.cjs */
const path=require('path'),{pathToFileURL}=require('url');
let pw;try{pw=require('playwright');}catch(e){pw=require('/opt/node22/lib/node_modules/playwright');}
const PEDIDOS=process.env.PEDIDOS||path.resolve(__dirname,'..','pedidos.html');
let PASS=0,FAIL=0;const chk=(t,c,e)=>{c?PASS++:FAIL++;console.log((c?'✓ ':'✗ ')+t+(e!=null?' · '+JSON.stringify(e):''));};
(async()=>{
 const browser=await pw.chromium.launch({executablePath:process.env.CHROME_PATH||'/opt/pw-browsers/chromium-1194/chrome-linux/chrome',args:['--no-sandbox']});
 try{
  const page=await browser.newPage({viewport:{width:1500,height:1000},timezoneId:'America/La_Paz'}),errors=[];
  page.on('pageerror',e=>errors.push(e.message));await page.route(/^https?:/,r=>r.abort());
  await page.clock.setFixedTime(new Date('2026-11-20T11:00:00-04:00'));
  await page.goto(pathToFileURL(PEDIDOS).href);
  await page.evaluate(()=>{
    localStorage.clear();CONNECTED=true;UNLOCKED=false;window.DESH_PRUEBA=1;
    var el=(id,val)=>document.querySelectorAll('#'+id+' [data-val]').forEach(e=>e.classList.toggle('active',e.dataset.val===val));
    el('cta-tab','ventas');el('cta-mode','mes');el('cta-base','ingreso');
    var ts=new Date('2026-11-10T12:00:00-04:00').getTime();
    var v=(id)=>({id:id,vendedor:'Fernando Peinado',cliente:'Cliente '+id,nota:id,oc:'11-'+id,fecha:'2026-11-10',ts:ts,productos:[{codigo:'A',desc:'Colchón ejemplo',medida:'140x190',cant:1,precio:100}],pagado:false,saldo:100,acuenta:0,metodoPago:'',entregado:false});
    window._dat=[v('201'),v('202')];
    STATE=JSON.parse(JSON.stringify(_dat));
    document.getElementById('cta-vendedor').innerHTML='<option value="">Todos</option><option>Fernando Peinado</option>';
    document.getElementById('cta-vendedor').value='';document.getElementById('cta-mes').value='2026-11';
    apiList=()=>Promise.resolve({ok:true,pedidos:JSON.parse(JSON.stringify(_dat))});   // la planilla todavía lo tiene (se borra a los 5 s)
    window._borrados=[];realDelete=function(id){_borrados.push(id);return Promise.resolve();};
    downloadBlob=function(){};
  });
  await page.evaluate(()=>abrirProductosMes());
  let r=await page.evaluate(()=>PM_REPORTE.pedidos);
  chk('antes de borrar: las 2 ventas',r===2,r);
  await page.evaluate(()=>{pmCerrar();borrarConDeshacer('202');});
  r=await page.evaluate(()=>({enState:!!findById('202'),borrados:_borrados.length}));
  chk('borrar con «Deshacer»: sale de la pantalla y todavía no se mandó',!r.enState&&r.borrados===0,r);
  await page.evaluate(()=>abrirProductosMes());
  r=await page.evaluate(()=>({n:PM_REPORTE.pedidos,notas:PM_REPORTE.detalle.map(l=>l.nota),hojas:JSON.stringify(pmHojas(PM_REPORTE))}));
  chk('durante los 5 s, Productos del mes NO cuenta la venta que se está borrando',r.n===1&&r.notas.indexOf('202')<0,r.n);
  chk('…y el Excel tampoco la lleva',r.hojas.indexOf('Cliente 202')<0);
  await page.evaluate(()=>{pmCerrar();var b=document.querySelector('#desh button, #desh [data-desh], #desh .desh-btn');if(b)b.click();else if(typeof deshHacer==='function')deshHacer();});
  r=await page.evaluate(()=>!!findById('202'));
  chk('«Deshacer» la devuelve a la pantalla',r,r);
  await page.evaluate(()=>abrirProductosMes());
  r=await page.evaluate(()=>PM_REPORTE.pedidos);
  chk('deshecho: vuelve a contar en Productos del mes',r===2,r);
  chk('sin errores de página',errors.length===0,errors);
 }finally{await browser.close();console.log('\n'+PASS+' bien · '+FAIL+' mal');process.exitCode=FAIL?1:0;}
})();
