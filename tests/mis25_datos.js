/* Datos INVENTADOS para mirar y probar «Mis pedidos» con el diseño 25. Reloj: miércoles 30/12/2026, 18:20 de Bolivia. */
module.exports=function(){
  var ts=function(d,h){ return new Date(d+'T'+(h||'10:00')+':00-04:00').getTime(); }, L=[], n=0, V='Isabel Robledo';
  var P={ ice:['COLCHON TITANIO ICE','160x190','CH1221',5775], ice14:['COLCHON TITANIO ICE','140x190','CH1220',4750], oro:['COLCHON ORO ANATOMICO','180x190','',6500], som:['SOMIER TITANIO ICE','160x190','',2280], alm:['ALMOHADA','50x70','CH1403',120], esp:['COLCHON ESPECIAL SEMIORTOPEDICO','140x190','CH1107',1640] };
  var pr=function(k,x){ var a=P[k]; return Object.assign({ desc:a[0], medida:a[1], codigo:a[2], cant:1, precio:a[3] },x||{}); };
  var NOM=['Diego Suárez','Mariana Paz','Lucas Vidal','Ana Rivero','Camila Ríos','Bruno Lima','Sofía Méndez','Martín Rojas','Elena Castro','Pablo Núñez','Lucía Ferreira','Hugo Salas'];
  var v=function(id,f,reg,prods,o){ n++; var t=prods.reduce(function(s,x){ return s+(x.precio||0)*x.cant; },0), q=Object.assign({ id:id, oc:id.slice(1), nota:String(800+n), cliente:NOM[n%12], celular:'700'+String(10000+n), nit:'', facturarA:'', fecha:f, turno:n%2?'AM':'PM', zona:['Los Lotes','Las Palmas','El Remanso','Urbarí'][n%4], direccion:'CALLE '+n, maps:'https://www.google.com/maps?q=-17.78,-63.18', vendedor:V, productos:prods, saldo:0, acuenta:0, pagado:true, metodoPago:'QR BISA '+t+' @'+reg+' #'+(100+n), chofer:'', vehiculo:'', entregado:false, estado:'', observaciones:'', ts:ts(reg), rev:1 },o||{}); L.push(q); return q; };
  var doc=function(k){ return { fdoc:k, fdocn:String(600+n), chk:'ok' }; };
  v('v12-485','2026-12-30','2026-12-26',[pr('oro',{chk:'ok'})],{ pagado:false, saldo:3700, acuenta:2800, metodoPago:'~Efectivo 2800 @2026-12-26 #485', turno:'PM', chofer:'Omar', cliente:'Diego Suárez' });
  v('v12-487','2026-12-30','2026-12-27',[pr('ice',{chk:'ok'}),pr('alm',{cant:2,chk:'ok'})],{ turno:'PM' });
  v('v12-489','2026-12-29','2026-12-20',[pr('esp',{chk:'ok'})],{ turno:'AM' });
  v('v12-493','2026-12-31','2026-12-28',[pr('ice14',{chk:'no'}),pr('som')],{ turno:'AM', maps:'' });
  v('v12-501','2027-01-04','2026-12-30',[pr('ice',{prod:true,prodF:'2026-12-30'})],{ turno:'AM', cliente:'MARIA FERNANDA GUTIERREZ DE LA FUENTE VILLARROEL', productos:[Object.assign(pr('ice'),{}),pr('som')] });
  v('v12-503','2027-01-06','2026-12-30',[pr('oro',{chk:'im'})],{ pagado:false, saldo:6500, metodoPago:'' });
  v('v12-505','','2026-12-28',[pr('ice14',{avisa:'2027-01-05'})],{ turno:'' });
  v('vATC 12-020','2027-01-04','2026-12-22',[{ desc:'COLCHON TITANIO ICE', medida:'140x190', codigo:'CH1220', cant:1, atc:{ mot:'Hundimiento', tipo:'gar', det:'Se hunde al medio' } }],{ pagado:false, metodoPago:'', nota:'' });
  for(var i=0;i<26;i++){ var d='2026-12-'+('0'+(1+i)).slice(-2); if(new Date(d+'T12:00:00').getDay()===0) continue; v('v12-'+(100+i),d,'2026-12-'+('0'+Math.max(1,i-1)).slice(-2),[pr(i%3?'ice':'oro',doc(i%4?'F':'R'))],{ entregado:true }); }
  for(i=0;i<4;i++) v('v12-3'+i+'0','','2026-12-1'+(i+2),[pr('alm',{cant:3,fdoc:'R',fdocn:'9'+i})],{ entregado:true, turno:'', zona:'TIENDA', direccion:'SALIÓ DE TIENDA · Central', maps:'' });
  for(i=0;i<34;i++){ d='2026-11-'+('0'+(1+i%28)).slice(-2); v('v11-'+(100+i),d,d,[pr(i%2?'ice':'oro',doc('F'))],{ entregado:true }); }
  v('v10-900','2026-10-20','2026-10-18',[pr('ice',doc('F'))],{ entregado:true }); v('v11-300','2026-11-22','2026-11-20',[pr('esp',doc('F'))],{ entregado:true, pagado:false, saldo:640, acuenta:1000, metodoPago:'~Efectivo 1000 @2026-11-20 #300' });
  var E={ heaven:{ t:[['min',100,2],['pres',100,2.75],['pres',120,3]], bono:1 }, suena:{ t:[['min',100,2],['pres',80,2.5]], bono:0 } }, m=function(a,b){ return { heaven:300000, suena:100000, t:1, vd:{ 'Isabel Robledo':[a,b], 'Carola Chavez':[90000,120000] }, esc:E }; };
  L.push({ id:'__metas__', fecha:'', cliente:'🎯 METAS', rev:3, observaciones:JSON.stringify({ v:1, m:{ '2026-12':m(115000,185000), '2026-11':m(115000,135000) } }) });
  var S={}; ['2026-12-07','2026-12-14','2026-12-21','2026-12-28'].forEach(function(l){ var o={ 'Isabel Robledo':{ r:0, d:'' } }; S[l]={ t:ts(l,'21:00'), f:l, por:o, n:{ t:ts(l,'21:00'), por:o } }; });
  L.push({ id:'__al_dia_sem__', fecha:'', cliente:'🏆', rev:1, observaciones:JSON.stringify({ v:1, s:S }) });
  L.push(Object.assign({}, L[1], { id:'cc1', oc:'12-800', vendedor:'Carola Chavez', cliente:'CLIENTE DE OTRA', ts:ts('2026-12-30','09:00'), fecha:'2027-01-05' }));
  return L;
};
