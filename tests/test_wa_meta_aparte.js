/* 🏬🎯📲 LA TIENDA CON SU META APARTE EN LOS MENSAJES DE WHATSAPP (servidor 2026-12-31-b). La misma cuenta que `metaPartes` de la página
   (`test_meta_aparte.js`): Heaven sin Ventura Mall, Ventura con la suya y las partes suman el equipo. Datos inventados, sin red.
   Se corre:  node tests/test_wa_meta_aparte.js   (GS=<otro .gs>) */
const fs=require('fs'), vm=require('vm'), path=require('path');
let PASS=0, FAIL=0; const chk=(l,c,e)=>{ c?PASS++:FAIL++; console.log((c?'✓':'✗'), l, e!=null?('· '+(typeof e==='string'?e:JSON.stringify(e)).slice(0,600)):''); };
const AHORA=Date.parse('2026-12-30T11:00:00-04:00'); class D extends Date{ constructor(...a){ if(a.length) super(...a); else super(AHORA); } static now(){ return AHORA; } }
const ctx={ console, Date:D, PropertiesService:{ getScriptProperties:()=>({ getProperty:()=>null, getProperties:()=>({}), setProperty(){}, deleteProperty(){} }) } }; vm.createContext(ctx);
vm.runInContext(fs.readFileSync(process.env.GS || path.resolve(__dirname,'..','google-apps-script.gs'),'utf8'), ctx);
let n=0; const P=(v,f,bs)=>({ id:'h'+(++n), oc:'12-'+n, nota:String(7000+n), cliente:'CLIENTE '+n, fecha:f, turno:'AM', vendedor:v, productos:[{ desc:'COLCHON', medida:'160x190', codigo:'CH1201', cant:1, precio:bs }], saldo:0, acuenta:0, pagado:true, metodoPago:'Efectivo '+bs, ts:Date.parse(f+'T10:00:00-04:00'), estado:'', entregado:false });
const V0=[P('Isabel Robledo','2026-12-10',60000),P('Maria Flores','2026-12-11',40000),P('Carola Chavez','2026-12-10',30000),P('Carola Chavez','2026-12-22',10000),P('Fabián Godoy','2026-12-23',5000),P('Mauricio Merida','2026-12-12',20000)];
const lista=(ap)=>{ const m={ heaven:200000, suena:50000, vd:{ 'Isabel Robledo':[60000,100000], 'Carola Chavez':[30000,40000] } }; if(ap) m.ap=ap;
  return V0.concat([{ id:'__metas__', observaciones:JSON.stringify({ v:1, m:{ '2026-12':m } }) },{ id:'__pry_hist__', observaciones:JSON.stringify({ v:1, d:{ '2026-12-30':{ h:'10:00', v:165000, p:180000, b:{ heaven:[145000,158000,'c'], suena:[20000,22000,'c'] } } } }) }]); };
const B={ hoy:'2026-12-30', hora:11, txt:'30/12 11:00' };
const mm=(ap)=>{ const L=lista(ap); return ctx.waMetaMarcas_(ctx.waPvVentas_(L), ctx.waPorId_(L), B, true); };
const a=mm(null), b=mm({ 'Ventura Mall':50000 }), k=(x,q)=>x.marcas.find(m=>m.k===q);
chk('1. sin tienda aparte, igual que siempre', a.marcas.length===2 && k(a,'heaven').v===145000 && k(a,'heaven').p===158000, a.marcas);
const H=k(b,'heaven'), W=k(b,'st|Ventura Mall'), S=k(b,'suena');
chk('2. Heaven sin Ventura; Ventura con su meta', H.v===130000 && H.M===200000 && W.v===15000 && W.M===50000 && W.pv===30 && S.v===20000, b.marcas);
chk('3. las proyecciones suman la de la marca', Math.abs(H.p+W.p-158000)<0.02 && Math.abs(W.p-158000*15/145)<0.02, [H.p,W.p]);
const t=ctx.waMetaTxt_(b); chk('4. el mensaje nombra a las tres y entra', /Heaven va 65 %/.test(t) && /Ventura Mall va 30 %/.test(t) && /Sueña/.test(t) && t.length<=250, t.length+' · '+t);
const L=lista({ 'Ventura Mall':50000 }), CM=ctx.waCmDatos_(L,'2026-12'), p=ctx.waCmParams_(CM), todo=JSON.stringify(p);
chk('5. el cierre del mes: la meta del equipo suma la tienda y Ventura sale aparte', /55 % de la meta/.test(todo) && /300\.000/.test(todo) && /Heaven Bs 130\.000 \(65 % de Bs 200\.000\) · Ventura Mall Bs 15\.000 \(30 % de Bs 50\.000\)/.test(todo), todo);
chk('6. la tienda va contra su meta y no contra la suma de su gente', CM.tiendas.find(x=>x.st==='Ventura Mall').meta===50000);
const q=JSON.stringify(ctx.waCmParams_(ctx.waCmDatos_(lista(null),'2026-12'))); chk('7. sin tienda aparte, el cierre no cambia', /Heaven Bs 145\.000 \(73 % de Bs 200\.000\) · Sueña/.test(q), q.slice(0,300));
const m0=ctx.waPregMetaTxt_(L, B, ctx.waPorId_(L)); chk('8. «meta» por WhatsApp también la separa', /Ventura Mall: vendido Bs 15\.000/.test(m0), m0);
console.log('\n== '+PASS+' bien · '+FAIL+' mal =='); process.exit(FAIL?1:0);
