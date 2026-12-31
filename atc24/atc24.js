/* 🎧✨ ATC con el diseño 24 de Jarvis (29/12). Solo presentación: las cuentas, los filtros y los botones son los de `renderAtc`, `atcLista`,
   `atcEstado`, `atcDias` y `verAtc` en pedidos.html. Acá no se calcula ni se guarda nada. Al cambiarlo, subir `A24_V`. `tests/test_atc24.js`. */
(function(){
'use strict';
if(window.A24) return;   // bajado dos veces: los campos ya mudados son de la primera copia
var ICO={"Search": "<path d=\"m21 21-4.34-4.34\"/><circle cx=\"11\" cy=\"11\" r=\"8\"/>", "ChevronRight": "<path d=\"m9 18 6-6-6-6\"/>", "Check": "<path d=\"M20 6 9 17l-5-5\"/>", "CircleCheck": "<circle cx=\"12\" cy=\"12\" r=\"10\"/><path d=\"m9 12 2 2 4-4\"/>", "X": "<path d=\"M18 6 6 18\"/><path d=\"m6 6 12 12\"/>", "ChevronDown": "<path d=\"m6 9 6 6 6-6\"/>", "Clock3": "<circle cx=\"12\" cy=\"12\" r=\"10\"/><path d=\"M12 6v6h4\"/>", "Truck": "<path d=\"M14 18V6a2 2 0 0 0-2-2H4a2 2 0 0 0-2 2v11a1 1 0 0 0 1 1h2\"/><path d=\"M15 18H9\"/><path d=\"M19 18h2a1 1 0 0 0 1-1v-3.65a1 1 0 0 0-.22-.624l-3.48-4.35A1 1 0 0 0 17.52 8H14\"/><circle cx=\"17\" cy=\"18\" r=\"2\"/><circle cx=\"7\" cy=\"18\" r=\"2\"/>", "PackageCheck": "<path d=\"M12 22V12\"/><path d=\"m16 17 2 2 4-4\"/><path d=\"M21 11.127V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.729l7 4a2 2 0 0 0 2 .001l1.32-.753\"/><path d=\"M3.29 7 12 12l8.71-5\"/><path d=\"m7.5 4.27 8.997 5.148\"/>", "Wrench": "<path d=\"M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.106-3.105c.32-.322.863-.22.983.218a6 6 0 0 1-8.259 7.057l-7.91 7.91a1 1 0 0 1-2.999-3l7.91-7.91a6 6 0 0 1 7.057-8.259c.438.12.54.662.219.984z\"/>", "Factory": "<path d=\"M12 16h.01\"/><path d=\"M16 16h.01\"/><path d=\"M3 19a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V8.5a.5.5 0 0 0-.769-.422l-4.462 2.844A.5.5 0 0 1 15 10.5v-2a.5.5 0 0 0-.769-.422L9.77 10.922A.5.5 0 0 1 9 10.5V5a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2z\"/><path d=\"M8 16h.01\"/>", "CalendarDays": "<path d=\"M8 2v4\"/><path d=\"M16 2v4\"/><rect width=\"18\" height=\"18\" x=\"3\" y=\"4\" rx=\"2\"/><path d=\"M3 10h18\"/><path d=\"M8 14h.01\"/><path d=\"M12 14h.01\"/><path d=\"M16 14h.01\"/><path d=\"M8 18h.01\"/><path d=\"M12 18h.01\"/><path d=\"M16 18h.01\"/>", "BellRing": "<path d=\"M10.268 21a2 2 0 0 0 3.464 0\"/><path d=\"M22 8c0-2.3-.8-4.3-2-6\"/><path d=\"M3.262 15.326A1 1 0 0 0 4 17h16a1 1 0 0 0 .74-1.673C19.41 13.956 18 12.499 18 8A6 6 0 0 0 6 8c0 4.499-1.411 5.956-2.738 7.326\"/><path d=\"M4 2C2.8 3.7 2 5.7 2 8\"/>", "ChartNoAxesCombined": "<path d=\"M12 16v5\"/><path d=\"M16 14v7\"/><path d=\"M20 10v11\"/><path d=\"m22 3-8.646 8.646a.5.5 0 0 1-.708 0L9.354 8.354a.5.5 0 0 0-.707 0L2 15\"/><path d=\"M4 18v3\"/><path d=\"M8 14v7\"/>", "Headset": "<path d=\"M3 11h3a2 2 0 0 1 2 2v3a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-5Zm0 0a9 9 0 1 1 18 0m0 0v5a2 2 0 0 1-2 2h-1a2 2 0 0 1-2-2v-3a2 2 0 0 1 2-2h3Z\"/><path d=\"M21 16v2a4 4 0 0 1-4 4h-5\"/>", "ShieldCheck": "<path d=\"M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.72a1.17 1.17 0 0 1 1.52 0C14.51 3.81 17 5 19 5a1 1 0 0 1 1 1z\"/><path d=\"m9 12 2 2 4-4\"/>", "CircleAlert": "<circle cx=\"12\" cy=\"12\" r=\"10\"/><line x1=\"12\" x2=\"12\" y1=\"8\" y2=\"12\"/><line x1=\"12\" x2=\"12.01\" y1=\"16\" y2=\"16\"/>", "ArrowRight": "<path d=\"M5 12h14\"/><path d=\"m12 5 7 7-7 7\"/>", "CircleHelp": "<circle cx=\"12\" cy=\"12\" r=\"10\"/><path d=\"M9.09 9a3 3 0 0 1 5.83 1c0 2-3 3-3 3\"/><path d=\"M12 17h.01\"/>", "Undo2": "<path d=\"M9 14 4 9l5-5\"/><path d=\"M4 9h10.5a5.5 5.5 0 0 1 5.5 5.5a5.5 5.5 0 0 1-5.5 5.5H11\"/>", "House": "<path d=\"M15 21v-8a1 1 0 0 0-1-1h-4a1 1 0 0 0-1 1v8\"/><path d=\"M3 10a2 2 0 0 1 .709-1.528l7-6a2 2 0 0 1 2.582 0l7 6A2 2 0 0 1 21 10v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z\"/>", "BedDouble": "<path d=\"M2 20v-8a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v8\"/><path d=\"M4 10V6a2 2 0 0 1 2-2h12a2 2 0 0 1 2 2v4\"/><path d=\"M12 4v6\"/><path d=\"M2 18h20\"/>", "MapPin": "<path d=\"M20 10c0 4.993-5.539 10.193-7.399 11.799a1 1 0 0 1-1.202 0C9.539 20.193 4 14.993 4 10a8 8 0 0 1 16 0\"/><circle cx=\"12\" cy=\"10\" r=\"3\"/>", "Phone": "<path d=\"M13.832 16.568a1 1 0 0 0 1.213-.303l.355-.465A2 2 0 0 1 17 15h3a2 2 0 0 1 2 2v3a2 2 0 0 1-2 2A18 18 0 0 1 2 4a2 2 0 0 1 2-2h3a2 2 0 0 1 2 2v3a2 2 0 0 1-.8 1.6l-.468.351a1 1 0 0 0-.292 1.233 14 14 0 0 0 6.392 6.384\"/>", "PackageOpen": "<path d=\"M12 22v-9\"/><path d=\"M15.17 2.21a1.67 1.67 0 0 1 1.63 0L21 4.57a1.93 1.93 0 0 1 0 3.36L8.82 14.79a1.655 1.655 0 0 1-1.64 0L3 12.43a1.93 1.93 0 0 1 0-3.36z\"/><path d=\"M20 13v3.87a2.06 2.06 0 0 1-1.11 1.83l-6 3.08a1.93 1.93 0 0 1-1.78 0l-6-3.08A2.06 2.06 0 0 1 4 16.87V13\"/><path d=\"M21 12.43a1.93 1.93 0 0 0 0-3.36L8.83 2.2a1.64 1.64 0 0 0-1.63 0L3 4.57a1.93 1.93 0 0 0 0 3.36l12.18 6.86a1.636 1.636 0 0 0 1.63 0z\"/>", "CalendarCheck2": "<path d=\"M8 2v4\"/><path d=\"M16 2v4\"/><path d=\"M21 14V6a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h8\"/><path d=\"M3 10h18\"/><path d=\"m16 20 2 2 4-4\"/>", "ArrowDown": "<path d=\"M12 5v14\"/><path d=\"m19 12-7 7-7-7\"/>", "CalendarClock": "<path d=\"M16 14v2.2l1.6 1\"/><path d=\"M16 2v4\"/><path d=\"M21 7.5V6a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h3.5\"/><path d=\"M3 10h5\"/><path d=\"M8 2v4\"/><circle cx=\"16\" cy=\"16\" r=\"6\"/>", "ClockAlert": "<path d=\"M12 6v6l4 2\"/><path d=\"M20 12v5\"/><path d=\"M20 21h.01\"/><path d=\"M21.25 8.2A10 10 0 1 0 16 21.16\"/>", "ClipboardPen": "<path d=\"M16 4h2a2 2 0 0 1 2 2v2\"/><path d=\"M21.34 15.664a1 1 0 1 0-3.004-3.004l-5.01 5.012a2 2 0 0 0-.506.854l-.837 2.87a.5.5 0 0 0 .62.62l2.87-.837a2 2 0 0 0 .854-.506z\"/><path d=\"M8 22H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2\"/><rect x=\"8\" y=\"2\" width=\"8\" height=\"4\" rx=\"1\"/>", "ArrowUp": "<path d=\"m5 12 7-7 7 7\"/><path d=\"M12 19V5\"/>", "ArrowUpDown": "<path d=\"m21 16-4 4-4-4\"/><path d=\"M17 20V4\"/><path d=\"m3 8 4-4 4 4\"/><path d=\"M7 4v16\"/>", "History": "<path d=\"M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8\"/><path d=\"M3 3v5h5\"/><path d=\"M12 7v5l4 2\"/>", "SlidersHorizontal": "<path d=\"M10 5H3\"/><path d=\"M12 19H3\"/><path d=\"M14 3v4\"/><path d=\"M16 17v4\"/><path d=\"M21 12h-9\"/><path d=\"M21 19h-5\"/><path d=\"M21 5h-7\"/><path d=\"M8 10v4\"/><path d=\"M8 12H3\"/>", "RefreshCw": "<path d=\"M3 12a9 9 0 0 1 9-9 9.75 9.75 0 0 1 6.74 2.74L21 8\"/><path d=\"M21 3v5h-5\"/><path d=\"M21 12a9 9 0 0 1-9 9 9.75 9.75 0 0 1-6.74-2.74L3 16\"/><path d=\"M8 16H3v5\"/>", "List": "<path d=\"M3 5h.01\"/><path d=\"M3 12h.01\"/><path d=\"M3 19h.01\"/><path d=\"M8 5h13\"/><path d=\"M8 12h13\"/><path d=\"M8 19h13\"/>", "LayoutGrid": "<rect width=\"7\" height=\"7\" x=\"3\" y=\"3\" rx=\"1\"/><rect width=\"7\" height=\"7\" x=\"14\" y=\"3\" rx=\"1\"/><rect width=\"7\" height=\"7\" x=\"14\" y=\"14\" rx=\"1\"/><rect width=\"7\" height=\"7\" x=\"3\" y=\"14\" rx=\"1\"/>", "Table2": "<path d=\"M9 3H5a2 2 0 0 0-2 2v4m6-6h10a2 2 0 0 1 2 2v4M9 3v18m0 0h10a2 2 0 0 0 2-2V9M9 21H5a2 2 0 0 1-2-2V9m0 0h18\"/>", "UserRound": "<circle cx=\"12\" cy=\"8\" r=\"5\"/><path d=\"M20 21a8 8 0 0 0-16 0\"/>"};
var ARTE='atc24/arte/', VS='?v='+(typeof A24_V==='string' ? A24_V : '');
var $=function(id){ return document.getElementById(id); };
var ico=function(n){ return '<svg class="a24-i" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">'+(ICO[n]||'')+'</svg>'; };
var cel=function(){ return window.innerWidth<1100; };   // de ahí para abajo la lista no entra sin partir los nombres: va en fichas
var id=function(p){ return esc(String(p.id)); };
var fc=function(f){ return f ? esc(fmtFechaCorta(f)) : '—'; };
var conDia=function(f){ var h=todayStr(); return f ? ((f===h ? 'hoy ' : (f===tomorrowStr() ? 'mañana ' : ''))+fc(f)) : 'sin fecha'; };
var S={ fil:false, ord:'', desc:true, tope:0, clave:'', de:[] };
var TOPE=40;

/* los seis estados, en el orden del viaje. `paso`: cuál de los cinco pasos de la ficha es */
var EST={
  sinrecoger:{ i:0, paso:0, t:'Por recoger', ico:'Truck' },
  fabrica:   { i:1, paso:1, t:'En fábrica', ico:'Factory' },
  lista:     { i:2, paso:2, t:'Lista en fábrica', c:'Listas sin fecha', ico:'PackageCheck' },
  recogerfab:{ i:3, paso:3, t:'Recoger de fábrica', ico:'PackageOpen' },
  programada:{ i:4, paso:3, t:'Devolución programada', b:'Programada', c:'Programadas', ico:'CalendarCheck2' },
  cerrada:   { i:5, paso:4, t:'Entregada', c:'Entregadas', ico:'CircleCheck' }
};
var ORDEN=['sinrecoger','fabrica','lista','recogerfab','programada','cerrada'];
var val=function(k){ return ($('atc-'+k)||{}).value||''; };
var todasVe=function(){ return !atcSoloDe(); };

/* ---------- lo que dice cada renglón ---------- */
function quien(p, largo){
  var n=atcRepNro(p);
  return (window.PRACTICA ? practicaMarca(p) : '')+esc(p.cliente||'—')+
    (n>1 ? '<span class="a24-rep" title="El mismo cliente (mismo celular) ya tuvo '+(n-1)+' ATC antes">'+n+'.ª'+(largo ? ' ATC' : '')+'</span>' : '');
}
function tipo(p){
  var t=atcTipo(p);
  return '<span class="a24-tipo '+(t==='gar' ? 'gar' : (t==='stc' ? 'stc' : 'sin'))+'">'+ico(t==='gar' ? 'ShieldCheck' : (t==='stc' ? 'Wrench' : 'CircleHelp'))+(t==='gar' ? 'Garantía' : (t==='stc' ? 'Contra costo' : 'Sin marcar'))+'</span>';
}
var comodin=function(p){ return (atcComodin(p) && atcEstado(p)!=='cerrada') ? ' <span class="badge b-blue b-comodin a24-cm" title="Se le dejó un comodín: hay que traerlo de vuelta">'+ico('BedDouble')+'Comodín</span>' : ''; };
function tag(p){ var e=EST[atcEstado(p)]; return '<span class="a24-tag a24-t'+e.i+'">'+ico(e.ico)+(e.b||e.t)+'</span>'+comodin(p); }
function dias(p){
  var d=atcDias(p); if(d==null) return '<span class="a24-dias">—</span>';
  var c=(atcEstado(p)==='cerrada') ? '' : (d>15 ? ' mal' : (d>=8 ? ' ojo' : ''));
  return '<span class="a24-dias'+c+'">'+d+(d===1 ? ' día' : ' días')+'</span>';
}
/* [qué falta, cuándo] */
function sigue(p){
  var e=atcEstado(p), t=atcDevTurno(p), com=atcComodin(p), dt=fc(atcDevProg(p))+(t ? ' · '+esc(t) : '');
  if(e==='sinrecoger') return atcRecojoSinMarcar(p, todayStr()) ? ['<em>Falta marcar si se recogió</em>', 'Era el '+fc(atcRecogida(p))]
    : ['Recoger en domicilio', (p.fecha ? fc(p.fecha)+(p.turno ? ' · '+esc(p.turno) : '') : 'Sin fecha')+(com ? ' · Llevar comodín' : '')];
  if(e==='fabrica') return ['En reparación', atcRecogida(p) ? 'Se recogió el '+fc(atcRecogida(p)) : 'Esperando a producción'];
  if(e==='lista') return ['Falta la fecha para devolver', 'Lista desde el '+fc(atcDevuelta(p))];
  if(e==='recogerfab') return ['Ir a buscarla a fábrica', 'Se devuelve el '+dt];
  if(e==='programada') return ['Devolver al cliente', dt+(com ? ' · Traer comodín' : '')];
  return ['Entregada al cliente', 'El '+fc(atcEntregada(p))];
}
function prods(p, max, cod){
  var L=(p.productos||[]).filter(function(x){ return x && (x.desc || x.medida); }); if(!L.length) return '<span class="a24-prod"><span>—</span></span>';
  var h=L.slice(0, max||2).map(function(x){
    var f=''; try{ f=prodIcoHtml(x); }catch(e){}
    var n=Number(x.cant)||1;
    return '<span class="a24-prod">'+(f ? '<span class="a24-foto">'+f+'</span>' : '')+'<span>'+(n>1 ? n+' × ' : '')+esc(x.desc||'—')+((x.medida || (cod && x.codigo)) ? '<small>'+esc([x.medida, cod && x.codigo ? 'cód. '+x.codigo : ''].filter(Boolean).join(' · '))+'</small>' : '')+'</span></span>';
  }).join('');
  return h+(L.length>(max||2) ? '<small class="a24-mas">+ '+(L.length-(max||2))+' producto'+(L.length-(max||2)===1 ? '' : 's')+' más</small>' : '');
}
var motivo=function(p){ var m=atcMotivo(p); return m ? esc(m) : '<em>Sin motivo</em>'; };
var avance=function(p, txt){ return UNLOCKED ? '<button type="button" class="a24-av" data-id="'+id(p)+'" onclick="event.stopPropagation();abrirDevolucionAtc(this.getAttribute(\'data-id\'))" title="Anotar recojo, devolución de fábrica o entrega al cliente">'+ico('ClipboardPen')+(txt||'<span class="sr">Anotar avance de '+esc(p.oc||'')+'</span>')+'</button>' : ''; };
var deAntes=function(p, mes){ return (mes && atcEntro(p).slice(0,7)<mes) ? '<span class="a24-antes" title="Entró en un mes anterior y sigue sin cerrar">de '+esc(mesNombreCorto(atcEntro(p).slice(0,7)))+'</span>' : ''; };

/* ---------- arriba: el resumen, lo que hay que mirar y el viaje ---------- */
function avisos(base, mes, filtrada){
  var hoy=todayStr(), de=function(f){ return base.filter(f).sort(function(a, b){ return atcEntro(a)<atcEntro(b) ? -1 : 1; }); };
  var es=function(k){ return function(p){ return atcEstado(p)===k; }; };
  var A=[
    { k:'sinmarcar', t:'Recojo que nadie marcó', ico:'CircleAlert', c:'rojo', L:de(function(p){ return atcRecojoSinMarcar(p, hoy); }), s:function(p){ return 'era el '+fc(atcRecogida(p)); } },
    { k:'recogerfab', est:1, t:'Recoger de fábrica', ico:'PackageOpen', c:'rojo', L:de(es('recogerfab')), s:function(p){ return 'se devuelve '+conDia(atcDevProg(p))+(atcDevTurno(p) ? ' · '+esc(atcDevTurno(p)) : ''); } },
    { k:'lista', est:1, t:'Listas sin fecha', ico:'CalendarClock', c:'ambar', L:de(es('lista')), s:function(){ return 'falta coordinar la devolución'; } },
    { k:'viejas15', t:'Más de 15 días sin cerrar', ico:'ClockAlert', c:'rosa', L:de(function(p){ return atcEstado(p)!=='cerrada' && atcDias(p)>15; }), s:function(p){ return atcDias(p)+' días desde que entró'; } },
    { k:'sinmotivo', est:1, t:'Sin motivo anotado', ico:'ClipboardPen', c:'lila', L:de(function(p){ return !atcMotivo(p); }), s:function(){ return 'no se sabe por qué se generó'; } },
    { k:'sinrecoger', est:!base.some(function(p){ return atcRecojoSinMarcar(p, hoy); }), t:'Por recoger en domicilio', ico:'Truck', c:'azul', L:de(function(p){ return atcEstado(p)==='sinrecoger' && !atcRecojoSinMarcar(p, hoy); }), s:function(p){ return conDia(p.fecha)+(p.turno ? ' · '+esc(p.turno) : ''); } },
    { k:'programada', est:1, t:'Devolución programada', ico:'CalendarCheck2', c:'azul', L:de(es('programada')), s:function(p){ return conDia(atcDevProg(p))+(atcDevTurno(p) ? ' · '+esc(atcDevTurno(p)) : ''); } },
    { k:'fabrica', est:1, t:'En fábrica', ico:'Factory', c:'gris', L:de(es('fabrica')), s:function(){ return 'esperando a producción'; } }
  ].filter(function(a){ return a.L.length; });
  var v=(mes && !filtrada && !atcViejasVer()) ? atcViejasAbiertas(mes) : 0;
  if(v) A.splice(A.filter(function(a){ return /^(sinmarcar|recogerfab)$/.test(a.k); }).length, 0, { k:'antes', t:(v===1 ? 'Una abierta' : v+' abiertas')+' de meses anteriores', ico:'History', c:'ambar', L:[], n:v, sub:(v===1 ? 'todavía no se cerró y acá no se ve' : 'todavía no se cerraron y acá no se ven') });
  return A;
}
function avisoHtml(a, i){
  var n=a.n||a.L.length, uno=(a.L.length===1), p=a.L[0];
  var sub=a.sub ? esc(a.sub) : (uno ? esc(p.cliente||'—')+' · '+a.s(p) : a.L.slice(0, 2).map(function(x){ return esc(x.cliente||'—'); }).join(' · ')+(n>2 ? ' y '+(n-2)+' más' : ''));
  return '<button type="button" class="a24-a a24-c-'+a.c+'" style="--n:'+i+'" onclick="A24.aviso(\''+a.k+'\')"><i>'+ico(a.ico)+'</i><span><b>'+esc(a.t)+'</b><small>'+sub+'</small></span>'+
    '<strong>'+(a.k==='antes' ? 'Sumar'+(n===1 ? 'la' : 'las') : (uno ? esc(p.oc||'Ver') : 'Ver las '+n))+ico('ChevronRight')+'</strong></button>';
}
function arriba(list, base, mes){
  var s=atcSoloDe(), nom=(s && s!=='?') ? (nombreCanonico(s)||s) : '';
  var h=$('a24-ident'); if(h){ var ht='<h2>'+(s ? 'Mis ATC' : 'Todas las ATC')+'</h2><span>'+(nom ? esc(nom)+' <button type="button" onclick="try{quienAbrir(true)}catch(e){}">¿No sos '+esc(nom.split(' ')[0])+'?</button>' : (s ? 'Para verlas, <button type="button" class="a24-el" onclick="try{quienAbrir(true)}catch(e){}">elegí tu nombre</button>' : 'Todo el equipo'))+'</span>'; if(h._h!==ht){ h.innerHTML=ht; h._h=ht; } }
  var nV=mes ? atcViejasAbiertas(mes) : 0, bt=$('a24-viejas');
  if(bt){ bt.hidden=!nV; bt.setAttribute('aria-pressed', atcViejasVer() ? 'true' : 'false'); bt.innerHTML='<i></i>Sumar '+(nV===1 ? 'la abierta' : 'las '+nV+' abiertas')+' de antes'; }
  var bl=$('a24-bloki'); if(bl){ try{ var src=blokiSrc(blokiTraje()); if(bl.getAttribute('src')!==src) bl.src=src; }catch(e){} }

  var n=list.length, cerr=0, sum=0, nd=0; list.forEach(function(p){ if(atcEstado(p)==='cerrada'){ cerr++; var d=atcDias(p); if(d!=null){ sum+=d; nd++; } } });
  var ab=n-cerr, prom=nd ? Math.round(sum/nd) : null, filtrada=!!(val('estado') || val('motivo') || val('tipo') || val('marca') || val('search').trim() || atcCalorSel());
  var tit=filtrada ? 'En lo que estás viendo' : (mes ? 'Entraron en '+esc(mesNombre(mes).replace(/ de \d{4}$/, ''))+(atcViejasVer() && nV ? ' + abiertas de antes' : '') : 'Desde la primera');
  poner($('a24-res'), '<div class="a24-fondo"></div><button type="button" class="a24-r-t" '+(n ? '' : 'disabled ')+'onclick="A24.verlas()" aria-label="'+tit+': '+n+' ATC. Ver la lista"><span>'+tit+'</span><strong><span class="a24-num" data-n="'+n+'">'+n+'</span> <small>ATC'+(n ? ico('ChevronRight') : '')+'</small></strong></button>'+
    '<img src="'+ARTE+'servicio.webp'+VS+'" alt="" width="280" height="240" decoding="async">'+
    '<div class="a24-r-b"><div class="a24-r-n"><button type="button" class="ab" '+(ab ? '' : 'disabled ')+'onclick="atvEstado(\'abiertas\')"><i></i><b>'+ab+'</b> sin cerrar</button><button type="button" class="ce" '+(cerr ? '' : 'disabled ')+'onclick="atvEstado(\'cerrada\')"><i></i><b>'+cerr+'</b> entregada'+(cerr===1 ? '' : 's')+'</button></div>'+
    '<div class="a24-bar'+(n ? '' : ' vacia')+'" style="--p:'+(n ? ab/n*100 : 0)+'%"><i></i></div>'+
    '<div class="a24-r-p">'+ico('Clock3')+(prom!=null ? '<span>El circuito tardó <b>'+prom+' día'+(prom===1 ? '' : 's')+'</b> en promedio</span>' : (n ? 'Todavía no se entregó ninguna' : 'No entró ninguna'))+'</div></div>');

  var A=avisos(base, mes, filtrada); S.av=A;
  /* las tres de adelante: un caso que ya salió en un aviso no vuelve a ocupar otro renglón (en «Ver los N» están todos) */
  var ya={}, T3=A.filter(function(a){ if(!a.L.length) return true; var nu=a.L.some(function(p){ return !ya[p.id]; }); a.L.forEach(function(p){ ya[p.id]=1; }); return nu; });
  poner($('a24-rev'), '<div class="a24-t"><i class="a24-camp">'+ico('BellRing')+'</i><h3>Para revisar</h3>'+(A.length>Math.min(3, T3.length) ? '<button type="button" class="a24-ver" onclick="A24.avisos()">Ver todo'+ico('ChevronRight')+'</button>' : '')+'</div>'+
    '<div class="a24-as">'+(T3.slice(0, 3).map(avisoHtml).join('') || '<div class="a24-ok">'+ico('CircleCheck')+(!base.length ? (s==='?' ? 'Elegí tu nombre y acá sale lo tuyo' : 'No hay ATC para revisar') : (filtrada ? 'En lo que estás viendo no queda nada pendiente' : 'Todo entregado: no queda nada pendiente'))+'</div>')+'</div>');

  var C={}, est=val('estado'); base.forEach(function(p){ var e=atcEstado(p); C[e]=(C[e]||0)+1; });
  var abB=base.length-(C.cerrada||0);
  poner($('a24-viaje'), '<div class="a24-t"><h3>El viaje de las ATC</h3>'+(base.length ? '<button type="button" class="a24-pil" aria-pressed="'+(est==='abiertas')+'" onclick="atvEstado(\'abiertas\')">'+abB+' sin cerrar</button>' : '')+
    (est ? '<button type="button" class="a24-ver" onclick="atvEstado(\''+esc(est)+'\')">Quitar el filtro'+ico('X')+'</button>' : '')+'</div>'+
    '<div class="a24-pasos">'+ORDEN.map(function(k, i){ var o=EST[k], c=C[k]||0;
      return '<button type="button" class="a24-p a24-t'+o.i+(c ? '' : ' cero')+'" style="--n:'+i+'" aria-pressed="'+(est===k)+'" onclick="atvEstado(\''+k+'\')"><i>'+ico(o.ico)+'</i><span><b>'+c+'</b><small>'+(o.c||o.t)+'</small></span></button>'; }).join('')+'</div>');
}
/* solo se toca lo que cambió: una lectura de la planilla no vuelve a disparar las entradas ni saca el foco */
function poner(el, h){
  if(!el || el._h===h) return;
  var L=[].slice.call(el.querySelectorAll('button')), a=L.indexOf(document.activeElement);
  el.innerHTML=h; el._h=h;
  if(a>=0){ var n=el.querySelectorAll('button')[a]; if(n) n.focus({ preventScroll:true }); }
}

/* ---------- la lista ---------- */
function forma(){
  var f=cxLS('me_a24_vista')||'';
  if(cel()) return f==='tabla' ? 'tabla' : 'fichas';
  return (f==='tabla' || f==='fichas') ? f : 'lista';
}
function ver(f){ cxLS('me_a24_vista', (f==='lista' || (cel() && f==='fichas')) ? null : f); S.tope=0; renderAtc(); }
var CLAVES={ oc:function(p){ return atcEntro(p)+'|'+String(1e14+(p.ts||0)); }, cliente:function(p){ return sinTildes(p.cliente||''); }, producto:function(p){ return sinTildes(prodText(p.productos)); },
  motivo:function(p){ return sinTildes(atcMotivo(p)||'zz'); }, rec:function(p){ return atcRecogida(p)||'9'; }, fab:function(p){ return atcRecogidoFab(p)||'9'; }, ent:function(p){ return atcEntregada(p)||'9'; }, det:function(p){ return sinTildes(atcDetalle(p)||'zz'); }, hizo:function(p){ return sinTildes(atcQueSeHizo(p)||'zz'); }, estado:function(p){ return EST[atcEstado(p)].i; }, sigue:function(p){ return atcDevProg(p) || p.fecha || '9'; }, vend:function(p){ return sinTildes(p.vendedor||''); }, dias:function(p){ var d=atcDias(p); return d==null ? -1 : d; } };
function ordenar(k){ S.desc=(S.ord===k) ? !S.desc : (k==='oc' || k==='dias'); S.ord=k; renderAtc(); }
function ordenada(list){
  var f=CLAVES[S.ord]; if(!f) return list;
  return list.map(function(p, i){ return [f(p), i, p]; }).sort(function(a, b){ var c=a[0]<b[0] ? -1 : (a[0]>b[0] ? 1 : 0); return (S.desc ? -c : c) || (a[1]-b[1]); }).map(function(x){ return x[2]; });
}
/* las 14 columnas se ordenan igual que la lista: el mismo orden vale para las tres vistas */
var COL=['oc','estado','oc','cliente','producto','motivo','rec','fab','ent','dias','det','hizo','vend',''];
function titulos(head){ var i=0; return head.replace(/<th(?![a-z])([^>]*)>([\s\S]*?)<\/th>/g, function(m, at, t){ var k=COL[i++], on=(S.ord===k); if(!k) return m; return '<th'+at+(on ? ' aria-sort="'+(S.desc ? 'descending' : 'ascending')+'"' : '')+'><button type="button" class="a24-o" onclick="A24.ordenar(\''+k+'\')">'+t+ico(on ? (S.desc ? 'ArrowDown' : 'ArrowUp') : 'ArrowUpDown')+'</button></th>'; }); }
function simple(L, mes){
  var todas=todasVe(), th=function(k, t){ var on=(S.ord===k); return '<th'+(on ? ' aria-sort="'+(S.desc ? 'descending' : 'ascending')+'"' : '')+'><button type="button" onclick="A24.ordenar(\''+k+'\')">'+t+ico(on ? (S.desc ? 'ArrowDown' : 'ArrowUp') : 'ArrowUpDown')+'</button></th>'; };
  return '<div class="a24-tw"><table class="a24-tb"><thead><tr>'+th('oc','N° ATC')+th('cliente','Cliente')+th('producto','Producto')+th('motivo','Motivo y tipo')+th('estado','Estado')+th('sigue','Qué sigue')+(todas ? th('vend','Vendedora') : '')+th('dias','Tiempo')+'<th>'+(UNLOCKED ? 'Avance' : '<span class="sr">Abrir</span>')+'</th></tr></thead><tbody>'+
    L.map(function(p, i){ var q=sigue(p);
      return '<tr data-id="'+id(p)+'" style="--n:'+Math.min(i, 12)+'" class="'+(atcEstado(p)==='recogerfab' || atcRecojoSinMarcar(p, todayStr()) ? 'urg' : '')+'" onclick="verAtc(this.getAttribute(\'data-id\'))">'+
        '<td><b class="a24-oc">'+esc(p.oc||'—')+'</b><small>Entró '+fc(atcEntro(p))+'</small>'+deAntes(p, mes)+'</td>'+
        '<td><b>'+quien(p)+'</b>'+(p.celular ? '<small>'+esc(p.celular)+'</small>' : '')+'</td>'+
        '<td>'+prods(p)+'</td><td><b>'+motivo(p)+'</b>'+tipo(p)+'</td><td>'+tag(p)+'</td>'+
        '<td><b>'+q[0]+'</b><small>'+q[1]+'</small></td>'+(todas ? '<td>'+esc(nombreCanonico(p.vendedor)||p.vendedor||'—')+'</td>' : '')+'<td>'+dias(p)+'</td>'+
        '<td class="a24-ac">'+avance(p)+'<button type="button" class="a24-ab" aria-label="Abrir '+esc(p.oc||'la ATC')+' de '+esc(p.cliente||'')+'">'+ico('ChevronRight')+'</button></td></tr>'; }).join('')+'</tbody></table></div>';
}
function ficha(p, i, mes){
  var e=EST[atcEstado(p)], q=sigue(p);
  return '<article class="a24-f a24-t'+e.i+'" data-id="'+id(p)+'" style="--n:'+Math.min(i, 9)+'" onclick="verAtc(this.getAttribute(\'data-id\'))">'+
    '<div class="a24-f-h"><b class="a24-oc">'+esc(p.oc||'—')+'</b><small>Entró el '+fc(atcEntro(p))+'</small>'+dias(p)+'</div>'+
    '<div class="a24-f-c">'+quien(p, true)+'</div>'+
    '<div class="a24-f-m">'+tipo(p)+'<span>'+motivo(p)+'</span>'+deAntes(p, mes)+'</div>'+
    '<div class="a24-f-p">'+prods(p)+'</div>'+
    '<div class="a24-tr" aria-hidden="true">'+[0,1,2,3,4].map(function(j){ return '<i'+(j<=e.paso ? ' class="si"' : '')+'></i>'; }).join('')+'</div>'+
    '<div class="a24-f-e">'+tag(p)+'<span><b>'+q[0]+'</b><small>'+q[1]+'</small></span></div>'+
    '<div class="a24-f-b"><span>'+(todasVe() ? ico('UserRound')+esc(nombreCanonico(p.vendedor)||p.vendedor||'—') : (p.zona ? ico('MapPin')+esc(p.zona) : ''))+'</span>'+avance(p, 'Avance')+'<button type="button" class="a24-ab" aria-label="Abrir '+esc(p.oc||'la ATC')+' de '+esc(p.cliente||'')+'">Abrir'+ico('ArrowRight')+'</button></div></article>';
}
var OTRO={ abiertas:'Sin cerrar', viejas15:'Más de 15 días', sinmarcar:'Recojo sin marcar', volvieron:'Volvieron a reclamar' };
var LBL={ gar:'Garantía', stc:'Contra costo', sin:'Sin marcar' };
function aplicados(){
  var h=[], x=function(k, t){ h.push('<button type="button" onclick="A24.sacar(\''+k+'\')" aria-label="Quitar el filtro '+t+'">'+t+ico('X')+'</button>'); };
  if(val('motivo')) x('motivo', esc(val('motivo')));
  if(val('tipo')) x('tipo', LBL[val('tipo')]||'Tipo');
  if(val('marca')) x('marca', val('marca')==='sin' ? 'Sin marca' : ({ heaven:'Heaven', suena:'Sueña', roho:'ROHO' })[val('marca')]||'Marca');
  var e=val('estado'); if(e) x('estado', EST[e] ? EST[e].t : (OTRO[e]||'Sin motivo'));
  if(val('search').trim()) x('search', '«'+esc(val('search').trim())+'»');
  var c=atcCalorSel(); if(c) x('calor', esc(c.l.lbl)+' · '+esc(ATCQ_TRAMOS[c.t].t.toLowerCase())+' de comprado');
  return h.length ? h.join('')+(h.length>1 ? '<button type="button" class="todo" onclick="A24.sacar(\'\')">Limpiar todo</button>' : '') : '';
}
function sacar(k){ if(k==='calor'){ atcCalorLimpiar(); return; } (k ? [k] : ['motivo','tipo','marca','estado','search']).forEach(function(x){ var e=$('atc-'+x); if(e) e.value=''; }); if(!k){ try{ ATC_CALOR={ k:'', t:-1 }; }catch(e){} } renderAtc(); }
function abajo(list, mes){
  var f=forma(), v=$('view-atc'), L=ordenada(list), n=list.length, ch=aplicados(), nf=['motivo','tipo','marca','estado'].filter(val).length;
  v.classList.toggle('a24-tabla', f==='tabla'); v.classList.toggle('a24-fil', S.fil);
  $('a24-n').textContent=n;
  var b=$('a24-bfil'); b.setAttribute('aria-expanded', S.fil ? 'true' : 'false'); b.querySelector('b').hidden=!nf; b.querySelector('b').textContent=nf;
  [].forEach.call($('a24-vistas').children, function(x){ x.setAttribute('aria-pressed', x.getAttribute('data-v')===f ? 'true' : 'false'); });
  var ap=$('a24-ap'); ap.hidden=!ch; poner(ap, ch);
  var box=$('a24-lista'); box.hidden=(f==='tabla' && n>0);
  if(!n){ poner(box, '<div class="a24-nada">'+ico('Search')+'<b>'+(atcSoloDe()==='?' ? 'Elegí tu nombre para ver tus ATC' : 'No hay ATC para este filtro')+'</b>'+(atcSoloDe()==='?' ? '<button type="button" class="a24-b" onclick="try{quienAbrir(true)}catch(e){}">Elegir mi nombre</button>' : ch ? '<button type="button" class="a24-b" onclick="A24.sacar(\'\')">Quitar los filtros</button>' : (mes ? '<button type="button" class="a24-b" onclick="A24.todo()">Ver todos los meses</button>' : ''))+'</div>'); return; }
  if(f==='tabla'){ box.innerHTML=''; box._h=''; return; }
  var cl=[f, mes, val('motivo'), val('tipo'), val('marca'), val('estado'), val('search')].join('|'); if(S.clave!==cl){ S.clave=cl; S.tope=TOPE; }
  var P=L.slice(0, S.tope||TOPE), falta=n-P.length;
  poner(box, (f==='fichas' ? '<div class="a24-g">'+P.map(function(p, i){ return ficha(p, i, mes); }).join('')+'</div>' : simple(P, mes))+(falta>0 ? '<div class="a24-mases"><button type="button" class="a24-b" onclick="A24.mas()">Ver '+Math.min(TOPE, falta)+' más <small>· faltan '+falta+'</small></button></div>' : ''));
}

/* ---------- el armado, una sola vez: los campos de siempre se mudan acá (los mismos nodos, con sus eventos) ---------- */
function mudar(el, a, antes){ if(!el) return; S.de.push([el, el.parentNode, el.nextSibling]); a.insertBefore(el, antes||null); }
/* mudar un campo le saca el foco: si alguien está escribiendo, se lo devuelve donde estaba */
function conFoco(fn){
  var a=document.activeElement, i=null, f=null; try{ i=a.selectionStart; f=a.selectionEnd; }catch(e){}
  fn(); if(a && a!==document.body && a!==document.activeElement && document.contains(a)){ a.focus({ preventScroll:true }); try{ if(i!=null) a.setSelectionRange(i, f); }catch(e){} }
}
function armar(){
  if($('a24')) return;
  var card=document.querySelector('#view-atc > .card'), fil=card.querySelector('.filters'), T=document.createElement('div'); T.id='a24';
  T.innerHTML='<div class="a24-cab"><button type="button" class="a24-blo" onclick="A24.avisos()" title="Bloki: qué hay para revisar" aria-label="Ver qué hay para revisar"><img id="a24-bloki" alt="" width="64" height="64"></button><div class="a24-id" id="a24-ident"></div>'+
      '<div class="a24-per" id="a24-per"></div><button type="button" id="a24-viejas" class="a24-sw" aria-pressed="false" hidden onclick="atcViejasCambiar()"></button><div class="a24-acc" id="a24-acc"><button type="button" class="a24-b2" aria-label="Calidad y motivos" title="Calidad y motivos" onclick="A24.calidad()">'+ico('ChartNoAxesCombined')+'<span>Calidad y motivos</span></button></div></div>'+
    '<div class="a24-dos"><section class="a24-s" id="a24-res" aria-label="Resumen"></section><section class="a24-s" id="a24-rev" aria-label="Para revisar"></section></div>'+
    '<section class="a24-s" id="a24-viaje" aria-label="El viaje de las ATC"></section>'+
    '';
  var CW=document.createElement('div'); CW.id='a24-capw'; CW.innerHTML='<div id="a24-cap"><h3>Las ATC <b id="a24-n"></b></h3><label class="a24-q" id="a24-q">'+ico('Search')+'</label>'+
      '<button type="button" class="a24-b" id="a24-bfil" aria-label="Filtros" title="Filtros" aria-expanded="false" onclick="A24.filtros()">'+ico('SlidersHorizontal')+'<span>Filtros</span> <b hidden></b></button>'+
      '<button type="button" class="a24-b" onclick="refreshAtc(true)" aria-label="Actualizar" title="Actualizar">'+ico('RefreshCw')+'</button>'+
      '<div class="a24-vs" id="a24-vistas" role="group" aria-label="Cómo ver la lista"><button type="button" data-v="lista" onclick="A24.ver(\'lista\')">'+ico('List')+'Lista</button><button type="button" data-v="fichas" onclick="A24.ver(\'fichas\')">'+ico('LayoutGrid')+'Fichas</button><button type="button" data-v="tabla" onclick="A24.ver(\'tabla\')">'+ico('Table2')+'14 columnas</button></div></div>';
  card.insertBefore(T, fil); card.insertBefore(CW, fil);
  var ap=document.createElement('div'); ap.id='a24-ap'; ap.hidden=true; card.insertBefore(ap, fil.nextSibling);
  var li=document.createElement('div'); li.id='a24-lista'; card.insertBefore(li, ap.nextSibling);
  mudar($('atc-mode'), $('a24-per')); mudar($('atc-wrap-mes'), $('a24-per')); mudar($('atc-search'), $('a24-q')); mudar($('atc-informe-wrap'), $('a24-acc'), $('a24-acc').firstChild);
  $('atc-mes').setAttribute('aria-label', 'Mes'); $('atc-search').setAttribute('aria-label', 'Buscar una ATC');
  var r=$('a24-res'), pm=null; try{ pm=matchMedia('(prefers-reduced-motion:reduce)'); }catch(e){}
  r.addEventListener('pointermove', function(e){ if(e.pointerType==='touch' || (pm && pm.matches)) return; var k=r.getBoundingClientRect(); r.style.setProperty('--mx', ((e.clientX-k.left)/k.width-.5).toFixed(3)); r.style.setProperty('--my', ((e.clientY-k.top)/k.height-.5).toFixed(3)); });
  r.addEventListener('pointerleave', function(){ r.style.setProperty('--mx', 0); r.style.setProperty('--my', 0); });
  var cw=cel(); window.addEventListener('resize', function(){ if(cel()!==cw){ cw=cel(); if($('view-atc').classList.contains('active')) renderAtc(); } });
}
function desarmar(){
  var v=$('view-atc'); v.classList.remove('a24-on','a24-cel','a24-nadie','a24-tabla','a24-fil');
  S.de.reverse().forEach(function(x){ try{ x[1].insertBefore(x[0], x[2]); }catch(e){} }); S.de=[];
  ['a24','a24-capw','a24-ap','a24-lista'].forEach(function(i){ var e=$(i); if(e) e.remove(); });
}
function pintar(list, mes){
  if(!$('a24')) conFoco(function(){ armar(); $('view-atc').classList.add('a24-on'); });
  var v=$('view-atc'); v.classList.add('a24-on'); v.classList.toggle('a24-cel', cel()); v.classList.toggle('a24-nadie', atcSoloDe()==='?');
  arriba(list, atcLista(true), mes); abajo(list, mes);
}

/* ---------- los avisos ---------- */
function fila(p, s){ return '<button type="button" class="a24-cs" data-id="'+id(p)+'" onclick="verAtc(this.getAttribute(\'data-id\'))"><span><b>'+esc(p.cliente||'—')+'</b><small>'+esc(p.oc||'ATC')+' · '+s+(todasVe() ? ' · '+esc(nombreCanonico(p.vendedor)||p.vendedor||'') : '')+'</small></span>'+ico('ChevronRight')+'</button>'; }
function ventana(A, tit, lista){
  /* cada caso una sola vez, en lo más urgente; si lleva más de 15 días, se dice ahí */
  var ya={}; A=A.map(function(a){ var L=a.L.filter(function(p){ if(ya[p.id]) return false; ya[p.id]=1; return true; }); return { k:a.k, t:a.t, ico:a.ico, c:a.c, sub:a.sub, L:L, n:a.L.length, s:a.s }; }).filter(function(a){ return a.n || a.k==='antes'; });
  var mas=function(a, p){ return a.s(p)+(a.k!=='viejas15' && atcEstado(p)!=='cerrada' && atcDias(p)>15 ? ' · <em>'+atcDias(p)+' días</em>' : ''); };
  openModal('<div class="modal-h"><h3>'+esc(tit)+'</h3><button class="modal-x" onclick="closeModal()" aria-label="Cerrar">✕</button></div><div class="modal-b">'+
    (A.map(function(a){ return '<section class="a24-g1 a24-c-'+a.c+'"><h4><i>'+ico(a.ico)+'</i>'+esc(a.t)+(a.n ? ' <b>'+a.n+'</b>' : '')+'</h4>'+(a.k==='antes' ? '<button type="button" class="a24-cs" onclick="closeModal();atcViejasCambiar()"><span><b>Sumarlas a la lista</b><small>'+esc(a.sub)+'</small></span>'+ico('ChevronRight')+'</button>' : a.L.map(function(p){ return fila(p, mas(a, p)); }).join('')+(a.n>a.L.length ? '<small class="a24-ya">'+(a.L.length ? '+ ' : '')+(a.n-a.L.length)+' que ya está'+(a.n-a.L.length===1 ? '' : 'n')+' más arriba</small>' : ''))+'</section>'; }).join('') || '<div class="a24-ok">'+ico('CircleCheck')+'No queda nada pendiente</div>')+(lista ? '<button type="button" class="a24-b2 a24-enl" onclick="closeModal();A24.enLista(\''+lista+'\')">'+ico('List')+'<span>Verlas en la lista</span></button>' : '')+'</div>');
  $('modal-box').classList.add('a24-av1');
}
function aviso(k){
  var a=(S.av||[]).filter(function(x){ return x.k===k; })[0]; if(!a) return;
  if(k==='antes'){ atcViejasCambiar(); return; }
  if(a.L.length===1){ verAtc(a.L[0].id); return; }
  if(a.est){ var s=$('atc-estado'); if(s) s.value=k; renderAtc(); bajar(); return; }
  ventana([a], a.t, /^(viejas15|sinmarcar|sinrecoger)$/.test(k) ? k : '');
}
function enLista(k){ var s=$('atc-estado'); if(s) s.value=k; renderAtc(); bajar(); }
function bajar(){ var c=$('a24'); if(!c) return; try{ window.scrollTo({ top:c.getBoundingClientRect().bottom/zoomPag()+window.scrollY-hdrAltoEn(0)-10, behavior:(navigator.webdriver || matchMedia('(prefers-reduced-motion:reduce)').matches) ? 'auto' : 'smooth' }); }catch(e){ c.scrollIntoView(); } }
function calidad(){ var d=$('atc-calq')||$('atc-calidad'); if(!d) return; if('open' in d) d.open=true; d.scrollIntoView({ block:'start', behavior:navigator.webdriver ? 'auto' : 'smooth' }); }

/* ---------- la ficha: lo mismo que `verAtc`, con sus mismos botones (`X.botones` viene armado de allá) ---------- */
var MAR={ heaven:'Heaven', suena:'Sueña', roho:'ROHO' };
function abrir(p, X){
  var e=EST[atcEstado(p)], q=sigue(p), d=atcDias(p), k=atcEstado(p), piezas=atcRecibido(p), nota=atcRecibidoNota(p), com=atcFechaCompra(p);
  var ini=String(p.cliente||'?').trim().split(/\s+/).slice(0, 2).map(function(x){ return x.charAt(0); }).join('').toUpperCase();
  var P=[['Truck','Recoger'],['Factory','Fábrica'],['PackageCheck','Lista'],['Undo2','Vuelve'],['House','Entregada']];
  var dato=function(t, v){ return '<div><dt>'+t+'</dt><dd>'+v+'</dd></div>'; }, no='<span class="no">sin anotar</span>';
  var fecha=function(t, f, si, falta){ return '<li><span>'+t+'</span><b class="'+(f ? '' : 'no')+'">'+(f ? esc(fmtFecha(f))+(si||'') : falta)+'</b></li>'; };
  var cz=function(t, x, c){ return x ? '<div class="a24-tx '+(c||'')+'"><h5>'+t+'</h5><p>'+esc(x)+'</p></div>' : ''; };
  openModal('<div class="modal-h"><span class="a24-ini" aria-hidden="true">'+esc(ini)+'</span><div class="a24-h"><small>'+esc(p.oc||'ATC')+' · Entró el '+esc(fmtFecha(atcEntro(p)))+'</small><h3>'+esc(p.cliente||'—')+'</h3></div><button class="modal-x" onclick="closeModal()" aria-label="Cerrar">✕</button></div>'+
    '<div class="modal-b"><section class="a24-k a24-t'+e.i+'"><div class="a24-k-t">'+ico(e.ico)+'<h4>'+e.t+'</h4>'+X.rep+(d!=null ? '<span>'+ico('Clock3')+d+(d===1 ? ' día' : ' días')+(k==='cerrada' ? ' en total' : ' desde que entró')+'</span>' : '')+'</div>'+
      '<ol class="a24-cam">'+P.map(function(x, i){ var c=(k==='cerrada' || i<e.paso) ? 'si' : (i===e.paso ? 'ya' : ''); return '<li class="'+c+'" style="--n:'+i+'"'+(c==='ya' ? ' aria-current="step"' : '')+'><i>'+ico(c==='si' ? 'Check' : x[0])+'</i>'+x[1]+'</li>'; }).join('')+'</ol>'+
      (k==='cerrada' ? '' : '<div class="a24-sig">'+ico('CircleAlert')+'<span><b>'+q[0]+'</b> · '+q[1]+'</span></div>')+'</section>'+
    '<div class="a24-2"><section class="a24-k"><div class="a24-f-p">'+prods(p, 9, true)+'</div><dl>'+dato('Tipo', X.tipo)+(MAR[atciMarcaAtc(p)] ? dato('Marca', '<span class="a24-mar '+atciMarcaAtc(p)+'"><i></i>'+MAR[atciMarcaAtc(p)]+'</span>') : '')+dato('Motivo', motivo(p))+
        dato('Comprado', com ? esc(fmtFecha(com))+'<small>'+esc(antiguedadTxt(com).replace(/^comprado /, ''))+'</small>' : no)+dato(k==='sinrecoger' ? 'Hay que recogerle' : 'Se le recogió', piezas.length ? esc(piezas.join(' · '))+(nota ? '<small>'+esc(nota)+'</small>' : '') : no)+'</dl>'+
        cz('Qué dijo el cliente', atcDetalle(p)||p.observaciones)+cz('Qué se hizo', atcQueSeHizo(p) || (k==='cerrada' || k==='lista' || k==='recogerfab' || k==='programada' ? 'Todavía no se anotó' : ''), atcQueSeHizo(p) ? 'ok' : 'falta')+'</section>'+
      '<div class="a24-col"><section class="a24-k"><h4>'+ico('CalendarDays')+'Fechas</h4><ul class="a24-fe">'+
          fecha(atcFueRecogida(p) ? 'Recogida al cliente' : 'Recojo agendado', atcRecogida(p), !atcFueRecogida(p) && p.turno ? ' · '+esc(p.turno) : '', atcFueRecogida(p) ? 'sin fecha anotada' : 'sin fecha')+fecha('Lista en fábrica', atcDevuelta(p), '', 'todavía no')+
          fecha('Recogida de fábrica', atcRecogidoFab(p), '', atcDevProg(p) ? 'ir a buscar desde el '+fc(atcRecogerFabDesde(p)) : 'todavía no')+
          (atcDevProg(p) ? fecha('Devolución programada', atcDevProg(p), atcDevTurno(p) ? ' · '+esc(atcDevTurno(p)) : '', '') : '')+
          fecha('Entregada al cliente', atcEntregada(p), '', 'todavía no la tiene')+'</ul>'+
          (atcComodin(p) ? '<div class="a24-com">'+ico('BedDouble')+(k==='cerrada' ? 'Tuvo un comodín' : (k==='sinrecoger' ? 'Hay que llevarle un comodín al recoger' : '<span class="b-comodin">Tiene un comodín: hay que traerlo de vuelta</span>'))+'</div>' : '')+'</section>'+
        '<section class="a24-k a24-ct">'+(p.celular ? '<span>'+ico('Phone')+esc(p.celular)+'</span>' : '')+(p.zona ? '<span>'+ico('MapPin')+esc(p.zona)+'</span>' : '')+'<span>'+ico('UserRound')+esc(p.vendedor||'—')+'</span></section><section class="a24-k"><h4>Fotos del producto</h4>'+X.fotos+X.ia+X.trello+'</section>'+'</div></div>'+(X.hist ? '<div class="a24-hi">'+X.hist+'</div>' : '')+'<div class="modal-actions a24-pie">'+X.botones+'</div></div>', true);
  $('modal-box').classList.add('a24-ficha');
}

window.A24={ pintar:pintar, desarmar:function(){ conFoco(desarmar); }, ver:ver, ordenar:ordenar, sacar:sacar, aviso:aviso, calidad:calidad, abrir:abrir, bajar:bajar, titulos:titulos, ordenada:ordenada, enLista:enLista, verlas:bajar,
  avisos:function(){ ventana(S.av||[], 'Para revisar'); }, filtros:function(){ S.fil=!S.fil; renderAtc(); }, mas:function(){ S.tope=(S.tope||TOPE)+TOPE; renderAtc(); },
  todo:function(){ var b=document.querySelector('#atc-mode [data-val=todo]'); if(b) b.click(); } };
})();
