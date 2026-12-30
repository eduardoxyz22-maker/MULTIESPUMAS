/* 🏭🚫 (30/12, dueño: «producción no trabaja sábado… todo pedido de ahora o mañana… producción recién trabaja desde el lunes») */
const path=require('path'),fs=require('fs'),vm=require('vm'),{chromium}=require('playwright');let ok=0,mal=0;const chk=(t,c,e)=>{c?ok++:mal++;console.log((c?'✓ ':'✗ ')+t+' · '+JSON.stringify(e))};
(async()=>{const b=await chromium.launch(),p=await b.newPage({timezoneId:'America/La_Paz'});await p.route(/^https?:/,r=>r.abort());await p.goto('file://'+(process.env.PEDIDOS||path.resolve(__dirname,'../pedidos.html')));
const g=await p.evaluate(()=>{const T=s=>new Date(s+'-04:00').getTime(),f=s=>{const a=diaArranque(T(s)),x=saldoSaleDeFabrica(a);return [a,x,sigDiaHabil(x)].join()};return {
 ahora:f('2026-12-30T18:40:00'),manana:f('2026-12-31T09:00:00'),sab:f('2027-01-02T09:00:00'),lun:f('2027-01-04T09:00:00'),jue:f('2027-01-07T09:00:00'),jueT:f('2027-01-07T17:00:00'),vieT:f('2027-01-15T17:00:00'),antes:f('2026-12-18T17:00:00'),pedAyer:saldoSaleDeFabrica('2026-12-29'),
 esp:prodHabilMas('2027-01-04',espDiasProduccion('2027-01-04')),cam:diaHabil('2027-01-02')}}).catch(e=>({e:e.message.slice(0,200)}));
chk('1. pedido hoy a la tarde o mañana 31/12: arranca el lunes 04, sale el miércoles 06 y se entrega desde el jueves 07',g.ahora==='2027-01-04,2027-01-06,2027-01-07'&&g.manana===g.ahora&&g.sab===g.ahora&&g.lun===g.ahora,g);
chk('2. un jueves a la mañana: viernes y lunes; se entrega el martes (el sábado no cuenta)',g.jue==='2027-01-07,2027-01-11,2027-01-12'&&g.jueT==='2027-01-08,2027-01-12,2027-01-13'&&g.vieT==='2027-01-18,2027-01-20,2027-01-21',g);
chk('3. lo calculado antes del cambio sigue igual, y el camión sigue saliendo los sábados',g.antes==='2026-12-19,2026-12-22,2026-12-23'&&g.cam===true,[g.antes,g.cam]);
const src=fs.readFileSync(path.resolve(__dirname,'../google-apps-script.gs'),'utf8'),c={console};vm.createContext(c);vm.runInContext(src,c);
const S=await p.evaluate(()=>{const o=[];let f='2026-12-30';for(let i=0;i<60;i++){for(const h of ['09:00','17:00']){const a=diaArranque(new Date(f+'T'+h+':00-04:00').getTime());o.push([f,h==='09:00'?9:17,a,saldoSaleDeFabrica(a)])}f=stockSumarDias(f,1)}return o});
const dif=S.filter(x=>{const B={hoy:x[0],hora:x[1]},P=c.waPhPlazos_(B);return P.A!==x[2]||P.sale!==x[3]||c.waPlogArranque_(B)!==x[2]});chk('4. la página y el servidor cuentan igual, 60 días a la mañana y a la tarde',!dif.length,dif.slice(0,3));
console.log(ok+' bien · '+mal+' mal');await b.close();process.exit(mal?1:0)})();
