/* 🗑 BORRADOS EN DUDA, REVISIÓN DE JARVIS DEL 23/12, PARTE B (24/12/2026): K57-K60 (pedidos), K73-K75 (retiros) y K76 (los dos recibos o ninguno).
   Un borrado que Google no confirmó lo decide la planilla: nunca se vuelve a crear lo borrado ni reaparece un retiro. La página contra el .gs real
   (banco de pruebas de test_conta_cambiar_prod.js). Reloj en el 16/12/2026. Datos inventados. */
const fs=require('fs'), path=require('path');
const pre=fs.readFileSync(path.join(__dirname,'test_conta_cambiar_prod.js'),'utf8').split('(async () => {')[0];
const { chromium, servidor, pedido, INIT, AYUDAS } = new Function('require', pre+'\nreturn {chromium,servidor,pedido,INIT,AYUDAS};')(require);
const PAG=process.env.PEDIDOS || path.resolve('pedidos.html'), D='2026-12-16', TS=(d,h)=>Date.parse(d+'T'+(h||'10:00')+':00-04:00');
let ok=0, mal=0; const chk=(l,c,v)=>{ c?ok++:mal++; console.log((c?'✓ ':'✗ ')+l+(v!=null?(' · '+JSON.stringify(v).slice(0,380)):'')); };
(async()=>{
  const br=await chromium.launch(); const errs=[];
  const app=async(filas)=>{
    const s=servidor(); (filas||[]).forEach(f=>{ const r=s.guardar(f); if(!r.ok) throw Error('semilla '+JSON.stringify(r)); });
    const ctx=await br.newContext({ timezoneId:'America/La_Paz', serviceWorkers:'block' });
    await ctx.exposeFunction('__gs', b=>s.post(b)); await ctx.addInitScript(INIT); await ctx.route(/^https?:/, r=>r.abort());
    const p=await ctx.newPage(); p.on('pageerror',e=>errs.push(e.message)); p.on('dialog',d=>d.accept()); await p.clock.setFixedTime(new Date(TS(D,'11:00')));
    const abrir=async()=>{ await p.goto('file://'+PAG); await p.evaluate(AYUDAS);
      await p.evaluate(()=>{ UNLOCKED=true; CONNECTED=true; window.PREG_PRUEBA=true; clearInterval(AUTO_TIMER); CARGA_GEN++; clearTimeout(CARGA_TIMER); window._t=[]; toast=function(m){ _t.push(m); };
        window.fin=async function(){ await esperar(60); await quieto(); }; window._mas=0; window._rm=relojMs; relojMs=function(){ return _rm()+_mas; };
        window._post=apiPost; window.nDel=0;
        /* modo: qué pasa con cada orden de borrar. 'P' entra y se pierde la respuesta · 'p' no entra y se pierde · 'o' ocupado · 's' se corta la señal (entró) · '.' normal */
        window.red=function(modo){ nDel=0; window.sinSenal=false; try{ Object.defineProperty(navigator,'onLine',{ get:function(){ return !sinSenal; }, configurable:true }); }catch(e){}
          apiPost=async function(b){ if(b.action!=='delete') return _post(b); var c=modo.charAt(nDel++)||'.';
            if(c==='o') return { ok:false, error:'busy' }; if(c==='p') throw new TypeError('Failed to fetch'); if(c==='.') return _post(b);
            await _post(b); if(c==='s') sinSenal=true; throw new TypeError('Failed to fetch'); }; };
        window.borrarDudaLeer=window.borrarDudaLeer||function(){ return {}; }; window.leerYa=function(){ sinSenal=false; return refrescarEstado(); }; }); };
    await abrir(); return { s, p, ctx, abrir, ev:(f,a)=>p.evaluate(f,a) };
  };
  const P=(o)=>pedido(Object.assign({ id:'p1', ts:TS(D), fecha:'2026-12-18', cliente:'VENTA INVENTADA', oc:'12-901' }, o));
  const enHoja=(A,id)=>A.s.fila(id);
  let A, r;
  /* ── K57: el alta todavía sin sello, y el borrado cuya respuesta se pierde ── */
  for(const [modo,txt] of [['Po','el segundo intento dice «ocupado»'],['s','se corta la señal']]){
    A=await app(); const f=P();
    r=await A.ev(async([f,modo])=>{ await refrescarEstado(); delete f.rev; await _post({ action:'save', pedido:f, av:1, im:10 }); upsert(JSON.parse(JSON.stringify(f))); setPending([f]); red(modo); var x=await realDelete('p1'); return { x:x, cola:getPending().length }; },[f,modo]);
    chk('1. ⚠️ '+txt+': no se sabe si entró, y el alta no vuelve a la cola', r.x.incierto && r.cola===0 && !enHoja(A,'p1'), r);
    r=await A.ev(async()=>{ sinSenal=false; await flushPending(); await leerYa(); var pronto=Object.keys(borrarDudaLeer()).length; _mas=50000; await leerYa(); await flushPending(); return { pronto:pronto, cola:getPending().length, esta:!!findById('p1'), duda:Object.keys(borrarDudaLeer()).length, t:_t[_t.length-1] }; });
    chk('1b. al volver no se crea de nuevo, y el panel confirma que se borró', !enHoja(A,'p1') && r.cola===0 && !r.esta && r.duda===0 && r.pronto===1 && /Confirmado/.test(r.t), r); await A.ctx.close();
  }
  A=await app(); r=await A.ev(async f=>{ await refrescarEstado(); await _post({ action:'save', pedido:f, av:1, im:10 }); var q=Object.assign({},f,{ observaciones:'Corregida' }); upsert(JSON.parse(JSON.stringify(q))); setPending([q]); red('pp'); var L=apiList; apiList=function(){ return Promise.reject(new Error('tardo_datos')); }; await realDelete('p1'); apiList=L;
    var o={}; await leerYa(); o.antes=getPending().length; _mas=50000; await leerYa(); o.cola=getPending().map(function(z){ return z.observaciones; }); o.t=_t.filter(function(z){ return /NO se había borrado/.test(z); }).length; return o; }, P());
  chk('1c. si NO había entrado: enseguida no se decide (la copia puede ser vieja) y al minuto vuelve la corrección, avisando', r.antes===0 && r.cola.join()==='Corregida' && r.t===1, r); await A.ctx.close();
  /* ── control: un «no» de verdad sigue siendo un «no» ── */
  A=await app([P()]); r=await A.ev(async()=>{ await refrescarEstado(); red('o'); var x=await realDelete('p1'); return { x:x, esta:!!findById('p1'), t:_t[_t.length-1] }; });
  chk('2. control: ocupado a la primera = no se borró y sigue ahí', !r.x.ok && !r.x.incierto && r.esta && /sigue ahí/.test(r.t), r);
  r=await A.ev(async()=>{ red('p'); sinSenal=true; var x=await realDelete('p1'); sinSenal=false; return { x:x, esta:!!findById('p1') }; });
  chk('2b. control: sin señal desde antes = no salió, sigue ahí', !r.x.ok && !r.x.incierto && r.esta, r);
  r=await A.ev(async()=>{ red('P.'); var x=await realDelete('p1'); return x; }); chk('2c. control: respuesta perdida y el segundo confirma', r.ok && !enHoja(A,'p1'), r); await A.ctx.close();
  /* ── K59: otra pestaña corrige mientras esta espera ── */
  A=await app([P()]); r=await A.ev(async()=>{ await refrescarEstado(); red('.'); var s, pr=new Promise(function(x){ s=x; }); SAVE_EN_VUELO.p1=pr; var d=realDelete('p1'); await esperar(20);
    var b=Object.assign({},(await _post({action:'list'})).pedidos.filter(function(z){ return z.id==='p1'; })[0],{ direccion:'Otra pestaña' }); setPending(getPending().concat([b])); delete SAVE_EN_VUELO.p1; s({ok:true}); var x=await d;
    return { x:!!x.conflicto, cola:getPending().map(function(z){ return z.direccion; }), vista:(findById('p1')||{}).direccion, t:_t[_t.length-1], n:nDel }; });
  chk('3. ⚠️ lo que otra pestaña corrigió mientras tanto no se tira: no se borra y se ve', r.x && r.cola.join()==='Otra pestaña' && r.vista==='Otra pestaña' && r.n===0 && !!enHoja(A,'p1') && /NO se borró/.test(r.t), r); await A.ctx.close();
  /* ── K58: volver a los cuatro días ── */
  for(const [entro,txt] of [[1,'el borrado había entrado: no se vuelve a crear'],[0,'no había entrado: vuelve la corrección, como siempre']]){
    A=await app(entro?[]:[P()]); r=await A.ev(async f=>{ await refrescarEstado(); delete f.rev; localStorage.setItem(LS_BORRAR_PEND, JSON.stringify({ p1:{ c:f, t:Date.now()-4*86400000, ya:1, q:[f] } })); red('.'); await borrarPendRetomar(); return { cola:getPending().length, queda:Object.keys(borrarPendLeer()).length, t:_t[_t.length-1] }; }, P());
    chk('4. '+(entro?'⚠️ ':'control: ')+txt, r.cola===(entro?0:1) && r.queda===0 && (entro?/había entrado/:/NO se borró/).test(r.t), r); await A.ctx.close();
  }
  /* ── K60: sin lugar en el aparato ── */
  A=await app([P()]); r=await A.ev(async()=>{ await refrescarEstado(); var q=Object.assign({},findById('p1'),{ direccion:'Corregida' }); upsert(JSON.parse(JSON.stringify(q))); setPending([q]); var set=Storage.prototype.setItem;
    Storage.prototype.setItem=function(k,v){ if(k===LS_BORRAR_PEND && String(v).length>5) throw new DOMException('x','QuotaExceededError'); return set.call(this,k,v); }; var dur; var list=apiList; apiList=async function(){ dur=getPending().length; return list(); };
    red('o'); await realDelete('p1'); Storage.prototype.setItem=set; apiList=list; return { dur:dur, cola:getPending().map(function(z){ return z.direccion; }) }; });
  chk('5. ⚠️ sin lugar para anotar el borrado, la corrección no queda en el aire', r.dur===1 && r.cola.join()==='Corregida', r); await A.ctx.close();
  /* ── K73-K75: un retiro ── */
  const ret={ id:'__ret_x__', vendedor:'Mirian Salazar', acuenta:100, nota:'001', zona:'FACTURADO', chofer:'Eduardo', ts:TS(D,'09:00'), cliente:'RETIRO', productos:[] };
  const borra=async(modo)=>A.ev(async modo=>{ await refrescarEstado(); abrirRetiros(); var vieja=await _post({action:'list'}); red(modo); borrarRetiro('__ret_x__'); document.querySelector('.preg-si').click(); for(var j=0;j<40 && !BORRAR_DUDA_VIVO.__ret_x__;j++) await esperar(25); for(var i=0;i<80 && BORRAR_DUDA_VIVO.__ret_x__;i++) await esperar(50); await esperar(60);
      window._vieja=vieja; return { n:RETIROS.length, t:_t[_t.length-1] }; }, modo);
  for(const m of ['Po','s']){ A=await app([ret]); r=await borra(m); chk('6. ⚠️ retiro borrado con la respuesta perdida ('+m+'): no vuelve a restar en pantalla', r.n===0 && /comprobando/.test(r.t), r);
    if(m==='s'){ await A.p.clock.setFixedTime(new Date(TS(D,'11:01'))); await A.abrir(); r=await A.ev(()=>RETIROS.length); chk('6b. ⚠️ ni al recargar antes de poder leer', r===0, r); }
    r=await A.ev(async()=>{ await leerYa(); _mas=50000; await leerYa(); return { n:RETIROS.length, duda:Object.keys(borrarDudaLeer()).length, t:_t.filter(function(z){ return /Confirmado/.test(z); }).length }; });
    chk('6c. la planilla lo confirma y se avisa una vez', r.n===0 && r.duda===0 && (m==='s' || r.t===1), r); await A.ctx.close(); }
  A=await app([ret]); r=await borra('pp'); r=await A.ev(async()=>{ await leerYa(); var a=RETIROS.length; _mas=50000; await leerYa(); return { a:a, n:RETIROS.length, t:_t[_t.length-1] }; });
  chk('6d. si no se había borrado, al minuto vuelve y lo dice', r.a===0 && r.n===1 && /NO se había borrado/.test(r.t), r); await A.ctx.close();
  A=await app([ret]); r=await borra('.'); r=await A.ev(async()=>{ STATE=mergePending(_vieja.pedidos); return RETIROS.length; }); chk('6e. ⚠️ una lectura atrasada no lo trae de vuelta después de confirmado', r===0, r); await A.ctx.close();
  A=await app([ret]); r=await borra('o'); chk('6f. control: ocupado a la primera, el retiro sigue', r.n===1 && /sigue ahí/.test(r.t), r); await A.ctx.close();
  /* ── lo que encontró la auditoría de Fable ── */
  A=await app([ret]); r=await borra('pp'); r=await A.ev(async()=>{ STATE=mergePending(_vieja.pedidos.filter(function(z){ return z.id!=='__ret_x__'; })); return { duda:Object.keys(borrarDudaLeer()).length, t:_t.filter(function(z){ return /Confirmado/.test(z); }).length }; });
  chk('6g. ⚠️ (H3) una copia vieja de Google que todavía no lo tenía no «confirma» el borrado', r.duda===1 && r.t===0, r); await A.ctx.close();
  A=await app([ret]); await borra('pp'); await A.p.clock.setFixedTime(new Date(TS('2026-12-15','11:05'))); await A.abrir(); r=await A.ev(async()=>{ await leerYa(); var a=RETIROS.length; _mas=50000; await leerYa(); return { a:a, n:RETIROS.length }; });
  chk('6h. ⚠️ (H2) si al aparato le corrigen el reloj para atrás, el retiro no queda escondido: vuelve al minuto', r.a===0 && r.n===1, r); await A.ctx.close();
  A=await app([Object.assign({},ret,{ fotos:['FOTOCOMPARTIDA1','FOTOSOLA1'] }), Object.assign({},ret,{ id:'__ret_y__', nota:'002', zona:'NO FACTURADO', fotos:['FOTOCOMPARTIDA1'] })]);
  r=await A.ev(async()=>{ await refrescarEstado(); window._b=[]; apiBorrarFoto=function(f){ _b.push(f); return Promise.resolve({ok:true}); }; abrirRetiros(); red('.'); borrarRetiro('__ret_x__'); document.querySelector('.preg-si').click(); await esperar(400); await fin(); return { b:_b, n:RETIROS.length }; });
  chk('6i. ⚠️ (H7) la foto que comparte con el otro recibo no va a la papelera; la propia sí', r.n===1 && r.b.join()==='FOTOSOLA1', r); await A.ctx.close();
  A=await app(); r=await A.ev(async f=>{ await refrescarEstado(); delete f.rev; await _post({ action:'save', pedido:f, av:1, im:10 }); upsert(JSON.parse(JSON.stringify(f))); setPending([f]); red('pp'); await realDelete('p1'); await leerYa();
      var s=(await _post({action:'list'})).pedidos[0]; s.direccion='Cambio nuevo'; await _post({ action:'save', pedido:s, av:1, im:10 }); _mas=50000; await leerYa(); return { cola:getPending().length, dir:(findById('p1')||{}).direccion, duda:Object.keys(borrarDudaLeer()).length }; }, P());
  chk('6j. ⚠️ (H5) si mientras tanto lo guardaron de nuevo, el alta vieja no vuelve a la cola', r.cola===0 && r.dir==='Cambio nuevo' && r.duda===0, r); await A.ctx.close();
  /* ── K76 ── */
  const cob=(id,m,doc)=>P({ id, oc:'12-9'+id, ts:TS('2026-12-15'), fecha:'2026-12-15', saldo:0, pagado:true, metodoPago:'Efectivo '+m+' @2026-12-15 #1'+id, productos:[{desc:'X',cant:1,precio:m,fdoc:doc,fdocn:'1'+id}] });
  A=await app([cob('1',60,'F'),cob('2',40,'R')]);
  const dos=(lleno)=>A.ev(async lleno=>{ await refrescarEstado(); EFE_MEMO=null; abrirRetiros(); Object.assign(RET_FORM,{ entrega:'Mirian Salazar', retira:'Eduardo', monto:'100', notas:['005'], tipo:'Ambos', tipoMano:true, fecha:'2026-12-16', montoF:'60', notasR:['006'], fotos:['IMGP'] }); renderRetiros();
      var set=Storage.prototype.setItem; if(lleno) Storage.prototype.setItem=function(k,v){ if(k===LS_PEND && JSON.parse(v).length>1) throw new DOMException('x','QuotaExceededError'); return set.call(this,k,v); };
      guardarRetiroForm(); await fin(); Storage.prototype.setItem=set; return { cola:getPending().length, form:[RET_FORM.monto, (RET_FORM.notasR||[]).join()], n:RETIROS.length, t:_t[_t.length-1] }; }, lleno);
  r=await dos(true); chk('7. ⚠️ sin lugar para el segundo recibo no se manda NINGUNO, y el formulario queda cargado', r.cola===0 && r.n===0 && r.form.join()==='100,006' && /NO se cargó ninguno/.test(r.t) && !A.s.sh._datos.some(f=>/^__ret_/.test(f[0])), r);
  r=await dos(false); chk('7b. control: con lugar entran los dos', r.cola===0 && r.n===2 && A.s.sh._datos.filter(f=>/^__ret_/.test(f[0])).length===2, r); await A.ctx.close();
  chk('9. sin errores de JavaScript', !errs.length, errs);
  await br.close(); console.log(ok+' bien · '+mal+' mal'); process.exit(mal?1:0);
})().catch(e=>{ console.error(e); process.exit(2); });
