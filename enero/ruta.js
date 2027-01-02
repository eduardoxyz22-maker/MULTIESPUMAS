/* MULTIESPUMAS · ENERO · «Vuelta a ruta» (diseño de Jarvis, 02/01/2027, Drive «27 · Enero · Vuelta a ruta»): Santa Cruz al amanecer, con la catedral,
   las palmeras y los edificios, y el camión de la marca que entra por la derecha, frena en el medio y sigue (14 s). Solo dibuja: sin clics, sin red
   y sin datos del panel. `EneroRuta.montar(header)` pone una capa detrás de la barra de arriba; si la imagen del camión no carga, se saca sola y queda
   la calle de siempre. Se detiene con la pestaña escondida, el encabezado chico o «Sin movimiento» (Aa Lectura, `html.np-quieto`).
   🐢 (02/01, dueño, con su compu: «está estático todo arriba») En una compu lenta (`html.liviano`) o con las animaciones del sistema apagadas, la ciudad
   se pinta UNA vez y el camión va en un lienzo chico aparte que mueve la placa de video (`ligero`): anda igual y no cuesta casi nada.
   El camión es el MISMO archivo de Año Nuevo (`ano2027/arte/camion.webp`). Cambiar este archivo = subir `ENERO_V` en pedidos.html. */
