/* La revisión del 29/12 (dueño: «revisá también cuadre y conciliación, mayoristas y atc… y la versión móvil»): en el celular se ve la plata de las listas
   que abren las fichas, y tres textos que no cerraban. */
const {chromium}=require('playwright');const URL='file://'+require('path').resolve(process.env.PEDIDOS||'pedidos.html');
let ok=0,mal=0;const T=(c,t)=>{c?ok++:mal++;if(!c)console.log('  ✗ '+t)};
(async()=>{const b=await chromium.launch(),er=[];
const abrir=async(w,h)=>{const p=await b.newPage({viewport:{width:w,height:h},timezoneId:'America/La_Paz'});p.on('pageerror',e=>er.push(e.message));p.on('dialog',d=>d.accept());await p.route(/^https?:/,r=>r.abort());
 await p.clock.setFixedTime(new Date('2026-12-29T15:00:00Z'));await p.addInitScript(()=>{window.VTA23_PRUEBA=1;window.MAY23_PRUEBA=1;window.CUA22_PRUEBA=1;window.CX_TOP_PRUEBA=1;window.CTA_ANCHA_PRUEBA=1;});await p.goto(URL);await p.waitForTimeout(500);
 await p.evaluate(()=>{const ts=d=>Date.parse(d+'T15:00:00Z');const v=(id,ven,cli,bs,mp,o)=>Object.assign({id,ts:ts('2026-12-20'),fecha:'2026-12-22',turno:'AM',oc:'OC 12-'+id,nota:'9'+id,cliente:cli,celular:'71200'+id,vendedor:ven,zona:'Norte',direccion:'CALLE 1',maps:'',productos:[{desc:'COLCHON TITANIO ICE',medida:'160x190',codigo:'CH1201',cant:1,precio:bs}],entregado:true,saldo:bs,acuenta:0,pagado:false,metodoPago:'',estado:'',fotos:[],nroDia:1,rev:1},o||{});
  STATE=[v('101','Isabel Robledo','CLIENTE DE NOMBRE LARGO GUTIERREZ',11780.5,'',{pagado:true,saldo:0,metodoPago:'~Efectivo 11780.5 @2026-12-20 #801'}),v('102','Maria Flores','HUGO TERRAZAS',5160.75),
   v('103','Isabel Robledo','INES PAREDES',900,'',{pagado:true,saldo:0,metodoPago:'~QR BISA 900 @2026-12-21 #802'}),
   v('201','Eduardo Añez','MULTICENTER',12345.6),v('202','Eduardo Añez','MULTICENTER',5000),v('203','Eduardo Añez','CAMSA',3400,'',{pagado:true,saldo:0,metodoPago:'~QR BISA 3400 @2026-12-21 #803'}),v('204','Eduardo Añez','CAMSA',0,'',{saldo:0,productos:[{desc:'COLCHON SOFT',medida:'105x190',codigo:'CS1',cant:1}]})];
  CARGA_GEN++;clearTimeout(CARGA_TIMER);CARGA_ESTADO='ok';window.apiPost=x=>Promise.resolve({ok:true});window.apiList=()=>Promise.resolve(STATE);
  RETIROS=[['1','Isabel Robledo',1000.5,'2026-12-22']].map(x=>filaDeRetiro({id:'__ret_'+x[0]+'__',entrega:x[1],retira:'Eduardo Añez',monto:x[2],tipo:'Facturado',notas:['2288'],fecha:x[3],fotos:[],tick:[]}));
  UNLOCKED=true;mostrarBotonesTodos();showView('conta');});await p.waitForTimeout(500);return p;};
const dentro=(p,sel,re)=>p.evaluate(([sel,re])=>{const R=new RegExp(re),E=[...document.querySelectorAll(sel)].filter(e=>R.test(e.textContent)&&e.getClientRects().length);return !!E.length&&E.every(e=>{const r=e.getBoundingClientRect();return r.left>=0&&r.right<=innerWidth+.5&&e.scrollWidth<=e.clientWidth+1;});},[sel,re]);
for(const w of [390,320]){const p=await abrir(w,844);
 await p.evaluate(()=>{document.querySelector('#cta-tab [data-val=cuadre]').click()});await p.waitForTimeout(900);
 await p.evaluate(()=>abrirPorCobrar('cuadre'));T(await dentro(p,'#pc-lista td:last-child','5\\.160'),w+': en «Falta cobrar» se ve el saldo');T(await p.evaluate(()=>/Maria Flores/.test(document.querySelector('#pc-lista td').innerText)),w+': la vendedora va debajo del cliente');
 await p.evaluate(()=>{closeModal();abrirEfectivo()});await p.waitForTimeout(80);T(await dentro(p,'#efe-lista td:last-child','retirado|mano'),w+': en «Ver cobros» se ve «¿Se retiró?»');
 await p.evaluate(()=>{closeModal();abrirBancos()});T(await dentro(p,'#bco-lista td:last-child','900'),w+': en «Bancos» se ve lo pagado');
 await p.evaluate(()=>{closeModal();abrirRetiros()});await p.waitForTimeout(200);T(await dentro(p,'#ret-lista td:nth-child(6)','1\\.000,50'),w+': en «Retiros» se ve el monto');T(await p.evaluate(()=>{const b=[...document.querySelectorAll('#ret-lista td:nth-child(8) button')];return b.length&&b.every(x=>x.getBoundingClientRect().height>=43)}),w+': corregir y borrar un retiro, para el dedo');
 T(await p.evaluate(()=>!/ya tildados/i.test(document.getElementById('ret-form').innerText)),w+': sin nada tildado no dice «ya tildados»');
 await p.evaluate(()=>{const e=document.getElementById('ret-entrega');e.value='Isabel Robledo';e.dispatchEvent(new Event('change',{bubbles:true}));});await p.waitForTimeout(200);T(await dentro(p,'#ret-cobros .ret-cob>b','Bs'),w+': al retirar se ve cuánto es cada cobro');
 await p.evaluate(()=>{closeRetiros();document.querySelector('#cta-tab [data-val=mayor]').click()});await p.waitForTimeout(900);
 await p.evaluate(()=>showContaModal('201'));await p.waitForTimeout(200);T(await p.evaluate(()=>[...document.querySelectorAll('#modal-box .modal-b *')].filter(e=>e.getClientRects().length&&e.getBoundingClientRect().right>innerWidth).length===0),w+': la ficha de la venta entra entera');
 await p.evaluate(()=>{closeModal();cbzAbrir('ant')});await p.waitForTimeout(150);T(await p.evaluate(()=>{const t=document.querySelector('.cbz-tw');return !t||t.scrollWidth<=t.clientWidth+1}),w+': la antigüedad se ve sin correrla');
 await p.evaluate(()=>closeModal());T(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),w+': la página no se corre');await p.close();}
{const p=await abrir(1366,900);
 for(const [w,al] of [[1366,80],[1180,80]]){await p.setViewportSize({width:w,height:900});await p.evaluate(()=>{document.querySelector('#cta-tab [data-val=cuadre]').click()});await p.waitForTimeout(700);T(await p.evaluate(a=>document.querySelector('.c22-bar').getBoundingClientRect().height<=a,al),w+': los filtros del Cuadre en un solo renglón');}
 T(await p.evaluate(()=>{const r=[...document.querySelectorAll('.c22-bar button')].map(b=>b.getAttribute('aria-label')||b.innerText);return r.includes('Retiro de efectivo')&&r.includes('Copiar')&&r.includes('Excel')}),'los botones conservan su nombre');
 await p.setViewportSize({width:1366,height:900});await p.evaluate(()=>{const c=STATE.find(x=>x.id==='101');window._cp=cuadrePagos;cuadrePagos=function(){return _cp.apply(this,arguments).concat([{p:c,fecha:'2026-12-23',monto:-600,metodo:'Efectivo',dev:true,nota:'↩️ DEVOLUCIÓN'}])};abrirBancos()});
 const t=await p.evaluate(()=>document.querySelector('#bco-lista').innerText);T(/600,00 se devolvió en efectivo/.test(t)&&!/salió/.test(t),'lo devuelto en efectivo no figura como salida del banco');await p.evaluate(()=>{closeModal();cuadrePagos=_cp});
 await p.evaluate(()=>{document.querySelector('#cta-tab [data-val=mayor]').click()});await p.waitForTimeout(900);
 T(await p.evaluate(()=>{const b=[...document.querySelectorAll('.v23-may-g button')].find(x=>/CAMSA/.test(x.textContent));return !!b&&/1 sin monto/.test(b.innerText)&&!/todo cobrado/.test(b.innerText)}),'un cliente con una OC sin monto no dice «todo cobrado»');
 await p.evaluate(()=>V23.cliente('Multicenter'));await p.waitForTimeout(400);T(await p.evaluate(()=>/^Ventas a Multicenter\s*2$/.test(document.querySelector('#v23-cab h4').innerText.trim())),'con un cliente elegido el título lo nombra y cuenta lo suyo');
 await p.close();}
T(!er.length,'sin errores: '+er.slice(0,2).join(' | '));console.log(ok+' bien, '+mal+' mal');await b.close();process.exit(mal?1:0)})();
