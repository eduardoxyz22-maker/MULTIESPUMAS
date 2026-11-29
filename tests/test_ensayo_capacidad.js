// Simulación sin red ni escritura. Solo fechas, unidades y montos ficticios.
// Desde la raíz: TZ=America/La_Paz node tests/test_ensayo_capacidad.js
// GS_29A opcional: .gs extraído del parche candidato anterior. Misma entrada para ambos.
const fs=require('fs'),path=require('path'),assert=require('node:assert/strict');
const F=fs.readFileSync(path.resolve('tests/test_gs_texto_seguro.js'),'utf8').split("seccion('1. celdaTexto_")[0];
function motor(gs){process.env.GS=gs;return Function('require','__dirname',F+';return {poner,servidor,ON,cuerpo,SISTEMA,P,TS};')(require,path.resolve('tests'));}
const filename=path.resolve(process.env.GS||'google-apps-script.gs'), h=motor(filename);
const S=h.servidor(h.ON),c=S.ctx, vd={}, tiendas=['heaven','suena'];
c.WA_MARCAS.forEach(g=>{const k=g.lbl==='Sueña'?'suena':'heaven';vd[k]=g.vendedores.find(n=>c.waSucDomingo_(c.waSucDeVend_(n,'2026-11-28')))||g.vendedores[0];});
let id=0,ok=0;function t(name,fn){fn();ok++;console.log('OK '+name);}
const buyer=(g,d,f,bs,o)=>h.P('s'+(++id),vd[g],Object.assign({fecha:f,ts:h.TS(d),saldo:bs,turno:'AM'},o||{}));
const tienda=(g,d,bs,st)=>buyer(g,d,'',0,{acuenta:bs,pagado:true,entregado:true,zona:'TIENDA',direccion:'SALIÓ DE TIENDA · '+st});
const fecha='2026-11-28', mons='2026-11-30', raw=[], normales=['21','23','24','25','26','27','28'].map(d=>'2026-11-'+d);
normales.forEach(d=>{raw.push(tienda('heaven',d,150,'Mia Plaza'));});
normales.slice(0,-1).forEach(d=>raw.push(buyer('heaven',d,c.waPhSig_(d),2500)));
const domingos=['01','08','15','22'].map(d=>'2026-11-'+d);
domingos.forEach(d=>{raw.push(tienda('heaven',d,100,'Mia Plaza'));raw.push(tienda('heaven',d,d==='2026-11-01'?900:20,'Tienda Banzer'));raw.push(tienda('heaven',d,500,'Central'));});
// Alta conocida, diciembre: 850/(850+150)=85% de la nueva carga de este sábado.
raw.push(buyer('heaven',fecha,'2026-12-03',850));
// Demanda de entregas por jornada: históricamente se originan de domingo a lunes, trabajan ambas marcas.
// Evita adjudicar ventas irreales a una sucursal: usa solo vendedoras de tiendas abiertas.
function sig(d){return c.waPhSig_(d);}
domingos.filter(d=>d>'2026-11-01').forEach(d=>{
  tiendas.forEach(g=>{if(c.waSucDomingo_(c.waSucDeVend_(vd[g],d)))for(let j=0;j<4;j++)raw.push(buyer(g,d,sig(d),100));});
});
function rowSlot(f,t){return h.P('r'+(++id),'',{ts:h.TS('2026-11-25'),oc:'ATC Q',fecha:f,turno:t,saldo:0});}
function cap(rows,day,ap){const ms=h.TS(day,'21:20'),B=c.waBo_(ms),V=c.waPvVentas_(rows),foto=c.waPrLiveFoto_(V,B,ms,false);
 const r=c.waCdCapDatos_(rows,V,B,ms,foto,ap===undefined?{}:ap);return {r,a:r.marcas.heaven,ms,B,V,foto};}
function old(rows,day){if(!process.env.GS_29A)return null;
 const a=motor(path.resolve(process.env.GS_29A)),ctx=a.servidor(a.ON).ctx,ms=a.TS(day,'21:20'),B=ctx.waBo_(ms),V=ctx.waPvVentas_(rows),f=ctx.waPrLiveFoto_(V,B,ms,false);
 return ctx.waCdEnsayo7_(V,B,ms,f.dr,{});}
const full=raw.concat(Array.from({length:13},()=>rowSlot(mons,'AM')),Array.from({length:14},()=>rowSlot(mons,'PM')));
t('sábado, lunes saturado / sobrecupos: solo tienda domingo y lunes',()=>{const z=cap(full,fecha),a=z.a;
 assert.equal(a.vendido,z.foto.b.heaven[0]);assert.equal(a.tienda,150);assert.equal(a.domingo,120);assert.equal(a.entregas,0);
 assert.equal(a.total,a.vendido+270);assert.deepEqual({...z.r.dias[1].libres},{AM:0,PM:0});});
t('85% a diciembre no infla base ni adicional de noviembre',()=>{const a=cap(full,fecha).a,b=cap(full.filter(p=>p.fecha!=='2026-12-03'),fecha).a;
 for(const k of Object.keys(a))assert.equal(a[k],b[k]);});
t('domingo por tienda habilitada, normalización desde apertura; Central no entra',()=>{
 const x=cap(full,fecha).a,z=cap(full.filter(p=>p.direccion!=='SALIÓ DE TIENDA · Central'),fecha).a;
 assert.equal(x.domingo,120);assert.equal(z.domingo,120);assert.notEqual(x.vendido,z.vendido);});
