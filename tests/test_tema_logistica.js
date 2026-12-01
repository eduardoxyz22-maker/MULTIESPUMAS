/* 🚚 (01/12, dueño: «logística no le gusta el fondo navideño, quieren el fondo oscuro de Black Friday») En diciembre el aparato que eligió
   «Logística» o «Administración» (dueño: «logística y administración») ve el tema de Black Friday; los demás, Navidad. Cambia en el momento al elegir o dejar Logística. Se corre: node tests/test_tema_logistica.js */
const { chromium } = require('/opt/node22/lib/node_modules/playwright');
const path = require('path');
let PASS=0, FAIL=0; const chk=(l,c,e)=>{ c?PASS++:FAIL++; console.log((c?'✓':'✗'), l, e!=null?('· '+JSON.stringify(e)):''); };
const PEDIDOS = process.env.PEDIDOS || path.resolve('pedidos.html');
const cls=p=>p.evaluate(()=>['navidad','black-friday','todos-santos'].filter(t=>document.documentElement.classList.contains('tema-'+t)));
(async()=>{
  const b=await chromium.launch();
  const abrir=async(fecha, rol)=>{ const ctx=await b.newContext({timezoneId:'America/La_Paz'}); await ctx.route(/^https?:\/\//, r=>r.abort());
    if(rol) await ctx.addInitScript(r=>{ try{ localStorage.setItem('me_quien_rol', r); }catch(e){} }, rol);
    const p=await ctx.newPage(); await p.clock.setFixedTime(new Date(fecha)); await p.goto('file://'+PEDIDOS,{waitUntil:'load'}); await p.waitForTimeout(200); return p; };
  let p=await abrir('2026-12-01T10:00:00-04:00', 'logistica'); chk('1. diciembre + Logística → Black Friday', (await cls(p)).join()==='black-friday', await cls(p));
  p=await abrir('2026-12-01T10:00:00-04:00', 'admin'); chk('2. diciembre + Administración → Black Friday', (await cls(p)).join()==='black-friday', await cls(p));
  p=await abrir('2026-12-01T10:00:00-04:00', ''); chk('3. diciembre sin elegir → Navidad', (await cls(p)).join()==='navidad', await cls(p));
  await p.evaluate(()=>quienRol('logistica')); chk('4. elegir Logística cambia en el momento', (await cls(p)).join()==='black-friday', await cls(p));
  await p.evaluate(()=>quienRol('conta')); chk('5. Contabilidad vuelve a Navidad', (await cls(p)).join()==='navidad', await cls(p));
  p=await abrir('2026-11-05T10:00:00-04:00', 'logistica'); chk('6. fuera de diciembre no cambia nada (Todos Santos)', (await cls(p)).join()==='todos-santos', await cls(p));
  console.log(`\n${PASS} bien, ${FAIL} mal`); await b.close(); process.exit(FAIL?1:0);
})();
