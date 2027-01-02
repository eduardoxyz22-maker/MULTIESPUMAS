/* 📋✨ MIS PEDIDOS con el diseño 25 de Jarvis (30/12). Solo presentación: lo que falta hacer es `misHacerDatos`, el día es `misAnilloDatos`, la comisión es
   `misComisionDatos`, la meta es `metaDiaDatos` y cada botón es el de siempre (pedidos.html). Acá no se calcula plata ni se guarda ningún pedido.
   Los campos y cajas que ya existían (buscador, filtros, Kommo, avisos de mañana, respuestas del bot, efectivo) se MUDAN, no se copian: `apagar()` los
   devuelve a su lugar. Al cambiarlo, subir `M25_V`. `tests/test_mis25.js`. */
(function(){
'use strict';
if(window.M25) return;
var ICO={"AlarmClock": "<circle cx=\"12\" cy=\"13\" r=\"8\"/><path d=\"M12 9v4l2 2\"/><path d=\"M5 3 2 6\"/><path d=\"m22 6-3-3\"/><path d=\"M6.38 18.7 4 21\"/><path d=\"M17.64 18.67 20 21\"/>", "Archive": "<rect width=\"20\" height=\"5\" x=\"2\" y=\"3\" rx=\"1\"/><path d=\"M4 8v11a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8\"/><path d=\"M10 12h4\"/>", "ArrowDown": "<path d=\"M12 5v14\"/><path d=\"m19 12-7 7-7-7\"/>", "ArrowLeft": "<path d=\"m12 19-7-7 7-7\"/><path d=\"M19 12H5\"/>", "ArrowRight": "<path d=\"M5 12h14\"/><path d=\"m12 5 7 7-7 7\"/>", "ArrowUp": "<path d=\"m5 12 7-7 7 7\"/><path d=\"M12 19V5\"/>", "ArrowUpRight": "<path d=\"M7 7h10v10\"/><path d=\"M7 17 17 7\"/>", "Award": "<path d=\"m15.477 12.89 1.515 8.526a.5.5 0 0 1-.81.47l-3.58-2.687a1 1 0 0 0-1.197 0l-3.586 2.686a.5.5 0 0 1-.81-.469l1.514-8.526\"/><circle cx=\"12\" cy=\"8\" r=\"6\"/>", "Banknote": "<rect width=\"20\" height=\"12\" x=\"2\" y=\"6\" rx=\"2\"/><circle cx=\"12\" cy=\"12\" r=\"2\"/><path d=\"M6 12h.01M18 12h.01\"/>", "BanknoteArrowDown": "<path d=\"M12 18H4a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5\"/><path d=\"m16 19 3 3 3-3\"/><path d=\"M18 12h.01\"/><path d=\"M19 16v6\"/><path d=\"M6 12h.01\"/><circle cx=\"12\" cy=\"12\" r=\"2\"/>", "BellRing": "<path d=\"M10.268 21a2 2 0 0 0 3.464 0\"/><path d=\"M22 8c0-2.3-.8-4.3-2-6\"/><path d=\"M3.262 15.326A1 1 0 0 0 4 17h16a1 1 0 0 0 .74-1.673C19.41 13.956 18 12.499 18 8A6 6 0 0 0 6 8c0 4.499-1.411 5.956-2.738 7.326\"/><path d=\"M4 2C2.8 3.7 2 5.7 2 8\"/>", "Bot": "<path d=\"M12 8V4H8\"/><rect width=\"16\" height=\"12\" x=\"4\" y=\"8\" rx=\"2\"/><path d=\"M2 14h2\"/><path d=\"M20 14h2\"/><path d=\"M15 13v2\"/><path d=\"M9 13v2\"/>", "CalendarArrowUp": "<path d=\"m14 18 4-4 4 4\"/><path d=\"M16 2v4\"/><path d=\"M18 22v-8\"/><path d=\"M21 11.343V6a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h9\"/><path d=\"M3 10h18\"/><path d=\"M8 2v4\"/>", "CalendarClock": "<path d=\"M16 14v2.2l1.6 1\"/><path d=\"M16 2v4\"/><path d=\"M21 7.5V6a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h3.5\"/><path d=\"M3 10h5\"/><path d=\"M8 2v4\"/><circle cx=\"16\" cy=\"16\" r=\"6\"/>", "CalendarDays": "<path d=\"M8 2v4\"/><path d=\"M16 2v4\"/><rect width=\"18\" height=\"18\" x=\"3\" y=\"4\" rx=\"2\"/><path d=\"M3 10h18\"/><path d=\"M8 14h.01\"/><path d=\"M12 14h.01\"/><path d=\"M16 14h.01\"/><path d=\"M8 18h.01\"/><path d=\"M12 18h.01\"/><path d=\"M16 18h.01\"/>", "Camera": "<path d=\"M13.997 4a2 2 0 0 1 1.76 1.05l.486.9A2 2 0 0 0 18.003 7H20a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V9a2 2 0 0 1 2-2h1.997a2 2 0 0 0 1.759-1.048l.489-.904A2 2 0 0 1 10.004 4z\"/><circle cx=\"12\" cy=\"13\" r=\"3\"/>", "ChartNoAxesCombined": "<path d=\"M12 16v5\"/><path d=\"M16 14v7\"/><path d=\"M20 10v11\"/><path d=\"m22 3-8.646 8.646a.5.5 0 0 1-.708 0L9.354 8.354a.5.5 0 0 0-.707 0L2 15\"/><path d=\"M4 18v3\"/><path d=\"M8 14v7\"/>", "Check": "<path d=\"M20 6 9 17l-5-5\"/>", "CheckCheck": "<path d=\"M18 6 7 17l-5-5\"/><path d=\"m22 10-7.5 7.5L13 16\"/>", "ChevronDown": "<path d=\"m6 9 6 6 6-6\"/>", "ChevronRight": "<path d=\"m9 18 6-6-6-6\"/>", "ChevronsDown": "<path d=\"m7 6 5 5 5-5\"/><path d=\"m7 13 5 5 5-5\"/>", "ChevronsUp": "<path d=\"m17 11-5-5-5 5\"/><path d=\"m17 18-5-5-5 5\"/>", "CircleAlert": "<circle cx=\"12\" cy=\"12\" r=\"10\"/><line x1=\"12\" x2=\"12\" y1=\"8\" y2=\"12\"/><line x1=\"12\" x2=\"12.01\" y1=\"16\" y2=\"16\"/>", "CircleCheck": "<circle cx=\"12\" cy=\"12\" r=\"10\"/><path d=\"m9 12 2 2 4-4\"/>", "CircleCheckBig": "<path d=\"M21.801 10A10 10 0 1 1 17 3.335\"/><path d=\"m9 11 3 3L22 4\"/>", "CircleHelp": "<circle cx=\"12\" cy=\"12\" r=\"10\"/><path d=\"M9.09 9a3 3 0 0 1 5.83 1c0 2-3 3-3 3\"/><path d=\"M12 17h.01\"/>", "Eye": "<path d=\"M2.062 12.348a1 1 0 0 1 0-.696 10.75 10.75 0 0 1 19.876 0 1 1 0 0 1 0 .696 10.75 10.75 0 0 1-19.876 0\"/><circle cx=\"12\" cy=\"12\" r=\"3\"/>", "EyeOff": "<path d=\"M10.733 5.076a10.744 10.744 0 0 1 11.205 6.575 1 1 0 0 1 0 .696 10.747 10.747 0 0 1-1.444 2.49\"/><path d=\"M14.084 14.158a3 3 0 0 1-4.242-4.242\"/><path d=\"M17.479 17.499a10.75 10.75 0 0 1-15.417-5.151 1 1 0 0 1 0-.696 10.75 10.75 0 0 1 4.446-5.143\"/><path d=\"m2 2 20 20\"/>", "Factory": "<path d=\"M12 16h.01\"/><path d=\"M16 16h.01\"/><path d=\"M3 19a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V8.5a.5.5 0 0 0-.769-.422l-4.462 2.844A.5.5 0 0 1 15 10.5v-2a.5.5 0 0 0-.769-.422L9.77 10.922A.5.5 0 0 1 9 10.5V5a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2z\"/><path d=\"M8 16h.01\"/>", "FileText": "<path d=\"M6 22a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h8a2.4 2.4 0 0 1 1.704.706l3.588 3.588A2.4 2.4 0 0 1 20 8v12a2 2 0 0 1-2 2z\"/><path d=\"M14 2v5a1 1 0 0 0 1 1h5\"/><path d=\"M10 9H8\"/><path d=\"M16 13H8\"/><path d=\"M16 17H8\"/>", "HandCoins": "<path d=\"M11 15h2a2 2 0 1 0 0-4h-3c-.6 0-1.1.2-1.4.6L3 17\"/><path d=\"m7 21 1.6-1.4c.3-.4.8-.6 1.4-.6h4c1.1 0 2.1-.4 2.8-1.2l4.6-4.4a2 2 0 0 0-2.75-2.91l-4.2 3.9\"/><path d=\"m2 16 6 6\"/><circle cx=\"16\" cy=\"9\" r=\"2.9\"/><circle cx=\"6\" cy=\"5\" r=\"3\"/>", "Hourglass": "<path d=\"M5 22h14\"/><path d=\"M5 2h14\"/><path d=\"M17 22v-4.172a2 2 0 0 0-.586-1.414L12 12l-4.414 4.414A2 2 0 0 0 7 17.828V22\"/><path d=\"M7 2v4.172a2 2 0 0 0 .586 1.414L12 12l4.414-4.414A2 2 0 0 0 17 6.172V2\"/>", "Inbox": "<polyline points=\"22 12 16 12 14 15 10 15 8 12 2 12\"/><path d=\"M5.45 5.11 2 12v6a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-6l-3.45-6.89A2 2 0 0 0 16.76 4H7.24a2 2 0 0 0-1.79 1.11z\"/>", "Layers": "<path d=\"M12.83 2.18a2 2 0 0 0-1.66 0L2.6 6.08a1 1 0 0 0 0 1.83l8.58 3.91a2 2 0 0 0 1.66 0l8.58-3.9a1 1 0 0 0 0-1.83z\"/><path d=\"M2 12a1 1 0 0 0 .58.91l8.6 3.91a2 2 0 0 0 1.65 0l8.58-3.9A1 1 0 0 0 22 12\"/><path d=\"M2 17a1 1 0 0 0 .58.91l8.6 3.91a2 2 0 0 0 1.65 0l8.58-3.9A1 1 0 0 0 22 17\"/>", "LayoutGrid": "<rect width=\"7\" height=\"7\" x=\"3\" y=\"3\" rx=\"1\"/><rect width=\"7\" height=\"7\" x=\"14\" y=\"3\" rx=\"1\"/><rect width=\"7\" height=\"7\" x=\"14\" y=\"14\" rx=\"1\"/><rect width=\"7\" height=\"7\" x=\"3\" y=\"14\" rx=\"1\"/>", "List": "<path d=\"M3 5h.01\"/><path d=\"M3 12h.01\"/><path d=\"M3 19h.01\"/><path d=\"M8 5h13\"/><path d=\"M8 12h13\"/><path d=\"M8 19h13\"/>", "ListChecks": "<path d=\"M13 5h8\"/><path d=\"M13 12h8\"/><path d=\"M13 19h8\"/><path d=\"m3 17 2 2 4-4\"/><path d=\"m3 7 2 2 4-4\"/>", "MapPin": "<path d=\"M20 10c0 4.993-5.539 10.193-7.399 11.799a1 1 0 0 1-1.202 0C9.539 20.193 4 14.993 4 10a8 8 0 0 1 16 0\"/><circle cx=\"12\" cy=\"10\" r=\"3\"/>", "MapPinned": "<path d=\"M18 8c0 3.613-3.869 7.429-5.393 8.795a1 1 0 0 1-1.214 0C9.87 15.429 6 11.613 6 8a6 6 0 0 1 12 0\"/><circle cx=\"12\" cy=\"8\" r=\"2\"/><path d=\"M8.714 14h-3.71a1 1 0 0 0-.948.683l-2.004 6A1 1 0 0 0 3 22h18a1 1 0 0 0 .948-1.316l-2-6a1 1 0 0 0-.949-.684h-3.712\"/>", "Medal": "<path d=\"M7.21 15 2.66 7.14a2 2 0 0 1 .13-2.2L4.4 2.8A2 2 0 0 1 6 2h12a2 2 0 0 1 1.6.8l1.6 2.14a2 2 0 0 1 .14 2.2L16.79 15\"/><path d=\"M11 12 5.12 2.2\"/><path d=\"m13 12 5.88-9.8\"/><path d=\"M8 7h8\"/><circle cx=\"12\" cy=\"17\" r=\"5\"/><path d=\"M12 18v-2h-.5\"/>", "Megaphone": "<path d=\"M11 6a13 13 0 0 0 8.4-2.8A1 1 0 0 1 21 4v12a1 1 0 0 1-1.6.8A13 13 0 0 0 11 14H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2z\"/><path d=\"M6 14a12 12 0 0 0 2.4 7.2 2 2 0 0 0 3.2-2.4A8 8 0 0 1 10 14\"/><path d=\"M8 6v8\"/>", "MessageCircle": "<path d=\"M2.992 16.342a2 2 0 0 1 .094 1.167l-1.065 3.29a1 1 0 0 0 1.236 1.168l3.413-.998a2 2 0 0 1 1.099.092 10 10 0 1 0-4.777-4.719\"/>", "Moon": "<path d=\"M20.985 12.486a9 9 0 1 1-9.473-9.472c.405-.022.617.46.402.803a6 6 0 0 0 8.268 8.268c.344-.215.825-.004.803.401\"/>", "PackageCheck": "<path d=\"M12 22V12\"/><path d=\"m16 17 2 2 4-4\"/><path d=\"M21 11.127V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.729l7 4a2 2 0 0 0 2 .001l1.32-.753\"/><path d=\"M3.29 7 12 12l8.71-5\"/><path d=\"m7.5 4.27 8.997 5.148\"/>", "PackageOpen": "<path d=\"M12 22v-9\"/><path d=\"M15.17 2.21a1.67 1.67 0 0 1 1.63 0L21 4.57a1.93 1.93 0 0 1 0 3.36L8.82 14.79a1.655 1.655 0 0 1-1.64 0L3 12.43a1.93 1.93 0 0 1 0-3.36z\"/><path d=\"M20 13v3.87a2.06 2.06 0 0 1-1.11 1.83l-6 3.08a1.93 1.93 0 0 1-1.78 0l-6-3.08A2.06 2.06 0 0 1 4 16.87V13\"/><path d=\"M21 12.43a1.93 1.93 0 0 0 0-3.36L8.83 2.2a1.64 1.64 0 0 0-1.63 0L3 4.57a1.93 1.93 0 0 0 0 3.36l12.18 6.86a1.636 1.636 0 0 0 1.63 0z\"/>", "Pencil": "<path d=\"M21.174 6.812a1 1 0 0 0-3.986-3.987L3.842 16.174a2 2 0 0 0-.5.83l-1.321 4.352a.5.5 0 0 0 .623.622l4.353-1.32a2 2 0 0 0 .83-.497z\"/><path d=\"m15 5 4 4\"/>", "Phone": "<path d=\"M13.832 16.568a1 1 0 0 0 1.213-.303l.355-.465A2 2 0 0 1 17 15h3a2 2 0 0 1 2 2v3a2 2 0 0 1-2 2A18 18 0 0 1 2 4a2 2 0 0 1 2-2h3a2 2 0 0 1 2 2v3a2 2 0 0 1-.8 1.6l-.468.351a1 1 0 0 0-.292 1.233 14 14 0 0 0 6.392 6.384\"/>", "PhoneCall": "<path d=\"M13 2a9 9 0 0 1 9 9\"/><path d=\"M13 6a5 5 0 0 1 5 5\"/><path d=\"M13.832 16.568a1 1 0 0 0 1.213-.303l.355-.465A2 2 0 0 1 17 15h3a2 2 0 0 1 2 2v3a2 2 0 0 1-2 2A18 18 0 0 1 2 4a2 2 0 0 1 2-2h3a2 2 0 0 1 2 2v3a2 2 0 0 1-.8 1.6l-.468.351a1 1 0 0 0-.292 1.233 14 14 0 0 0 6.392 6.384\"/>", "Plus": "<path d=\"M5 12h14\"/><path d=\"M12 5v14\"/>", "ReceiptText": "<path d=\"M13 16H8\"/><path d=\"M14 8H8\"/><path d=\"M16 12H8\"/><path d=\"M4 3a1 1 0 0 1 1-1 1.3 1.3 0 0 1 .7.2l.933.6a1.3 1.3 0 0 0 1.4 0l.934-.6a1.3 1.3 0 0 1 1.4 0l.933.6a1.3 1.3 0 0 0 1.4 0l.933-.6a1.3 1.3 0 0 1 1.4 0l.934.6a1.3 1.3 0 0 0 1.4 0l.933-.6A1.3 1.3 0 0 1 19 2a1 1 0 0 1 1 1v18a1 1 0 0 1-1 1 1.3 1.3 0 0 1-.7-.2l-.933-.6a1.3 1.3 0 0 0-1.4 0l-.934.6a1.3 1.3 0 0 1-1.4 0l-.933-.6a1.3 1.3 0 0 0-1.4 0l-.933.6a1.3 1.3 0 0 1-1.4 0l-.934-.6a1.3 1.3 0 0 0-1.4 0l-.933.6a1.3 1.3 0 0 1-.7.2 1 1 0 0 1-1-1z\"/>", "RefreshCw": "<path d=\"M3 12a9 9 0 0 1 9-9 9.75 9.75 0 0 1 6.74 2.74L21 8\"/><path d=\"M21 3v5h-5\"/><path d=\"M21 12a9 9 0 0 1-9 9 9.75 9.75 0 0 1-6.74-2.74L3 16\"/><path d=\"M8 16H3v5\"/>", "Scale": "<path d=\"M12 3v18\"/><path d=\"m19 8 3 8a5 5 0 0 1-6 0zV7\"/><path d=\"M3 7h1a17 17 0 0 0 8-2 17 17 0 0 0 8 2h1\"/><path d=\"m5 8 3 8a5 5 0 0 1-6 0zV7\"/><path d=\"M7 21h10\"/>", "SlidersHorizontal": "<path d=\"M10 5H3\"/><path d=\"M12 19H3\"/><path d=\"M14 3v4\"/><path d=\"M16 17v4\"/><path d=\"M21 12h-9\"/><path d=\"M21 19h-5\"/><path d=\"M21 5h-7\"/><path d=\"M8 10v4\"/><path d=\"M8 12H3\"/>", "Store": "<path d=\"M15 21v-5a1 1 0 0 0-1-1h-4a1 1 0 0 0-1 1v5\"/><path d=\"M17.774 10.31a1.12 1.12 0 0 0-1.549 0 2.5 2.5 0 0 1-3.451 0 1.12 1.12 0 0 0-1.548 0 2.5 2.5 0 0 1-3.452 0 1.12 1.12 0 0 0-1.549 0 2.5 2.5 0 0 1-3.77-3.248l2.889-4.184A2 2 0 0 1 7 2h10a2 2 0 0 1 1.653.873l2.895 4.192a2.5 2.5 0 0 1-3.774 3.244\"/><path d=\"M4 10.95V19a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-8.05\"/>", "Sun": "<circle cx=\"12\" cy=\"12\" r=\"4\"/><path d=\"M12 2v2\"/><path d=\"M12 20v2\"/><path d=\"m4.93 4.93 1.41 1.41\"/><path d=\"m17.66 17.66 1.41 1.41\"/><path d=\"M2 12h2\"/><path d=\"M20 12h2\"/><path d=\"m6.34 17.66-1.41 1.41\"/><path d=\"m19.07 4.93-1.41 1.41\"/>", "Sunset": "<path d=\"M12 10V2\"/><path d=\"m4.93 10.93 1.41 1.41\"/><path d=\"M2 18h2\"/><path d=\"M20 18h2\"/><path d=\"m19.07 10.93-1.41 1.41\"/><path d=\"M22 22H2\"/><path d=\"m16 6-4 4-4-4\"/><path d=\"M16 18a4 4 0 0 0-8 0\"/>", "Target": "<circle cx=\"12\" cy=\"12\" r=\"10\"/><circle cx=\"12\" cy=\"12\" r=\"6\"/><circle cx=\"12\" cy=\"12\" r=\"2\"/>", "TriangleAlert": "<path d=\"m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3\"/><path d=\"M12 9v4\"/><path d=\"M12 17h.01\"/>", "Trophy": "<path d=\"M10 14.66v1.626a2 2 0 0 1-.976 1.696A5 5 0 0 0 7 21.978\"/><path d=\"M14 14.66v1.626a2 2 0 0 0 .976 1.696A5 5 0 0 1 17 21.978\"/><path d=\"M18 9h1.5a1 1 0 0 0 0-5H18\"/><path d=\"M4 22h16\"/><path d=\"M6 9a6 6 0 0 0 12 0V3a1 1 0 0 0-1-1H7a1 1 0 0 0-1 1z\"/><path d=\"M6 9H4.5a1 1 0 0 1 0-5H6\"/>", "Truck": "<path d=\"M14 18V6a2 2 0 0 0-2-2H4a2 2 0 0 0-2 2v11a1 1 0 0 0 1 1h2\"/><path d=\"M15 18H9\"/><path d=\"M19 18h2a1 1 0 0 0 1-1v-3.65a1 1 0 0 0-.22-.624l-3.48-4.35A1 1 0 0 0 17.52 8H14\"/><circle cx=\"17\" cy=\"18\" r=\"2\"/><circle cx=\"7\" cy=\"18\" r=\"2\"/>", "UserRound": "<circle cx=\"12\" cy=\"8\" r=\"5\"/><path d=\"M20 21a8 8 0 0 0-16 0\"/>", "Wallet": "<path d=\"M19 7V4a1 1 0 0 0-1-1H5a2 2 0 0 0 0 4h15a1 1 0 0 1 1 1v4h-3a2 2 0 0 0 0 4h3a1 1 0 0 0 1-1v-2a1 1 0 0 0-1-1\"/><path d=\"M3 5v14a2 2 0 0 0 2 2h15a1 1 0 0 0 1-1v-4\"/>"};
function epoca(){ return document.documentElement.classList.contains('tema-navidad') ? '' : '_enero'; }   // 💙 fuera de diciembre, Bloki sin lo de Navidad
var ARTE='mis25/arte/', VS='?v='+(typeof M25_V==='string' ? M25_V : '');
var $=function(id){ return document.getElementById(id); };
var ico=function(n){ return '<svg class="m25-i" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.95" stroke-linecap="round" stroke-linejoin="round">'+(ICO[n]||'')+'</svg>'; };
var sinIco=function(t){ return String(t==null?'':t).replace(/^[^0-9A-Za-zÁÉÍÓÚÑáéíóúñ¿¡«(]+/,''); };
var cap=function(t){ return String(t).replace(/^./,function(c){ return c.toUpperCase(); }); };
var sin0=function(t){ return String(t).replace(/,00(?!\d)/g,''); };   // «Bs 3.700,00» → «Bs 3.700»; los centavos de verdad quedan
var bs=function(n, dec){ var t=dec ? sin0(fmtBs(n)) : String(fmtBs0(n)), m=/^(-?\s*)Bs\s*(.*)$/.exec(t); return '<span class="m25-bs">'+(m ? (esc(m[1])+'<small>Bs</small> '+esc(m[2])) : esc(t))+'</span>'; };
var arriba=function(n){ return bs(Math.ceil((Number(n)||0)-1e-9)); };
var mesN=function(ym){ return mesNombre(ym).replace(/ de \d{4}$/,''); };
var cuantos=function(n, uno, mas){ return n+' '+(n===1 ? uno : (mas||uno+'s')); };
var iid=function(p){ return esc(String(p.id).replace(/'/g,'')); };
var ls=function(k, v){ try{ if(v===undefined) return localStorage.getItem(k); localStorage.setItem(k, v); }catch(e){} return null; };
var poner=function(id, h){ var el=$(id); if(!el || el._h===h) return false; var f=document.activeElement, k=f && el.contains(f) ? f.getAttribute('data-f') : ''; el.innerHTML=h; el._h=h;
  if(k){ var n=[].filter.call(el.querySelectorAll('[data-f]'), function(x){ return x.getAttribute('data-f')===k; })[0]; if(n) n.focus({ preventScroll:true }); } return true; };
var S={ v:'', ent:'', okab:false, fil:false, pleg:false, masf:false, tope:{}, abre:{}, clave:'', L:[] };
var modo=function(){ return ls('me_mis25_modo')==='lista' ? 'lista' : 'fichas'; };

/* «Con saldo»: un filtro más, con la regla de siempre (lo que se cobra y no está pagado) */
if(!MIS_DEFS.some(function(d){ return d.k==='saldo'; })) MIS_DEFS.splice(MIS_DEFS.length-1, 0, { k:'saldo', lbl:'💵 Con saldo', soloSiHay:true, test:function(p){ return !esFilaSistema(p) && !noSeCobra(p) && !p.pagado && (Number(p.saldo)||0)>0.005; } });
var FIL={ todos:['Todos','Layers'], hoy:['Hoy','CalendarDays'], manana:['Mañana','CalendarArrowUp'], pend:['No entregados','PackageOpen'], atras:['Atrasados','AlarmClock'], saldo:['Con saldo','BanknoteArrowDown'],
  ent:['Entregados','PackageCheck'], tienda:['Ventas de tienda','Store'], avisa:['Avisa cuándo','PhoneCall'] };
var FIL_ORD=['todos','hoy','manana','pend','atras','saldo','ent','tienda','avisa'];
/* el emoji que ya trae cada tarea → su ícono; si no hay, queda el emoji */
var TI={ '💬':'MessageCircle','⚖️':'Scale','📅':'CalendarClock','🛑':'TriangleAlert','💵':'HandCoins','📥':'Inbox','📣':'Megaphone','🗂️':'Archive','🟠':'PackageOpen','⏰':'AlarmClock','🔔':'BellRing','🧾':'ReceiptText',
  '🚚':'Truck','📍':'MapPin','🗓️':'CalendarDays','📞':'PhoneCall','✅':'CircleCheckBig','📎':'FileText','🛰️':'MapPinned','🚌':'Truck','🏪':'Store','📸':'Camera','🚶':'UserRound' };
var CK={ fac:['ReceiptText','#5662cd'], av:['Megaphone','#ba5701'], ub:['MapPin','#d0304e'], ko:['Inbox','#1f6cd4'], ef:['Banknote','#00845c'] };

/* ---------- la estructura: se arma una vez y los campos de siempre se mudan adentro ---------- */
var MUDA=[], armado=false;
function mudar(id, dest, antes){ var el=$(id); if(!el || !dest) return; var c=document.createComment('m25:'+id); el.parentNode.insertBefore(c, el); MUDA.push([el, c]); dest.insertBefore(el, antes||null); }
function armar(){
  if(armado) return true;
  var card=($('mis-vendedor')||{ closest:function(){ return null; } }).closest('.card'); if(!card) return false;
  var d=document.createElement('div'); d.id='m25';
  d.innerHTML='<header class="m25-cab" id="m25-cab"></header>'+
    '<div id="m25-res"><nav class="m25-saltos" id="m25-saltos" aria-label="Ir a"></nav>'+
      '<div class="m25-dos"><div id="m25-izq"><section class="m25-s" id="m25-tar" aria-label="Tu panel al día y para hacer"></section><div id="m25-hue"></div><section id="m25-bot" hidden></section><div id="m25-hue2"></div></div>'+
        '<section class="m25-s" id="m25-dia" aria-label="Tu día"></section></div>'+
      '<div class="m25-dos m25-plata" id="m25-plata"><section class="m25-s" id="m25-com" aria-label="Tu comisión"></section><section class="m25-s" id="m25-pre" aria-label="Tu presupuesto y lo de hoy"></section></div>'+
      '<div id="m25-rap"></div></div>';
  var c=document.createElement('div'); c.id='m25-dock';
  c.innerHTML='<div class="m25-dh"><h3 id="m25-tit" tabindex="-1">Pedidos <span id="m25-n"></span></h3><span id="m25-bus"></span>'+
    '<div class="m25-modos" role="group" aria-label="Cómo ver los pedidos"><button type="button" data-m="lista" onclick="M25.modo(\'lista\')" title="Ver en lista">'+ico('List')+'<span>Lista</span></button><button type="button" data-m="fichas" onclick="M25.modo(\'fichas\')" title="Ver en fichas">'+ico('LayoutGrid')+'<span>Fichas</span></button></div>'+
    '<button type="button" class="m25-sube" onclick="M25.subir()" aria-label="Volver arriba" title="Volver arriba">'+ico('ArrowUp')+'</button></div>';
  var fil=card.querySelector('.filters'), arr=$('mis-arriba'), info=$('mis-q-info'); if(!fil || !info) return false;
  card.insertBefore(d, fil); d.insertBefore(document.createComment('m25'), d.firstChild);
  fil.id=fil.id||'mis-campos'; mudar(fil.id, d, $('m25-res'));
  mudar('mis-estado', d, $('m25-res')); mudar('mis-cola', d, $('m25-res'));
  ['mis-top','nx-m1','wa-resp-mis'].forEach(function(k){ mudar(k, $('m25-hue')); }); mudar('mis-borradores', $('m25-hue2'));
  info.parentNode.insertBefore(c, info); mudar('mis-busca', $('m25-bus')); mudar('mis-chips', c);
  var q=$('mis-q'); if(q){ q.setAttribute('data-ph', q.placeholder); q.placeholder=innerWidth<700 ? 'Cliente, OC, nota, producto…' : 'Buscar por cliente, OC, nota, celular, zona o producto'; q.setAttribute('aria-label','Buscar en mis pedidos'); }
  card.classList.add('m25-on'); armado=true; return true;
}
function apagar(){
  if(!armado) return; armado=false; S.clave=''; S.ent='';
  MUDA.reverse().forEach(function(x){ if(x[1].parentNode){ x[1].parentNode.insertBefore(x[0], x[1]); x[1].remove(); } }); MUDA=[];
  [].forEach.call(document.querySelectorAll('#m25,#m25-dock'), function(e){ e.remove(); });
  var q=$('mis-q'); if(q && q.getAttribute('data-ph')) q.placeholder=q.getAttribute('data-ph');
  var c=document.querySelector('#view-mis .m25-on'); if(c) c.classList.remove('m25-on','m25-fil','m25-pleg'); document.body.classList.remove('m25-tapa');
  var t=$('mis-top'); if(t) t._h=null; var l=$('mis-lista'); if(l){ l._h=null; l.className=''; } var ch=$('mis-chips'); if(ch) ch._h=null;
}

/* ---------- la banda de arriba ---------- */
function cabeza(v){
  var ini=v.split(/\s+/).filter(Boolean).slice(0,2).map(function(x){ return x[0]; }).join('').toUpperCase(), cot=$('mis-cot-wrap'), tapa=document.body.classList.contains('m25-tapa');
  var nc=cot && cot.style.display!=='none' ? (($('mis-cot-btn')||{}).textContent||'').replace(/\D/g,'') : null;
  poner('m25-cab', '<div class="m25-id"><h2>Mis pedidos</h2><button type="button" class="m25-yo" data-f="yo" aria-expanded="'+S.fil+'" aria-controls="'+esc((document.querySelector('#m25 .filters')||{}).id||'')+'" onclick="M25.campos()" title="Cambiar el nombre, actualizar y las claves"><span class="m25-av" aria-hidden="true">'+esc(ini)+'</span><b>'+esc(v)+'</b>'+ico('ChevronDown')+'</button></div>'+
    '<div class="m25-ht">'+(UNLOCKED ? '<button type="button" class="m25-g" data-f="todos" onclick="toggleMisTodos()" title="Los pedidos de todo el equipo">'+ico('Layers')+'<span>Ver todos</span></button>' : '')+
      ($('m25-com') && !$('m25-com').hidden ? '<button type="button" class="m25-g m25-g-com" data-f="com" onclick="misIrA(\'m25-com\')">'+ico('Award')+'<span>Mi comisión</span></button>' : '')+
      (nc!==null ? '<button type="button" class="m25-g" data-f="cot" onclick="cotMisAbrir()" aria-label="Mis cotizaciones">'+ico('FileText')+'<span>Mis cotizaciones</span>'+(nc?'<i>'+esc(nc)+'</i>':'')+'</button>' : '')+
      '<button type="button" class="m25-g m25-q" data-f="act" onclick="refreshMis()" aria-label="Actualizar" title="Actualizar">'+ico('RefreshCw')+'</button>'+
      '<button type="button" class="m25-g m25-q" data-f="ojo" onclick="M25.tapar()" aria-pressed="'+tapa+'" aria-label="'+(tapa?'Mostrar':'Ocultar')+' los montos" title="'+(tapa?'Mostrar':'Ocultar')+' los montos">'+ico(tapa?'EyeOff':'Eye')+'</button>'+
      '<button type="button" class="m25-g m25-pl" data-f="pleg" onclick="M25.plegar()" aria-expanded="'+(!S.pleg)+'" aria-controls="m25-res" aria-label="'+(S.pleg?'Mostrar':'Ocultar')+' el resumen" title="'+(S.pleg?'Mostrar':'Ocultar')+' el resumen">'+ico(S.pleg?'ChevronsDown':'ChevronsUp')+'<span>'+(S.pleg?'Mostrar':'Ocultar')+'</span>'+(S.pleg && S.nt ? '<i>'+S.nt+'</i>' : '')+'</button>'+
      '<button type="button" class="m25-ir" data-f="ir" onclick="M25.irLista()">Ver pedidos '+ico('ArrowDown')+'</button></div>');
}

/* ---------- tu panel al día + para hacer ---------- */
function tareas(v, mine){
  var I=misHacerDatos(v, mine), ok=I.ok||[], h='', A=null; S.nt=I.length;
  try{ if(alDiaVa() && !contaExcluido(v)) A=alDiaDatos(v); }catch(e){}
  if(A) h+='<div class="m25-ad" id="vd-al-dia-yo"><div class="m25-ad-t">'+ico('CircleCheckBig')+'<h3><button type="button" class="m25-tt" data-f="chk" onclick="M25.ver(\'check\')">Tu panel al día'+ico('ChevronRight')+'</button></h3><span class="m25-ad-b" role="progressbar" aria-valuemin="0" aria-valuemax="100" aria-valuenow="'+A.pct+'" aria-label="Tu panel al día"><i style="width:'+A.pct+'%;background:'+(A.pct>=100?'linear-gradient(90deg,#007f6e,#0cbc94)':alDiaColor(A.pct))+'"></i></span><b style="color:'+(A.pct>=100?'#04694a':A.pct>=60?'#8a4b00':'#bd1d3b')+'">'+A.pct+'%</b></div>'+
    '<div class="m25-ck">'+A.D.map(function(d, i){ var c=CK[d.k]||['Check','#5662cd']; return '<button type="button" class="m25-c m25-c-'+d.sev+'" data-f="ck'+d.k+'" data-v="'+esc(v)+'" data-k="'+d.k+'" style="--i:'+i+';--c:'+c[1]+'" onclick="M25.ver(\'ctl\',\''+d.k+'\')" title="'+esc(d.s)+'"><span>'+ico(c[0])+'<b>'+esc(AL_DIA_NOM[d.k]||d.t)+'</b><i>'+(d.sev==='v' ? ico('Check') : (d.k==='ef' ? '!' : esc(d.n)))+'</i></span><small>'+esc(alDiaCorto(d))+'</small></button>'; }).join('')+'</div></div>';
  h+='<div class="m25-ph"><span class="m25-rd">'+ico('ListChecks')+'</span><h3 id="m25-hacer" tabindex="-1">Para hacer</h3>'+(I.length ? '<span class="m25-num'+(I.some(function(o){ return o.sev==='r'; })?' m25-num-r':'')+'">'+I.length+'</span><small>lo más urgente primero</small>' : '')+'</div>';
  var V=MIS_HACER_MAS ? I : I.slice(0,5);
  var esc5=I.slice(5), urg=esc5.filter(function(o){ return o.sev==='r'; }).length, ab=MIS_HACER_MAS && I.length>5;   // muchos: 5 a la vista; abierto, la lista se desliza adentro y «Ver menos» queda siempre a mano
  h+=I.length ? '<div class="m25-lt'+(ab?' m25-lt-ab':'')+'"><div class="m25-ls"'+(ab?' tabindex="0" role="region" aria-label="Todos tus pendientes"':'')+'>'+V.map(function(o, i){ var tono=/^⚖️/.test(o.ic)?'v':o.sev;
      return '<button type="button" class="m25-t m25-t-'+tono+'" data-f="t'+esc(sinIco(o.t).slice(0,24))+'" style="--i:'+Math.min(i,8)+'" onclick="'+o.fn+'"><span class="m25-ti">'+(TI[o.ic] ? ico(TI[o.ic]) : '<em>'+esc(o.ic)+'</em>')+'</span><span class="m25-tx"><b>'+esc(o.t)+(o.n>1 && !/^\d/.test(o.t) ? ' <i>'+esc(o.n)+'</i>' : '')+'</b>'+(o.s ? '<small>'+esc(o.s)+'</small>' : '')+'</span><span class="m25-cta">'+esc(sinIco(o.b).replace(/\s*↓$/,'')||'Ver')+ico('ChevronRight')+'</span></button>'; }).join('')+'</div>'+
      (I.length>5 ? '<button type="button" class="m25-mas" data-f="mas" onclick="MIS_HACER_MAS=!MIS_HACER_MAS;renderMis();if(!MIS_HACER_MAS&&document.getElementById(\'m25-hacer\').getBoundingClientRect().top<60)misIrA(\'m25-hacer\')">'+(MIS_HACER_MAS ? '<b>Ver menos</b>' : '<b>Ver '+(I.length-5)+' más</b>'+(urg?'<i>'+cuantos(urg,'urgente')+'</i>':'')+'<span>'+esc(esc5.map(function(o){ return (/^(Claude|Kommo|TR4)\b/.test(o.t) ? o.t : o.t.charAt(0).toLowerCase()+o.t.slice(1)); }).join(' · '))+'</span>')+ico('ChevronDown')+'</button>' : '')+'</div>'
    : '<div class="m25-nada">'+ico('CircleCheckBig')+'<div><b>No tenés nada pendiente. ¡Bien ahí!</b><small>Ni productos que no hay, ni atrasados, ni ubicaciones, ni saldos, ni clientes por avisar.</small></div></div>';
  if(ok.length) h+='<div class="m25-ok'+(S.okab?' m25-ok-ab':'')+'"><button type="button" class="m25-ok-b" data-f="ok" aria-expanded="'+S.okab+'" onclick="M25.verOk()">'+ico('CheckCheck')+cuantos(ok.length,'cosa al día','cosas al día')+ico('ChevronDown')+'</button><h4>'+ico('CheckCheck')+'Al día <span>'+ok.length+'</span></h4><ul>'+ok.map(function(t, i){ var q=okVer(t), z=ico('Check')+esc(sinIco(t)); return '<li style="--i:'+i+'"'+(q?' class="m25-li-b"':'')+'>'+(q ? '<button type="button" data-f="ok'+i+'" onclick="M25.ver('+esc(q)+')">'+z+'</button>' : z)+'</li>'; }).join('')+'</ul></div>';
  poner('m25-tar', h);
}

/* ---------- tu día ---------- */
function dia(v, mine){
  var R=(TD_LISTA && TD_LISTA.R)||misAnilloDatos(mine, true), hoy=todayStr(), prox=proximoDiaEntrega(), E=misEfectivoDatos(v), T=esVendedorLite(v)?null:misTiendaDatos(mine);
  var cu=function(d){ return mine.filter(function(p){ return p.fecha===d && !esVentaTienda(p); }).length; }, nH=cu(hoy), nP=cu(prox), hb=horaBolivia(), pct=R.bsAnt>0 ? Math.min(1, R.bs/R.bsAnt) : (R.bs>0?1:0);
  var m=esc(mesN(R.mes)), a=esc(mesN(R.ant)), N=R.ids.length, dif=r2(R.bs-R.bsAnt), cobrar=r2(R.cobrar+(R.cobrarTie||0)), cer=Math.max(0, Math.min(R.bsCer||0, R.bs)), nPen=Math.max(0, N-(R.nCer||0));
  var h='<div class="m25-d"><div class="m25-hola">'+ico('Sun')+'<h3>Tu día, '+esc(v.split(' ')[0])+'</h3><time>'+('0'+hb.getHours()).slice(-2)+':'+('0'+hb.getMinutes()).slice(-2)+'</time></div>'+
    '<img class="m25-blo" src="'+ARTE+'vendedor'+epoca()+(quieto()?'.png':'.webp')+VS+'" alt="" width="120" height="120" loading="lazy">'+
    '<button type="button" class="m25-big" data-f="big" onclick="M25.ver(\'gr\',\'todo\')" title="Lo que se entrega en '+m+' más las ventas de tienda del mes, sin ATC ni reposiciones: lo mismo que Contabilidad y Proyección"><span>Vendido en '+m+'</span><strong>'+bs(R.bs)+'</strong>'+(N ? '<b>'+(N===1 ? 'Ver la venta' : 'Ver las '+N+' ventas')+' '+ico('ArrowRight')+'</b>' : '')+'</button>'+
    ((R.bsTie||0)>0.005 ? '<div class="m25-can"><button type="button" data-f="cen" onclick="M25.ver(\'gr\',\'ent\')">'+ico('Truck')+'Entregas <b>'+bs(r2(R.bs-R.bsTie))+'</b></button><button type="button" data-f="cti" onclick="M25.ver(\'gr\',\'tie\')">'+ico('Store')+'Tienda <b>'+bs(R.bsTie)+'</b></button></div>' : '')+
    '<div class="m25-cur"><div class="m25-ley"><span><i></i>'+cap(m)+'</span>'+(R.bsAnt>0 ? '<span><i></i>'+cap(a)+'</span>' : '')+'<button type="button" class="m25-cmp" data-f="cmp" onclick="M25.ver(\'cmp\')">Comparar'+ico('ChevronRight')+'</button></div><div class="td-mes" onclick="M25.ver(\'cmp\')">'+misMesLineaHtml(mine, R, pct)+'</div>'+
      '<p>'+(!(R.bsAnt>0) ? 'Sin ventas en '+a : dif>0.005 ? 'Superaste todo '+a+' ('+bs(R.bsAnt)+') por <b>'+bs(dif)+'</b>' : dif<-0.005 ? 'Te faltan <b>'+bs(-dif)+'</b> para igualar todo '+a+' ('+bs(R.bsAnt)+')' : 'Igualaste '+a+' ('+bs(R.bsAnt)+')')+'</p></div></div>';
  if(R.bs>0.005) h+='<div class="m25-pa"><span class="m25-pb"><i style="width:'+Math.round(cer/R.bs*100)+'%"></i></span>'+
    '<button type="button" data-f="cer" onclick="M25.ver(\'gr\',\'cer\')" title="Con ✅, venta de tienda, o con su N° de factura o remisión"><i></i>Con entrega o documento <em>'+(R.nCer||0)+'</em><b>'+bs(cer)+'</b>'+ico('ChevronRight')+'</button>'+
    '<button type="button" data-f="pen" onclick="M25.ver(\'gr\',\'pen\')" title="Todavía sin entregar y sin N° de factura o remisión"><i></i>Sin entrega ni documento <em>'+nPen+'</em><b>'+bs(r2(R.bs-cer))+'</b>'+ico('ChevronRight')+'</button></div>';
  var k=function(c, i, t, val, fn, f){ return '<button type="button" class="m25-k m25-k-'+c+'" data-f="'+f+'" onclick="'+fn+'">'+(c==='r' && /[1-9]/.test(val) ? arte('ventas23/arte/pendiente', i) : ico(i))+'<span>'+t+'<b>'+val+'</b></span></button>'; }, ir=function(q){ return 'M25.filtro(\''+q+'\', 1)'; };
  h+='<div class="m25-ks">'+k('t','CalendarDays','Hoy',cuantos(nH,'entrega'),ir('hoy'),'khoy')+k('v','CalendarClock',esc(cap(nxDiaTxt(prox))),cuantos(nP,'entrega'),ir('manana'),'kman')+
    k('a','PackageCheck','Entregados del mes',R.ent+' de '+R.n,ir('ent'),'kent')+k(cobrar>0.005?'r':'t','HandCoins','Falta cobrar del mes',bs(cobrar),'M25.ver(\'gr\',\'debe\')','kcob')+'</div>';
  var em=esc(mesN(E.mes)), n0=(E.pend||[]).length;
  h+='<div class="m25-lg"><button type="button" class="m25-l" data-f="efe" onclick="M25.ver(\'efe\')">'+arte('ventas23/arte/caja','Wallet')+'<span><b>Efectivo en tu mano</b><small>'+(!E.cobrado && !E.retirado ? 'Sin efectivo en '+em : 'Recibiste '+bs(E.cobrado)+' · Rendiste '+bs(E.retirado)+(E.deMas ? ' · '+bs(E.deMas)+' eran del mes pasado' : (E.tot ? '' : ' · Todo rendido')))+(n0 ? ' · '+esc(sin0(efeDocTxt(E.pend)).replace(/🧾\s*|📄\s*/g,'')) : '')+'</small>'+(misEfeAntTxt(E) ? '<small style="color:#b42318;font-weight:700">'+esc(misEfeAntTxt(E))+'</small>' : '')+'</span><strong>'+bs(E.tot)+'</strong>'+ico('ChevronRight')+'</button>'+
    (T && T.n ? '<button type="button" class="m25-l m25-l-t" data-f="tie" onclick="M25.ver(\'gr\',\'tie\')">'+ico('Store')+'<span><b>Tienda · '+cap(m)+'</b><small>'+cuantos(T.n,'venta')+' · '+cuantos(T.art,'artículo')+' · '+(T.cobrar>0.005 ? 'Falta cobrar '+bs(T.cobrar) : 'Todo cobrado')+'</small></span><strong>'+bs(T.bs)+'</strong>'+ico('ChevronRight')+'</button>' : '')+'</div>';
  var o=''; [function(){ return visTuDiaHtml(v); }, function(){ return mallTuDiaHtml(v); }, function(){ return toca(misRecoHtml(v),'dia','Vendedor del día'); }, function(){ return toca(alDiaSemTuDiaHtml(v),'sem','Tu panel cada lunes'); }, function(){ return phSemanaHtml(v, mine); }].forEach(function(f){ try{ o+=f()||''; }catch(e){} });
  if(o) h+='<div class="m25-ot">'+o+'</div>';
  if(poner('m25-dia', h)) try{ plataEnNodo($('m25-dia').querySelector('.m25-ot')); }catch(e){}
}
function toca(h, k, t){ return h ? '<div class="m25-tc" role="button" tabindex="0" data-f="t'+k+'" aria-label="'+t+': ver el detalle" onclick="M25.ver(\''+k+'\')">'+h+ico('ChevronRight')+'</div>' : ''; }
function quieto(){ try{ return matchMedia('(prefers-reduced-motion: reduce)').matches; }catch(e){ return false; } }

/* ---------- la comisión y la meta ---------- */
function plata(v){
  var o=null, D=null; try{ o=misComisionDatos(v); }catch(e){} try{ D=metaDiaVe() ? metaDiaDatos(v) : null; }catch(e){} if(D && D.cerrado) D=null;
  var c=$('m25-com'), p=$('m25-pre'), h='', q='';
  if(!comVendVe()) h='';   // 🙈 (31/12, dueño) la comisión y su % no se ven hasta nuevo aviso; la meta sigue
  else if(o && o.cerrado) h='<div class="m25-sue">'+misComisionHtml(v)+'</div>';
  else if(o) h=comision(o);
  if((o && !o.cerrado) || D) q=meta(o && !o.cerrado ? o : null, D);
  c.hidden=!h; p.hidden=!q; $('m25-plata').hidden=!h && !q; $('m25-plata').classList.toggle('m25-una', !h || !q);
  poner('m25-com', h); poner('m25-pre', q);
}
function comision(o){
  var K=misComisionCuenta(o.ym), em=o.em, P=comEscPasos(em, o.mi, o.pr), G=comEscSigue(o.ym, o.v), nP=P.length, m=mesN(o.ym), pc=function(n){ return esc(ccmPcTxt(n).replace(/\s+%/,'%')); };
  var max=Math.max(P[nP-1].desde*1.2, o.bs*1.06, (G?G.bs:0)*1.05, 1), mil=function(n){ return n>=1000 ? (Math.round(n/100)/10).toLocaleString('es-BO')+' mil' : String(Math.round(n)); };
  var X=function(n){ for(var i=nP-1;i>=0;i--) if(n>=P[i].desde-0.005 || !i){ var a=P[i].desde, b=i<nP-1?P[i+1].desde:max; return Math.max(0, Math.min(99, (i+(b>a?Math.max(0,Math.min(1,(n-a)/(b-a))):0))*100/nP)); } return 0; };
  var on=0; P.forEach(function(x, i){ if(o.bs>=x.desde-0.005) on=i; });
  var tie=0, kv=normNombre(o.v); (K.ventas||[]).forEach(function(x){ if(x.est!=='cuenta' || normNombre(x.v)!==kv) return; var q=(K.T && K.T.P) ? K.T.P[x.id] : null; if(q && esVentaTienda(q)) tie=r2(tie+(Number(x.bs)||0)); });
  var nota=[]; nota.push(tie>0.005 ? 'incluye '+bs(tie)+' de venta de tienda' : 'como el cierre comercial'); if(o.nFuera) nota.push('sin '+cuantos(o.nFuera,'venta ya pagada','ventas ya pagadas')+' ('+bs(o.fuera)+')'); if(Math.abs(o.aj)>0.005) nota.push('con ajustes de meses cerrados: '+bs(o.aj)); if(!o.escOk) nota.push('la escala todavía no está confirmada');
  var h='<div class="m25-ct"><span class="m25-rd m25-rd-t">'+ico('Award')+'</span><div><h3>Tu comisión de '+esc(m)+'</h3><small>Hasta hoy · '+nota.join(' · ')+'</small></div><button type="button" class="m25-tot" data-f="calc" onclick="M25.ver(\'calc\')" title="Ver la cuenta"><strong id="mis-com" data-to="'+o.to+'">'+bs(o.to)+'</strong>'+ico('ChevronRight')+'</button></div>'+
    '<div class="m25-es" style="--n:'+nP+'" role="group" aria-label="'+esc('Vendiste '+fmtBs0(o.bs)+(o.pc>0?', vas al '+ccmPcTxt(o.pc):', todavía sin comisión')+(G?'. Si sigue así, '+fmtBs0(G.bs):''))+'">'+
      P.map(function(x, i){ return '<button type="button" data-f="niv'+i+'" onclick="M25.ver(\'niv\','+i+')" class="m25-e'+(i===on?' m25-e-on':'')+(x.pct>0?'':' m25-e-0')+'" style="--i:'+i+';--t:'+(nP>1?i/(nP-1):1)+'"><b>'+(x.pct>0?pc(x.pct):'0%')+'</b><small>'+(i ? 'Desde '+mil(x.desde) : (nP>1 ? 'Menos de '+mil(P[1].desde) : ''))+'</small><u></u></button>'; }).join('')+
      (G && Math.abs(X(G.bs)-X(o.bs))>0.8 ? '<i class="m25-sig" style="left:'+X(G.bs).toFixed(2)+'%"></i>' : '')+'<i class="m25-vos" style="left:'+X(o.bs).toFixed(2)+'%"></i></div>'+
    '<div class="m25-lb"><span><i></i>Vos: <b>'+bs(o.bs)+'</b>'+(o.pc>0?' · '+pc(o.pc):'')+'</span>'+(G ? '<span><button type="button" data-f="sig" onclick="M25.ver(\'sig\')"><i></i>Si seguís así: <b>'+bs(G.bs)+'</b>'+(G.to>0.005?' '+ico('ArrowRight')+' <b>'+bs(G.to)+'</b> de comisión':'')+ico('ChevronRight')+'</button></span>' : '')+'</div>';
  var b=comEscBonoTxt(o), W=(o.boR && o.boR.rige && o.boR.semanas)||[], hoy=diaNegocio(), M=[]; try{ M=o.boR && o.boR.rige ? alDiaSemLunesDelMes(o.ym).filter(function(l){ return l>=AL_DIA_BONO_DESDE; }) : []; }catch(e){}
  if(b[0]) h+='<div class="m25-bo'+(b[1]==='cesc-bono-r'?' m25-bo-r':'')+'" data-k="bono" data-f="bono" role="button" tabindex="0" onclick="M25.ver(\'sem\')">'+ico('Medal')+'<p>'+esc(sinIco(b[0]))+'</p>'+(M.length ? '<ol aria-label="Tu panel cada lunes">'+M.map(function(l){ var w=W.filter(function(x){ return x.lun===l; })[0], e=!w||w.pend||l>hoy ? 'p' : (!w.foto ? 'n' : (w.r ? 'r' : 'v'));
      return '<li class="m25-lu-'+e+'" title="'+({ v:'Panel al día', r:'Tenía algo en rojo', n:'No hubo foto: no cuenta en contra', p:'Todavía no llegó' })[e]+'"><i>'+(e==='v'?ico('Check'):e==='r'?ico('X'):'')+'</i>'+esc(l.slice(8,10)+'/'+l.slice(5,7))+'</li>'; }).join('')+'</ol>' : '')+'</div>';
  h+='<p class="m25-px'+(o.sig?'':' m25-px-ok')+'" data-k="sig">'+(o.sig ? ico('ArrowUpRight')+'<span>Te faltan <b>'+arriba(o.sig.falta)+'</b> para el <b>'+pc(o.sig.pct)+'</b>: tu comisión pasaría a <b>'+bs(o.sig.to)+'</b></span>' : o.ultimo ? ico('CircleCheck')+'<span>Estás en el escalón más alto: todo lo que sumes va al <b>'+pc(o.pc)+'</b></span>' : '')+'</p>';
  return h;
}
function meta(o, D){
  var P=D && D.prin, met=o ? o.meta : (P ? P.meta : 0), que=(o ? o.metaQue : (D && D.prinQue))==='pres' ? 'presupuesto' : 'mínima', llego=o ? o.llego : !!(P && P.llego), ven=o ? o.bs : 0, h='';
  if(met>0) h+='<div class="m25-go" role="button" tabindex="0" data-f="pre" onclick="M25.ver(\'pre\')" title="Ver el detalle"><div class="m25-gh">'+ico('Target')+'<h3>'+(llego ? cap(que)+' alcanzad'+(que==='mínima'?'a':'o') : 'Tu '+que+' de '+esc(mesN(o ? o.ym : D.ym)))+'</h3></div><div class="m25-gs">'+bs(met)+(o ? ' <b>'+Math.floor(ven/met*100+1e-9)+'%</b>' : '')+'</div>'+
    (o ? '<p>'+(llego ? (o.deMas>=0.5 ? 'Lo superaste por <b>'+bs(o.deMas)+'</b>.' : 'Llegaste justo.') : 'Te faltan <b>'+arriba(o.falta)+'</b>'+(o.dias>0 ? ': <b>'+bs(o.porDia)+' por día</b> · '+(o.dias===1?'queda 1 día hábil':'quedan '+o.dias+' días hábiles')+(o.conHoy?' con hoy':'') : ' · ya no quedan días hábiles')+'.')+'</p>' : '')+'</div>';
  if(D){
    var tot=r2(D.hoy+D.otro), m=mesN(D.ym);
    h+='<div class="m25-ho" id="mis-meta" data-meta="'+(P?P.dia:0)+'" data-hoy="'+D.hoy+'"><button type="button" class="m25-ho-t" data-f="hoy" onclick="M25.ver(\'dia\')"><h4>Hoy vendiste</h4><strong>'+bs(tot)+'</strong></button>'+
      (D.otro>0.005 ? '<button type="button" class="m25-ho-f" data-f="hoA" onclick="M25.ver(\'gr\',\'hoyA\')"><span><i></i>Suma a '+esc(m)+'</span><b>'+bs(D.hoy)+'</b>'+ico('ChevronRight')+'</button><button type="button" class="m25-ho-f m25-ho-2" data-f="hoB" onclick="M25.ver(\'gr\',\'hoyB\')"><span><i></i>Suma a '+esc(mesN(D.otroYm))+(D.otroMas?' y después':'')+'</span><b>'+bs(D.otro)+'</b>'+ico('ChevronRight')+'</button><small>Cada venta cuenta en el mes en que se entrega.</small>' : '');
    if(!D.hoyHabil) h+='<p>Hoy no es día hábil en tu tienda; lo que vendas igual suma al mes.</p>';
    else if(P && !P.llego && P.dia>0){ var pc=Math.round(Math.max(0, Math.min(1, D.hoy/P.dia))*100); h+='<div class="m25-ho-m"><span>Meta de hoy'+(D.otro>0.005?' para '+esc(m):'')+': <b>'+bs(P.dia)+'</b></span><span class="m25-pb" role="progressbar" aria-valuemin="0" aria-valuemax="100" aria-valuenow="'+pc+'" aria-label="Lo vendido hoy contra la meta del día"><i style="width:'+pc+'%"></i></span><span>'+(P.cubrio ? 'Lo de hoy ya está' : 'Te faltan <b>'+bs(P.queda)+'</b> hoy')+(D.min && D.prinQue==='pres' && !D.min.llego && !D.min.cubrio ? ' · para la mínima, '+bs(D.min.queda) : '')+'</span></div>'; }
    h+='<button type="button" class="m25-como" data-f="como" onclick="M25.ver(\''+(met>0&&o?'pre':'dia')+'\')">¿Cómo se calcula?'+ico('ChevronRight')+'</button></div>';
  }
  return h;
}

/* ---------- los accesos ---------- */
function rapidos(v, mine){
  var px=proximoDiaEntrega(), dt=nxDiaTxt(px), cu=function(t){ var l=limTurno(px,t); return l>0 ? cupoLibresTxt(l-cuposUsadosTurno(px,t)) : null; }, am=cu('AM'), pm=cu('PM');
  var b=function(i, t, fn, id, x){ return '<button type="button" class="m25-rb'+(x||'')+'"'+(id?' id="'+id+'"':'')+' data-f="r'+i+'" onclick="'+fn+'">'+ico(i)+t+'</button>'; }, nP=mine.filter(function(p){ return !p.entregado; }).length;
  poner('m25-rap', (am||pm ? '<button type="button" class="m25-cu" data-f="cupo" onclick="M25.ver(\'cupo\')" title="Ver los cupos">'+ico('CalendarDays')+'<b>'+esc(cap(dt))+'</b>'+(am?'<span>'+ico('Sun')+'AM · '+esc(am)+'</span>':'')+(pm?'<span>'+ico('Sunset')+'PM · '+esc(pm)+'</span>':'')+'</button>' : '')+
    '<div class="m25-rs">'+b('Plus','Nuevo pedido','tabNuevoPedido()','',' m25-rb-1')+b('BellRing','Avisar a los del '+esc(dt.split(' ')[0]),'NX_M1_ABIERTA=true;renderMis();misIrA(\'nx-m1\')')+b('Hourglass','Sin entregar · '+nP,'M25.filtro(\'pend\', 1)')+
      cajaBotonesHtml('m25-rb', true)+(antesIrteBotonHtml(v) ? b('Moon','Me voy','antesIrteAbrir()','vd-me-voy') : '')+(midiaBotonHtml(v) ? '<button type="button" class="m25-rb" id="midia-btn" data-v="'+esc(v)+'" onclick="midiaAbrir(this.getAttribute(\'data-v\'))">'+ico('Camera')+'Mi día en una imagen</button>' : '')+'</div>');
  poner('m25-saltos', '<button type="button" onclick="misIrA(\'m25-dia\')">'+ico('ChartNoAxesCombined')+'Tu día</button>'+($('m25-bot').hidden?'':'<button type="button" onclick="misIrA(\'m25-bot\')">'+ico('Bot')+'Consultas</button>')+($('m25-com').hidden?'':'<button type="button" onclick="misIrA(\'m25-com\')">'+ico('Award')+'Comisión</button>'));
}

/* ---------- lo que Claude ya contestó ---------- */
function bot(){
  if(!armado) return; var el=$('m25-bot'), H=[]; try{ H=waRespIaHechas(S.v); }catch(e){}
  var antes=el.hidden; el.hidden=!H.length; if(!H.length){ poner('m25-bot',''); return antes; }
  poner('m25-bot', '<div class="m25-bt"><img src="'+ARTE+'bot_enero'+(epoca()?'2':'')+(quieto()?'.png':'.webp')+VS+'" alt="" width="64" height="64" loading="lazy"><div><h3>Claude atendió '+cuantos(H.length,'consulta')+' de clientes</h3><p>Últimos 7 días · Resuelta'+(H.length===1?'':'s')+' sin tu intervención</p></div>'+
    '<button type="button" class="m25-bv" data-f="ver" aria-expanded="'+(!!WA_RESP_VER_IA)+'" onclick="WA_RESP_VER_IA=!WA_RESP_VER_IA;M25.bot()">'+(WA_RESP_VER_IA?'Ocultar':'Mostrar')+ico('ChevronDown')+'</button></div>'+
    (WA_RESP_VER_IA ? '<div class="m25-bs3">'+H.slice(0,30).map(function(r){ var p=waRespPed(r), q=r.nom||(p&&p.cliente)||r.num||'—';
      return '<article><header><span class="m25-av2" aria-hidden="true">'+esc(String(q).split(/\s+/).slice(0,2).map(function(x){ return x[0]||''; }).join('').toUpperCase())+'</span><div><b>'+esc(q)+'</b><small>'+esc([sinIco(WA_RESP_CAT[r.cat]||'Consulta'), waRespHora(r.t)].join(' · '))+'</small></div></header>'+
        (r.antes||[]).map(function(t){ return '<p class="m25-pq">'+esc(t)+'</p>'; }).join('')+(r.txt?'<p class="m25-pq">'+esc(r.txt)+'</p>':'')+'<p class="m25-pr"><b>'+ico('Bot')+'Claude</b>'+esc(r.resp||'No hacía falta contestarle.')+'</p>'+
        (p ? '<button type="button" onclick="showMisModal(\''+iid(p)+'\')">'+esc(ocEtiq(p.oc)||p.oc||'')+'<span>Abrir pedido '+ico('ArrowRight')+'</span></button>' : '')+'</article>'; }).join('')+(H.length>30 ? '<small class="m25-bmas">y '+(H.length-30)+' más</small>' : '')+'</div>' : ''));
  return antes;
}

/* ---------- la lista ---------- */
function chips(mine){
  var el=$('mis-chips'); if(!el) return; var prin=['todos','hoy','manana'], o=[];
  FIL_ORD.forEach(function(k){ var d=MIS_DEFS.filter(function(x){ return x.k===k; })[0]; if(!d) return; var n=mine.filter(d.test).length, on=MIS_FILTER===k; if(d.soloSiHay && !n && !on) return;
    o.push('<button type="button" class="qchip m25-f m25-f-'+k+(on?' active':'')+(prin.indexOf(k)<0 && !on ? ' m25-f2' : '')+'" data-f="f'+k+'" aria-pressed="'+on+'" onclick="M25.filtro(\''+k+'\')">'+ico(FIL[k][1])+'<span>'+esc(FIL[k][0])+'</span> <b class="n">'+n+'</b></button>'); });
  o.push('<button type="button" class="m25-f m25-f-mas" data-f="fmas" onclick="M25.ver(\'fil\')">'+ico('SlidersHorizontal')+'<span>Más</span></button>');
  poner('mis-chips', o.join('')); el.className='qchips m25-fs'+(S.masf?' m25-todosf':''); el.setAttribute('role','group'); el.setAttribute('aria-label','Filtrar pedidos');
}
function estado(p){
  if(ventaAnulada(p)) return ['n','CircleAlert','Anulada'];
  if(p.entregado) return ['g','PackageCheck', esVentaTienda(p) ? 'Venta de tienda' : entMarcaNombre(p)];
  if(entregaAConfirmar(p)) return ['v','PhoneCall','Avisa cuándo'];
  var t=''; try{ t=textoAtraso(p); }catch(e){} var J=pedidoViajeDatos(p), s=J.pasos||J;
  if(s[4] && /^Llegó/.test(s[4].lbl)) return ['b','MapPinned',s[4].lbl+' (GPS)'];
  if(t) return ['r','AlarmClock','Atrasado '+t];
  if(s[3] && /^Salió/.test(s[3].lbl)) return ['b','Truck','En camino · '+s[3].lbl.toLowerCase()];
  var m=s[1].lbl; return m==='Sin stock' ? ['r','PackageOpen','No hay stock'] : m==='En producción' ? ['a','Factory',m] : m==='A recoger' ? ['a','PackageOpen','Se trae del depósito'] : m==='Lista' || m==='Mercadería' ? ['g','CheckCheck','Mercadería lista'] : m==='Sin revisar' ? ['n','CalendarClock','Agendado'] : ['a','CircleAlert',m];
}
function pago(p){
  if(ventaAnulada(p)) return '<span class="m25-pg m25-pg-n">Se le devolvió la plata</span>';
  var f=Number(p.saldo)||0; if(noSeCobra(p)) return '<span class="m25-pg m25-pg-n">No se cobra</span>';
  if(!p.pagado && f>0.005) return '<span class="m25-pg m25-pg-d">Debe <b>'+bs(f,1)+'</b></span>'+excesoBadge(p);
  if(p.pagado || cobrosVisibles(p).length) return crsBadge(p, '<span class="m25-pg m25-pg-ok">'+ico('CheckCheck')+'Pagado</span>')+excesoBadge(p);
  return sinMontoAnotado(p) ? badgeSinMonto() : '<span class="m25-pg m25-pg-n">Sin saldo</span>';
}
function doc(p){ if(noSeCobra(p) || ventaAnulada(p)) return ''; var d=docVentaDe(p), n=docNumDe(p); if(d && n) return (d==='F'?'Factura ':'Remisión ')+esc(n); return docVentaFalta(p) ? '<em>Falta el N° de factura o remisión</em>' : 'Documento por emitir'; }
function total(p){ return noSeCobra(p) ? 0 : (Number(ventaTotal(p))||0); }
var ACE={ colchon:'colchón', ortopedico:'ortopédico', semiortopedico:'semiortopédico', anatomico:'anatómico', antialergico:'antialérgico', viscoelastico:'viscoelástico', viscolastico:'viscolástico' };
function prodT(x){ return esc(String(x.desc||'').trim().split(/\s+/).map(function(w, i){ var k=w.toLowerCase(); if(/\d|[()\/+.]/.test(w)) return w; k=ACE[k]||k; return i && /^(de|del|con|y|para|a|en|la|el)$/.test(k) ? k : cap(k); }).join(' ')); }
function banderas(p){
  return (enColaLocal(p.id) ? '<span class="badge b-amber" title="Todavía no llegó a la planilla: se manda solo">⏳ sin enviar</span>' : '')+docChip(p)+avisoModifHtml(p, true)+(entregaAConfirmar(p) ? avisaBadge(p) : '');
}
function cuando(p, G){
  var f=fechaSalida(p)||'', t=turnoDe(p), hoy=todayStr(), r=esVentaTienda(p) ? 'Tienda' : (f===hoy ? 'Hoy' : f===tomorrowStr() ? 'Mañana' : '');
  return entregaAConfirmar(p) ? { r:'Sin día', f:'', t:'' } : { r:r, f:f ? (f.slice(8,10)+'/'+f.slice(5,7)) : '', d:f ? (MIS_DIA_SEM[dowDe(f)]||'').slice(0,3) : '', t:esVentaTienda(p)?'':t };
}
function acciones(p){
  if(ventaAnulada(p)) return '';
  var i=iid(p), wa=misWaCliente(p.celular), tel=String(p.celular||'').replace(/[^0-9+]/g,'');
  var co=misCobrarBtnHtml(p, 'm25-a m25-a-1', 'tarjeta').replace('💵 ', ico('HandCoins')).replace(/,00(?!\d)/g,'');
  return '<div class="m25-as">'+co+'<button type="button" class="m25-a" onclick="editarDesdeMis(\''+i+'\')">'+ico('Pencil')+'Editar</button>'+
    (p.maps ? '<a class="m25-a" href="'+esc(p.maps)+'" target="_blank" rel="noopener">'+ico('MapPin')+'Ubicación</a>' : (p.entregado || esVentaTienda(p) ? '' : '<button type="button" class="m25-a m25-a-f" onclick="editarUbicacionMis(\''+i+'\')">'+ico('TriangleAlert')+'Falta ubicación</button>'))+
    (wa ? '<a class="m25-a" href="'+esc(wa)+'" target="_blank" rel="noopener">'+ico('MessageCircle')+'WhatsApp</a>' : '')+
    (tel ? '<a class="m25-a" href="tel:'+esc(tel)+'" data-cel="'+esc(tel)+'" onclick="misTelTocar(event, this)" title="En el celular llama; en la compu copia el número">'+ico('Phone')+'<span class="m25-n1">'+esc(misTelTxt(p.celular))+'</span><span class="m25-n2">Llamar</span></a>' : '')+
    (misVeRepetir(S.v) ? repetirBtnHtml(p, 'm25-a') : '')+'</div>';
}
function ficha(p, i){
  var C=cuando(p), E=estado(p), n=notaTxt(p), P=(p.productos||[]).filter(function(x){ return x && String(x.desc||'').trim(); }), tr='', lm='';
  try{ tr=tr4CasillaHtml(p); }catch(e){} try{ lm=lmpMisHtml(p); }catch(e){}
  return '<article class="m25-o m25-o-'+(p.entregado?'ent':E[0]==='r'?'mal':C.r==='Hoy'?'hoy':'va')+'" data-id="'+esc(p.id)+'" style="--i:'+Math.min(i,7)+'"><button type="button" class="m25-abre" data-f="o'+esc(p.id)+'" onclick="showMisModal(\''+iid(p)+'\')" aria-label="Abrir '+esc((p.cliente||'el pedido')+', '+(ocEtiq(p.oc)||p.oc||''))+'"></button>'+
    '<header><span class="m25-cu2">'+(C.r?'<strong>'+C.r+'</strong>':'')+(C.t?'<span>'+ico(C.t==='PM'?'Sunset':'Sun')+C.t+'</span>':'')+(C.f?'<b>'+(C.r==='Hoy'||C.r==='Mañana'?'':esc(C.d)+' ')+C.f+'</b>':'')+'</span><span class="m25-re"><b>'+esc(ocEtiq(p.oc)||p.oc||'')+'</b>'+(n?'<span>Nota '+esc(n)+'</span>':'')+'</span></header>'+
    '<div class="m25-ob"><div class="m25-qu"><div><b>'+clfNombre(p, p.cliente||'—', 'mis')+'</b><small>'+ico(esVentaTienda(p)?'Store':'MapPin')+esc(esVentaTienda(p) ? 'Se lo llevó de la tienda' : (p.zona||p.direccion||'Sin zona'))+(p.chofer && !p.entregado ? ' · chofer&nbsp;'+esc(p.chofer) : '')+'</small></div><span class="m25-et m25-et-'+E[0]+'">'+ico(E[1])+esc(E[2])+'</span></div>'+
    (banderas(p) ? '<div class="m25-bd">'+banderas(p)+'</div>' : '')+
    '<div class="m25-ps">'+P.slice(0,4).map(function(x){ var s=misProdEstado(p, x), pr=noSeCobra(p)?0:prodPrecio(x), c=Number(x.cant)||1; return '<div class="m25-p">'+(prodIcoHtml(x)||'<span class="pico m25-sinf"></span>')+'<span><b>'+esc(x.cant||1)+' × '+prodT(x)+'</b><small>'+esc(x.medida||'')+(s.t ? (x.medida?' · ':'')+'<em class="m25-e-'+s.c+'">'+esc(s.t)+'</em>' : '')+'</small></span>'+(pr>0?bs(r2(pr*c)):'')+'</div>'; }).join('')+(P.length>4?'<small class="m25-pm">y '+cuantos(P.length-4,'producto')+' más</small>':'')+'</div>'+lm+
    '<div class="m25-pa2"><div>'+pago(p)+'<small>'+doc(p)+'</small></div>'+(total(p)>0 ? '<span>Total <b>'+bs(total(p),1)+'</b></span>' : '')+'</div>'+(tr||'')+acciones(p)+'</div></article>';
}
function fila(p, i){
  var C=cuando(p), E=estado(p), P=(p.productos||[]).filter(function(x){ return x && String(x.desc||'').trim(); }), x=P[0], n=notaTxt(p);
  return '<button type="button" class="m25-r'+(E[0]==='r'?' m25-r-mal':'')+'" data-id="'+esc(p.id)+'" data-f="o'+esc(p.id)+'" style="--i:'+Math.min(i,7)+'" onclick="showMisModal(\''+iid(p)+'\')"><span class="m25-r1"><b>'+esc(p.cliente||'—')+'</b><small>'+esc(ocEtiq(p.oc)||p.oc||'')+(n?' · Nota '+esc(n):'')+(enColaLocal(p.id)?' · ⏳ sin enviar':'')+'</small></span>'+
    '<span class="m25-r2"><b>'+(C.r?C.r+' ':'')+(C.f?esc(C.f):'')+'</b><small>'+esc([C.t,esVentaTienda(p)?'':p.zona].filter(Boolean).join(' · '))+'</small></span><span class="m25-r3">'+(x?prodIcoHtml(x):'')+'<span><b>'+(x?esc(x.cant||1)+' × '+prodT(x):'—')+'</b><small>'+esc((x&&x.medida)||'')+(P.length>1?' · +'+(P.length-1)+' más':'')+'</small></span></span>'+
    '<span class="m25-r4"><span class="m25-et m25-et-'+E[0]+'">'+esc(E[2])+'</span></span><span class="m25-r5">'+pago(p)+'</span><b class="m25-r6">'+(total(p)>0?bs(total(p)):'—')+'</b>'+ico('ChevronRight')+'</button>';
}
function notaTxt(p){ return esATC(p.oc)||esRPT(p.oc) ? '' : String(p.nota||'').trim(); }
function grupos(L){
  var hoy=todayStr(), G={}, O=[], mes=diaNegocio().slice(0,7), pon=function(k, t, i, p, o){ if(!G[k]){ G[k]={ k:k, t:t, i:i, o:o, L:[] }; O.push(G[k]); } G[k].L.push(p); };
  L.forEach(function(p){ var f=fechaSalida(p)||'', y;
    if(!p.entregado && !esVentaTienda(p)){
      if(entregaAConfirmar(p)) pon('avisa','Sin día: el cliente avisa cuándo','PhoneCall',p,4);
      else if(f && f<hoy) pon('atras','Ya pasó su día','AlarmClock',p,1); else if(f===hoy) pon('hoy','Hoy · '+esc(nxDiaTxt(hoy)),'CalendarDays',p,2); else pon('prox','Próximas entregas','CalendarArrowUp',p,3);
    }else if(!noSeCobra(p) && !p.pagado && (Number(p.saldo)||0)>0.005) pon('debe','Entregados con saldo por cobrar','HandCoins',p,5);
    else { y=f.slice(0,7); pon('m'+y, y ? (cap(mesN(y))+(y.slice(0,4)!==mes.slice(0,4)?' '+y.slice(0,4):'')) : 'Sin fecha', 'PackageCheck', p, y ? 6+(9999-Number(y.replace('-','').slice(2))) : 99999); G['m'+y].mes=y||'0'; } });
  O.sort(function(a,b){ return a.o-b.o; }); return O;
}
function lista(L){
  var el=$('mis-lista'); S.L=L; var q=!!MIS_Q.trim(), mo=modo(), mes=diaNegocio().slice(0,7), clave=[S.v,MIS_FILTER,MIS_Q].join('|'); if(clave!==S.clave){ if(S.clave) cambia(); S.clave=clave; S.tope={}; S.abre={}; }
  var G=grupos(L), pm=G.filter(function(g){ return g.mes; })[0];
  var h=G.map(function(g){ var arch=g.mes && !q, ab=!arch || (S.abre[g.k]!==undefined ? S.abre[g.k] : (g.mes===mes || G.length===1 || (g===pm && !G.some(function(x){ return !x.mes; })))), tp=S.tope[g.k]||(g.mes?10:20), c=mo==='lista' || (g.mes && g.mes!==mes), T=0;
    if(g.mes) g.L.forEach(function(p){ T+=total(p); });
    var cab=ico(g.i)+(g.mes?'Entregados · ':'')+g.t+'<span>'+cuantos(g.L.length, g.mes?'entrega':'pedido')+(g.mes && T>0.005 ? ' · '+bs(T) : '')+'</span>';
    return '<section class="m25-gr m25-gr-'+(g.mes?'mes':g.k)+'">'+(arch ? '<h4><button type="button" data-f="g'+g.k+'" aria-expanded="'+ab+'" onclick="M25.grupo(\''+g.k+'\','+(!ab)+')">'+cab+ico('ChevronDown')+'</button></h4>' : '<h4>'+cab+'</h4>')+
      (ab ? '<div class="'+(c?'m25-filas':'m25-fichas')+'">'+g.L.slice(0,tp).map(c?fila:ficha).join('')+'</div>'+(g.L.length>tp ? '<button type="button" class="m25-mas" data-f="v'+g.k+'" onclick="M25.verMas(\''+g.k+'\','+(tp+(c?40:20))+')">Ver '+Math.min(c?40:20, g.L.length-tp)+' más · quedan '+(g.L.length-tp)+ico('ChevronDown')+'</button>' : '') : '')+'</section>'; }).join('');
  el.classList.add('m25-li'); if(poner('mis-lista', h)) try{ plataEnNodo(el); }catch(e){}
}
function pintar(v, mine){
  if(!armar()) return false; S.v=v; S.pleg=ls('me_mis25_pleg')===diaNegocio();   /* 🙈 (31/12) queda oculto lo que resta del día; mañana «Para hacer» vuelve a la vista */ S.mine=mine.filter(function(p){ return !esFilaSistema(p); }); var card=$('m25').parentNode; document.body.classList.toggle('m25-tapa', ls('me_mis25_tapa')==='1'); card.classList.toggle('m25-fil', S.fil); card.classList.toggle('m25-pleg', S.pleg);
  if(S.ent!==v){ S.ent=v; try{ waRespPintar(); }catch(e){} card.classList.add('m25-entra'); clearTimeout(S.tE); S.tE=setTimeout(function(){ card.classList.remove('m25-entra'); }, 2600); S.sube=true; }
  bot(); tareas(v, mine); dia(v, mine); plata(v); rapidos(v, mine); cabeza(v); dock(); if(S.sube){ S.sube=false; contar($('m25-dia').querySelector('.m25-big .m25-bs')); alVer($('m25-com'), function(e){ e.classList.add('m25-ve'); contar(e.querySelector('#mis-com .m25-bs')); setTimeout(function(){ e.classList.remove('m25-ve'); }, 2400); }); } return true;
}
function dock(n){ if(n!==undefined && $('m25-n')) $('m25-n').textContent=n; [].forEach.call(document.querySelectorAll('.m25-modos button'), function(b){ b.setAttribute('aria-pressed', b.getAttribute('data-m')===modo()); }); }
/* el número que sube hasta su valor: un solo dibujo por cuadro y termina SIEMPRE en el texto exacto */
function contar(el){
  if(!el || quieto()) return; var n=el.lastChild, fin=n && n.nodeValue, t=Number(String(fin||'').replace(/[^\d]/g,'')); if(!(t>99) || /,/.test(fin)) return; var t0=0;
  var paso=function(ts){ if(!n.parentNode) return; if(!t0) t0=ts; var k=Math.min(1,(ts-t0)/950); n.nodeValue=k<1 ? ' '+Math.round(t*(1-Math.pow(1-k,3))).toLocaleString('es-BO') : fin; if(k<1) requestAnimationFrame(paso); }; requestAnimationFrame(paso); setTimeout(function(){ if(n.parentNode) n.nodeValue=fin; }, 1300);
}
function alVer(el, f){ if(!el || el.hidden || quieto()) return; if(!window.IntersectionObserver){ f(el); return; } var o=new IntersectionObserver(function(x){ if(x.some(function(e){ return e.isIntersecting; })){ o.disconnect(); f(el); } }, { threshold:.35 }); o.observe(el); }
function cambia(){ var l=$('mis-lista'); if(!l || quieto()) return; l.classList.add('m25-cambia'); clearTimeout(S.tC); S.tC=setTimeout(function(){ l.classList.remove('m25-cambia'); }, 900); }
function arte(n, i){ return '<span class="m25-ar">'+ico(i)+'<img src="'+n+'.webp" alt="" aria-hidden="true" draggable="false" onerror="this.parentNode.classList.add(\'m25-ar-no\')"></span>'; }
function irLista(){ var d=$('m25-dock'); if(!d) return; var y=d.parentNode && $('mis-q-info') ? $('mis-lista') : null, top=(y && y.offsetParent ? y : $('mis-empty')).getBoundingClientRect().top+scrollY; var hd=parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--hdr-h'))||0; try{ scrollTo({ top:Math.max(0, top-d.offsetHeight-hd-14), behavior:quieto()?'auto':'smooth' }); }catch(e){} }
/* ---------- lo que se abre al tocar: el panel del costado (30/12, dueño: «en su video de Jarvis hay muchas más opciones que abre») ----------
   Con el diseño puesto y en Mis pedidos, TODA ventana del panel entra desde la derecha (`openModal`/`closeModal` avisan a `M25.abre`/`M25.cierra`); las de siempre
   conservan sus botones. «← Volver» vuelve a la lista de donde se abrió, con los datos de ahora. Acá solo se arma lo que se lee: nada guarda ni calcula plata aparte. */
var P={ pila:[], re:null, prox:null, atras:false, cerr:null, on:false };
function ladoVa(){ var v=$('view-mis'); return armado && !!v && v.classList.contains('active'); }
function posLado(){ var b=$('modal-box'), m=b && b.querySelector('.modal-b'); return Math.max(m?m.scrollTop:0, b?b.scrollTop:0); }
function abre(ov, box){   // la llama `openModal` con la ventana ya puesta; devuelve si va al costado
  var va=ladoVa() && !box.querySelector('.modal-h[data-centro]'), prox=P.prox;   /* ✅ (31/12) una confirmación va al medio, no en un panel de punta a punta */ P.prox=null; ov.classList.toggle('m25-lado', va); ov.classList.remove('m25-sale'); clearTimeout(P.tS);
  if(!va){ P.pila=[]; P.re=null; P.on=false; P.cerr=null; return false; }
  var c=P.cerr; P.cerr=null; if(!P.on && c && performance.now()-c.t<80){ P.pila=c.pila; P.re=c.re; P.y=c.y; } else if(!P.on && !P.atras){ P.pila=[]; P.re=null; }
  if(P.re && !P.atras) P.pila.push({ f:P.re, y:P.y||0 });
  P.re=prox; P.on=true; P.y=0; box.style.animation='';
  var h=box.querySelector('.modal-h'), x=h && h.querySelector('.modal-x');
  if(x && !x.getAttribute('aria-label')) x.setAttribute('aria-label','Cerrar');
  if(P.pila.length && h && !/←\s*Volver/.test(box.textContent)){ var b=document.createElement('button'); b.type='button'; b.className='m25-vol'; b.innerHTML=ico('ArrowLeft')+'<span>Volver</span>'; b.onclick=volver; h.insertBefore(b, h.firstChild); }
  return true;
}
function cierra(ov){ if(!ov.classList.contains('m25-lado')) return; P.cerr={ t:performance.now(), re:P.re, pila:P.pila, y:posLado() }; P.pila=[]; P.re=null; P.on=false;
  if(!quieto()){ ov.classList.add('m25-sale'); clearTimeout(P.tS); P.tS=setTimeout(function(){ ov.classList.remove('m25-sale','m25-lado'); }, 230); } else ov.classList.remove('m25-lado'); }
function volver(){ var o=P.pila.pop(); if(!o){ closeModal(); return; } P.atras=true; try{ o.f(); }finally{ P.atras=false; } var b=$('modal-box'), m=b.querySelector('.modal-b'); if(m) m.scrollTop=o.y; b.scrollTop=o.y; }

var nom=function(p){ return p.cliente||'—'; }, oce=function(p){ return ocEtiq(p.oc)||p.oc||''; };
function lad(k, x, t, i, h){ if(P.on) P.y=posLado(); P.prox=function(){ ver(k, x); };
  openModal('<div class="modal-h m25-lh"><span class="m25-rd">'+ico(i)+'</span><h3>'+esc(t)+'</h3><button type="button" class="modal-x" onclick="closeModal()" aria-label="Cerrar">✕</button></div><div class="modal-b m25-lb2">'+h+'</div>');
  try{ plataEnNodo($('modal-box').querySelector('.modal-b')); }catch(e){} }
var hero=function(a, b, c, tono){ return '<div class="m25-he'+(tono?' m25-he-'+tono:'')+'"><span>'+a+'</span><b>'+b+'</b>'+(c?'<small>'+c+'</small>':'')+'</div>'; };
var blo=function(t, h){ return h ? '<section class="m25-bl"><h4>'+t+'</h4>'+h+'</section>' : ''; };
var par=function(a, b, c){ return '<div class="m25-par'+(c?' '+c:'')+'"><span>'+a+'</span><b>'+b+'</b></div>'; };
var msj=function(t, s, tono, i){ return '<div class="m25-ms m25-ms-'+(tono||'i')+'">'+ico(i||(tono==='ok'?'CircleCheckBig':tono?'TriangleAlert':'CircleHelp'))+'<div><b>'+t+'</b><p>'+s+'</p></div></div>'; };
var bot2=function(t, i, fn, pri){ return '<button type="button" class="m25-b2'+(pri?' m25-b2-p':'')+'" onclick="'+fn+'">'+ico(i)+t+'</button>'; };
var ren=function(i, a, b, fn, val, tono){ return '<button type="button" class="m25-re2'+(tono?' m25-re2-'+tono:'')+'" onclick="'+fn+'"><span class="m25-ri">'+ico(i)+'</span><span class="m25-rt"><b>'+a+'</b>'+(b?'<small>'+b+'</small>':'')+'</span>'+(val?'<strong>'+val+'</strong>':'')+ico('ChevronRight')+'</button>'; };
var ini=function(t){ return esc(String(t).split(/\s+/).filter(Boolean).slice(0,2).map(function(x){ return x[0]; }).join('').toUpperCase()); };
var pv=function(p, sub, val, conta, extra){ return '<div class="m25-rp"><button type="button" class="m25-re2" data-id="'+esc(p.id)+'" onclick="'+(conta?'showContaModal':'showMisModal')+'(\''+iid(p)+'\')"><span class="m25-ri m25-ri-a" aria-hidden="true">'+ini(nom(p))+'</span><span class="m25-rt"><b>'+esc(nom(p))+'</b><small>'+esc(oce(p))+(notaTxt(p)?' · Nota '+esc(notaTxt(p)):'')+(sub?' · '+sub:'')+'</small></span>'+(val?'<strong>'+val+'</strong>':'')+ico('ChevronRight')+'</button>'+(extra||'')+'</div>'; };
/* una lista larga: 25 y «Ver más» adentro del mismo panel */
var ren25=function(L, f){ return L.slice(0,25).map(f).join('')+(L.length>25 ? '<div hidden>'+L.slice(25).map(f).join('')+'</div><button type="button" class="m25-b2" onclick="this.previousElementSibling.hidden=false;this.remove()">Ver '+(L.length-25)+' más</button>' : ''); };
var fdia=function(p){ if(esVentaTienda(p)) return 'Tienda '+esc(fmtFechaCorta(fechaSalida(p)||'')); if(entregaAConfirmar(p)) return 'Avisa cuándo'; return p.fecha ? esc(fmtFechaCorta(p.fecha))+(turnoDe(p)?' '+esc(turnoDe(p)):'') : 'Sin fecha'; };
var suma=function(L, f){ var t=0; L.forEach(function(p){ t=r2(t+(Number(f(p))||0)); }); return t; };
function delMes(){ var R=(TD_LISTA && TD_LISTA.R)||misAnilloDatos(S.mine, true); return { R:R, L:(R.ids||[]).map(findById).filter(Boolean).sort(function(a,b){ return String(fechaSalida(b)||'').localeCompare(String(fechaSalida(a)||'')); }) }; }
function docTxt(p){ var d=docVentaDe(p), n=docNumDe(p); return d && n ? (d==='F'?'Factura ':'Remisión ')+esc(n) : (docVentaFalta(p) ? '<em>Falta el N°</em>' : 'Sin emitir'); }

var VER={
  /* ✅ los cinco controles */
  check:function(){ var A=alDiaDatos(S.v), n=A.D.filter(function(d){ return d.sev==='v'; }).length;
    lad('check','','Tu panel al día','ListChecks', hero('Estado de los cinco controles', A.pct+'%', n+' de '+A.D.length+' al día', A.D.some(function(d){ return d.sev==='r'; })?'r':A.pct<100?'a':'')+
      blo('Revisá cada control', A.D.map(function(d){ return ren(CK[d.k][0], esc(AL_DIA_NOM[d.k]||d.t), esc(cap(d.s)), 'M25.ver(\'ctl\',\''+d.k+'\')', d.sev==='v'?'<span class="m25-ok1">'+ico('Check')+'</span>':'', d.sev==='v'?'':d.sev); }).join(''))+
      msj('¿Por qué todavía hay tareas?','El porcentaje mide estos cinco controles. Los saldos, los atrasos y los cambios de fecha se gestionan aparte, en «Para hacer».')+
      bot2('Ver los lunes del bono','Camera','M25.ver(\'sem\')')); },
  ctl:function(k){ var A=alDiaDatos(S.v), d=A.D.filter(function(x){ return x.k===k; })[0]; if(!d) return; var ok=d.sev==='v', M=delMes(), m=mesN(M.R.mes), h='';
    if(k==='ef') return VER.efe();
    if(k==='av' && !ok) return ctaAvVer(S.v);
    var tono=ok?'ok':d.sev;
    if(k==='fac'){ var F=M.L.filter(function(p){ return docVentaDe(p)==='F' && docNumDe(p); }), r=M.L.filter(function(p){ return docVentaDe(p)==='R' && docNumDe(p); }), C=F.concat(r).sort(function(a,b){ return String(fechaSalida(b)||'').localeCompare(String(fechaSalida(a)||'')); });
      h=msj(ok?'Entregas al día':cap(esc(d.s)), ok?'Las ventas que necesitan factura o remisión tienen su número registrado.':'Tocá cada una y anotá si va con factura o con nota de remisión, y su número. Es obligatorio.', tono)+
        blo('Te falta anotar', (d.L||[]).map(function(p){ return pv(p, 'Entrega '+fdia(p), bs(total(p)), true); }).join(''))+
        blo('Documentos de '+esc(m), par('Facturas', F.length)+par('Notas de remisión', r.length)+par('Entregadas sin número', M.L.filter(function(p){ try{ return docVentaFalta(p); }catch(e){ return false; } }).length))+
        msj('Cuándo cuenta este control','Un pedido sin entregar puede estar pendiente de emisión. El número se pide desde que se entrega.')+blo('Tus comprobantes', ren25(C, function(p){ return pv(p, docTxt(p), bs(total(p))); }));
      return lad('ctl',k,'Facturas','ReceiptText',h); }
    if(k==='av') return lad('ctl',k,'Avisos de Contabilidad','Megaphone', msj('Sin avisos','Contabilidad no te observó ningún pago.','ok')+blo('Contabilidad', par('Pagos observados',0)+par('Fechas observadas',0))+msj('Cuándo aparece uno','Cuando la foto del comprobante no coincide con lo que anotaste: el monto, el banco o la fecha.'));
    if(k==='ub'){ var hoy=todayStr(), sin=(d.L||[]).map(function(p){ return p.id; }), V=S.mine.filter(function(p){ return !p.entregado && !esVentaTienda(p) && !esBorrador(p) && p.fecha && p.fecha>=hoy; }).sort(function(a,b){ return a.fecha<b.fecha?-1:1; });
      h=msj(ok?'Ubicaciones completas':cap(esc(d.s)), ok?'Todas tus próximas entregas tienen su ubicación de Google Maps.':'Sin el enlace, el chofer puede no encontrar la casa. Pedísela al cliente por WhatsApp.', tono)+
        blo('Te falta pedir', (d.L||[]).map(function(p){ var w=''; try{ w=ubfWaUrl(p); }catch(e){} return pv(p, fdia(p)+' · '+esc(p.zona||'sin zona'), '', false, '<div class="m25-ra">'+(w?'<a class="m25-b2 m25-b2-p" href="'+esc(w)+'" target="_blank" rel="noopener">'+ico('MessageCircle')+'Pedir por WhatsApp</a>':'')+bot2('Pegar el enlace','MapPin','editarUbicacionMis(\''+iid(p)+'\')')+'</div>'); }).join(''))+
        blo('Próximas entregas', ren25(V.filter(function(p){ return sin.indexOf(p.id)<0; }), function(p){ return pv(p, fdia(p)+' · '+esc(p.zona||'sin zona')+' · <i class="m25-ok1">'+ico('MapPin')+'Con ubicación</i>'); }));
      return lad('ctl',k,'Ubicaciones','MapPin',h); }
    var B=[]; try{ B=borrPendientes(borradoresDe(S.v)); }catch(e){}
    lad('ctl',k,'Ventas de Kommo','Inbox', msj(ok?'Nada pendiente':cap(esc(d.s)), ok?'No tenés ventas de Kommo para completar.':'Son ventas que cerraste en Kommo y todavía no están en el panel.', tono)+
      blo('Por completar', B.slice(0,25).map(function(b){ return '<div class="m25-par"><span>'+esc(nom(b))+'</span><b>'+(Number(b.ts)?esc(fmtFechaCorta(isoDeTsBolivia(b.ts))):'')+'</b></div>'; }).join(''))+
      (B.length ? bot2('Completarlas ahora','Pencil','closeModal();misIrA(\'mis-borradores\')',1) : '')+msj('Puede tardar unos minutos','Si acabás de cerrar una venta en Kommo, cargala sin esperar: si ya la tenías, el panel te avisa.')); },
  /* 💵 el efectivo en su mano */
  efe:function(){ var E=misEfectivoDatos(S.v), m=mesN(E.mes), Pn=E.pend||[], g=function(k){ return Pn.filter(function(c){ var d=docVentaDe(c.p); return k==='F' ? d==='F' : k==='R' ? d==='R' : !d; }); };
    var gr=function(t, L){ return L.length ? blo(t+' · '+bs(suma(L,function(c){ return c.fa; }),1), L.map(function(c){ return pv(c.p, 'Cobrado el '+esc(fmtFechaCorta(c.f))+(c.ref?' · '+esc(sinIco(c.ref)):'')+' · '+docTxt(c.p)+(c.cub>0.005?' · ya rendiste '+bs(c.cub,1):''), bs(c.fa,1)); }).join('')) : ''; };
    lad('efe','','Efectivo en tu mano','Wallet', hero('Para rendir a Contabilidad', bs(E.tot,1), E.tot>0.005 ? (Pn.length ? cuantos(Pn.length,'cobro')+' sin rendir'+(E.viejo?' · el más viejo, del '+esc(fmtFechaCorta(E.viejo)):'') : '')+(misEfeAntTxt(E)?' · '+esc(misEfeAntTxt(E)):'') : (misEfeAntTxt(E) ? esc(misEfeAntTxt(E)) : 'Todo rendido'), E.tot>0.005||misEfeAntTxt(E)?'a':'')+
      gr('Con factura', g('F'))+gr('Con nota de remisión', g('R'))+gr('Todavía sin factura ni remisión', g(''))+gr('De '+esc(mesN(E.ant.mes))+', sin entregar', E.ant.pend)+
      blo('Movimientos de '+esc(m), par('Recibiste en efectivo', bs(E.cobrado,1))+par('Rendiste', bs(E.retirado,1))+(E.deMas>0.005?par('De eso, era del mes pasado', bs(E.deMas,1)):'')+par('En tu mano', bs(E.tot,1),'m25-par-t'))+
      blo('Cobros', E.nuevos.length<=Pn.length ? '' : ren25(E.nuevos.slice().reverse(), function(c){ return pv(c.p, esc(fmtFechaCorta(c.f))+(c.envio?' · flete':''), bs(c.m,1)); }))+
      blo('Lo que rendiste', E.retiros.slice().reverse().map(function(r){ return par(esc(fmtFechaCorta(r.fecha))+(retEsDeposito(r.retira)?' · depositaste al banco':(r.retira?' · a '+esc(r.retira):'')), '− '+bs(r.monto,1)); }).join(''))); },
  /* 🧾 las ventas detrás de cada número */
  gr:function(k){ var M=delMes(), m=mesN(M.R.mes), D=null, L=M.L, t='', s='', x='', i='ChartNoAxesCombined', val=total, tono='', col=false;
    if(k==='todo'){ t='Vendido en '+m; s='Lo que se entrega en '+esc(m)+' y las ventas de tienda del mes.'; var T=L.filter(esVentaTienda), nT=L.filter(function(p){ return !esVentaTienda(p); }); x=T.length ? blo('Por canal', ren('Truck','Entregas',cuantos(nT.length,'venta'),'M25.ver(\'gr\',\'ent\')',bs(suma(nT,total)))+ren('Store','Tienda',cuantos(T.length,'venta'),'M25.ver(\'gr\',\'tie\')',bs(suma(T,total)))) : ''; }
    else if(k==='cer'){ L=L.filter(pryEntCerrada); t='Con entrega o documento'; s='Ya entregadas, vendidas en tienda, o con su N° de factura o remisión.'; }
    else if(k==='pen'){ L=L.filter(function(p){ return !pryEntCerrada(p); }); var de=suma(L,function(p){ return p.pagado?0:Number(p.saldo)||0; }); t='Sin entrega ni documento'; tono='a'; s='Falta entregarlas o anotar su documento.'+(de>0.005?' Te quedan '+bs(de,1)+' por cobrar de estas.':' Ya están todas cobradas.'); }
    else if(k==='ent'){ L=L.filter(function(p){ return !esVentaTienda(p); }); t='Entregas de '+m; i='Truck'; s='Todos tus envíos del mes, también los que esperan confirmación.'; }
    else if(k==='tie'){ L=L.filter(esVentaTienda); t='Tienda · '+cap(m); i='Store'; s='Lo que el cliente se llevó de la tienda.'; }
    else if(k==='debe' && typeof pcnVa==='function' && pcnVa()){ pcnMis('saldo', L.filter(function(p){ return !p.pagado && (Number(p.saldo)||0)>0.005; })); return; }   // la misma «Falta cobrar» de todo el panel
    else if(k==='debe'){ i='HandCoins'; t='Saldo por cobrar'; tono='r'; L=L.filter(function(p){ return !p.pagado && (Number(p.saldo)||0)>0.005; }); val=function(p){ return p.saldo; }; col=true; s='Lo que todavía deben tus clientes de '+esc(m)+'.'; }
    else { var dia=diaNegocio(), K=misComisionCuenta(dia.slice(0,7)), kv=normNombre(S.v), ids; try{ D=metaDiaDatos(S.v); }catch(e){}
      if(k==='hoyA'){ ids=(K.ventas||[]).filter(function(y){ return normNombre(y.v)===kv && y.est==='cuenta' && y.reg===dia; }); t='Hoy · suma a '+m; s='Las cargaste hoy y se entregan en '+esc(m)+'.'; }
      else { ids=((K.T && K.T.lista)||[]).filter(function(y){ return normNombre(y.v)===kv && y.reg===dia && y.ym!==dia.slice(0,7); }); t='Hoy · suma a '+(D && D.otroYm ? mesN(D.otroYm) : 'otro mes'); s='Las cargaste hoy; cuentan en el mes en que se entregan.'; }
      L=ids.map(function(y){ return findById(y.id); }).filter(Boolean); }
    lad('gr',k,t,i, hero(cuantos(L.length,'venta'), bs(suma(L,val),col), s, tono)+x+blo('Pedidos', L.length ? ren25(L, function(p){ return pv(p, fdia(p)+(col?'':' · '+docTxt(p)), bs(val(p),col), false, col ? '<div class="m25-ra">'+misCobrarBtnHtml(p,'m25-b2 m25-b2-p','tarjeta').replace('💵 ',ico('HandCoins')).replace(/,00(?!\d)/g,'')+'</div>' : ''); }) : '<p class="m25-va">No hay ventas acá.</p>')); },
  /* 📈 el mes contra el anterior */
  cmp:function(){ var M=delMes(), R=M.R, a=mesN(R.ant), m=mesN(R.mes), Z=misMesSerie(S.mine, R), dif=r2(R.bs-R.bsAnt), hoy=Z.dia, D=[7,14,21,28].filter(function(d){ return d<hoy; }).concat([hoy]), en=function(V, d){ return V.length ? V[Math.min(d, V.length)-1]||0 : 0; }, pc=Z.alt>0.009 ? Math.round((R.bs/Z.alt-1)*100) : null;
    lad('cmp','','Comparar con '+a,'ChartNoAxesCombined', hero(cap(m)+' contra todo '+a, (dif>=0?'+':'−')+bs(Math.abs(dif)), pc===null ? '' : (pc>=0?'Vas '+pc+'% arriba':'Vas '+(-pc)+'% abajo')+' de '+a+' a esta altura', dif>=0?'':'a')+
      blo('Ventas del mes', ren('CalendarDays', cap(m), cuantos(M.L.length,'venta'),'M25.ver(\'gr\',\'todo\')', bs(R.bs))+par(cap(a)+' a esta altura', bs(Z.alt))+par(cap(a)+' completo', bs(R.bsAnt)))+
      blo('Acumulado por día de carga', '<div class="m25-tab"><span>Día</span><span>'+cap(a)+'</span><span>'+cap(m)+'</span>'+D.map(function(d){ return '<b>'+d+'</b><i>'+bs(en(Z.prev.v,d))+'</i><strong>'+bs(en(Z.cur.v,d))+'</strong>'; }).join('')+'</div>')+
      msj('Cómo leer la curva','La línea llena es '+esc(m)+' y la punteada, '+esc(a)+'. Cada una suma, día por día, las ventas que cuentan para ese mes.')); },
  /* 🏆 */
  dia:function(){ var o=null, D=null; try{ o=recoDatos(); }catch(e){} try{ D=metaDiaDatos(S.v); }catch(e){} var g=o && o.vend, yo=g && mismoVendedor(g.v, S.v), dia=diaNegocio(), L=S.mine.filter(function(p){ return !esBorrador(p) && !esATC(p.oc) && !esRPT(p.oc) && contaFecha(p)===dia; });
    lad('dia','','Vendedor del día','Trophy', hero(!g ? 'Todavía nadie cargó una venta hoy' : yo ? (o.fin?'Ganaste el día':'Vas ganando') : esc(g.v)+(o.fin?' ganó el día':' va ganando'), bs(suma(L,total)), 'Lo que cargaste hoy · '+cuantos(L.length,'venta'), yo||!g?'':'a')+
      (D && r2(D.hoy+D.otro)>0.005 ? blo(comVendVe() ? 'Cuándo suman a tu comisión' : 'A qué mes suman', (D.hoy>0.005?ren('CalendarDays',cap(mesN(D.ym)),cuantos(D.nHoy,'venta'),'M25.ver(\'gr\',\'hoyA\')',bs(D.hoy)):'')+(D.otro>0.005?ren('CalendarClock',cap(mesN(D.otroYm))+(D.otroMas?' y después':''),cuantos(D.nOtro,'venta'),'M25.ver(\'gr\',\'hoyB\')',bs(D.otro)):'')) : '')+
      blo('Lo que cargaste hoy', L.map(function(p){ return pv(p, fdia(p), bs(total(p))); }).join(''))+msj('Qué cuenta para el día','Todo lo cargado hoy, aunque se entregue otro mes. Se cierra a la noche.')); },
  /* 🥇 el bono y los lunes */
  sem:function(){ var o=null; try{ o=misComisionDatos(S.v); }catch(e){} if(!o || o.cerrado) return lad('sem','','Bono Titanio','Medal', msj('Todavía no hay datos','El bono aparece cuando están cargadas las metas del mes.'));
    var W=(o.boR && o.boR.semanas)||[], hoy=diaNegocio(), M=[]; try{ M=alDiaSemLunesDelMes(o.ym).filter(function(l){ return l>=AL_DIA_BONO_DESDE; }); }catch(e){} var b=comEscBonoTxt(o), rojo=b[1]==='cesc-bono-r';
    lad('sem','','Bono Titanio','Medal', (comVendVe() ? hero(o.bo>0.005?'Bono incluido en tu comisión':'Bono Titanio de '+mesN(o.ym), bs(o.bo,1), '', rojo?'r':o.bo>0.005?'':'a') : hero('Bono Titanio de '+mesN(o.ym), rojo?'No se cobra':'Tu panel cada lunes', '', rojo?'r':''))+(b[0] && (comVendVe() || !(o.bo>0.005))?msj(rojo?'Este mes no se cobra':'Cómo venís', esc(sinIco(b[0])), rojo?'r':b[1]?'a':'ok'):'')+
      blo('Tu panel cada lunes', M.map(function(l){ var w=W.filter(function(z){ return z.lun===l; })[0], e=!w||w.pend||l>hoy?'p':!w.foto?'n':w.r?'r':'v'; return par('Lunes '+esc(l.slice(8,10)+'/'+l.slice(5,7)), ({v:'<span class="m25-ok1">'+ico('Check')+'Al día</span>',r:'<span class="m25-mal1">'+ico('X')+esc((w&&w.d)||'En rojo')+'</span>',n:'Sin foto · no cuenta en contra',p:'Todavía no llegó'})[e]); }).join(''))+
      blo('Qué hace falta', par('Tu mínima', o.mi>0?bs(o.mi):'Sin cargar')+par('Vendido', bs(o.bs))+par('Qué suma', 'Colchones Titanio'))+msj('La regla','Se cobra si llegás a tu mínima y no tenés nada en rojo los lunes. La foto de las 08:00 avisa; la de las 21:00 decide.')+bot2('Revisar los cinco controles','ListChecks','M25.ver(\'check\')')); },
  /* 💰 la comisión, la proyección y los escalones */
  calc:function(){ if(!comVendVe()) return; var o=misComisionDatos(S.v); if(!o || o.cerrado) return; var G=comEscSigue(o.ym, o.v), m=mesN(o.ym), pc=esc(ccmPcTxt(o.pc));
    lad('calc','','Tu comisión','Award', hero('Comisión de '+m+' hasta hoy', bs(o.to), o.sig ? 'Te faltan '+arriba(o.sig.falta)+' para el '+esc(ccmPcTxt(o.sig.pct)) : 'Estás en el escalón más alto')+
      blo('La cuenta', par('Vendido', bs(o.bs,1))+par('Tu escalón', pc)+par('Comisión del '+pc, bs(o.co,1))+par('Bono Titanio', bs(o.bo,1))+(Math.abs(o.aj)>0.005?par('Ajustes de meses cerrados', bs(o.aj,1)):'')+par('Total', bs(o.to,1),'m25-par-t'))+
      blo('Detalle', ren('Award','Tus escalones','El % se aplica a todo lo vendido en el mes','M25.ver(\'niv\')')+ren('Medal','Bono Titanio','Tu panel cada lunes','M25.ver(\'sem\')',o.bo>0.005?bs(o.bo):'')+(G?ren('ChartNoAxesCombined','Si seguís así','Estimado al cierre del mes','M25.ver(\'sig\')',bs(G.to)):'')+ren('ReceiptText','Las ventas que cuentan',cuantos(o.n,'venta'),'M25.ver(\'gr\',\'todo\')',bs(o.bs)))+(o.escOk?'':msj('Provisorio','La escala del mes todavía no está confirmada.','a'))); },
  sig:function(){ if(!comVendVe()) return; var o=misComisionDatos(S.v), G=o && !o.cerrado ? comEscSigue(o.ym, o.v) : null; if(!G) return;
    lad('sig','','Si seguís así','ChartNoAxesCombined', hero('Comisión estimada al cierre', bs(G.to), 'Si mantenés tu ritmo de '+mesN(o.ym))+blo('Ventas', par('Vendido hasta hoy', bs(o.bs))+par('Venta que faltaría sumar', bs(r2(G.bs-o.bs)))+par('Total proyectado', bs(G.bs),'m25-par-t'))+
      blo('Comisión estimada', par('Comisión del '+esc(ccmPcTxt(G.pct)), bs(G.co))+par('Bono Titanio', bs(G.bo))+(Math.abs(o.aj)>0.005?par('Ajustes', bs(o.aj)):'')+par('Total estimado', bs(G.to),'m25-par-t'))+msj('Es una estimación','Sale del ritmo de tu marca. El cierre usa tus ventas de verdad.')); },
  niv:function(n){ if(!comVendVe()) return; var o=misComisionDatos(S.v); if(!o || o.cerrado) return; var Q=comEscPasos(o.em, o.mi, o.pr), on=0; Q.forEach(function(x, i){ if(o.bs>=x.desde-0.005) on=i; }); n=n===undefined||n===''?on:Number(n); var q=Q[n]||Q[on];
    var ran=function(i){ return i ? 'Desde '+bs(Q[i].desde)+(Q[i+1]?' hasta antes de '+bs(Q[i+1].desde):'') : (Q[1]?'Menos de '+bs(Q[1].desde):'Todo el mes'); }, falta=r2(q.desde-o.bs);
    lad('niv',n,'Escalones de comisión','Award', hero(n===on?'Tu escalón de hoy':'Escalón '+(n+1)+' de '+Q.length, q.pct>0?esc(ccmPcTxt(q.pct)):'0%', ran(n), n===on?'':'a')+blo('Todos los escalones', Q.map(function(x, i){ return ren(i===on?'CircleCheckBig':'Award', (x.pct>0?esc(ccmPcTxt(x.pct)):'0%')+(i===on?' · estás acá':''), ran(i), 'M25.ver(\'niv\','+i+')','',i===n?'on':''); }).join(''))+
      (falta>0.005 ? msj('Te faltan '+arriba(falta)+' para este escalón','Ahí tu comisión sería de '+bs(r2(q.desde*q.pct/100))+', más el bono y los ajustes si corresponden.','a') : msj('Con '+bs(o.bs)+' estás en el '+esc(ccmPcTxt(o.pc)),'El % de tu escalón se aplica a todo lo vendido en el mes.','ok'))+bot2('Ver mi comisión','Award','M25.ver(\'calc\')')); },
  /* 🎯 */
  pre:function(){ var o=null, D=null; try{ o=misComisionDatos(S.v); }catch(e){} try{ D=metaDiaDatos(S.v); }catch(e){} if(!o || o.cerrado) o=null; var met=o?o.meta:0, M=delMes(), R=M.R, que=o && o.metaQue==='pres'?'presupuesto':'mínima', mm=mesN(R.mes); if(!(met>0)) return;
    lad('pre','','Tu '+que,'Target', hero(o.llego?(que==='mínima'?'Mínima alcanzada':'Presupuesto alcanzado'):'Vas por el', Math.floor(o.bs/met*100+1e-9)+'%', o.llego?'Lo superaste por '+bs(o.deMas):'Te faltan '+arriba(o.falta), o.llego?'':'a')+
      blo(cap(mm), ren('Truck','Entregas','','M25.ver(\'gr\',\'ent\')',bs(r2(R.bs-(R.bsTie||0))))+((R.bsTie||0)>0.005?ren('Store','Tienda','','M25.ver(\'gr\',\'tie\')',bs(R.bsTie)):'')+par('Total del mes', bs(o.bs))+(o.mi>0?par('Tu mínima', bs(o.mi)):'')+(o.pr>0?par('Tu presupuesto', bs(o.pr)):''))+
      (D ? blo('Cargado hoy · '+bs(r2(D.hoy+D.otro)), (D.hoy>0.005?ren('CalendarDays','Suma a '+mesN(D.ym),cuantos(D.nHoy,'venta'),'M25.ver(\'gr\',\'hoyA\')',bs(D.hoy)):'')+(D.otro>0.005?ren('CalendarClock','Suma a '+mesN(D.otroYm),cuantos(D.nOtro,'venta'),'M25.ver(\'gr\',\'hoyB\')',bs(D.otro)):'')||'<p class="m25-va">Hoy todavía no cargaste ventas.</p>')+blo('Cómo sale la meta de hoy', '<div class="mdd-como">'+metaDiaCuentaHtml(D)+'</div>') : '')+
      msj('Qué entra en '+esc(mm),'Lo que se entrega en el mes y las ventas de tienda. Las reparaciones y las reposiciones no cuentan.')); },
  /* 🎟️ */
  cupo:function(){ var px=proximoDiaEntrega(), L=S.mine.filter(function(p){ return p.fecha===px && !p.entregado && !esVentaTienda(p) && !esBorrador(p); }), cu=function(t){ var l=limTurno(px,t), u=cuposUsadosTurno(px,t); return l>0 ? [Math.max(0,l-u)+' libres', u+' de '+l+' ocupados'] : ['Cerrado','']; }, a=cu('AM'), b=cu('PM');
    lad('cupo','','Cupos de entrega','CalendarDays', '<div class="m25-tu">'+[['Sun','Mañana · AM',a],['Sunset','Tarde · PM',b]].map(function(x){ return '<div>'+ico(x[0])+'<span>'+x[1]+'</span><b>'+x[2][0]+'</b><small>'+x[2][1]+'</small></div>'; }).join('')+'</div>'+
      blo('Tus entregas del '+esc(nxDiaTxt(px)), L.length ? L.map(function(p){ return pv(p, esc(turnoDe(p)||'')+' · '+esc(p.zona||'sin zona')); }).join('') : '<p class="m25-va">No tenés entregas ese día.</p>')+'<div class="m25-ra">'+bot2('Nuevo pedido','Plus','closeModal();tabNuevoPedido()',1)+(L.length?bot2('Avisar a los clientes','BellRing','closeModal();NX_M1_ABIERTA=true;renderMis();misIrA(\'nx-m1\')'):'')+'</div>'); },
  stock:function(){ var L=S.mine.filter(function(p){ return !p.entregado && !esVentaTienda(p) && !esBorrador(p) && !esATC(p.oc); }).sort(function(a,b){ return String(a.fecha||'9')<String(b.fecha||'9')?-1:1; });
    lad('stock','','La mercadería de tus pedidos','PackageCheck', msj('Lo que falta entregar', cuantos(L.length,'pedido')+' sin entregar. Lo que diga «no hay» hay que avisárselo al cliente.','ok')+blo('Por entregar', ren25(L, function(p){ return pv(p, fdia(p)+' · '+(p.productos||[]).filter(function(x){ return x && x.desc; }).map(function(x){ var e=misProdEstado(p,x); return esc(x.cant||1)+' × '+prodT(x)+(e.t?' <em class="m25-e-'+e.c+'">'+esc(e.t)+'</em>':''); }).join(' · ')); }))); },
  flete:function(){ var M=delMes(), L=M.L.filter(function(p){ return enviosDe(p).length; }), pend=L.filter(function(p){ return envioPorCobrar(p)>0.005; });
    lad('flete','','Recargos de entrega','Truck', msj(pend.length?cuantos(pend.length,'recargo')+' sin reportar':'Todo reportado', pend.length?'Cuando lo cobres, entrá al pedido y tocá «Cobré el flete».':'No quedan recargos por reportar. El flete se controla aparte del valor de los productos.', pend.length?'a':'ok')+
      blo('Con recargo este mes', L.length ? L.map(function(p){ var f=envioPorCobrar(p); return pv(p, fdia(p)+(f>0.005?' · <em>falta reportar</em>':' · reportado'), bs(suma(enviosDe(p),function(c){ return c.monto; }),1)); }).join('') : '<p class="m25-va">Este mes no pusiste recargos.</p>')); },
  fil:function(){ lad('fil','','Filtrar pedidos','SlidersHorizontal', blo('Mostrar', FIL_ORD.map(function(k){ var d=MIS_DEFS.filter(function(x){ return x.k===k; })[0]; if(!d) return ''; var n=S.mine.filter(d.test).length, on=MIS_FILTER===k; if(d.soloSiHay && !n && !on) return ''; return ren(FIL[k][1], esc(FIL[k][0]), '', 'closeModal();M25.filtro(\''+k+'\',1)', String(n), on?'on':''); }).join(''))); }
};
function ver(k, x){ try{ if(VER[k]) VER[k](x); }catch(e){ if(window.console) console.error('m25 lado', k, e); P.prox=null; toast('No se pudo abrir ese detalle.','err'); } }
/* cada «está al día» abre lo suyo */
function okVer(t){ return /Contabilidad/.test(t)?'\'ctl\',\'av\'':/factura/i.test(t)?'\'ctl\',\'fac\'':/Ubicaciones/.test(t)?'\'ctl\',\'ub\'':/Kommo/.test(t)?'\'ctl\',\'ko\'':/stock/.test(t)?'\'stock\'':/Recargos/.test(t)?'\'flete\'':/cobrar/.test(t)?'\'gr\',\'todo\'':/próximo día|avisados/.test(t)?'\'cupo\'':/efectivo/i.test(t)?'\'efe\'':''; }

window.M25={ ver:ver, abre:abre, cierra:cierra, antes:function(){ if(P.on) P.y=posLado(); }, volver:volver, pintar:pintar, apagar:apagar, armado:function(){ return armado; }, chips:chips, lista:lista, dock:dock, irLista:irLista,
  bot:function(){ var a=bot(); if(armado && a!==undefined && a!==$('m25-bot').hidden) renderMis(); },
  modo:function(m){ ls('me_mis25_modo', m); cambia(); lista(S.L); dock(); },
  filtro:function(k, ir){ var d=$('m25-dock'), pega=d && d.getBoundingClientRect().top<=((parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--hdr-h'))||0)+2); setMisFiltro(k); if(ir || pega) setTimeout(irLista, 30); },
  verOk:function(){ S.okab=!S.okab; renderMis(); }, grupo:function(k, ab){ S.abre[k]=ab; lista(S.L); }, verMas:function(k, n){ S.tope[k]=n; lista(S.L); },
  campos:function(){ S.fil=!S.fil; renderMis(); if(S.fil){ var i=$('mis-vendedor'); if(i && innerWidth>=900) i.focus(); } }, plegar:function(){ S.pleg=!S.pleg; ls('me_mis25_pleg', S.pleg ? diaNegocio() : ''); renderMis(); var b=document.querySelector('.m25-pl'); if(b) try{ b.focus({ preventScroll:true }); }catch(e){} },
  tapar:function(){ ls('me_mis25_tapa', ls('me_mis25_tapa')==='1' ? '0' : '1'); renderMis(); },
  efectivo:function(){ ver('efe'); },
  subir:function(){ try{ scrollTo({ top:0, behavior:quieto()?'auto':'smooth' }); }catch(e){} } };
})();
