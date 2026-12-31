/* MULTIESPUMAS · Año Nuevo · Franja independiente, sin datos de pedidos. */
(function(global){
'use strict';
if(global.RutaME2027) return;
const doc=document, dir=new URL('arte/',doc.currentScript?.src||location.href);
const rueda={
  "foco": [
    0.03518,
    0.697096
  ],
  "piloto": [
    0.975299,
    0.770211
  ],
  "led": [
    0.087176,
    0.317072
  ],
  "eje0": [
    0.149451,
    0.835327
  ],
  "suelo0": [
    0.149451,
    0.946
  ],
  "eje1": [
    0.725399,
    0.835327
  ],
  "suelo1": [
    0.725399,
    0.946
  ],
  "eje2": [
    0.844361,
    0.835327
  ],
  "suelo2": [
    0.844361,
    0.946
  ]
};
const {sin,cos,PI,abs,sqrt,max,min,floor,round,pow}=Math, TAU=2*PI;
const lim=(x,a=0,b=1)=>min(b,max(a,x)), mezcla=(a,b,f)=>a+f*(b-a),mod=(x,n)=>((x%n)+n)%n;
const paso=(a,b,t)=>{let k=lim((t-a)/(b-a));return k*k*(3-2*k)};
const serie=(s=4321)=>()=>{s=(s*1664525+1013904223)>>>0;return s/4294967296};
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
function dibujar(c,hoja,n,x,y,w,h,rot=0){
 let i=mod(floor(n),48),ancho=hoja.naturalWidth/8,alto=hoja.naturalHeight/6;
 c.save();c.translate(x+w/2,y+h/2);c.rotate(rot);
 c.drawImage(hoja,i%8*ancho,Math.floor(i/8)*alto,ancho,alto,-w/2,-h/2,w,h);c.restore()
}
function camion(c,imgs,x,base,w,t,distancia,quieto,freno=0){
 const h=w*194/432,left=x-w/2,top=base-.946*h;
 const ancla=([u,v])=>[left+u*w,top+v*h];
 c.save();
 c.translate(x,base-.008*h);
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
const ritmo=Object.freeze({viaje:14,llegada:4.20,arranque:8.68});
function suave(x){
 // Curva de CSS ease-in-out, cubic-bezier(.42,0,.58,1).
 if(x<=0||x>=1)return lim(x);
 let y=x;
 for(let j=0;j<5;j++)y-=(y*(1.26+y*(-.78+.52*y))-x)/(1.26+y*(-1.56+1.56*y));
 return y*y*(3-2*y)
}
function posicion(t,W,ancho,centro){
 const s=mod(t,14),a=W+ancho*.62,b=-ancho*.62;
 const x=s<4.2?mezcla(a,centro,suave(s/4.2)):s<=8.68?centro:mezcla(centro,b,suave((s-8.68)/5.32));
 return {x,avance:(a-x)/(ancho*TAU*.501*3/10.02),freno:paso(3.17,4.04,s)*(1-paso(8.58,8.97,s))};
}
function linea(c,x,y,X,Y,w,color){
 c.lineWidth=w;c.strokeStyle=color;c.beginPath();c.moveTo(x,y);c.lineTo(X,Y);c.stroke();
}
function puente(c,x,y,w,h){
 c.save();c.translate(x,y);c.scale(w/220,h/50);
 for(let px of [-54,54]){
  linea(c,px,2,px,-43,5,'#071739');linea(c,px-1.7,1,px-1.7,-43,.9,'#ffc668');
  linea(c,px+1.4,0,px+1.4,-43,.85,'#ffedb0');
  halo(c,px,-43,9,9,'#ff9c37',.58);disco(c,px,-43,1.25,'#fff4c1');
 }
 const altura=x=>x>54?-38+29*(x-54)/54:-38+21*(1-(x/54)**2);
 for(let j of [-1,1]){
  for(let i=0;i<108;i+=3){
   let p=i*j,f=altura(i);
   linea(c,p,f,(i+3)*j,altura(i+3),1,'#ffbc56');
   if(i%6===0)linea(c,p,f,p,-7,.6,'#cda46a');
   disco(c,p,f,.92,'#fff6c4');
  }
 }
 linea(c,-118,-6,118,-6,5,'#0a1940');linea(c,-118,-7,118,-7,1,'#ffc576');
 for(let i=-114;i<115;i+=8)disco(c,i,-7,1.08,'#fff9cb');c.restore()
}
function ambiente(W,H,d,road,art,A){
 let sky=capa(W,H,d),cu=capa(W,H,d),rnd=serie(9939),y=H-road;
 sky.fillStyle=degradado(sky,0,0,0,H,0,'#081438',.38,'#132256',.72,'#203e8a',.9,'#9a5999',1,'#25345e');
 sky.fillRect(0,0,W,H);
 for(let [x,h,w,b,col,k] of [[.45,.42,.32,.81,'#4e3886',.59],[.7,.75,.28,.64,'#5147b1',.57],[.32,.79,.24,.58,'#185b9c',.6],[.49,.94,.23,.7,'#f2796a',.49],[.88,.83,.19,.4,'#f89562',.41],[.09,.87,.27,.42,'#5869e2',.37]]){
  halo(sky,x*W,h*H,w*W,b*H,col,k);
 }
 const estrellas=[];
 for(let i=0;i<W*H/533;i++){
  let x=rnd()*W,j=rnd()*y,r=rnd()**3;
  sky.globalAlpha=.18+.76*rnd();disco(sky,x,j,.23+r*.66,i%4?'#b0d3ff':'#ffe5a6');
  if(r>.76&&x>W*.04&&x<W*.95)estrellas.push([x,j,rnd()*2+1.3,rnd()*TAU])
 }
 sky.globalAlpha=1;
 // Dos hileras de edificios con diferente escala y luminosidad.
 const ancho=H*(W<620?.30:.37);
 for(let i=0;i<2;i++){
  let h=ancho*(i?.81:1.075),w=h*16;
  cu.globalAlpha=i?1:.57;
  for(let x=-(i?.73:.34)*w;x<W;x+=w-.4)cu.drawImage(art.ciudad,x,y-h*.968,w,h);
 }
 cu.globalAlpha=1;
 cu.fillStyle=degradado(cu,0,y-ancho,0,y,0,'#33377900',.87,'#0a123425',1,'#06163acf');cu.fillRect(0,y-ancho,W,ancho);
 if(W>600)puente(cu,W*.786,y,H*1.32,H*.28);
 let luces=[];
 for(let i=0;i<W/3;i++){
  let x=rnd()*W, z=y-rnd()*4-1, l=rnd();
  disco(cu,x,z,.5+l*.7,i%5===0?'#8bc7ff':'#ffd47e');
  if(l>.81)luces.push([x,z,l])
 }
 const R=road;
 cu.fillStyle=degradado(cu,0,y,0,H,0,'#090b27',.08,'#f7c483',.13,'#5b6993',.19,'#192443',.54,'#293757',.74,'#0d193c',1,'#111736');
 cu.fillRect(0,y,W,R);
 for(let i=0;i<W*.9;i++){
  let x=rnd()*W,z=y+rnd()*R;
  cu.globalAlpha=rnd()*.21;cu.fillStyle=i%2?'#a3c6ea':'#132841';cu.fillRect(x,z,rnd()*16,.48);
 }
 cu.globalAlpha=1;
 for(let [x,z,l] of luces){
  halo(cu,x,z,8,6,'#ff9a2a',.48);
  halo(cu,x,y+R*.22,4+7*l,R*.75,'#ff962b',.2);
 }
 for(let i=-.3*H;i<W;i+=H*.368)linea(cu,i,H-R*.31,i+H*.174,H-R*.31,R*.078,'#d4dbedac');
 linea(cu,0,H-.8,W,H-.8,1.55,'#c39646');
 halo(cu,A,H-.8,W*.29,2.5,'#ffcf57',.91);
 return {sky:sky.canvas,cu:cu.canvas,estrellas,luces}
}
const pal=[['#ff8e12','#ffce54','#fffbdf'],['#a574ff','#e985ff','#ffe8ff'],['#3687fb','#56e5ff','#e2ffff'],['#ff6959','#ff907c','#fff9d9']];
function diseno(seed,estilo){
 const az=serie(seed),out=[];
 const n=seed%2?88:71;
 for(let i=0;i<n;i++){
  const ang=TAU*(i*.61803399+az()*.012),v=(.25+.8*sqrt(az()))*(i%4===0?.74:1),p=estilo===0&&i%5===0?3:estilo;
  out.push([cos(ang)*v,sin(ang)*v,az()*.53+.59,az()*6,p,az()])
 }
 return out
}
function explosion(c,g,x,y,r,t){
 if(t<-.42||t>2.2)return;
 const color=pal[g[3][4]];
 c.save();c.globalCompositeOperation='lighter';
 if(t<0){
  const k=1+t/.42,px=x+sin(PI*k)*r*.08,py=y+1.44*r*(1-k)**1.48;
  const gl=degradado(c,px,py,px,py+r*.51,0,'#fff2bbeb',1,'#ff9f2400');
  linea(c,px,py,px-2,py+r*.51,1.33,gl);disco(c,px,py,1.85,'#ffebb4');halo(c,px,py,7,7,'#ffa526',.85);
  c.restore();return
 }
 let fade=(1-paso(.3,1.95,t));
 halo(c,x,y,r*1.28,r*1.27,color[0],(.13+.21*Math.exp(-t*3.2))*fade);
 halo(c,x,y,r*.34,r*.34,color[1],.55*Math.exp(-t*6));
 c.lineCap='round';
 const amp=k=>1.13*(1-Math.exp(-k*2.25)),caida=k=>r*.19*k*k;
 const k=amp(t),dy=caida(t);
 for(let [vx,vy,vida,br,P,an] of g){
  let a=1-paso(vida*.56,vida*1.89,t);if(a<.006)continue;
  let px=x+r*vx*k,py=y+r*vy*k+dy;
  let h=t*(.40+.34*an), l1=max(0,t-h),m=amp(l1),s=1.05+.65*an;
  let antx=x+r*vx*m,anty=y+r*vy*m+caida(l1);
  const tonos=pal[P];let dest=a*(.71+.29*sin(23*t+br));
  for(let j=1;j<=4;j++){
   let q=l1+h*j*.25,xx=x+r*vx*amp(q),yy=y+r*vy*amp(q)+caida(q);
   c.globalAlpha=(.091+.155*j)*a*(.61+an*.34);linea(c,antx,anty,xx,yy,.43+s*j*.084,tonos[j===4?1:0]);
   if(j<4&&an>.47)disco(c,xx+sin(br*j)*.6,yy+sin(4*j+br)*.82,.71,tonos[2]);
   antx=xx;anty=yy
  }
  c.globalAlpha=dest*.32;disco(c,px,py,s*1.66,tonos[0]);c.globalAlpha=dest;disco(c,px,py,s*.73,tonos[2]);
  if(an>.91)brillo(c,px,py,2.83,.1,tonos[2]);
 }
 c.restore()
}
// La fecha del equipo no cambia el tema elegido por el panel.
function anioBolivia(fecha=Date.now()){
 const b=new Date(+fecha-14400000);
 return b.getUTCFullYear()+(b.getUTCMonth()===11?1:0)
}
// Días civiles hasta el festejo del 31 en Bolivia (UTC-4), no bloques de 24 horas.
function calendario(ts=Date.now()){
 const dia=new Date(Number(ts)-14400000).toISOString().slice(0,10);
 const previo=dia>='2026-12-28' && dia<'2026-12-31';
 const fiesta=dia==='2026-12-31';
 const activo=previo||fiesta||dia==='2027-01-01'||dia==='2027-01-02';
 const dias=previo?31-Number(dia.slice(-2)):0;
 const texto=previo?(dias===1?'Falta 1 día':'Faltan '+dias+' días')+' para el 31 de diciembre':activo?'¡Feliz Año Nuevo 2027!':'';
 return {dia,dias,activo,fiesta,texto}
}
const buscar=(f,m)=>new Promise((ok,no)=>{const i=new Image();i.onload=()=>ok(i);i.onerror=()=>no(new Error('Recurso ausente '+f));i.src=m?.[f]||new URL(f,dir).href});
const instancias=new WeakMap();
function montar(nodo,o={}){
 if(!nodo)throw Error('Falta el contenedor para la ruta');
 if(instancias.has(nodo))return instancias.get(nodo);
 const cv=doc.createElement('canvas'),c=cv.getContext('2d'),bt=doc.createElement('button');
 const media=matchMedia('(prefers-reduced-motion: reduce)');
 const calma=()=>media.matches||doc.documentElement.classList.contains('liviano');   // 🐢 una compu lenta: quieto
 const anio=2027;let fecha=calendario(o.fecha);
 cv.style.cssText='position:absolute;inset:0;width:100%;height:100%;pointer-events:none';
 cv.setAttribute('aria-hidden','true');cv.className='me27-cielo';
 bt.type='button';bt.className='me27-ano';bt.title=fecha.texto;
 function actualizarTexto(){
  bt.title=fecha.texto;
  bt.setAttribute('aria-label',fecha.texto+(fecha.fiesta?' · Abrir el saludo del equipo':' · Ver fuegos artificiales'));
 }
 actualizarTexto();
 bt.style.cssText='position:absolute;pointer-events:auto;cursor:pointer;padding:0;background:transparent;border:none;box-shadow:none;outline-offset:1px;border-radius:10px';
 if(o.interactivo===false)bt.hidden=true;
 let W,H,d,city,art,road,year,ax,floorY,tw,stop,twinkle,ro,io,muerto=false,pausa=false,enVista=true,manual=!!o.manual;
 let t=5.52,ini=-50,ultimo=0,raf=0,hover=false,limite,zone=false,stencil,anchoY,local;
 const colores=[0,1,2,0,3,0,1,2,3,0,1,2,0,3];
 const motivos=colores.map((k,i)=>diseno(3107+i*33,k));
 function ajustar(){
  if(!art||muerto)return;
  const w=nodo.clientWidth,h=nodo.clientHeight,px=min(2,max(1.1,devicePixelRatio||1));
  if(!w||!h||w===W&&h===H&&px===d)return;
  W=w;H=h;d=px;local=W<720;
  cv.width=round(w*d);cv.height=round(h*d);
  c.setTransform(d,0,0,d,0,0);c.imageSmoothingQuality='high';
  road=lim(H*.138,10,28);floorY=H-road;
  limite=typeof o.maximo==='function'?o.maximo():H*.62;
  ax=local?W*.535:W*.5;
  anchoY=min(local?W*.303:W*.142,(limite-road)*2.42,210);
  anchoY=max(48,anchoY);year=anchoY*380/1252;
  tw=min(local?W*.275:W*.119,(limite-road*.4)*1.94,188);
  stop=ax-anchoY/2-tw*.56-4;
  city=ambiente(W,H,d,road,art,ax);
  // Los destellos siguen el contorno de los números renderizados en 3D.
  stencil=capa(anchoY,year,d);
  const cap=max(35,year*1.5);
  Object.assign(bt.style,{left:ax-anchoY*.55+'px',top:max(0,floorY-cap)+'px',width:anchoY*1.1+'px',height:cap+4+'px'});
  dibuja()
 }
 
 function cuenta(){
  const n=fecha.dias,img=art.dias[n-1];
  const w=anchoY*(n===1?.90:1),h=Math.min(year,w*img.naturalHeight/img.naturalWidth);
  const y=floorY-h-2, x=ax-w/2, fs=lim(anchoY*.078,10,16);
  halo(c,ax,y+h*.38,w*.88,h*1.7,'#040923',.98);
  halo(c,ax,y+h*.43,w*.77,h*1.52,'#ffb132',.26);
  c.save();
  c.translate(ax,y-5-fs*.78);
  const str=n===1?'FALTA':'FALTAN';
  c.font='850 '+fs+'px Inter,Arial,sans-serif';
  c.textAlign='center';c.textBaseline='middle';c.letterSpacing=fs*.142+'px';
  const l=c.measureText(str).width/2+fs*.86, b=fs*.78;
  for (const i of [-1,1]){
   c.save();c.scale(i,1);c.beginPath();
   c.moveTo(l-3,-b*.59);c.lineTo(l+b*1.26,-b*.59);c.lineTo(l+b*.87,b*.24);c.lineTo(l+b*1.26,b*1.17);c.lineTo(l-3,b*1.17);c.closePath();
   c.fillStyle='#ae112e';c.fill();c.restore();
   brillo(c,i*(l+b*1.92),0,b*.44,0,'#ffdd82')
  }
  c.shadowColor='#140931ad';c.shadowBlur=5;c.shadowOffsetY=2;
  c.fillStyle=degradado(c,0,-b,0,b,0,'#ff675d',.18,'#e52f3d',1,'#b6102a');
  c.beginPath();c.roundRect(-l,-b,l*2,b*2,b*.36);c.fill();c.shadowBlur=0;c.shadowOffsetY=0;
  c.strokeStyle='#ffce88';c.lineWidth=.85;c.stroke();
  c.fillStyle='#fffef9';c.fillText(str,fs*.07,.8);
  c.restore();
  c.save();c.shadowColor='#110720';c.shadowBlur=7;c.shadowOffsetY=3;
  c.drawImage(img,x,y,w,h);c.restore();
  const ph=mod(t+1.68,4.3);
  if(ph<1.3){
   const off=(ph-.15)*w,s=stencil;
   s.clearRect(0,0,anchoY,year);s.globalCompositeOperation='source-over';s.drawImage(img,0,0,w,h);
   s.globalCompositeOperation='source-in';s.fillStyle=degradado(s,off-h*.62,0,off+h*.46,h*.58,0,'#fff0',.4,'#fff1',.55,'#fffb',.64,'#fff4',1,'#fff0');s.fillRect(0,0,w,h);
   c.drawImage(s.canvas,x,y,anchoY,year);
  }
  for(const [dx,dy,k] of [[.09,.28,0],[.82,.31,1.3],[.45,.74,3.3]]){
   const v=(.5+.5*sin(2.8*t+k))**7;
   brillo(c,x+w*dx,y+h*dy,h*.21*v,.12,'#fffff2');
  }
  halo(c,ax,floorY+1,w*.78,4,'#ffc54a',.52);
  const ty=floorY+road*.46,sz=lim(road*.475,8.8,12.75);
  c.save();c.font='850 '+sz+'px Inter,Arial,sans-serif';c.textAlign='center';c.textBaseline='middle';c.letterSpacing=sz*.115+'px';
  const leyenda='PARA EL 31',len=c.measureText(leyenda).width/2+sz;
  c.fillStyle=degradado(c,ax-len*1.45,0,ax+len*1.45,0,0,'#06123000',.18,'#07122efc',.82,'#07122efc',1,'#06123000');
  c.fillRect(ax-len*1.45,floorY+1,len*2.9,road-3);
  c.fillStyle='#fff7df';c.fillText(leyenda,ax,ty+1);
  for(const j of [-1,1])disco(c,ax+j*len,ty,1.7,'#ffdc7b');
  c.restore()
 }
 function titulo(m){
  if(fecha.dias){cuenta();return}
 
  const brio=m>=3&&m<4.66?(1-paso(3.02,4.66,m)):0;
  const salto=brio*.21*Math.sin(min(1,(m-3)*1.6)*PI);
  let h=year,w=anchoY,y=floorY-h-2,x=ax-w/2;
  let alfa=limite<54||w<77?0:1;
  if(hover&&!(pausa||calma()))halo(c,ax,y+h*.5,w*.84,h*1.8,'#ffb93e',.28);
  halo(c,ax,y+h*.67,w*.888,h*1.27,'#080d32',.83);
  halo(c,ax,y+h*.21,w*.78,h*1.47,'#ffaf52',.23+brio*.22);
  const tam=lim(w*.067,8,13);
  if(alfa){
   c.save();c.textBaseline='middle';c.textAlign='center';c.font='800 '+tam+'px Inter,Arial,sans-serif';
   let text=(local&&w<104?'FELIZ AÑO':'FELIZ AÑO NUEVO');
   c.letterSpacing=tam*.155+'px';
   const len=c.measureText(text).width/2;
   const gy=y-tam*.99;
   c.shadowBlur=4;c.shadowColor='#030621';c.fillStyle='#fff5cf';c.fillText(text,ax,gy);
   for(let z of [-1,1]){
    let cx=ax+z*(len+tam);
    brillo(c,cx,gy,tam*.41,0,'#ffde85');
    if(!local)linea(c,cx+z*7,gy,cx+z*27,gy,1,'#ffd06e');
   }
   c.restore()
  }
  c.save();c.translate(ax,y+h*.56);c.scale(1+salto,1+salto);c.translate(-ax,-y-h*.56);
  {
   c.save();c.shadowBlur=8;c.shadowColor='#020315';c.shadowOffsetY=3;c.drawImage(art.oro,x,y,w,h);c.restore();
   let ph=mod(t+1.68,4.3);
   if(ph<1.3){
    const off=(ph-.15)*w;
    const s=stencil;
    s.clearRect(0,0,w,h);s.globalCompositeOperation='source-over';s.drawImage(art.oro,0,0,w,h);
    s.globalCompositeOperation='source-in';s.fillStyle=degradado(s,off-h*.62,0,off+h*.46,h*.58,0,'#fff0',.4,'#fff1',.55,'#fffa',.64,'#fff4',1,'#fff0');s.fillRect(0,0,w,h);
    c.drawImage(s.canvas,x,y,w,h)
   }
   for(const [dx,dy,shift] of [[.045,.155,0],[.379,.068,2.5],[.935,.05,5.6],[.715,.845,1.1]]){
    let V=(.5+.5*sin(t*3.14+shift))**6;
    brillo(c,x+w*dx,y+h*dy,h*.24*V,.14,'#fffde5');
    halo(c,x+w*dx,y+h*dy,h*.37,h*.31,'#fffed5',.69*V)
   }
  }
  c.restore();
  c.save();c.translate(ax,floorY+1);c.scale(1,-.202);c.globalAlpha=.154;
  c.drawImage(art.oro,-w/2,-h,w,h);
  c.restore();
  halo(c,ax,floorY+2,w*.73,4,'#ffc54a',.68);
 }
 function dibuja(){
  if(!art||!W||muerto)return;
  const m=t-ini;
  c.drawImage(city.sky,0,0,W,H);
  for(let [x,y,r,s] of city.estrellas){
   c.globalAlpha=.24+.74*(.5+.5*sin(t*2.245+s))**2;
   brillo(c,x,y,r,.06,'#fffadf')
  }
  c.globalAlpha=1;
  const f=mod(t-4.84,7);
  // Las explosiones comparten el espacio libre entre la marca y los controles.
  const p=local?[[.25,.55,.256,.1],[.78,.52,.3,-.13],[.13,.6,.18,.7],[.695,.53,.214,1.45],[.31,.61,.24,2.38],[.81,.59,.2,3.42],[.32,.51,.21,4.73],[.74,.58,.296,5.22]]:
   [[.39,.392,.415,0],[.605,.36,.386,.14],[.195,.587,.188,.34],[.726,.57,.238,-.17],[.877,.669,.164,1.12],[.536,.346,.36,1.91],[.289,.554,.23,2.54],[.651,.45,.292,2.97],[.424,.381,.328,3.62],[.123,.619,.25,4.33],[.57,.356,.315,4.86],[.826,.563,.232,5.37]];
  for(let i=0;i<p.length;i++){
   const [x,y,r,s]=p[i];let age=mod(f-s+.45,7)-.45;
   if(age<=2.15)explosion(c,motivos[i],W*x,H*y,H*r,age)
  }
  if(m>=2.57&&m<=7.2){
   for(let i=0;i<10;i++){
    const x=.5+(i%2?-1:1)*(.098+.063*floor(i/2));
    explosion(c,motivos[(i+3)%14],x*W,H*(.29+.29*(i%3)/2),H*(.31+.12*(i%2)),m-3-i*.188)
   }
  }
  c.drawImage(city.cu,0,0,W,H);
  for(let [x,y,l] of city.luces){brillo(c,x,y,1.45+1.22*sin(l*195+t*2.69),.07,'#fff7c4')}
  titulo(m);
  const v=posicion(t,W,tw,stop);
  camion(c,art,v.x,H-road*.24,tw,t,v.avance,false,v.freno);
 }
 function tick(now){
  raf=0;if(muerto||pausa||!enVista||manual||doc.hidden||calma())return;
  if(!ultimo||now-ultimo>=1000/30-1){
   if(ultimo)t+=min(.12,(now-ultimo)/1000);
   ultimo=now;dibuja()
  }
  raf=requestAnimationFrame(tick)
 }
 function estado(){
  cancelAnimationFrame(raf);ultimo=0;
  if(calma()){t=5.52;ini=-60;dibuja()}
  if(!muerto&&!pausa&&!manual&&enVista&&!calma()&&!doc.hidden)raf=requestAnimationFrame(tick)
 }
 function celebrar(){
  if(calma()||pausa||manual){dibuja();return}
  if(t-ini>4.2){ini=t-3;dibuja()}
 }
 function cerrar(){
  if(muerto)return;muerto=true;cancelAnimationFrame(raf);io?.disconnect();ro?.disconnect();
  doc.removeEventListener('visibilitychange',estado);media.removeEventListener?.('change',estado);
  window.removeEventListener('resize',ajustar);cv.remove();bt.remove();instancias.delete(nodo);
  art=city=stencil=null
 }
 function fechar(ts){
  const nueva=calendario(ts);
  if(nueva.dia!==fecha.dia){fecha=nueva;actualizarTexto();dibuja()}
  return {...fecha}
 }
 const api={fechar,celebrar,cerrar,pausar(pa=true){pausa=!!pa;estado()},mostrar(s,fest=-50){manual=true;estado();t=s;ini=fest;dibuja()},reanudar(){manual=false;estado()},ajustar,
   get tiempo(){return t},get parada(){return posicion(t,W,tw,stop)},get lienzo(){return cv}};
 const recursos=o.recursos;
 api.listo=Promise.all([buscar('ciudad.webp',recursos),buscar('camion.webp',recursos),buscar('2027.webp',recursos),...['1.webp','2.webp','3.webp'].map(a=>buscar(a,recursos))]).then(([ciudad,camion,oro,...dias])=>{
   if(muerto)return;
   art={ciudad,camion,oro,dias};nodo.append(cv,bt);ajustar();
   bt.onclick=()=>{celebrar();o.alTocar?.({...fecha})};bt.onpointerenter=()=>{hover=true};bt.onpointerleave=()=>{hover=false};
   if(typeof ResizeObserver==='function'){ro=new ResizeObserver(ajustar);ro.observe(nodo)}
   if(typeof IntersectionObserver==='function'){io=new IntersectionObserver(([entry])=>{enVista=entry.isIntersecting;estado()});io.observe(nodo)}
   media.addEventListener?.('change',estado);doc.addEventListener('liviano',estado);doc.addEventListener('visibilitychange',estado);
   window.addEventListener('resize',ajustar);estado();return api
 }).catch(e=>{cerrar();throw e});
 instancias.set(nodo,api);return api
}
global.RutaME2027={montar,anioBolivia,calendario,diseno,explosion};
})(window);
