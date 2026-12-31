/* MULTIESPUMAS · Año Nuevo 2027. Sustituye el montaje de las muestras previas.
   Recibe el perfil solo cuando el panel confirma quién entró. */
(function(w){
 'use strict';
 let instancia=null;
 w.MEAnioNuevo=function(op={}){
  if(instancia)return instancia;
  const h=document.querySelector('.header'),calle=h?.querySelector('.h-ruta'),barra=h?.querySelector('.header-in');
  const ahora=op.ahora||Date.now, ruta=w.RutaME2027;
  if(!h||!calle||!barra||!ruta||!w.Saludo31||!ruta.calendario(ahora()).activo)return null;
  if(!document.documentElement.classList.contains('tema-anio-nuevo'))return null;
  const capa=document.createElement('div');capa.className='me31-capa no-print';h.insertBefore(capa,barra);
  let fin=false,ro,timer,hayPerfil=false,pendiente=false,ultimo='';
  const ocupado=()=>!!(op.ocupado?.()||document.querySelector('dialog[open]')||
    document.activeElement?.closest('input,textarea,select,[contenteditable="true"]'));
  const saludo=w.Saludo31.crear({recursos:op.recursos,ocupado});
  const s=ruta.montar(capa,{fecha:ahora(),recursos:op.recursos,maximo:()=>calle.offsetHeight,
    alTocar:()=>{if(!fin&&!(hayPerfil&&saludo.abrir(ahora())))cohete()}});
  /* 🎆 tocar los números cuando no hay tarjeta (antes del 31, o el 1 y el 2): el cohete que se ve, se oye */
  let son=null;
  function cohete(){
   if(navigator.webdriver&&!w.ANIO27_SON)return;try{if(localStorage.getItem('me_asis_mudo')==='1')return}catch{}
   if(!son)son=new Audio(new URL('ano2027/cohete.mp3?v=1',location.href).href);son.currentTime=0;son.volume=.5;const p=son.play();if(p&&p.catch)p.catch(()=>{})
  }
  function encaje(){
   if(fin)return;
   const alto=calle.offsetHeight;capa.style.height=calle.offsetTop+alto+'px';
   capa.hidden=alto<48;s.ajustar()
  }
  function actualizar(){
   if(fin)return;
   clearTimeout(timer);
   const ts=ahora(),estado=s.fechar(ts);
   if(!estado.activo){cerrar();return}
   if(ultimo!==estado.dia){
    ultimo=estado.dia;pendiente=estado.fiesta&&hayPerfil;
    if(!estado.fiesta)saludo.cerrar()
   }
   if(pendiente&&hayPerfil&&!document.hidden&&!ocupado()){
    saludo.abrir(ts,true);pendiente=false
   }
   // Recuperar una pestaña suspendida y revisar el paso de medianoche local.
   const falta=86400000-((ts-14400000)%86400000);
   timer=setTimeout(actualizar,Math.min(falta+60,pendiente?3000:60000));
   return estado
  }
  function salir(){hayPerfil=false;pendiente=false;saludo.salir()}
  function entrar(persona){
   if(fin)return;
   hayPerfil=saludo.activar(persona);
   pendiente=hayPerfil&&ruta.calendario(ahora()).fiesta;
   actualizar()
  }
  function cerrar(){
   if(fin)return;fin=true;clearTimeout(timer);ro?.disconnect();
   document.removeEventListener('visibilitychange',actualizar);
   w.removeEventListener('pageshow',actualizar);w.removeEventListener('focus',actualizar);
   w.removeEventListener('resize',encaje);w.removeEventListener('pagehide',salir);
   salir();s.cerrar();saludo.destruir();capa.remove();h.classList.remove('me31-ok');instancia=null
  }
  encaje();actualizar();
  const listo=Promise.all([s.listo,saludo.listo]).then(()=>{
   if(fin)return false;
   h.classList.add('me31-ok');encaje();
   if(w.ResizeObserver){ro=new ResizeObserver(encaje);[h,calle,barra].forEach(x=>ro.observe(x))}
   w.addEventListener('resize',encaje);w.addEventListener('focus',actualizar);
   w.addEventListener('pageshow',actualizar);w.addEventListener('pagehide',salir);
   document.addEventListener('visibilitychange',actualizar);actualizar();return true
  }).catch(err=>{cerrar();console.warn('Se conserva la cabecera del panel.',err.message);return false});
  instancia={listo,entrar,salir,cerrar,actualizar,ver:()=>!fin&&hayPerfil&&saludo.abrir(ahora()),
    pausar(v=true){if(!fin){s.pausar(v);saludo.pausar(v)}}};
  return instancia
 }
})(window);
