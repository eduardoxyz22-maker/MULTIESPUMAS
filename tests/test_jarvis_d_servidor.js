/* 🤖 LA LISTA DE JARVIS, PARTE D, EN EL SERVIDOR (24/12/2026; K08, K23, K32, K36, K38, K39, K43). El .gs real con el banco de test_wa_er.js; datos
   inventados, sin red. K35 (el GPS dormido) está en test_gps.js §5a y K61 (la lista que suma el total) en test_wa_buen_dia_cierre.js 5f. */
const fs=require('fs'), path=require('path'), vm=require('vm');
const GS=path.resolve(process.env.GS||'google-apps-script.gs'), cab=fs.readFileSync(path.join(__dirname,'test_wa_er.js'),'utf8').split('(async () => {')[0];
const W=vm.runInNewContext(cab+'\n;({poner,servidor,hook,txt,CONTA,CLIENTE,ON})', { console, Buffer, require:n=>n.endsWith('playwright')?{}:require(n), __dirname, process:{ env:{ GS } } });
let ok=0, mal=0; const chk=(l,c,v)=>{ c?ok++:mal++; console.log((c?'✓ ':'✗ ')+l+(v!=null?(' · '+JSON.stringify(v).slice(0,330)):'')); };
const F0='2026-12-22', F1='2026-12-23', TS=(d,h)=>Date.parse(d+'T'+(h||'10:00')+':00-04:00');
const tel=i=>String(Number(W.CLIENTE.slice(-8))+i+1);
const V=(id,o)=>Object.assign({ id, cliente:'Ejemplo '+id, vendedor:'Carola Chavez', oc:'12-'+id, fecha:F0, turno:'AM', ts:TS(F0), saldo:350, metodoPago:'', celular:tel(0), productos:[{desc:'X',cant:1,precio:350}] }, o);
const prep=(hora,n)=>{ const s=W.servidor(Object.assign({}, W.ON, { WA_LOGISTICA:'', WA_DUENO:'', WA_CONTABILIDAD:'' })); W.poner(F1+' '+hora); const f=s.ctx.waProximoDia_(F1);
  for(let i=0;i<(n||1);i++){ const p=V('v'+i,{ fecha:f, celular:tel(i) }); s.cargar([p]); s.ctx.waAlGuardar_(null,p); } return s; };
const falla=(s,k)=>{ const P=s.ctx.PropertiesService.getScriptProperties(); let n=0; s.ctx.PropertiesService.getScriptProperties=()=>Object.assign({}, P, { setProperty(a,x){ if(a===k && !n++) throw Error('prueba'); return P.setProperty(a,x); } }); };
const conf=s=>s.salen().filter(x=>/^confirmacion/.test(x.pl)).length;
/* ── K32 ── */
{ const s=prep('14:20'); falla(s,'WA_COLA'); W.poner(F1+' 14:23'); s.repaso(); W.poner(F1+' 14:28'); s.repaso(); W.poner(F1+' 14:33'); s.repaso(); chk('K32a ⚠️ si no se pudo sacar de la cola, la confirmación sale UNA vez (no dos)', conf(s)===1, conf(s)); }
{ const s=prep('16:57'); falla(s,'WA_HECHO'); W.poner(F1+' 17:00'); let e=''; try{ s.repaso(); }catch(x){ e=x.message; } W.poner(F1+' 17:05'); s.repaso(); chk('K32b ⚠️ si no se pudo anotar «ya salió hoy», la confirmación no se pierde', !e && conf(s)===1, [e,conf(s)]); }
{ const s=W.servidor(Object.assign({}, W.ON, { WA_DUENO:'', WA_LOGISTICA:'' })); W.poner(F1+' 14:20'); s.ctx.waColaGuardar_([{ id:'zz', t:'g', ms:TS(F1,'14:00') }]); s.repaso(); chk('K32c. (Fable 6) un aviso sin a quién mandarlo no queda para siempre en la cola', s.ctx.waColaLeer_().length===0); }
/* ── K39 ── */
{ const s=prep('14:20'); const c=s.ctx, cfg=c.waConfig_(), F=c.UrlFetchApp.fetch; let err='Timeout: https://graph.facebook.com'; c.UrlFetchApp.fetch=()=>{ throw Error(err); };
  const a=c.waPost_(cfg,{}); err='DNS error: https://graph.facebook.com'; const b=c.waPost_(cfg,{}); chk('K39a. un corte esperando la respuesta es «no se sabe»; sin haber salido, no', a.incierto===true && a.reintentar && !b.incierto && b.reintentar, [a,b]);
  let n=0; c.UrlFetchApp.fetch=(u,o)=>{ if(/graph/.test(u)){ n++; throw Error('Timeout'); } return F(u,o); };
  c.Utilities=Object.assign({}, c.Utilities, { sleep(){} }); const r=c.rdMandar_(cfg, W.CLIENTE, 'Hola', [{id:'rd|1',title:'Lunes'}]); n=0; const cb=c.rdOfreceAnotar_; chk('K39c. (Fable 5) la cuota agotada o una dirección caída no es «quizá llegó»', ['Service invoked too many times for one day: urlfetch.','Dirección no disponible: https://graph'].every(t=>{ const f=c.UrlFetchApp.fetch; c.UrlFetchApp.fetch=()=>{ throw Error(t); }; const z=c.waPost_(cfg,{}).incierto; c.UrlFetchApp.fetch=f; return z===false; })); n=1;
  chk('K39b ⚠️ una respuesta que quizá llegó NO se manda otra vez (ni sin botones)', n===1 && r.incierto && !r.ok, [n,r]); }
