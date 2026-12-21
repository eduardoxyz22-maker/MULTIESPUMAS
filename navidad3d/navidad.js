/* MULTIESPUMAS · Cinemática para cabecera de Navidad. Archivos locales, sin bibliotecas. */
(function(global){
'use strict';
if(global.RutaNavidad3D)return;
const doc=document,raiz=doc.documentElement;
const base=new URL('arte/',doc.currentScript?.src||location.href);
const mapa=[["casa",0.051702,0.632461,1.58],["casa",0.105397,0.641042,1.58],["casa",0.219972,0.608464,1.58],["casa",0.28153,0.680413,1.58],["casa",0.369922,0.601242,1.58],["casa",0.427547,0.638264,1.58],["casa",0.527502,0.54077,1.58],["casa",0.589532,0.611069,1.58],["casa",0.651521,0.6254,1.58],["casa",0.722433,0.648883,1.58],["casa",0.868854,0.623319,1.58],["casa",0.95357,0.640902,1.58],["estrella",0.768951,0.38889,0.78],["templo",0.749554,0.246859,1.17],["templo",0.787283,0.253142,1.17],["templo",0.494643,0.671177,2.23],["estrella",0.094568,0.38826,1.1],["estrella",0.20692,0.518755,1.1],["estrella",0.295208,0.541071,1.1],["estrella",0.407366,0.455868,1.1],["estrella",0.513966,0.458415,1.1],["estrella",0.575275,0.450651,1.1],["estrella",0.63192,0.461281,1.1],["estrella",0.71808,0.453537,1.1],["estrella",0.85372,0.356783,1.1],["estrella",0.93407,0.482275,1.1],["estrella",0.144814,0.153988,1.75],["estrella",0.679539,0.316431,1.75],["estrella",0.92724,0.277903,1.75],["farol",0.01689,0.66013,1.11],["farol",0.067708,0.677583,1.11],["farol",0.118304,0.663966,1.11],["farol",0.16942,0.697808,1.11],["farol",0.220833,0.672637,1.11],["farol",0.275744,0.700313,1.11],["farol",0.331771,0.655323,1.11],["farol",0.386458,0.720251,1.11],["farol",0.435491,0.694605,1.11],["farol",0.480476,0.682703,1.11],["farol",0.54093,0.710885,1.11],["farol",0.589762,0.705208,1.11],["farol",0.642061,0.667265,1.11],["farol",0.697344,0.679224,1.11],["farol",0.738177,0.694476,1.11],["farol",0.794122,0.656676,1.11],["farol",0.848668,0.700635,1.11],["farol",0.895566,0.67188,1.11],["farol",0.948616,0.683952,1.11],["farol",0.986734,0.697019,1.11]], rueda={
  "foco": [
    0.135842,
    0.724923
  ],
  "piloto": [
    0.963259,
    0.683517
  ],
  "led": [
    0.186113,
    0.359931
  ],
  "eje0": [
    0.254834,
    0.849404
  ],
  "suelo0": [
    0.252024,
    0.952867
  ],
  "eje1": [
    0.751049,
    0.780053
  ],
  "suelo1": [
    0.748239,
    0.883515
  ],
  "eje2": [
    0.853542,
    0.765729
  ],
  "suelo2": [
    0.850733,
    0.869191
  ]
};
const {sin,cos,PI,abs,sqrt,max,min,floor,round,pow}=Math, TAU=2*PI;
const lim=(x,a=0,b=1)=>min(b,max(a,x)), mezcla=(a,b,f)=>a+f*(b-a),mod=(x,n)=>((x%n)+n)%n;
const paso=(a,b,t)=>{let k=lim((t-a)/(b-a));return k*k*(3-2*k)};
const serie=(s=4321)=>()=>{s=(s*1664525+1013904223)>>>0;return s/4294967296};
const quieto=matchMedia('(prefers-reduced-motion: reduce)');
function cargar(src){
 return new Promise((ok,no)=>{let im=new Image();im.onload=()=>ok(im);im.onerror=()=>no(Error('No se pudo leer una imagen de Navidad'));im.src=src})
}
let biblioteca;
async function recursos(dir=base){
 const archivos=['aldea','ciudad','trineo','camion'];
 let zip=global.__FIESTA_ME||{};
 return Object.fromEntries(await Promise.all(archivos.map(async k=>{
  let archivo=k+'.webp',x=await cargar(zip[archivo]||new URL(archivo,dir).href);
  if(!x.naturalWidth)throw Error('Falta '+archivo);
  return [k,x]
 })))
}
function capa(w,h,f=1){
 const e=doc.createElement('canvas');e.width=max(1,round(w*f));e.height=max(1,round(h*f));let c=e.getContext('2d');
 c.setTransform(f,0,0,f,0,0);c.imageSmoothingQuality='high';return c
}
function disco(c,x,y,r,t){
 if(r<=0)return;c.fillStyle=t;c.beginPath();c.arc(x,y,r,0,TAU);c.fill();
}
function degradado(c,x0,y0,x1,y1,...a){
 let l=c.createLinearGradient(x0,y0,x1,y1);for(let i=0;i<a.length;i+=2)l.addColorStop(a[i],a[i+1]);return l
}
function halo(c,x,y,a,b,color,alpha=1){
 if(a<=0||b<=0||alpha<=0)return;
 c.save();c.translate(x,y);c.scale(a,b);c.globalAlpha*=alpha;
 const g=c.createRadialGradient(0,0,0,0,0,1);
 g.addColorStop(0,color);g.addColorStop(.36,color+'86');g.addColorStop(.72,color+'21');g.addColorStop(1,color+'00');
 c.fillStyle=g;c.fillRect(-1,-1,2,2);c.restore()
}
function brillo(c,x,y,r,t,color){
 if(r<.08)return;
 c.save();c.translate(x,y);c.rotate(t);c.beginPath();c.moveTo(0,-r);
 for(let i=0;i<4;i++){c.quadraticCurveTo(.115*r,-.11*r,r,0);c.rotate(.5*PI)}
 c.fillStyle=color;c.fill();c.restore()
}
function estrellaFugaz(c,x,y,s,alpha){
 c.save();c.translate(x,y);c.rotate(-.235);c.globalAlpha*=alpha;
 c.fillStyle=degradado(c,0,0,s,0,0,'#ffffe500',.74,'#ffe9bc83',1,'#fff4c9');
 c.beginPath();c.moveTo(0,0);c.lineTo(s,-s*.014);c.lineTo(s,s*.014);c.closePath();c.fill();brillo(c,s,0,s*.052,.42,'#fffbe7');halo(c,s,0,s*.146,s*.121,'#ffd884',.67);c.restore()
}
function luna(c,x,y,r){
 halo(c,x,y,r*4,r*4,'#fee9a2',.236);halo(c,x,y,r*1.9,r*1.9,'#fff8ce',.28);
 const sky=c.createRadialGradient(x-.345*r,y-.35*r,0,x,y,r);
 sky.addColorStop(0,'#fffdf0');sky.addColorStop(.75,'#fff2cf');sky.addColorStop(1,'#ffda92');
 disco(c,x,y,r,sky);
 c.save();c.beginPath();c.arc(x,y,r,0,TAU);c.clip();
 for(let [a,b,z] of [[.44,.33,.19],[.68,-.29,.095],[.09,.68,.16],[.24,.477,.064],[-.65,.24,.13],[-.324,-.39,.14],[-.54,-.564,.061]])disco(c,x+a*r,y+b*r,r*z,'#de926721');
 c.restore()
}
function cielo(w,h,piso,r,pan,scale,modo){
 const r0=serie(9750),c=capa(w,h,scale);
 const contraste=pan?.79:1;
 let g=degradado(c,0,0,0,piso,0,'#06122d',.31,'#10244d',.576,'#24477c',.787,'#855480',.94,'#f9a06d',1,'#fac884');
 c.fillStyle=g;c.fillRect(0,0,w,h);
 halo(c,w*.62,piso*.65,w*.52,piso*.66,'#2e669f',.46);
 halo(c,w*.872,piso*.67,w*.25,piso*.63,'#109d99',.45);
 halo(c,w*.21,piso*.629,w*.305,piso*.72,'#6742ab',.448);
 // Velos del cielo, con bordes difusos.
 c.save();c.globalCompositeOperation='screen';
 for(let j=0;j<2;j++)for(let i=0;i<96;i++){
  const u=i/95,x=w*u,m=Math.pow(sin(u*PI),1.5);
  const y=piso*(.433+.095*sin(u*10.4+.28*j-1.24)+.059*sin(u*20.2+.3*j));
  const l=degradado(c,0,y-piso*.41,0,y+piso*.15,0,'#67f5ff00',.572,j?'#40d2df0e':'#665eec18',.74,j?'#22edca24':'#303f6513',1,'#0ee9da00');
  c.fillStyle=l;c.globalAlpha=contraste*m*(.62+.18*r0());
  c.fillRect(Math.floor(x*scale)/scale,y-piso*.409,(Math.floor((x+w/95)*scale)-Math.floor(x*scale))/scale,piso*.56)
 }
 c.restore();
 for(let i=0;i<floor(w*piso/(pan?616:1477));i++){
  const a=r0(),x=r0()*w,y=r0()*piso*.769,z=r0()**3*(pan?.87:1.22)+.24;
  c.globalAlpha=(.15+.74*a)*(pan&&y<h-r?.60:1);
  disco(c,x,y,z,'#fff4df');if(z>1.34)halo(c,x,y,5*z,5*z,'#9dc8fa',.41)
 }
 c.globalAlpha=1;
 if(!pan)luna(c,w*.818,piso*.235,lim(.076*h,12,.044*w));
 if(pan){
  // Borde superior transparente para conservar el gradiente original del panel.
  c.save();c.globalCompositeOperation='destination-in';
  c.fillStyle=degradado(c,0,0,0,h,0,'#00000000',.22,'#000000a1',.58,'#000000ff',1,'#000000ff');c.fillRect(0,0,w,h);c.restore();
  luna(c,w*.803,h*.234,min(.10*h,.021*w))
 }
 return c.canvas
}
function pavimento(w,h,f){
 const c=capa(w,h,f),q=serie(113);
 c.fillStyle=degradado(c,0,0,0,h,0,'#3b5678',.075,'#233a5d',.405,'#132840',.76,'#203554',1,'#0a1628');
 c.fillRect(0,0,w,h);
 for(let j=0;j<w*2;j++){
  const y=q()**1.16*h;
  c.fillStyle=q()>.44?'#c9ddff':'#03040b';c.globalAlpha=.034+.063*q();
  c.fillRect(q()*w,y,q()**3*h*1.84+.89,.19+q()*.76)
 }
 c.globalAlpha=1;c.fillStyle='#9cdfff88';c.fillRect(0,0,w,max(.91,h*.027));
 c.fillStyle='#0912319c';c.fillRect(0,h*.56,w,h*.092);
 c.fillStyle='#bbdcff19';c.fillRect(0,h*.718,w,.93);return c.canvas
}
function pegar(c,tex,x,y,w,h){
 let u=-w+mod(x,w),z=c.canvas.width/c.getTransform().a;
 for(;u<z;u+=w)c.drawImage(tex,u,y,w+.36,h)
}
function dibujar(c,hoja,n,x,y,w,h,rot=0){
 let i=mod(floor(n),48),ancho=hoja.naturalWidth/8,alto=hoja.naturalHeight/6;
 c.save();c.translate(x+w/2,y+h/2);c.rotate(rot);
 c.drawImage(hoja,i%8*ancho,Math.floor(i/8)*alto,ancho,alto,-w/2,-h/2,w,h);c.restore()
}
function nubeLuces(c,x0,y0,w,h,desde,hasta,t,ancho,frio){
 c.save();c.globalCompositeOperation='screen';
 let x=x0+desde;
 for(const [tipo,u,v,mag] of mapa){
  let xx=x+u*w;
  if(xx<-40||xx>ancho+40)continue;
  let yy=y0+v*h;const factor=1+.123*sin(t*PI+u*241);
  if(tipo==='farol'){
   const a=h*.108*mag;
   halo(c,xx,yy,a,a,'#fda43d',.574*factor);
   halo(c,xx,yy,a*.44,a*.44,'#ffc05b',.54*factor);
   halo(c,xx,hasta,.021*h,.09*h,'#f9aa64',.29);
   halo(c,xx,hasta+frio*.21,h*.074,frio*.551,'#ff9232',.195*factor)
  }else if(tipo==='estrella'){
   let z=h*.055*mag;
   halo(c,xx,yy,z*1.86,z*1.86,'#ffab30',.638*factor);
   brillo(c,xx,yy,z*.653*factor,.23,'#fff1a6')
  }else if(tipo==='templo'){
   halo(c,xx,yy,h*.117,h*.156,'#ffb058',.294)
  }else{
   halo(c,xx,yy,h*.135,h*.095,'#ff9224',.174*factor);
   halo(c,xx,hasta+frio*.274,h*.138,frio*.585,'#ff9136',.108*factor)
  }
 }
 c.restore()
}
function estela(c,x,y,h,t,alfa){
 c.save();c.globalCompositeOperation='screen';c.globalAlpha=alfa;
 for(let j=0;j<2;j++){
  c.beginPath();c.strokeStyle=degradado(c,x-h*1.75,0,x,0,0,'#ffa13900',.56,'#ffb6476c',1,'#ffe286d9');
  c.globalAlpha=alfa;c.lineWidth=Math.min(1.02+j*.42,h*.021);c.moveTo(x,y);
  c.bezierCurveTo(x-.49*h,y+.18*h,x-h,y-h*(.49+.082*sin(t*PI+j)),x-1.71*h,y+.12*h);
  c.stroke()
 }
 for(let j=0;j<56;j++){
  let a=mod(j*.316177+t*.625,1),k=1-a,
  v=x-h*(a*1.92+.039),b=y+(.129*sin(a*7+.3*sin(PI*t))+.14*sin(j*1.86)*a-.054)*h;
  let r=(.008+.009*(.5+.5*cos(j*7.33)))*h*(.6+k);
  c.globalAlpha=k*alfa*(.614+.378*sin(j+t*PI));
  if(!(j%7))brillo(c,v,b,r*2.4,.3,'#fff7c1');else disco(c,v,b,r,'#ffce5c')
 }
 c.restore()
}
function trineo(c,imgs,x,y,ancho,t,quieto=false){
 const alto=ancho*196/464,vuelo=.018*sin(t*PI+.1);
 const m=c.getTransform(),resto=m.a<0?-x:x-c.canvas.width/m.a;
 estela(c,x-ancho*.403,y+alto*.335,alto,t,.92*(1-paso(.45,.785,resto/ancho)));
 halo(c,x,y+alto*.14,ancho*.705,alto*.69,'#102043',.29);
 dibujar(c,imgs.trineo,quieto?7:floor(t*24+6+.002),x-ancho/2,y-alto*.5,ancho,alto,vuelo)
}
function camion(c,imgs,x,base,w,t,distancia,quieto,freno=0){
 const h=w*194/432,left=x-w/2,top=base-.946*h;
 const ancla=([u,v])=>[left+u*w,top+v*h];
 c.save();
 c.translate(x-.014*w,base-.028*h);
 c.rotate(-.0533);
 halo(c,0,0,.58*w,.109*h,'#020717',.86);
 halo(c,0,0,.458*w,.074*h,'#00030b',.91);
 c.restore();
 for(let n=0;n<3;n++){
  let [px,py]=ancla(rueda['suelo'+n]);
  halo(c,px,py-.002*h,.084*w,.037*h,'#010510',.964)
 }
 const [fx,fy]=ancla(rueda.foco),[tx,ty]=ancla(rueda.piloto);
 c.save();
 c.globalCompositeOperation='screen';
 let haz=degradado(c,fx,fy,fx-w*.58,base,0,'#ffedbc46',.41,'#ffd68b23',1,'#ffe29100');
 c.save();c.translate(fx,fy);c.rotate(-.208);c.fillStyle=haz;halo(c,-w*.097,0,w*.303,h*.057,'#ffe4a4',.24);halo(c,-w*.202,0,w*.306,h*.081,'#ffe4ae',.14);c.restore();
 halo(c,fx-w*.286,base+.012*h,w*.414,.088*h,'#ffc775',.388);
 halo(c,fx-w*.126,base-.033*h,w*.207,.074*h,'#fff3b8',.429);
 halo(c,tx+.052*w,base-.055*h,.13*w,.071*h,'#ff4214',.404);
 c.restore();
 const marco=quieto?6:floor(48*distancia);
 dibujar(c,imgs.camion,marco,left,top,w,h);
 c.save();c.globalCompositeOperation='screen';
 halo(c,fx,fy,.084*w,.172*h,'#ffdb7c',.722);
 halo(c,fx,fy,.049*w,.077*h,'#fff0bc',.885);
 halo(c,fx,fy,.114*w,.012*h,'#fff6db',.653);
 halo(c,tx,ty,.04*w,.068*h,'#ff4d12',.63);
 if(freno>0){
  halo(c,tx,ty,.056*w,.134*h,'#ff2615',.886*freno);
  halo(c,tx+.034*w,base-.058*h,.164*w,.06*h,'#ff1615',.55*freno);
  halo(c,tx,ty,.025*w,.016*h,'#ff542b',.97*freno)
 }
 const [lx,ly]=ancla(rueda.led);halo(c,lx,ly,.039*w,.043*h,'#ffbd56',.29);
 c.restore()
}

// La línea temporal usa las paradas del panel en los porcentajes 30 y 62.
const ritmo=Object.freeze({viaje:14,llegada:4.20,arranque:8.68,vuelo:24,nochebuena:16});
function suave(x){
 // Curva de CSS ease-in-out, cubic-bezier(.42,0,.58,1).
 if(x<=0||x>=1)return lim(x);
 let y=x;
 for(let j=0;j<5;j++)y-=(y*(1.26+y*(-.78+.52*y))-x)/(1.26+y*(-1.56+1.56*y));
 return y*y*(3-2*y)
}
function posicion(t,W,ancho){
 const s=mod(t,ritmo.viaje);
 const derecha=W+ancho*.65,centro=W*.5,izquierda=-ancho*.68;
 const espera=s>=ritmo.llegada-1e-8&&s<ritmo.arranque-1e-8;
 const x=espera?centro:s<ritmo.llegada?mezcla(derecha,centro,suave(s/ritmo.llegada)):mezcla(centro,izquierda,suave((s-ritmo.arranque)/(ritmo.viaje-ritmo.arranque)));
 const freno=paso(3.17,4.04,s)*(1-paso(8.58,8.97,s));
 const avance=(derecha-x)/(ancho*TAU*.501*3*cos(.4538)/10.453);
 return {s,x,espera,avance,freno,fase:espera?'parada':s<ritmo.llegada?'entrada':'salida'}
}
function volar(t,W,H,pan,especial,vertical,quieto){
 const grande=especial;
 const sw=pan?min(H*(grande?1.64:1.23),W*(grande?.34:.235)):min(H*(grande?.97:.635),W*(vertical?(grande?.593:.41):(grande?.251:.196)));
 const sh=sw*196/464;
 const ciclo=especial?ritmo.nochebuena:ritmo.vuelo;
 const u=mod((t+2.30)/ciclo,1),fase=TAU*u;
 const inicio=-sw*.64,fin=W+sw*.81;
 const sx=quieto?(especial?W*.49:W*.194):especial?mezcla(fin,inicio,u):mezcla(inicio,fin,u);
 const eje=pan?(especial?.386:.31):(vertical?.396:.33);
 const onda=sin(2*fase+.384)*.040+sin(3*fase-1.181)*.022;
 const sy=lim(H*(eje+onda),sh*.5+H*.023,H-sh*.5);
 return {sx,sy,sw,sh,u}
}

function previa(cv,art){
 const c=cv.getContext('2d',{alpha:true});
 let W=0,H=0,ds=1,base,pan,tipo,carretera,V,Wv,escala,cieloF,frente,x0,y0,vertical;
 let copos=[],estrellas=[],last='';
 function tamano(ancho,alto,modo,esCabecera,dpr){
  let id=[ancho,alto,modo,esCabecera,dpr].join('/');
  if(last===id)return;
  last=id;W=ancho;H=alto;ds=dpr;pan=esCabecera;tipo=modo;vertical=!pan&&W<1.93*H;
  cv.width=max(1,round(ancho*ds));cv.height=max(1,round(alto*ds));
  c.setTransform(ds,0,0,ds,0,0);c.imageSmoothingEnabled=true;c.imageSmoothingQuality='medium';
  let az=serie(123);escala=pan?lim(H/74,.64,1.46):lim(H/390,.61,1.68);
  carretera=H*(pan?.232:vertical?.161:.184);
  base=H-carretera;
  V=H*(pan?.669:vertical?.488:.615);Wv=V*16;
  cieloF=cielo(W,H,base,H,pan,ds,tipo);
  const deck=capa(W,H,ds);
  let farH=V*(pan?.916:.971);
  let cdx=-.252*farH*16+W*.376;
  deck.globalAlpha=pan?.418:.422;
  pegar(deck,art.ciudad,cdx,base-farH*1.074,farH*16,farH);
  deck.globalAlpha=1;
  deck.fillStyle=degradado(deck,0,base-.9*V,0,base,0,'#8fb9ee00',.59,'#a9ceec1e',.92,'#ffc28641',1,'#f1e7dc20');
  deck.fillRect(0,base-.9*V,W,.92*V);
  const dx=(pan?.36:vertical?.56:.328)*W-Wv*.7693;
  x0=-Wv+mod(dx,Wv);y0=base-V+.052*V;
  pegar(deck,art.aldea,dx,y0,Wv,V);
  deck.drawImage(pavimento(W,carretera+.9,ds),0,base,W,carretera+.65);
  const pasoGuia=pan?max(44,.923*H):lim(W*.104,56,220);
  deck.fillStyle='#dce7f59e';
  for(let d=-pasoGuia*.64;d<W;d+=pasoGuia){
    const ya=base+carretera*.795;
    deck.beginPath();deck.moveTo(d,ya);deck.lineTo(d+.353*pasoGuia,ya);deck.lineTo(d+.377*pasoGuia,ya+carretera*.068);deck.lineTo(d+.015*pasoGuia,ya+carretera*.068);deck.fill()
  }
  deck.fillStyle=degradado(deck,0,base-V,0,base,0,'#1c356600',.85,'#101b3920',1,'#1d295842');
  deck.fillRect(0,base-V,W,V);
  frente=deck.canvas;
  copos=Array.from({length:floor(lim(W*H/(pan?1200:1681),17,355))},(_,j)=>({x:az(),y:az(),r:(.34+az()**2*(pan?1.28:1.58))*escala,f:az()*TAU,k:az(),a0:.32+.6*az(),z:j%8}));
  estrellas=Array.from({length:Math.max(7,W/(pan?57:31))},(_,j)=>({x:az()*W,y:az()*(pan?H*.47:base*.58),r:sqrt(az())*escala*2.61,k:j*4.93}))
 }
 function escena(t=0,opts={}){
  const fijo=!!opts.fijo,especial=tipo==='nochebuena',soloSanta=tipo==='santa'||especial,cam=tipo==='camion',solo=tipo==='paisaje';
  if(fijo)t=5.75;
  const aW=pan?min(H*2.144,W*.385):min(H*(cam?1.37:1.02),W*(cam?(vertical?.728:.425):vertical?.517:.323));
  const aH=aW*194/432,viaje=posicion(t,W,aW);
  c.globalAlpha=1;c.globalCompositeOperation='source-over';
  c.clearRect(0,0,W,H);
  c.drawImage(cieloF,0,0,W,H);
  for(const s of estrellas){
    c.globalAlpha=.18+.7*(.5+.5*sin(.5*PI*t+s.k))**3;brillo(c,s.x,s.y,s.r,.12,'#fff0c4')
  }
  c.globalAlpha=1;
  const cohete=mod(t+1,14);
  if(!pan&&cohete>4.9&&cohete<6.75){
   const u=(cohete-4.9)/1.85;
   estrellaFugaz(c,W*(.31+.315*u),H*(.172-.121*u),W*.13,sin(PI*u))
  }
  // El vuelo se compone antes de los dos planos de ciudad. Los edificios tapan el trineo.
  let santa=null,camionBox=null;
  if(!cam&&!solo){
   let {sx,sy,sw,sh}=volar(t,W,H,pan,especial,vertical,fijo);
   santa=[sx-sw/2,sy-sh/2,sw,sh];
   c.save();
   if(especial){c.translate(2*sx,0);c.scale(-1,1)}
   trineo(c,art,sx,sy,sw,t,fijo);
   c.restore()
  }
  c.drawImage(frente,0,0,W,H);
  for(let i=x0;i<W;i+=Wv)nubeLuces(c,i,y0,Wv,V,0,base,t,W,carretera);
  function nieve(front){
   c.save();
   for(const s of copos){
    if((s.z===0)!==front)continue;
    const u=t*(s.z%3===0?1/8:s.z%3===1?1/12:1/14);
    const y=mod(s.y+u,1),x=mod(s.x*W+sin(PI*t/3+s.f)*6+(s.k*.54+.336)*V*y*.79,W);
    c.globalAlpha=s.a0*paso(0,.09,y)*(1-paso(.79,1,y))*(front?.55:.87);
    disco(c,x,y*H,s.r*(front?1.4:.867),'#f4faff')
   }
   c.restore()
  }
  nieve(false);
  if(!soloSanta&&!solo){
   const piso=base+carretera*(pan?.719:.713),tx=viaje.x;
   c.save();
   c.globalAlpha=paso(0,.09,viaje.s)*(1-paso(13.89,14,viaje.s));
   camion(c,art,tx,piso,aW,t,viaje.avance,fijo,viaje.freno);
   c.restore();
   camionBox=[tx-aW/2,piso-.946*aH,aW,aH]
  }
  nieve(true);
  return {camion:camionBox,santa,ancho:W,alto:H,ruta:H,grande:!pan,fase:camionBox?viaje.fase:null,rueda:camionBox?mod(floor(48*viaje.avance),48):null,vuelo:especial?16:24,segundos:t}
 }
 return {tamano,escena}
}

function montar(box,opciones={}){
 const hdr=!!opciones.cabecera;
 if(!box)throw Error('Falta la franja de la ruta.');
 const cv=doc.createElement('canvas');cv.className='me-fiesta-lienzo';cv.setAttribute('aria-hidden','true');
 let disuelta=false,pausa=!!opciones.pausa,autoplay=!opciones.manual,enVista=true,t=Number.isFinite(opciones.inicio)?opciones.inicio:2.2,frame,ultimo=0,acum=0;
 let reducida=quieto.matches,modo=opciones.modo||'ruta',pintor,sucio=true,w=0,h=0,activo=false,ultimoBox,mirar,obs;
 let dpr=0;
 const modoActivo=()=>opciones.calendario?raiz.classList.contains('nochebuena')?'nochebuena':'ruta':modo;
 const activoTema=()=>!opciones.calendario||raiz.classList.contains('tema-navidad')||raiz.classList.contains('nochebuena');
 function medir(){
  sucio=false;
  w=box.clientWidth;h=box.clientHeight;
  activo=!!(w>1&&h>3&&activoTema()&&(!hdr||!doc.body.classList.contains('hdr-chico')));
  if(!activo){box.classList.remove('me-fiesta-activa');return}
  dpr=opciones.dpr||min(hdr?2:1.625,window.devicePixelRatio||1);
  if(w>1730)dpr=min(dpr,1.5);
  pintor.tamano(w,h,modoActivo(),hdr,dpr)
 }
 function pintar(seg){
  if(!pintor||disuelta)return;
  if(sucio)medir();
  if(!activo){ultimoBox=null;return}
  ultimoBox=pintor.escena(seg,{fijo:reducida});
  box.classList.add('me-fiesta-activa');return ultimoBox
 }
 function puede(){return autoplay&&!pausa&&!reducida&&!disuelta&&activo&&enVista&&!doc.hidden}
 function avanzar(n){
  frame=0;
  if(disuelta)return;
  if(sucio)pintar(t);
  if(!puede()){ultimo=0;return}
  if(!ultimo)ultimo=n;
  const transcurrido=lim((n-ultimo)/1000,0,.2);ultimo=n;acum+=transcurrido;
  if(acum>=1/24-.0001){let delta=floor((acum+.0001)*24)/24;t+=delta;acum-=delta;pintar(t)}
  frame=requestAnimationFrame(avanzar)
 }
 function despertar(){
  if(!pintor||disuelta)return;
  ultimo=0;
  if(frame)cancelAnimationFrame(frame);
  frame=0;if(sucio||!activo||reducida||pausa)pintar(t);
  if(puede())frame=requestAnimationFrame(avanzar)
 }
 function revisar(){sucio=true;despertar()}
 function movimiento(){reducida=quieto.matches;revisar()}
 function parar(){
  if(disuelta)return;
  disuelta=true;if(frame)cancelAnimationFrame(frame);
  mirar?.disconnect();obs?.disconnect();inter?.disconnect();cv.remove();box.classList.remove('me-fiesta-activa');
  quieto.removeEventListener?.('change',movimiento);doc.removeEventListener('visibilitychange',despertar);
  window.removeEventListener('resize',revisar)
 }
 let inter;
 const listo=(opciones.recursos?recursos(opciones.recursos):(biblioteca||=recursos().catch(e=>{biblioteca=null;throw e}))).then(imgs=>{
  if(disuelta)return;
  pintor=previa(cv,imgs);box.prepend(cv);
  if('ResizeObserver' in global){
   mirar=new ResizeObserver(revisar);mirar.observe(box);
  }
  if(hdr){
   obs=new MutationObserver(revisar);
   obs.observe(raiz,{attributes:true,attributeFilter:['class']});
   obs.observe(doc.body,{attributes:true,attributeFilter:['class']})
  }
  if(autoplay&&'IntersectionObserver' in global){
   inter=new IntersectionObserver(e=>{enVista=e[0].isIntersecting;despertar()});inter.observe(box)
  }
  quieto.addEventListener?.('change',movimiento);
  doc.addEventListener('visibilitychange',despertar);
  window.addEventListener('resize',revisar,{passive:true});
  doc.fonts?.ready.then(revisar);revisar();return true
 }).catch(e=>{parar();throw e});
 return {listo,mostrar(n){modo=n;revisar()},tiempo(s){if(Number.isFinite(s)){t=s;acum=0;ultimo=0;return pintar(t)}return t},
 pausa(v=true){pausa=!!v;despertar()},movimiento(v){reducida=!v;revisar()},revisar,quitar:parar,limites:()=>ultimoBox,estado:()=>({activo,enVista,reducida,pausa,corriendo:puede(),t})}
}
let cab=null;
global.RutaNavidad3D=Object.freeze({ritmo,montar,activar(encabezado=doc.querySelector('.header'),opciones={}){
 const ruta=encabezado?.matches('.h-ruta')?encabezado:encabezado?.querySelector('.h-ruta');
 if(!ruta)throw Error('Falta .h-ruta');
 cab?.quitar();cab=montar(ruta,{cabecera:true,calendario:true,...opciones});return cab
}})
})(window);