t('domingo abierto sí puede originar lunes: un cupo AM restante no se asigna dos veces',()=>{
 const rows=raw.concat(Array.from({length:11},()=>rowSlot(mons,'AM'))),o=cap(rows,fecha).r;
 const delta=o.marcas.heaven.entregas+o.marcas.suena.entregas;assert.ok(delta>0 && delta<=100.001);assert.equal(o.dias[1].libres.AM,1);});
t('reserva vigente, fecha cerrada, extra y redistribución por turno',()=>{
 const rows=raw.concat(Array.from({length:12},()=>rowSlot(mons,'AM'))),ex=h.SISTEMA('__cupos_extra__',{d:{[mons+'|AM']:1}}),
 ap={r:{f:mons,t:'AM',h:h.TS(mons)}};const z=cap(rows.concat(ex),fecha,ap).r;assert.equal(z.dias[1].libres.AM,0);assert.equal(z.marcas.heaven.entregas,0);
 assert.equal(cap(rows.concat(ex),fecha,{}).r.dias[1].libres.AM,1);const cerr=h.P('q','',{id:'__dias_cerrados__',observaciones:mons,fecha:''});
 assert.deepEqual({...cap(raw.concat(cerr),fecha).r.dias[1].libres},{AM:0,PM:0});});
t('lectura desconocida no abre cupos; reservas vencidas no ocupan',()=>{const a=cap(raw,fecha,null).r;assert.equal(a.capVerificada,false);assert.equal(a.marcas.heaven.entregas,0);
 const z=cap(raw,fecha,{a:{f:mons,t:'AM',h:h.TS(fecha,'20:00')}});assert.equal(z.r.dias[1].libres.AM,12);});
t('domingo ya cerrado: no se duplica venta domingo ni se crean altas para lunes',()=>{
 const a=cap(raw,'2026-11-29').a;assert.equal(a.domingo,0);assert.equal(a.entregas,0);assert.equal(a.tienda,150);});
t('sin nueva demanda de domingos no se toma la media de lunes-sábado para el lunes',()=>{
 const xs=raw.filter(p=>!p.fecha || p.fecha>'2026-12-01').concat(normales.map(d=>buyer('heaven',d,sig(d),2100)));
 assert.equal(cap(xs,fecha).a.entregas,0);});
t('sin días futuros el ensayo sí se publica: exactamente vendido',()=>{
 const z=cap(raw,mons);assert.equal(z.a.total,z.foto.b.heaven[0]);assert.ok(c.waCdCapTxt_(z.r,10000).startsWith('Prueba Heaven: Bs'));});
t('sin hora válida la base no borra ventas reconocidas por el cierre',()=>{
 const xs=raw.concat([buyer('heaven',fecha,fecha,315,{ts:0})]);const z=cap(xs,fecha);
 assert.equal(z.a.vendido,z.foto.b.heaven[0]);assert.equal(z.a.vendido-cap(raw,fecha).a.vendido,315);});
t('primero del mes: no inventar una media dominical si no hay muestra',()=>{
 const o=cap([], '2026-12-01').r;assert.equal(o.sinMuestraDom,true);assert.equal(o.marcas.heaven.domingo,0);});
t('cierre v3 con prueba + movimiento, <=1000, logro distinto de proyección; sin envío real',()=>{
 h.poner(fecha+' 21:20'); const s=h.servidor(h.ON), hist=h.SISTEMA('__pry_hist__',{v:1,d:{'2026-11-27':{v:800,p:800,h:'21:15',b:{heaven:[800,800,'r'],suena:[0,0,'r']}}}});
 s.cargar(full.concat(hist,h.SISTEMA('__metas__',{v:1,m:{'2026-11':{heaven:100}}})));s.repaso();
 const x=s.salen('cierre_del_dia_v3')[0];assert.ok(x);assert.match(x.p[6],/Prueba Heaven/);assert.match(x.p[6],/▲|▼|= igual/);assert.ok(h.cuerpo(s,x)<=1000);assert.match(x.p[7],/vendido.*%.*proy\. oficial.*%/);assert.equal(x.p.length,9);
 assert.equal(s.salen('cierre_del_dia_bf').length,0);});
t('si el formato experimental falla o no entra, la plantilla oficial permanece intacta',()=>{
 h.poner(fecha+' 21:20'); const s=h.servidor(h.ON);s.ctx.waCdCapCuerpo_=function(){throw Error('simulado');};
 s.cargar(full);s.repaso();const x=s.salen('cierre_del_dia_v3')[0];assert.ok(x);assert.equal(x.p.length,9);assert.ok(!/Prueba Heaven/.test(x.p[6]));
 const pars=x.p.slice(),lim=c.WA_CUERPO_TOPE;c.WA_CUERPO_TOPE=1;
 try{const saved=c.waCdCapCuerpo_([['cierre_del_dia_v3',9]],pars,{txt:'Prueba Heaven',f:cap(raw,fecha).foto,orig:pars[6],hoy:fecha,mov:{dp:100,dv:100,cuenta:0,cambios:[],de:'2026-11-27'}});assert.deepEqual(Array.from(saved),pars);}finally{c.WA_CUERPO_TOPE=lim;}
});
if(process.env.GS_29A)t('contraprueba exacta 29-a: mismo lunes saturado y mismo 85% que se va a diciembre',()=>{
 const ant=old(full,fecha),z=cap(full,fecha);assert.match(ant,/Heaven en prueba/);const n=Number(ant.split('Bs ')[1].split(' ')[0].replace(/\./g,''));assert.notEqual(n,Math.round(z.a.total));
 console.log('Comparación sintética (totales, no ventas individuales): 29-a '+n+'; nueva '+z.a.total+'; vendido '+z.a.vendido);
 assert.equal(old(full,mons),'');});
console.log(ok+' pruebas de capacidad aprobadas.');