/* ── K08 ── */
{ const mk=()=>{ const s=W.servidor(Object.assign({}, W.ON)); W.poner(F1+' 11:00'); return s; }, R=(id,m,dia,o)=>Object.assign({ id:'__ret_'+id+'__', vendedor:'Carola Chavez', chofer:'DEPOSITADO AL BANCO', acuenta:m, nota:'9'+id, zona:'FACTURADO', ts:TS(dia,'10:00'), cliente:'RETIRO', productos:[], garantia:'', fotos:['F'+id], observaciones:'' }, o);
  const dep=s=>{ const v={}; s.salen('deposito_banco').forEach(x=>{ v[x.p[2]+' '+x.p[1]]=1; }); return Object.keys(v).sort(); };
  let s=mk(); s.post({action:'save',pedido:R('a',100,F0)}); s.post({action:'save',pedido:R('b',250,F1)}); W.poner(F1+' 11:04'); s.repaso(); W.poner(F1+' 11:09'); s.repaso();
  chk('K08a ⚠️ dos depósitos distintos cargados seguidos: dos avisos, cada uno con su día y su monto', JSON.stringify(dep(s))==='["martes 22/12 Bs 100","miércoles 23/12 Bs 250"]', dep(s));
  s=mk(); s.post({action:'save',pedido:R('a',100,F1,{ observaciones:'retiro en dos recibos: el otro es el 9b' })}); s.post({action:'save',pedido:R('b',50,F1,{ zona:'NO FACTURADO', observaciones:'retiro en dos recibos: el otro es el 9a' })}); W.poner(F1+' 11:04'); s.repaso(); W.poner(F1+' 11:09'); s.repaso();
  chk('K08b. «Las dos» sigue siendo un solo aviso con la suma', dep(s).length===1 && /150/.test(dep(s)[0]), dep(s)); }
/* ── K23 ── */
{ const s=W.servidor({}); W.poner(F1+' 12:00'); const k='TITANIO ICE|160X190', visto=TS(F1,'12:00'), g=(p,l)=>s.post({ action:'save', pedido:p, av:1, reserva:{ visto, lineas:[Object.assign({k},l)] } });
  let a=g(V('a',{ fecha:'2026-12-28' }),{ u:1, libres:2, conocidos:[] }); W.poner(F1+' 12:01'); a=g(Object.assign({}, a.pedido, { productos:[{desc:'X',cant:2,precio:350}] }),{ u:2, libres:2, conocidos:['a'], cu:{a:1} });
  let b=g(V('b',{ fecha:'2026-12-28' }),{ u:1, libres:1, conocidos:['a'], cu:{a:1} }); chk('K23a ⚠️ si el otro pedido AUMENTÓ después de que lo vi, el servidor avisa que falta', b.ok && b.saldo && b.saldo[0].faltan===1, b.saldo||b.error);
  b=g(V('c',{ fecha:'2026-12-28' }),{ u:1, libres:1, conocidos:['a','b'], cu:{a:2,b:1} }); chk('K23b. si ya lo tenía contado entero, no avisa', b.ok && !b.saldo, b.saldo);
  b=g(V('d',{ fecha:'2026-12-28' }),{ u:1, libres:1, conocidos:['a','b','c'] }); chk('K23c. una página de antes (sin las cantidades) sigue como siempre', b.ok && !b.saldo, b.saldo); }
{ const s=W.servidor({}); W.poner(F1+' 12:00'); const k='K|1', g=(p,rs)=>s.post({ action:'save', pedido:p, av:1, ...(rs?{reserva:rs}:{}) });
  let a=g(V('a',{ fecha:'2026-12-28' }),{ visto:TS(F1,'12:00')-1, lineas:[{k,u:3,libres:4,conocidos:[],cu:{}}] }); W.poner(F1+' 12:05'); a=g(Object.assign({}, a.pedido, { productos:[{desc:'X',cant:1,precio:350}] }));
  W.poner(F1+' 12:10'); const c=g(V('c',{ fecha:'2026-12-28' }),{ visto:TS(F1,'12:09'), lineas:[{k,u:1,libres:1,conocidos:['a'],cu:{a:1}}] }); chk('K23d ⚠️ (Fable 4) si el otro lo BAJÓ antes de mi lectura, no hay aviso falso', c.ok && !c.saldo, c.saldo); }
