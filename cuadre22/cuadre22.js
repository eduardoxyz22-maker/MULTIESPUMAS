/* ============================================================================
   🧮✨ CUADRE Y CONCILIACIÓN CON EL DISEÑO DE JARVIS (28/12/2026; carpeta 22 «Cuadre completo en el panel · Para Claudio»).
   SOLO PRESENTACIÓN. Corre al final de `renderCuadre` (pedidos.html, `c22Pintar`), sobre lo que esa función YA dibujó: no calcula plata, no
   guarda nada y no cambia ningún botón. Las fichas nuevas leen el texto de las de siempre (`#cua-metrics`, escondidas) y al tocarlas se toca la
   de siempre; las tablas, los avisos y los campos son los mismos nodos, con otra ropa. Si este archivo no baja, el Cuadre se ve como antes.
   ⚠️ Una ficha NUEVA de `#cua-metrics` que no esté en `FICHAS` sale sola abajo, en la fila de fichas chicas: nunca se pierde.
   ⚠️ Al cambiar este archivo o el .css, subir `C22_V` en pedidos.html y `node --check`. Prueba: tests/test_cuadre22.js.
   ========================================================================== */
(function(){
'use strict';
var ICO={"LayoutDashboard": "<rect width=\"7\" height=\"9\" x=\"3\" y=\"3\" rx=\"1\"/><rect width=\"7\" height=\"5\" x=\"14\" y=\"3\" rx=\"1\"/><rect width=\"7\" height=\"9\" x=\"14\" y=\"12\" rx=\"1\"/><rect width=\"7\" height=\"5\" x=\"3\" y=\"16\" rx=\"1\"/>", "ClipboardCheck": "<rect width=\"8\" height=\"4\" x=\"8\" y=\"2\" rx=\"1\" ry=\"1\"/><path d=\"M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2\"/><path d=\"m9 14 2 2 4-4\"/>", "ChartColumn": "<path d=\"M3 3v16a2 2 0 0 0 2 2h16\"/><path d=\"M18 17V9\"/><path d=\"M13 17V5\"/><path d=\"M8 17v-3\"/>", "Wallet": "<path d=\"M19 7V4a1 1 0 0 0-1-1H5a2 2 0 0 0 0 4h15a1 1 0 0 1 1 1v4h-3a2 2 0 0 0 0 4h3a1 1 0 0 0 1-1v-2a1 1 0 0 0-1-1\"/><path d=\"M3 5v14a2 2 0 0 0 2 2h15a1 1 0 0 0 1-1v-4\"/>", "Files": "<path d=\"M15 2h-4a2 2 0 0 0-2 2v11a2 2 0 0 0 2 2h8a2 2 0 0 0 2-2V8\"/><path d=\"M16.706 2.706A2.4 2.4 0 0 0 15 2v5a1 1 0 0 0 1 1h5a2.4 2.4 0 0 0-.706-1.706z\"/><path d=\"M5 7a2 2 0 0 0-2 2v11a2 2 0 0 0 2 2h8a2 2 0 0 0 1.732-1\"/>", "CreditCard": "<rect width=\"20\" height=\"14\" x=\"2\" y=\"5\" rx=\"2\"/><line x1=\"2\" x2=\"22\" y1=\"10\" y2=\"10\"/>", "ShieldCheck": "<path d=\"M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.72a1.17 1.17 0 0 1 1.52 0C14.51 3.81 17 5 19 5a1 1 0 0 1 1 1z\"/><path d=\"m9 12 2 2 4-4\"/>", "ReceiptText": "<path d=\"M13 16H8\"/><path d=\"M14 8H8\"/><path d=\"M16 12H8\"/><path d=\"M4 3a1 1 0 0 1 1-1 1.3 1.3 0 0 1 .7.2l.933.6a1.3 1.3 0 0 0 1.4 0l.934-.6a1.3 1.3 0 0 1 1.4 0l.933.6a1.3 1.3 0 0 0 1.4 0l.933-.6a1.3 1.3 0 0 1 1.4 0l.934.6a1.3 1.3 0 0 0 1.4 0l.933-.6A1.3 1.3 0 0 1 19 2a1 1 0 0 1 1 1v18a1 1 0 0 1-1 1 1.3 1.3 0 0 1-.7-.2l-.933-.6a1.3 1.3 0 0 0-1.4 0l-.934.6a1.3 1.3 0 0 1-1.4 0l-.933-.6a1.3 1.3 0 0 0-1.4 0l-.933.6a1.3 1.3 0 0 1-1.4 0l-.934-.6a1.3 1.3 0 0 0-1.4 0l-.933.6a1.3 1.3 0 0 1-.7.2 1 1 0 0 1-1-1z\"/>", "BanknoteArrowUp": "<path d=\"M12 18H4a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5\"/><path d=\"M18 12h.01\"/><path d=\"M19 22v-6\"/><path d=\"m22 19-3-3-3 3\"/><path d=\"M6 12h.01\"/><circle cx=\"12\" cy=\"12\" r=\"2\"/>", "ArrowRight": "<path d=\"M5 12h14\"/><path d=\"m12 5 7 7-7 7\"/>", "ArrowUpRight": "<path d=\"M7 7h10v10\"/><path d=\"M7 17 17 7\"/>", "TriangleAlert": "<path d=\"m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3\"/><path d=\"M12 9v4\"/><path d=\"M12 17h.01\"/>", "Clock3": "<circle cx=\"12\" cy=\"12\" r=\"10\"/><path d=\"M12 6v6h4\"/>", "History": "<path d=\"M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8\"/><path d=\"M3 3v5h5\"/><path d=\"M12 7v5l4 2\"/>", "Banknote": "<rect width=\"20\" height=\"12\" x=\"2\" y=\"6\" rx=\"2\"/><circle cx=\"12\" cy=\"12\" r=\"2\"/><path d=\"M6 12h.01M18 12h.01\"/>", "QrCode": "<rect width=\"5\" height=\"5\" x=\"3\" y=\"3\" rx=\"1\"/><rect width=\"5\" height=\"5\" x=\"16\" y=\"3\" rx=\"1\"/><rect width=\"5\" height=\"5\" x=\"3\" y=\"16\" rx=\"1\"/><path d=\"M21 16h-3a2 2 0 0 0-2 2v3\"/><path d=\"M21 21v.01\"/><path d=\"M12 7v3a2 2 0 0 1-2 2H7\"/><path d=\"M3 12h.01\"/><path d=\"M12 3h.01\"/><path d=\"M12 16v.01\"/><path d=\"M16 12h1\"/><path d=\"M21 12v.01\"/><path d=\"M12 21v-1\"/>", "CircleCheck": "<circle cx=\"12\" cy=\"12\" r=\"10\"/><path d=\"m9 12 2 2 4-4\"/>", "ArrowDownRight": "<path d=\"m7 7 10 10\"/><path d=\"M17 7v10H7\"/>", "ArrowLeft": "<path d=\"m12 19-7-7 7-7\"/><path d=\"M19 12H5\"/>", "ListFilter": "<path d=\"M2 5h20\"/><path d=\"M6 12h12\"/><path d=\"M9 19h6\"/>", "Check": "<path d=\"M20 6 9 17l-5-5\"/>", "CalendarDays": "<path d=\"M8 2v4\"/><path d=\"M16 2v4\"/><rect width=\"18\" height=\"18\" x=\"3\" y=\"4\" rx=\"2\"/><path d=\"M3 10h18\"/><path d=\"M8 14h.01\"/><path d=\"M12 14h.01\"/><path d=\"M16 14h.01\"/><path d=\"M8 18h.01\"/><path d=\"M12 18h.01\"/><path d=\"M16 18h.01\"/>", "CircleHelp": "<circle cx=\"12\" cy=\"12\" r=\"10\"/><path d=\"M9.09 9a3 3 0 0 1 5.83 1c0 2-3 3-3 3\"/><path d=\"M12 17h.01\"/>", "ChevronDown": "<path d=\"m6 9 6 6 6-6\"/>", "HandCoins": "<path d=\"M11 15h2a2 2 0 1 0 0-4h-3c-.6 0-1.1.2-1.4.6L3 17\"/><path d=\"m7 21 1.6-1.4c.3-.4.8-.6 1.4-.6h4c1.1 0 2.1-.4 2.8-1.2l4.6-4.4a2 2 0 0 0-2.75-2.91l-4.2 3.9\"/><path d=\"m2 16 6 6\"/><circle cx=\"16\" cy=\"9\" r=\"2.9\"/><circle cx=\"6\" cy=\"5\" r=\"3\"/>", "Landmark": "<path d=\"M10 18v-7\"/><path d=\"M11.12 2.198a2 2 0 0 1 1.76.006l7.866 3.847c.476.233.31.949-.22.949H3.474c-.53 0-.695-.716-.22-.949z\"/><path d=\"M14 18v-7\"/><path d=\"M18 18v-7\"/><path d=\"M3 22h18\"/><path d=\"M6 18v-7\"/>", "ListChecks": "<path d=\"M13 5h8\"/><path d=\"M13 12h8\"/><path d=\"M13 19h8\"/><path d=\"m3 17 2 2 4-4\"/><path d=\"m3 7 2 2 4-4\"/>", "FileSpreadsheet": "<path d=\"M6 22a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h8a2.4 2.4 0 0 1 1.704.706l3.588 3.588A2.4 2.4 0 0 1 20 8v12a2 2 0 0 1-2 2z\"/><path d=\"M14 2v5a1 1 0 0 0 1 1h5\"/><path d=\"M8 13h2\"/><path d=\"M14 13h2\"/><path d=\"M8 17h2\"/><path d=\"M14 17h2\"/>", "Plus": "<path d=\"M5 12h14\"/><path d=\"M12 5v14\"/>", "ScrollText": "<path d=\"M15 12h-5\"/><path d=\"M15 8h-5\"/><path d=\"M19 17V5a2 2 0 0 0-2-2H4\"/><path d=\"M8 21h12a2 2 0 0 0 2-2v-1a1 1 0 0 0-1-1H11a1 1 0 0 0-1 1v1a2 2 0 1 1-4 0V5a2 2 0 1 0-4 0v2a1 1 0 0 0 1 1h3\"/>", "Minus": "<path d=\"M5 12h14\"/>"};
var CAMION="<div class=\"c22-camion\" aria-hidden=\"true\"><svg viewBox=\"0 0 340 218\" xmlns=\"http://www.w3.org/2000/svg\" focusable=\"false\" fill=\"none\"><defs><linearGradient id=\"c22t-road\" x2=\".5\" y2=\".9\"><stop stop-color=\"#dfeaf5\"/><stop offset=\"1\" stop-color=\"#b2c4dc\"/></linearGradient><linearGradient id=\"c22t-box\" x2=\".86\" y2=\".92\"><stop stop-color=\"#d4e2f3\"/><stop offset=\".16\" stop-color=\"#f5faff\"/><stop offset=\".64\" stop-color=\"#fff\"/><stop offset=\"1\" stop-color=\"#c0d1e5\"/></linearGradient><linearGradient id=\"c22t-blue\" x1=\".14\" x2=\".65\" y2=\"1\"><stop stop-color=\"#60c4ff\"/><stop offset=\".13\" stop-color=\"#1689ed\"/><stop offset=\".59\" stop-color=\"#0961ca\"/><stop offset=\"1\" stop-color=\"#083a93\"/></linearGradient><linearGradient id=\"c22t-face\" x2=\".2\" y2=\"1\"><stop stop-color=\"#319bfb\"/><stop offset=\".32\" stop-color=\"#1063bf\"/><stop offset=\".72\" stop-color=\"#063c97\"/><stop offset=\"1\" stop-color=\"#062262\"/></linearGradient><linearGradient id=\"c22t-window\" x2=\".84\" y2=\"1\"><stop stop-color=\"#50baf7\"/><stop offset=\".31\" stop-color=\"#2462ae\"/><stop offset=\".71\" stop-color=\"#103362\"/><stop offset=\"1\" stop-color=\"#041b3b\"/></linearGradient><linearGradient id=\"c22t-steel\" x2=\".03\" y2=\"1\"><stop stop-color=\"#f5ffff\"/><stop offset=\".28\" stop-color=\"#b4d0ed\"/><stop offset=\".55\" stop-color=\"#759abb\"/><stop offset=\".73\" stop-color=\"#b4cbe3\"/><stop offset=\"1\" stop-color=\"#506684\"/></linearGradient><radialGradient id=\"c22t-goma\" cx=\".36\" cy=\".26\" r=\".73\"><stop stop-color=\"#4a5878\"/><stop offset=\".8\" stop-color=\"#152441\"/><stop offset=\"1\" stop-color=\"#0b142b\"/></radialGradient><radialGradient id=\"c22t-halo\"><stop stop-color=\"#ff592c\" stop-opacity=\".9\"/><stop offset=\"1\" stop-color=\"#ff373d\" stop-opacity=\"0\"/></radialGradient><filter id=\"c22t-blur\" x=\"-50%\" y=\"-70%\" width=\"200%\" height=\"250%\"><feGaussianBlur stdDeviation=\"4\"/></filter><g id=\"c22t-tire\"><circle cx=\"-4\" cy=\"-3.2\" r=\"13\" fill=\"#0e1b33\"/><circle r=\"13.1\" fill=\"url(#c22t-goma)\" stroke=\"#09142d\"/><circle r=\"10.8\" stroke=\"#647491\" stroke-opacity=\".48\"/><circle r=\"8.2\" fill=\"url(#c22t-steel)\" stroke=\"#101f3a\" stroke-width=\".9\"/><circle r=\"6.1\" fill=\"#44597a\"/></g><g id=\"c22t-rim\" stroke=\"#e4f6ff\" stroke-width=\"2.15\"><path d=\"M0 -7V7 M-6.1 -3.5L6.1 3.5M-6.1 3.5L6.1 -3.5\"/><circle r=\"3\" fill=\"#e5f7ff\" stroke=\"#839dbe\" stroke-width=\"1.2\"/></g></defs><!-- Pista --><g transform=\"matrix(1 -.4 1 .4 30 175)\"><rect x=\"-12\" y=\"-14\" width=\"244\" height=\"90\" rx=\"11\" fill=\"#829ebd\" transform=\"translate(-4 4)\"/><rect x=\"-12\" y=\"-14\" width=\"244\" height=\"90\" rx=\"11\" fill=\"url(#c22t-road)\" stroke=\"#e7f5ff\" stroke-width=\"1.6\"/><path d=\"M-5 -8H224M-5 70H224\" stroke=\"#ffffff\" stroke-width=\"2.6\" stroke-dasharray=\"16 8\"/><path d=\"M-5 74H224\" stroke=\"#f6fcff\" stroke-width=\"1.8\"/></g><g class=\"drive\"><g transform=\"matrix(1 -.4 1 .4 30 175)\"><rect x=\"-4\" y=\"-3\" width=\"221\" height=\"63\" rx=\"10\" fill=\"#183c72\" opacity=\".34\" filter=\"url(#c22t-blur)\"/><rect x=\"3\" y=\"4\" width=\"205\" height=\"54\" rx=\"8\" fill=\"#061f49\" opacity=\".43\" filter=\"url(#c22t-blur)\"/></g><g transform=\"matrix(1 -.4 0 1 30 175)\"><circle cx=\"25\" cy=\"-13\" r=\"13\" fill=\"#091831\"/><circle cx=\"153\" cy=\"-13\" r=\"13\" fill=\"#091831\"/><circle cx=\"185\" cy=\"-13\" r=\"13\" fill=\"#091831\"/></g><path d=\"M38 153L150 108 299 91 95 184Z\" fill=\"#091a34\"/><!-- Chasis --><g transform=\"matrix(1 -.4 0 1 84 196.6)\"><path d=\"M4 -28H214V-15H4Z\" fill=\"#132749\"/><path d=\"M40 -21H213V-18H40Z\" fill=\"#455d7d\"/><rect x=\"63\" y=\"-19\" width=\"45\" height=\"13\" rx=\"3.5\" fill=\"url(#c22t-steel)\" stroke=\"#3c5477\"/><path d=\"M69 -19v13M100 -19v13\" stroke=\"#233956\" stroke-width=\"2.6\"/><path d=\"M51 -16H126M51 -8H126\" stroke=\"#4b688e\" stroke-width=\"4\"/><path d=\"M51 -17H126M51 -9H126\" stroke=\"#e0efff\" stroke-width=\"2.6\"/><path d=\"M57 -18v12M122 -18v12\" stroke=\"#547697\" stroke-width=\"2\"/><path d=\"M136 -6V-18Q136 -28 150 -28H189Q201 -28 201 -15V-4\" stroke=\"#182741\" stroke-width=\"4\"/><g transform=\"translate(27 -13)\"><use href=\"#c22t-tire\"/><use class=\"rim\" href=\"#c22t-rim\"/></g><g transform=\"translate(153 -13)\"><use href=\"#c22t-tire\"/><use class=\"rim\" href=\"#c22t-rim\"/></g><g transform=\"translate(185 -13)\"><use href=\"#c22t-tire\"/><use class=\"rim\" href=\"#c22t-rim\"/></g></g><!-- Caja del furgón --><g stroke-linejoin=\"round\"><path d=\"M86 69.6L243 6.8 301 30 144 92.8Z\" fill=\"#f8fbff\" stroke=\"#9cb8d9\" stroke-width=\"1.1\"/><path d=\"M91 69.6L243 8.8 295 29.6 144 90.4Z\" fill=\"#eaf2fd\"/><path d=\"M91 69.6L243 8.8 295 29.6\" stroke=\"#fff\" stroke-width=\"2\"/><path d=\"M86 69.6L144 92.8V150L86 126.8Z\" fill=\"#a8c2df\" stroke=\"#8eaac8\"/></g><g transform=\"matrix(1 -.4 0 1 88 198.2)\"><rect x=\"56\" y=\"-83\" width=\"157\" height=\"58\" rx=\"1.5\" fill=\"#7a95b8\"/><rect x=\"57\" y=\"-82\" width=\"155\" height=\"55\" rx=\"1.3\" fill=\"url(#c22t-box)\" stroke=\"#e8f4ff\" stroke-width=\".8\"/><path d=\"M58 -37H211\" stroke=\"#e44179\" stroke-width=\"2.7\"/><path d=\"M58 -34.2H211\" stroke=\"#ff8f25\" stroke-width=\"2.8\"/><path d=\"M58 -31.4H211\" stroke=\"#ffd14c\" stroke-width=\"2.8\"/><path d=\"M56 -27.7H213M60 -81V-29M209 -81V-29\" stroke=\"url(#c22t-steel)\" stroke-width=\"2.1\"/><path d=\"M57 -80H212\" stroke=\"#fff\" stroke-width=\"1.2\"/><path d=\"M56 -24H212\" stroke=\"#455f7e\" stroke-width=\"2\"/><path d=\"M60 -24.3h8m31 0h8m31 0h8m31 0h8\" stroke=\"#ffcf62\" stroke-width=\"2.3\"/><g transform=\"translate(67 -70)\"><path d=\"M0 9C9 -1 22 -4 33 0Q17 1 4 13Z\" fill=\"#ffbd17\"/><path d=\"M0 15C10 5 19 4 32 6Q15 9 4 19Z\" fill=\"#ff7a16\"/><path d=\"M0 21C9 12 19 10 33 13Q17 16 4 25Z\" fill=\"#e34181\"/><text x=\"34\" y=\"14.5\" textLength=\"101\" lengthAdjust=\"spacingAndGlyphs\" font-family=\"Arial, sans-serif\" font-size=\"17.7\" font-weight=\"900\" fill=\"#173f82\">MultiESPUMAS</text><text x=\"35\" y=\"25\" textLength=\"61\" lengthAdjust=\"spacingAndGlyphs\" font-family=\"Arial, sans-serif\" font-size=\"9.7\" font-weight=\"700\" fill=\"#35517b\">Viscarra S.R.L.</text></g><rect x=\"207\" y=\"-24\" width=\"6\" height=\"11\" rx=\"1.2\" fill=\"#801944\"/><rect x=\"207\" y=\"-23\" width=\"5.3\" height=\"6.5\" rx=\".9\" fill=\"#fc4255\"/><g class=\"brake\"><circle fill=\"url(#c22t-halo)\" cx=\"210\" cy=\"-20\" r=\"14\"/><rect x=\"207\" y=\"-23\" width=\"5.5\" height=\"6\" fill=\"#ffede0\"/></g><path d=\"M201 -11H216\" stroke=\"url(#c22t-steel)\" stroke-width=\"2.6\"/></g><!-- Cabina, parabrisas y máscara frontal --><g transform=\"matrix(1 .4 0 1 30 175)\" stroke-linejoin=\"round\"><path d=\"M0 -13V-41L9 -76Q10 -79 15 -79H68V-41L58 -12Z\" fill=\"url(#c22t-face)\" stroke=\"#094797\" stroke-width=\"1.5\"/><path d=\"M3 -42L12 -71Q13 -73 16 -73H62L55 -42Z\" fill=\"url(#c22t-window)\" stroke=\"#092455\" stroke-width=\"2.2\"/><path d=\"M5 -45L13 -70H26L6 -43Z\" fill=\"#b9efff\" opacity=\".32\"/><path d=\"M15 -71H58\" stroke=\"#98d8ff\" stroke-width=\"1.6\"/><path d=\"M11 -76H64M3 -39H56\" stroke=\"#55bdff\" stroke-width=\"1.5\"/><path d=\"M10 -42L25 -45M33 -42L47 -45\" stroke=\"#071a32\" stroke-width=\"1.6\"/><path d=\"M10 -35H48L45 -18H13Z\" fill=\"#091d3e\" stroke=\"#5089c2\"/><path d=\"M12 -31H46M13 -26H45M14 -21H44\" stroke=\"#9fb6cd\" stroke-width=\"1.6\"/><path d=\"M-1 -17H59V-10H1Z\" fill=\"url(#c22t-steel)\" stroke=\"#1b4071\"/><path d=\"M2 -29L10 -27V-20H2ZM49 -27L56 -29V-20H48Z\" fill=\"#e7faff\" stroke=\"#65c7ff\"/><path d=\"M2 -19H10M48 -19H56\" stroke=\"#ffa720\" stroke-width=\"2.5\"/><rect x=\"22\" y=\"-16.5\" width=\"14\" height=\"5\" rx=\"1.3\" fill=\"#fff8db\"/></g><path d=\"M40 100L72 87.2Q76 86 80 87.5L134 109 98 123.2Z\" fill=\"#2589ec\" stroke=\"#1263ba\"/><path d=\"M44 100L76 87.7 126 107.8 94 120.4Z\" fill=\"#46a9fe\"/><path d=\"M40 100L97 122.8 131 109.2\" stroke=\"#91dafb\" stroke-width=\"2.3\"/><g transform=\"matrix(1 -.4 0 1 88 198.2)\" stroke-linejoin=\"round\"><path d=\"M0 -11V-40L10 -71H46Q51 -70 51 -64V-12H41Q40 -28 26 -28Q12 -28 11 -11Z\" fill=\"url(#c22t-blue)\" stroke=\"#124990\"/><path d=\"M6 -43L13 -65H38Q40 -65 40 -62V-41H6Z\" fill=\"url(#c22t-window)\" stroke=\"#092753\" stroke-width=\"2.2\"/><path d=\"M13 -64H24L9 -43H7Z\" fill=\"#c3ebff\" opacity=\".42\"/><path d=\"M15 -64H37\" stroke=\"#c3eeff\" stroke-width=\"1.5\"/><path d=\"M42 -67V-29H36M12 -37H37\" stroke=\"#0b4594\"/><path d=\"M31 -35H39\" stroke=\"#a6d3ff\" stroke-width=\"2.1\"/><path d=\"M0 -10H11M42 -11H53\" stroke=\"#b4d7f9\" stroke-width=\"3.7\"/><path d=\"M10 -11C11 -33 42 -36 43 -11\" stroke=\"#082a5a\" stroke-width=\"3.5\"/><path d=\"M10 -15C13 -34 42 -33 43 -14\" stroke=\"#3988e3\" stroke-width=\"1.5\"/><path d=\"M14 -51L8 -60H1\" stroke=\"#081d40\" stroke-width=\"2.5\"/><rect x=\"-2\" y=\"-63\" width=\"7\" height=\"15\" rx=\"2.4\" fill=\"#112f57\" stroke=\"#32547d\"/><path d=\"M-1 -60V-52\" stroke=\"#a5cbec\"/></g></g></svg></div>";
ICO.ChevronRight=ICO.ChevronRight||'<path d="m9 18 6-6-6-6"/>'; ICO.Search='<path d="m21 21-4.3-4.3"/><circle cx="11" cy="11" r="8"/>'; ICO.X='<path d="M18 6 6 18"/><path d="m6 6 12 12"/>';
var $=function(id){ return document.getElementById(id); };
var pane=function(){ return $('cta-pane-cuadre'); };
var ico=function(n){ return '<svg class="c22-i" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">'+(ICO[n]||'')+'</svg>'; };
var quieto=function(){ try{ return matchMedia('(prefers-reduced-motion:reduce)').matches; }catch(e){ return false; } };
var plata=function(n){ return '<span class="c22-bs">'+fmtBs(n)+'</span>'; };
var pc=function(a, b){ return b>0.005 ? (Math.round(a/b*1000)/10).toLocaleString('es-BO')+' %' : '—'; };
/* Lo que `renderCuadre` ya calculó en esta pasada (pagos, cierre, efectivo, por cobrar): se usa eso y no se vuelve a calcular. */
var D=null, dPagos=function(){ return (D && D.pagos) || cuadrePagos(); }, dCie=function(){ return (D && D.CIE) || cuadreCierre(); }, dEfe=function(){ return (D && D.E) || cuadreEfectivo(); }, dPend=function(){ return (D && D.pend) || cuadrePendientes(); };
var S={ lim:40, limRet:20, limE:6, limD:6, angosto:false, solo:false, vistas:{}, firma:'', seccion:'' };

/* ---------- las secciones de la barra fija ---------- */
var SECS=[ ['c22-bento','Resumen','LayoutDashboard'], ['cua-cierre','Cierre','ClipboardCheck'], ['cx-tiempo','Ingresos','ChartColumn'], ['cx-mano','Efectivo','Wallet'],
  ['cua-doc','Documentos','Files'], ['cua-tarjeta','POS y lote','CreditCard'], ['cua-alertas','Revisión','ShieldCheck'], ['cua-detalle','Pagos','ReceiptText'], ['cua-det-retiros','Retiros','BanknoteArrowUp'] ];
var alto=function(e){ return e && e.offsetParent!==null && e.getBoundingClientRect().height>4; };
var hay=function(){ return SECS.filter(function(s){ return alto($(s[0])); }); };
function ir(id){
  var e=$(id); if(!e || !alto(e)) return;
  var falta=function(){
    var nav=$('c22-nav'), z=(typeof zoomPag==='function') ? (zoomPag()||1) : 1;
    return e.getBoundingClientRect().top-((nav && nav.getBoundingClientRect().height)||0)-(parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--hdr-h'))||0)*z-10;
  };
  var mover=function(suave){ var y=Math.max(0, falta()+window.pageYOffset); try{ window.scrollTo({ top:y, behavior:suave && !quieto()?'smooth':'auto' }); }catch(x){ window.scrollTo(0, y); } };
  S.seccion=id; marcarNav(id); S.irHasta=Date.now()+1500; var yo=S.irN=(S.irN||0)+1, k=0, antes=-1;
  mover(true);
  /* (31/12) El encabezado se achica mientras se baja: al frenar se vuelve a medir y se corrige lo que haya quedado corto (si la persona ya movió la página, no). */
  var T=setInterval(function(){
    if(yo!==S.irN){ clearInterval(T); return; }
    var y=window.pageYOffset; if(y!==antes && k++<40){ antes=y; return; }
    clearInterval(T); if(Math.abs(falta())>5 && k<41) mover(false); S.irHasta=Date.now()+260; S.seccion=id; marcarNav(id);
  }, 70);
}
['wheel','touchstart'].forEach(function(v){ window.addEventListener(v, function(){ S.irN=(S.irN||0)+1; S.irHasta=0; }, { passive:true }); });
function navPintar(){
  var p=pane(), n=$('c22-nav');
  if(!n){
    n=document.createElement('div'); n.id='c22-nav'; n.className='c22-nav';
    var r=$('cua-resumen'); p.insertBefore(n, r);
    n.addEventListener('click', function(ev){ var b=ev.target.closest && ev.target.closest('button[data-ir]'); if(b) ir(b.getAttribute('data-ir')); });
    n.addEventListener('change', function(ev){ if(ev.target.id==='c22-sel') ir(ev.target.value); });
  }
  var H=hay(), f=H.map(function(s){ return s[0]; }).join();
  if(n._f!==f){
    n._f=f;
    n.innerHTML='<div class="c22-nav-l" role="navigation" aria-label="Secciones del Cuadre">'+H.map(function(s){ return '<button type="button" data-ir="'+s[0]+'">'+ico(s[2])+'<span>'+s[1]+'</span></button>'; }).join('')+'</div>'+
      '<div class="c22-nav-c"><button type="button" class="c22-ant" aria-label="Sección anterior">'+ico('ArrowLeft')+'</button><label>'+ico('ListChecks')+'<select id="c22-sel" aria-label="Sección del Cuadre">'+
      H.map(function(s, i){ return '<option value="'+s[0]+'">'+(i+1)+' · '+s[1]+'</option>'; }).join('')+'</select>'+ico('ChevronDown')+'</label><button type="button" class="c22-sig" aria-label="Sección siguiente">'+ico('ArrowRight')+'</button></div>';
    n.querySelector('.c22-ant').onclick=function(){ paso(-1); }; n.querySelector('.c22-sig').onclick=function(){ paso(1); };
  }
  var q=$('c22-falta'), V={}; try{ var _c=dCie(); if(_c.arqueoOn && S.angosto) V=cuadreVeredicto(_c); }catch(e){}
  if(!q){ q=document.createElement('button'); q.type='button'; q.id='c22-falta'; q.className='c22-falta-b'; q.onclick=function(){ ir('cua-cierre'); }; p.insertBefore(q, $('cua-resumen')); }
  q.hidden=!(V.faltan>0); if(V.faltan>0) q.innerHTML=ico('ClipboardCheck')+'<span>Ir al cierre</span><b>'+V.faltan+' sin contar</b>'+ico('ArrowRight');
  espiar();
}
function paso(d){ var H=hay().map(function(s){ return s[0]; }), i=H.indexOf(S.seccion); if(i<0) i=0; i=Math.max(0, Math.min(H.length-1, i+d)); ir(H[i]); }
function marcarNav(id){
  var n=$('c22-nav'); if(!n) return;
  [].forEach.call(n.querySelectorAll('button[data-ir]'), function(b){ var on=b.getAttribute('data-ir')===id; if(on) b.setAttribute('aria-current','true'); else b.removeAttribute('aria-current'); });
  var s=$('c22-sel'); if(s && s.value!==id && document.activeElement!==s) s.value=id;
  var H=hay(), k=H.map(function(x){ return x[0]; }).indexOf(id), a=n.querySelector('.c22-ant'), g=n.querySelector('.c22-sig');
  if(a) a.disabled=k<=0; if(g) g.disabled=k>=H.length-1;
}
/* Qué sección se está mirando: la última cuyo título ya pasó por debajo de la barra. */
function espiar(){
  var p=pane(); if(!p || p.offsetParent===null || (S.irHasta && Date.now()<S.irHasta)) return;
  var n=$('c22-nav'), lin=(n ? n.getBoundingClientRect().bottom : 0)+60, id='';
  hay().forEach(function(s){ var t=$(s[0]).getBoundingClientRect().top; if(!id || t<=lin) id=s[0]; });
  if(id!==S.seccion || !n || !n.querySelector('[aria-current]')){ S.seccion=id; marcarNav(id); }
}
var RAF=0;
window.addEventListener('scroll', function(){ if(RAF) return; RAF=requestAnimationFrame(function(){ RAF=0; espiar(); profTacto(); }); }, { passive:true });

/* ---------- las fichas (bento) ---------- */
/* La ficha de siempre que dice eso: su título, su monto y su texto tal cual, y el toque que ya tenía. */
var FICHAS={ entro:/^Entró en el período/i, caja:/^Efectivo \(caja\)/i, banco:/^Bancos y tarjeta/i, ret:/^Efectivo retirado/i, mano:/^(Efectivo por retirar|Se retiró de más)/i,
  fleteSi:/Transporte cobrado/i, fleteNo:/Transporte por cobrar/i, cobrar:/^Por cobrar/i, ver:/(cuadre cierra|Cuadre sin terminar|Hay diferencias|Falta plata|Sobra plata)/i };
function leer(){
  var o={ marcas:[], mas:[] };
  [].forEach.call(document.querySelectorAll('#cua-metrics .mc'), function(m){
    var l=m.querySelector('.mc-lbl'), v=m.querySelector('.mc-val'), s=m.querySelector('.mc-sub'); if(!l || !v) return;
    var c=s ? s.cloneNode(true) : document.createElement('div'), ver=c.querySelector('.mc-ver'), vt=ver ? ver.textContent : '';
    if(ver){ var a=ver.previousSibling; if(a && a.nodeName==='BR') a.remove(); ver.remove(); }
    var f={ m:m, t:l.textContent.trim(), v:v.textContent.trim(), s:c.innerHTML.trim().replace(/<\/span><br>/g,'</span>'), st:c.textContent.trim(), toca:m.classList.contains('mc-toca'), ver:vt.replace(/^👆\s*/,''), col:(m.querySelector('.mc-bar')||{style:{}}).style.background||'' };
    var k=Object.keys(FICHAS).filter(function(x){ return FICHAS[x].test(f.t); })[0];
    if(k && !o[k]) o[k]=f; else if(/(Heaven|Sueña|Sin marca)$/i.test(f.t)) o.marcas.push(f); else o.mas.push(f);
  });
  return o;
}
var num=function(f){ if(!f || !/Bs/.test(f.v)) return 0; return parseMonto(f.v.replace(/[^\d.,]/g,'')) || 0; };
function monto(v){ var m=/^Bs\s*([\d.]+)(,\d{2})?$/.exec(v); return m ? '<span class="c22-m"><i>Bs</i>'+m[1]+'<small>'+(m[2]||'')+'</small></span>' : '<span class="c22-m c22-mt">'+esc(v)+'</span>'; }
var BOT={};   // qué hace cada ficha: tocar la de siempre o llevar a su sección
function carta(k, cls, cuerpo, f, lleva){
  BOT[k]=f && f.toca ? function(){ f.m.click(); } : (typeof lleva==='function' ? lleva : lleva ? function(){ ir(lleva); } : null);
  var tag=BOT[k] ? 'button type="button"' : 'div';
  return '<'+tag+' class="c22-c '+cls+'" data-c="'+k+'"'+(f && f.ver && f.toca ? ' title="'+esc(f.ver)+'"' : '')+'>'+cuerpo+'</'+(BOT[k]?'button':'div')+'>';
}
var arte=function(n){ return '<img class="c22-arte" src="cuadre22/arte/'+n+'.webp" alt="" aria-hidden="true" draggable="false" onerror="this.remove()">'; };
var salto=function(f, lleva){ return (f && f.toca) || lleva ? '<span class="c22-sal">'+ico('ArrowUpRight')+'</span>' : ''; };
function bentoPintar(){
  var b=$('c22-bento'), r=$('cua-resumen'), O=leer(), foco='';
  if(!b){ b=document.createElement('div'); b.id='c22-bento'; r.insertBefore(b, r.firstChild); profundidad(b);
    b.addEventListener('click', function(ev){ var c=ev.target.closest && ev.target.closest('[data-c]'), h=c && BOT[c.getAttribute('data-c')]; if(h) h(); }); }
  if(b.contains(document.activeElement)) foco=document.activeElement.getAttribute('data-c')||'';
  if(!O.entro){ b.innerHTML=''; return; }
  var tot=num(O.entro), ef=num(O.caja), bc=num(O.banco), W=Math.max(tot, 0.01), h='', H2=function(t){ return '<h3>'+esc(t)+'</h3>'; };
  var pef=Math.max(0, Math.min(100, ef/W*100)), pbc=Math.max(0, Math.min(100-pef, bc/W*100));
  h+=carta('entro', 'c22-hero', '<span class="c22-esc" aria-hidden="true"><svg class="c22-ondas" viewBox="0 0 400 170" preserveAspectRatio="none">'+ONDAS+'</svg><i class="c22-halo"></i></span>'+arte('cartera')+
    H2('Entró en el período')+monto(O.entro.v)+'<div class="c22-sub">'+O.entro.s+'</div>'+
    '<div class="c22-mix"><span>Efectivo <b>'+pc(ef, tot)+'</b></span><span>Bancos y tarjeta <b>'+pc(bc, tot)+'</b></span><div class="c22-pista" aria-hidden="true"><i style="width:'+pef.toFixed(2)+'%"></i><i style="width:'+pbc.toFixed(2)+'%"></i></div></div>', O.entro, 'cua-detalle');
  if(O.caja) h+=carta('caja', 'c22-caja', arte('caja')+H2('Efectivo cobrado')+monto(O.caja.v)+'<div class="c22-pie"><span>'+O.caja.s.replace(/^lo que se cobró en efectivo/, 'lo que entró a la caja')+'</span>'+(O.caja.toca?'<b class="c22-b">Ver cobros '+ico('ArrowRight')+'</b>':'')+'</div>', O.caja);
  if(O.banco) h+=carta('banco', 'c22-banco', arte('banco')+H2('Bancos y tarjeta')+monto(O.banco.v)+'<div class="c22-pie"><span>'+O.banco.s.replace(/^lo que entró al banco · /, '')+'</span>'+(O.banco.toca?'<b class="c22-b">Ver ventas '+ico('ArrowRight')+'</b>':'')+'</div>', O.banco);
  if(O.ret) h+=carta('ret', 'c22-ret', arte('retiro')+H2('Efectivo retirado')+monto(O.ret.v)+'<div class="c22-pie"><span>'+O.ret.s+'</span></div>', O.ret, 'cua-det-retiros');
  if(O.mano){
    var cero=/^✅/.test(O.mano.v);
    h+=carta('mano', 'c22-mano'+(cero?' c22-listo':''), '<div class="c22-iz">'+H2(O.mano.t)+monto(O.mano.v)+'</div>'+salto(O.mano)+'<div class="c22-av">'+O.mano.s+'</div>', O.mano);
  }
  /* «Por cobrar»: la ficha de siempre la cambia por el veredicto cuando hay arqueo; las cuentas son las mismas (`cuadrePendientes`). */
  try{
    var P=dPend(), A=[]; try{ A=(D && D.ant) || cuadreSaldosAnteriores(); }catch(e){}
    BOT.cobrar=(P.length || A.length) ? function(){ abrirPorCobrar('cuadre'); } : null;
    var tg=BOT.cobrar ? 'button type="button"' : 'div';
    h+='<'+tg+' class="c22-c c22-deuda'+(P.length?'':' c22-listo')+'" data-c="cobrar"'+(BOT.cobrar?' title="Ver quiénes son"':'')+'><div class="c22-iz">'+H2('Ventas por cobrar')+monto(P.length ? fmtBs(cuadreSuma(P)) : (A.length ? '✅ Nada del mes' : '✅ Nada'))+'</div>'+(BOT.cobrar?salto(null, 1):'')+
      '<div class="c22-av"><span>'+ico('ReceiptText')+(P.length ? (P.length+' venta'+(P.length===1?'':'s')+' de '+esc(cuadrePeriodoTxt())) : ('no queda saldo de '+esc(cuadrePeriodoTxt())))+'</span>'+
      (A.length ? '<span>'+ico('History')+esc(saldosAnterioresTxt(A))+'</span>' : '')+'</div></'+(BOT.cobrar?'button':'div')+'>';
  }catch(e){}
  var fl=(O.fleteSi && O.fleteSi.toca) ? O.fleteSi : ((O.fleteNo && O.fleteNo.toca) ? O.fleteNo : null);   // 🚚 (29/12) abre la lista de fletes (`abrirFletes`)
  if(O.fleteSi || O.fleteNo) h+=carta('flete', 'c22-flete', CAMION+H2('Transporte')+
    '<div class="c22-con"><span><i></i>Cobrado</span><b>'+esc(O.fleteSi?O.fleteSi.v:'—')+'</b></div><div class="c22-con'+(num(O.fleteNo)>0.005?' c22-falta':'')+'"><span><i></i>Por cobrar</span><b>'+esc(O.fleteNo?O.fleteNo.v:'—')+'</b></div>'+
    '<div class="c22-nota">'+(O.fleteNo?O.fleteNo.s:'')+(fl?'<b class="c22-b">Ver de qué ventas '+ico('ArrowRight')+'</b>':'')+'</div>', fl);
  if(O.marcas.length){
    var COL={ H:'#029f91', S:'#eaa11c', X:'#8293ae' }, off=0, ar='', nv=0;
    var L=O.marcas.map(function(m){ var bs=num(m), c=/Heaven/i.test(m.t)?COL.H:/Sueña/i.test(m.t)?COL.S:COL.X, n=+((/^(\d+) venta/.exec(m.st)||[])[1]||0); nv+=n; return { t:m.t.replace(/^[^\wáéíóúñÁÉÍÓÚÑ]+/,'').trim(), v:m.v, bs:bs, c:c, n:n, st:m.st }; });
    L.forEach(function(m){ var w=Math.max(0, m.bs/W*100); if(w>0.05) ar+='<circle cx="50" cy="50" r="42" pathLength="100" stroke="'+m.c+'" stroke-dasharray="'+w.toFixed(2)+' 100" stroke-dashoffset="'+(-off).toFixed(2)+'"/>'; off+=w; });
    h+=carta('marcas', 'c22-marcas', '<div class="c22-dona" aria-hidden="true"><svg viewBox="0 0 100 100"><g fill="none" stroke-width="13" transform="rotate(-90 50 50)"><circle cx="50" cy="50" r="42" stroke="#e9f1f6"/>'+ar+'</g></svg><div>'+nv+'<span>venta'+(nv===1?'':'s')+'</span></div></div>'+
      H2('Ingresos por marca')+'<div class="c22-ml">'+L.map(function(m){ return '<div style="--mk:'+m.c+'" title="'+esc(m.st)+'"><span><i></i>'+esc(m.t)+'</span><strong>'+esc(m.v)+'</strong><em>'+pc(m.bs, tot)+'</em></div>'; }).join('')+'</div>'+salto(null, 1), null, function(){ ven('marcas'); });
  }
  if(O.mas.length) h+='<div class="c22-mas">'+O.mas.map(function(f, i){ return carta('x'+i, 'c22-chica'+(/^✅/.test(f.v)?' c22-listo':''), H2(f.t)+monto(f.v)+salto(f)+'<div class="c22-av">'+f.s+'</div>', f); }).join('')+'</div>';
  if(b._h!==h){ b.innerHTML=h; b._h=h; }
  else b._mismo=1;
  if(foco){ var q=b.querySelector('[data-c="'+foco+'"]'); if(q && document.activeElement!==q) try{ q.focus({ preventScroll:true }); }catch(e){} }
  [].forEach.call(b.querySelectorAll('.c22-c'), function(c, i){ c.style.setProperty('--n', Math.min(i, 8)); });
}
var ONDAS=(function(){ var o=''; for(var i=0;i<27;i++) o+='<path fill="none" stroke="#82f5df" stroke-opacity=".41" stroke-width=".75" d="M'+(50+i*7)+' 184 C '+(270+i*4)+' '+(180-i*3)+' '+(225+i*2)+' '+(15+i)+' 422 '+(2+i*6)+'"/>'; return o; })();

/* ---------- profundidad: las ilustraciones se corren apenas con el puntero (o al bajar, con el dedo) ---------- */
var P={ x:0, y:0, X:0, Y:0, raf:0 };
function profMover(){
  P.raf=0; var b=$('c22-bento'); if(!b) return;
  P.x+=(P.X-P.x)*.18; P.y+=(P.Y-P.y)*.18;
  b.style.setProperty('--x', P.x.toFixed(3)); b.style.setProperty('--y', P.y.toFixed(3));
  if(Math.abs(P.X-P.x)+Math.abs(P.Y-P.y)>.004) P.raf=requestAnimationFrame(profMover);
}
function profA(x, y){ if(quieto()) return; P.X=Math.max(-1, Math.min(1, x)); P.Y=Math.max(-1, Math.min(1, y)); if(!P.raf) P.raf=requestAnimationFrame(profMover); }
function profundidad(b){
  b.addEventListener('pointermove', function(e){ if(e.pointerType==='touch') return; var r=b.getBoundingClientRect(); profA((e.clientX-r.left)/r.width*2-1, (e.clientY-r.top)/r.height*2-1); });
  b.addEventListener('pointerleave', function(){ profA(0, 0); });
}
function profTacto(){
  var b=$('c22-bento'); if(!b || b.offsetParent===null) return;
  try{ if(!matchMedia('(hover:none)').matches) return; }catch(e){ return; }
  var r=b.getBoundingClientRect(); if(r.bottom<0 || r.top>innerHeight) return;
  profA((innerHeight*.2-r.top)/(r.height*.55), (innerHeight*.39-r.top)/(r.height*.48)-.3);
}

/* ---------- el título de cada sección ---------- */
function cabeza(box, ic, tono, t, sub, der){
  var c=document.createElement('div'); c.className='c22-h';
  c.innerHTML='<div class="c22-hi c22-'+tono+'">'+ico(ic)+'</div><div class="c22-ht"><h3>'+t+'</h3><small>'+sub+'</small></div><div class="c22-hd">'+(der||'')+'</div>';
  box.insertBefore(c, box.firstChild); box.classList.add('c22-s'); return c;
}
var ocultar=function(e){ if(e) e.classList.add('c22-no'); };
/* Las tablas de siempre: en pantalla angosta cada fila es una tarjeta con el nombre de cada dato (sale del propio encabezado). */
function tarjetas(tb){
  if(!tb) return; tb.classList.add('c22-tb');
  var th=[].map.call(tb.querySelectorAll('thead th'), function(x){ return x.textContent.replace(/^[^\wÁÉÍÓÚáéíóúñÑ°«]+/,'').trim(); });
  [].forEach.call(tb.tBodies, function(B){ [].forEach.call(B.rows, function(r){ var k=0; [].forEach.call(r.cells, function(c){ if(th[k] && c.colSpan===1) c.setAttribute('data-l', th[k]); k+=c.colSpan; }); }); });
}
var TONO=['#0c9484','#2f6fe4','#c27a14','#cf5350','#8a4fd8','#0e7fa8','#b0467f','#5a7d1c'];
function avatar(n){ n=String(n||'').trim(); var h=0; for(var i=0;i<n.length;i++) h=(h*31+n.charCodeAt(i))>>>0; var p=n.split(/\s+/); return '<span class="c22-ava" aria-hidden="true" style="--t:'+TONO[h%TONO.length]+'">'+esc(((p[0]||'?')[0]+((p[1]||'')[0]||'')).toUpperCase())+'</span>'; }
function conAvatar(tb){ [].forEach.call(tb.querySelectorAll('tbody tr'), function(r){ var b=r.cells[0] && r.cells[0].querySelector('b'); if(!b || /^TOTAL/.test(b.textContent) || r.cells[0].querySelector('.c22-ava')) return; r.cells[0].classList.add('c22-quien'); r.cells[0].insertAdjacentHTML('afterbegin', avatar(b.textContent)); }); }
/* «Ver N más»: las listas largas se abren de a partes (las filas están todas, escondidas): no hay una caja con su propia barra adentro. */
function porPartes(tb, lim, clave, paso){
  if(!tb) return; var R=[].filter.call(tb.querySelectorAll('tbody tr'), function(r){ return !/^TOTAL/.test((r.textContent||'').trim()); }), w=tb.parentNode;
  R.forEach(function(r, i){ r.classList.toggle('c22-x', i>=lim); });
  if(R.length>lim){
    var q=R.slice(lim).filter(function(r){ return !r.classList.contains('m422-dia'); }).length;
    var b=document.createElement('button'); b.type='button'; b.className='c22-masb'; b.innerHTML='Ver '+Math.min(paso, q)+' más <small>quedan '+q+'</small>'+ico('ChevronDown');
    b.onclick=function(){ S[clave]+=paso; porPartes(tb, S[clave], clave, paso); b.remove(); };
    w.parentNode.insertBefore(b, w.nextSibling);
  }
}

/* ---------- cada sección ---------- */
var FICO=function(f){ return f.efectivo ? ['Banknote','verde'] : /^QR/.test(f.forma) ? ['QrCode', /BISA/i.test(f.forma)?'teal':/Ganadero/i.test(f.forma)?'azul':'oro'] : /^Tarjeta/.test(f.forma) ? ['CreditCard','lila'] : ['CircleHelp','oro']; };
function cierre(box){
  var CIE=dCie(), V=cuadreVeredicto(CIE), tb=box.querySelector('table'), t=box.querySelector('.cua-t'), vend=cuadreVendedor();
  ocultar(t);
  var est=CIE.filas.map(function(f){ return !CIE.arqueoOn ? '' : f.arqueo==null ? 'pend' : Math.abs(f.dif)<0.005 ? 'ok' : f.dif>0 ? 'sobra' : 'falta'; });
  var ok=est.filter(function(e){ return e==='ok'; }).length, rev=est.length-ok, der='';
  if(CIE.arqueoOn && tb) der='<div class="c22-prog"><span>'+ok+' de '+est.length+' cuadran</span><div class="c22-pasos" aria-hidden="true">'+est.map(function(e){ return '<i class="'+e+'"></i>'; }).join('')+'</div></div>'+
    '<button type="button" class="c22-bt" id="c22-solo" aria-pressed="'+(S.solo?'true':'false')+'">'+ico('ListFilter')+(S.solo?'Ver todas':'Por revisar')+'<strong class="'+(rev?'':'cero')+'">'+rev+'</strong></button>';
  cabeza(box, 'ClipboardCheck', 'teal', 'Cierre por forma de pago', esc(cuadrePeriodoTxt())+(vend?(' · '+esc(vend)):''), der);
  if(!tb) return;
  var b=box.querySelector('#c22-solo'); if(b) b.onclick=function(){ S.solo=!S.solo; var x=$('cua-cierre').querySelector('table'); x.classList.toggle('c22-solo', S.solo); b.setAttribute('aria-pressed', S.solo?'true':'false'); b.childNodes[1].nodeValue=S.solo?'Ver todas':'Por revisar'; };
  tb.classList.add('c22-cie'); tb.classList.toggle('c22-solo', S.solo && rev>0); if(!rev) S.solo=false;
  tb.tHead.rows[0].insertAdjacentHTML('beforeend', '<th>Estado</th>'); tb.tHead.rows[0].cells[4].textContent='Diferencia';
  S.estN={}; if(S.estF!==S.firma){ S.est=null; S.estF=S.firma; }
  var R=tb.tBodies[0].rows, TX=TXE={ ok:['CircleCheck','Cuadra'], falta:['ArrowDownRight','Falta'], sobra:['ArrowUpRight','Sobra'], pend:['Clock3','Falta contar'], '':['Minus','—'] };
  CIE.filas.forEach(function(f, i){
    var r=R[i], e=est[i], n=FICO(f), c=r.cells[0].querySelector('b'); r.setAttribute('data-e', e); r.classList.add('c22-f');
    if(c){ c.textContent=f.forma; r.cells[0].insertAdjacentHTML('afterbegin', '<span class="c22-fi c22-'+n[1]+'">'+ico(n[0])+'</span>'); r.cells[0].classList.add('c22-forma'); }
    r.cells[4].innerHTML=f.dif==null ? '<span class="c22-gris">—</span>' : '<span class="c22-dif">'+(f.dif>0.004?'+ ':f.dif<-0.004?'− ':'')+fmtBs(Math.abs(f.dif))+'</span>';
    r.insertAdjacentHTML('beforeend', e ? '<td><span class="c22-est">'+ico(TX[e][0])+TX[e][1]+'</span></td>' : '<td><span class="c22-gris">—</span></td>');
    var inp=r.querySelector('input.cua-arqueo');
    if(inp){ var w=document.createElement('span'); w.className='c22-num'; inp.parentNode.insertBefore(w, inp); w.innerHTML='<i>Bs</i>'; w.appendChild(inp); linda(inp); vivo(inp, f, r); }
    if(S.est && S.est[f.forma]!=null && S.est[f.forma]!==e){ var q=r.querySelector('.c22-est'); if(q) q.classList.add('c22-late'); }
    if(S.estN) S.estN[f.forma]=e;
  });
  S.est=S.estN;
  var T=R[CIE.filas.length], cont=0; CIE.filas.forEach(function(f){ if(f.arqueo!=null) cont=r2(cont+f.arqueo); });
  if(T){
    T.classList.add('c22-tot'); T.cells[3].innerHTML=CIE.anotadas ? '<b>'+fmtBs(cont)+'</b>' : '<span class="c22-gris">—</span>';
    var fin=T.cells[4].innerHTML; T.cells[4].innerHTML=CIE.anotadas ? '<b>'+(CIE.difTotal>0.004?'+ ':CIE.difTotal<-0.004?'− ':'')+fmtBs(Math.abs(CIE.difTotal))+'</b>'+(CIE.anotadas<CIE.filas.length ? '<small class="c22-de">de las '+CIE.anotadas+' de '+CIE.filas.length+' contadas</small>' : '') : '<span class="c22-gris">—</span>';
    T.insertAdjacentHTML('beforeend', '<td class="c22-vt">'+fin+'</td>'); T.setAttribute('data-e', V.k==='ok'?'ok':V.k==='faltan'||!V.k?'pend':'falta');
  }
  tarjetas(tb);
  if(CIE.arqueoOn) tb.parentNode.insertAdjacentHTML('afterend', '<div class="c22-verd c22-v-'+(V.k||'faltan')+'" role="status">'+(V.k==='ok' ? ico('CircleCheck')+'<span><b>El cuadre cierra.</b> Todo lo cobrado coincide con lo contado.</span>' :
    V.k==='comp' ? ico('TriangleAlert')+'<span><b>Todavía no cierra.</b> '+esc(V.malasTxt)+': se compensan en la suma, pero son diferencias.</span>' :
    V.k==='dif' ? ico('TriangleAlert')+'<span><b>Todavía no cierra.</b> '+esc(V.malasTxt)+(V.faltan?(' · falta contar '+V.faltan):'')+'.</span>' :
    ico('Clock3')+'<span><b>'+(CIE.anotadas?'Falta contar '+V.faltan+'.':'Sin contar.')+'</b> Escribí lo que hay en caja y lo que dice cada extracto.</span>')+'</div>');
}
var TXE={};
/* ✍️ (31/12) Mientras se escribe lo contado, la fila ya dice la diferencia (nada se guarda por tecla: se guarda al salir del campo, como siempre).
   Enter guarda y pasa a la forma siguiente. Lo que no se entiende queda en «Revisar» y no se guarda. */
function vivo(i, f, r){
  var pon=function(e, d, tx){ r.setAttribute('data-e', e); r.cells[4].innerHTML=d==null ? '<span class="c22-gris">—</span>' : '<span class="c22-dif">'+(d>0.004?'+ ':d<-0.004?'− ':'')+fmtBs(Math.abs(d))+'</span>'; var c=r.querySelector('.c22-est'); if(c) c.innerHTML=ico(tx?tx[0]:TXE[e][0])+(tx?tx[1]:TXE[e][1]); };
  i.setAttribute('enterkeyhint', 'next');
  i.addEventListener('input', function(){
    var t=i.value.trim(); i.classList.remove('err'); if(t===''){ pon('pend', null); return; }
    if(montoError(t)){ pon('pend', null, ['Clock3','Escribiendo…']); return; }
    var d=r2(parseMonto(t)-f.monto); pon(Math.abs(d)<0.005?'ok':d>0?'sobra':'falta', d);
  });
  i.addEventListener('change', function(){ if(i.value.trim()!=='' && montoError(i.value.trim())) pon('falta', null, ['TriangleAlert','Revisar']); });
  i.addEventListener('keydown', function(ev){
    if(ev.key!=='Enter') return; ev.preventDefault();
    var L=[].map.call($('cua-cierre').querySelectorAll('input.cua-arqueo'), function(x){ return x.getAttribute('data-forma'); }), k=L.indexOf(f.forma); i.blur();
    if(i.classList.contains('err')){ setTimeout(function(){ i.focus(); }, 0); return; }
    if(k<L.length-1) setTimeout(function(){ var x=[].filter.call($('cua-cierre').querySelectorAll('input.cua-arqueo'), function(q){ return q.getAttribute('data-forma')===L[k+1]; })[0]; if(x) x.focus(); }, 60);
  });
}
/* El arqueo se VE con puntos y coma; al entrar al campo vuelve el número tal cual estaba (lo que se guarda no cambia). */
function linda(i){
  var crudo=i.value; if(crudo==='') return; var n=Number(crudo); if(!isFinite(n)) return;
  var lindo=fmtBs(n).replace(/^Bs\s*/,'');
  i.addEventListener('focus', function(){ if(i.value===lindo){ i.value=crudo; try{ i.select(); }catch(e){} } });
  i.addEventListener('blur', function(){ if(i.value===crudo && !i.classList.contains('err')) i.value=lindo; });
  if(document.activeElement!==i) i.value=lindo;
}
function ingresos(box){
  var B=(typeof CX_TIEMPO!=='undefined') && CX_TIEMPO.datos; if(!B) return;
  var pe=cuadrePeriodo(), tot=0, n=0, mx=0; B.forEach(function(b){ tot=r2(tot+b.tot); n+=b.n; if(b.tot>mx) mx=b.tot; });
  [].forEach.call(box.children, ocultar);
  cabeza(box, 'ChartColumn', 'azul', 'Ingresos · '+(pe.modo==='todo'?'Mes por mes':pe.modo==='dia'?'Ese día y los 6 de antes':'Día por día'), fmtBs(tot)+' en '+n+' pago'+(n===1?'':'s')+(Math.abs(CX_TIEMPO.sinF||0)>0.005 && pe.modo!=='dia' ? ' · + '+fmtBs(CX_TIEMPO.sinF)+' sin fecha anotada' : ''), '<button type="button" class="c22-bt" data-ir="cua-detalle">'+ico('ReceiptText')+'Ver pagos</button>').querySelector('[data-ir]').onclick=function(){ ir('cua-detalle'); };
  var pas=mx>0 ? Math.pow(10, Math.floor(Math.log(mx)/Math.LN10)) : 1, top=[1,1.2,1.6,2,2.4,3,4,5,6,8,10].map(function(k){ return k*pas; }).filter(function(k){ return k>=mx; })[0]||mx||1;
  var eje=function(v){ return v>=1000 ? 'Bs '+(Math.round(v/100)/10).toLocaleString('es-BO')+' mil' : 'Bs '+Math.round(v); };
  var d=document.createElement('div'); d.className='c22-flujo';
  d.innerHTML='<div class="c22-plot"><div class="c22-ejes" aria-hidden="true">'+[1,.75,.5,.25,0].map(function(k){ return '<span style="top:'+((1-k)*100)+'%">'+eje(top*k)+'</span>'; }).join('')+'</div><div class="c22-barras" style="--k:'+B.length+'">'+
    B.map(function(b, i){ var hoy=/^\d{4}-\d{2}$/.test(b.sub) ? mesNombre(b.sub) : (diaSemana(b.sub)+' '+fmtFechaCorta(b.sub));
      return '<button type="button" class="c22-barra" data-i="'+i+'" aria-pressed="false" aria-label="'+esc(hoy+': '+(b.n ? fmtBs(b.tot)+' en '+b.n+' pagos' : 'no entró nada'))+'"><span class="c22-pila" style="--d:'+Math.min(i*17,340)+'ms">'+
        CX_GRUPOS_PAGO.map(function(g){ var v=b.g[g.k]; return v>0.005 ? '<i style="height:'+(v/top*100).toFixed(2)+'%;background:'+g.col+'"></i>' : ''; }).join('')+'</span><em>'+esc(b.lbl)+'</em></button>'; }).join('')+'</div>'+
    '<div class="c22-ley">'+CX_GRUPOS_PAGO.filter(function(g){ return B.some(function(b){ return b.g[g.k]>0.005; }); }).map(function(g){ return '<span><i style="background:'+g.col+'"></i>'+g.lbl+'</span>'; }).join('')+'</div></div><div class="c22-dia" aria-live="polite"></div>';
  box.insertBefore(d, box.children[1]);
  var ver=function(i, anima){
    var b=B[i], x=d.querySelector('.c22-dia'), mes=/^\d{4}-\d{2}$/.test(b.sub), t=mes ? mesNombre(b.sub) : (diaSemana(b.sub)+' '+fmtFechaCorta(b.sub));
    [].forEach.call(d.querySelectorAll('.c22-barra'), function(q, k){ q.setAttribute('aria-pressed', k===i?'true':'false'); });
    var dentro=pe.modo!=='dia' || b.sub===pe.val;
    x.innerHTML='<div class="c22-diat"><b>'+ico('CalendarDays')+esc(t)+'</b><span>'+b.n+' pago'+(b.n===1?'':'s')+'</span></div><div class="c22-diam'+(anima?' c22-pop':'')+'">'+monto(b.n?fmtBs(b.tot):'No entró nada')+'</div>'+
      CX_GRUPOS_PAGO.filter(function(g){ return Math.abs(b.g[g.k])>0.005; }).map(function(g){ return '<div class="c22-dial"><span><i style="background:'+g.col+'"></i>'+g.lbl+'</span><b>'+fmtBs(b.g[g.k])+'</b></div>'; }).join('')+
      (b.n && dentro ? '<button type="button" class="c22-bt c22-verd-b">'+ico('ArrowRight')+(mes?'Ver el mes':'Ver el día')+'</button>' : '');
    var v=x.querySelector('.c22-verd-b'); if(v) v.onclick=function(){ cuaBuscar(b.sub); try{ document.activeElement.blur(); }catch(e){} setTimeout(function(){ ir('cua-detalle'); }, 30); };
    try{ plataEnNodo(x); }catch(e){}
  };
  [].forEach.call(d.querySelectorAll('.c22-barra'), function(q){ q.onclick=function(){ var i=+q.getAttribute('data-i'); cxTiempoVer(i); ver(i, true); }; });
  if(CX_TIEMPO.sel>=0) ver(CX_TIEMPO.sel);
}
function manos(box){
  ocultar(box.querySelector('.cua-t'));
  var E=dEfe(), por={}, n=0, tot=0, mas=0, ant=0, antM=''; E.filas.forEach(function(o){ por[o.nombre]=o; if(o.faltAnt>0.005){ ant=r2(ant+o.faltAnt); antM=ccmMes(o.faltAntMes); } if(!(o.falta>0.005) && (o.sobra>0.005 || o.falta<-0.005)) mas++; if(o.falta>0.005){ n++; tot=r2(tot+o.falta); } });
  cabeza(box, 'Wallet', 'teal', 'Quién tiene el efectivo', [n ? (fmtBs(tot)+' por recoger · '+n+' persona'+(n===1?'':'s')) : mas ? (mas+' con retiros de más') : ant ? '' : 'todo recogido', ant ? (fmtBs(ant)+' de '+esc(antM)+' sin recoger') : ''].filter(Boolean).join(' · '), '<button type="button" class="c22-bt c22-pri">'+ico('Plus')+'Registrar retiro</button>').querySelector('button').onclick=function(){ abrirRetiros(); };
  [].forEach.call(box.querySelectorAll('.cx-mano'), function(c, i){
    var q=c.querySelector('.cx-mano-q'), nom=q && q.querySelector('b').textContent, o=por[nom]; if(!o) return;
    c.style.setProperty('--n', Math.min(i, 8)); q.insertAdjacentHTML('afterbegin', avatar(nom)); var bi=c.querySelector('.cx-billete'); if(bi) bi.remove();
    var w=o.cobrado>0.005 ? Math.max(3, Math.min(100, o.ret/o.cobrado*100)) : 100;
    c.querySelector('.cx-mano-s').insertAdjacentHTML('afterend', '<div class="c22-med" title="Retirado '+esc(fmtBs(o.ret))+' de '+esc(fmtBs(o.cobrado))+' cobrado"><i style="width:'+w.toFixed(1)+'%"></i></div>');
    var a=c.querySelector('.cx-mano-btn'), f=document.createElement('div'); f.className='c22-acc'; c.appendChild(f);
    if(a){ a.innerHTML=ico('Banknote')+'Retiro'; f.appendChild(a); }
    f.insertAdjacentHTML('beforeend', '<button type="button" class="c22-bt'+(a?' c22-cua':'')+'" title="Ver de qué ventas es" aria-label="Ver de qué ventas es lo de '+esc(nom)+'">'+ico(a?'ArrowUpRight':'ListChecks')+(a?'':'Revisar')+'</button>');
    f.lastChild.onclick=function(){ if(a) abrirEfectivo(nom, 'mano'); else abrirEfectivo(nom); };
    var m=c.querySelector('.cx-mano-n'); toca(m, 'Ver de qué ventas es', f.lastChild.onclick);
  });
}
/* 👆 (31/12) Algo que se toca y no es un botón: también con el teclado, y se nota. Si adentro hay otro botón, manda ese. */
function toca(e, tit, fn, fila){
  if(!e) return; e.classList.add(fila ? 'c22-tr' : 'c22-tx'); e.tabIndex=0; e.setAttribute('role','button'); if(tit) e.title=tit;
  e.addEventListener('click', function(ev){ var x=ev.target.closest('[onclick],button,a,input'); if(x && x!==e && e.contains(x)) return; fn(); });
  e.addEventListener('keydown', function(ev){ if(ev.target===e && (ev.key==='Enter' || ev.key===' ')){ ev.preventDefault(); fn(); } });
}
var nomFila=function(r){ var b=r.cells[0] && r.cells[0].querySelector('b'); return b ? b.textContent.trim() : ''; };
/* Una caja con su título y sus botones de siempre: los botones pasan al título nuevo (son los mismos nodos). */
function comun(box, ic, tono, t, sub){
  var viejo=box.querySelector('.cua-t'), fila=viejo && viejo.parentNode!==box ? viejo.parentNode : null, c=cabeza(box, ic, tono, t, sub);
  if(fila && fila.parentNode===box){ [].slice.call(fila.querySelectorAll('button')).forEach(function(b){ c.querySelector('.c22-hd').appendChild(b); }); ocultar(fila); } else ocultar(viejo);
  return c;
}
function retirado(box){ comun(box, 'HandCoins', 'azul', 'Efectivo cobrado y retirado', esc(cuadrePeriodoTxt())); var t=box.querySelector('table'); if(t){ tarjetas(t); conAvatar(t); t.rows[t.rows.length-1].classList.add('c22-tot'); [].forEach.call(t.tBodies[0].rows, function(r){ var n=nomFila(r); if(n && !/^TOTAL/.test(n)) toca(r, 'Ver los cobros y retiros de '+n, function(){ abrirEfectivo(n); }, 1); }); if(S.angosto) porPartes(t, S.limE, 'limE', 12); } }
function docs(box){ var m=box.querySelectorAll('.rdc-ret').length; comun(box, 'Files', 'lila', 'Factura y remisión', 'Cada retiro contra las ventas que tapó').querySelector('.c22-hd').innerHTML=m?'<span class="c22-ch c22-oro">'+ico('TriangleAlert')+m+' por revisar</span>':'<span class="c22-ch c22-verde">'+ico('Check')+'coinciden</span>'; var t=box.querySelector('table'); if(t){ tarjetas(t); conAvatar(t); [].forEach.call(t.tBodies[0].rows, function(r){ var n=nomFila(r); if(n) toca(r, 'Ver los recibos de '+n, function(){ ven('doc', n); }, 1); }); if(S.angosto) porPartes(t, S.limD, 'limD', 12); } }
function pos(box){ var t=box.querySelector('table'), n=t?[].filter.call(t.tBodies[0].rows, function(r){ return !/^—$/.test(r.cells[1].textContent.trim()); }).length:0; comun(box, 'CreditCard', 'azul', 'Tarjeta por POS y lote', 'Cada lote es un abono del banco').querySelector('.c22-hd').innerHTML='<span class="c22-ch c22-azul">'+ico('Landmark')+(n ? n+' lote'+(n===1?'':'s') : 'lotes sin leer')+'</span>'; if(t){ tarjetas(t); var L=[]; try{ L=tjPosDatos(cuadrePeriodo()).L; }catch(e){} [].forEach.call(t.tBodies[0].rows, function(r, i){ var g=L[i]; if(g) toca(r, 'Ver los '+g.n+' cobros', function(){ ven('lote', g.pos+'|'+g.lote+'|'+g.posDe); }, 1); }); } }
function avisos(box){ var n=box.querySelectorAll('.cua-av').length; comun(box, 'ShieldCheck', 'rosa', 'Revisar antes de cerrar', 'Avisos agrupados por motivo').querySelector('.c22-hd').innerHTML='<span class="c22-ch '+(n?'c22-rosa':'c22-verde')+'">'+(n?(n+' aviso'+(n===1?'':'s')):(ico('Check')+'en orden'))+'</span>'; }
function deben(box){
  var L=[]; try{ L=dPend(); }catch(e){}
  var c=comun(box, 'Clock3', 'oro', 'Por cobrar', L.length ? (L.length+' venta'+(L.length===1?'':'s')+' · '+fmtBs(cuadreSuma(L))) : 'de '+esc(cuadrePeriodoTxt()));
  if(L.length){ c.querySelector('.c22-hd').innerHTML='<button type="button" class="c22-bt">'+ico('ArrowUpRight')+'Ver todas</button>'; c.querySelector('button').onclick=function(){ abrirPorCobrar('cuadre'); }; }
}
function detalle(box){
  var pg=dPagos();
  if(CUA_FORMA && CUA_FORMA.charAt(0)!=='@' && !cuadrePorForma(pg).some(function(f){ return f.forma===CUA_FORMA; })) CUA_FORMA='';
  var vis=cuaFiltrar(pg), tot=0, fil=!!(CUA_BUSCA||CUA_FORMA); vis.forEach(function(c){ tot=r2(tot+(Number(c.monto)||0)); });
  var fo=cuadrePorForma(pg).map(function(f){ return f.forma; }), t=box.querySelector('.cua-t'); ocultar(t);
  var c=cabeza(box, 'ReceiptText', 'azul', 'Detalle de los pagos', (fil ? vis.length+' de '+pg.length+' pagos · suman '+fmtBs(tot) : (function(){ var dv=pg.filter(function(c){ return c.dev; }).length, k=pg.length-dv; return k+' pago'+(k===1?'':'s')+(dv ? ' y '+dv+' devolución'+(dv===1?'':'es') : ''); })()+' · '+fmtBs(tot)),
    '<button type="button" class="c22-bt">'+ico('FileSpreadsheet')+'Excel</button>');
  c.querySelector('button').onclick=function(){ exportCuadre(); };
  var bus=$('cua-buscar');
  if(bus){ bus.parentNode.classList.add('c22-bus');
    var s=document.createElement('label'); s.className='c22-med-sel'; s.innerHTML=ico('ListFilter')+'<select aria-label="Forma de pago"><option value="">Todas las formas</option><option value="@banco"'+(CUA_FORMA==='@banco'?' selected':'')+'>Bancos y tarjeta</option><option value="@sis"'+(CUA_FORMA==='@sis'?' selected':'')+'>Falta en sistema</option>'+fo.map(function(f){ return '<option'+(CUA_FORMA===f?' selected':'')+'>'+esc(f)+'</option>'; }).join('')+'</select>';
    bus.parentNode.insertBefore(s, bus.nextSibling); s.lastChild.onchange=function(){ S.lim=S.angosto?14:40; CUA_FORMA=this.value; renderCuadre(); };
    if(fil) bus.parentNode.insertAdjacentHTML('afterend', '<div class="c22-avb">'+ico('CircleHelp')+'La búsqueda filtra solo esta tabla: las fichas de arriba y el Excel son del período entero. <button type="button" class="c22-lim">'+ico('X')+'Limpiar</button></div>');
    var lb=box.querySelector('.c22-lim'); if(lb) lb.onclick=function(){ CUA_FORMA=''; CUA_BUSCA=''; renderCuadre(); }; }
  var tb=box.querySelector('table'); if(tb){ tb.classList.add('c22-pag'); tarjetas(tb); porPartes(tb, S.lim, 'lim', S.angosto?14:40); }
}
function detRet(box){
  if(box.id==='cua-ret-mal' || box.id==='cua-ret-pe') return;
  var L=retirosDe(cuadrePeriodo(), cuadreVendedor()); comun(box, 'BanknoteArrowUp', 'teal', 'Detalle de los retiros', L.length+' retiro'+(L.length===1?'':'s')+' · '+fmtBs(retirosTotal(L)));
  var tb=box.querySelector('table'); if(tb){ tb.classList.add('c22-rets'); tarjetas(tb); tb.rows[tb.rows.length-1].classList.add('c22-tot'); filRet(box, tb, L); }
}
/* 🔎 (31/12) Buscar y separar los retiros: filtra solo esta tabla, con lo que suman los que quedan a la vista. */
function filRet(box, tb, L){
  if(L.length<2){ porPartes(tb, S.limRet, 'limRet', S.angosto?8:20); return; }
  var R=[].slice.call(tb.tBodies[0].rows, 0, L.length), T=[['','Todos'],['F','Facturado'],['N','No facturado'],['S','Sin foto']], f=document.createElement('div'); f.className='c22-rf';
  var es=function(r, k){ return k==='F' ? r.tipo==='Facturado' : k==='N' ? r.tipo!=='Facturado' : k==='S' ? !compsArr(r.fotos).length : true; };
  f.innerHTML='<label class="c22-rb">'+ico('Search')+'<input type="search" placeholder="Buscar por persona, recibo o monto…" aria-label="Buscar un retiro" value="'+esc(S.rq||'')+'"></label><div class="c22-rt" role="group" aria-label="Qué retiros">'+T.map(function(x){ var n=L.filter(function(r){ return es(r, x[0]); }).length; return '<button type="button" data-t="'+x[0]+'">'+x[1]+' <b>'+n+'</b></button>'; }).join('')+'</div><div class="c22-rs" role="status"></div>';
  var w=tb.closest('.tw')||tb; w.parentNode.insertBefore(f, w); var i=f.querySelector('input'), hecho=0;
  var pon=function(){
    var q=normNombre(S.rq||'').trim(), ws=q ? q.split(/\s+/) : [], fil=!!(q || S.rt), n=0, m=0;
    L.forEach(function(r, k){
      var tx=normNombre([r.entrega, r.retira, (r.notas||[]).join(' '), r.obs, r.tipo, fmtFechaCorta(r.fecha), fmtBs(r.monto), String(r.monto)].join(' ')), va=es(r, S.rt||'') && ws.every(function(x){ return tx.indexOf(x)>=0; });
      R[k].classList.toggle('c22-nf', !va); if(va){ n++; m=r2(m+r.monto); }
    });
    [].forEach.call(f.querySelectorAll('[data-t]'), function(b){ b.setAttribute('aria-pressed', b.getAttribute('data-t')===(S.rt||'') ? 'true' : 'false'); });
    var s=f.querySelector('.c22-rs'); s.innerHTML=fil ? '<span><b>'+n+'</b> de '+L.length+' retiros · suman <b>'+fmtBs(m)+'</b></span><button type="button" class="c22-lim">'+ico('X')+'Limpiar</button>' : ''; s.hidden=!fil;
    if(fil){ s.querySelector('button').onclick=function(){ S.rq=S.rt=''; i.value=''; pon(); }; try{ if(plataActiva()) plataEnNodo(s); }catch(e){} }
    tb.classList.toggle('c22-fil', fil);
    if(!fil && !hecho){ hecho=1; porPartes(tb, S.limRet, 'limRet', S.angosto?8:20); }
    var mb=w.parentNode.querySelector('.c22-masb'); if(mb) mb.hidden=fil;
  };
  i.oninput=function(){ S.rq=i.value; pon(); }; i.onfocus=function(){ S.rf=1; }; i.onblur=function(){ if(i.isConnected) S.rf=0; };
  f.querySelector('.c22-rt').onclick=function(ev){ var b=ev.target.closest('button'); if(b){ S.rt=b.getAttribute('data-t'); pon(); } };
  pon(); if(S.rf && !document.querySelector('#modal.on')) try{ i.focus({ preventScroll:true }); i.setSelectionRange(i.value.length, i.value.length); }catch(e){}
}

/* ---------- 🪟 (31/12) las ventanas: lo que se abre al tocar un lote, una persona, una marca o un aviso ----------
   Solo miran: cada renglón abre la venta (`showContaModal`) o el retiro (`verRetiro`) de siempre, con «← Volver a la lista».
   Las cuentas son las de cada sección (`tjPosDatos`, `retDocDatos`, `totalPorMarca`), armadas al abrir. */
var PILA=[];
var MAR=[['heaven','Heaven','#029f91'],['suena','Sueña','#eaa11c'],['otros','Sin marca','#8293ae']];
function ren(t, s, m, at, ex){ return '<button type="button" class="c22-re" '+at+'><span><b>'+esc(t)+'</b>'+(s?'<small>'+esc(s)+'</small>':'')+(ex||'')+'</span>'+(m==null?'':'<strong>'+fmtBs(m)+'</strong>')+ico('ChevronRight')+'</button>'; }
var par=function(t, v, c){ return '<div class="c22-par'+(c?' '+c:'')+'"><span>'+t+'</span><b>'+v+'</b></div>'; };
var dv=function(p){ return 'data-v="'+esc(String(p.id))+'"'; };
function pagoRen(c, sinV){ var p=c.p; return ren(p.cliente||'—', [fmtFechaCorta(c.fecha), cuadreForma(c), p.nota?('nota '+p.nota):(p.oc?(ocEtiq(p.oc)||''):''), c.nota?('recibo '+c.nota):'', c.envio?'flete':'', sinV?'':(nombreCanonico(p.vendedor)||p.vendedor||'')].filter(Boolean).join(' · '), c.monto, dv(p)); }
var porF=function(a, b){ return a.fecha<b.fecha?1:a.fecha>b.fecha?-1:0; };
var VEN={
  lote:function(x){
    var g=tjPosDatos(cuadrePeriodo()).L.filter(function(q){ return q.pos+'|'+q.lote+'|'+q.posDe===x; })[0]; if(!g) return null;
    return { t:(g.pos||'POS sin leer')+(g.lote ? ' · lote '+g.lote : ''), h:par(g.n+' cobro'+(g.n===1?'':'s')+' con tarjeta', fmtBs(g.bs), 'c22-par-t')+
      '<p class="c22-wn">'+(g.lote ? 'El banco deposita este lote en un solo abono: tiene que ser este monto menos su comisión.' : 'Todavía no se leyó el voucher de estos cobros: no se sabe de qué lote son.')+(g.otro ? ' ⚠️ Hay cobros hechos en un POS que no es el de esa tienda.' : '')+'</p>'+
      '<div class="c22-wl">'+g.cobros.slice().sort(porF).map(function(c){ return pagoRen(c); }).join('')+'</div>' };
  },
  doc:function(n){
    var e=(retDocDatos()||{ filas:[] }).filas.filter(function(q){ return normNombre(q.nombre)===normNombre(n); })[0]; if(!e) return null;
    var P=efePareo(), L=retirosDe(cuadrePeriodo(), cuadreVendedor()).filter(function(r){ return normNombre(r.entrega)===normNombre(n); }).sort(porF), D2={ F:'con factura', R:'con remisión', X:'sin anotar' };
    return { t:'Documentos · '+e.nombre, h:par('De ventas con factura', fmtBs(e.F))+par('Retirado «Facturado»', fmtBs(e.fac))+par('De ventas con remisión', fmtBs(e.R))+par('Retirado «No facturado»', fmtBs(e.nofac))+(e.X>0.005 ? par('De ventas sin anotar', fmtBs(e.X), 'c22-par-o') : '')+
      (e.malBs>0.005 && !e.chofer ? '<p class="c22-wn c22-wn-m">⚠️ '+fmtBs(e.malBs)+' se retiraron con el tipo cambiado.</p>' : '')+
      L.map(function(r){ var o=retDocDeRetiro(r, P)||{ tapa:[], est:'' }, mal=o.est && o.est!=='ok';
        return '<section class="c22-wg'+(mal?' c22-wg-m':'')+'">'+ren('Recibo '+((r.notas||[]).join(', ')||'sin número'), fmtFechaCorta(r.fecha)+' · '+r.tipo+(compsArr(r.fotos).length?'':' · sin foto'), r.monto, 'data-r="'+esc(String(r.id))+'"', mal?'<em>⚠️ no coincide con sus ventas</em>':'')+
          '<div class="c22-wl">'+(o.tapa.length ? o.tapa.map(function(q){ return ren(q.c.p.cliente||'—', (q.d==='X' ? D2.X : D2[q.d]+(q.num ? ' '+q.num : ''))+' · cobrado el '+fmtFechaCorta(q.c.f||q.c.fecha), q.u, dv(q.c.p)); }).join('') : '<p class="c22-wn">Este retiro no tiene ventas detrás.</p>')+'</div></section>'; }).join('') };
  },
  marcas:function(){
    var pg=cuadrePagos(), M=totalPorMarca(pg), tot=0, n=0, h='';
    MAR.forEach(function(m){ var o=M[m[0]]; if(!o.n) return; tot=r2(tot+o.bs); n+=o.nv; var V={}; pg.forEach(function(c){ if((marcaDe(c.p.vendedor)||'otros')!==m[0]) return; var k=nombreCanonico(c.p.vendedor)||c.p.vendedor||'—', q=V[k]=V[k]||{ bs:0, n:0 }; q.bs=r2(q.bs+c.monto); q.n++; });
      h+='<section class="c22-wg" style="--mk:'+m[2]+'"><div class="c22-par c22-par-t"><span><i></i>'+m[1]+' · '+o.nv+' venta'+(o.nv===1?'':'s')+'</span><b>'+fmtBs(o.bs)+'</b></div><div class="c22-wl">'+Object.keys(V).sort(function(a, b){ return V[b].bs-V[a].bs; }).map(function(k){ return ren(k, V[k].n+' pago'+(V[k].n===1?'':'s'), V[k].bs, 'data-w="'+esc(k)+'"'); }).join('')+'</div></section>'; });
    return { t:'Ingresos por marca', h:h+par('Total que entró', fmtBs(tot), 'c22-par-t') };
  },
  vend:function(n){
    var L=cuadrePagos().filter(function(c){ return (nombreCanonico(c.p.vendedor)||c.p.vendedor||'—')===n; }).sort(porF), t=0; L.forEach(function(c){ t=r2(t+c.monto); });
    return { t:'Pagos · '+n, h:par(L.length+' pago'+(L.length===1?'':'s')+' en el período', fmtBs(t), 'c22-par-t')+'<div class="c22-wl">'+L.map(function(c){ return pagoRen(c, 1); }).join('')+'</div>' };
  },
  aviso:function(k){
    var L=(ALERTA_DET_TODO[k]||[]).map(function(d){ return typeof d==='string' ? { txt:d } : d||{}; }), a=[].filter.call(document.querySelectorAll('#cua-alertas .cua-av'), function(x){ return x.outerHTML.indexOf("'"+k+"'")>=0 || x.outerHTML.indexOf('"'+k+'"')>=0; })[0];
    return { t:'Los '+L.length+' casos', h:'<div class="c22-wl">'+L.map(function(d){ var i=String(d.txt||'').indexOf(' · '), T=i>0?d.txt.slice(0, i):d.txt, S2=i>0?d.txt.slice(i+3):''; return d.id ? ren(T, S2, null, 'data-v="'+esc(String(d.id))+'"') : d.ret ? ren(T, S2, null, 'data-r="'+esc(String(d.ret))+'"') : '<div class="c22-re c22-re-n"><span><b>'+esc(T)+'</b><small>'+esc(S2)+'</small></span></div>'; }).join('')+'</div>' };
  }
};
function ven(k, x, vuelve){
  var o=$('modal'); if(!(o && o.classList.contains('on') && $('modal-box').querySelector('.c22-wb')) && !vuelve) PILA=[];
  var w=VEN[k](x); if(!w){ toast('Eso ya cambió: mirá de nuevo el Cuadre','warn'); closeModal(); return; }
  if(!vuelve) PILA.push([k, x]); POR_COBRAR_VOLVER=null;
  openModal('<div class="modal-h c22-wh">'+(PILA.length>1 ? '<button type="button" class="c22-wv" aria-label="Volver">'+ico('ArrowLeft')+'</button>' : '')+'<div><small>Cuadre · '+esc(cuadrePeriodoTxt())+(cuadreVendedor() ? ' · '+esc(cuadreVendedor()) : '')+'</small><h3>'+esc(w.t)+'</h3></div><button class="modal-x" onclick="closeModal()" aria-label="Cerrar">✕</button></div><div class="modal-b c22-wb">'+w.h+'</div>');
  var b=$('modal-box'), v=b.querySelector('.c22-wv'); if(v) v.onclick=function(){ PILA.pop(); volver(); };
  b.querySelector('.c22-wb').onclick=function(ev){
    var e=ev.target.closest('[data-v],[data-r],[data-w]'); if(!e) return; var d=e.dataset;
    if(d.w!=null) ven('vend', d.w); else if(d.r!=null){ closeModal(); verRetiro(d.r); } else { POR_COBRAR_VOLVER={ origen:'c22', id:d.v }; showContaModal(d.v); }
  };
}
function volver(){ var u=PILA[PILA.length-1]; if(u) ven(u[0], u[1], 1); else closeModal(); }
var HACER={ 'cua-cierre':cierre, 'cx-tiempo':ingresos, 'cx-mano':manos, 'cua-retiros':retirado, 'cua-doc':docs, 'cua-tarjeta':pos, 'cua-alertas':avisos, 'cua-pendientes':deben, 'cua-detalle':detalle, 'cua-det-retiros':detRet };
/* Viste lo que todavía no está vestido. Cada `renderCuadre` (o quien repinte una sola caja) deja nodos nuevos sin la clase. */
function vestir(id){
  var e=$(id); if(!e) return;
  [].forEach.call(e.children, function(b){ if(!b.classList.contains('cua-box') || b._c22) return; b._c22=1; try{ HACER[id](b); }catch(x){ if(window.console) console.warn('c22 '+id, x); } });
  e.classList.add('c22-z'); if(S.vistas[S.firma+id]) e.classList.remove('c22-espera'); else if(OJO){ e.classList.add('c22-espera'); OJO.observe(e); }
}
/* Cada sección entra UNA vez por período (no en cada lectura de la planilla). */
var OJO=(window.IntersectionObserver && !quieto()) ? new IntersectionObserver(function(L){ L.forEach(function(x){ if(!x.isIntersecting) return; var e=x.target; OJO.unobserve(e); S.vistas[S.firma+e.id]=1; e.classList.remove('c22-espera'); e.classList.add('c22-ap'); setTimeout(function(){ e.classList.remove('c22-ap'); }, 1500); }); }, { rootMargin:'0px 0px -8% 0px' }) : null;
var MO=null;
function pintar(d){
  var p=pane(); if(!p) return; D=d||null;
  var pe=cuadrePeriodo(), f=pe.modo+pe.val+'|'+cuadreVendedor()+'|', nueva=S.firma!==f;
  S.angosto=p.clientWidth<=640; if(nueva){ S.firma=f; S.lim=S.angosto?14:40; S.limRet=S.angosto?8:20; S.limE=S.limD=6; }
  p.classList.add('c22');
  barra(p); quien(); bentoPintar();
  Object.keys(HACER).forEach(vestir);
  var b=$('c22-bento'); if(nueva && b && !quieto()){ b.classList.add('c22-entra'); clearTimeout(S.tE); S.tE=setTimeout(function(){ b.classList.remove('c22-entra'); }, 1600); }
  if(!MO && window.MutationObserver){ MO=new MutationObserver(function(L){ var ids={}; L.forEach(function(m){ ids[m.target.id]=1; }); Object.keys(ids).forEach(function(id){ if(!HACER[id]) return; vestir(id); try{ if(plataActiva()) plataEnNodo($(id)); }catch(e){} }); });
    Object.keys(HACER).forEach(function(id){ var e=$(id); if(e) MO.observe(e, { childList:true }); }); }
  navPintar(); D=null; if(nueva) saludo();
}
/* ✨ Al abrir un período las ilustraciones se mecen solas unos segundos; en cuanto se mueve el puntero, mandan ellas. */
function saludo(){
  if(quieto() || navigator.webdriver && !window.C22_SALUDO) return; clearInterval(S.tS); var t0=Date.now(), fin=function(){ clearInterval(S.tS); S.tS=0; }, b=$('c22-bento');
  if(b && !b._sal){ b._sal=1; b.addEventListener('pointermove', fin); }
  S.tS=setInterval(function(){ var t=(Date.now()-t0)/1000; if(t>5.6 || document.hidden){ fin(); profA(0, 0); return; } var k=Math.sin(Math.PI*t/5.6); profA(Math.sin(t*2.1)*.75*k, Math.cos(t*1.7)*.5*k); }, 60);
}
/* La barra de filtros: los mismos campos y botones, con su dibujo. */
function barra(p){
  var f=p.querySelector('.filters'); if(!f || f._c22) return; f._c22=1; f.classList.add('c22-bar');
  var V={ copiarCuadre:['ScrollText','Copiar'], exportCuadre:['FileSpreadsheet','Excel'], abrirRetiros:['Wallet','Retiro<i class="c22-l"> de efectivo</i>'] };
  [].forEach.call(f.querySelectorAll('button[onclick]'), function(b){ var k=(b.getAttribute('onclick').match(/^\w+/)||[])[0]; if(V[k]){ b.innerHTML=ico(V[k][0])+'<span>'+V[k][1]+'</span>'; b.classList.add('c22-a', 'c22-a-'+k); b.setAttribute('aria-label', V[k][1].replace(/<[^>]+>/g, '')); } });
  var q=$('cua-vendedor'); if(q) q.closest('.field').classList.add('c22-quien');
  var o=$('cua-resumen-btn'); if(o){ var w=o.parentNode; f.appendChild(w); w.removeAttribute('style'); w.className='c22-oc'; }
}
/* 👤 (29/12, dueño: «falta el mensaje de qué seleccionar donde dice todos o vendedor») La etiqueta va a la vista, y con alguien elegido el cuadro se prende. */
function quien(){
  var q=$('cua-vendedor'), f=q && q.closest('.c22-quien'); if(!f) return;
  var l=f.querySelector('.lb'); f.classList.toggle('c22-uno', !!q.value);
  if(l){ l.innerHTML='<svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><circle cx="12" cy="8" r="4"/><path d="M4.5 20c.8-3.6 3.7-5.6 7.5-5.6s6.700 2 7.500 5.600"/></svg><span>'+(q.value ? 'Vendedor' : 'Elegir vendedor')+'</span>'; l.setAttribute('for','cua-vendedor'); }
}
/* Al esconder o mostrar el resumen cambia lo que hay para saltar. */
document.addEventListener('click', function(ev){ if(ev.target.closest && ev.target.closest('#cua-resumen-btn')) setTimeout(navPintar, 0); });
window.C22={ pintar:pintar, ir:ir, estado:S, ven:ven, volver:volver };
})();
