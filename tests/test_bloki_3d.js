/* 🎬 BLOKI 3D ANIMADO (19/12, dueño: «los Bloki no tienen animaciones, solo el bot y el de anuncios… ahí Jarvis prepara animaciones»
   → «ya subió Jarvis las animaciones al Drive, revisalas»). Lo que esta prueba cuida:
   1. Cada foto que el panel nombra existe; las de traje y gesto son ANIMADAS (WebP con «ANIM») y cada una tiene su «-quieto» de UN cuadro
      (Jarvis: «Fijos/ incluye una alternativa por gesto para movimiento reducido»).
   2. En la esquina sale la animación del traje de la pestaña; con «menos movimiento» sale la quieta (también el grito).
   3. La caja no se mece encima de la animación (Jarvis: «evitá agregar un segundo movimiento al contenedor»).
   4. El bot se mueve con su animación Y ENCIMA siguen las burbujas de CSS que salen del celular (dueño: «me gusta el celular de Bloki de
      ahora pero él debe animarse también»).
   5. Mientras baja una foto, queda la de antes; si no existe, vuelve el dibujo.
   Se corre:  node tests/test_bloki_3d.js   (desde la raíz del repo) */
const { chromium } = require('/opt/node22/lib/node_modules/playwright');
const path = require('path'), fs = require('fs');
let PASS=0, FAIL=0;
const chk=(l,c,e)=>{ c?PASS++:FAIL++; console.log((c?'✓':'✗'), l, e!=null?('· '+(typeof e==='string'?e:JSON.stringify(e)).slice(0,300)):''); };
const PEDIDOS = process.env.PEDIDOS || path.resolve('pedidos.html');
const DIR = path.dirname(PEDIDOS);
const esAnim = f => { try { const b=fs.readFileSync(f); return b.indexOf(Buffer.from('ANIM'))>0 && b.indexOf(Buffer.from('ANMF'))>0; } catch(e){ return null; } };