(function(global){
'use strict';
const doc=document;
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

// Enero · Santa Cruz. Las capas inmóviles se rasterizan al cambiar el tamaño.
function rect(c,x,y,w,h,color){c.fillStyle=color;c.fillRect(x,y,w,h)}
function forma(c,fill,...pts){
 c.beginPath();c.moveTo(pts[0],pts[1]);for(let i=2;i<pts.length;i+=2)c.lineTo(pts[i],pts[i+1]);c.closePath();c.fillStyle=fill;c.fill()
}
function cielo(c,W){
 const r=serie(8434),sx=W*.631;
 rect(c,0,0,W,176,degradado(c,0,0,0,153,0,'#043451',.27,'#096080',.43,'#389fc1',.56,'#97d9d9',.725,'#ffdd99',.84,'#ffae76',1,'#f48465'));
 halo(c,sx,118,W*.49,101,'#ffbe73',.77);
 halo(c,sx,104,155,64,'#ffae52',.83);
 for(let i=0;i<30;i++){
   let x=W*r(),y=75+43*r(),s=25+r()*114;
   halo(c,x,y,s,2.2+r()*4,'#fff2ce',.11+r()*.29)
 }
 disco(c,sx,108,23,'#fffbd5');halo(c,sx,106,71,47,'#fff899',.69);disco(c,sx,108,22.4,'#fffde4');
 for(let i=0;i<3;i++){
   c.beginPath();c.moveTo(0,160);let h=0;
   for(let x=0;x<=W+3;x+=2){h=.92*h+1.7*(r()-.49);c.lineTo(x,119+i*8+4*sin(x*.018+i*2)+2*cos(x*.053)+h)}
   c.lineTo(W+3,160);c.fillStyle=['#ce906b76','#a7867480','#778894a8'][i];c.fill()
 }
 for(let x=0;x<W;){
   let w=6+r()*13,h=9+28*pow(r(),2)*(.32+.68*lim(abs(sx-x)/90)),y=143-h;
   rect(c,x,y,w,152-y,'#34658159');rect(c,x+w*.3,y-2,w*.4,3,'#34658144');
   rect(c,x+(x<sx?w*.72:0),y,w*.28,h,'#ffd29c79');
   x+=w-1
 }
}
function nube(c,x,y,s){
 c.save(); c.translate(x,y); c.scale(s,s);
 c.beginPath();c.moveTo(-57,0);c.bezierCurveTo(-28,-1,-31,-5,-21,-4);c.bezierCurveTo(-9,-15,-4,-6,4,-9);c.bezierCurveTo(15,-18,23,-9,29,-6);c.quadraticCurveTo(46,-5,65,0);c.closePath();
 c.fillStyle=degradado(c,0,-13,0,0,0,'#fff9da19',1,'#ffdeb39c');c.fill();
 linea(c,-36,0,64,0,.75,'#fff9d284');c.restore()
}
function torre(c,x,h,w,k,r,sun){
 const y=151-h,p=w*.28,side=x<sun?x+w-p:x,main=x<sun?x:x+p;
 const tonos=[['#3d7891','#174661','#ffd490','#6cbdc4'],['#70b7c0','#205671','#ffeab6','#a4d7cf'],['#467488','#153e58','#eab28e','#ffdcad'],['#75adb2','#14526a','#f7ad79','#83c9d6']][k];
 rect(c,x,y,w,h,degradado(c,0,y,0,151,0,tonos[0],1,tonos[1]));
 rect(c,side,y,p,h,degradado(c,0,y,0,150,0,tonos[2],1,'#8e6267'));
 if(h>34){
   rect(c,x+w*.18,y-4,w*.55,4,tonos[1]);rect(c,x+w*.18,y-4,w*.55,1,tonos[2]);
   if(k===1||k===3)linea(c,x+w*.5,y-3,x+w*.5,y-10,.7,'#436174');
 }
 for(let Y=y+3;Y<149;Y+=k===0?4:5){
   if(k===0||k===3){
     rect(c,main,Y,w-p,1.8,'#113b58ae');rect(c,side,Y,p,1.55,'#91555f8c');
     if(r()<.65)rect(c,main+r()*w*.35,Y,w*.15,1.2,'#aadce0b0');
   }else{
     for(let X=main+1;X<main+w-p-1.5;X+=3.4)rect(c,X,Y,1.9,2.5,r()<.12?'#ffe6abce':'#143c59a8');
     rect(c,side+1,Y,p-2,2,'#a7786199')
   }
 }
 if(k===1||k===3)for(let j=0;j<3;j++)rect(c,main+(w-p)*j/3,y,1.05,h,'#effffb78');
 rect(c,x,y,w,1.25,'#ffe6bd');
}
function basilica(c,x,k){
 c.save();c.translate(x,152);c.scale(k,k);
 const rojo='#b75638',sombra='#633d46',luz='#ffcb84',crema='#fff1c6';
 function arco(x,y,w,h,f){rect(c,x-w,y-h,w*2,h,f);disco(c,x,y-h,w,f)}
 rect(c,-26,-24,52,24,rojo);
 forma(c,sombra,-18,-24,0,-35,18,-24);
 forma(c,'#da7851',-15,-24,0,-33,15,-24);
 for(const d of [-1,1]){
   c.save();c.translate(d*21,0);rect(c,-7,-47,14,47,'#dd7550');
   rect(c,-7,-47,4,47,'#954347');
   for(let y of [-21,-34,-46]){
     rect(c,-8,y,16,2.4,luz);rect(c,-8,y+2.2,16,1,sombra);
     arco(0,y+11,2.7,5.5,crema);arco(.3,y+11,1.85,5,sombra)
   }
   for(let a of [-5.4,4.4])rect(c,a,-44,1.2,42,luz);
   arco(0,0,3.8,12,luz);arco(0,0,2.6,11,sombra);
   disco(c,0,-48,5.5,'#234557');disco(c,1.2,-48,4.5,'#47847c');
   rect(c,-6,-48,12,2,luz);linea(c,0,-53,0,-60,1.1,sombra);linea(c,-2,-57,2,-57,1,sombra);
   c.restore()
 }
 linea(c,-15,-24,0,-34,2,luz);linea(c,0,-34,15,-24,2,luz);
 linea(c,0,-33,0,-40,1,sombra);linea(c,-2,-38,2,-38,1,sombra);
 disco(c,0,-27,2.7,crema);disco(c,0,-27,1.65,sombra);
 rect(c,-15,-23,30,1.8,luz);rect(c,-15,-17,30,2,luz);
 for(let a of [-9,0,9]){arco(a,-1,4,9,luz);arco(a,-1,2.85,8.5,sombra);arco(a,-17,2,2,sombra)}
 c.restore()
}
function palmera(c,x,y,s,dir=1){
 c.save();c.translate(x,y);c.scale(s*dir,s);
 const verde='#073843';
 forma(c,'#643f38',-2,2,2,2,4,-24,1,-42,-.8,-42,.6,-24);
 linea(c,2.4,-4,3.6,-25,.8,'#edb979');
 c.translate(0,-41);
 for(const [a,b,l,col] of [[-21,2,14,'#2a7564'],[12,-7,14,'#4b8359'],[-12,-10,9,'#155a4c'],[22,-1,12,verde],[-15,11,10,verde],[13,12,10,'#114b45'],[5,16,8,'#206456'],[-4,14,8,verde]]){
   c.beginPath();c.moveTo(0,0);c.quadraticCurveTo(a*.64,-l,a,b);c.quadraticCurveTo(a*.56,-l+6,0,0);c.fillStyle=col;c.fill();
   for(let i=2;i<12;i++){let t=i/12,X=a*(t*t+1.2*t*(1-t)),Y=-2*t*(1-t)*l+b*t*t;let fy=5*sin(t*PI);
     forma(c,col,X,Y-.3,X+1.5,Y+.6,X+(a<0?-1:1)*2.4,Y+fy)}
 }
 c.restore()
}
function jardin(c,W){
 const r=serie(37890),mov=W<690,sun=W*.631;
 for(let x=-4;x<W;){
   const w=10+r()*25,low=lim(abs(sun-x)/140,.24,1);
   torre(c,x,11+low*(4+19*r()),w,floor(4*r()),r,sun);x+=w+r()*6
 }
 const grupos=mov?[[.87,1],[.035,.5]]:[[.14,.96],[.22,.62],[.413,.49],[.757,.61],[.862,1.07],[.94,.52]];
 for(let [e,s] of grupos){
   for(const [i,h,w,k] of [[-26,48,18,2],[-16,42,12,0],[4,59,22,1],[24,39,16,2],[35,49,13,0]]){
     torre(c,W*e+(i-w/2)*s,h*s,w*s,k,r,sun)
   }
 }
 const iglesia=mov?.187:.321;
 basilica(c,W*iglesia,mov?.86:1.08);
 for(let i=0;i<2;i++){
   for(let x=0;x<W;x+=7+r()*8){
     if(abs(x-W*iglesia)<18)continue;
     const y=149+i*4-r()*7,rad=4+r()*7,flower=r()>.86;
     for(let j=0;j<10;j++){
       const X=x+r()*rad*1.8-rad,Y=y+r()*rad-rad*.5;
       const tint=flower?['#ffaf87','#e97364','#9d4b4f']:i?['#50937b','#17635a','#073c42']:['#a2b865','#498955','#0a5552'];
       disco(c,X,Y,rad*(.28+r()*.42),tint[Y<y-1?0:Y<y+1?1:2])
     }
   }
 }
 const hojas=mov?[[.018,.93],[.087,.74],[.295,.57],[.764,.55],[.986,1.01]]:[[.019,1.35],[.051,.9],[.102,.64],[.183,.81],[.27,.73],[.286,.93],[.358,.87],[.385,.56],[.474,.6],[.58,.46],[.693,.74],[.71,1.05],[.796,.72],[.912,.96],[.954,.72],[.98,1.25]];
 for(const [e,s] of hojas)palmera(c,W*e,155,s,e<.5?1:-1);
 rect(c,0,151,W,7,'#174857');rect(c,0,151,W,1.5,'#f8ce96');rect(c,0,154,W,1.7,'#69908c');
 for(let x=0;x<W;x+=23)rect(c,x,154,12,1.7,'#bdcec0');
 rect(c,0,157,W,19,degradado(c,0,157,0,176,0,'#132c43',.67,'#40576a',1,'#152c40'));
 rect(c,0,159,W,.9,'#ffcc76');halo(c,sun,163,W*.138,7,'#ffbd74',.32);
 for(let x=-5;x<W;x+=48)forma(c,'#e6f3edcd',x,170,x+24,170,x+23,171.6,x-1,171.6);
 rect(c,0,175,W,1,'#6c898f')
}

function montar(h,op={}){
 const calle=h&&h.querySelector('.h-ruta'),barra=h&&h.querySelector('.header-in');
 if(!calle||!barra||h.querySelector('.ene-capa'))return null;
 const sky=doc.createElement('div'),canvas=doc.createElement('canvas'),img=new Image();
 sky.className='ene-capa no-print';sky.setAttribute('aria-hidden','true');sky.append(canvas);h.insertBefore(sky,barra);
 const c=canvas.getContext('2d',{alpha:false}),pref=matchMedia('(prefers-reduced-motion:reduce)');
 const calma=()=>pref.matches||doc.documentElement.classList.contains('liviano');
 const quieto=()=>doc.documentElement.classList.contains('np-quieto');
 const movil=doc.createElement('canvas'),mc=movil.getContext('2d');movil.className='ene-camion';movil.hidden=true;sky.append(movil);
 let viaje=null,rueda10=0,ultimoCuadro=-1;
 const H=176;let W=0,f=1,back,front,t=5.52,visible=true,pausa=false,fin=false,loaded=false,raf=0,last=0,ro,io,ob;
 const puede=()=>!fin&&!pausa&&loaded&&visible&&!doc.hidden&&!sky.hidden&&!quieto();
 const anda=()=>puede()&&!calma();
 function ajustar(){
  if(fin)return;
  const alto=calle.offsetTop+calle.offsetHeight,w=h.clientWidth;
  sky.hidden=calle.offsetHeight<48;
  if(sky.hidden||!w||!alto){return}
  sky.style.height=alto+'px';
  const nw=w*H/alto,nf=Math.min(2.5,Math.max(global.devicePixelRatio||1,1.25))*alto/H;
  if(back&&Math.abs(nw-W)<.5&&Math.abs(nf-f)<.005){arrancar();return}
  W=nw;f=nf;canvas.width=Math.round(W*f);canvas.height=Math.round(H*f);
  back=capa(W,H,f);front=capa(W,H,f);cielo(back,W);jardin(front,W);soltar();pintar();arrancar()
 }
 function pintar(){
  if(!W||fin)return;
  c.setTransform(1,0,0,1,0,0);c.drawImage(back.canvas,0,0);c.setTransform(f,0,0,f,0,0);
  const phase=TAU*t/14;
  for(let [x,y,k] of [[.07,88,.81],[.246,86,.53],[.412,91,1.1],[.568,103,.71],[.695,90,.86],[.91,85,1.22]])nube(c,x*W+11*sin(phase+x),y,k*lim(W/996,.53,1));
  for(let [x,y,k] of [[-21,3,.71],[-9,0,.86],[1,-6,1],[14,-10,.72],[24,-6,.58]]){
   const px=.548*W+x+sin(phase-.8)*23,py=87+y+2*sin(phase*2+x),a=2.4+2.5*sin(phase*18+x);
   c.beginPath();c.moveTo(px-5*k,py-a*k);c.quadraticCurveTo(px-2*k,py-3*k,px,py);c.quadraticCurveTo(px+2*k,py-3*k,px+5*k,py-a*k);c.lineWidth=1.25*k;c.strokeStyle='#154158';c.stroke()
  }
  c.setTransform(1,0,0,1,0,0);c.drawImage(front.canvas,0,0);
  c.setTransform(f,0,0,f,0,0);c.imageSmoothingQuality='high';
  const tw=min(W*.335,174),v=posicion(t,W,tw,W/2);
  if(loaded&&!viaje)camion(c,{camion:img},v.x,H-8,tw,t,v.avance,false,v.freno)
 }
 function tick(now){
  raf=0;if(!anda()){last=0;return}
  if(!last||now-last>=1000/33){t=mod(t+(last?Math.min(140,now-last)/1000:0),14);last=now;pintar()}
  raf=requestAnimationFrame(tick)
 }
 function arrancar(){if(anda()){if(viaje)soltar();if(!raf)raf=requestAnimationFrame(tick)}else if(puede()&&calma())ligero();else if(viaje)soltar()}
 /* 🐢 el camión solo, en su lienzo: la posición la lleva la animación del navegador; acá solo giran las ruedas (10 veces por segundo, y nada parado) */
 function soltar(){if(!viaje)return;t=mod((viaje.currentTime||0)/1000,14);viaje.cancel();viaje=null;clearInterval(rueda10);movil.hidden=true;ultimoCuadro=-1}
 function ligero(){
  if(viaje||!W||typeof movil.animate!=='function')return;
  const k=sky.clientHeight/H,tw=min(W*.335,174),aw=tw*2.3,ah=tw*.62,px=x=>((x-aw*.62)*k).toFixed(1)+'px';
  movil.width=Math.round(aw*f);movil.height=Math.round(ah*f);movil.style.width=aw*k+'px';movil.style.height=ah*k+'px';movil.style.top=((H-ah)*k)+'px';movil.hidden=false;
  const X=s=>px(posicion(s,W,tw,W/2).x),E='cubic-bezier(.42,0,.58,1)';
  viaje=movil.animate([{transform:'translate3d('+px(W+tw*.62)+',0,0)',easing:E},{transform:'translate3d('+X(5)+',0,0)',offset:.3},{transform:'translate3d('+X(5)+',0,0)',offset:.62,easing:E},{transform:'translate3d('+px(-tw*.62)+',0,0)'}],{duration:14000,iterations:Infinity});
  viaje.currentTime=t*1000;
  const girar=()=>{if(!viaje)return;const s=mod((viaje.currentTime||0)/1000,14),v=posicion(s,W,tw,W/2),n=floor(48*v.avance)+(v.freno>.5?.5:0);if(n===ultimoCuadro)return;ultimoCuadro=n;
   mc.setTransform(1,0,0,1,0,0);mc.clearRect(0,0,movil.width,movil.height);mc.setTransform(f,0,0,f,0,0);mc.imageSmoothingQuality='high';camion(mc,{camion:img},aw*.62,ah-8,tw,s,v.avance,false,v.freno)};
  girar();rueda10=setInterval(girar,100);pintar()
 }
 function estado(){last=0;arrancar();if(loaded&&!fin&&!raf&&!viaje){if(quieto())t=5.52;pintar()}}
 function cerrar(){
  if(fin)return;soltar();fin=true;cancelAnimationFrame(raf);ob&&ob.disconnect();ro&&ro.disconnect();io&&io.disconnect();
  doc.removeEventListener('visibilitychange',estado);doc.removeEventListener('liviano',estado);pref.removeEventListener&&pref.removeEventListener('change',estado);
  sky.remove();h.classList.remove('ene-ok');back=front=null
 }
 const listo=new Promise(si=>{
  img.onload=()=>{
   if(fin)return si(false);
   loaded=true;h.classList.add('ene-ok');ajustar();
   if(global.ResizeObserver){ro=new ResizeObserver(ajustar);[h,calle,barra].forEach(x=>ro.observe(x))}
   if(global.IntersectionObserver){io=new IntersectionObserver(([e])=>{visible=e.isIntersecting;estado()});io.observe(h)}
   ob=new MutationObserver(estado);ob.observe(doc.documentElement,{attributes:true,attributeFilter:['class']});
   doc.addEventListener('visibilitychange',estado);doc.addEventListener('liviano',estado);pref.addEventListener&&pref.addEventListener('change',estado);
   estado();si(true)
  };
  img.onerror=()=>{cerrar();si(false)};
  img.src=op.camion||'ano2027/arte/camion.webp'
 });
 return {listo,cerrar,ajustar,pausar(p=true){pausa=!!p;estado()},mostrar(s){pausa=true;soltar();t=s;pintar()},get tiempo(){return viaje?mod((viaje.currentTime||0)/1000,14):t},get ligero(){return !!viaje},get lienzo(){return canvas}}
}
global.EneroRuta={montar};
})(window);
