/* 🔒 «¿QUIÉN ESTÁ USANDO EL PANEL?» PIDE LA CONTRASEÑA DEL PANEL (05/12/2026; dueño: «al momento de seleccionar contabilidad, Eduardo o
   administración o logística… aparezca directamente la opción para colocar la contraseña… tengo que ir directo a administración»).

   LO QUE CUIDA:
   1. Administración: sale la ventana; una contraseña mala la vuelve a pedir («Esa no es»); la buena abre el panel (`UNLOCKED`, como en Administración).
   2. Contabilidad, Logística y Eduardo también la piden; «Ahora no» la cierra y el panel sigue cerrado, sin romper nada.
   3. Una vendedora no la ve. Con el panel ya abierto no sale.
   4. La 🛡️ Clave de administración del servidor sigue pidiéndose DESPUÉS (si falta), no al mismo tiempo.
   5. (revisión de Fable → dueño: «Hazlo») «No preguntar más en este aparato» + «Ahora no»: ese rol ya no la ve en ese aparato (los otros sí);
      poner la contraseña bien la vuelve a activar.
   6. «Recordar en esta compu hasta la noche» + la contraseña buena: queda recordada para hoy (`admDiaVale`), como en Administración.
   Se corre:  node tests/test_quien_clave_panel.js */
const { chromium } = require('/opt/node22/lib/node_modules/playwright');
const path = require('path');
let PASS=0, FAIL=0;
const chk=(l,c,e)=>{ c?PASS++:FAIL++; console.log((c?'✓':'✗'), l, e!=null?('· '+(typeof e==='string'?e:JSON.stringify(e)).slice(0,400)):''); };
const PEDIDOS = process.env.PEDIDOS || path.resolve(__dirname, '..', 'pedidos.html');