(async () => {
  console.log('\n── 1. Los archivos ──');
  const ANIM=['vendedor','logistica','conta','anuncio','aprobado','senala','regalo','campana','arbol','bot','bot-enero','festeja','mira','grito',
    'vendedor-enero','logistica-enero','conta-enero','anuncio-enero','aprobado-enero','senala-enero','bot-enero-azul','festeja-enero','mira-enero','grito-enero'];
  for (const n of ANIM) {
    const f=path.join(DIR,'asistente','bloki-3d-'+n+'.webp');
    const sz=fs.existsSync(f)?fs.statSync(f).size:0;
    chk(n+': animada y de menos de 500 KB', esAnim(f)===true && sz>0 && sz<500000, sz);
    if (!/^grito/.test(n)) { const q=path.join(DIR,'asistente','bloki-3d-'+n+'-quieto.webp'); chk(n+': tiene su quieta de un cuadro', fs.existsSync(q) && esAnim(q)===false); }
  }

  const browser = await chromium.launch({ executablePath:'/opt/pw-browsers/chromium-1194/chrome-linux/chrome', args:['--no-sandbox'] });
  const errores=[];
  const abrir = async (reducido, dia) => {
    const ctx = await browser.newContext({ viewport:{ width:1280, height:860 }, timezoneId:'America/La_Paz', reducedMotion: reducido?'reduce':'no-preference' });
    const page = await ctx.newPage();
    page.on('pageerror', e => errores.push(e.message));
    page.on('dialog', d => d.accept());
    await ctx.route(/^https?:/, r => r.abort());
    await page.addInitScript(() => { window.ASIS_PRUEBA=1; window.BLOKI_FOTO_PRUEBA=1; try{ localStorage.clear(); sessionStorage.clear(); }catch(e){} });
    await page.clock.setFixedTime(new Date((dia||'2026-12-19')+'T10:00:00-04:00'));
    await page.goto('file://' + PEDIDOS, { waitUntil:'load' });
    await page.waitForTimeout(1500);
    await page.evaluate(() => { CARGA_GEN++; CARGA_ESTADO='ok'; ULTIMO_ERROR=''; try{ clearTimeout(CARGA_TIMER); clearInterval(CARGA_TIC); }catch(e){}
      loadFromServer=function(){}; apiList=function(){ return Promise.resolve({ ok:true, pedidos:[] }); }; STATE=[]; try{ quienCerrar(); }catch(e){} });
    return { ctx, page };
  };
  const srcEn = async (page, vista) => { await page.evaluate(v => { try{ window.botVe=()=>true; }catch(e){} showView(v); blokiPoner(); }, vista);
    await page.waitForFunction(() => { const i=document.querySelector('#asis-yo img'); return i && i.getAttribute('src')===i._blokiQuiere; }, null, { timeout:8000 }).catch(()=>{});
    return page.evaluate(() => { const i=document.querySelector('#asis-yo img'); return i ? i.getAttribute('src') : ''; }); };

  console.log('\n── 2. La esquina, por pestaña ──');
  { const { ctx, page } = await abrir(false);
    const CASOS=[['form','vendedor'],['conta','conta'],['admin','logistica'],['bot','bot']];
    for (const [v,f] of CASOS) { const s=await srcEn(page, v); chk(v+' → bloki-3d-'+f+'.webp (animada)', s.indexOf('bloki-3d-'+f+'.webp')>=0, s); }
    const gr=await page.evaluate(() => blokiGritoSrc()); chk('el grito es la animación «gritando»', gr.indexOf('bloki-3d-grito.webp')>=0, gr);
    console.log('\n── 3. La caja no se mece encima ──');
    await srcEn(page, 'form');
    const an=await page.evaluate(() => getComputedStyle(document.querySelector('#asis-yo .asis-fig')).animationName);
    chk('.asis-fig sin balanceo con la foto animada', an==='none', an);
    console.log('\n── 4. El bot animado, con las burbujas del celular ──');
    await srcEn(page, 'bot');
    const bb=await page.evaluate(() => { const y=document.getElementById('asis-yo'); return { cls:y.classList.contains('asis-bot'), vis:!!(y.querySelector('.bkb-chat') && getComputedStyle(y.querySelector('.bkb-chat')).display!=='none') }; });
    chk('con las burbujas del celular encima', bb.cls && bb.vis, bb);
    console.log('\n── 5. Mientras baja / si no existe ──');
    const r=await page.evaluate(async () => { const img=document.querySelector('#asis-yo img'), antes=img.getAttribute('src');
      blokiCambiarSrc(img, 'asistente/bloki-3d-no-existe.webp?v=x');
      const igual = img.getAttribute('src')===antes;
      await new Promise(r=>setTimeout(r,1500));
      return { igual, ahora: img.getAttribute('src').slice(0,30) }; });
    chk('mientras baja queda la de antes', r.igual, r);
    chk('si no existe, vuelve el dibujo', r.ahora.indexOf('data:image/svg')===0, r);
    await ctx.close(); }

  console.log('\n── 6. Con «menos movimiento» ──');
  { const { ctx, page } = await abrir(true);
    for (const [v,f] of [['form','vendedor'],['conta','conta'],['admin','logistica'],['bot','bot']]) { const s=await srcEn(page, v); chk(v+' → '+f+'-quieto', s.indexOf('bloki-3d-'+f+'-quieto.webp')>=0, s); }
    const gr=await page.evaluate(() => blokiGritoSrc()); chk('el grito, quieto', gr.indexOf('bloki-3d-anuncio-quieto.webp')>=0, gr);
    const ok=await page.evaluate(() => blokiAprobadoHtml()); chk('«Todo en orden», quieto', ok.indexOf('aprobado-quieto')>=0, ok.slice(0,120));
    await ctx.close(); }

  console.log('\n── 7. Fuera de diciembre, nada de Navidad (02/01/2027) ──');
  for (const red of [false,true]) { const { ctx, page } = await abrir(red, '2027-01-02'), q=red?'-quieto':'';
    for (const [v,f] of [['form','vendedor-enero'],['conta','conta-enero'],['admin','logistica-enero'],['bot','bot-enero-azul']]) { const s=await srcEn(page, v); chk(v+' → '+f+q, s.indexOf('bloki-3d-'+f+q+'.webp')>=0, s); }
    const o=await page.evaluate(() => [blokiGritoSrc(), blokiAprobadoHtml(), blokiFoto('vendedor','festeja'), blokiFoto('vendedor','mira'), blokiFoto('vendedor','senala'), blokiFoto('anuncio','')]);
    chk('grito, «Todo en orden» y gestos sin Navidad', o.every(x => /-enero/.test(x)), o); await ctx.close(); }

  chk('sin errores de la página', errores.length===0, errores.slice(0,3));
  await browser.close();
  console.log('\nbloki_3d: '+PASS+' bien · '+FAIL+' mal');
  process.exit(FAIL?1:0);
})();
