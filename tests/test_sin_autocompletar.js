/* 🚫🔑 SIN AUTOCOMPLETAR DEL NAVEGADOR (07/12/2026; dueño: «se me escriben nombres, claves que no son»). Toda contraseña con `new-password`, todo
   campo de texto con `off`, también los que se arman después. Se corre:  node tests/test_sin_autocompletar.js */
const { chromium } = require('/opt/node22/lib/node_modules/playwright');
const path = require('path');
let PASS=0, FAIL=0;
const chk=(l,c,e)=>{ c?PASS++:FAIL++; console.log((c?'✓':'✗'), l, e!=null?('· '+JSON.stringify(e).slice(0,400)):''); };
const PEDIDOS = process.env.PEDIDOS || path.resolve(__dirname, '..', 'pedidos.html');
(async()=>{
  const b=await chromium.launch({ executablePath:'/opt/pw-browsers/chromium-1194/chrome-linux/chrome', args:['--no-sandbox'] });
  const ctx=await b.newContext(); await ctx.route(/^https?:\/\//, r=>r.abort());
  const page=await ctx.newPage(); const err=[]; page.on('pageerror',e=>err.push(e.message)); page.on('dialog',d=>d.dismiss());
  await page.goto('file://'+PEDIDOS,{waitUntil:'load'}); await page.waitForTimeout(300);
  const r=await page.evaluate(async()=>{
    var L=[].slice.call(document.getElementsByTagName('input'));
    var malPass=L.filter(function(i){ return i.type==='password' && i.getAttribute('autocomplete')!=='new-password'; }).map(function(i){ return i.id; });
    var malTxt=L.filter(function(i){ return /^(text|search|tel|number|email|url)$/.test(i.type) && i.getAttribute('autocomplete')!=='off'; }).map(function(i){ return i.id||i.name||i.className; });
    var d=document.createElement('div'); d.innerHTML='<input type="password" id="zz-p"><input type="text" id="zz-t" autocomplete="email"><input type="text" id="zz-ok" data-autocompletar autocomplete="name">';
    document.body.appendChild(d); await new Promise(function(r){ setTimeout(r,20); });
    return { n:L.length, malPass:malPass, malTxt:malTxt.slice(0,10), nMal:malTxt.length,
      dinP:document.getElementById('zz-p').getAttribute('autocomplete'), dinT:document.getElementById('zz-t').getAttribute('autocomplete'), dinOk:document.getElementById('zz-ok').getAttribute('autocomplete'),
      mis:(document.getElementById('mis-q')||{}).autocomplete };
  });
  chk('1. al abrir, ninguna contraseña queda para que el navegador la rellene (new-password)', r.malPass.length===0, r.malPass);
  chk('2. al abrir, ningún campo de texto queda con el autocompletar prendido (off), el buscador de Mis pedidos incluido', r.nMal===0 && r.mis==='off', r);
  chk('3. lo que se arma después también: contraseña → new-password, texto → off', r.dinP==='new-password' && r.dinT==='off', r);
  chk('4. un campo marcado data-autocompletar se respeta', r.dinOk==='name', r);
  chk('sin errores de la página', err.length===0, err);
  console.log('\n'+PASS+' bien · '+FAIL+' mal'); await b.close(); process.exit(FAIL?1:0);
})();
