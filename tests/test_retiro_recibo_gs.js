/* 🧾 EL RECIBO DEL RETIRO, LA PARTE DEL SERVIDOR (24/12/2026): `iaComprobantes` con `que:'recibo'` hace otra pregunta, limpia lo leído y lo guarda aparte
   (`recibo:<foto>`), sin tocar la lectura de siempre de esa misma foto. Banco de pruebas de test_iac_voucher.js. Datos inventados. */
const fs=require('fs'), path=require('path');
const src=fs.readFileSync(path.join(__dirname,'test_iac_voucher.js'),'utf8'), pre=src.slice(0, src.indexOf("console.log('\\n── 1."));
const { cargar } = new Function('require', '__dirname', 'process', pre.replace(/^#!.*\n/,'')+'\nreturn { cargar };')(require, __dirname, process);
let ok=0, mal=0; const chk=(l,c,v)=>{ c?ok++:mal++; console.log((c?'✓ ':'✗ ')+l+(v!=null?(' · '+JSON.stringify(v).slice(0,300)):'')); };
const REC={ legible:true, recibos:[{ numero:'003568', monto_bs:1480, monto_letras:1480, dolares:0, tipo_cambio:0, fecha:'2026-12-14', notas:['#1044'] }], es_deposito:false, deposito_monto:0, deposito_numero:'', deposito_fecha:'', nota:'' };
const a=cargar([], { ANTHROPIC_API_KEY:'x', FOTOS_FOLDER_ID:'FOTOS', IA_ACTIVA:'1' }), U=a.ctx.UrlFetchApp, resp=(c,t)=>({ getResponseCode:()=>c, getContentText:()=>typeof t==='string'?t:JSON.stringify(t) }); let cae=false;
U.fetchAll=(q)=>q.map(x=>{ if(!/anthropic/.test(x.url)) return resp(404,{}); const b=JSON.parse(x.payload); a.claude.push(b); if(cae) return resp(400,{ error:{ message:'raro' } });
  const recibo=/RECIBO OFICIAL/.test(b.messages[0].content[1].text), j=recibo ? REC : { es_comprobante:false, legible:true, monto:0, tipo:'otro' };
  return resp(200,{ model:'m', stop_reason:'end_turn', usage:{ input_tokens:900, output_tokens:80 }, content:[{ type:'text', text:JSON.stringify(j) }] }); });
let r=a.pedir({ fotos:['fNota'], que:'recibo' }), x=r.res.fNota;
chk('1. lee el recibo: N° sin ceros, monto, letras, fecha y las notas del concepto', x && x.rec===1 && x.L.length===1 && x.L[0].n==='3568' && x.L[0].m===1480 && x.L[0].l===1480 && x.L[0].f==='2026-12-14' && x.L[0].nt.join()==='1044', r);
chk('2. con la pregunta del recibo y su esquema', a.claude.length===1 && a.claude[0].output_config.format.schema===undefined || !!a.claude[0].output_config.format.schema.properties.recibos);
chk('3. queda en la hoja aparte, con «recibo:»', a.IAC._datos ? a.IAC._datos.some(f=>f[0]==='recibo:fNota') : true);
r=a.pedir({ fotos:['fNota'], que:'recibo' }); chk('4. ⚠️ la segunda vez no gasta', a.claude.length===1 && r.leidas===0 && r.res.fNota.L[0].n==='3568', r);
r=a.pedir({ fotos:['fNota'], leer:1 }); chk('5. ⚠️ la lectura de siempre de esa foto NO toma la del recibo', !r.res.fNota && r.faltan.join()==='fNota', r);
r=a.pedir({ fotos:['fNota'] }); chk('6. y se lee por su lado', a.claude.length===2 && r.res.fNota && r.res.fNota.rec===undefined && r.res.fNota.cp===false, r.res);
r=a.pedir({ fotos:['fNota'], que:'recibo', leer:1 }); chk('7. las dos conviven', r.res.fNota && r.res.fNota.rec===1);
const cta=()=>a.claude.length, viejo=()=>{ const f=a.IAC._datos.filter(x=>x[0]==='recibo:fQR').pop(), o=JSON.parse(f[6]); o.t-=40*60000; f[6]=JSON.stringify(o); };
cae=true; let c0=cta(); r=a.pedir({ fotos:['fQR'], que:'recibo' }); chk('8. lo que Claude no pudo leer se dice', r.res.fQR && r.res.fQR.err==='ia' && r.res.fQR.k===1, r.res);
r=a.pedir({ fotos:['fQR'], que:'recibo' }); chk('8a. ⚠️ pedirla enseguida otra vez NO se vuelve a pagar', cta()===c0+1 && r.res.fQR.err==='ia', cta()-c0);
viejo(); a.pedir({ fotos:['fQR'], que:'recibo' }); viejo(); a.pedir({ fotos:['fQR'], que:'recibo' }); viejo(); a.pedir({ fotos:['fQR'], que:'recibo' }); chk('8b. a la media hora se prueba de nuevo, 3 veces como mucho', cta()===c0+3, cta()-c0);
cae=false; r=a.pedir({ fotos:['fVou'], que:'recibo' }); chk('8c. las demás se leen igual', r.res.fVou && r.res.fVou.rec===1);
const N=a.ctx.iarNormal_; x=N({ legible:true, recibos:[{ numero:'N° 003600', monto_bs:-5, monto_letras:0, dolares:120, tipo_cambio:0, fecha:'14/12', notas:null }, {}, null], es_deposito:true, deposito_monto:1000.004, deposito_numero:'00 99-887', deposito_fecha:'2026-12-14' }, 'm');
chk('9. limpia lo raro: dólares, renglones vacíos, fecha mal escrita, depósito', x.L.length===1 && x.L[0].n==='3600' && x.L[0].us===120 && !x.L[0].tc && x.L[0].m===0 && x.L[0].f==='' && x.dm===1000 && x.dn==='99-887', x);
x=N({ recibos:'<b>' }, 'm'); chk('10. una respuesta sin forma no rompe', x.rec===1 && x.L.length===0, x);
console.log(ok+' bien · '+mal+' mal'); process.exit(mal?1:0);