/* ── K36 ── */
{ const s=W.servidor({}); W.poner(F1+' 12:00'); const P=(id,e,r,o)=>V(id,Object.assign({ vendedor:'Eduardo Añez', oc:'12-001', fecha:'2026-12-28', productos:[{ desc:'X', cant:1, precio:350, oref:{ e:e||'mc', r:r||'12345' } }] },o)), g=(p,t)=>s.post(Object.assign({ action:'save', pedido:p, av:1 }, t===false?{}:{tr4:1}));
  const a=g(P('p1')), b=g(P('p2')); chk('K36a ⚠️ el mismo correo cargado por dos vueltas a la vez: entra uno y la otra se entera cuál', a.ok && !b.ok && b.error==='ya_cargado' && b.pedido.id==='p1' && s.lista().length===1, b);
  chk('K36b. el mismo número de OTRO cliente entra', g(P('p3','ta')).ok===true); chk('K36c. otra referencia del mismo cliente entra', g(P('p4','mc','99')).ok===true);
  chk('K36d. repetir a mano un pedido desde el panel no se frena', g(P('p5'),false).ok===true); chk('K36e. corregir el que ya estaba, tampoco', g(Object.assign({}, a.pedido, { zona:'Norte' })).ok===true); }
/* ── K38 ── */
{ const pru=(pags,cae)=>{ const s=W.servidor({}), v=new Set(); s.ctx.kProp_=(k,d)=>k.endsWith('_SUENA')?'1':d; s.ctx.kcMeta_=()=>({embudo:1,etapa:2}); let n=0;
    s.ctx.kGet_=p=>{ n++; const g=Number((/[?&]page=(\d+)/.exec(p)||[0,1])[1]); if(cae===g) return null; return { _embedded:{ leads:Array.from({length:g<pags?100:1},(_,i)=>({id:(g-1)*100+i+1})) }, _links:g<pags?{next:{href:'x'}}:{} }; };
    s.ctx.kommoProcesarObj_=ids=>{ ids.forEach(i=>v.add(i)); return {creados:0}; }; const r=s.ctx.kommoRepasoSuena_(); return [v.size, r.error, n]; };
  let r=pru(2); chk('K38a ⚠️ el lead 101 de Sueña también se mira', r[0]===101 && !r[1], r); r=pru(3,2); chk('K38b. si la segunda página no contesta, usa la primera y lo dice', r[0]===100 && /página 2/.test(r[1]), r); r=pru(50); chk('K38c. con muchísimas, corta y lo dice', r[2]<=8 && /sin mirar/.test(r[1]), r); }
/* ── K43 ── */
{ const s=W.servidor({}), c=s.ctx; let g=''; const P=c.PropertiesService.getScriptProperties(); c.PropertiesService.getScriptProperties=()=>Object.assign({},P,{ setProperty(k,x){ if(Buffer.byteLength(x)>9216) throw Error('muy grande'); g=x; } });
  chk('K43a. cuenta bytes: ñ, €, emoji', c.bytes_('a')===1 && c.bytes_('ñ')===2 && c.bytes_('€')===3 && c.bytes_('🤖')===4);
  const L=()=>Array.from({length:30},(_,i)=>({ id:i, t:'ñ'.repeat(210) })); chk('K43b ⚠️ los reintentos con ñ y emojis entran (antes, la escritura fallaba entera)', c.waSalidaGuardar_(L())===true && Buffer.byteLength(g)<=9216, Buffer.byteLength(g));
  chk('K43c. la cola, igual', c.waColaGuardar_(L())===true && Buffer.byteLength(g)<=9216, Buffer.byteLength(g)); }
console.log(ok+' bien · '+mal+' mal'); process.exit(mal?1:0);