(async()=>{
  const browser = await chromium.launch({ executablePath:'/opt/pw-browsers/chromium-1194/chrome-linux/chrome', args:['--no-sandbox'] });
  const errores=[];
  const ctx = await browser.newContext({ viewport:{ width:1280, height:900 }, timezoneId:'America/La_Paz' });
  const page = await ctx.newPage();
  page.on('pageerror', e => errores.push(e.message)); page.on('dialog', d => d.dismiss());
  await ctx.route(/^https:\/\//, r => r.abort());
  await page.clock.setFixedTime(new Date('2026-12-05T11:00:00-04:00'));
  await page.goto('file://' + PEDIDOS, { waitUntil:'load' });
  await page.waitForTimeout(300);
  const r = await page.evaluate(async () => {
    var o={}, esperar=function(ms){ return new Promise(function(r){ setTimeout(r, ms); }); };
    CONNECTED=true; CARGA_GEN++; CARGA_ESTADO='ok'; try{ clearTimeout(CARGA_TIMER); clearInterval(CARGA_TIC); }catch(e){}
    if(typeof AUTO_TIMER!=='undefined' && AUTO_TIMER) clearInterval(AUTO_TIMER);
    apiList=function(){ return Promise.resolve({ ok:true, pedidos:[] }); };
    window.QUIEN_PRUEBA=1; window.QUIEN_PASS_PRUEBA=1; window.PREG_PRUEBA=1; window.QUIEN_CLAVE_PRUEBA=1;
    localStorage.setItem(LS_ADMIN, sha256('clave-de-prueba'));
    ADMIN_KEY_LOCAL='x';   // la 🛡️ ya está: solo se mira la contraseña del panel
    var ventana=function(){ var i=document.querySelector('.preg-in'); var c=i && i.closest('.preg-c'); return c ? c.innerText.replace(/\s+/g,' ') : ''; };
    var escribir=async function(t){ var i=document.querySelector('.preg-in'); i.value=t; document.querySelector('.preg-si').click(); await esperar(150); };
    var ahoraNo=async function(){ var b=document.querySelector('.preg-no'); if(b) b.click(); await esperar(150); };
    /* 1 */
    UNLOCKED=false; quienElegir('', 'admin'); await esperar(200);
    o.adm=ventana();
    await escribir('mala'); o.mal=ventana(); o.malUnl=UNLOCKED;
    await escribir('clave-de-prueba'); o.bien=UNLOCKED; o.cerrada=!document.querySelector('.preg-in');
    /* 2 */
    o.otros={};
    for(const [v, rol] of [['', 'conta'], ['', 'logistica'], ['Eduardo Añez', '']]){
      UNLOCKED=false; quienElegir(v, rol); await esperar(200);
      var t=ventana(); await ahoraNo();
      o.otros[rol||v]={ sale:/Contraseña del panel/.test(t), unl:UNLOCKED, cerrada:!document.querySelector('.preg-in') };
    }
    /* 3 */
    UNLOCKED=false; quienElegir('Mirian Salazar'); await esperar(200); o.vend=ventana(); await ahoraNo();
    UNLOCKED=true; quienElegir('', 'admin'); await esperar(200); o.yaAbierto=ventana(); await ahoraNo();
    /* 4: sin la 🛡️, primero la contraseña del panel y recién después la otra */
    UNLOCKED=false; ADMIN_KEY_LOCAL=''; var pidio=0; var _p=pedirClaveAdmin; pedirClaveAdmin=function(){ pidio++; };
    quienElegir('', 'conta'); await esperar(600); o.antes=pidio; o.primero=/Contraseña del panel/.test(ventana());
    await ahoraNo(); await esperar(600); o.despues=pidio; pedirClaveAdmin=_p;
    ADMIN_KEY_LOCAL='x'; window.ADM_DIA_PRUEBA=1;
    var tildar=function(k){ var i=document.querySelector('.qpass-chk input[data-k="'+k+'"]'); if(!i) return false; i.checked=true; i.dispatchEvent(new Event('change')); return true; };
    /* 5 */
    UNLOCKED=false; quienElegir('', 'logistica'); await esperar(200); o.hayNo=tildar('no'); await ahoraNo();
    UNLOCKED=false; quienElegir('', 'logistica'); await esperar(200); o.logOtraVez=ventana(); await ahoraNo();
    UNLOCKED=false; quienElegir('', 'conta'); await esperar(200); o.contaSigue=/Contraseña del panel/.test(ventana());
    await escribir('clave-de-prueba'); o.contaUnl=UNLOCKED;
    UNLOCKED=false; quienElegir('', 'logistica'); await esperar(200); o.logVuelve=/Contraseña del panel/.test(ventana()); await ahoraNo();
    /* 6 */
    try{ localStorage.removeItem(ADM_DIA_LS); }catch(e){}
    UNLOCKED=false; quienElegir('', 'admin'); await esperar(200); o.hayDia=tildar('dia'); await escribir('clave-de-prueba');
    o.diaUnl=UNLOCKED; o.diaVale=admDiaVale();
    return o; });
  chk('1a. Administración: sale la ventana de la contraseña del panel', /Contraseña del panel/.test(r.adm) && /Administración/.test(r.adm), r.adm);
  chk('1b. contraseña mala: la vuelve a pedir y dice que no es', /Esa no es la contraseña/.test(r.mal) && r.malUnl===false, r.mal);
  chk('1c. la buena abre el panel y cierra la ventana', r.bien===true && r.cerrada, [r.bien, r.cerrada]);
  for(const k of ['conta','logistica','Eduardo Añez'])
    chk('2. '+k+': sale la ventana y «Ahora no» la cierra sin abrir el panel', r.otros[k] && r.otros[k].sale && r.otros[k].unl===false && r.otros[k].cerrada, r.otros[k]);
  chk('3a. una vendedora no la ve', r.vend==='', r.vend);
  chk('3b. con el panel ya abierto no sale', r.yaAbierto==='', r.yaAbierto);
  chk('4. la 🛡️ del servidor espera a que se conteste la del panel', r.primero && r.antes===0 && r.despues===1, [r.primero, r.antes, r.despues]);
  chk('5a. «No preguntar más» + «Ahora no»: Logística ya no la ve en este aparato', r.hayNo && r.logOtraVez==='', [r.hayNo, r.logOtraVez]);
  chk('5b. …pero Contabilidad sí, y con la contraseña buena Logística vuelve a verla', r.contaSigue && r.contaUnl===true && r.logVuelve, [r.contaSigue, r.contaUnl, r.logVuelve]);
  chk('6. «Recordar hasta la noche» + contraseña buena: queda recordada para hoy', r.hayDia && r.diaUnl===true && r.diaVale===true, [r.hayDia, r.diaUnl, r.diaVale]);
  chk('sin errores de la página', !errores.length, errores);
  await browser.close();
  console.log('\n'+PASS+' bien · '+FAIL+' mal'); process.exit(FAIL?1:0);
})();
