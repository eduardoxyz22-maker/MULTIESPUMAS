/* ============================================================================
   📋✨ CONTABILIDAD → VENTAS CON EL DISEÑO DE JARVIS (29/12/2026; carpeta 23 «Ventas»).
   SOLO PRESENTACIÓN. `cxTopPintar` (pedidos.html) le pasa lo que ya calculó: la lista del período, los totales (`CX_TOP_M`), «Para hacer»
   (`cxHacerDatos`), las marcas y la ATC contra costo; acá solo se dibuja. No guarda nada y los botones llaman a las funciones de siempre.
   Las tres vistas de la lista: simple, 14 columnas (la tabla `#tbl-conta` de siempre) y fichas. En Mayoristas (`d.may`) cambia el título, las marcas por los clientes y los botones; los avisos los elige `cxHacerDatos`.
   ⚠️ Un aviso NUEVO de `cxHacerDatos` sale solo (con el ícono de su gravedad si no está en `icoDe`): nunca se pierde.
   ⚠️ Al cambiar este archivo o el .css, subir `V23_V` en pedidos.html y `node --check`. Prueba: tests/test_ventas23.js.
   ========================================================================== */
(function(){
'use strict';
var ICO={"ClipboardList":"<rect width=\"8\" height=\"4\" x=\"8\" y=\"2\" rx=\"1\" ry=\"1\"/><path d=\"M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2\"/><path d=\"M12 11h4\"/><path d=\"M12 16h4\"/><path d=\"M8 11h.01\"/><path d=\"M8 16h.01\"/>","Hourglass":"<path d=\"M5 22h14\"/><path d=\"M5 2h14\"/><path d=\"M17 22v-4.172a2 2 0 0 0-.586-1.414L12 12l-4.414 4.414A2 2 0 0 0 7 17.828V22\"/><path d=\"M7 2v4.172a2 2 0 0 0 .586 1.414L12 12l4.414-4.414A2 2 0 0 0 17 6.172V2\"/>","ReceiptText":"<path d=\"M13 16H8\"/><path d=\"M14 8H8\"/><path d=\"M16 12H8\"/><path d=\"M4 3a1 1 0 0 1 1-1 1.3 1.3 0 0 1 .7.2l.933.6a1.3 1.3 0 0 0 1.4 0l.934-.6a1.3 1.3 0 0 1 1.4 0l.933.6a1.3 1.3 0 0 0 1.4 0l.933-.6a1.3 1.3 0 0 1 1.4 0l.934.6a1.3 1.3 0 0 0 1.4 0l.933-.6A1.3 1.3 0 0 1 19 2a1 1 0 0 1 1 1v18a1 1 0 0 1-1 1 1.3 1.3 0 0 1-.7-.2l-.933-.6a1.3 1.3 0 0 0-1.4 0l-.934.6a1.3 1.3 0 0 1-1.4 0l-.933-.6a1.3 1.3 0 0 0-1.4 0l-.933.6a1.3 1.3 0 0 1-1.4 0l-.934-.6a1.3 1.3 0 0 0-1.4 0l-.933.6a1.3 1.3 0 0 1-.7.2 1 1 0 0 1-1-1z\"/>","Copy":"<rect width=\"14\" height=\"14\" x=\"8\" y=\"8\" rx=\"2\" ry=\"2\"/><path d=\"M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2\"/>","CircleAlert":"<circle cx=\"12\" cy=\"12\" r=\"10\"/><line x1=\"12\" x2=\"12\" y1=\"8\" y2=\"12\"/><line x1=\"12\" x2=\"12.01\" y1=\"16\" y2=\"16\"/>","CircleCheck":"<circle cx=\"12\" cy=\"12\" r=\"10\"/><path d=\"m9 12 2 2 4-4\"/>","CircleDashed":"<path d=\"M10.1 2.182a10 10 0 0 1 3.8 0\"/><path d=\"M13.9 21.818a10 10 0 0 1-3.8 0\"/><path d=\"M17.609 3.721a10 10 0 0 1 2.69 2.7\"/><path d=\"M2.182 13.9a10 10 0 0 1 0-3.8\"/><path d=\"M20.279 17.609a10 10 0 0 1-2.7 2.69\"/><path d=\"M21.818 10.1a10 10 0 0 1 0 3.8\"/><path d=\"M3.721 6.391a10 10 0 0 1 2.7-2.69\"/><path d=\"M6.391 20.279a10 10 0 0 1-2.69-2.7\"/>","CircleHelp":"<circle cx=\"12\" cy=\"12\" r=\"10\"/><path d=\"M9.09 9a3 3 0 0 1 5.83 1c0 2-3 3-3 3\"/><path d=\"M12 17h.01\"/>","CircleDollarSign":"<circle cx=\"12\" cy=\"12\" r=\"10\"/><path d=\"M16 8h-6a2 2 0 1 0 0 4h4a2 2 0 1 1 0 4H8\"/><path d=\"M12 18V6\"/>","Truck":"<path d=\"M14 18V6a2 2 0 0 0-2-2H4a2 2 0 0 0-2 2v11a1 1 0 0 0 1 1h2\"/><path d=\"M15 18H9\"/><path d=\"M19 18h2a1 1 0 0 0 1-1v-3.65a1 1 0 0 0-.22-.624l-3.48-4.35A1 1 0 0 0 17.52 8H14\"/><circle cx=\"17\" cy=\"18\" r=\"2\"/><circle cx=\"7\" cy=\"18\" r=\"2\"/>","Store":"<path d=\"M15 21v-5a1 1 0 0 0-1-1h-4a1 1 0 0 0-1 1v5\"/><path d=\"M17.774 10.31a1.12 1.12 0 0 0-1.549 0 2.5 2.5 0 0 1-3.451 0 1.12 1.12 0 0 0-1.548 0 2.5 2.5 0 0 1-3.452 0 1.12 1.12 0 0 0-1.549 0 2.5 2.5 0 0 1-3.77-3.248l2.889-4.184A2 2 0 0 1 7 2h10a2 2 0 0 1 1.653.873l2.895 4.192a2.5 2.5 0 0 1-3.774 3.244\"/><path d=\"M4 10.95V19a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-8.05\"/>","HandCoins":"<path d=\"M11 15h2a2 2 0 1 0 0-4h-3c-.6 0-1.1.2-1.4.6L3 17\"/><path d=\"m7 21 1.6-1.4c.3-.4.8-.6 1.4-.6h4c1.1 0 2.1-.4 2.8-1.2l4.6-4.4a2 2 0 0 0-2.75-2.91l-4.2 3.9\"/><path d=\"m2 16 6 6\"/><circle cx=\"16\" cy=\"9\" r=\"2.9\"/><circle cx=\"6\" cy=\"5\" r=\"3\"/>","CalendarClock":"<path d=\"M16 14v2.2l1.6 1\"/><path d=\"M16 2v4\"/><path d=\"M21 7.5V6a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h3.5\"/><path d=\"M3 10h5\"/><path d=\"M8 2v4\"/><circle cx=\"16\" cy=\"16\" r=\"6\"/>","FileSpreadsheet":"<path d=\"M6 22a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h8a2.4 2.4 0 0 1 1.704.706l3.588 3.588A2.4 2.4 0 0 1 20 8v12a2 2 0 0 1-2 2z\"/><path d=\"M14 2v5a1 1 0 0 0 1 1h5\"/><path d=\"M8 13h2\"/><path d=\"M14 13h2\"/><path d=\"M8 17h2\"/><path d=\"M14 17h2\"/>","FileText":"<path d=\"M6 22a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h8a2.4 2.4 0 0 1 1.704.706l3.588 3.588A2.4 2.4 0 0 1 20 8v12a2 2 0 0 1-2 2z\"/><path d=\"M14 2v5a1 1 0 0 0 1 1h5\"/><path d=\"M10 9H8\"/><path d=\"M16 13H8\"/><path d=\"M16 17H8\"/>","FileSearch":"<path d=\"M6 22a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h8a2.4 2.4 0 0 1 1.704.706l3.588 3.588A2.4 2.4 0 0 1 20 8v12a2 2 0 0 1-2 2z\"/><path d=\"M14 2v5a1 1 0 0 0 1 1h5\"/><circle cx=\"11.5\" cy=\"14.5\" r=\"2.5\"/><path d=\"M13.3 16.3 15 18\"/>","ChevronDown":"<path d=\"m6 9 6 6 6-6\"/>","ChevronRight":"<path d=\"m9 18 6-6-6-6\"/>","ArrowUpRight":"<path d=\"M7 7h10v10\"/><path d=\"M7 17 17 7\"/>","ArrowRight":"<path d=\"M5 12h14\"/><path d=\"m12 5 7 7-7 7\"/>","ArrowUp":"<path d=\"m5 12 7-7 7 7\"/><path d=\"M12 19V5\"/>","ArrowDown":"<path d=\"M12 5v14\"/><path d=\"m19 12-7 7-7-7\"/>","ArrowUpDown":"<path d=\"m21 16-4 4-4-4\"/><path d=\"M17 20V4\"/><path d=\"m3 8 4-4 4 4\"/><path d=\"M7 4v16\"/>","CalendarCheck2":"<path d=\"M8 2v4\"/><path d=\"M16 2v4\"/><path d=\"M21 14V6a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h8\"/><path d=\"M3 10h18\"/><path d=\"m16 20 2 2 4-4\"/>","CalendarDays":"<path d=\"M8 2v4\"/><path d=\"M16 2v4\"/><rect width=\"18\" height=\"18\" x=\"3\" y=\"4\" rx=\"2\"/><path d=\"M3 10h18\"/><path d=\"M8 14h.01\"/><path d=\"M12 14h.01\"/><path d=\"M16 14h.01\"/><path d=\"M8 18h.01\"/><path d=\"M12 18h.01\"/><path d=\"M16 18h.01\"/>","Package":"<path d=\"M11 21.73a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73z\"/><path d=\"M12 22V12\"/><polyline points=\"3.29 7 12 12 20.71 7\"/><path d=\"m7.5 4.27 9 5.15\"/>","FolderOpen":"<path d=\"m6 14 1.5-2.9A2 2 0 0 1 9.24 10H20a2 2 0 0 1 1.94 2.5l-1.54 6a2 2 0 0 1-1.95 1.5H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h3.9a2 2 0 0 1 1.69.9l.81 1.2a2 2 0 0 0 1.67.9H18a2 2 0 0 1 2 2v2\"/>","Vault":"<rect width=\"18\" height=\"18\" x=\"3\" y=\"3\" rx=\"2\"/><circle cx=\"7.5\" cy=\"7.5\" r=\".5\" fill=\"currentColor\"/><path d=\"m7.9 7.9 2.7 2.7\"/><circle cx=\"16.5\" cy=\"7.5\" r=\".5\" fill=\"currentColor\"/><path d=\"m13.4 10.6 2.7-2.7\"/><circle cx=\"7.5\" cy=\"16.5\" r=\".5\" fill=\"currentColor\"/><path d=\"m7.9 16.1 2.7-2.7\"/><circle cx=\"16.5\" cy=\"16.5\" r=\".5\" fill=\"currentColor\"/><path d=\"m13.4 13.4 2.7 2.7\"/><circle cx=\"12\" cy=\"12\" r=\"2\"/>","Search":"<path d=\"m21 21-4.34-4.34\"/><circle cx=\"11\" cy=\"11\" r=\"8\"/>","X":"<path d=\"M18 6 6 18\"/><path d=\"m6 6 12 12\"/>","List":"<path d=\"M3 5h.01\"/><path d=\"M3 12h.01\"/><path d=\"M3 19h.01\"/><path d=\"M8 5h13\"/><path d=\"M8 12h13\"/><path d=\"M8 19h13\"/>","Table2":"<path d=\"M9 3H5a2 2 0 0 0-2 2v4m6-6h10a2 2 0 0 1 2 2v4M9 3v18m0 0h10a2 2 0 0 0 2-2V9M9 21H5a2 2 0 0 1-2-2V9m0 0h18\"/>","LayoutGrid":"<rect width=\"7\" height=\"7\" x=\"3\" y=\"3\" rx=\"1\"/><rect width=\"7\" height=\"7\" x=\"14\" y=\"3\" rx=\"1\"/><rect width=\"7\" height=\"7\" x=\"14\" y=\"14\" rx=\"1\"/><rect width=\"7\" height=\"7\" x=\"3\" y=\"14\" rx=\"1\"/>","RefreshCw":"<path d=\"M3 12a9 9 0 0 1 9-9 9.75 9.75 0 0 1 6.74 2.74L21 8\"/><path d=\"M21 3v5h-5\"/><path d=\"M21 12a9 9 0 0 1-9 9 9.75 9.75 0 0 1-6.74-2.74L3 16\"/><path d=\"M8 16H3v5\"/>","Eye":"<path d=\"M2.062 12.348a1 1 0 0 1 0-.696 10.75 10.75 0 0 1 19.876 0 1 1 0 0 1 0 .696 10.75 10.75 0 0 1-19.876 0\"/><circle cx=\"12\" cy=\"12\" r=\"3\"/>","EyeOff":"<path d=\"M10.733 5.076a10.744 10.744 0 0 1 11.205 6.575 1 1 0 0 1 0 .696 10.747 10.747 0 0 1-1.444 2.49\"/><path d=\"M14.084 14.158a3 3 0 0 1-4.242-4.242\"/><path d=\"M17.479 17.499a10.75 10.75 0 0 1-15.417-5.151 1 1 0 0 1 0-.696 10.75 10.75 0 0 1 4.446-5.143\"/><path d=\"m2 2 20 20\"/>","Check":"<path d=\"M20 6 9 17l-5-5\"/>","CheckCheck":"<path d=\"M18 6 7 17l-5-5\"/><path d=\"m22 10-7.5 7.5L13 16\"/>","Clock3":"<circle cx=\"12\" cy=\"12\" r=\"10\"/><path d=\"M12 6v6h4\"/>","UsersRound":"<path d=\"M18 21a8 8 0 0 0-16 0\"/><circle cx=\"10\" cy=\"8\" r=\"5\"/><path d=\"M22 20c0-3.37-2-6.5-4-8a5 5 0 0 0-.45-8.3\"/>","BadgeAlert":"<path d=\"M3.85 8.62a4 4 0 0 1 4.78-4.77 4 4 0 0 1 6.74 0 4 4 0 0 1 4.78 4.78 4 4 0 0 1 0 6.74 4 4 0 0 1-4.77 4.78 4 4 0 0 1-6.75 0 4 4 0 0 1-4.78-4.77 4 4 0 0 1 0-6.76Z\"/><line x1=\"12\" x2=\"12\" y1=\"8\" y2=\"12\"/><line x1=\"12\" x2=\"12.01\" y1=\"16\" y2=\"16\"/>","Monitor":"<rect width=\"20\" height=\"14\" x=\"2\" y=\"3\" rx=\"2\"/><line x1=\"8\" x2=\"16\" y1=\"21\" y2=\"21\"/><line x1=\"12\" x2=\"12\" y1=\"17\" y2=\"21\"/>","Tags":"<path d=\"M13.172 2a2 2 0 0 1 1.414.586l6.71 6.71a2.4 2.4 0 0 1 0 3.408l-4.592 4.592a2.4 2.4 0 0 1-3.408 0l-6.71-6.71A2 2 0 0 1 6 9.172V3a1 1 0 0 1 1-1z\"/><path d=\"M2 7v6.172a2 2 0 0 0 .586 1.414l6.71 6.71a2.4 2.4 0 0 0 3.191.193\"/><circle cx=\"10.5\" cy=\"6.5\" r=\".5\" fill=\"currentColor\"/>","Banknote":"<rect width=\"20\" height=\"12\" x=\"2\" y=\"6\" rx=\"2\"/><circle cx=\"12\" cy=\"12\" r=\"2\"/><path d=\"M6 12h.01M18 12h.01\"/>","QrCode":"<rect width=\"5\" height=\"5\" x=\"3\" y=\"3\" rx=\"1\"/><rect width=\"5\" height=\"5\" x=\"16\" y=\"3\" rx=\"1\"/><rect width=\"5\" height=\"5\" x=\"3\" y=\"16\" rx=\"1\"/><path d=\"M21 16h-3a2 2 0 0 0-2 2v3\"/><path d=\"M21 21v.01\"/><path d=\"M12 7v3a2 2 0 0 1-2 2H7\"/><path d=\"M3 12h.01\"/><path d=\"M12 3h.01\"/><path d=\"M12 16v.01\"/><path d=\"M16 12h1\"/><path d=\"M21 12v.01\"/><path d=\"M12 21v-1\"/>","CreditCard":"<rect width=\"20\" height=\"14\" x=\"2\" y=\"5\" rx=\"2\"/><line x1=\"2\" x2=\"22\" y1=\"10\" y2=\"10\"/>","Landmark":"<path d=\"M10 18v-7\"/><path d=\"M11.12 2.198a2 2 0 0 1 1.76.006l7.866 3.847c.476.233.31.949-.22.949H3.474c-.53 0-.695-.716-.22-.949z\"/><path d=\"M14 18v-7\"/><path d=\"M18 18v-7\"/><path d=\"M3 22h18\"/><path d=\"M6 18v-7\"/>","Wallet":"<path d=\"M19 7V4a1 1 0 0 0-1-1H5a2 2 0 0 0 0 4h15a1 1 0 0 1 1 1v4h-3a2 2 0 0 0 0 4h3a1 1 0 0 0 1-1v-2a1 1 0 0 0-1-1\"/><path d=\"M3 5v14a2 2 0 0 0 2 2h15a1 1 0 0 0 1-1v-4\"/>","Sparkles":"<path d=\"M11.017 2.814a1 1 0 0 1 1.966 0l1.051 5.558a2 2 0 0 0 1.594 1.594l5.558 1.051a1 1 0 0 1 0 1.966l-5.558 1.051a2 2 0 0 0-1.594 1.594l-1.051 5.558a1 1 0 0 1-1.966 0l-1.051-5.558a2 2 0 0 0-1.594-1.594l-5.558-1.051a1 1 0 0 1 0-1.966l5.558-1.051a2 2 0 0 0 1.594-1.594z\"/><path d=\"M20 2v4\"/><path d=\"M22 4h-4\"/><circle cx=\"4\" cy=\"20\" r=\"2\"/>","History":"<path d=\"M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8\"/><path d=\"M3 3v5h5\"/><path d=\"M12 7v5l4 2\"/>","ArrowDownUp":"<path d=\"m3 16 4 4 4-4\"/><path d=\"M7 20V4\"/><path d=\"m21 8-4-4-4 4\"/><path d=\"M17 4v16\"/>","ListChecks":"<path d=\"M13 5h8\"/><path d=\"M13 12h8\"/><path d=\"M13 19h8\"/><path d=\"m3 17 2 2 4-4\"/><path d=\"m3 7 2 2 4-4\"/>","NotebookPen":"<path d=\"M13.4 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-7.4\"/><path d=\"M2 6h4\"/><path d=\"M2 10h4\"/><path d=\"M2 14h4\"/><path d=\"M2 18h4\"/><path d=\"M21.378 5.626a1 1 0 1 0-3.004-3.004l-5.01 5.012a2 2 0 0 0-.506.854l-.837 2.87a.5.5 0 0 0 .62.62l2.87-.837a2 2 0 0 0 .854-.506z\"/>","Paperclip":"<path d=\"m16 6-8.414 8.586a2 2 0 0 0 2.829 2.829l8.414-8.586a4 4 0 1 0-5.657-5.657l-8.379 8.551a6 6 0 1 0 8.485 8.485l8.379-8.551\"/>","ShoppingBag":"<path d=\"M16 10a4 4 0 0 1-8 0\"/><path d=\"M3.103 6.034h17.794\"/><path d=\"M3.4 5.467a2 2 0 0 0-.4 1.2V20a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6.667a2 2 0 0 0-.4-1.2l-2-2.667A2 2 0 0 0 17 2H7a2 2 0 0 0-1.6.8z\"/>","NotebookText":"<path d=\"M2 6h4\"/><path d=\"M2 10h4\"/><path d=\"M2 14h4\"/><path d=\"M2 18h4\"/><rect width=\"16\" height=\"20\" x=\"4\" y=\"2\" rx=\"2\"/><path d=\"M9.5 8h5\"/><path d=\"M9.5 12H16\"/><path d=\"M9.5 16H14\"/>"};
var ARTE='ventas23/arte/', VS='?v='+(typeof V23_V==='string' ? V23_V : '');
var $=function(id){ return document.getElementById(id); };
var pane=function(){ return $('cta-pane-ventas'); };
var ico=function(n, c){ return '<svg class="v23-i'+(c ? ' '+c : '')+'" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">'+(ICO[n]||'')+'</svg>'; };
var arte=function(n, c){ return '<img src="'+ARTE+n+'.webp'+VS+'" alt="" class="'+(c||'')+'" loading="eager" decoding="async">'; };
var quieto=function(){ try{ return (navigator.webdriver && !window.V23_ANIMA) || matchMedia('(prefers-reduced-motion:reduce)').matches; }catch(e){ return false; } };
var bs=function(n){ return iasBs(n); };                         // «Bs 1.250» o «Bs 1.250,50»
var cnt=function(n, u, p){ return n+' '+(n===1 ? u : (p||u+'s')); };
var ang=function(){ return cxAngosto(); }, cel=function(){ try{ return matchMedia('(max-width:700px)').matches; }catch(e){ return false; } };
/* «Bs 1.234,50» en grande: la moneda y los centavos, chicos */
var cifra=function(n){ var t=bs(n).replace(/^Bs\s*/, ''), k=t.split(','); return '<small>Bs</small> <span class="v23-num" data-n="'+r2(n)+'">'+esc(k[0])+(k[1] ? '<i>,'+esc(k[1])+'</i>' : '')+'</span>'; };
ICO.ArrowLeft=ICO.ArrowLeft||'<path d="m12 19-7-7 7-7"/><path d="M19 12H5"/>'; ICO.X=ICO.X||'<path d="M18 6 6 18"/><path d="m6 6 12 12"/>'; ICO.Filter=ICO.Filter||'<path d="M3 6h18"/><path d="M7 12h10"/><path d="M10 18h4"/>'; ICO.Bell=ICO.Bell||'<path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9"/><path d="M10.300 21a1.940 1.940 0 0 0 3.400 0"/>';
var S={ mas:false, ok:false, fil:false, clave:'', num:{}, fr:0 };

/* ---------- las vistas de la lista ---------- */
function forma(){
  var f=cxLS('me_v23_vista')||'';
  if(ang()) return f==='tabla' ? 'tabla' : 'fichas';
  return (f==='tabla' || f==='fichas') ? f : 'simple';
}
function ver(f){ cxLS('me_v23_vista', (f==='simple' || (ang() && f==='fichas')) ? null : f); renderConta(); }

/* ---------- arriba: para hacer + el período ---------- */
function clave(o){ var m=String(o.fn||'').match(/cxTopFiltro\('(\w+)'\)/); return m ? m[1] : ''; }
function icoDe(o){
  var k=clave(o), f=String(o.fn||''), t=String(o.t||'');
  var M={ sdoc:'FileText', exc:'CircleDollarSign', smon:'CircleHelp', envf:'Truck', smar:'CircleDashed', carg:'Monitor' };
  if(M[k]) return M[k];
  if(/^nxPst/.test(f)) return 'ReceiptText';
  if(/^cxDup/.test(f)) return 'Copy';
  if(/^cbzAbrir/.test(f)) return 'CalendarClock';
  if(/^cpv/.test(f)) return 'FileSearch';
  if(/^crs/.test(f)) return 'BadgeAlert';
  if(/^abrirRetiros/.test(f)) return 'HandCoins';
  if(/^abrirPorCobrar/.test(f)) return /meses anteriores/.test(t) ? 'History' : 'Hourglass';
  return 'CircleAlert';
}
/* Si el aviso es de UNA sola venta, cuál: el botón la abre directo. La busca con la MISMA regla con la que se contó. */
function unaDe(o, d){
  if(o.n!==1) return null;
  try{
    var k=clave(o), f=String(o.fn||''), L=null;
    if(k){ var c=cxChipDef({ k:k }); L=c ? d.list.filter(c.f) : null; }
    else if(/^abrirPorCobrar/.test(f)) L=/meses anteriores/.test(o.t) ? (d.M.ant||[]).map(function(x){ return x.p; }) : d.list.filter(function(p){ return !p.pagado && contaFaltaCobrar(p)>0.005; });
    else if(/^nxPst/.test(f)) L=nxPstLista().map(function(x){ return x.p; });
    return (L && L.length===1) ? L[0] : null;
  }catch(e){ return null; }
}
function tarea(o, d, sola){
  var p=unaDe(o, d), debe=/^abrirPorCobrar/.test(String(o.fn||'')), ant=debe && /meses anteriores/.test(o.t);
  var tit=(debe && !ant) ? ('Cobrar '+bs(d.R.saldo)) : esc(o.t), sub='', chico='';
  if(p){
    sub=esc([p.cliente||'—', p.nota ? ('Nota '+p.nota) : '', ocEtiq(p.oc)].filter(Boolean).join(' · '));
    chico=debe ? ('Venta '+bs(ventaTotal(p))+' · Cobrado '+bs(contaCobrado(p))) : esc(o.s||'');
  } else { sub=debe && !ant ? esc(cnt(o.n, 'venta')+' · '+(o.s||'')) : esc(String(o.s||'').replace(/(?:🧾|📄)\s*/g, '')); }
  var fn=p ? ('showContaModal(this.getAttribute(\'data-id\'))" data-id="'+esc(String(p.id))) : o.fn;
  return '<button type="button" class="v23-t v23-s'+esc(o.sev)+(sola ? ' v23-sola' : '')+(debe ? ' v23-reloj' : '')+'" onclick="'+fn+'">'+
    '<span class="v23-t-i">'+ico(icoDe(o))+(o.n>1 ? '<b>'+esc(String(o.n))+'</b>' : '')+'</span>'+
    '<span class="v23-t-x"><strong>'+tit+'</strong>'+(sub ? '<span>'+sub+'</span>' : '')+(chico ? '<small>'+chico+'</small>' : '')+((d.av && !debe) ? m418Html(d.av, o) : '')+'</span>'+
    '<span class="v23-t-b">'+(p ? 'Abrir nota' : esc(o.b||'Ver'))+' '+ico('ArrowUpRight')+'</span></button>';
}
function hacerHtml(d){
  var I=d.I, V=(cel() && I.length>4) ? I.slice(0, 3) : d.V, ab=S.mas ? I : V, resto=I.slice(V.length), n=d.list.length, sev=I.length ? I[0].sev : '';
  var pag=d.list.filter(function(p){ return !!p.pagado; }).length, av=n ? pag/n*100 : 0;
  var pct=(pag<n ? Math.min(99, Math.floor(av)) : 100);
  var h='<div class="v23-tit"><span class="v23-tit-i">'+ico('ClipboardList')+'</span><h4 role="heading" aria-level="2">Para hacer</h4>'+(I.length ? '<b class="v23-s'+sev+'">'+I.length+'</b>' : '')+'<small>'+(I.length ? 'antes del cierre del mes' : '')+'</small>'+(I.length ? '<button type="button" class="v23-tit-b" onclick="V23.ven(\'alertas\')">'+ico('Bell')+'Ver alertas</button>' : '')+'</div>';
  h+='<div class="v23-ts">'+(I.length ? ab.map(function(o){ return tarea(o, d, I.length===1); }).join('')
    : '<div class="v23-sano">'+arte('contador')+'<div><strong>'+(d.q ? 'Sin tareas en esta búsqueda' : 'Todo en orden para el cierre')+'</strong><p>Sin pagos a medio cargar, sin repetidas, sin saldos ni nada por cargar al sistema.</p></div></div>')+
    (resto.length ? '<button type="button" class="v23-mas" onclick="V23.mas()">'+(S.mas ? 'Ver menos' : ('Ver '+resto.length+' más: '+esc(resto.map(function(o){ return o.t.split(' · ')[0].toLowerCase()+' ('+o.n+')'; }).join(' · '))))+'</button>' : '')+'</div>';
  /* con poco para hacer, el lugar que sobra muestra lo último que se cargó */
  if(!d.may && I.length<4 && n>2) h+='<div class="v23-ult"><h5 role="heading" aria-level="3">Lo último que '+(d.vSel ? 'se cargó' : 'cargó el equipo')+'</h5>'+d.list.slice(0, I.length ? 3 : 2).map(function(p){ var E=estado(p);
    return '<button type="button" class="v23-'+E.k+'" data-id="'+esc(String(p.id))+'" onclick="V23.abrir(this.getAttribute(\'data-id\'))"><span><b>'+esc(p.cliente||'—')+'</b><small>'+esc([p.nota ? 'Nota '+p.nota : 'Sin nota', ocEtiq(p.oc), (fmtFechaCorta(contaFecha(p))+(p.ts ? ' '+hhmmDeTs(p.ts) : ''))].concat(d.vSel ? [] : [p.vendedor||'']).filter(Boolean).join(' · '))+'</small></span><span class="v23-ult-b"><b>'+bs(ventaTotal(p))+'</b><small>'+esc(E.t)+'</small></span></button>'; }).join('')+'</div>';
  if(n) h+='<button type="button" class="v23-pro" onclick="V23.filtro(\'pag\')" title="Ver las pagadas"'+(pag ? '' : ' disabled')+'><span><b>'+pag+' de '+n+'</b> ventas pagadas</span><strong>'+pct+' %</strong>'+
    '<span class="v23-pro-l'+(n<=40 ? ' v23-seg' : '')+'" style="--n:'+n+';--p:'+av.toFixed(2)+'%"><i></i></span></button>';
  if((I.ok||[]).length) h+='<div class="v23-ok'+(S.ok ? ' ab' : '')+'"><button type="button" class="v23-ok-t" onclick="V23.ok()" aria-expanded="'+S.ok+'">'+ico('CircleCheck')+' Al día <small>'+cnt(I.ok.length, 'control', 'controles')+'</small>'+ico('ChevronDown', 'v23-fl')+'</button>'+
    '<div class="v23-ok-l">'+I.ok.map(function(t){ return '<span>'+ico('Check')+esc(t)+'</span>'; }).join('')+'</div></div>';
  return h;
}
function aroHtml(M){
  var hay=M.vendido>0.005, cob=Math.max(0, Math.min(M.cobrado, M.vendido)), fal=Math.max(0, Math.min(M.falta, M.vendido-cob));
  var a=hay ? cob/M.vendido*100 : 0, b=hay ? fal/M.vendido*100 : 0;
  var num=!hay ? '—' : ((cob<M.vendido-0.005) ? Math.min(99.9, Math.round(a*10)/10) : 100);
  var arco=function(col, desde, largo, cls){ return largo>0.05 ? '<circle cx="80" cy="80" r="68" pathLength="100" stroke="'+col+'" stroke-dasharray="'+largo.toFixed(2)+' '+(100-largo).toFixed(2)+'" stroke-dashoffset="-'+desde.toFixed(2)+'" class="'+cls+'"/>' : ''; };
  return '<button type="button" class="v23-aro" onclick="V23.cobros()"'+(hay ? '' : ' disabled')+' aria-label="'+(hay ? ('Cobrado '+String(num).replace('.', ',')+' %. Ver cómo pagaron') : 'Sin ventas')+'">'+
    '<svg viewBox="0 0 160 160" aria-hidden="true"><defs><linearGradient id="v23-au" x1="0" y1="0" x2="1" y2=".9"><stop stop-color="#007f79"/><stop offset=".54" stop-color="#04b493"/><stop offset="1" stop-color="#3ad5a6"/></linearGradient></defs>'+
    '<g transform="rotate(-90 80 80)" stroke-width="15.5" fill="none"><circle cx="80" cy="80" r="68" stroke="#e7f1f2"/>'+arco('#f05165', a, b, '')+arco('url(#v23-au)', 0, a, 'v23-aro-c')+'</g></svg>'+
    '<span><strong><span class="v23-num" data-n="'+(hay ? num : 0)+'" data-d="1">'+String(num).replace('.', ',')+'</span>'+(hay ? '<i>%</i>' : '')+'</strong>'+(hay ? 'Cobrado' : 'Sin ventas')+'</span></button>';
}
function marcasHtml(d){
  var P=[], K=d.K||{ M:{} };
  MARCAS.forEach(function(g){ if(K.suya && g.k!==K.suya) return; var x=K.M[g.k]; if(x) P.push({ k:g.k, nom:g.lbl, col:g.col, x:x }); });
  if(K.sin && K.sin.n && !K.suya) P.push({ k:'sin', nom:'Sin marca', col:'#94a3b8', x:K.sin });
  if(P.length<2) return '';
  return '<div class="v23-mk">'+P.map(function(o){ var X=d.D[o.k]||{}, f=X.falta||0, on=CX_FILTRO && CX_FILTRO.k==='marca' && CX_FILTRO.v===o.k;
    return '<button type="button" class="v23-mk-f" style="--c:'+o.col+'" aria-pressed="'+!!on+'"'+(o.x.n ? '' : ' disabled')+' onclick="V23.marca(\''+o.k+'\')" title="'+(on ? 'Ver todas' : 'Ver solo las ventas de '+esc(o.nom))+'"><i></i><span><b>'+esc(o.nom)+'</b><small>'+cnt(o.x.n, 'venta')+' · '+cnt(o.x.u, 'unidad', 'unidades')+'</small></span><span class="v23-mk-b"><b>'+bs(o.x.bs)+'</b><small>'+(f>0.005 ? 'cobrado '+bs(X.cob||0)+'<br><em>falta '+bs(f)+'</em>' : (o.x.n ? 'todo cobrado' : ''))+'</small></span>'+ico('ChevronRight')+'</button>'; }).join('')+
    '<span class="v23-mk-l">'+P.map(function(o){ return '<i style="flex:'+Math.max(0, o.x.bs)+';background:'+o.col+'"></i>'; }).join('')+'</span></div>';
}
/* 🏭 Mayoristas: en vez de las marcas, a quién se le vendió (los nombres juntos, como en la Cobranza). Tocar uno filtra la lista. */
function clientesHtml(d){
  var C={}; d.list.forEach(function(p){ var k=cbzMayCliente(p), x=C[k]||(C[k]={ k:k, bs:0, n:0, u:0, f:0, sm:0, pl:cbzPlazoDe(p) }), f=contaFaltaCobrar(p); x.bs=r2(x.bs+ventaTotal(p)); x.n++; x.u+=pryUnidadesDe(p).u; if(f>0.005) x.f=r2(x.f+f); if(sinMontoAnotado(p)) x.sm++; });
  var L=Object.keys(C).map(function(k){ return C[k]; }).sort(function(a, b){ return b.bs-a.bs || b.n-a.n; }); if(!L.length) return '';
  var V=S.cli ? L : L.slice(0, 4), max=L[0].bs||1, on=(CX_FILTRO && CX_FILTRO.k==='cli') ? CX_FILTRO.v : '';
  return '<section class="v23-c v23-may" aria-label="A quién se le vendió"><h5 role="heading" aria-level="3">'+ico('UsersRound')+'A quién se le vendió <small>'+cnt(L.length, 'cliente')+' · tocá uno para ver solo sus ventas</small>'+
    (L.length>4 ? '<button type="button" class="v23-may-m" onclick="V23.clientes()" aria-expanded="'+!!S.cli+'">'+(S.cli ? 'Ver menos' : 'Ver '+(L.length-4)+' más')+ico('ChevronDown', S.cli ? 'v23-gira' : '')+'</button>' : '')+'</h5><div class="v23-may-g">'+V.map(function(x){
    return '<button type="button" data-v="'+esc(x.k)+'" aria-pressed="'+(on===x.k)+'" onclick="V23.cliente(this.getAttribute(\'data-v\'))"><span><b>'+esc(x.k)+'</b><small>'+cnt(x.n, 'venta')+' · '+cnt(x.u, 'unidad', 'unidades')+' · '+(x.pl>0 ? 'paga a '+x.pl+' días' : 'paga al recibir')+'</small></span><span class="v23-may-b"><b>'+bs(x.bs)+'</b><small>'+(x.f>0.005 ? '<em>falta '+bs(x.f)+'</em>' : (x.sm ? '' : 'todo cobrado'))+(x.sm ? (x.f>0.005 ? '<br>' : '')+'<em>'+x.sm+' sin monto</em>' : '')+'</small></span><i style="--w:'+Math.max(2, x.bs/max*100).toFixed(1)+'%"></i></button>'; }).join('')+
    '</div></section>';
}
function unidades(d){ var u=0, K=d.K||{ M:{} }; Object.keys(K.M||{}).forEach(function(k){ u+=Number(K.M[k].u)||0; }); if(K.sin) u+=Number(K.sin.u)||0; return u; }
function resumenHtml(d){
  var M=d.M, v=d.vSel, fijo=ctaVendFijo(), n=M.n, u=unidades(d), falta=M.falta>0.005, ant=(M.ant||[]).length, ex=(M.exceso||0)>0.005;
  if(d.may) v=mayoristasTxt();
  var mk=(v && !d.may) ? MARCAS.filter(function(g){ return g.k===marcaDe(v); })[0] : null, h='';
  h+='<div class="v23-per"><span class="v23-ini">'+(v ? esc(quienIni(v)) : ico('UsersRound'))+'</span><div><h4 role="heading" aria-level="2">'+esc(v || 'Todo el equipo')+'</h4><p>'+esc(cxTopPeriodo())+' · '+(contaBase()==='entrega' ? 'por entrega agendada / facturado' : 'por fecha de ingreso')+'</p></div>'+
    (d.may ? '<span class="v23-pill v23-pmay" title="Aparte de las ventas del equipo de tienda">'+ico('Store')+'Mayoristas</span>' : (mk ? '<span class="v23-pill" style="--c:'+mk.col+'">'+esc(mk.ico+' '+mk.lbl)+'</span>' : ''))+'</div>';
  h+=fiesta(d);
  if(d.q) h+='<div class="v23-q">'+ico('Search')+'<span>Solo lo que coincide con «'+esc(d.q)+'»</span><button type="button" onclick="V23.sinBusqueda()">Quitar '+ico('X')+'</button></div>';
  h+='<div class="v23-fila"><div class="v23-hero" data-lift><span class="v23-br" aria-hidden="true"></span><span class="v23-cin" aria-hidden="true"><i></i><i></i><i></i></span>'+
    '<button type="button" class="v23-ven" onclick="V23.filtro(null)" title="Ver todas las ventas"><span class="v23-rot">Vendido</span><strong class="v23-cif">'+cifra(M.vendido)+'</strong>'+
      '<span class="v23-dat">'+cnt(n, 'venta')+' <i></i> '+cnt(u, 'unidad', 'unidades')+' '+ico('ChevronRight')+'</span></button>'+
    '<span class="v23-col" aria-hidden="true">'+arte('colchon')+'<i></i><i></i></span></div>';
  h+='<div class="v23-det">'+aroHtml(M)+'<div class="v23-caps">'+
    '<button type="button" class="v23-cap v23-cob" data-lift onclick="V23.cobros()"'+(n ? '' : ' disabled')+'>'+arte('caja')+'<span><span class="v23-rot">Ya cobrado</span><strong class="v23-cif">'+cifra(M.cobrado)+'</strong><small'+(ex ? ' class="v23-ojo"' : '')+'>'+(ex ? bs(M.exceso)+' cobrado de más' : 'Ver cómo pagaron')+'</small></span>'+ico('ChevronRight')+'</button>'+
    '<button type="button" class="v23-cap '+(falta ? 'v23-fal' : (n ? 'v23-lis' : 'v23-nada'))+'" data-lift onclick="'+((falta || ant) ? "abrirPorCobrar('ventas')" : "V23.filtro('pag')")+'"'+((n || ant) ? '' : ' disabled')+'>'+(falta ? arte('pendiente', 'v23-pen') : '<span class="v23-logro">'+ico(n ? 'CircleCheck' : 'Wallet')+'</span>')+
      '<span><span class="v23-rot">Falta cobrar</span><strong class="v23-cif">'+(falta ? cifra(M.falta) : (n ? 'Nada' : cifra(0)))+'</strong><small>'+(falta ? cnt(M.nDeben, 'venta')+' con saldo' : 'No queda saldo')+(ant ? '<br>'+esc(saldosAnterioresTxt(M.ant)) : '')+'</small></span>'+ico('ChevronRight')+'</button></div></div>';
  h+='</div>';
  if(!d.may) try{ var cl=crsLista(v ? String(v) : ''); if(cl.length) h+='<button type="button" class="v23-crs" onclick="crsAbrir(\''+esc(String(v||'').replace(/'/g, ''))+'\')">'+ico('BadgeAlert')+'<span><b>'+bs(crsSuma(cl))+' anotados sin comprobante que los cubra</b> · '+cnt(cl.length, 'venta')+'</span>'+ico('ChevronRight')+'</button>'; }catch(e){}
  if(!d.may) h+=marcasHtml(d);
  if(d.stc) h+='<button type="button" class="v23-atc" onclick="cxStcIr()" title="No suma a las ventas ni a la comisión; sí se factura y entra a la caja">'+arte('reparacion')+'<span>ATC contra costo <b>'+bs(d.stc.bs)+'</b>'+(d.stc.sinPago ? '<em>'+d.stc.sinPago+' sin pago</em>' : '')+'</span><i></i><span>Total con ATC <b>'+bs(r2(M.vendido+d.stc.bs))+'</b> · cobrado <b>'+bs(r2(M.cobrado+d.stc.bs))+'</b></span>'+ico('ChevronRight')+'</button>';
  /* `lb-acc`: Bloki lleva a «Venta de tienda» por esa clase */
  /* (29/12, el dueño: «así como la de Ventura que tiene su emoji a colores») el dibujito a colores de cada botón */
  var B=function(fn, ic, tx, c, id){ return '<button type="button" class="v23-b'+(c||'')+'"'+(id ? ' id="'+id+'"' : '')+' onclick="'+fn+'"><span class="v23-emj" aria-hidden="true">'+ic+'</span>'+tx+'</button>'; };
  var bT=function(c){ return B('abrirVentaTienda()', '🏪', 'Venta de tienda', c); }, bR=B('abrirRetiros()', '💵', 'Retiro de efectivo', '', 'v23-retiro'), bX=B('exportConta()', '📊', 'Excel'),
    bC=d.may ? '' : B('V23.ven(\'recargos\')', '🚚', 'Recargos por vendedor'), bF=B('compsAbrir()', '🧾', 'Comprobantes'), bP=prmVe() ? B('prmAbrir()', '🏷️', 'Precios del mes') : '', b4=tr4CmpVe() ? B('tr4CmpDesdeConta()', '⚖️', 'Comparar con el TR4', '', 'tr4-cmp-btn2') : '';
  /* (29/12, el dueño: «ellos lo que más usan son venta de tienda, retiro de efectivo, cierre del mes, comprobantes, en ese orden») lo demás, en «Más acciones» */
  var bZ=function(c){ return B('cbzAbrir()', '💰', 'Cobranza', c, 'cbz-btn2'); };
  var caja=cajaBotonesHtml('v23-b').replace(/🏬\s*/g, '<span class="v23-emj" aria-hidden="true">🏬</span>');
  var mas=d.may ? (bT('')+bR+bC+bP) : (bZ('')+bX+bC+B('abrirProductosMes()', '📦', 'Productos del mes')+bP+b4+caja);
  h+='<div class="v23-bot lb-acc">'+(d.may ? (bZ(' v23-b1')+bX+b4) : (bT(' v23-b1 v23-b0')+bR+B('nxCierreAbrir()', '🗓️', 'Cierre del mes')+bF))+
    '<button type="button" class="v23-b v23-bm'+(S.acc ? ' ab' : '')+'" onclick="V23.acciones()" aria-expanded="'+!!S.acc+'" title="Más acciones">Más<span class="v23-bm-t"> acciones</span> '+ico('ChevronDown', 'v23-fl')+'</button>'+(S.acc ? '<div class="v23-extra">'+mas+'</div>' : '')+'</div>';
  return h;
}
function arriba(el, d){
  if(!cxLS('me_v23_res')) S.res=true; else S.res=false;
  S.d=d;
  var h='<section class="v23-c v23-izq" aria-label="Para hacer">'+hacerHtml(d)+'</section><section class="v23-c v23-der" aria-label="Lo vendido y lo cobrado">'+resumenHtml(d)+'</section>'+(d.may ? clientesHtml(d) : '');
  var k=[d.may ? 'may' : d.vSel, cxTopPeriodo(), contaBase()].join('|'), nueva=S.clave!==k; S.clave=k;
  pane().classList.toggle('v23-sinres', !S.res); pane().classList.toggle('v23-esmay', !!d.may);
  if(el._h!==h){
    el.classList.toggle('v23-entra', nueva && !quieto());
    conFoco(el, function(){ el.innerHTML=h; }); el._h=h;
    contar(el, nueva); mirarHero(el);
  }
  unaFila();
  barra(d);
}
/* con lo vendido y lo cobrado en una sola fila, la tarjeta de la derecha es más baja: «Lo último que se cargó» dejaría un hueco */
function unaFila(){ var f=pane().querySelector('.v23-fila'); pane().classList.toggle('v23-una', !!f && getComputedStyle(f).display==='grid'); }
/* el foco del teclado vuelve al mismo botón después de redibujar (por su lugar entre los botones, y si cambió, por su texto) */
function conFoco(box, fn){
  var a=document.activeElement, L=(a && a!==box && box.contains(a)) ? [].slice.call(box.querySelectorAll('button,[tabindex]')) : null;
  if(!L){ fn(); return; }
  var i=L.indexOf(a), k=(a.getAttribute('onclick')||'')+'|'+(a.getAttribute('data-id')||a.getAttribute('data-k')||''); fn();
  var N=[].slice.call(box.querySelectorAll('button,[tabindex]')), b=N.filter(function(x){ return ((x.getAttribute('onclick')||'')+'|'+(x.getAttribute('data-id')||x.getAttribute('data-k')||''))===k; })[0]||N[i];
  if(b) try{ b.focus({ preventScroll:true }); }catch(e){}
}
/* los números que cuentan: solo cuando cambian (al entrar, desde 0) */
function contar(el, nueva){
  var ns=[].slice.call(el.querySelectorAll('.v23-num'));
  ns.forEach(function(e, i){
    var fin=Number(e.getAttribute('data-n'))||0, de=nueva ? 0 : S.num[i]; S.num[i]=fin;
    if(quieto() || de==null || Math.abs(de-fin)<0.005) return;
    var html=e.innerHTML, dec=e.getAttribute('data-d'), t0=0, dur=900;
    var paso=function(t){ if(!e.isConnected) return; if(!t0) t0=t; var q=Math.min(1, (t-t0)/dur), v=de+(fin-de)*(1-Math.pow(1-q, 3));
      if(q>=1){ e.innerHTML=html; return; } e.textContent=dec ? (Math.round(v*10)/10).toFixed(1).replace('.', ',') : Math.round(v).toLocaleString('es-BO'); requestAnimationFrame(paso); };
    requestAnimationFrame(paso);
  });
}

/* ---------- la barra de filtros (los MISMOS campos) + el resumen en un renglón cuando está escondido ---------- */
function barra(d){
  var f=pane().querySelector('.filters'); if(!f) return;
  if(!$('v23-per')){
    f.insertAdjacentHTML('beforeend', '<div class="field v23-x v23-x-per"><button type="button" id="v23-per" onclick="V23.filtros()" aria-expanded="false"></button></div><div class="field v23-x v23-x-ojo"><button type="button" id="v23-ojo" onclick="V23.resumen()"></button></div><div class="v23-x v23-mini" id="v23-mini"></div>');
    var r=f.querySelector('[onclick="refreshConta()"]'); if(r){ r.classList.add('v23-ref'); r.title='Actualizar'; r.setAttribute('aria-label', 'Actualizar'); r.insertAdjacentHTML('beforeend', '<span class="v23-x">'+ico('RefreshCw')+'</span>'); }
    var b=$('cta-search'); if(b) b.parentNode.classList.add('v23-bus');
  }
  f.classList.toggle('v23-ab', S.fil);
  var p=$('v23-per'); p.innerHTML=ico('CalendarDays')+'<span>'+esc(cxTopPeriodo())+'<small>'+(contaBase()==='entrega' ? 'entrega / facturado' : 'ingreso')+'</small></span>'+ico('ChevronDown', 'v23-fl'); p.setAttribute('aria-expanded', String(S.fil));
  var o=$('v23-ojo'), t=S.res ? 'Ocultar el resumen' : 'Mostrar el resumen'; o.innerHTML=ico(S.res ? 'EyeOff' : 'Eye'); o.title=t; o.setAttribute('aria-label', t);
  $('v23-mini').innerHTML=S.res ? '' : '<span>Vendido <b>'+bs(d.M.vendido)+'</b></span><span>Cobrado <b>'+bs(d.M.cobrado)+'</b></span><button type="button" onclick="'+(d.M.falta>0.005 ? "abrirPorCobrar('ventas')" : "V23.filtro('pag')")+'">Falta '+bs(d.M.falta)+'</button>'+
    (d.I.length ? '<button type="button" class="v23-mini-p" onclick="V23.resumen()">'+ico('ListChecks')+cnt(d.I.length, 'tarea')+'</button>' : '');
}

/* ---------- la lista: simple y fichas ---------- */
/* ✨ una venta que pasó de «Debe» a pagada: su renglón se ilumina una vez */
function pagadas(box, list){
  var A=S.est||{}, N={}, G=[]; (S.d ? S.d.list : list).forEach(function(p){ var d=contaFaltaCobrar(p)>0.005; N[p.id]=d ? 1 : 0; if(A[p.id]===1 && !d && p.pagado) G.push(String(p.id)); });
  S.est=Object.assign(A, N); if(quieto() || !G.length) return;
  [].slice.call(box.querySelectorAll('[data-id]')).forEach(function(e){ if(G.indexOf(e.getAttribute('data-id'))>=0) e.classList.add('v23-gano'); });
}
/* ✨ al cerrar la ficha, el renglón que se abrió se marca un momento: no se pierde el lugar */
var ULT='';
function volvio(){
  if(!ULT) return; var id=ULT; ULT=''; if(quieto()) return;
  setTimeout(function(){ [].slice.call(document.querySelectorAll('#v23-lista [data-id]')).forEach(function(e){ if(e.getAttribute('data-id')===id){ e.classList.remove('v23-vuelve'); void e.offsetWidth; e.classList.add('v23-vuelve'); setTimeout(function(){ e.classList.remove('v23-vuelve'); }, 1700); } }); }, 60);
}
/* el colchón y los brillos descansan cuando no se ven */
var OJO=null;
function mirarHero(el){
  if(!('IntersectionObserver' in window)) return;
  if(!OJO) OJO=new IntersectionObserver(function(E){ E.forEach(function(x){ x.target.classList.toggle('v23-duerme', !x.isIntersecting); }); });
  OJO.disconnect(); var h=el.querySelector('.v23-hero'); if(h) OJO.observe(h);
}
function abrir(id){ ULT=String(id); if(ctaNavVa()) ctaAbrirDeLista(id); else showContaModal(id); }
function estado(p){
  var E=cxEstadoVenta(p), c=p.pagado ? crsPend(p) : null, ex=excesoCobro(p);
  if(c) return { k:'rev', i:'BadgeAlert', t:'Sin respaldo', s:crsCorto(c) };
  if(E.cls==='st-sal') return { k:'debe', i:'CircleAlert', t:'Debe '+bs(contaFaltaCobrar(p)), s:'' };
  if(ex>0.005) return { k:'rev', i:'CircleAlert', t:bs(ex)+' de más', s:'' };
  if(p.pagado) return { k:'pago', i:'CircleCheck', t:'Pagada', s:'' };
  return { k:'rev', i:'CircleDashed', t:E.txt.replace(/^\S+\s/, ''), s:'' };
}
function docHtml(p){
  var t=tndCargaTxt(p), d=docVentaDe(p), n=docNumDe(p);
  if(docVentaFalta(p)) return '<small class="v23-al">'+(d ? ((d==='F' ? 'Factura' : 'Remisión')+' sin N°') : 'Falta factura o remisión')+'</small>';
  if(!d && !t && esMayorista(p)) return '';   // Eduardo no anota el documento en el panel
  var x=d ? ((d==='F' ? 'Factura ' : 'Remisión ')+(n||'sin N°')) : 'Documento pendiente';
  return '<small>'+esc(x)+'</small>'+((t && !(d && n)) ? '<small>'+esc(t.replace(/^\S+\s/, ''))+'</small>' : '');
}
function sisHtml(p){ return regEnSistema(p) ? '<small class="v23-sis">'+ico('CheckCheck')+'En el sistema</small>' : ((p.pagado && porCargarSistema(p)) ? '<small class="v23-nosis">'+ico('Monitor')+'Falta cargarla</small>' : ''); }
/* 🎨 (29/12, el dueño: «les falta color como en Mis pedidos… para no perderse la vista») el color de cada venta: lo primero que falta manda.
   rojo debe · naranja falta el documento o hay algo para revisar · azul pagada, falta cargarla al sistema · verde lista */
var COLS=[ ['debe', 'Debe'], ['falta', 'Falta factura o revisar'], ['carga', 'Pagada, falta cargarla'], ['lista', 'Lista'] ];
function color(p, E){ return E.k==='debe' ? 'debe' : ((E.k==='rev' || docVentaFalta(p)) ? 'falta' : (porCargarSistema(p) ? 'carga' : 'lista')); }
function prodsHtml(p, max){
  var L=(p.productos||[]).filter(function(x){ return x && (String(x.desc||'').trim() || String(x.codigo||'').trim()); });
  if(!L.length) return '<span class="v23-p-no">Sin productos</span>';
  var R=(max && L.length>max) ? L.slice(max) : [], u=0, b=0; if(R.length){ L=L.slice(0, max); R.forEach(function(x){ u+=Number(x.cant)||0; b=r2(b+(prodSub(x)||0)); }); }
  return L.map(function(x){
    var q=Number(x.cant)||0, d=String(x.desc||x.codigo||'').trim(), inf=[x.medida, x.desc ? x.codigo : ''].map(function(s){ return String(s||'').trim(); }).filter(Boolean).join(' · '), sub=prodSub(x);
    return '<span class="v23-p" title="'+esc(contaProdTxt([x])[0])+'"><span class="v23-p-f">'+(prodIcoHtml(x)||ico('Package'))+'</span><span class="v23-p-x"><b>'+(q!==1 ? '<em>'+q+' × </em>' : '')+esc(d)+'</b>'+(inf ? '<small>'+esc(inf)+'</small>' : '')+'</span>'+(sub>0 ? '<span class="v23-p-s">'+bs(sub)+'</span>' : '')+'</span>';
  }).join('')+(R.length ? '<span class="v23-p-mas" title="'+esc(contaProdTxt(R).join(' · '))+'"><span>+ '+cnt(R.length, 'producto')+' más</span>'+(b>0 ? '<b>'+bs(b)+'</b>' : '')+'</span>' : '');
}
function entregaHtml(p){
  if(esVentaTienda(p)) return '<span class="v23-e">'+ico('Store')+'En tienda</span>';
  var ok=!!p.entregado, x=entregaFechaHtml(p), avisos=(x.match(/<span class="badge[\s\S]*?<\/span>/g)||[]).join(' ');
  return '<span class="v23-e">'+ico('Truck')+'Entrega</span><small class="'+(ok ? 'v23-e-ok' : 'v23-e-no')+'" title="'+(ok ? 'Entregada' : 'Sin entregar')+'">'+ico(ok ? 'CheckCheck' : 'Clock3')+(p.fecha ? esc(fmtFechaCorta(p.fecha))+(p.turno ? ' · '+normTurno(p.turno) : '') : 'sin fecha')+'</small>'+(avisos ? '<small>'+avisos+'</small>' : '');
}
function metodos(p){ var V={}, L=[]; contaPagos(p).forEach(function(c){ if(esEnvio(c)) return; var m=cobroMetodoTxt(c); if(m && !V[m]){ V[m]=1; L.push(m); } }); return L.join(' + '); }
function pagoTxt(p){ var c=contaCobrado(p), m=metodos(p); return p.pagado ? (m||'Sin método anotado') : (c>0.005 ? ('Pagó '+bs(c)+(m ? ' · '+m : '')) : 'Sin pagos'); }
function fleteHtml(p){ var f=envioPorCobrar(p); return f>0.005 ? '<small class="v23-fle" title="El recargo por entrega va aparte de la venta">+ '+bs(f)+' de flete por cobrar</small>' : ''; }
function ingreso(p){ var f=contaFecha(p); return '<span class="v23-ing">'+esc(f ? fmtFechaCorta(f) : '—')+(p.ts ? ' · '+hhmmDeTs(p.ts) : '')+'</span>'; }
function fila(p, i, conV){
  var E=estado(p), id=esc(String(p.id));
  return '<tr class="v23-r v23-'+E.k+' v23-q-'+color(p, E)+'" data-id="'+id+'" style="--i:'+Math.min(i, 9)+'" onclick="V23.abrir(this.getAttribute(\'data-id\'))">'+
    '<td><b class="v23-nota">'+esc(p.nota||'—')+'</b> <span class="v23-oc">'+esc(ocEtiq(p.oc))+'</span>'+ingreso(p)+'</td>'+
    (conV ? '<td class="v23-vd">'+esc(p.vendedor||'—')+'</td>' : '')+
    '<td><b class="v23-cli">'+clfNombre(p, p.cliente||'—', 'conta')+'</b>'+docHtml(p)+sisHtml(p)+dupChip(p)+'</td>'+
    '<td>'+prodsHtml(p)+'</td><td>'+entregaHtml(p)+'</td>'+
    '<td class="v23-im"><b>'+bs(ventaTotal(p))+'</b><small>'+esc(pagoTxt(p))+'</small></td>'+
    '<td><span class="v23-es">'+ico(E.i)+esc(E.t)+'</span>'+(E.s ? '<small class="v23-al">'+esc(E.s)+'</small>' : '')+fleteHtml(p)+'</td>'+
    '<td><button type="button" class="v23-ab" aria-label="Abrir la venta de '+esc(p.cliente||'')+'">'+ico('ChevronRight')+'</button></td></tr>';
}
function ficha(p, i, conV){
  var E=estado(p), id=esc(String(p.id));
  return '<div class="v23-f v23-'+E.k+' v23-q-'+color(p, E)+'" data-id="'+id+'" style="--i:'+Math.min(i, 8)+'" onclick="V23.abrir(this.getAttribute(\'data-id\'))">'+
    '<div class="v23-f-r"><b>'+(p.nota ? 'Nota '+esc(p.nota) : 'Sin nota')+'</b><span>'+esc(ocEtiq(p.oc))+'</span>'+ingreso(p)+'</div>'+
    '<div class="v23-f-c"><b>'+clfNombre(p, p.cliente||'—', 'conta')+'</b><span class="v23-es">'+ico(E.i)+esc(E.t)+'</span></div>'+
    (function(){ var dh=docHtml(p), r=(dh ? ico('ReceiptText') : '')+dh+sisHtml(p)+(conV ? '<small>'+esc(p.vendedor||'—')+'</small>' : '')+(E.s ? '<small class="v23-al">'+esc(E.s)+'</small>' : ''); return r ? '<div class="v23-f-d">'+r+'</div>' : ''; })()+dupChip(p)+
    '<div class="v23-f-p">'+prodsHtml(p, 2)+'</div><div class="v23-f-e'+(esVentaTienda(p) ? ' v23-f-et' : '')+'">'+entregaHtml(p)+fleteHtml(p)+'</div>'+
    '<div class="v23-f-t"><span><small>Total de la venta</small><strong>'+bs(ventaTotal(p))+'</strong></span><span class="v23-f-m"><small>'+esc(pagoTxt(p))+'</small><button type="button" class="v23-f-ab" aria-label="Abrir la nota de '+esc(p.cliente||'')+'">Abrir nota '+ico('ArrowRight')+'</button></span></div></div>';
}
function th(k, t, c){
  var on=CTA_SORT.k===k, va=tblActivo() && k; if(!va) return '<th scope="col"'+(c ? ' class="'+c+'"' : '')+'>'+t+'</th>';
  return '<th scope="col"'+(c ? ' class="'+c+'"' : '')+' aria-sort="'+(on ? (CTA_SORT.dir>0 ? 'ascending' : 'descending') : 'none')+'"><button type="button" class="'+(on ? 'on' : '')+'" onclick="ctaSort(\''+k+'\')" title="Ordenar por '+esc(t.toLowerCase())+'">'+t+ico(on ? (CTA_SORT.dir>0 ? 'ArrowUp' : 'ArrowDown') : 'ArrowUpDown')+'</button></th>';
}
/* ---------- la ficha de una venta: los MISMOS nodos de `ctaAnchaHtml`, agrupados en tarjetas. No cambia ni un botón ni un campo ---------- */
var SEC=[ [/compró/i, 'Package', 'Productos'], [/Factura o remisión/i, 'FileText', 'Factura o remisión'], [/Mes de la venta/i, 'CalendarDays', 'Mes de la venta'], [/Fotos/i, 'Paperclip', 'Fotos de esta venta'], [/Datos/i, 'ClipboardList', 'Datos de la venta'], [/Pagos/i, 'Wallet', 'Pagos recibidos'] ];
function fichaVenta(p, falta){
  var box=$('modal-box'), b=box.querySelector('.cta-anc'), cab=box.querySelector('.modal-h'); if(!b || !cab) return;
  box.classList.add('v23-ficha');
  var h3=cab.querySelector('h3'), nav=b.querySelector('#cta-nav'), mk=MARCAS.filter(function(g){ return g.k===marcaDe(p.vendedor); })[0];
  var ti=h3 ? h3.textContent : '', hid=h3 ? h3.id : '';
  if(h3) h3.outerHTML='<span class="v23-fi-a">'+esc(String(p.cliente||'?').trim().charAt(0).toUpperCase())+'</span><div class="v23-fi-c"><small>'+[p.nota ? 'Nota '+esc(p.nota) : 'Sin nota', esc(ocEtiq(p.oc)), esc(p.vendedor||''), mk ? esc(mk.lbl) : ''].filter(Boolean).join('<i></i>')+'</small><h3 data-tit="'+esc(ti)+'"'+(hid ? ' id="'+esc(hid)+'"' : '')+'>'+esc(p.cliente||'Venta')+'</h3></div>';
  if(nav) cab.insertBefore(nav, cab.querySelector('.modal-x'));
  var ks=b.querySelectorAll('.cta-k3 > div'), IK=['ShoppingBag', 'Wallet', falta>0.005 ? 'Hourglass' : 'CircleCheck'];
  [].slice.call(ks).forEach(function(k, i){ k.insertAdjacentHTML('afterbegin', '<span class="v23-fi-k">'+ico(IK[i]||'CircleCheck')+'</span>'); });
  [].slice.call(b.querySelectorAll('.cta-c1, .cta-c2')).forEach(function(col){
    var act=null; [].slice.call(col.childNodes).forEach(function(n){
      if(n.nodeType===1 && n.classList.contains('cta-t')){ act=document.createElement('section'); act.className='v23-fi-s'; col.insertBefore(act, n);
        var s=SEC.filter(function(x){ return x[0].test(n.textContent); })[0]; if(s) n.innerHTML=ico(s[1])+'<span>'+s[2]+'</span>'; act.appendChild(n); return; }
      if(n.nodeType===1 && /^background:var\(--g/.test(n.getAttribute('style')||'')){ n.classList.add('v23-fi-pago'); act=null; return; }
      if(act) act.appendChild(n);
    });
  });
  /* 📱 (31/12) en el celular la ficha es larga: Venta / Pagos / Documento / Datos llevan a su parte (en compu entra todo: la barra no se ve) */
  var J=[['Venta', 'ShoppingBag', b.querySelector('.cta-k3')||b.firstElementChild]]; [[/^Pagos/, 'Pagos', 'Wallet'], [/^Factura/, 'Documento', 'FileText'], [/^Datos/, 'Datos', 'ClipboardList']].forEach(function(x){ var q=[].filter.call(b.querySelectorAll('.v23-fi-s'), function(s2){ var t=s2.querySelector('.cta-t span'); return t && x[0].test(t.textContent.trim()); })[0]; if(q) J.push([x[1], x[2], q]); });
  if(J.length>2){
    var js=document.createElement('nav'); js.className='v23-fi-j'; js.setAttribute('aria-label', 'Partes de la ficha'); js.innerHTML=J.map(function(x, i){ return '<button type="button" data-j="'+i+'">'+ico(x[1])+x[0]+'</button>'; }).join(''); b.insertBefore(js, b.firstChild);
    js.onclick=function(ev){ var x=ev.target.closest('button'); if(!x) return; var e=J[+x.getAttribute('data-j')][2], sc=e.parentNode; while(sc && sc!==document.body && !(sc.scrollHeight>sc.clientHeight+4 && /auto|scroll/.test(getComputedStyle(sc).overflowY))) sc=sc.parentNode; if(!sc) return;
      var z=(typeof zoomPag==='function' ? zoomPag() : 1)||1, y=sc.scrollTop+(e.getBoundingClientRect().top-sc.getBoundingClientRect().top)/z-sc.clientTop-js.offsetHeight-8; try{ sc.scrollTo({ top:Math.max(0, y), behavior:quieto() ? 'auto' : 'smooth' }); }catch(er){ sc.scrollTop=y; }
      [].forEach.call(js.children, function(q){ q.setAttribute('aria-current', q===x ? 'true' : 'false'); }); };
  }
  if(!quieto() && S.fi!==String(p.id)){ box.classList.add('v23-entra'); S.fi=String(p.id); setTimeout(function(){ box.classList.remove('v23-entra'); }, 1200); }
}

/* ---------- 🎉 cobró todo el mes: una vez por mes y por vendedora, desde el día 25 o con el mes ya cerrado ---------- */
function fiesta(d){
  var v=ctaVendFijo(), ym=($('cta-mes')||{}).value||'', hoy=diaNegocio(); if(window.V23_FIESTA) v=d.vSel;
  if(!v || d.may || d.q || (segVal('cta-mode')||'mes')!=='mes' || !ym || d.list.length<5 || (d.M.ant||[]).length || d.M.falta>0.005 || d.list.some(function(p){ return !p.pagado || crsPend(p); })) return '';
  if(ym===hoy.slice(0, 7) && +hoy.slice(8)<25 && !window.V23_FIESTA) return '';
  /* una vez por mes y vendedora; un repintado enseguida no le corta el papel picado */
  var k='me_v23_fiesta', e=ym+'|'+v, vi=String(cxLS(k)||'').split(';').filter(Boolean), ya=vi.indexOf(e)>=0 && !(S.fie===e && Date.now()-S.fieT<4500), col=['#ffd84d', '#ff7a59', '#28c7ad', '#5aa0ff', '#c17bff', '#ff8fc0'], c='';
  if(!ya && !quieto()){ if(vi.indexOf(e)<0){ cxLS(k, vi.concat([e]).slice(-24).join(';')); S.fie=e; S.fieT=Date.now(); } for(var i=0; i<46; i++) c+='<i style="--x:'+(i*2.2).toFixed(1)+'%;--d:'+((i*37)%90/100).toFixed(2)+'s;--r:'+((i*83)%360)+'deg;--c:'+col[i%6]+';--t:'+(2.2+(i*29%12)/10).toFixed(1)+'s"></i>'; }
  return '<div class="v23-fie'+(c ? ' v23-fie-n' : '')+'"><span class="v23-fie-c" aria-hidden="true">'+c+'</span><span class="v23-fie-m" aria-hidden="true">🏅</span><div><strong>¡Cobraste todo '+esc(cxTopPeriodo().toLowerCase())+', '+esc(String(v).split(' ')[0])+'!</strong><span>'+cnt(d.list.length, 'venta')+' pagadas · no te falta ni un boliviano</span></div></div>';
}
function lista(list, todas){
  var cab=$('v23-cab'), box=$('v23-lista'), f=forma(), v=((S.d||{}).vSel)||'', may=!!(S.d||{}).may, fijo=ctaVendFijo(), conV=!v && !may;
  var hay=!!(todas||[]).length, ks=ang() ? [['fichas', 'LayoutGrid', 'Fichas'], ['tabla', 'Table2', '14 columnas']] : [['simple', 'List', 'Simple'], ['tabla', 'Table2', '14 columnas'], ['fichas', 'LayoutGrid', 'Fichas']];
  var Q={}; list.forEach(function(p){ var c=color(p, estado(p)); Q[c]=(Q[c]||0)+1; });
  var ley=(f==='tabla' || !hay) ? '' : '<div class="v23-ley">'+COLS.filter(function(c){ return Q[c[0]]; }).map(function(c){ return '<span class="v23-q-'+c[0]+'"><i></i>'+c[1]+' <b>'+Q[c[0]]+'</b></span>'; }).join('')+'</div>';
  var h='<div><h4 role="heading" aria-level="2">'+(may ? (CX_FILTRO && CX_FILTRO.k==='cli' ? 'Ventas a '+esc(CX_FILTRO.v) : 'Ventas a mayoristas') : fijo ? 'Mis ventas' : (v ? 'Ventas de '+esc(v) : 'Ventas del equipo'))+' <span>'+(may && CX_FILTRO && CX_FILTRO.k==='cli' ? (todas||[]).filter(function(p){ return cbzMayCliente(p)===CX_FILTRO.v; }).length : (todas||[]).length)+'</span></h4><small>'+esc(cxTopPeriodo())+' · '+(contaBase()==='entrega' ? 'por entrega agendada / facturado' : 'por fecha de ingreso')+(((S.d||{}).q) ? ' · búsqueda activa' : '')+'</small></div>'+ley+
    '<div class="v23-man">'+(hay ? '<button type="button" class="v23-fb" onclick="V23.ven(\'filtros\')" aria-pressed="'+!!CX_FILTRO+'">'+ico('Filter')+'<span>'+(CX_FILTRO ? esc(cxFiltroNom(CX_FILTRO)) : 'Filtros')+'</span></button>' : '')+'<div class="v23-tog" role="group" aria-label="Ver las ventas como">'+ks.map(function(k){ return '<button type="button" aria-pressed="'+(f===k[0])+'" onclick="V23.ver(\''+k[0]+'\')">'+ico(k[1])+'<span>'+k[2]+'</span></button>'; }).join('')+'</div><button type="button" class="v23-sub" onclick="V23.subir()" title="Subir al resumen" aria-label="Subir al resumen">'+ico('ArrowUp')+'</button></div>';
  if(cab._h!==h){ conFoco(cab, function(){ cab.innerHTML=h; }); cab._h=h; } cab.hidden=false;
  pane().classList.toggle('v23-sint', f!=='tabla' || !hay);
  if(!hay || f==='tabla'){ box.hidden=true; box.innerHTML=''; box._h=''; return hay ? false : true; }
  box.hidden=false;
  var H=(f==='simple'
    ? '<div class="v23-tw"><table class="v23-tb'+(conV ? ' v23-conv' : '')+'"><thead><tr><th scope="col" aria-sort="none"><span class="v23-dos">'+th('nota', 'Nota').replace(/^<th[^>]*>|<\/th>$/g, '')+'<i>·</i>'+th('ing', 'Ingreso').replace(/^<th[^>]*>|<\/th>$/g, '')+'</span></th>'+(conV ? th('vend', 'Vendedor') : '')+th('cli', 'Cliente')+th('', 'Productos')+th('ent', 'Entrega')+th('tot', 'Importe', 'v23-im')+th('pago', 'Cobro')+'<th scope="col" aria-label="Abrir"></th></tr></thead><tbody>'+
        trozosHtml('v23-lista', list, function(p, i){ return fila(p, i, conV); }, { tabla:true, cols:conV ? 8 : 7 })+'</tbody></table></div>'
    : '<div class="v23-fs">'+trozosHtml('v23-lista', list, function(p, i){ return ficha(p, i, conV); }, { primero:24 })+'</div>');
  if((S.d||{}).q && list.length===1 && !CX_FILTRO) H+=unaHtml(list[0]);
  if(box._h!==H){
    var k=[f, S.clave, JSON.stringify(CX_FILTRO||0), CTA_SORT.k, CTA_SORT.dir].join('|');
    box.classList.toggle('v23-entra', box._k!==k && !quieto()); box._k=k;
    conFoco(box, function(){ box.innerHTML=H; }); box._h=H; pagadas(box, list);
  }
  return true;
}

/* 🔎 (31/12) con la búsqueda quedó UNA venta: lo que se suele querer saber, sin abrirla */
function unaHtml(p){
  var par=function(a, b, c){ return '<div'+(c ? ' class="'+c+'"' : '')+'><span>'+a+'</span><b>'+b+'</b></div>'; }, f=contaFaltaCobrar(p), n=docNumDe(p), dv=docVentaDe(p), fl=envioPorCobrar(p);
  var P=contaPagos(p).filter(function(c){ return (Number(c.monto)||0)>0.005; });
  return '<div class="v23-una-v"><section><h5>'+ico('FileText')+'Facturación</h5>'+par('Documento', dv ? ((dv==='F' ? 'Factura ' : 'Remisión ')+esc(n||'sin N°')) : 'Sin anotar', dv && n ? '' : 'v23-rojo')+par('Facturar a', esc(p.facturarA||p.cliente||'—'))+par('NIT', esc(p.nit||'—'))+'</section>'+
    '<section><h5>'+ico('Wallet')+'Pagos</h5>'+(P.length ? P.slice(0, 4).map(function(c){ return par(esc([fmtFechaCorta(c.fecha), cobroMetodoTxt(c)||'sin método', esEnvio(c) ? 'flete' : ''].filter(Boolean).join(' · ')), bs(c.monto)); }).join('')+(P.length>4 ? par('y '+(P.length-4)+' más', '') : '') : par('Sin pagos registrados', ''))+'</section>'+
    '<section><h5>'+ico('CircleDollarSign')+'Importes</h5>'+par('Total de la venta', bs(ventaTotal(p)))+par('Cobrado', bs(contaCobrado(p)))+par('Falta cobrar', f>0.005 ? bs(f) : 'Nada', f>0.005 ? 'v23-rojo' : 'v23-verde')+(fl>0.005 ? par('Flete por cobrar', bs(fl), 'v23-rojo') : '')+'</section>'+
    '<button type="button" class="v23-b v23-b1" data-id="'+esc(String(p.id))+'" onclick="V23.abrir(this.getAttribute(\'data-id\'))">Abrir nota '+ico('ArrowRight')+'</button></div>';
}

/* ---------- 🪟 (31/12) las ventanas: alertas, filtros, un método y los recargos. Solo miran; cada venta abre su ficha con «← Volver» ---------- */
var PILA=[];
function ren(p, sub, m, ex){ return '<button type="button" class="v23-re" data-id="'+esc(String(p.id))+'"><span><b>'+esc(p.cliente||'—')+'</b><small>'+esc(sub)+'</small></span>'+(ex||'')+'<strong>'+bs(m)+'</strong>'+ico('ChevronRight')+'</button>'; }
var refe=function(p){ return [p.nota ? 'nota '+p.nota : '', ocEtiq(p.oc)||'', nombreCanonico(p.vendedor)||p.vendedor||''].filter(Boolean).join(' · '); };
var VEN={
  cobros:function(){ return cobrosVen(); },
  metodo:function(m){
    var L=[], tot=0, n=0; S.d.list.forEach(function(p){ var x=0, k=0, f=''; contaPagos(p).forEach(function(c){ var v=Number(c.monto)||0; if(esEnvio(c) || !(v>0.005) || cobroMetodoTxt(c)!==m) return; x=r2(x+v); k++; if(c.fecha>f) f=c.fecha; }); if(k){ L.push({ p:p, x:x, k:k, f:f }); tot=r2(tot+x); n+=k; } });
    L.sort(function(a, b){ return a.f<b.f ? 1 : a.f>b.f ? -1 : b.x-a.x; });
    return { t:'Pagaron con '+m, h:'<div class="v23-md-t"><div>'+esc(cxTopPeriodo())+' · '+cnt(n, 'pago')+' de '+cnt(L.length, 'venta')+'<strong>'+bs(tot)+'</strong></div>'+arte('caja')+'</div><div class="v23-wl">'+L.map(function(x){
      return ren(x.p, [x.f ? fmtFechaCorta(x.f) : 'sin fecha', refe(x.p)].filter(Boolean).join(' · ')+(x.k>1 ? ' · '+x.k+' pagos' : ''), x.x, r2(ventaTotal(x.p)-x.x)>0.005 ? '<em>de '+bs(ventaTotal(x.p))+'</em>' : ''); }).join('')+'</div><button type="button" class="v23-b v23-wf" data-m="'+esc(m)+'">'+ico('Filter')+'Ver estas ventas en la lista</button>' };
  },
  alertas:function(){
    var d=S.d, I=d.I, G=[['r','Revisar primero','CircleAlert'],['a','Antes del cierre','CalendarClock'],['i','Seguimiento','ListChecks']], usa={};
    var h=G.map(function(g){ var L=I.filter(function(o){ return o.sev===g[0]; }); L.forEach(function(o){ usa[I.indexOf(o)]=1; }); return L.length ? '<section class="v23-wg"><h5>'+ico(g[2])+g[1]+' <b>'+L.length+'</b></h5><div class="v23-ts">'+L.map(function(o){ return tarea(o, d); }).join('')+'</div></section>' : ''; }).join('');
    var R=I.filter(function(o, i){ return !usa[i]; }); if(R.length) h+='<section class="v23-wg"><div class="v23-ts">'+R.map(function(o){ return tarea(o, d); }).join('')+'</div></section>';
    if(!I.length) h='<div class="v23-sano">'+arte('contador')+'<div><strong>Todo en orden para el cierre</strong></div></div>';
    if((I.ok||[]).length) h+='<section class="v23-wg v23-wg-ok"><h5>'+ico('CircleCheck')+'Al día <b>'+I.ok.length+'</b></h5><div class="v23-ok-l">'+I.ok.map(function(x){ return '<span>'+ico('Check')+esc(x)+'</span>'; }).join('')+'</div></section>';
    return { t:'Mis alertas', h:'<div class="v23-c v23-al-w">'+h+'</div>' };
  },
  filtros:function(){
    var L=S.d.list, on=function(k, v){ return CX_FILTRO && CX_FILTRO.k===k && (v==null || CX_FILTRO.v===v); };
    var B=function(k, t, v){ var D2=cxChipDef(v==null ? { k:k } : { k:k, v:v }), n=D2 ? L.filter(D2.f).length : 0; if(!n && !on(k, v)) return ''; return '<button type="button" data-k="'+k+'"'+(v!=null ? ' data-m="'+esc(v)+'"' : '')+' aria-pressed="'+!!on(k, v)+'"><span>'+esc(t)+'</span><b>'+n+'</b></button>'; };
    var g=function(t, x){ return x ? '<section class="v23-wg"><h5>'+t+'</h5><div class="v23-gf">'+x+'</div></section>' : ''; }, M={}; L.forEach(function(p){ contaPagos(p).forEach(function(c){ var m=cobroMetodoTxt(c); if(m) M[m]=1; }); });
    return { t:'Filtrar la lista', h:'<p class="v23-md-p">Filtra solo la lista de abajo: el resumen y el Excel siguen con todas.</p><div class="v23-gf v23-gf-t"><button type="button" data-k="" aria-pressed="'+!CX_FILTRO+'"><span>Todas las ventas</span><b>'+L.length+'</b></button></div>'+
      g('Cobro', CX_CHIPS.filter(function(c){ return ['pag','debe','smon','smar'].indexOf(c.k)>=0; }).map(function(c){ return B(c.k, c.lbl); }).join('')+B('exc', 'Cobradas de más')+B('rev', 'Sin comprobante que las cubra'))+
      g('Documento', S.d.may ? '' : B('dF', 'Con factura')+B('dR', 'Con nota de remisión')+B('sdoc', 'Falta factura o remisión'))+
      g('Sistema', B('carg', 'Por cargar al sistema')+B('tnd', 'Las carga la tienda')+B('reg', 'Ya en el sistema'))+
      g('Transporte y repetidas', B('env', 'Con recargo')+B('envf', 'Flete por cobrar')+B('dup', 'Dos veces'))+
      g('Cómo pagaron', Object.keys(M).sort().map(function(m){ return B('met', m, m); }).join(''))+
      (S.d.may || S.d.vSel ? '' : g('Marca', MARCAS.map(function(m){ return B('marca', m.lbl, m.k); }).join('')+B('marca', 'Sin marca', 'sin'))) };
  },
  recargos:function(){
    var V=recargosDatos(S.d.list), T={ p:0, c:0, f:0, n:0 }; V.forEach(function(o){ T.p=r2(T.p+o.pactado); T.c=r2(T.c+o.cobrado); T.f=r2(T.f+o.falta); T.n+=o.ventas; });
    return { t:'Recargos por entrega', h:'<div class="v23-tres"><div><span>Pactado</span><b>'+bs(T.p)+'</b><small>'+cnt(T.n, 'venta')+'</small></div><div class="v23-verde"><span>Cobrado</span><b>'+bs(T.c)+'</b></div><div class="'+(T.f>0.005 ? 'v23-rojo' : 'v23-verde')+'"><span>Por cobrar</span><b>'+(T.f>0.005 ? bs(T.f) : 'Nada')+'</b></div></div>'+
      '<p class="v23-md-p">'+ico('Truck')+'Es el flete que el cliente paga aparte: no es plata de la venta ni se factura.</p>'+
      (V.length ? V.map(function(o, i){ return '<details class="v23-wg v23-wd"'+(V.length<3 || i===0 ? ' open' : '')+'><summary><span><b>'+esc(o.nombre)+'</b><small>'+cnt(o.ventas, 'venta')+(o.falta>0.005 ? ' · falta '+bs(o.falta) : ' · todo cobrado')+'</small></span><strong>'+bs(o.pactado)+'</strong>'+ico('ChevronDown')+'</summary><div class="v23-wl">'+
        o.filas.map(function(x){ return ren(x.p, [p2(x.p), x.ya ? 'cobrado'+(x.c.fecha ? ' el '+fmtFechaCorta(x.c.fecha) : '')+' · '+(cobroMetodoTxt(x.c)||'') : 'sin cobrar'].filter(Boolean).join(' · '), x.monto, x.ya ? '' : '<em>falta</em>'); }).join('')+'</div></details>'; }).join('')+'<button type="button" class="v23-b v23-b1 v23-wx">📊 Bajar el Excel</button>'
        : '<p class="v23-md-p">Ninguna venta de este período lleva recargo por entrega.</p>') };
  }
};
function p2(p){ return [p.nota ? 'nota '+p.nota : '', ocEtiq(p.oc)||''].filter(Boolean).join(' · '); }
function ven(k, x, vuelve){
  if(!S.d) return; var o=$('modal'), ya=o && o.classList.contains('on') && $('modal-box').querySelector('.v23-w');
  if(!ya && !vuelve) PILA=[];
  var w=VEN[k](x); if(!vuelve) PILA.push([k, x]); POR_COBRAR_VOLVER=null;
  openModal('<div class="modal-h">'+(PILA.length>1 ? '<button type="button" class="v23-wv" aria-label="Volver">'+ico('ArrowLeft')+'</button>' : '')+'<h3>'+esc(w.t)+'</h3><button class="modal-x" onclick="closeModal()" aria-label="Cerrar">✕</button></div><div class="modal-b v23-md v23-w'+(quieto() ? '' : ' v23-entra')+'">'+w.h+'</div>');
  var b=$('modal-box'), v=b.querySelector('.v23-wv'), c=b.querySelector('.v23-w'); if(v) v.onclick=function(){ PILA.pop(); volver(); };
  c.addEventListener('click', function(ev){
    var e=ev.target.closest('.v23-re'), f=ev.target.closest('[data-k]'), l=ev.target.closest('.v23-wf'), z=ev.target.closest('.v23-wx'), t2=ev.target.closest('.v23-t');
    if(e){ POR_COBRAR_VOLVER={ origen:'v23', id:e.getAttribute('data-id') }; ctaDesdeVentana(e.getAttribute('data-id'), k==='metodo' ? 'con '+x : 'con recargo'); }
    else if(z){ exportRecargos(); z.textContent='✓ Listo'; setTimeout(function(){ z.textContent='📊 Bajar el Excel'; }, 1400); }
    else if(l){ metodo(l.getAttribute('data-m')); }
    else if(k==='filtros' && f){ closeModal(); var q=f.getAttribute('data-k'), m=f.getAttribute('data-m'); CX_FILTRO=!q ? null : m!=null ? { k:q, v:m } : { k:q }; renderConta(); irLista(); }
    else if(k==='alertas' && t2 && /V23|cxTopFiltro|cxDup|cxStc/.test(t2.getAttribute('onclick')||'')) closeModal();
  }, k==='alertas');
}
function volver(){ var u=PILA[PILA.length-1]; if(u) ven(u[0], u[1], 1); else closeModal(); }

/* ---------- cómo pagaron: los pagos de ESTAS ventas por método (sin el flete, que va aparte) ---------- */
function cobros(){ ven('cobros'); }
function cobrosVen(){
  var d=S.d;
  var P={}, n=0, tot=0, dev=0;
  d.list.forEach(function(p){
    dev=r2(dev+devueltoDe(p));
    contaPagos(p).forEach(function(c){ var m=Number(c.monto)||0; if(esEnvio(c) || !(m>0.005)) return; var k=cobroMetodoTxt(c)||'Sin método anotado', x=P[k]||(P[k]={ k:k, bs:0, n:0 }); x.bs=r2(x.bs+m); x.n++; n++; tot=r2(tot+m); });
  });
  var L=Object.keys(P).map(function(k){ return P[k]; }).sort(function(a, b){ return b.bs-a.bs; }), col=['#008675', '#3563c9', '#8551b9', '#c47914', '#146584', '#b0407a'];
  var dif=r2(d.M.cobrado-(tot-dev));
  return { t:'Cómo pagaron · '+(d.may ? 'mayoristas' : (d.vSel || 'todo el equipo')), h:''+
    '<div class="v23-md-t"><div>'+esc(cxTopPeriodo())+' · '+cnt(n, 'pago')+'<strong>'+bs(d.M.cobrado)+'</strong></div>'+arte('caja')+'</div>'+
    L.map(function(x, i){ var pc=tot>0.005 ? x.bs/tot*100 : 0, ic=/^Efectivo/.test(x.k) ? 'Banknote' : (/^QR/.test(x.k) ? 'QrCode' : (/^Tarjeta/.test(x.k) ? 'CreditCard' : (/^Sin/.test(x.k) ? 'CircleHelp' : 'Landmark')));
      return '<button type="button" class="v23-md-f" style="--c:'+col[i%6]+';--i:'+i+'" data-v="'+esc(x.k)+'"'+(/^Sin/.test(x.k) ? ' disabled' : ' onclick="V23.ven(\'metodo\', this.getAttribute(\'data-v\'))"')+'><span class="v23-md-i">'+ico(ic)+'</span><span><b>'+esc(x.k)+'</b><small>'+cnt(x.n, 'pago')+' · '+pc.toFixed(1).replace('.', ',')+' %</small><span class="v23-md-l"><i style="width:'+pc.toFixed(1)+'%"></i></span></span><strong>'+bs(x.bs)+'</strong>'+ico('ChevronRight')+'</button>'; }).join('')+
    (L.length ? '' : '<p>Sin cobros en esta selección.</p>')+
    (dev>0.005 ? '<div class="v23-md-d"><span>Devuelto a clientes</span><b>− '+bs(dev)+'</b></div>' : '')+(Math.abs(dif)>0.005 ? '<div class="v23-md-d"><span>Sin detalle de pago</span><b>'+bs(dif)+'</b></div>' : '')+
    ((d.M.exceso||0)>0.005 ? '<div class="v23-md-d"><span>Cobrado de más (incluido arriba)</span><b>'+bs(d.M.exceso)+'</b></div>' : '')+
    '<p class="v23-md-p">'+ico('Truck')+'Los recargos por entrega se cobran aparte y no están en este total.</p>' };
}

/* ---------- lo que se toca ---------- */
var irLista=function(){ misIrA('v23-libro'); };
function filtro(k){ CX_FILTRO=k ? { k:k } : null; renderConta(); irLista(); }
function metodo(m){ closeModal(); CX_FILTRO={ k:'met', v:m }; renderConta(); irLista(); }
window.V23={ ven:ven, volver:volver, marca:function(k){ CX_FILTRO=(CX_FILTRO && CX_FILTRO.k==='marca' && CX_FILTRO.v===k) ? null : { k:'marca', v:k }; renderConta(); if(CX_FILTRO) irLista(); }, arriba:arriba, lista:lista, forma:forma, ver:ver, cobros:cobros, filtro:filtro, cliente:function(v){ CX_FILTRO=(CX_FILTRO && CX_FILTRO.k==='cli' && CX_FILTRO.v===v) ? null : { k:'cli', v:v }; renderConta(); if(CX_FILTRO) irLista(); }, clientes:function(){ S.cli=!S.cli; renderConta(); }, metodo:metodo, abrir:abrir, ficha:fichaVenta,
  mas:function(){ S.mas=!S.mas; renderConta(); }, ok:function(){ S.ok=!S.ok; renderConta(); }, acciones:function(){ S.acc=!S.acc; renderConta(); }, filtros:function(){ S.fil=!S.fil; renderConta(); },
  resumen:function(){ cxLS('me_v23_res', cxLS('me_v23_res') ? null : '1'); renderConta(); if(!cxLS('me_v23_res')) misIrA('cx-top'); },
  subir:function(){ misIrA('cx-top'); }, sinBusqueda:function(){ var b=$('cta-search'); if(b) b.value=''; renderConta(); } };

/* la luz y el colchón siguen al mouse (una vez, delegado en la caja de Ventas) */
try{ var mo=$('modal'); if(mo && !mo._v23){ mo._v23=1; new MutationObserver(function(){ if(!mo.classList.contains('on')) volvio(); }).observe(mo, { attributes:true, attributeFilter:['class'] }); } }catch(e){}
/* el alto real de la barra de filtros: los títulos de la lista quedan justo debajo, aunque la barra ocupe dos renglones */
try{ var fb=pane().querySelector('.filters'); if(fb && window.ResizeObserver) new ResizeObserver(function(){ var h=fb.offsetHeight; if(h) pane().style.setProperty('--v23-fh', h+'px'); unaFila(); }).observe(fb); }catch(e){}
var P0=pane(), raton=false; try{ raton=matchMedia('(hover:hover) and (pointer:fine)').matches; }catch(e){}
function mover(ev){
  if(!raton || quieto()) return; var c=ev.target.closest && ev.target.closest('[data-lift]'); if(!c || S.fr) return;
  var x0=ev.clientX, y0=ev.clientY; S.fr=requestAnimationFrame(function(){ S.fr=0; var r=c.getBoundingClientRect(), x=(x0-r.left)/r.width, y=(y0-r.top)/r.height;
    c.style.setProperty('--vx', (x-.5).toFixed(3)); c.style.setProperty('--vy', (y-.5).toFixed(3)); c.style.setProperty('--gx', (100*x).toFixed(1)+'%'); c.style.setProperty('--gy', (100*y).toFixed(1)+'%'); });
}
if(P0 && !P0._v23){ P0._v23=1;
  P0.addEventListener('pointermove', mover);
  P0.addEventListener('pointerout', function(ev){ var c=ev.target.closest && ev.target.closest('[data-lift]'); if(c && !c.contains(ev.relatedTarget)){ c.style.setProperty('--vx', 0); c.style.setProperty('--vy', 0); }
  });
}
})();
