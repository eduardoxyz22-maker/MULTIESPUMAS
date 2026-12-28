/* Festejo 31/12/2026. No lee el vendedor seleccionado ni persiste el nombre. */
(function(w){
'use strict';
const dir=new URL('arte/',document.currentScript?.src||location.href),memoria=new Set();
function crear(opts={}){
 const doc=document, dialog=doc.createElement('dialog'),datos=opts.recursos||{};
 const rm=matchMedia('(prefers-reduced-motion: reduce)');
 dialog.id='me31';dialog.lang='es-BO';dialog.setAttribute('aria-labelledby','c31-titulo');
 dialog.innerHTML=`<div class="c31-pliego">
  <div class="c31-arte" aria-hidden="true"><canvas></canvas></div>
  <div class="c31-carta">
    <div class="c31-marca">Equipo MULTIESPUMAS</div>
    <h2 id="c31-titulo">¡Feliz Año Nuevo, <em></em></h2>
    <p>Cuando pensamos en este año, nos acordamos de las veces que alguien dijo «yo te ayudo» y entre todos sacamos adelante un pedido. Gracias por ser parte de eso.</p>
    <p>Que en 2027 tengas salud, muchos motivos para reír y más tiempo con la gente que querés.</p>
    <div class="c31-abajo">
     <div class="c31-firma">Con cariño,<b>Logística y Comercial</b></div>
     <button type="button" class="c31-ok" autofocus>Volver al panel <svg width="16" height="16" viewBox="0 0 18 18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M2 9h14M10 3l6 6-6 6"/></svg></button>
    </div>
  </div>
  <button type="button" class="c31-x" aria-label="Cerrar felicitación">×</button>
 </div>`;
 doc.body.append(dialog);
 const cv=dialog.querySelector('canvas'),c=cv.getContext('2d'),nombre=dialog.querySelector('em');
 let t=0,ultimo=0,raf=0,pausa=false,persona=null,fin=false,clave='';
 const arte=file=>{const img=new Image();img.src=datos[file]||new URL(file,dir).href;return img};
 const bloki=arte('bloki-secuencia.webp'),oro=arte('2027.webp');
 const fuegos=[0,1,2,0,1].map((j,i)=>w.RutaME2027.diseno(559+i*331,j));
 const listo=Promise.allSettled([bloki.decode(),oro.decode()]).then(()=>dibujar(t));
 function dibujar(s){
  if(!dialog.open||fin)return;
  const W=cv.clientWidth,H=cv.clientHeight;if(!W||!H)return;
  const ratio=Math.min(devicePixelRatio||1,2);
  if(cv.width!==Math.round(W*ratio)||cv.height!==Math.round(H*ratio)){
   cv.width=Math.round(W*ratio);cv.height=Math.round(H*ratio);
  }
  c.setTransform(ratio,0,0,ratio,0,0);c.clearRect(0,0,W,H);
  const mini=W>H*1.24, B=mini?Math.min(H*.93,W*.43):Math.min(W*.78,H*.57),x=mini?W*.236:W*.505,y=mini?H*.99:H*.91;
  const {sin,cos,PI}=Math;
  for(let i=0;i<116;i++){
   c.globalAlpha=.6+.38*sin(i*8.1+s*2.55);c.fillStyle=i%3?'#fbe2ab':'#d0eaff';
   c.beginPath();c.arc((i*113.19)%W,((i*i*.711+61.17*i)%H)*.98,.56+i%5*.13,0,2*PI);c.fill()
  }
  c.globalAlpha=1;
  const mapa=mini?[[.42,.28,.35,0],[.10,.24,.27,.31],[.86,.43,.31,1.2],[.58,.7,.26,2.1],[.26,.21,.21,2.9]]:[[.18,.40,.36,.12],[.83,.35,.37,.30],[.88,.62,.30,1.2],[.2,.18,.33,2.5],[.58,.37,.43,3.3]];
  mapa.forEach(([xx,yy,r,d],i)=>w.RutaME2027.explosion(c,fuegos[i],W*xx,H*yy,r*Math.min(W,H),(s+5.6-d)%5-.41));
  for(let i=0;i<36;i++){
   const z=.42+(i%6)/9,tt=s*(.62+z*.49)+i*13.378;
   c.save();c.translate(W*((.72+i*.38196)%1)+11*sin(tt*2.27),H*(tt%6.27)/6.27);
   c.rotate(tt*2.5);c.scale(.48+z,.83+z*.2);c.globalAlpha=.39+.48*Math.abs(cos(tt*2));
   c.fillStyle=['#ffc843','#fff6cf','#49ecdf','#cd9cff'][i%4];c.fillRect(-2,-3,3.2*cos(tt*3),6.9);c.restore()
  }
  const ox=mini?W*.681:W*.5,ow=mini?W*.432:W*.773,oh=ow*.3035,oy=mini?H*.50-oh*.31:H*.125;
  c.save();c.textAlign='center';c.textBaseline='middle';c.letterSpacing=(mini?1.5:2.5)+'px';
  c.fillStyle='#fff0c2';c.font='820 '+(mini?10.5:14)+'px Inter,Arial,sans-serif';
  c.shadowColor='#070930';c.shadowBlur=7;c.fillText('✦  BIENVENIDO  ✦',ox,oy-(mini?13:18),ow*1.03);
  if(oro.naturalWidth){c.shadowOffsetY=5;c.drawImage(oro,ox-ow*.5,oy,ow,oh)}
  else{c.font='900 '+oh+'px Arial';c.fillText('2027',ox,oy+oh/2)}
  c.restore();
  const ray=(s%4.8)/1.8;
  if(ray<1){
   c.save();c.translate(ox-ow*.41+ow*.82*ray,oy+oh*.20);c.scale(1.35,1.6);
   c.fillStyle='#ffffed';c.shadowBlur=8;c.shadowColor='#ffdf97';c.beginPath();
   for(let i=0;i<8;i++){const a=i*PI/4,r=(i%2?1.4:9)*sin(ray*PI);c.lineTo(cos(a)*r,sin(a)*r)}
   c.closePath();c.fill();c.restore()
  }
  c.save();c.translate(x,y-B*.054);c.scale(1,.119);
  const g=c.createRadialGradient(0,0,1,0,0,B*.57);g.addColorStop(0,'#7be3ff95');g.addColorStop(.65,'#8aceff44');g.addColorStop(1,'#6bbaff00');c.fillStyle=g;c.fillRect(-B,-B,2*B,2*B);c.restore();
  const fr=Math.floor((s%5.2)*12),j=fr<32?fr:0;
  if(bloki.naturalWidth)c.drawImage(bloki,j%8*224,Math.floor(j/8)*240,224,240,x-B*224/480,y-B,B*224/240,B);
  if(!mini){c.save();c.fillStyle='#ffdf93';c.textAlign='center';c.letterSpacing='2px';c.font='700 11px Inter,Arial,sans-serif';c.fillText('31 DE DICIEMBRE',W*.5,H*.952);c.restore()}
 }
 function latido(now){
  if(!dialog.open||fin||pausa||doc.hidden||rm.matches||opts.manual)return;
  if(!ultimo||now-ultimo>32){if(ultimo)t+=Math.min(.11,(now-ultimo)/1000);ultimo=now;dibujar(t)}
  raf=requestAnimationFrame(latido)
 }
 function sincronizar(){
  cancelAnimationFrame(raf);ultimo=0;
  if(!dialog.open)return;
  if(rm.matches)t=.48;
  dibujar(t);latido(performance.now())
 }
 function cerrar(){
  cancelAnimationFrame(raf);
  if(dialog.open)dialog.close();
  nombre.textContent='';
 }
 function salir(){cerrar();persona=null;clave=''}
 function mostrar(seg){t=seg;dibujar(t)}
 function ya(k){try{return memoria.has(k)||localStorage.getItem(k)==='1'}catch{return memoria.has(k)}}
 function marcar(k){memoria.add(k);try{localStorage.setItem(k,'1')}catch{}}
 function activar(usuario){
  const id=String(usuario?.id??'').trim();
  if(!id){salir();return false}
  const k='me:fin:2026-12-31:'+encodeURIComponent(id);
  if(k!==clave)salir();
  clave=k;
  persona=String(usuario?.nombre||'').trim().split(/\s+/)[0].slice(0,32)||'equipo';
  return true
 }
 function abrir(ts=Date.now(),auto=false){
  if(fin||!persona||!w.RutaME2027.calendario(ts).fiesta)return false;
  if(auto&&!opts.manual&&ya(clave))return false;
  if(dialog.open||doc.hidden||doc.querySelector('dialog[open]')||opts.ocupado?.())return false;
  nombre.textContent=persona+'!';t=.08;
  dialog.showModal();dialog.scrollTop=0;
  if(!opts.manual)marcar(clave);
  sincronizar();return true
 }
 function entrar(usuario,ts=Date.now()){return activar(usuario)&&abrir(ts,true)}
 const resize=()=>dibujar(t);
 dialog.querySelectorAll('button').forEach(el=>el.addEventListener('click',cerrar));
 dialog.addEventListener('close',()=>{if(!dialog.open){cancelAnimationFrame(raf);nombre.textContent=''}});
 dialog.addEventListener('cancel',ev=>{ev.preventDefault();cerrar()});
 rm.addEventListener('change',sincronizar);doc.addEventListener('visibilitychange',sincronizar);w.addEventListener('resize',resize);
 function destruir(){fin=true;salir();dialog.remove();rm.removeEventListener('change',sincronizar);doc.removeEventListener('visibilitychange',sincronizar);w.removeEventListener('resize',resize)}
 return {entrar,activar,abrir,salir,cerrar,destruir,mostrar,listo,pausar(valor){pausa=valor;sincronizar()},get abierta(){return dialog.open}}
}
w.Saludo31={crear};
})(window);
