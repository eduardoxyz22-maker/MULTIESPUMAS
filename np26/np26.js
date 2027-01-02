/* 🧾✨ NUEVO PEDIDO con el diseño 26 de Jarvis (31/12). Solo presentación: los campos, las reglas y el guardado son los de siempre (pedidos.html).
   Los campos se MUDAN, no se copian. Lo único nuevo es `NP26.revisar`: la ficha «Revisar pedido», que se arma con el pedido YA armado por `submitPedido`
   (lo mismo que se va a guardar), después de todas sus reglas y preguntas y antes de guardar. Al cambiarlo, subir `NP26_V`. `tests/test_np26.js`. */
(function(){
'use strict';
if(window.NP26) return;
var ICO=/*ICO*/{"ArrowLeft":"<path d=\"m12 19-7-7 7-7\" /><path d=\"M19 12H5\" />","ArrowUpRight":"<path d=\"M7 7h10v10\" /><path d=\"M7 17 17 7\" />","Banknote":"<rect width=\"20\" height=\"12\" x=\"2\" y=\"6\" rx=\"2\" /><circle cx=\"12\" cy=\"12\" r=\"2\" /><path d=\"M6 12h.01M18 12h.01\" />","Building2":"<path d=\"M10 12h4\" /><path d=\"M10 8h4\" /><path d=\"M14 21v-3a2 2 0 0 0-4 0v3\" /><path d=\"M6 10H4a2 2 0 0 0-2 2v7a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V9a2 2 0 0 0-2-2h-2\" /><path d=\"M6 21V5a2 2 0 0 1 2-2h8a2 2 0 0 1 2 2v16\" />","BusFront":"<path d=\"M4 6 2 7\" /><path d=\"M10 6h4\" /><path d=\"m22 7-2-1\" /><rect width=\"16\" height=\"16\" x=\"4\" y=\"3\" rx=\"2\" /><path d=\"M4 11h16\" /><path d=\"M8 15h.01\" /><path d=\"M16 15h.01\" /><path d=\"M6 19v2\" /><path d=\"M18 21v-2\" />","CalendarCheck":"<path d=\"M8 2v4\" /><path d=\"M16 2v4\" /><rect width=\"18\" height=\"18\" x=\"3\" y=\"4\" rx=\"2\" /><path d=\"M3 10h18\" /><path d=\"m9 16 2 2 4-4\" />","CalendarDays":"<path d=\"M8 2v4\" /><path d=\"M16 2v4\" /><rect width=\"18\" height=\"18\" x=\"3\" y=\"4\" rx=\"2\" /><path d=\"M3 10h18\" /><path d=\"M8 14h.01\" /><path d=\"M12 14h.01\" /><path d=\"M16 14h.01\" /><path d=\"M8 18h.01\" /><path d=\"M12 18h.01\" /><path d=\"M16 18h.01\" />","Check":"<path d=\"M20 6 9 17l-5-5\" />","ChevronDown":"<path d=\"m6 9 6 6 6-6\" />","ChevronLeft":"<path d=\"m15 18-6-6 6-6\" />","ChevronRight":"<path d=\"m9 18 6-6-6-6\" />","CircleCheck":"<circle cx=\"12\" cy=\"12\" r=\"10\" /><path d=\"m9 12 2 2 4-4\" />","CircleCheckBig":"<path d=\"M21.801 10A10 10 0 1 1 17 3.335\" /><path d=\"m9 11 3 3L22 4\" />","CircleHelp":"<circle cx=\"12\" cy=\"12\" r=\"10\" /><path d=\"M9.09 9a3 3 0 0 1 5.83 1c0 2-3 3-3 3\" /><path d=\"M12 17h.01\" />","ClipboardCheck":"<rect width=\"8\" height=\"4\" x=\"8\" y=\"2\" rx=\"1\" ry=\"1\" /><path d=\"M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2\" /><path d=\"m9 14 2 2 4-4\" />","ClipboardList":"<rect width=\"8\" height=\"4\" x=\"8\" y=\"2\" rx=\"1\" ry=\"1\" /><path d=\"M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2\" /><path d=\"M12 11h4\" /><path d=\"M12 16h4\" /><path d=\"M8 11h.01\" /><path d=\"M8 16h.01\" />","Clock":"<path d=\"M12 6v6l4 2\" /><circle cx=\"12\" cy=\"12\" r=\"10\" />","CopyPlus":"<line x1=\"15\" x2=\"15\" y1=\"12\" y2=\"18\" /><line x1=\"12\" x2=\"18\" y1=\"15\" y2=\"15\" /><rect width=\"14\" height=\"14\" x=\"8\" y=\"8\" rx=\"2\" ry=\"2\" /><path d=\"M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2\" />","CreditCard":"<rect width=\"20\" height=\"14\" x=\"2\" y=\"5\" rx=\"2\" /><line x1=\"2\" x2=\"22\" y1=\"10\" y2=\"10\" />","FileText":"<path d=\"M15 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7Z\" /><path d=\"M14 2v4a2 2 0 0 0 2 2h4\" /><path d=\"M10 9H8\" /><path d=\"M16 13H8\" /><path d=\"M16 17H8\" />","Files":"<path d=\"M15 2a2 2 0 0 1 1.414.586l4 4A2 2 0 0 1 21 8v7a2 2 0 0 1-2 2h-8a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2z\" /><path d=\"M15 2v4a2 2 0 0 0 2 2h4\" /><path d=\"M5 7a2 2 0 0 0-2 2v11a2 2 0 0 0 2 2h8a2 2 0 0 0 1.732-1\" />","Gift":"<rect x=\"3\" y=\"8\" width=\"18\" height=\"4\" rx=\"1\" /><path d=\"M12 8v13\" /><path d=\"M19 12v7a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2v-7\" /><path d=\"M7.5 8a2.5 2.5 0 0 1 0-5A4.8 8 0 0 1 12 8a4.8 8 0 0 1 4.5-5 2.5 2.5 0 0 1 0 5\" />","HandCoins":"<path d=\"M11 15h2a2 2 0 1 0 0-4h-3c-.6 0-1.1.2-1.4.6L3 17\" /><path d=\"m7 21 1.6-1.4c.3-.4.8-.6 1.4-.6h4c1.1 0 2.1-.4 2.8-1.2l4.6-4.4a2 2 0 0 0-2.75-2.91l-4.2 3.9\" /><path d=\"m2 16 6 6\" /><circle cx=\"16\" cy=\"9\" r=\"2.9\" /><circle cx=\"6\" cy=\"5\" r=\"3\" />","Hash":"<line x1=\"4\" x2=\"20\" y1=\"9\" y2=\"9\" /><line x1=\"4\" x2=\"20\" y1=\"15\" y2=\"15\" /><line x1=\"10\" x2=\"8\" y1=\"3\" y2=\"21\" /><line x1=\"16\" x2=\"14\" y1=\"3\" y2=\"21\" />","Headphones":"<path d=\"M3 14h3a2 2 0 0 1 2 2v3a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-7a9 9 0 0 1 18 0v7a2 2 0 0 1-2 2h-1a2 2 0 0 1-2-2v-3a2 2 0 0 1 2-2h3\" />","Info":"<circle cx=\"12\" cy=\"12\" r=\"10\" /><path d=\"M12 16v-4\" /><path d=\"M12 8h.01\" />","Landmark":"<path d=\"M10 18v-7\" /><path d=\"M11.12 2.198a2 2 0 0 1 1.76.006l7.866 3.847c.476.233.31.949-.22.949H3.474c-.53 0-.695-.716-.22-.949z\" /><path d=\"M14 18v-7\" /><path d=\"M18 18v-7\" /><path d=\"M3 22h18\" /><path d=\"M6 18v-7\" />","ListChecks":"<path d=\"M13 5h8\" /><path d=\"M13 12h8\" /><path d=\"M13 19h8\" /><path d=\"m3 17 2 2 4-4\" /><path d=\"m3 7 2 2 4-4\" />","LockKeyhole":"<circle cx=\"12\" cy=\"16\" r=\"1\" /><rect x=\"3\" y=\"10\" width=\"18\" height=\"12\" rx=\"2\" /><path d=\"M7 10V7a5 5 0 0 1 10 0v3\" />","MapPin":"<path d=\"M20 10c0 4.993-5.539 10.193-7.399 11.799a1 1 0 0 1-1.202 0C9.539 20.193 4 14.993 4 10a8 8 0 0 1 16 0\" /><circle cx=\"12\" cy=\"10\" r=\"3\" />","MapPinned":"<path d=\"M18 8c0 3.613-3.869 7.429-5.393 8.795a1 1 0 0 1-1.214 0C9.87 15.429 6 11.613 6 8a6 6 0 0 1 12 0\" /><circle cx=\"12\" cy=\"8\" r=\"2\" /><path d=\"M8.714 14h-3.71a1 1 0 0 0-.948.683l-2.004 6A1 1 0 0 0 3 22h18a1 1 0 0 0 .948-1.316l-2-6a1 1 0 0 0-.949-.684h-3.712\" />","Moon":"<path d=\"M20.985 12.486a9 9 0 1 1-9.473-9.472c.405-.022.617.46.402.803a6 6 0 0 0 8.268 8.268c.344-.215.825-.004.803.401\" />","NotebookPen":"<path d=\"M13.4 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-7.4\" /><path d=\"M2 6h4\" /><path d=\"M2 10h4\" /><path d=\"M2 14h4\" /><path d=\"M2 18h4\" /><path d=\"M21.378 5.626a1 1 0 1 0-3.004-3.004l-5.01 5.012a2 2 0 0 0-.506.854l-.837 2.87a.5.5 0 0 0 .62.62l2.87-.837a2 2 0 0 0 .854-.506z\" />","Package":"<path d=\"M11 21.73a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73z\" /><path d=\"M12 22V12\" /><polyline points=\"3.29 7 12 12 20.71 7\" /><path d=\"m7.5 4.27 9 5.15\" />","PackageCheck":"<path d=\"m16 16 2 2 4-4\" /><path d=\"M21 10V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l2-1.14\" /><path d=\"m7.5 4.27 9 5.15\" /><polyline points=\"3.29 7 12 12 20.71 7\" /><line x1=\"12\" x2=\"12\" y1=\"22\" y2=\"12\" />","PackagePlus":"<path d=\"M16 16h6\" /><path d=\"M19 13v6\" /><path d=\"M21 10V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l2-1.14\" /><path d=\"m7.5 4.27 9 5.15\" /><polyline points=\"3.29 7 12 12 20.71 7\" /><line x1=\"12\" x2=\"12\" y1=\"22\" y2=\"12\" />","Pencil":"<path d=\"M21.174 6.812a1 1 0 0 0-3.986-3.987L3.842 16.174a2 2 0 0 0-.5.83l-1.321 4.352a.5.5 0 0 0 .623.622l4.353-1.32a2 2 0 0 0 .83-.497z\" /><path d=\"m15 5 4 4\" />","PencilLine":"<path d=\"M13 21h8\" /><path d=\"m15 5 4 4\" /><path d=\"M21.174 6.812a1 1 0 0 0-3.986-3.987L3.842 16.174a2 2 0 0 0-.5.83l-1.321 4.352a.5.5 0 0 0 .623.622l4.353-1.32a2 2 0 0 0 .83-.497z\" />","Phone":"<path d=\"M13.832 16.568a1 1 0 0 0 1.213-.303l.355-.465A2 2 0 0 1 17 15h3a2 2 0 0 1 2 2v3a2 2 0 0 1-2 2A18 18 0 0 1 2 4a2 2 0 0 1 2-2h3a2 2 0 0 1 2 2v3a2 2 0 0 1-.8 1.6l-.468.351a1 1 0 0 0-.292 1.233 14 14 0 0 0 6.392 6.384\" />","PhoneCall":"<path d=\"M13 2a9 9 0 0 1 9 9\" /><path d=\"M13 6a5 5 0 0 1 5 5\" /><path d=\"M13.832 16.568a1 1 0 0 0 1.213-.303l.355-.465A2 2 0 0 1 17 15h3a2 2 0 0 1 2 2v3a2 2 0 0 1-2 2A18 18 0 0 1 2 4a2 2 0 0 1 2-2h3a2 2 0 0 1 2 2v3a2 2 0 0 1-.8 1.6l-.468.351a1 1 0 0 0-.292 1.233 14 14 0 0 0 6.392 6.384\" />","Plus":"<path d=\"M5 12h14\" /><path d=\"M12 5v14\" />","QrCode":"<rect width=\"5\" height=\"5\" x=\"3\" y=\"3\" rx=\"1\" /><rect width=\"5\" height=\"5\" x=\"16\" y=\"3\" rx=\"1\" /><rect width=\"5\" height=\"5\" x=\"3\" y=\"16\" rx=\"1\" /><path d=\"M21 16h-3a2 2 0 0 0-2 2v3\" /><path d=\"M21 21v.01\" /><path d=\"M12 7v3a2 2 0 0 1-2 2H7\" /><path d=\"M3 12h.01\" /><path d=\"M12 3h.01\" /><path d=\"M12 16v.01\" /><path d=\"M16 12h1\" /><path d=\"M21 12v.01\" /><path d=\"M12 21v-1\" />","ReceiptText":"<path d=\"M4 2v20l2-1 2 1 2-1 2 1 2-1 2 1 2-1 2 1V2l-2 1-2-1-2 1-2-1-2 1-2-1-2 1Z\" /><path d=\"M14 8H8\" /><path d=\"M16 12H8\" /><path d=\"M13 16H8\" />","RotateCcw":"<path d=\"M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8\" /><path d=\"M3 3v5h5\" />","ShieldCheck":"<path d=\"M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.72a1.17 1.17 0 0 1 1.52 0C14.51 3.81 17 5 19 5a1 1 0 0 1 1 1z\" /><path d=\"m9 12 2 2 4-4\" />","ShoppingBag":"<path d=\"M16 10a4 4 0 0 1-8 0\" /><path d=\"M3.103 6.034h17.794\" /><path d=\"M3.4 5.467a2 2 0 0 0-.4 1.2V20a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6.667a2 2 0 0 0-.4-1.2l-2-2.667A2 2 0 0 0 17 2H7a2 2 0 0 0-1.6.8z\" />","Sparkles":"<path d=\"M11.017 2.814a1 1 0 0 1 1.966 0l1.051 5.558a2 2 0 0 0 1.594 1.594l5.558 1.051a1 1 0 0 1 0 1.966l-5.558 1.051a2 2 0 0 0-1.594 1.594l-1.051 5.558a1 1 0 0 1-1.966 0l-1.051-5.558a2 2 0 0 0-1.594-1.594l-5.558-1.051a1 1 0 0 1 0-1.966l5.558-1.051a2 2 0 0 0 1.594-1.594z\" /><path d=\"M20 2v4\" /><path d=\"M22 4h-4\" /><circle cx=\"4\" cy=\"20\" r=\"2\" />","Store":"<path d=\"M15 21v-5a1 1 0 0 0-1-1h-4a1 1 0 0 0-1 1v5\" /><path d=\"M17.774 10.31a1.12 1.12 0 0 0-1.549 0 2.5 2.5 0 0 1-3.451 0 1.12 1.12 0 0 0-1.548 0 2.5 2.5 0 0 1-3.452 0 1.12 1.12 0 0 0-1.549 0 2.5 2.5 0 0 1-3.77-3.248l2.889-4.184A2 2 0 0 1 7 2h10a2 2 0 0 1 1.653.873l2.895 4.192a2.5 2.5 0 0 1-3.774 3.244\" /><path d=\"M4 10.95V19a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-8.05\" />","Sun":"<circle cx=\"12\" cy=\"12\" r=\"4\" /><path d=\"M12 2v2\" /><path d=\"M12 20v2\" /><path d=\"m4.93 4.93 1.41 1.41\" /><path d=\"m17.66 17.66 1.41 1.41\" /><path d=\"M2 12h2\" /><path d=\"M20 12h2\" /><path d=\"m6.34 17.66-1.41 1.41\" /><path d=\"m19.07 4.93-1.41 1.41\" />","Tag":"<path d=\"M12.586 2.586A2 2 0 0 0 11.172 2H4a2 2 0 0 0-2 2v7.172a2 2 0 0 0 .586 1.414l8.704 8.704a2.426 2.426 0 0 0 3.42 0l6.58-6.58a2.426 2.426 0 0 0 0-3.42z\" /><circle cx=\"7.5\" cy=\"7.5\" r=\".5\" fill=\"currentColor\" />","TrendingUp":"<path d=\"M16 7h6v6\" /><path d=\"m22 7-8.5 8.5-5-5L2 17\" />","TriangleAlert":"<path d=\"m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3\" /><path d=\"M12 9v4\" /><path d=\"M12 17h.01\" />","Truck":"<path d=\"M14 18V6a2 2 0 0 0-2-2H4a2 2 0 0 0-2 2v11a1 1 0 0 0 1 1h2\" /><path d=\"M15 18H9\" /><path d=\"M19 18h2a1 1 0 0 0 1-1v-3.65a1 1 0 0 0-.22-.624l-3.48-4.35A1 1 0 0 0 17.52 8H14\" /><circle cx=\"17\" cy=\"18\" r=\"2\" /><circle cx=\"7\" cy=\"18\" r=\"2\" />","Undo2":"<path d=\"M9 14 4 9l5-5\" /><path d=\"M4 9h10.5a5.5 5.5 0 0 1 5.5 5.5a5.5 5.5 0 0 1-5.5 5.5H11\" />","UserRound":"<circle cx=\"12\" cy=\"8\" r=\"5\" /><path d=\"M20 21a8 8 0 0 0-16 0\" />","Wallet":"<path d=\"M19 7V4a1 1 0 0 0-1-1H5a2 2 0 0 0 0 4h15a1 1 0 0 1 1 1v4h-3a2 2 0 0 0 0 4h3a1 1 0 0 0 1-1v-2a1 1 0 0 0-1-1\" /><path d=\"M3 5v14a2 2 0 0 0 2 2h15a1 1 0 0 0 1-1v-4\" />","Wrench":"<path d=\"M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.106-3.105c.32-.322.863-.22.983.218a6 6 0 0 1-8.259 7.057l-7.91 7.91a1 1 0 0 1-2.999-3l7.91-7.91a6 6 0 0 1 7.057-8.259c.438.12.54.662.219.984z\" />","X":"<path d=\"M18 6 6 18\" /><path d=\"m6 6 12 12\" />"}/*ICO*/;
function ic(n, c){ return '<svg class="np-i'+(c?(' '+c):'')+'" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+(ICO[n]||'')+'</svg>'; }
var $=function(id){ return document.getElementById(id); }, V=function(id){ return String(($(id)||{}).value||'').trim(); };
var bs=function(n){ return iasBs(n); };
var DIAS=['Domingo','Lunes','Martes','Miércoles','Jueves','Viernes','Sábado'], DIAC=['Dom','Lun','Mar','Mié','Jue','Vie','Sáb'];
var dia=function(f){ return DIAS[dowDe(f)]+' '+f.slice(8,10)+'/'+f.slice(5,7); };
var turnoTxt=function(t){ t=normTurno(t||''); return t==='PM' ? 'Tarde (PM)' : (t==='AM' ? 'Mañana (AM)' : ''); };
var ini=function(v){ return String(v||'?').split(/\s+/).filter(Boolean).slice(0,2).map(function(w){ return w[0]; }).join('').toUpperCase(); };
var tipoAhora=function(){ return VENTA_TIENDA ? 'TIENDA' : docTipoSel(); };
var ARMADO=false, OK='', ADEL=false, VISTO='', DIAS_VER=14;

/* ───────── armar: una sola vez, sobre los cuatro bloques de `fpArmar` ───────── */
var PASO=[['Cliente','UserRound'],['Productos','Package'],['Entrega','Truck'],['Cobro','Wallet']];
function cuerpo(n){ return document.querySelector('#fp-'+n+' .fp-cuerpo'); }
function campo(id){ var e=$(id); return e ? e.closest('.field') : null; }
function mk(h){ var d=document.createElement('div'); d.innerHTML=h; return d.firstElementChild; }
function extra(id, icono, titulo, nodo){
  var d=mk('<div class="np-ex" id="'+id+'"><button type="button" class="np-ex-t" aria-expanded="false">'+ic(icono)+'<b>'+titulo+'</b><span class="np-ex-v"></span>'+ic('ChevronDown','np-fl')+'</button><div class="np-ex-b"></div></div>');
  d.querySelector('.np-ex-b').appendChild(nodo);
  d.querySelector('.np-ex-t').addEventListener('click', function(){ d._mano=!d.classList.contains('on'); abrirExtra(d, d._mano); if(d._mano){ var i=d.querySelector('.np-ex-b input'); if(i) i.focus({preventScroll:true}); } });
  return d;
}
function abrirExtra(d, on){ if(d.classList.contains('on')===!!on) return; d.classList.toggle('on', !!on); d.querySelector('.np-ex-t').setAttribute('aria-expanded', on?'true':'false'); }
function armar(){
  if(ARMADO) return true;
  /* ⚠️ `formNuevoHuella` lee los campos en el orden en que están: al mudarlos, un formulario vacío parecía «un pedido a medio llenar». */
  var vacio=!!FORM_NUEVO_BASE && formNuevoHuella()===FORM_NUEVO_BASE;
  if(!fpArmar()) return false;
  var vf=$('view-form'), card=vf.querySelector('.form-card'), c1=cuerpo(1), c3=cuerpo(3), c4=cuerpo(4);
  var gOc=campo('f-oc').parentNode, wCli=$('wrap-cliente'), wNota=$('wrap-nota'), fFec=campo('f-fecha'), gTur=campo('f-turno').parentNode, wGar=$('wrap-garantia'), wFac=$('wrap-factura'), wPag=campo('f-pagado'), nopago=$('wrap-nopago');
  if(!c1 || !c3 || !c4 || !gOc || !wCli || !wNota || !fFec || !gTur || !wGar || !wFac || !wPag || !nopago) return false;
  PASO.forEach(function(p,i){ var s=$('fp-'+(i+1)); s.setAttribute('data-np', i+1); var cab=s.querySelector('.fp-cab'); cab.insertBefore(mk('<span class="np-ic">'+ic(p[1])+'</span>'), cab.firstChild); cab.querySelector('b').textContent=p[0]; });
  /* Cliente: qué es y quién lo carga · el cliente · la nota con su foto */
  var gF=fFec.parentNode; c1.insertBefore(gOc, c1.firstChild);
  var tip=mk('<div class="field np-tipo"><label class="lb">¿Qué vas a cargar?</label></div>'); tip.appendChild($('f-doc-tipo')); c1.insertBefore(tip, gOc); gOc.insertBefore(campo('f-vendedor'), gOc.firstChild);
  gOc.classList.add('np-doc'); wCli.classList.add('np-cli');
  c1.appendChild(wNota); wNota.classList.add('np-nota');
  /* Entrega: el día y el turno juntos; garantía y factura en dos renglones que se abren */
  c3.insertBefore(gTur, c3.firstChild); gTur.classList.add('np-cuando'); gTur.insertBefore(fFec, gTur.firstChild);
  if($('fx-dias')) c3.insertBefore($('fx-dias'), gTur); c3.insertBefore(mk('<div id="np-camm" class="np-camm solo-entrega"></div>'), gTur.nextSibling);
  var ex=mk('<div class="np-exs" id="np-exs"></div>'); ex.appendChild(extra('np-gar','ShieldCheck','Garantía',wGar)); ex.appendChild(extra('np-fac','ReceiptText','Factura con NIT',wFac)); c3.appendChild(ex);
  if(gF && gF!==gTur && !gF.children.length) gF.remove();
  /* Cobro: tres respuestas en vez de SÍ/NO, y las cuentas a la vista */
  var tres=mk('<div class="field" id="np-tres"><label class="lb" id="np-tres-lb">¿Cuánto pagó el cliente?</label><div class="np-seg3" role="group" aria-labelledby="np-tres-lb">'+
    '<button type="button" data-q="0">'+ic('HandCoins')+'<span>Nada todavía<small>paga al recibir</small></span></button><button type="button" data-q="1">'+ic('Wallet')+'<span>Dejó un adelanto<small>falta el resto</small></span></button><button type="button" data-q="2">'+ic('CircleCheck')+'<span>Pagó todo<small>no debe nada</small></span></button></div></div>');
  wPag.parentNode.insertBefore(tres, wPag); wPag.classList.add('np-viejo'); tres.addEventListener('click', function(e){ var b=e.target.closest('button[data-q]'); if(b) pagoElegir(+b.getAttribute('data-q')); });
  nopago.parentNode.insertBefore(mk('<div class="np-plata" id="np-plata" hidden></div>'), nopago.nextSibling);
  $('wrap-cobro-todo').appendChild(mk('<div class="np-cobrar" id="np-cobrar" hidden></div>'));
  /* Observaciones: su propio recuadro (también en una ATC o una reposición, que no llevan Cobro) */
  var obs=campo('f-obs'), sec=obs.previousElementSibling, sO=mk('<section class="fp-paso np-obs no-cot" id="np-obs" data-np="5"><header class="fp-cab"><span class="np-ic">'+ic('NotebookPen')+'</span><div><b>Observaciones</b></div><span class="np-opc">Opcional</span></header><div class="fp-cuerpo"></div></section>');
  obs.parentNode.insertBefore(sO, obs); sO.querySelector('.fp-cuerpo').appendChild(obs); if(sec && sec.classList.contains('sec')) sec.classList.add('np-viejo');
  var pie=$('f-submit').parentNode; pie.classList.add('np-pie'); pie.insertBefore(mk('<div class="np-pie-t" id="np-pie-t"></div>'), pie.firstChild);
  if($('fx-mes')) card.appendChild($('fx-mes'));
  vf.insertBefore(mk('<div id="np-bar" class="np-bar no-print"></div>'), vf.firstChild);
  new MutationObserver(botones).observe($('f-submit'), { childList:true, characterData:true, subtree:true });
  $('f-acuenta').addEventListener('input', function(e){ if(e.isTrusted || document.activeElement===e.target) ADEL=true; });   // borrar el monto para corregirlo no esconde el campo
  var act=true; new MutationObserver(function(){ var a=vf.classList.contains('active'); if(a && !act) setTimeout(function(){ try{ fpPintar(); fxFormPintar(); }catch(e){} }, 0); if(!a){ sacOlvidar(); if(ABIERTA) ABIERTA(); } act=a; }).observe(vf, { attributes:true, attributeFilter:['class'] });   // al volver de otra pestaña
  iconosCampo(); prefPoner(); vf.addEventListener('keydown', seguirCampo);
  vestir(); if(vacio) FORM_NUEVO_BASE=formNuevoHuella(); ARMADO=true; return true;
}
/* Dibujos en vez de emojis en los botones fijos y en los nombres de los campos (mismo texto, mismo data-val). */
var ICB={ 'f-doc-tipo':{OC:'Truck',ATC:'Headphones',RPT:'PackagePlus',COT:'Tag',TIENDA:'ShoppingBag'}, 'f-metodo':{Efectivo:'Banknote',QR:'QrCode',Tarjeta:'CreditCard'}, 'f-metodo2':{Efectivo:'Banknote',QR:'QrCode',Tarjeta:'CreditCard'}, 'f-pcob':{E:'Banknote',Q:'QrCode',T:'CreditCard'}, 'f-atc-tipo':{gar:'ShieldCheck',stc:'Wrench'} };
var EMO=/^[\s\u200d\ufe0f\u{1F000}-\u{1FAFF}\u2190-\u21ff\u2300-\u27bf\u2b00-\u2bff]+/u;
function limpio(n){ if(n && n.nodeType===3 && EMO.test(n.nodeValue) && n.nodeValue.trim()){ var t=n.nodeValue.replace(EMO,''); if(t!==n.nodeValue) n.nodeValue=t; } }
/* 🛍️ (02/01/2027, dueño: «cotizar ya está arriba… en vez de cotizar, abajo pongamos botón venta de tienda» y «a esos botones les falta color, para distinguir
   rápido») El 4º botón es «Venta de tienda»; «Cotización» aparece en su lugar solo mientras se cotiza (se entra por «Cotizar», arriba). Cada uno con su color.
   Lo escrito queda: pasar de OC a tienda (o volver) no borra nada; lo de la entrega se esconde y una venta de tienda no lo guarda. */
function aTienda(){
  if(VENTA_TIENDA || EDIT_ID) return; var b=$('f-submit'); if(b && b.disabled){ toast('Hay un pedido enviándose. Esperá el resultado.','err',5000); return; }
  if(docTipoSel()!=='OC' || COT_VENTA){ abrirVentaTienda(); return; }   // de una ATC o RPT, o de una cotización: la pregunta de siempre
  VENTA_TIENDA=true; sugerirTiendaSuc(); pintarModoTienda(); try{ fxFormPintar(); }catch(e){} pintar();
}
function tipos(){
  var c=$('f-doc-tipo'); if(!c) return; var t=c.querySelector('[data-val="TIENDA"]'), q=c.querySelector('[data-val="COT"]'), cot=docTipoSel()==='COT', ti=!!VENTA_TIENDA;
  if(!t){ t=document.createElement('button'); t.type='button'; t.setAttribute('data-val','TIENDA'); t.title='El cliente se lo lleva del local: sin fecha de entrega ni cupo'; t.textContent='Venta de tienda'; t.addEventListener('click', aTienda); c.appendChild(t); }
  if(q) q.hidden=!cot; t.hidden=cot || (!!EDIT_ID && !ti); c.classList.toggle('es-tienda', ti); c.classList.toggle('tres', t.hidden && !cot);
  var SUB={ OC:['Entrega a domicilio','Una venta que se entrega en la casa del cliente: lleva día, turno y dirección'], ATC:['Reclamo o garantía','Atención al cliente: se recoge, se repara y se devuelve'], RPT:['Reposición de tienda','Pedir productos a fábrica para tu tienda: no es una venta'], TIENDA:['Se lo lleva ahora','El cliente se lo lleva del local: sin fecha de entrega ni cupo'], COT:['Precio para pensarlo','Para el cliente que pide precio: no es una venta ni aparta stock'] };
  [].forEach.call(c.querySelectorAll('button'), function(b){ var u=SUB[b.getAttribute('data-val')]; if(u && !b.hasAttribute('data-s')){ b.setAttribute('data-s', u[0]); b.title=u[0]+'. '+u[1]; } var on=b===t ? ti : (!ti && b.classList.contains('active')); b.setAttribute('aria-pressed', on?'true':'false'); });
}
function vestir(){
  tipos();
  Object.keys(ICB).forEach(function(id){ [].forEach.call(document.querySelectorAll('#'+id+' button'), function(b){ var i=ICB[id][b.getAttribute('data-val')]; if(!i || b.querySelector('.np-i')) return; limpio(b.firstChild); b.insertBefore(mk(ic(i)), b.firstChild); }); });
  [].forEach.call(document.querySelectorAll('#f-banco button,#f-banco2 button'), function(b){ if(!b.querySelector('.np-i')){ limpio(b.firstChild); b.insertBefore(mk(ic('Landmark')), b.firstChild); } });
  var IF={ una:'Phone', media:'Clock', edif:'Building2', paga:'HandCoins', bolsa:'ShoppingBag' }; [].forEach.call(document.querySelectorAll('#frq .frq-i'), function(e,i){ if(!e.querySelector('.np-i')) e.innerHTML=ic([IF.una,IF.media,IF.edif,IF.paga,IF.bolsa][i]||'Plus'); });
  [].forEach.call(document.querySelectorAll('#view-form .fp-cuerpo .lb, #view-form .fp-cuerpo .avc-chk, #view-form .vd-flota-sw'), function(l){ [].forEach.call(l.childNodes, limpio); });
}
/* El botón dice lo que hace ahora: primero se revisa. (Los textos de siempre los sigue poniendo el panel.) */
var BOT={ 'Guardar pedido':'Revisar pedido', 'Guardar cambios':'Revisar cambios', 'Registrar venta de tienda':'Revisar venta de tienda' };
function botones(){
  if(!np26On()) return; var b=$('f-submit'), n=BOT[b.textContent]; if(n) b.innerHTML=ic('ClipboardCheck')+n;
  var q=$('f-submit-prox'); if(q && /^💾/.test(q.textContent)) q.innerHTML=ic('CopyPlus')+'Revisar y cargar la próxima';
}

/* ───────── cuánto pagó: toca los controles de siempre ───────── */
function pagoAhora(){ return segVal('f-pagado')==='SI' ? 2 : ((montoForm('f-acuenta')>0 || ADEL) ? 1 : 0); }
/* un botón que tocó la persona vale como si lo hubiera escrito: el saldo sigue a los productos y al adelanto (`TOT_AUTO`) */
function seguirTotal(){ try{ TOT_AUTO.toc=true; $('f-saldo')._mano=false; pintarTotalProds(); }catch(e){} }
/* el adelanto de un botón: el saldo sigue a los productos. A Eduardo y ROHO nadie les exige que los precios den con la venta: ahí se conserva el total que ya tenía (a cuenta + saldo). */
function adelanto(v){
  var a0=montoForm('f-acuenta'), t0=r2(a0+montoForm('f-saldo')), lite=esVendedorLite(V('f-vendedor')); poner('f-acuenta', String(v));
  if(lite && t0>0.005){ $('f-saldo').value=r2(Math.max(0, t0-(montoForm('f-acuenta')))); $('f-saldo').dispatchEvent(new Event('change',{bubbles:true})); $('f-saldo')._mano=true; } else seguirTotal();
}
function poner(id, v){ var e=$(id); e.value=v; e.dispatchEvent(new Event('input',{bubbles:true})); e.dispatchEvent(new Event('change',{bubbles:true})); }
function clic(q, v){ var b=document.querySelector('#'+q+' button[data-val="'+v+'"]'); if(b && !b.classList.contains('active')) b.click(); }
/* «Nada todavía» pone el adelanto en 0: se guarda lo que había para que «Dejó un adelanto» lo reponga (también al editar una venta con pagos). */
var ANT=null;
function pagoElegir(q){
  if(q===2){ ADEL=false; clic('f-pagado','SI'); }
  else {
    clic('f-pagado','NO');
    if(q===0 && montoForm('f-acuenta')>0){ var s0=V('f-saldo'); ANT={ de:EDIT_ID||'', a:V('f-acuenta'), s:s0 }; adelanto('0'); ANT.d=V('f-saldo');
      if(FORM_COMPS.length){ renderCompForm(true); toast('Subiste un comprobante y ahora no hay ningún pago: si todavía no pagó, quitá la imagen.','err',7000); } }
    else if(q===1 && ANT && ANT.de===(EDIT_ID||'') && !(montoForm('f-acuenta')>0)){ var igual=V('f-saldo')===ANT.d; adelanto(ANT.a); if(igual && V('f-saldo')!==ANT.s) poner('f-saldo', ANT.s); ANT=null; }
    ADEL=(q===1); }
  pintar(); if(q===1){ var a=$('f-acuenta'); if(a && a.offsetParent){ a.focus({preventScroll:true}); if(!(montoForm(a)>0)) a.select(); } }
}

/* ───────── LO QUE SE MUEVE Y AYUDA (31/12, el video de Jarvis + mejoras propias) ───────── */
var PREF={ g:'me_np_grande', q:'me_np_quieto' }, pref=function(k){ try{ return localStorage.getItem(PREF[k])==='1'; }catch(e){ return false; } };
function prefPoner(){ var h=document.documentElement; h.classList.toggle('np-grande', pref('g')); h.classList.toggle('np-quieto', pref('q')); if(BLO) BLO.src=bloSrc(); }
function quieto(){ if(pref('q')) return true; try{ return matchMedia('(prefers-reduced-motion:reduce)').matches; }catch(e){ return false; } }
/* 👁 Lectura: letra grande y sin movimiento, en este aparato */
function lectura(b){
  var c=$('np-lec'); if(c){ c.remove(); b.setAttribute('aria-expanded','false'); return; }
  var fila=function(k, t, x){ return '<button type="button" role="switch" aria-checked="'+(pref(k)?'true':'false')+'" data-k="'+k+'"><span><b>'+t+'</b><small>'+x+'</small></span><i></i></button>'; };
  c=mk('<div id="np-lec" class="np-lec">'+fila('g','Letra grande','Más grande el pedido y la ficha')+fila('q','Sin movimiento','Apaga las animaciones')+'</div>'); $('np-bar').parentNode.insertBefore(c, $('np-bar').nextSibling); b.setAttribute('aria-expanded','true');
  c.addEventListener('click', function(e){ var x=e.target.closest('button'); if(!x) return; var k=x.dataset.k; try{ localStorage.setItem(PREF[k], pref(k)?'0':'1'); }catch(_e){} x.setAttribute('aria-checked', pref(k)?'true':'false'); prefPoner(); });
}
/* 🧭 el paso que estás viendo se ilumina */
var PASO_VE=0, MIRA=0;
function mirar(){
  if(MIRA) return; MIRA=requestAnimationFrame(function(){ MIRA=0; if(!ARMADO || !np26On() || !$('view-form').classList.contains('active')) return;
    var b=$('fp-barra'), linea=(b.offsetParent ? b.getBoundingClientRect().bottom : 0)+90, n=0, P=[1,2,3,4].filter(function(i){ var s=$('fp-'+i); return s && !s.hidden && s.offsetParent; });
    P.forEach(function(i){ if($('fp-'+i).getBoundingClientRect().top<linea) n=i; }); n=n||P[0]||1; if(window.scrollY>40 && window.innerHeight+window.scrollY>=document.documentElement.scrollHeight-4) n=P[P.length-1];
    if(n===PASO_VE && b.querySelector('.np-aqui')) return; PASO_VE=n;
    [].forEach.call(b.querySelectorAll('.fp-b'), function(x){ var on=x.getAttribute('onclick')==='fpIr('+n+')'; x.classList.toggle('np-aqui', on); if(on) x.setAttribute('aria-current','step'); else x.removeAttribute('aria-current'); });
    [1,2,3,4].forEach(function(i){ var s=$('fp-'+i); if(s) s.classList.toggle('np-aca', i===n); }); });
}
window.addEventListener('scroll', mirar, {passive:true}); window.addEventListener('resize', mirar);
/* 🧽 Bloki adentro del pedido: la misma imagen viva se muda de un dibujo al otro (así no arranca de nuevo con cada tecla) */
var BLO=null; function bloSrc(){ return 'mis25/arte/vendedor'+(document.documentElement.classList.contains('tema-navidad')?'':'_enero')+'.'+(quieto()?'png':'webp')+'?v=1'; }
function bloPoner(el){ var h=el.querySelector('.np-blo'); if(!h) return; if(!BLO){ BLO=new Image(); BLO.alt=''; BLO.width=92; BLO.height=92; BLO.src=bloSrc(); } h.appendChild(BLO); }
var DICE={ 'Cliente':'Empecemos por el nombre de tu cliente.', 'Celular':'Poné el celular: ahí le llega la confirmación.', 'Productos':'¿Qué lleva? Escribí el modelo o el código.', 'Zona':'¿A qué zona va? Pegá la ubicación y la pongo sola.', 'Fecha':'Elegí el día: a la izquierda ves los lugares.', 'Turno':'¿Mañana o tarde?', 'Nota':'Falta el N° de tu nota de venta.', 'Foto de la nota':'Sacale una foto a la nota de venta.', 'Saldo o pagado':'¿Cuánto pagó? Tocá una de las tres.', 'Comprobante':'Falta la foto del pago.', 'Con qué pagó':'¿Con qué pagó?', 'Segundo pago':'Completá el segundo pago: con qué, cuánto y la foto.', 'Banco':'¿A qué banco entró el QR?', 'Precios':'Poné el precio de cada producto.', 'Quién recibió el efectivo':'¿Quién recibió el efectivo?', 'Ubicación':'Fijate la ubicación: no la puedo leer.', 'Motivo':'¿Por qué reclama? Elegí el motivo.', 'Detalle':'Contá qué le pasa, con tus palabras.', 'Garantía o STC':'¿Es garantía o contra costo?', 'Fecha de compra':'¿Cuándo lo compró?', 'Qué se recoge':'¿Qué se le recoge?', 'Vale hasta':'¿Hasta cuándo vale el precio?', 'Vendedor':'Elegí tu nombre primero.' };
function dice(falta, o){ if(!falta.length) return '¡Todo listo! Revisalo y guardá.'; var k=falta[0][0];
  if(k==='Fecha' && avisaFormOn()) return '¿Qué día lo volvés a llamar?'; if(k==='Fecha' && docTipoSel()==='ATC' && atcProgBloq() && !UNLOCKED) return 'Programar ATC está bloqueado: avisale a Administración.';
  if(k==='Saldo o pagado' && segVal('f-pagado')==='SI' && !segVal('f-metodo')) k='Con qué pagó'; return DICE[k]||('Falta: '+k.charAt(0).toLowerCase()+k.slice(1)+'.'); }
/* ➕➖ la cantidad con dos botones */
function pasos(){
  [].forEach.call(document.querySelectorAll('#f-productos .prod-cant'), function(q){ if(q.parentNode.classList.contains('np-step')) return;
    var w=mk('<span class="np-step"><button type="button" data-d="-1" aria-label="Uno menos">−</button><button type="button" data-d="1" aria-label="Uno más">+</button></span>'); q.parentNode.insertBefore(w, q); w.insertBefore(q, w.lastChild); q.setAttribute('aria-label','Cantidad'); q.inputMode='numeric';
    w.addEventListener('click', function(e){ var b=e.target.closest('button'); if(!b) return; var n=Math.max(1, (parseInt(q.value,10)||0)+(+b.dataset.d)); if(String(n)===q.value) return; q.value=n; try{ TOT_AUTO.toc=true; }catch(_e){} q.dispatchEvent(new Event('input',{bubbles:true})); q.dispatchEvent(new Event('change',{bubbles:true})); try{ pintarTotalProds(); }catch(_e){} fxFormPintar(); }); });
  [].forEach.call(document.querySelectorAll('#f-productos .prod-del'), function(b){ if(b._np) return; b._np=1; b.addEventListener('click', sacado, true); });
}
/* ↩️ sacar un producto se puede deshacer (6 segundos) */
var SAC=null;
function sacado(e){
  var c=e.currentTarget.closest('.prod-card'), d=String((c.querySelector('.prod-desc')||{}).value||'').trim(); if(!d) return; var sig=c.nextElementSibling, caja=c.parentNode; sacOlvidar();
  setTimeout(function(){ if(c.isConnected) return; var a=mk('<div class="np-des" role="status"><span>Sacaste <b>'+esc(d)+'</b></span><button type="button">'+ic('Undo2')+'Deshacer</button></div>'); document.body.appendChild(a); SAC={ a:a, t:setTimeout(sacOlvidar, 6000) }; var de=EDIT_ID;
    a.querySelector('button').onclick=function(){ if(EDIT_ID!==de){ sacOlvidar(); return; } caja.insertBefore(c, sig && sig.parentNode===caja ? sig : null); sacOlvidar(); try{ refreshDelButtons(); pintarTotalProds(); saldoAvisosProgramar(); lpProgramar(); }catch(x){} c.dispatchEvent(new Event('change',{bubbles:true})); c.classList.add('np-vuelve'); fxFormPintar(); }; }, 0);
}
function sacOlvidar(){ if(SAC){ clearTimeout(SAC.t); SAC.a.remove(); SAC=null; } }
/* 📍 las zonas a las que más vende esta persona, a un toque */
var ZON={};
function zonas(){
  var c=$('np-zon'), v=nombreCanonico(V('f-vendedor')||''); if(!c){ c=mk('<div id="np-zon" class="np-chips" role="group" aria-label="Zonas a las que más vendés"></div>'); campo('f-zona').appendChild(c); c.addEventListener('click', function(e){ var b=e.target.closest('button'); if(b) poner('f-zona', b.textContent); }); }
  var k=v+'|'+(STATE||[]).length; if(ZON.k!==k){ var n={}, nom={}; (STATE||[]).forEach(function(p){ if(!p || !p.zona || esFilaSistema(p) || esRPT(p.oc) || (v && !mismoVendedor(p.vendedor, v))) return; var z=normNombre(p.zona); if(!z || /^(tienda|roho|por confirmar|no\b)/i.test(z)) return; n[z]=(n[z]||0)+1; nom[z]=nom[z]||zonaCanonica(p.zona)||p.zona; }); ZON={ k:k, L:Object.keys(n).sort(function(a,b){ return n[b]-n[a]; }).slice(0,5).map(function(z){ return nom[z]; }) }; }
  var hoy=normNombre(V('f-zona')); c.hidden=!v || !ZON.L.length || !!VENTA_TIENDA || docTipoSel()==='RPT' || docTipoSel()==='COT'; html(c, ZON.L.map(function(z){ var on=normNombre(z)===hoy; return '<button type="button" aria-pressed="'+(on?'true':'false')+'">'+esc(z)+'</button>'; }).join(''));
}
/* 💵 el adelanto de un toque */
function mitad(o){
  var c=$('np-mit'); if(!c){ c=mk('<div id="np-mit" class="np-chips"></div>'); $('f-acuenta').closest('.field').appendChild(c); c.addEventListener('click', function(e){ var b=e.target.closest('button'); if(b){ adelanto(b.dataset.m); fxFormPintar(); } }); }
  var ok=pagoAhora()===1 && o.tot>0 && !EDIT_ID && !o.ps.some(function(x){ return x.falta; }); c.hidden=!ok; if(ok) html(c, [[2,'La mitad'],[3,'Un tercio']].map(function(x){ var m=Math.round(o.tot/x[0]); return '<button type="button" data-m="'+m+'" aria-pressed="'+(Math.abs(o.acu-m)<0.005?'true':'false')+'">'+x[1]+' · '+bs(m)+'</button>'; }).join(''));
}
/* ⌨️ Enter pasa al campo que sigue (nunca guarda) */
function seguirCampo(e){
  if(e.key!=='Enter' || e.isComposing || e.defaultPrevented || e.ctrlKey || e.metaKey || e.shiftKey || !np26On()) return; var t=e.target; if(!t.matches('input:not([type=checkbox]):not([type=file]),select') || !t.closest('.fp-cuerpo')) return;
  var L=[].slice.call(document.querySelectorAll('#view-form .fp-cuerpo :is(input:not([type=checkbox]):not([type=file]),select,textarea)')).filter(function(x){ return x.offsetParent && !x.disabled && !x.readOnly && !(x.closest('.np-ex') && !x.closest('.np-ex.on')); });
  var i=L.indexOf(t), s=null; if(i<0) return; e.preventDefault(); for(var j=i+1;j<L.length;j++){ var x=L[j]; if(x.classList.contains('prod-codigo')) continue; if(!String(x.value||'').trim() || x.classList.contains('prod-cant') || x.id==='f-acuenta'){ s=x; break; } } s=s||L[i+1]; if(!s) return;
  s.focus({preventScroll:true}); if(s.select && s.tagName!=='SELECT') try{ s.select(); }catch(_e){} var r=s.getBoundingClientRect(); if(r.top<170 || r.bottom>innerHeight-110) window.scrollTo({ top:window.scrollY+r.top-innerHeight*.36, behavior:quieto()?'auto':'smooth' });
}
/* 🧠 Pegar el mensaje del cliente: lee celular, nombre, NIT, ubicación, zona, dirección y productos, y llena SOLO lo vacío. Se lee acá mismo: no sale de este aparato. */
var NUM={ un:1, una:1, dos:2, tres:3, cuatro:4, cinco:5, seis:6 };
var SALUDO=/^(?:(?:hola|buen(?:as|os)?(?:\s+(?:d[ií]as?|tardes?|noches?))?|quiero|quisiera|necesito|deseo|busco|dame|ser[ií]an?|son|por\s+favor|(?:un\s+)?pedido(?:\s+de)?)(?![a-záéíóúñ])[\s,.:;!¡¿?\-]*)+/i;
var PARECE=/\b(?:colch[oó]n(?:es)?|colchonetas?|som+ier(?:es|s)?|almohadas?|s[aá]banas?|protector(?:es)?|respaldar(?:es)?|cabeceras?|cubrecamas?|combos?)(?![a-záéíóúñ])/i;   // (01/01) parece un producto: si no se cargó, se dice
/* (01/01, revisión) Un renglón sin medida ni código que empieza con una cantidad («2 soft», «quiero 3 titanio») también se dice; y el que trae otro producto pegado («… y 2 almohadas») se avisa. */
var CANT_INI=/^(?:\d{1,2}|dos|tres|cuatro|cinco|seis)\s+(?:x\s+)?(?!(?:cuadras?|anillos?|d[ií]as?|horas?|hrs?|a[nñ]os?|mes(?:es)?|semanas?|minutos?|pisos?|km|metros|mts|veces|personas?|de|del|y|o|a|al|en|por|para)(?![a-záéíóúñ]))[a-záéíóúñ]{3,}/i;
var VERBO_N=/(?:^|[\s,.;:!¡¿?])(?:quiero|quisiera|necesito|deseo|busco|dame|m[aá]ndame|env[ií]ame|cot[ií]zame|llevo|son|ser[ií]an?|pedido\s+de)\s+(\d{1,2}|una?|dos|tres|cuatro|cinco|seis)\s+(?!plaz|plz|pl\b)(?=[a-záéíóúñ])/i;
var OTRO_MAS=new RegExp('(?:[\\s,](?:y|m[aá]s|con)\\s|\\+|,)\\s*(?:(?:\\d{1,2}|una?|dos|tres|cuatro|cinco|seis)\\s+(?!unid|unds?\\b|uds?\\b|plaz|plz|pl\\b|bs\\b|bolivianos|cm\\b|mts?\\b|metros|media\\b|a[nñ]os?\\b|mes(?:es)?\\b|d[ií]as?\\b|cuotas?\\b|pagos?\\b|veces\\b)[a-záéíóúñ]{3,}|(?:[a-záéíóúñ]+\\s+){0,2}'+PARECE.source+')', 'i');
function leerMensaje(tx){
  var R={ productos:[], dudas:[], parte:[] }, t=String(tx||'').replace(/\r/g,''), L=t.split('\n').map(function(x){ return x.trim(); }).filter(Boolean), m;
  if((m=t.match(/https?:\/\/[^\s]*(?:maps|goo\.gl|waze)[^\s]*/i))) R.maps=m[0].replace(/[).,;]+$/,''); else if((m=t.match(/-1[678]\.\d{3,}\s*,\s*-6[234]\.\d{3,}/))) R.maps=m[0]; else if((m=t.match(/\b[23456789CFGHJMPQRVWX]{4,8}\+[23456789CFGHJMPQRVWX]{2,3}\b/))) R.maps=m[0];
  var s=t.replace(/https?:\/\/\S+/g,' '); var sc=s.replace(/\b(?:nit|c\.?i\.?|carnet)\b[^\d\n]{0,6}\d{5,13}/ig,' '); if((m=sc.match(/(?:^|[^\d])(?:\+?591[\s-]?)?([67](?:[\s-]?\d){7})(?!\d)/))) R.celular=m[1].replace(/\D/g,'');
  if((m=s.match(/\b(?:nit|c\.?i\.?|carnet)\b[^\d\n]{0,6}(\d{5,13})/i))) R.nit=m[1];
  var tras=function(re){ for(var i=0;i<L.length;i++){ var k=L[i].match(re); if(k && k[1].trim()) return k[1].trim().replace(/[.,;]+$/,''); } return ''; };
  R.cliente=tras(/^(?:cliente|nombre(?:\s+y\s+apellido|\s+completo)?|a nombre de|soy|mi nombre es|recibe)\s*(?:es\s*)?[:\-]?\s+([a-záéíóúñ' ]{4,50})/i); R.facturar=tras(/^(?:factura(?:r)?\s*(?:a(?:\s+nombre\s+de)?)?|raz[oó]n social)\s*[:\-]\s*(.{3,60})/i); if(R.facturar) R.facturar=R.facturar.replace(/\s*[,\-]?\s*\bnit\b.*$/i,'');
  R.direccion=tras(/^(?:direcci[oó]n|dir\.?)\s*[:\-]?\s*(.{5,160})/i) || (L.filter(function(x){ return /^(?:calle|c\/|av\.?|avenida|barrio|b\/|condominio|urbanizaci[oó]n|edificio|entre)\b/i.test(x) && !/https?:/.test(x); })[0]||'');
  R.zona=tras(/^zona\s*[:\-]?\s*(.{3,40})/i); if(!R.zona){ var N=' '+normNombre(s)+' ', best=''; try{ zonasDeLista(STATE).forEach(function(z){ var k=normNombre(z); if(k.length>4 && N.indexOf(' '+k+' ')>=0 && k.length>best.length){ best=k; R.zona=z; } }); }catch(e){} }
  L.forEach(function(x0){ if(/https?:|^(?:cliente|nombre|direcci|dir\b|zona|nit|factur|cel|tel)/i.test(x0)) return;
    /* (01/01) «1.40x1.90» y «1,40 x 1,90» son 140x190 */
    var x=x0.replace(/(^|[^\d.,])(\d)[.,](\d{1,2})\s*(?:m|mts?|metros)?\.?\s*(?:[x×*]|por)\s*(\d)(?:[.,](\d{1,2}))?(?![\d.,]*\d)(?:\s*(?:m|mts?|metros)\b)?/gi, function(t, i, a, b, c, d){ a=+a*100+(+(b+'0').slice(0,2)); c=+c*100+(+((d||'')+'00').slice(0,2)); return a>=60 && a<=220 && c>=100 && c<=220 ? i+a+'x'+c : t; }).replace(/(\d)\s*(plz|plazas?|pl)\.?\s+y\s+media(?![a-záéíóúñ])/gi, '$1.5 $2');   // «1 plaza y media» = 1.5 plazas
    if(x0===R.direccion || /^(?:calle|c\/|av\.?|avenida|barrio|b\/|condominio|edificio)\b/i.test(x)) return;
    var cod=(x.match(/\b(CH\d{3,4}|COLT?\d{3,5})\b/i)||[])[1], med=/\d{2,3}\s*(?:cm)?\s*[x×*]\s*\d{2,3}|\d\s*(?:plz|plaza|pl\b)/i.test(x) ? medidaDeTexto(x) : '', no=function(){ R.dudas.push(x0); };
    if(!cod && !med){ if(PARECE.test(x) || CANT_INI.test(x.replace(/^[\-•*·]+\s*/,'').replace(SALUDO,''))) no(); return; }
    var meds=(x.match(/\d{2,3}\s*(?:cm)?\s*[x×*]\s*\d{2,3}/gi)||[]).map(medidaDeTexto); if(meds.some(function(z){ return z!==meds[0]; })){ no(); return; }   // dos productos en un renglón
    var y=x.replace(/^[\-•*·]+\s*/,'').replace(SALUDO,'').replace(/\b(dos|tres|cuatro|cinco|seis)\b(?=\s+(?:plazas?|unid))|^(una?|dos|tres|cuatro|cinco|seis)\b(?=\s)/gi, function(t){ return NUM[t.toLowerCase()]; }), q=1, pr=0, k=y.match(/^(\d{1,2})\s*(?:x\s+|un(?:idad(?:es)?)?\.?\s+|\s+)(?=[a-záéíóúñ])/i);
    if(k && !/^\d+\s*(?:plz|plaza|pl\b)/i.test(y)){ q=+k[1]; y=y.slice(k[0].length); }
    else if((k=y.match(VERBO_N))){ q=+k[1] || NUM[k[1].toLowerCase()] || 1; y=y.slice(k.index+k[0].length); }   // «Señor, quiero 2 soft…»: la cantidad va después del verbo
    y=y.replace(/\b(?:CH\d{3,4}|COLT?\d{3,5})\b/i,' ').replace(/\d{2,3}\s*(?:cm)?\s*[x×*]\s*\d{2,3}\s*(?:cm)?/gi,' ').replace(/\d+(?:[.,]\d+)?\s*(?:plz|plazas?|pl)\b\.?/i,' ');
    if((k=y.match(/\bcant(?:idad)?\b\.?\s*[:=]?\s*(\d{1,3})(?![\d.,]*\d)/i) || y.match(/\b(\d{1,3})\s*(?:unid(?:ad(?:es)?)?|unds?|uds?)\b\.?/i))){ q=+k[1]; y=y.replace(k[0],' '); }
    if((k=y.match(/\bprecio\b\s*(?:de\b|[:=])?\s*(?:bs\.?)?\s*(\d[\d.,]*)(?:\s*(?:bs|bolivianos)\b)?/i) || y.match(/\bbs\.?\s*(\d[\d.,]*)/i) || y.match(/(\d[\d.,]*)\s*(?:bs|bolivianos)\b/i) || y.match(/(\d[\d.,]*)\s*c\/u\b/i) || y.match(/\bc\/u\b\s*(?:de\s+|a\s+)?(?:bs\.?)?\s*(\d[\d.,]*)/i))){ pr=parseMonto(k[1].replace(/[.,]+$/,'')); y=y.replace(k[0],' '); }
    if((k=y.match(/(?:^|\s)[x×]\s*(\d{1,2})\s*[.,;]?\s*$/i))){ q=+k[1]; y=y.replace(k[0],' '); }
    y=y.replace(/\bc\/u\b.*$/i,' ').replace(/\b(?:un|una|dos|de|quiero|necesito|por favor)\b/gi,' ').replace(/[\-–,:;()]+/g,' ').replace(/\s+/g,' ').trim();
    if(/\bdos\b(?!\s+plaza)/i.test(x)) q=Math.max(q,2); if(!cod && y.length<3){ no(); return; } q=Math.max(1,q);
    var u=notaLeerProdUno({ codigo:cod||'', desc:y.toUpperCase(), descripcion:y.toUpperCase(), producto:y.toUpperCase(), medida:med||'', cant:q, cantidad:q, precio:pr, precioUnit:pr, precio_unitario:pr }); if(u && u.desc){ R.productos.push(u); if(OTRO_MAS.test(x)) R.parte.push(x0); } else no(); });
  return R;
}
function pegar(){
  var a=$('np-peg'); if(a){ a.remove(); return; }
  a=mk('<section id="np-peg" class="np-peg"><header>'+ic('Sparkles')+'<div><b>Pegá el mensaje del cliente</b><small>Lleno solo lo que esté vacío. Después lo revisás vos.</small></div><button type="button" class="np-peg-x" aria-label="Cerrar">'+ic('X','')+'</button></header><textarea rows="5" aria-label="Mensaje del cliente" placeholder="Ej.&#10;Nombre: Lucía Camargo&#10;70000001&#10;1 Titanio Ice 160x190&#10;Zona: Equipetrol&#10;https://maps.app.goo.gl/…"></textarea><div class="np-peg-r" hidden></div><footer><button type="button" class="np-peg-ok">'+ic('Sparkles')+'Llenar el pedido</button></footer></section>');
  var card=$('fp-1'); card.parentNode.insertBefore(a, card); var T=a.querySelector('textarea'); T.focus({preventScroll:true}); a.querySelector('.np-peg-x').onclick=function(){ a.remove(); };
  a.querySelector('.np-peg-ok').onclick=function(){ var R=leerMensaje(T.value), H=[], Q=[], caja=a.querySelector('.np-peg-r');
    [['f-cliente',R.cliente,'Cliente'],['f-celular',R.celular,'Celular'],['f-maps',R.maps,'Ubicación'],['f-zona',R.zona,'Zona'],['f-direccion',R.direccion,'Dirección'],['f-facturar',R.facturar,'Facturar a'],['f-nit',R.nit,'NIT']].forEach(function(x){ if(!x[1]) return; if(V(x[0])){ if(normNombre(V(x[0]))!==normNombre(x[1])) Q.push([x[2], x[1]]); return; } poner(x[0], x[1]); H.push([x[2], x[1]]); });
    if(R.productos.length){ var P=R.productos.map(function(p){ return p.cant+' × '+p.desc+(p.medida?' '+p.medida:'')+(p.precio>0?' ('+bs(p.precio)+')':''); }).join(' · '); if(notaLeerProdsVacios()){ notaLeerPonerProds(R.productos); H.push(['Productos', P]); } else Q.push(['Productos', P]); }
    seguirTotal(); fxFormPintar(); caja.hidden=false; caja.innerHTML=(H.length ? '<b class="ok">'+ic('CircleCheck')+'Llené '+(H.length===1?'1 dato':H.length+' datos')+'. Fijate que estén bien.</b>' : '<b>'+ic('TriangleAlert')+(Q.length?'Esos datos ya estaban llenos: no cambié nada.':(R.dudas.length?'No pude cargar nada de ese mensaje.':'No encontré datos en ese mensaje.'))+'</b>')+'<ul>'+H.map(function(x,i){ return '<li style="--i:'+i+'"><span>'+x[0]+'</span><b>'+esc(x[1])+'</b></li>'; }).join('')+Q.map(function(x){ return '<li class="no"><span>'+x[0]+'</span><b>'+esc(x[1])+'</b><small>ya había otro dato: no lo cambié</small></li>'; }).join('')+R.dudas.map(function(x){ return '<li class="no"><span>No entendí</span><b>'+esc(x)+'</b><small>cargá ese producto a mano</small></li>'; }).join('')+(H.some(function(h){ return h[0]==='Productos'; }) ? R.parte : []).map(function(x){ return '<li class="no"><span>Fijate</span><b>'+esc(x)+'</b><small>de ese renglón cargué un solo producto: si falta otro, cargalo a mano</small></li>'; }).join('')+'</ul>'; };
}
/* 👤 (31/12, dueño: «eso es solo para Eduardo, no para los vendedores») */
function puedePegar(){ var t=tipoAhora(); return !EDIT_ID && (t==='OC'||t==='COT') && /\bEDUARDO\b/.test(normNombre(V('f-vendedor')).toUpperCase()); }
/* 📅 el primer día en que se puede entregar todo, a un toque */
function primerDia(d){ var t=['AM','PM'].filter(function(x){ var l=limTurno(d,x); return l>0 && cuposUsadosTurno(d,x)<l; }), k=normTurno(segVal('f-turno')||''); if(!t.length){ toast('El '+dia(d).toLowerCase()+' está lleno: elegí otro día de la lista.','err'); return; } elegirDia(d, t.indexOf(k)>=0?k:t[0]); }
/* 🔎 Controlá esto: lo que conviene mirar antes de confirmar (solo avisa) */
function controlar(p, prev, falta, cob){
  var A=[], atc=esATC(p.oc), rpt=esRPT(p.oc), tie=esVentaTienda(p)||VENTA_TIENDA; if(atc||rpt||tie) return '';
  if(!p.maps) A.push(['MapPinned','No tiene ubicación en el mapa: el chofer va a tener que llamar.','Zona']); if(String(p.direccion||'').trim().length<6) A.push(['MapPin','Falta la dirección o una referencia.','np-dir']);
  if(p.fecha && p.fecha===tomorrowStr()) A.push(['Truck','Se entrega mañana'+(p.turno?(', turno '+normTurno(p.turno)):'')+': avisale al cliente.','Fecha']);
  if(falta>0.005 && !pcobDe(p)) A.push(['HandCoins','No dijiste cómo paga lo que falta ('+bs(falta)+'): efectivo, QR o tarjeta.','Saldo o pagado']);
  if((p.productos||[]).some(function(x){ return !(x.medida); })) A.push(['Package','Hay un producto sin medida.','Productos']); if(p.nit && !p.facturarA) A.push(['ReceiptText','Hay NIT pero falta a nombre de quién va la factura.','np-fac']);
  return A.length ? '<section class="np-ctl"><h3>'+ic('ListChecks')+(A.length===1?'Controlá esto':'Controlá estas '+A.length+' cosas')+'</h3><ul>'+A.map(function(x,i){ return '<li style="--i:'+i+'"><button type="button" data-ir="'+x[2]+'">'+ic(x[0])+'<span>'+esc(x[1])+'</span>'+ic('ChevronRight')+'</button></li>'; }).join('')+'</ul></section>' : '<p class="np-ctl-ok">'+ic('CircleCheckBig')+'Revisé el pedido y no veo nada raro.</p>';
}
/* dibujitos adentro de los campos */
function iconosCampo(){ var M={ 'f-cliente':'UserRound','f-celular':'Phone','f-nota':'ReceiptText','f-zona':'MapPin','f-maps':'MapPinned','f-garantia':'ShieldCheck','f-facturar':'Building2','f-nit':'Hash' }, c=''; Object.keys(M).forEach(function(i){ if(!ICO[M[i]]) return; c+='.np26 #view-form #'+i+'{padding-left:40px;background-image:url("data:image/svg+xml,'+encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="#4d7694" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">'+ICO[M[i]]+'</svg>')+'");background-repeat:no-repeat;background-position:13px 50%;background-size:18px}'; }); var s=document.createElement('style'); s.textContent=c; document.head.appendChild(s); }

/* ───────── pintar ───────── */
function html(e, h){ if(e && e._h!==h){ e._h=h; e.innerHTML=h; return true; } }
var TIT={ OC:'Nuevo pedido', ATC:'Atención al cliente', RPT:'Reposición de tienda', COT:'Cotización', TIENDA:'Venta de tienda' };
function barra(){
  var t=tipoAhora(), v=V('f-vendedor'), ok=CONNECTED && CARGA_ESTADO==='ok', cot=false; try{ cot=cotVa() && !EDIT_ID && !VENTA_TIENDA; }catch(e){}
  var h='<h2>'+(EDIT_ID ? 'Editar pedido' : TIT[t])+'</h2>'+(v ? '<span class="np-yo"><i>'+esc(ini(v))+'</i>'+esc(v)+'</span>' : '')+
    '<span class="np-vivo'+(ok?'':' mal')+'" title="'+(ok?'Conectado con la planilla del equipo':'Sin conexión con la planilla: lo que guardes queda en este equipo hasta que vuelva')+'"><i></i>'+(ok?'En línea':'Sin conexión')+'</span><span class="np-sp"></span>'+
    (puedePegar() ? '<button type="button" class="np-magia" onclick="NP26.pegar()">'+ic('Sparkles')+'Pegar mensaje</button>' : '')+
    (cot ? (t==='COT' ? '<button type="button" onclick="cotSalir()">'+ic('Undo2')+'Volver a pedido</button><button type="button" id="fh-cot-mis" onclick="cotMisAbrir()">'+ic('Files')+'Mis cotizaciones</button>' : '<button type="button" class="np-cotz" onclick="cotEmpezar()">'+ic('Tag')+'Cotizar</button>') : '')+
    (EDIT_ID ? '' : '<button type="button" onclick="NP26.cero()">'+ic('RotateCcw')+'Desde cero</button>')+
    '<button type="button" class="np-aa" aria-expanded="false" onclick="NP26.lectura(this)" title="Letra grande y movimiento"><b>Aa</b><span>Lectura</span></button><a href="tutorial.html" target="_blank" rel="noopener">'+ic('CircleHelp')+'Guía</a>';
  html($('np-bar'), h);
}
function cuentas(){
  var ps=[].slice.call(document.querySelectorAll('#f-productos .prod-card')).map(function(c){ var g=function(s){ return c.querySelector(s)||{}; }, d=String(g('.prod-desc').value||'').trim(); if(!d) return null; var ms=g('.prod-medida'), m=ms.value==='Otros' ? String(g('.prod-medida-otro').value||'').trim() : String(ms.value||''), q=parseInt(g('.prod-cant').value,10)||0, pr=montoForm(g('.prod-precio')), sx=c.querySelector('.prod-saldo');
    return { d:d, c:String(g('.prod-codigo').value||'').trim(), m:m, q:q, sub:r2(pr*q), falta:!(pr>0), s:(sx && !sx.hidden && sx._v) ? sx._v : null }; }).filter(Boolean);
  var o={ ps:ps, tot:r2(ps.reduce(function(t,x){ return t+x.sub; },0)), si:segVal('f-pagado')==='SI', acu:montoForm('f-acuenta'), sal:montoForm('f-saldo'), cob:montoForm('f-cobrado'), fl:0, flPag:false };
  o.fl=montoForm('f-envio'); o.flPag=o.fl>0 && segVal('f-envio-cob')==='SI'; if(o.si) o.sal=0; o.prev=0; try{ o.prev=EDIT_ID ? cobradoFueraDeAcuenta(findById(EDIT_ID)) : 0; }catch(e){}
  o.rec=o.si ? o.cob : r2(o.acu+o.prev); o.puerta=r2(o.sal+(o.flPag?0:o.fl)); o.sinm=!o.si && !(o.sal>0.005) && !(o.rec>0.005); return o;   // `sinm`: ni saldo ni pago: no está pagada, falta anotarlo
}
function plata(o){
  var t=tipoAhora(), v=(t==='OC'||t==='TIENDA'), P=$('np-plata'), C=$('np-cobrar'); if(!P) return;
  P.hidden=!v || !(o.tot>0); if(!P.hidden) html(P,'<div><span>Productos</span><b>'+bs(o.tot)+'</b></div><div class="ok"><span>Ya pagó</span><b>'+bs(o.rec)+'</b></div><div class="'+(o.sal>0.005?'mal':'ok')+'"><span>Falta de los productos</span><b>'+bs(o.sal)+'</b></div>');
  C.hidden=!v || !(o.tot>0 || o.puerta>0); if(C.hidden) return;
  C.classList.toggle('cero', !(o.puerta>0.005) && !o.sinm); C.classList.toggle('sinm', o.sinm && !(o.puerta>0.005));
  var c0=C._h; html(C, ic(o.puerta>0.005?'HandCoins':o.sinm?'TriangleAlert':'CircleCheck')+'<div><b>'+(o.puerta>0.005 ? (t==='TIENDA'?'Falta cobrar':'A cobrar al entregar') : o.sinm ? 'Falta anotar cuánto se cobra' : 'No queda nada por cobrar')+'</b>'+(o.puerta>0.005 && o.fl>0 && !o.flPag ? '<small>'+bs(o.sal)+' de los productos + '+bs(o.fl)+' de flete</small>' : '')+'</div>'+(o.puerta>0.005?'<strong>'+bs(o.puerta)+'</strong>':'')); if(c0 && c0!==C._h) late(C);
}
function late(e){ e.classList.remove('np-late'); void e.offsetWidth; e.classList.add('np-late'); }
function pintar(){
  if(!np26On() || !$('view-form').classList.contains('active')) return;
  if(!armar()) return;
  document.documentElement.classList.add('np26');
  if(EDIT_ID!==pintar._e){ pintar._e=EDIT_ID; sacOlvidar(); ADEL=false; ['np-gar','np-fac'].forEach(function(i){ $(i)._mano=null; }); }
  if(docTipoSel()!=='OC'){ ADEL=false; ANT=null; }   // (01/01) el cobro se borró al cambiar de tipo: «Dejó un adelanto» no queda marcado con 0
  barra(); botones(); vestir(); camCel(); pasos(); zonas(); mirar(); if($('np-peg') && !puedePegar()) $('np-peg').remove();
  var ti=!!VENTA_TIENDA, t3=document.querySelector('#fp-3 .fp-cab b'), n3=ti?'Garantía y factura':(docTipoSel()==='ATC'?'Recojo':'Entrega'); if(t3.textContent!==n3) t3.textContent=n3;
  var s0=document.querySelector('#np-tres [data-q="0"] small'), n0=ti?'queda debiendo':'paga al recibir'; if(s0.textContent!==n0) s0.textContent=n0;
  var o=cuentas(), q=pagoAhora();
  [].forEach.call(document.querySelectorAll('#np-tres button'), function(b){ var on=+b.getAttribute('data-q')===q; b.classList.toggle('on', on); b.setAttribute('aria-pressed', on?'true':'false'); });
  $('wrap-cobro-todo').classList.toggle('np-sin-adel', q===0);
  $('np-tres').hidden=campo('f-pagado').style.display==='none';
  [['np-gar','wrap-garantia',V('f-garantia')],['np-fac','wrap-factura',[V('f-facturar'), V('f-nit')?('NIT '+V('f-nit')):''].filter(Boolean).join(' · ')]].forEach(function(x){
    var d=$(x[0]), w=$(x[1]); d.hidden=getComputedStyle(w).display==='none';
    abrirExtra(d, d._mano==null ? !!x[2] : d._mano); var s=d.querySelector('.np-ex-v'), tx=x[2]||'Opcional'; if(s.textContent!==tx) s.textContent=tx; d.classList.toggle('lleno', !!x[2]); });
  mitad(o); var ex=$('np-exs'); ex.hidden=$('np-gar').hidden && $('np-fac').hidden; plata(o);
  var falta=[]; try{ falta=paraGuardarChk().filter(function(c){ return !c[1]; }); }catch(e){}
  html($('np-pie-t'), falta.length ? '<b>'+(falta.length===1?'Falta 1 dato':('Faltan '+falta.length+' datos'))+'</b><span>'+falta.map(function(c){ return '<button type="button" onclick="gladoIr(\''+esc(c[0])+'\')">'+esc(c[0])+'</button>'; }).join('')+'</span>' :
    '<b>¿Está todo?</b><span>'+(tipoAhora()==='COT' ? 'Al guardar sale la imagen para mandarle al cliente.' : 'Vas a ver el resumen completo antes de guardar.')+'</span>');
  $('f-submit').parentNode.classList.toggle('falta', !!falta.length);
  var nP=[1,2,3,4].filter(function(n){ var s=$('fp-'+n); return s && !s.hidden; }), nO=nP.filter(function(n){ return $('fp-'+n).classList.contains('fp-ok'); });
  $('fp-barra').style.setProperty('--np-p', (nP.length?Math.round(100*nO.length/nP.length):0)+'%'); $('fp-barra').classList.toggle('listo', !falta.length);
}

/* ───────── a la izquierda: los cupos, con el camión ───────── */
function camion(f, t, lim, u){
  var prev=EDIT_ID?findById(EDIT_ID):null, ya=!!(prev && prev.fecha===f && normTurno(prev.turno)===t), otros=ya?u-1:u, entra=otros<lim, lib=lim-otros-1, n=Math.max(lim, otros+1), b='';
  for(var i=0;i<n;i++) b+=i<otros ? '<b class="cj'+(i>=lim?' de-mas':'')+'"></b>' : (i===otros ? '<b class="tu'+(entra?'':' no')+'">'+ic(entra?'Check':'X')+'</b>' : '<b class="li"></b>');
  var tx=!entra ? 'Lleno: el tuyo no entra' : (lib===0 ? 'Con el tuyo se completa' : ('Con el tuyo '+(lib===1?'queda 1 libre':('quedan '+lib+' libres'))));
  return '<div class="np-cam'+(entra?'':' lleno')+'"><div class="np-cam-t">'+ic('Truck')+'<b>'+DIAC[dowDe(f)]+' '+f.slice(8,10)+'/'+f.slice(5,7)+' · '+t+'</b><span>'+u+' de '+lim+' ocupados</span></div>'+
    '<div class="np-esc"><svg viewBox="0 0 360 128" preserveAspectRatio="none" aria-hidden="true"><path fill="#fff" opacity=".8" d="M-8 43Q0 28 12 34Q23 12 46 29Q57 26 69 43M252 25Q259 16 274 18Q290 -3 307 10Q323 9 330 25"/><path d="M0 76L35 51L66 29L93 62L118 46L203 89L284 38L312 55L360 68V104H0" fill="#bdd8e9"/>'+
      [[-6,17,22],[14,11,33],[26,20,47],[48,12,37],[86,15,48],[102,12,60],[143,20,62],[200,21,53],[255,17,42],[302,15,51],[340,22,27]].map(function(e,i){ return '<rect x="'+e[0]+'" y="'+(104-e[2])+'" width="'+e[1]+'" height="'+e[2]+'" fill="'+(i%3?'#a1c4da':'#8eb3ce')+'"/>'; }).join('')+
      '<rect y="97" width="360" height="31" fill="#e5eff4"/><rect y="103" width="360" height="25" fill="#5b7691"/><path class="np-ruta" stroke="#d9e5ef" stroke-width="2.25" d="M0 121H400" stroke-dasharray="21 15"/></svg>'+
      '<div class="np-camion"><div class="np-caja" style="--c:'+Math.ceil(n/2)+'">'+b+'</div></div></div>'+
    '<button type="button" class="np-cam-b" onclick="verCuposTurno(\''+esc(f)+'\',\''+t+'\')">'+tx+(u?(' · Ver '+(u===1?'el pedido':'los '+u)):'')+ic('ChevronRight')+'</button></div>';
}
function izq(el){
  var fsel=V('f-fecha'), tsel=normTurno(segVal('f-turno')||''), desde=esVendedorLite(V('f-vendedor'))?todayStr():tomorrowStr(), LL=null, avisa=false; try{ LL=agLlegaDatos(desde); avisa=avisaFormOn(); }catch(e){}
  var filas='', n=0; for(var i=0;i<DIAS_VER;i++){ var f=stockSumarDias(desde,i), L=fxDiaLibre(f), sel=!avisa && f===fsel;
    var no=LL && f<LL.desde, si=LL && f===LL.desde;
    filas+='<div class="np-d'+(sel?' sel':'')+(L.cerrado?' off':'')+(no?' tarde':'')+'"><span class="np-df">'+DIAC[dowDe(f)]+' <b>'+f.slice(8,10)+'/'+f.slice(5,7)+'</b></span>'+
      (L.cerrado ? '<span class="np-dc"><i>'+ic('LockKeyhole')+'</i><span><b>'+(L.cerrado==='feriado'?'FERIADO':'CERRADO')+'</b><small>'+(L.cerrado==='feriado'?esc(feriadoDe(f)||'')+' · ':'')+'No hay entregas</small></span></span>' :
      ['AM','PM'].map(function(t){ var lim=limTurno(f,t); if(!(lim>0)) return '<span class="np-dn">—</span>'; var u=cuposUsadosTurno(f,t), lb=Math.max(0,lim-u), on=sel && t===tsel;
        return '<button type="button" class="np-t '+t.toLowerCase()+' '+(lb<=0?'r':(lb<=3?'a':'v'))+(on?' on':'')+'" aria-pressed="'+(on?'true':'false')+'" onclick="NP26.dia(\''+f+'\',\''+t+'\')" title="'+esc(dia(f)+' · '+turnoTxt(t)+' · '+lb+' de '+lim+' libres')+'"><span>'+'<em>'+(on?ic('Check'):ic(t==='AM'?'Sun':'Moon'))+t+'</em>'+(lb<=0?'LLENO':lb+(lb===1?' libre':' libres'))+'</span><i><i style="width:'+Math.round(100*lb/lim)+'%"></i></i></button>'; }).join(''))+
      (si ? '<span class="np-dl">'+ic('PackageCheck')+'Desde acá llega todo el pedido</span>' : '')+'</div>'; }
  var lim=fsel && tsel && !diaCerrado(fsel) ? limTurno(fsel,tsel) : 0;
  var h='<div class="np-lh">'+ic('CalendarDays')+'<h3>Cupos de entrega</h3><span class="np-fle"><button type="button" onclick="NP26.semana(-1)" aria-label="Días anteriores">'+ic('ChevronLeft')+'</button><button type="button" onclick="NP26.semana(1)" aria-label="Días siguientes">'+ic('ChevronRight')+'</button></span></div>'+
    (LL ? '<div class="np-ll">'+ic('TriangleAlert')+'<span><b>'+LL.no+'</b> llega recién el <b>'+esc(dia(LL.desde).toLowerCase())+'</b>'+(fsel!==LL.desde?'<button type="button" onclick="NP26.primer(\''+LL.desde+'\')">'+ic('CalendarCheck')+'Usar ese día</button>':'')+'</span></div>' : '')+
    '<div class="np-dh"><span>Fecha</span><span>'+ic('Sun')+'Mañana</span><span>'+ic('Moon')+'Tarde</span></div><div class="np-dl-l" tabindex="0" role="group" aria-label="Los próximos '+DIAS_VER+' días">'+filas+'</div>'+
    (avisa ? '<div class="np-cam-v">'+ic('PhoneCall')+'El cliente avisa cuándo: no ocupa lugar en el camión.</div>' : (lim>0 ? camion(fsel, tsel, lim, cuposUsadosTurno(fsel,tsel)) : '<div class="np-cam-v">Elegí un día y un turno para ver el camión.</div>'));
  var l=el.querySelector('.np-dl-l'), sc=l?l.scrollTop:0, k0=VISTO; if(!html(el, h)) return; l=el.querySelector('.np-dl-l'); alto(l); l.scrollTop=sc; if(k0 && k0!==fsel+tsel){ var cm=el.querySelector('.np-camion'); if(cm) cm.classList.add('np-llega'); }
  var s=l.querySelector('.np-d.sel'), k=fsel+tsel; if(s && VISTO!==k && (s.offsetTop<l.scrollTop || s.offsetTop+s.offsetHeight>l.scrollTop+l.clientHeight)) l.scrollTop=Math.max(0, s.offsetTop-60); VISTO=k;
}
/* la lista entra en renglones enteros: ninguno cortado */
function alto(l){ var F=l.children, top=Math.min(372, innerHeight/(zoomPag()||1)*.46), h=0; for(var i=0;i<F.length;i++){ var b=F[i].offsetTop+F[i].offsetHeight-F[0].offsetTop; if(b>top) break; h=b; } if(h>0) l.style.maxHeight=(h+2)+'px'; }
function semana(d){ var l=document.querySelector('#fx-izq .np-dl-l'); if(l) l.scrollBy({ top:d*(l.clientHeight-6), behavior:quieto()?'auto':'smooth' }); }
/* …y en el celular, debajo del turno, el mismo camión. */
function camCel(){
  var e=$('np-camm'); if(!e) return; var f=V('f-fecha'), t=normTurno(segVal('f-turno')||''), av=false; try{ av=avisaFormOn(); }catch(x){}
  var l=(!fxAncho() && !av && !VENTA_TIENDA && f && t && !diaCerrado(f)) ? limTurno(f,t) : 0; e.hidden=!(l>0); if(l>0) html(e, camion(f, t, l, cuposUsadosTurno(f,t)));
}
function elegirDia(f, t){ var i=$('f-fecha'); if(i.value!==f) poner('f-fecha', f);
  /* (01/01) Con «El cliente avisa cuándo» ese día es el de volver a llamar: decía «Entrega: …» y se guardaba sin fecha ni cupo. */
  if(avisaFormOn()){ toast('Lo vas a llamar el '+dia(f).toLowerCase()+': no ocupa lugar en el camión. Si ya eligió ese día, sacá el tilde de «El cliente avisa cuándo».','ok',8000); return; }
  clic('f-turno', t);
  var l=limTurno(f,t), u=cuposUsadosTurno(f,t), pv=EDIT_ID?findById(EDIT_ID):null, ya=pv && pv.fecha===f && normTurno(pv.turno)===t, q=l-u-(ya?0:1); if(l>0 && q>=0 && segVal('f-turno')===t) toast('Entrega: '+dia(f).toLowerCase()+', '+(t==='PM'?'tarde':'mañana')+'. '+(q===0?'Con el tuyo se completa el camión.':(q===1?'Queda 1 lugar más.':'Quedan '+q+' lugares más.')),'ok'); }

/* ───────── a la derecha: tu pedido, en vivo ───────── */
var SAL={ hay:['Disponible','v'], moreno:['Hay en Moreno','a'], recogida:['Viene de Moreno','a'], prod:['En producción','a'], pedir:['Hay que producirlo','r'], especial:['Medida especial','a'], fabcli:['Se fabrica para este pedido','a'], nofab:['Ya no se fabrica','r'], codigo:['Revisá el código','r'] };
function der(el){
  var t=tipoAhora(), o=cuentas(), v=V('f-vendedor'), f=V('f-fecha'), tu=normTurno(segVal('f-turno')||''), avisa=false; try{ avisa=avisaFormOn(); }catch(e){}
  var cli=t==='RPT' ? V('f-rpt-suc') : V('f-cliente'), venta=t==='OC'||t==='TIENDA', chk=[]; try{ chk=paraGuardarChk(); }catch(e){} var falta=chk.filter(function(c){ return !c[1]; }), quien=t==='RPT'?'Tu reposición':t==='ATC'?'Tu atención':t==='COT'?'Tu cotización':t==='TIENDA'?'Tu venta de tienda':'Tu pedido';
  var ln=function(i, tx, k, vac){ return '<button type="button" class="np-ln'+(vac?' vac':'')+'" onclick="gladoIr(\''+k+'\')">'+ic(i)+'<span>'+tx+'</span></button>'; };
  var guia='<div class="np-g'+(falta.length?'':' ok')+'"><button type="button" class="np-gb" onclick="asisAbrir(\'ayuda\')" title="Abrir a Bloki"><span class="np-blo"></span><span class="np-gx"><small>Bloki te guía · '+(chk.length-falta.length)+' de '+chk.length+'</small><b>'+esc(dice(falta,o))+'</b><i class="np-av-b"><i style="width:'+Math.round(100*(chk.length-falta.length)/Math.max(1,chk.length))+'%"></i></i></span></button>'+
    (falta.length ? '<div class="np-fs">'+falta.map(function(c){ return '<button type="button" onclick="gladoIr(\''+esc(c[0])+'\')">'+esc(c[0])+'</button>'; }).join('')+'</div>' : '');
  var av=[]; try{ if(t==='OC'||t==='RPT') av=obsRevAvisos(obsRevRecForm(), EDIT_ID?findById(EDIT_ID):null, docTipoSel()); }catch(e){ av=[]; }
  if(av.length) guia+='<p class="np-av">'+ic('TriangleAlert')+'<span>Las observaciones dicen otra cosa que lo cargado. Fijate antes de guardar.</span></p>';
  guia+=(falta.length ? '<button type="button" class="np-go ir" onclick="gladoIr(\''+esc(falta[0][0])+'\')">Ir a lo que falta'+ic('ArrowUpRight')+'</button>' : '<button type="button" class="np-go" onclick="gladoGuardar()">'+ic('ClipboardCheck')+(t==='COT'?'Guardar cotización':EDIT_ID?'Revisar cambios':t==='TIENDA'?'Revisar venta':'Revisar pedido')+'</button>')+'</div>';
  var h='<div class="np-hero"><small>'+ic('ClipboardList')+(EDIT_ID?'Editando':quien)+'</small><h3>'+esc(cli||(t==='RPT'?'¿A qué tienda?':'¿Quién es el cliente?'))+'</h3><p>'+esc([V('f-nota')&&(t==='OC'||t==='TIENDA')?('Nota '+V('f-nota')):'', V('f-celular')&&t!=='RPT'?V('f-celular'):''].filter(Boolean).join(' · ')||(EDIT_ID?'':'El N° sale al guardar'))+'</p></div><div class="np-in">'+(falta.length?guia:'')+
    (t==='TIENDA' ? ln('Store', esc('Se lo lleva de '+(V('f-tienda-suc')||'la tienda')), 'Cliente') : t==='COT' ? '' :
      ln(avisa?'PhoneCall':'CalendarDays', f ? (avisa?'Llamar el ':'')+esc(dia(f))+(!avisa&&tu?(' · '+(tu==='PM'?'Tarde':'Mañana')):'') : 'Elegí el día', 'Fecha', !f)+ln('MapPin', V('f-zona')?esc(V('f-zona')):'Falta la zona', 'Zona', !V('f-zona')))+
    '<div class="np-prs">'+(o.ps.length ? o.ps.map(function(p){ var s=p.s&&SAL[p.s.tipo]; return '<div class="np-pr">'+(prodIcoHtml({codigo:p.c,desc:p.d,medida:p.m})||'')+'<div><b>'+(p.q>1?p.q+' × ':'')+esc(p.d)+'</b><small>'+esc(p.m||'sin medida')+(s?' · <em class="'+s[1]+'">'+s[0]+'</em>':'')+'</small></div>'+(p.sub>0?'<strong>'+bs(p.sub)+'</strong>':'')+'</div>'; }).join('') : ln('PackagePlus','Todavía sin productos','Productos',true))+'</div>'+
    ((venta||t==='COT') && o.tot>0 ? '<div class="np-tt"><span>Total</span><b>'+bs(o.tot)+'</b></div>' : '')+
    (venta && o.tot>0 ? '<div class="np-t2 ok"><span>Ya pagó</span><b>'+bs(o.rec)+'</b></div>'+(o.sal>0.005&&o.fl>0&&!o.flPag?'<div class="np-t2"><span>Falta de los productos</span><b>'+bs(o.sal)+'</b></div>':'')+(o.fl>0?'<div class="np-t2"><span>Flete '+(o.flPag?'(ya cobrado)':'por cobrar')+'</span><b>'+bs(o.fl)+'</b></div>':'')+
      '<div class="np-pc'+(o.puerta>0.005||o.sinm?'':' cero')+'"><span>'+(o.puerta>0.005?(t==='TIENDA'?'Falta cobrar':'A cobrar al entregar'):o.sinm?'Falta anotar el saldo':'Todo pagado')+'</span>'+(o.puerta>0.005?'<b>'+bs(o.puerta)+'</b>':ic(o.sinm?'TriangleAlert':'CircleCheck'))+'</div>' : '');
  h+=(falta.length?'':guia)+'</div>';
  if(v && !EDIT_ID){ var m=fxMesDe(nombreCanonico(v)), hoy=todayStr(), nH=0, bH=0; (STATE||[]).forEach(function(p){ if(p && !esFilaSistema(p) && !borradorDe(p.id) && !esATC(p.oc) && !esRPT(p.oc) && mismoVendedor(p.vendedor,v) && contaFecha(p)===hoy){ nH++; bH+=ventaTotal(p); } });
    h+='<div class="np-mio"><div><span>'+ic('TrendingUp')+'Cargaste hoy</span><b>'+fmtBs0(bH)+'</b><small>'+(nH===1?'1 pedido':nH+' pedidos')+'</small></div><div><span>En '+esc(m.mesNom)+'</span><b>'+fmtBs0(m.este)+'</b><small>'+(m.n===1?'1 venta':m.n+' ventas')+'</small></div></div>'; }
  var sc=el.scrollTop, g0=el._g, g1=[o.ps.length, o.puerta, falta.length]; if(html(el, h)){ el.scrollTop=sc; bloPoner(el); el._g=g1;
    if(g0){ if(g1[0]>g0[0]){ var u=el.querySelectorAll('.np-pr'); if(u.length) u[u.length-1].classList.add('np-entra'); } if(g1[1]!==g0[1]){ var c=el.querySelector('.np-pc'); if(c) late(c); } if(!g1[2] && g0[2]){ var q=el.querySelector('.np-g'); if(q) q.classList.add('np-fiesta'); } } }
}
/* ───────── abajo, en el celular y el iPad parado ───────── */
function pie(el, on){
  var ver=on && matchMedia('(max-width:1119px)').matches, B=[document.body, document.documentElement]; if(!ver){ if(!el.hidden){ el.hidden=true; B.forEach(function(b){ b.classList.remove('con-pasos'); }); } return; }
  var o=cuentas(), t=tipoAhora(), falta=[]; try{ falta=paraGuardarChk().filter(function(c){ return !c[1]; }); }catch(e){} var ve=t==='OC'||t==='TIENDA';
  var h='<div class="np-pm"><div><span>'+(ve&&o.puerta>0.005&&o.tot>0?'A cobrar al entregar':ve||t==='COT'?'Total':(o.ps.length===1?'1 producto':o.ps.length+' productos'))+'</span><b>'+(ve||t==='COT' ? bs(ve&&o.puerta>0.005&&o.tot>0?o.puerta:o.tot) : esc(t==='ATC'?'Atención':'Reposición'))+'</b></div>'+
    (falta.length ? '<button type="button" class="ir" onclick="gladoIr(\''+esc(falta[0][0])+'\')"><span>Falta: '+esc(falta[0][0])+'</span>'+ic('ArrowUpRight')+'</button>' : '<button type="button" onclick="gladoGuardar()">'+ic('ClipboardCheck')+'<span>'+(t==='COT'?'Guardar':'Revisar')+'</span></button>')+'</div>';
  html(el, h); if(el.hidden){ el.hidden=false; B.forEach(function(b){ b.classList.add('con-pasos'); }); }
}

/* ───────── LA FICHA «REVISAR PEDIDO» ─────────
   `revisar(rec, prev, cambios, seguir)`: true = se abrió la ficha y hay que esperar; false = seguir (ya se confirmó ESTE formulario tal como está). */
/* Lo confirmado es TODO el formulario: campos, vendedor, casillas y botones elegidos (método, banco, quién recibió, cómo paga) y las imágenes. */
function huella(){
  var c=document.querySelector('#view-form .form-card');
  return (EDIT_ID||'nuevo')+'|'+formNuevoHuella()+'|'+[].map.call(c.querySelectorAll('input:not([type=file]),select,textarea'), function(e){ return e.type==='checkbox'||e.type==='radio' ? (e.checked?1:0) : e.value; }).join('\u0001')+
    '|'+[].map.call(c.querySelectorAll('button.active[data-val]'), function(b){ return (b.parentNode.id||'')+'='+b.getAttribute('data-val'); }).join(',');
}
var ABIERTA=null;
function revisar(rec, prev, cambios, seguir){
  if(!np26On() || !armar()) return false;
  if(ABIERTA) ABIERTA();   // nunca dos fichas a la vez
  var h0=huella(); if(OK===h0) return false;
  var memo=PREG_MEMO, b=ficha(rec, prev, cambios||[], function(){
    if(huella()!==h0){ toast('Cambió algo en el formulario: revisalo de nuevo.','err',5000); return; }
    OK=h0; var antes=PREG_MEMO; PREG_MEMO=memo; try{ seguir(); } finally { PREG_MEMO=antes; } });
  return b;
}
function ficha(p, prev, cambios, si){
  var atc=esATC(p.oc), rpt=esRPT(p.oc), tie=esVentaTienda(p) || VENTA_TIENDA, venta=!atc && !rpt, a=atc?(atcDe(p)||{}):null, fl=flotaDe(p), nfo=notaFotosDe(p), avisa=entregaAConfirmar(p);
  var ln=function(k, v, c){ v=String(v==null?'':v).trim(); return v ? '<div class="np-l'+(c?(' '+c):'')+'"><span>'+esc(k)+'</span><b>'+esc(v)+'</b></div>' : ''; };
  var ed=function(n, k, tx){ return '<button type="button" class="np-ed" data-ir="'+k+'" aria-label="Editar '+tx+'">'+ic('Pencil')+'<span>Editar</span></button>'; };
  var bl=function(n, i, tit, k, cu){ return '<section class="np-b" data-np="'+n+'"><header><span class="np-ic">'+ic(i)+'</span><h3>'+tit+'</h3>'+ed(n, k, tit.toLowerCase())+'</header><div>'+cu+'</div></section>'; };
  var cli=bl(1, rpt?'Store':'UserRound', rpt?'Tienda que recibe':'Cliente', rpt?'Cliente':'Cliente', '<h4>'+esc(p.cliente)+'</h4>'+(p.celular ? '<p class="np-tel">'+ic('Phone')+esc(p.celular)+'</p>' : '')+ln('Vendedor', p.vendedor)+(venta ? ln('Nota de venta', p.nota ? ('N° '+p.nota+(nfo.length?' · con foto':'')) : '') : '')+
    (atc ? ln('Tipo', atcTipoTxt(atcTipo(p)))+ln('Motivo', a.mot)+ln('Qué le pasa', a.det)+ln('Compró el', a.fcom?fmtFecha(a.fcom):'')+ln('Se le recoge', ATC_PIEZAS.filter(function(x){ return !!a['r_'+x.k]; }).map(function(x){ return x.lbl; }).join(', '))+ln('Aclaración', a.rnota)+ln('Comodín', a.com?'Sí, se le deja':'') : ''));
  var tot=prodTotal(p), nU=0, prods=bl(2, 'Package', 'Productos', 'Productos', (p.productos||[]).map(function(x){ var q=Number(x.cant)||0; nU+=q; var pr=prodPrecio(x); return '<div class="np-rp">'+(prodIcoHtml(x)||'<span class="np-sinf">'+ic('Package')+'</span>')+'<div><b>'+esc(x.desc)+'</b><small>'+esc([x.medida, x.codigo].filter(Boolean).join(' · ')||'sin medida')+'</small><span>'+q+(venta?(' × '+bs(pr)):(q===1?' unidad':' unidades'))+(rpt&&(x.rtipo||x.robs)?(' · '+esc([rptTipo(x), x.robs].filter(Boolean).join(' · '))):'')+'</span></div>'+(venta?'<strong>'+bs(r2(pr*q))+'</strong>':'')+'</div>'; }).join('')+
    '<div class="np-rt"><span>'+(venta?'Total de productos':'En total')+'</span><b>'+(venta?bs(tot):(nU===1?'1 unidad':nU+' unidades'))+'</b></div>');
  var gf=(p.garantia||p.facturarA||p.nit) ? bl(5, 'ShieldCheck', p.garantia&&(p.facturarA||p.nit)?'Garantía y factura':(p.garantia?'Garantía':'Factura'), p.garantia?'np-gar':'np-fac', ln('Garantía a nombre de', p.garantia)+ln('Facturar a', p.facturarA)+ln('NIT o CI', p.nit)) : '';
  var ent=tie ? bl(3, 'Store', 'Se lo lleva de la tienda', 'np-tienda', ln('Tienda', V('f-tienda-suc'))+ln('Fecha de la venta', V('f-fecha-venta')?fmtFecha(V('f-fecha-venta')):'')) :
    bl(3, 'Truck', atc?'Recojo':'Entrega', 'Fecha', '<p class="np-cu">'+ic(avisa?'PhoneCall':'CalendarDays')+(avisa ? 'El cliente avisa cuándo' : (p.fecha ? esc(dia(p.fecha)+(p.turno?(' · '+turnoTxt(p.turno)):'')) : 'Sin fecha'))+'</p>'+(avisa?ln('Volver a llamar', fmtFecha(avisaDe(p))):'')+ln('Zona', p.zona)+ln('Dirección', p.direccion)+
      (p.maps ? '<div class="np-l"><span>Ubicación</span><b class="ok">'+ic('MapPinned')+'Con mapa</b></div>' : '<div class="np-l"><span>Ubicación</span><b class="am">'+ic('TriangleAlert')+'Sin mapa</b></div>')+(fl ? '<p class="np-bus">'+ic('BusFront')+'Va por flota al interior</p>'+ln('Empresa', fl.e)+ln('Ciudad', fl.c)+ln('Lo recibe', fl.r)+ln('Flete de la flota', fl.p==='P'?'Pagado':'Por pagar') : ''));
  var falta=0, cob='', sinm=venta && sinMontoAnotado(p);
  if(venta){
    var pg=contaPagos(p), de=function(c){ return Number(c.monto)||0; }, flp=envioPorCobrar(p), sal=contaFaltaCobrar(p), pc=pcobDe(p), rec=contaCobrado(p); falta=r2(sal+flp);
    cob=bl(4, 'Wallet', 'Cobro', 'Saldo o pagado', (pg.length ? pg.map(function(c){ var n=compsArr(c.comps||c.comp).length, q=c.metodo==='Efectivo'?pagoRecibio(c,p):''; return '<div class="np-pg"><p>'+ic(/^QR/.test(c.metodo)?'QrCode':(/^Tarj/.test(c.metodo)?'CreditCard':'Banknote'))+'<span>'+esc(cobroMetodoTxt(c)+(c.envio?' · flete':''))+'</span><b>'+(de(c)>0?bs(de(c)):'sin monto')+'</b></p><small>'+esc([q?('lo recibió '+q):'', c.fecha&&c.fecha!==todayStr()?('el '+fmtFechaCorta(c.fecha)):'', n?(n===1?'1 comprobante':n+' comprobantes'):'sin comprobante'].filter(Boolean).join(' · '))+'</small></div>'; }).join('') : '<p class="np-na">Todavía no pagó nada.</p>')+
      '<div class="np-l ok"><span>Ya pagó de los productos</span><b>'+bs(rec)+'</b></div><div class="np-l"><span>Falta de los productos</span><b>'+bs(sal)+'</b></div>'+(envioTotal(p)>0.005?'<div class="np-l"><span>Flete '+(flp>0.005?'por cobrar':'ya cobrado')+'</span><b>'+bs(flp>0.005?flp:envioTotal(p))+'</b></div>':'')+
      (Math.abs(r2(tot-ventaTotal(p)))>0.005 && tot>0 ? '<div class="np-ojo">'+ic('TriangleAlert')+'<span>Los productos suman '+bs(tot)+' y la venta queda en '+bs(ventaTotal(p))+'.</span></div>' : '')+
      '<div class="np-tc'+(falta>0.005||sinm?'':' cero')+'"><div><b>'+(falta>0.005?(tie?'Falta cobrar':'A cobrar al entregar'):sinm?'Sin monto anotado':'Todo pagado')+'</b>'+(falta>0.005&&pc?'<small>'+({E:'En efectivo',Q:'Con QR',T:'Con tarjeta'}[pc]||'')+'</small>':'')+'</div>'+(falta>0.005?'<strong>'+bs(falta)+'</strong>':ic(sinm?'TriangleAlert':'CircleCheck'))+'</div>');
  }
  var cam=(prev && cambios.length) ? '<section class="np-camb"><h3>'+ic('PencilLine')+(cambios.length===1?'Cambia una cosa':'Cambian '+cambios.length+' cosas')+'</h3><ul>'+cambios.map(function(c){ if(typeof c==='string'){ var m=c.match(/^(\S+)\s+([\s\S]*)$/), t=m?m[2]:c, g=m?{'➕':'Se agrega: ','➖':'Se saca: '}[m[1]]||'':''; return '<li><b>'+esc(g+t.charAt(0).toUpperCase()+t.slice(1))+'</b></li>'; } return '<li><b>'+esc(c.t)+'</b>'+(c.b!=null?' <del>'+esc(c.a)+'</del> <i>→</i> <ins>'+esc(c.b)+'</ins>':'')+'</li>'; }).join('')+'</ul></section>' :
    (prev ? '<section class="np-camb nada"><h3>'+ic('Info')+'No cambiaste nada de este pedido</h3></section>' : '');
  var obs='<section class="np-b np-bo" data-np="5"><span class="np-ic">'+ic('NotebookPen')+'</span><div><h3>Observaciones</h3><p>'+(p.observaciones?esc(p.observaciones):'Sin observaciones')+'</p></div>'+ed(5,'np-obs','observaciones')+'</section>';
  var num=prev ? (p.oc?ocEtiq(p.oc):'') : (p.oc && !/x/i.test(p.oc) && V('f-oc') ? ocEtiq(p.oc) : 'El N° sale al guardar'), que=atc?'atención':rpt?'reposición':tie?'venta':'pedido';
  var ov=document.createElement('div'); ov.className='preg-ov np-ov no-print'; ov.setAttribute('role','dialog'); ov.setAttribute('aria-modal','true'); ov.setAttribute('aria-labelledby','np-ov-t');
  ov.innerHTML='<div class="np-f"><header class="np-fh">'+ic('ClipboardCheck')+'<h2 id="np-ov-t" tabindex="-1">'+(prev?'Revisar los cambios':'Revisar '+(que==='pedido'?'el pedido':'la '+que))+'</h2><small>'+esc(num)+'</small><button type="button" class="np-x" aria-label="Volver al formulario">'+ic('X','')+'</button></header>'+
    '<div class="np-fc" tabindex="0" role="region" aria-label="Todo lo que se va a guardar">'+cam+controlar(p, prev, falta)+'<div class="np-cols"><div>'+cli+prods+gf+'</div><div>'+ent+cob+'</div></div>'+obs+'</div>'+
    '<footer class="np-ff">'+(venta?'<div class="np-fp'+(falta>0.005||sinm?'':' cero')+'"><span>'+(falta>0.005?(tie?'Falta cobrar':'A cobrar al entregar'):sinm?'Cobro':'Todo pagado')+'</span><b>'+(falta>0.005?bs(falta):sinm?'Sin monto':'✓')+'</b></div>':'')+'<p>Todavía no se guardó nada.</p><button type="button" class="np-vo">'+ic('ArrowLeft')+'Volver</button><button type="button" class="np-si">'+ic('Check')+(prev?'Confirmar los cambios':'Confirmar y guardar')+'</button></footer></div>';
  var foco=document.activeElement, listo=false;
  var cerrar=function(k){ if(listo) return; listo=true; if(ABIERTA===soltar) ABIERTA=null; document.removeEventListener('keydown', tec, true); ov.remove(); document.documentElement.classList.remove('np-abierta'); if(k) ir(k); else if(k!==false && foco && foco.isConnected && foco.offsetParent) foco.focus({preventScroll:true}); };
  var soltar=ABIERTA=function(){ cerrar(false); };
  var tec=function(e){ if([].slice.call(document.querySelectorAll('.preg-ov')).pop()!==ov) return; if(e.key==='Escape'){ e.preventDefault(); e.stopPropagation(); cerrar(); return; }
    if(e.key==='Tab'){ var L=[].slice.call(ov.querySelectorAll('button,[tabindex="0"]')).filter(function(x){ return x.offsetParent; }), i=L.indexOf(document.activeElement); if(e.shiftKey && i<=0){ e.preventDefault(); L[L.length-1].focus(); } else if(!e.shiftKey && i===L.length-1){ e.preventDefault(); L[0].focus(); } } };
  ov.addEventListener('click', function(e){ var b=e.target.closest('button'); if(!b){ return; } if(b.classList.contains('np-si')){ if(listo) return; cerrar(false); si(); } else if(b.dataset.ir) cerrar(b.dataset.ir); else if(b.matches('.np-x,.np-vo')) cerrar(); });
  document.addEventListener('keydown', tec, true); document.body.appendChild(ov); document.documentElement.classList.add('np-abierta'); $('np-ov-t').focus({preventScroll:true}); return true;
}
function ir(k){
  if(/^np-/.test(k)){ if(k==='np-gar'||k==='np-fac'){ $(k)._mano=true; abrirExtra($(k), true); } var e=k==='np-dir'?$('f-direccion'):k==='np-tienda'?$('f-tienda-suc'):(k==='np-obs'?$('f-obs'):$(k).querySelector('input')); var d=e.getBoundingClientRect().top+window.scrollY, br=$('fp-barra'); window.scrollTo({ top:Math.max(0, d-hdrAltoEn(d)-(br.offsetParent?br.offsetHeight*zoomPag():0)-70), behavior:'smooth' }); setTimeout(function(){ e.focus({preventScroll:true}); }, 350); return; }
  gladoIr(k);
}
function cero(){
  var b=$('f-submit'); if(b && b.disabled){ toast('Hay un pedido enviándose. Esperá el resultado.','err',5000); return; }
  var tie=!!VENTA_TIENDA, tipo=docTipoSel(), suc=V('f-tienda-suc');   // (01/01) queda vacío lo MISMO que estaba cargando, no un pedido a domicilio
  if(cotFormMedio()){
    if(preguntaYa('Se borra lo que escribiste y las imágenes sin guardar.\n\nAceptar: vaciar el formulario.\nCancelar: seguir como está.', { icono:'🧹', aviso:true, titulo:'¿Vaciar el formulario?',
      lineas:['Se borra lo que escribiste y las imágenes sin guardar.'], no:'Seguir como está', si:'Sí, vaciarlo', peligro:true }, cero)!==true) return;
    descartarImagenesSinPegar(); }
  resetForm(); OK=''; ADEL=false;
  if(tie){ VENTA_TIENDA=true; pintarModoTienda(); if(suc) $('f-tienda-suc').value=suc; } else if(tipo!=='OC'){ segSet('f-doc-tipo', tipo); setDocTipo(); }
  pintar(); window.scrollTo({ top:0, behavior:'smooth' });
}
/* lo que `resetForm` no sabe: un pedido nuevo arranca sin adelanto elegido, con garantía y factura cerradas y sin nada confirmado */
function nuevo(){ sacOlvidar(); if($('np-peg')) $('np-peg').remove(); ADEL=false; ANT=null; OK=''; if(ARMADO) ['np-gar','np-fac'].forEach(function(i){ $(i)._mano=null; }); }
window.NP26={ pegar:pegar, lectura:lectura, semana:semana, primer:primerDia, leer:leerMensaje, nuevo:nuevo, armar:armar, pintar:pintar, izq:izq, der:der, pie:pie, dia:elegirDia, revisar:revisar, cero:cero, armado:function(){ return ARMADO; }, apagar:function(){ document.documentElement.classList.remove('np26'); } };
})();
