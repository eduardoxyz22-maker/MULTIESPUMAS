# MULTIESPUMAS — Dashboard de Ventas Heaven Colchones

Dashboard automático de pipeline de ventas para **Heaven Colchones**, publicado en GitHub Pages y actualizado desde Kommo CRM.

> **IMPORTANTE**: antes de trabajar, leer **`BITACORA_CLAUDE.md`** — contiene el historial de decisiones,
> la semántica de las métricas (cohorte vs caja, fila "Cerrados de meses anteriores"), los playbooks
> operativos (regenerar meses cerrados, destrabar GitHub Pages) y los pendientes.

## URL del dashboard
https://eduardoxyz22-maker.github.io/MULTIESPUMAS/ — siempre muestra el MES EN CURSO (hora Bolivia, UTC-4).
Meses cerrados: botón **Historial** → `panel_YYYY_MM.html`.

## Arquitectura

- **`generar.py`** — Script Python (stdlib pura) que:
  1. Llama a la API de Kommo (`eanez.kommo.com`) — leads del mes, mes previo, ventana amplia de 300 días (pipeline + ventas por fecha de contrato), usuarios y eventos
  2. Calcula KPIs: conversión por cohorte, canales, origen manual/bot, rendimiento y disciplina por vendedora
  3. Inyecta `window.PANEL_DATA` (JSON) en `panel_template.html` y escribe `index.html`, `panel.html` y `panel_YYYY_MM.html`
  4. Con `--month M --year YYYY` regenera SOLO el archivo histórico de ese mes (no pisa el index)
  - ⚠️ Los límites del mes (`m_start`/`m_end`/`p_start`/`p_end`) llevan `tzinfo=BOL_TZ` (UTC−4,
    §4ew): un datetime naive con `.timestamp()` se interpreta en la zona del runner (UTC en
    Actions) y el mes cortaba a las 20:00 de Bolivia. No volver a crearlos sin tzinfo.
  - 🛡️ **Una lectura de Kommo que falla NO publica** (§4mi, 25/10, auditoría CRM-01; PUBLICADO `cd0c73d`): `fetch_paginated` anota en `_FALLAS` y
    `main` sale con `sys.exit(1)` antes de armar nada → no se escribe el panel, el workflow no hace commit y el publicado queda con su
    último dato bueno. Lo que puede faltar sin mentir va con `esencial=False` (contactos, razones de pérdida, catálogo). ⚠️ Una lectura
    NUEVA es esencial salvo que se diga lo contrario. 👥 La vendedora del mes anterior sin nada este mes entra al FINAL del equipo con 0,
    `soloPrev` y meta 0 si no está en `VENDOR_CFG` (CRM-03). `tests/test_generar_integridad.py` (Kommo de mentira, carpeta temporal).
  - 🛒 **Las ventas del panel SIN ficha en Kommo entran** (mejora 335, 15/11; dueño: *«cerrado si ya se entregó… si no estaremos a la espera de que
    el vendedor anote»*; PUBLICADO 16/11 con la página 2026-11-16-a): con la MISMA lectura del panel de las metas (`panel_leer`, no esencial), `ventas_panel_sin_ficha`
    toma las ventas del equipo de Heaven (`VENDOR_CFG` + `PANEL_HEAVEN` = `MARCAS` heaven) sin ATC/RPT/sistema/borradores/`CONTA_EXCLUIR`, por el
    día en que se CARGARON (`ts`, = «Fecha contrato» que escribe la 91). Entregada (✅, fecha ya pasada o venta de tienda) = cierre + cerrado +
    pipeline; sin entregar = solo pipeline. Monto = `venta_total` (= `ventaTotal`; `parseMonto`, `r2` de JavaScript). No se suman: con `klead` o id
    `kommo-<lead>`, ni la que tiene celular (últimos 8) + vendedora de una venta de Kommo que nadie reclama (lead en Compradores o tarjeta de la
    bandeja, ≤45 días; una por lead). Mes anterior igual (MoM parejo). Se ve aparte: `v.panel`/`D.panelSinFicha` {c, bs, p, pbs}, fila de canal
    «🛒 Venta sin ficha en Kommo» (`carry` + `panel`), «🛒 +N sin ficha» / «🛒 N por entregar», la ficha y el resumen de WhatsApp. ⚠️ Un vendedor
    nuevo de Heaven va también en `PANEL_HEAVEN`; si cambia `ventaTotal`/`parseCobros`/`fueraDeConta`, cambia acá (`test_generar_integridad` §17-25,
    `test_panel_meta` §5 con `--solo-datos-335`). Del panel solo salen números: nunca clientes, celulares ni OC.
    🧾📄 **Con factura o remisión cuenta en el mes en que se ANOTÓ** (dueño, 15/11: *«si está marcada facturada cuenta como cierre en el mes por
    más que se entregue en el siguiente»* y *«con nota de remisión tb cuenta… va en el mes que se marcó que se facturó o hizo la nota de
    remisión»*): `_panel_clasificar` — factura o remisión («F»/«R» + N°, `_panel_doc`) → cierre el día en que se anotó (`fdocT`, que la página
    guarda desde el 15/11 con `setDocVenta`: el primer guardado completo, corregir no lo cambia; sin él, el de la carga); «cuenta en <mes>» (`vmes`)
    → el de la carga; entregada → el de la ENTREGA (`eF` o la fecha). Vale lo PRIMERO, nunca antes de la carga; lo pendiente sin documento →
    pipeline del mes EN CURSO (mira hasta `PANEL_VENTANA_MESES`=6 atrás).
    ⚠️ **«Pueden estar dos veces»: SOLO AVISO** (§4qe, 16/11; dueño, con Maria Flores: *«si agrega el aviso en el dashboard»*): una venta de Kommo de
    ESTE mes (`won`, «Fecha contrato» del mes) que nadie unió ni es gemela + una venta del panel sin ficha de la MISMA vendedora por el MISMO monto (±1,
    `kommo_tels` lleva `bs` = `price`) a ≤ `PANEL_PARECE_DIAS`=60 → `parece` → `v.panelDoble` {n, bs, c}, `D.panelSinFicha.dobles/doblesBs`, alerta
    ámbar, «⚠️ N ¿dos veces?» bajo los cierres (tabla y tarjeta), la ficha (`pdTxt`), el resumen y WhatsApp. 🚫 **No resta nada**: el monto solo se
    equivoca (en la bandeja, 25 de 144). Se arregla uniéndolas en el panel («Sí, es la misma»). Con la planilla real: Maria 3, Bs 25.200.
    `test_generar_integridad` §26 (`--solo-datos-335-dobles`), `test_panel_meta` §6.

  - 🤝 **LOS CIERRES Y MONTOS DE LOS DOS DASHBOARDS SALEN DEL PANEL** (23/12, dueño: *«en el panel facturado no coincide con el dashboard y habíamos quedado que
    debe coincidir»*; servidor `2026-12-23-g`, PUBLICADO 23/12): UNA cuenta, `tabVentas_` del `.gs` (acción `ventasTablero`, sin clave: solo totales por vendedor y mes) =
    `pryEntDatos` de Proyección (`tests/test_tablero_ventas.js` compara página y servidor). `ventas_panel.py` la hornea y **`ventas-panel.js`** la vuelve a pedir AL ABRIR el
    dashboard (los dos archivos, iguales en este repo y en MULTIESPUMAS-VISCARRA; `test_ventas_panel.js` compara Python y JavaScript). Reemplaza la suma de la 335: esa cuenta
    queda solo de respaldo si el servidor no contesta. Cerrado = entregado o facturado; pipeline = vendido. De Kommo quedan leads, etapas y respuestas; lo que Kommo no
    tiene cerrado va en el renglón «🧾 Ventas del panel sin cerrar en Kommo». La evolución usa el panel desde agosto. ⚠️ Si cambia `pryVentas`/`pryEntCerrada`, cambia `tabVentas_`.

- **`panel_template.html`** — Template React (JSX precompilado a `React.createElement`; validar con `node --check` sobre los bloques `<script>` antes de commitear). Tema claro, header teal `#00B5AD`.

- **`.github/workflows/panel.yml`** — Workflow principal: crons 14:00 y 21:00 UTC (10:00/17:00 Bolivia), push a `generar.py`/`panel_template.html`, y botón manual con inputs opcionales `month`/`year` para regenerar meses cerrados. El bot `heaven-bot` commitea el HTML regenerado.
  - La IA horneada (`--bake-ai`) puede estar pausada para acelerar iteración — ver estado en el propio yml y en la bitácora.

## 🔐 Ninguna clave en el repo (es PÚBLICO)
El 25/10 (§4mh) la auditoría de Codex/Astra encontró la clave y el token de Trello escritos en `.claude/skills/atc-multiespumas.md` desde
mayo: se sacaron (`5bd2b5f`), pero siguen en el historial y en 16 ramas viejas. El 31/10 el dueño dijo *«olvidate de trello ya no lo usamos»*:
no volver a pedirle que los cambie. Antes de commitear
un `.md`, una skill o un ejemplo de consola, que no lleve ninguna clave, token ni contraseña: van en los secretos de GitHub o en las
Propiedades del script.

## Credenciales Kommo
- Subdominio: `eanez`
- Token: secret `KOMMO_TOKEN` de GitHub Actions (env var; NO está en el código). Expira ~2026-10-28.

## Panel de pedidos (`pedidos.html` + `google-apps-script.gs`)
- **02/10, §4hh — pagos, retiros, arqueos, entregas y stock durables.** `guardarDurable`
  conserva y verifica el intento ANTES del transporte para `persistPedido`, `persistRetiro`,
  `guardarArqueo`, `guardarStock` y `toggleEntregado`; también mientras espera otro envío.
  La confirmación o rechazo retira solo el JSON enviado, nunca una corrección posterior por id
  u hora. Se mantienen sellos/bases/fusiones. `_altaPendiente` es prueba LOCAL de un retiro
  nuevo cuya respuesta se perdió; no se manda a Apps Script. Sin almacenamiento no envía y avisa.
  `tests/test_guardado_operaciones.js`: 62/62; contra `92ff404`, 33 rojos. Diez suites existentes:
  454 comprobaciones. No cambian permisos, reglas ni `.gs` (`2026-09-30-a`). Recargar tras publicar.
  - **Revisado el 02/10 a la tarde (§4hi, batería entera 126/126, 4.764) y corregido — publicado 02/10 16:21, `f491137`**: **`colaEsperando()`** = la cola
    SIN los ids con envío en vuelo o en espera; la usan el pie (`updateFooter`), `renderColaAviso`, `misReintentarCola` y el
    modal «Quedó en cola». Sin eso, como la fila entra a la cola ANTES de mandarse, cada guardado normal decía «1 sin
    enviar · reintentar» y «todavía NO llegó a la planilla» mientras viajaba. `apiSave` repinta el pie en `fin`. ⚠️
    `flushPending`, `autoRefrescar` y `filaSistemaEnVuelo` siguen con `getPending()` entera, a propósito. `prepararDurable`
    borra `NO_ENCOLAR[id]` (un «en espera» detrás de un rechazo firme decía «liberá espacio»). `test_guardado` M7.
    ⚠️ Codex publica en `main` sin la batería entera: correrla acá antes de dar por bueno lo suyo.
- **02/10, §4hg — guardado durable, borrador y reintento (autorizado por el dueño).** El formulario
  conserva en `LS_PEND` la misma fila/id/revisión ANTES de `apiSave`; si no puede verificar la copia,
  no envía. Una respuesta definitiva retira SOLO el JSON enviado; un error de red no pisa una
  corrección más nueva. `flushPending` no duplica ids en vuelo y devuelve cuántos rechazó el servidor.
  El pie usa `misReintentarCola`: cola vacía por rechazo NO es éxito. `confirmarReemplazoForm` pregunta
  antes de sustituir un pedido nuevo a medio llenar al editar o completar uno de Kommo; Cancelar
  vuelve al formulario intacto. `tests/test_guardado_durable.js`: 41 comprobaciones aisladas.
  No cambia el `.gs`: sigue `2026-09-30-a`; basta recargar la página publicada.
- 🔐 **La clave del equipo, preparada para el VIERNES 27/11** (23/11, dueño: *«ok anotalo y tengo listo para el viernes, ese día lo haré»*;
  explicación con capturas: https://claude.ai/artifact/XVAshNjCFQZ1z1oMyNrUuy). El servidor NO cambia (la 21-a ya sabe pedirla). En DOS FASES:
  `herramientas/clave_equipo.gs` (archivo APARTE del proyecto) ▶ `generarClavesUnaVez` inventa `PANEL_KEY_PROXIMA` y `ADMIN_KEY_PROXIMA`
  (10 letras sin 0/o/1/l/i; si ya había ADMIN_KEY, esa) y las muestra en una ventana de la planilla, nunca en el registro; el servidor
  todavía NO las pide → cada uno la carga con **Mis pedidos → 🔐 Clave del equipo** (`#mis-clave-btn`, `misClaveBtnPintar`; con el servidor
  abierto dice «todavía no la pide»; el botón de Administración está detrás de la contraseña) → ▶ `activarClavesUnaVez` (ADMIN_KEY y después
  PANEL_KEY) · ▶ `desactivarClavesUnaVez` vuelve a como hoy · `cambiarClaveEquipoUnaVez` si alguien se va. Las herramientas mandan la clave:
  `generar.py` y el diagnóstico y el verificador con el secreto **`PANEL_KEY`** de GitHub (en `panel.yml`, `diagnostico-lectura.yml`,
  `verificar-cruce-ventas.yml`; sin él, el dashboard pierde las metas y las ventas sin ficha del panel pero publica igual); la carga de
  pedidos por correo (`cargar_pedidos.py`, corre en la sesión de Claude) de `PANEL_KEY`/`ADMIN_KEY` o `~/.claves_panel.json` (fuera del
  repo; `adminKey` solo al forzar) y corta con un mensaje si el servidor dice `clave`. `traer_kommo.py` no cambia (`kommoLeads` va con su
  propia clave, antes de la del equipo). Pruebas: `tests/test_clave_equipo.js` (el archivo aparte + el `.gs`, 29; también con GS=la 21-a),
  `tests/test_clave_equipo_pagina.js` (5), `tests/test_claves_herramientas.py` (7). El botón y las herramientas PUBLICADOS el 23/11 con la página 2026-11-23-e (la de la 23-h); `cargar_pedidos.py` y su prueba siguen solo en la rama.
- 🔐 **Un «clave» suelto no pide la clave** (09/12, dueño: *«en otras pc debe estar saliendo y es un problema»*; página 2026-12-09-e): con una clave GUARDADA, el primer `clave` se confirma con `getlog` a los 4 s (`claveConfirmar`, `_probarClave`); solo si también dice `clave` sale la ventana. Causa: `claveNo_` del `.gs` vuelve a leer las Propiedades, y si la primera lectura falló y la segunda no, contesta `clave` en vez de `busy`. La clave no cambió desde el 27/11. `tests/test_clave_confirmar.js` (8; 2 rojas contra la 09-d).
- El backend puede exigir la **clave del equipo** (`PANEL_KEY`, propiedad del script) en toda lectura/escritura;
  sin ella configurada queda abierto y el panel lo avisa en rojo. **En espera por decisión del dueño (05/09/2026):
  no configurarla hasta que él lo pida.** Con `PANEL_KEY` puesta, forzar un día cerrado exige además
  `ADMIN_KEY` (bitácora §4cg). Kommo usa `KOMMO_HOOK_KEY` aparte.
  Ninguna clave va en el código ni en commits. Detalles y orden de despliegue: bitácora §4ce.
- Cambios al `.gs` NO se publican solos: el dueño hace Implementar → Nueva versión. Subir `SCRIPT_VERSION`,
  `SCRIPT_VERSION_ESPERADA` (página) y `ESTA_VERSION` (adentro de `probarAntesDeImplementar`) juntos: `test_servidor` §11
  compara la primera con la última (el 28/09 lo atajó).
- **🔒 El candado del servidor: qué SÍ y qué NO** (§4dt, `2026-09-10-a`). `doPost` toma
  `LockService` con `waitLock(30000)` — necesario para **guardar** y **borrar**, veneno para
  todo lo demás, porque el panel entero espera. Quedaron **fuera** del candado, a propósito:
  · **`list`** (`readAll` es un solo `getValues`: foto atómica, y cada dispositivo lee al
  entrar y cada minuto — era el cuello de botella);
  · **todo lo que le pregunta a Kommo** (`borradorDeLead_` hace hasta 4 llamadas de red por
  venta, y el **webhook** de Kommo entra a cada rato — el cron del repaso dice 10 min pero
  GitHub lo demora a ~3,5 h): `kommoProcesar_` arma los borradores afuera y
  toma el candado solo para escribir. ⚠️ `leadYaCargado_` se **revalida dentro** del candado:
  ahí vive la garantía de no duplicar (desde 29-b, con UNA lectura `kSnapshot_` para todos los leads). Si no hay nada que escribir, ni lo toma.
  · Fotos y geocode ya estaban afuera. La carpeta de fotos se busca **una vez**
  (`FOTOS_FOLDER_ID` en propiedades). ⚠️ El `setSharing` **por archivo** se mantiene: es lo
  que sostiene que `lh3.googleusercontent.com/d/<id>` muestre la foto sin sesión (§4cd).
  `tests/test_servidor.js` sección 7 mide el **orden** con dobles que anotan cada paso: contra
  el `.gs` viejo fallan 4 y el detalle dice el bug (`candado → kommo → suelta`).
  - **📥 Kommo en el `.gs`, segunda vuelta** (§4et, `2026-09-20-a`): (1) **«Descartar»
    descarta de verdad**: `doDelete` de un `kommo-<lead>` lo anota en la propiedad
    `KOMMO_DESCARTADOS` (`{lead: día}`, 60 días, tope 300) y el repaso lo saltea como
    `descartado` — antes lo volvía a crear en el próximo repaso. (2) El repaso «ya estaba» **no
    toma el candado** ni habla con Kommo adentro: `repararNombrePrep_` (afuera) +
    `repararNombreAplicar_` (adentro, revalida). (3) El **repaso de GitHub encola** como el
    webhook (`kommoLeads` → `kommoEncolar_(ids,'repaso')`, respuesta `diferido:true`) y
    `traer_kommo.py` **exige `origen:'repaso'`** (un `ok:true` ajeno corta la corrida).
    (4) `busy` **no vacía la cola** (`kColaQuitar_` solo con `ok!==false`) y el resumen lo
    dice. (5) El `busy` del webhook **no va a Rechazos** (`doPost` devuelve el camino Kommo
    directo). (6) Productos por `metadata.catalog_id`, una consulta por catálogo. Sección 10 de
    `test_servidor.js` (19 dientes contra el `.gs` viejo) y `tests/test_traer.py`.
- **📡 `doGet` de afuera** (§4du, `2026-09-10-b`): el 10/09 Ejecuciones mostró un `doGet` cada
  3-4 s, de 3-5 s cada uno (la planilla entera), con los `doPost` del panel en 0,5 s. **Nada
  del repo llama al `/exec` con GET** — es alguien de afuera, sin identificar, y sin
  `PANEL_KEY` se lleva la lista de clientes. Ahora cada GET se **anota** (`getRegistrar_`:
  nombres de parámetros, nunca valores) y la respuesta sale de **`CacheService`** 20 s
  (`GET_CACHE_SEG`, trozos de 64 KB); guardar/borrar/borrador la invalidan
  (`getCacheOlvidar_`). El `list` por POST no usa caché. ⚠️ En el test, el doble de
  `CacheService` devuelve UNA instancia. Sección 8 de `test_servidor.js`.
  - **🔎 Quién lee, visible sin Cloud Logging** (§4dv, `2026-09-10-c`): al dueño Ejecuciones
    **no le despliega** las filas de `doGet` y «Registros de Cloud» está en gris, así que el
    `console.log` no le sirvió. Cada GET se anota además en la **caché** (`get_log`: últimas
    40 firmas + conteo por firma = nombres de parámetros + ruta; `Session.
    getTemporaryActiveUserKey()` recortada a 6 letras como «dispositivo»; de dónde salió la
    respuesta: caché/hoja/clave/cerrado) y, **como mucho una vez por minuto**, un resumen va a
    las **Propiedades del script** `GET_RESUMEN`/`GET_ULTIMOS` (se leen en ⚙️ Configuración
    del proyecto). El panel lo pide con `{action:'getlog'}` → Administración → **📡 ¿Quién
    lee la planilla?** (`verLecturasGet`/`renderGetLog`: cuántas, desde cuándo, cada cuánto,
    por firma, y qué hacer). **`GET_CERRADO=1`** en Propiedades cierra la puerta GET **sin
    reimplementar** (`{error:'get_cerrado'}`, sin leer la hoja; el panel no usa GET). ⚠️ El
    registro va sin candado: dos GET a la vez pueden pisarse una anotación, es diagnóstico.
    Nunca valores de parámetros (pueden ser claves). Sección 9 de `test_servidor.js` +
    `tests/test_getlog.js`.
- **🤝 Dos dispositivos a la vez: stock, arqueo y borrar** (§4fz → **§4fz-b**, `.gs` `2026-09-23-b`,
  **la PÁGINA se publicó el 25/09 a las 15:04 de Bolivia** (`394f74c`, feriado, con el equipo sin trabajar) **y otra vez el 26/09 a las 10:11** (`a8e3c5e`: §4gb + §4gc) **y a las 11:27** (`e2e613a`: §4gd). **El 26/09 ~10:15 el dueño implementó la 23-b** (probar ✅, stock 20.932/50.000; versión anotada para volver: **30**, la 20-a) **y ~11:35 la `2026-09-26-a`** (probar ✅, stock 22.208/50.000 = 44 %; 🔒 Cerrar día dice «versión 2026-09-26-a» sin línea gris) **y el 28/09 ~15:24 la `2026-09-28-a`** (§4gp: probar ✅, stock 22.642/50.000 = 45 %; Cerrar día dice «versión 2026-09-28-a» sin línea gris) **y el 30/09 entre las 12:35 y las 12:44 la `2026-09-30-a`** (§4he: probar ✅, stock 22.638/50.000 = 45 %; el diagnóstico de las 12:46 la leyó comprimida y con lo cambiado, las dos cuentas «da ✅»; la página, 12:46). **Volver atrás de la 30-a** = ✏️ a la **versión 34** (la 28-a) Y pegar la 28-a (`4ded824…`, 1980 líneas). **Volver atrás de la 28-a** = ✏️ a la **versión 33** (la 26-a) Y pegar la 26-a (`ea81bb0…`, 1965 líneas); de la 26-a, a la 23-b de esa mañana (número sin pasar) Y pegar `14dec98…` (1956 líneas). Rige la protección entre dos equipos del stock/arqueo y de los días cerrados/carga). `tests/test_concurrencia.js`
  (50) monta el `.gs` real + navegadores con reglas `lose/drop/busy/hold`, recargas y pestañas.
  · **`__stock__` y `__arqueo_cuadre__`**: el servidor 23-b solo las guarda con `juntar:1` y el sello
  (sin `juntar` → `actualizar`, sin tocar la hoja). El panel manda SIEMPRE la memoria (`sisPlegar`),
  que es **de cada pestaña** (`sessionStorage` `ME_SIS_V2`: stock, arqueo y `SIS_BASE`; sobrevive a
  recargar esa pestaña), `STOCK_CARGADO`/`ARQUEO_CARGADO`, y cada fila lleva `_base`/`_dev` (la
  pestaña)/`_t` (no viajan): una fila de OTRA pestaña o de un panel viejo se junta antes.
  ⚠️ No volver a sincronizar pestañas con el evento `storage`: reemplazar la memoria con la de la
  otra pestaña borraba cambios propios sin guardar. Y en un test de dos pestañas, la segunda tiene
  que ESPERAR a ver la cola de la primera (el localStorage entre pestañas llega con retraso). Ante `conflicto` junta
  (`sisFusionarYGuardar`) y reguarda; si la hoja tiene EXACTAMENTE lo mandado, es un ok tardío.
  ⚠️ **Toda mutación del stock termina en `guardarStock()`**, y **un campo NUEVO de `STOCK` tiene
  que entrar en `stockFusionar`** (si no, la primera junta lo pierde).
  · **La junta va por id** (idempotente: juntar dos veces el mismo cambio no lo cuenta dos): entradas
  y pedidos con id (los viejos reciben uno FIJO al leer, `v:…#n`), historial por contenido.
  **Las recepciones son una lista** (`q.recs`); ⚠️ una llegada nueva se anota con
  `stockRecsDe(q).push(stockRecNuevo(u,f))` + `stockNormalizarRecepciones(STOCK)`, **nunca restando
  a mano** de `g.u` ni sumando a `e`: la entrada (`rec:1`), la resta del origen (`g[de].rs` contra la
  foto `g[de].t`) y lo pendiente salen de ahí. Conteo con hora (`c.t`) y `stockEntradaVale`.
  · **Borrar**: todo borrado de una fila que la persona VIO pasa por `borrarEnServidor(copia)`: espera
  un guardado propio en el aire, la saca de la cola, relee (si cambió no borra: `{conflicto, actual}`),
  borra con el sello y ante un error pasajero reintenta una vez; si no se sabe, `incierto` y **no se
  repone**. El `.gs` 23-b rechaza un borrado sin `rev` de una fila sellada (`actualizar`).
  · Lo que NO queda protegido está en la bitácora §4fz-b («no decir todo protegido»).
  · 🚨 **El 23/09 subir el `.gs` 23-a dejó a TODO el equipo sin conexión** («no hay conexión con
  Google» en todos a la vez): se volvió a la versión anterior desde ✏️ (el diálogo NO mostraba
  «Ejecutar como»/«Quién tiene acceso»: cambió solo la versión). **Causa confirmada**: Ejecuciones
  decía `Script function not found: kommoRepaso` — el pegado del `.gs` NO entró entero. El dueño
  lo había copiado **del archivo que le mandé por el chat** (`SendUserFile`).
  🚫 **NUNCA mandarle el `.gs` por el chat para que lo copie**: la vista del chat corta un archivo
  tan largo (~100 KB). Siempre el enlace **raw de GitHub FIJO A UN COMMIT**, que es texto plano entero
  (`https://raw.githubusercontent.com/eduardoxyz22-maker/MULTIESPUMAS/<sha completo>/google-apps-script.gs`;
  el de una RAMA se cachea 5 minutos y puede dar la versión vieja), y decirle en qué línea y con
  qué termina (`}`, con `return borrador;` antes) para que lo compruebe.
  ⚠️ **Volver atrás en ✏️ es a la versión ANOTADA antes de implementar, nunca «la anterior» a
  ciegas**: la versión del 23/09 quedó guardada en Google y es el pegado roto.
  · 🧓 **La página VIEJA y la nueva a la vez** (revisión del 24/09, bitácora §4fz-b): la vieja
  reescribe el stock sin `rs`/`t` y su «Llegaron» solo sube `q.ru`. **`stockLeerDePanelViejo`** lo
  reconstruye al leer (foto sin `rs` = recepciones de esa fila ya restadas; `q.ru` de más =
  recepción `legacy:d<n>`), y **una fila sin `_dev` se junta con la regla «viejo»** (`sisJuntarFila`
  → `fusionarViejo`: en lo compartido gana la planilla). ⚠️ Toda recepción «legacy» se reconoce con
  **`stockRecLegacy(r)`**, nunca con `r.id==='legacy'`. El arqueo anotado antes de tener la planilla
  usa de base el espejo (`ARQUEO_ESPEJO_TXT`). `tests/test_transicion.js` monta la página vieja
  desde git (`ebc3eab`).
  · 📏 **El stock va en UNA celda y Google corta en 50.000 letras**: el `.gs` contesta `celda_llena`,
  `probarAntesDeImplementar` lo mide y el panel avisa pasadas las 45.000. **Medido el 02/10 (§4hl, PUBLICADA 02/10 17:26, `5caebd6`)** con el catálogo
  real en tres almacenes: el **82 % son las fotos** (`u` + `cod` de PTF, Banzer e IM), que no crecen con el tiempo; lo único
  que crecía eran los pedidos a fábrica recibidos (`p`, ~10 %). **`stockPodar(S, hoy)`** (02/10, dueño: «hazlo»): recibido
  hace < `STOCK_RECIBIDOS_DIAS`=45 entero; más viejo, solo como MUESTRA (`stockMuestraDe`: id, k, u, tipo, de, fab, f, r,
  enConteo —sin `recs/ru/total/esp`—) y solo si lo mira alguna cuenta (últimas `STOCK_MUESTRAS` llegadas de su fábrica con
  empates, el pedido más nuevo de su producto, o una recogida que `g[de].rs` todavía nombra); a `STOCK_RECIBIDOS_TOPE`=120,
  nada. ⚠️ **La misma poda en los tres caminos** (`leerStock`, final de `stockFusionar`, `filaStock`): la junta por id revive
  lo que un lado sacó y sale podado otra vez. `STOCK_MUESTRA_DIAS`=60 reemplaza el 60 a mano. **No se podan `cod`**
  (`stockClaveInv` los usa también para códigos del catálogo, `stockCorteViejo`, `productoDeAlmacen`, `saldoCodigosAlmDe`,
  `stockCodRecordar`) **ni `rs`**: si hay que bajar de verdad, la decisión siguiente es `cod`. Hoy la poda achica poco (el
  stock se usa desde el 07/09): acota el crecimiento. `tests/test_stock_podar.js` (39; las cuentas dan lo mismo que la
  regla vieja hoy y a +50 días).
  · **Publicar = pegar y probar el `.gs` ANTES de publicar la página, todos F5, recién ahí
  implementar** (bitácora §4fz-b «Publicar»).
  ⚠️ **Los disparadores (`kommoRepaso` cada 5 min, `kommoProcesarCola`, el barrido de fotos) corren
  el código GUARDADO en el editor, no la versión implementada**: el repaso de Kommo quedó parado
  desde las 11:24 aunque el panel ya andaba. **Volver atrás son DOS cosas**: ✏️ → versión anterior
  Y pegar el código anterior en el editor. **Antes de implementar**, `probarAntesDeImplementar()`
  desde el editor (arriba de todo en el `.gs` 23-b, solo lectura) tiene que decir «✅ Se puede
  implementar». Procedimiento completo: cabecera del `.gs` y bitácora §4fz-b «Publicar».
- **📦 Stock y reposición** (bitácora §4cn, §4co y §4cp): fila del sistema `__stock__` con JSON
  `{c,e,p,a,g,al}` (conteo del almacén de logística, entradas, pedidos a fábrica, uniones,
  existencias de los otros almacenes, qué es cada almacén). La identidad de un producto es
  `stockInfo(x)`: catálogo `CODIGOS` por código o por nombre (palabras del catálogo ⊆ nombre,
  misma medida), y `prodRankKey` solo como crudo.
  - **El depósito se carga subiendo el reporte «EXISTENCIAS ALMACEN» del sistema de Moreno**
    (📥 Subir existencias). `PRODUCTOS TERMINADOS FAB.` = de ahí salen los camiones = «en
    depósito»; `IM - PRODUCTOTERMINADO` = la fábrica = «en fábrica», **no se suma**.
  - ⚠️ Ese generador escribe el XML con **comillas simples** y pone la cantidad en una columna
    **sin encabezado** — ver §4cp antes de tocar `xlsxHoja` o `existLeer`.
  - 📚 **Los tres almacenes en UN Excel** (§4lp, 16/10, dueño: *«logística me está pidiendo usar esta planilla que ya trae los 3
    almacenes»*; PUBLICADO 16/10 11:10, `92d08ff`): el mismo reporte con un bloque por almacén (`105003 | PRODUCTOS TERMINADOS FAB.` … `TOTAL : | … | 523`) y
    arriba «Almacén Inicial / Final : IM». ⚠️ **Lo publicado hasta `6a55598` lo toma ENTERO como IM con los tres SUMADOS** (1.648 el 16/10).
    `existSecciones` parte los bloques (cierran con su «TOTAL :» del mismo almacén), `existLeer(filas, almForzado)` lee cada uno con el
    nombre del BLOQUE (manda sobre el encabezado) y `existLoteDe` arma la cola **`EXIST_COLA`**: la vista previa de cada almacén, uno
    detrás del otro y en el orden del archivo (PTF → Banzer → IM), con «N de M», «Usar … y seguir con X», «⏭ Saltar» (`existSaltar`) y
    «Cancelar todo» (`existCancelar`). Mismo control y misma regla del día que subir tres Excel. El TOTAL del bloque distinto de lo leído
    se avisa (`totalReporte`). Un archivo sin bloques sigue igual. `tests/test_existencias_tres.js` (17; 15 rojas contra `6a55598`).
  - 🛏️ **Las almohadas** (§4lq, 16/10): no había cruce entre la 50x70 (CD1403, «ALMOHADA») y la 50x90 (CD1459, «ALMOHADA FIBRA
    SILICONADA»); el «0 y 17» era la 50x70 en Banzer con más vendido sin entregar que stock. Los nombres quedan (dueño: *«1 no»*). La
    NASA que se vende es la **CH1195** (ALM/NASA); **CH1244, CH2533 y CH1246 entraron a `CODIGOS` con el nombre del Excel y SIN medida**
    (PUBLICADO 16/10 11:42, `27f0134`, Pages OK): así su clave es la misma que ya tenían en el stock y no se parten. `PRY_NO_UNIDAD` lleva `TRAVESSEIRO` y `NASA` (si no,
    la Proyección las contaba como colchones). `tests/test_almohadas_nasa.js` (20).
    · 📐 (14/12, dueño, con la CH2533 y la CH1244 en «Otros… 50×90» → «📐 MEDIDA ESPECIAL» con 120 y 44 en almacén: *«ESE PRODUCTO HAY EN ALMACÉN»*) un código de la lista SIN medida
      no es «medida especial» si su clave tiene stock (`saldoMedidaEspecial`: el código dice qué producto es). La CH1244 y la CH2533 llevan **`mv:"50x70"`**
      (la medida de VENTA, del sistema): escribir el código pone 50x70 y otra medida avisa «el código es de 50x70» (`saldoCodigoOtro`, `mv:true`).
      ⚠️ `mv` NO es `m`: la clave del stock sigue sin medida. `test_almohadas_nasa` §5 (NA20-NA24).
  - 🎨 El encabezado del «📋 Plan de stock» va CLARO con letra oscura (§4lp, 16/10, dueño: *«fondo negro, letra gris… no leo»*): el
    `thead th` general es negro, y una tabla que ponga su color de letra en `th` tiene que poner también su fondo. `tests/test_stock_contraste.js`.
  - **🤖 Revisión automática** (§4cq, §4cr): `stockAsignar()` reparte el stock entre los
    pedidos pendientes **por fecha de entrega** (FIFO) y marca solo ✔ hay / 📥 recoger de
    Moreno / ✗ no hay. Una línea que no se cubre entera NO reserva nada. No toca líneas 🏭,
    entregados, borradores ni productos sin contar. El resultado se ve **fijo** arriba de la
    tabla (`renderRevisionFija`) y los tildes se escriben recién al Aplicar.
  - **Nombres**: «Acá en fábrica» (de ahí salen los camiones) y «Moreno» (hay que ir a
    buscarlo). El corte guarda **hora**, y al subir el Excel se pregunta si ya incluye las
    entregas de ese día (`STOCK.c.inc` → `stockDesdeSalidas()`), en vez de adivinar.
  - **Recoger ≠ fabricar**: `STOCK.p` lleva `tipo:'recogida'|'fabrica'`. Una recogida tarda
    1 día, no cuenta para medir el tiempo de fábrica, y al llegar **suma acá y resta de
    Moreno**. §4cr explica qué se tomó de la versión que trajo el dueño y qué no.
  - **Lo que NO entra al stock** (§4cx): `stockCuenta(p)` deja afuera filas del sistema,
    borradores de Kommo y **🎧 ATC** (son reparaciones: no se vende otro colchón), y
    `esProdDeTienda(x)` deja afuera **protectores, sábanas, mantas, cubrecamas y MDF** (se
    entregan en tienda, no se piden a fábrica). Se cuentan y se muestran como fichas para
    que no parezca que el panel los perdió.
    ⚠️ `PROD_TIENDA` es **lista negra a propósito**: los colchones del catálogo casi nunca
    dicen COLCHON (TITANIO LATEX, MEMORY FLEX), así que una lista blanca no sirve.
    ⚠️ MDF lleva guarda `PROD_MUEBLE`: una **cabecera/respaldar de MDF sí se fabrica**.
    🛍️ **Las BOLSAS (empaque) tampoco** (§4iu, dueño 09/10: *«sacalas del stock»*): `PROD_EMPAQUE=/^BOLSAS?\b/`, solo al EMPEZAR el nombre.
  - 🛏️ **Los MILA de ROHO son uno solo** (30/11, dueño: *«los códigos de los colchones balance mila si lo tenés… unilo en el panel»*; página
    2026-11-30-a): en `CODIGOS` CH2481/CH2482 «MILA» 105/140, DCHRPCM160181 «MILA» 160 (código de ROHO: no está en el almacén), CH2492/CH2493
    «SOMIER ROHO MILA» 140/160 (nombres del Excel: la clave del stock no cambia) y en `PROD_ALIAS` los nombres de ROHO («BALANCE ORTOPEDICO …
    MILA», «BALANCE ORT 2 PLZ …», «COLCHON MILA 2.0», «SOMIER 2 PLZ … MILA», «… AZUL … MILA»). Antes el Balance 140 decía stock 0 con 11 en
    PTF + Banzer. `tests/test_mila_unir.js` (9; 5 rojas contra lo de antes).
  - **Dos códigos son dos productos** (§4cy): un renglón del Excel con un código que
    `CODIGOS` no conoce queda con su **nombre crudo** (`stockClaveCruda`: sin medida adentro,
    sin relleno, medida aparte) y nunca se suma «por parecerse». `stockEnCatalogo` exige
    misma **familia** (SOMIER/RESPALDAR/ALMOHADA/FORRO…), no adivina en empates ni cuando
    sobra una palabra de otro producto; y el nombre exacto del almacén gana sobre el
    catálogo. `medidaDeTexto` entiende «2,0 - T.A.», «1,5 [Pr.]», «140*190».
    `tests/test_identidad.js`. Para verificar con los Excel reales: prueba en el scratchpad,
    nunca en el repo (público).
  - **`x:1` en `CODIGOS` = ya no se fabrica** (§4cz): el ESPECIAL JUNIOR (CH1075/76/78) es
    otro colchón que el antialérgico (CH2391–CH2396) y está discontinuado. `stockDescontinuadoK`
    por clave puntual; `stockCariocaDescontinuado` (§4dc) por NOMBRE para Carioca
    Río/Premier/Bahía, así que un código nuevo de esas líneas queda cubierto solo. Se
    reparte y se vende lo que queda, pero nunca entra en «hay que fabricar» (aviso `agotado`).
  - **Rotación: 3 entregas del EQUIPO, y Eduardo afuera** (§4da → §4dg → **§4dj, la definitiva**):
    🔁 **(02/11/2026) LA MITAD (2) QUEDÓ SUPERADA por el dueño (§4od, más abajo): los pedidos de Eduardo SÍ cuentan,
    los mayoristas (Tienda Amiga, Copacaba, Luis Franco) y los internos (`CONTA_INTERNOS`) quedan afuera.** La mitad (1)
    —3 entregas distintas— sigue igual. Lo que sigue en este bloque es la historia de cómo era hasta el 01/11.
    `STOCK_VENTANA`=15 días, en 3 tramos de 5. **DOS condiciones, las dos del dueño, y las dos
    tienen que cumplirse**: (1) al menos `STOCK_VENTAS_MIN`=**3 entregas distintas** —no
    unidades— en la ventana (*«una única entrega o 2 en 1 mes no es tener rotación, eso es
    pedido único»*, 07/09, reclamado de nuevo el 09/09 al ver el MORFEO —15 unidades en UNA
    entrega— en «🚨 PEDIR YA»); (2) **los pedidos de Eduardo nunca cuentan**
    (`stockPedidoUnico`, `vendidosUnicos`) — ni ritmo, ni reserva, ni mensaje a fábrica; lo
    suyo vendido y sin entregar sí se cubre. ⚠️ Esta regla dio la vuelta entera tres veces
    entre el 07 y el 09/09 (el comentario de `STOCK_VENTAS_MIN` guarda la historia con las
    frases textuales): **no tocar ninguna de las dos mitades sin que el dueño lo pida**.
    🏬 **La única excepción, pedida por el dueño el 28/09 (§4gm, publicada 28/09 15:02, `7fe7551`): las ventas de Eduardo A
    MULTICENTER sí cuentan** como las del equipo (`stockEduardoMulticenter`), con los mismos umbrales.
    Eduardo a cualquier otro cliente sigue afuera. Ver «🏬 Eduardo a Multicenter» más abajo.
    `vendidosRotacion`/`nVentasRotacion`/`sem` son solo del equipo (+ Eduardo a Multicenter). `o.rotacion`: `baja` (<3
    entregas del equipo) no estima ningún ritmo, `porDia`=0, margen=0, `cubrir`=0 — aviso
    📦 `unico` (UN solo aviso; el cartel agrega «· Eduardo» cuando `stockSoloEduardo`).
    `media` (≥3 entregas, poco volumen) sí estima, margen FIJO (`STOCK_COLCHON`), `cubrir`=3.
    `alta` (≥15 unidades del equipo Y en ≥2 de los 3 tramos) confía en el desvío: el margen
    escala hasta 5 días, `cubrir`=`STOCK_CUBRIR`(7). Lo vendido y sin entregar (`comp`) se
    cubre igual en las tres: no se estima, está vendido.
    Ej. real (09/09): 21 unidades del equipo en **15 entregas** en 15 días → 1,4/día × (3
    fábrica + 2 margen + 7 reserva) = 16,8 − 6 en depósito = **pedir 11** aunque haya solo 3
    sin entregar: es la reserva por rotación, no un error. Con esas mismas 21 unidades en 1 o
    2 entregas, no se pide nada.
    ⚠️ `porDiaReal` es la cuenta cruda DEL EQUIPO; `stockSobra`/`stockMesesSobra` usan
    `porDiaTodo` (todo lo que salió, Eduardo incluido): «plata parada» mira para atrás.
    También de 91ddcd8 (§4de): un «✗ no hay»/«📥 recoger» con fecha pasada sigue comprometido
    (lo SIN marcar con fecha pasada sigue = salió, §4co); lo ya pedido no se pide dos veces
    (aviso `pedido` + «confirmar la llegada»); recepciones parciales (`q.ru`, `q.total`).
    `revisarStock`/aviso `revisar` (§4dc): si hay más marcado «✔ hay» a mano que lo que dice
    el inventario, avisa ANTES de proponer una reposición sobre un saldo que no cierra.
    `tests/test_rotacion.js` (secciones 1-2 = pocas entregas, 6 = Eduardo), `test_circuito.cjs`,
    `test_stock_rotacion.cjs`.
  - **➕ Lo vendido sin entregar se SUMA al ritmo, no «el mayor»** (§4ii, 08/10, dueño: *«NO PUEDE PASAR ESTO… por eso venimos
    sin stock»*; PUBLICADA 08/10 17:56, `e533511`): `stockNecesario = comp + porDia × (fábrica + margen + reserva)`, `nec15` y el `consumo` de
    `stockProyectar` igual. Con `max` el ESPECIAL SEMIORTOPEDICO (9 vendidos, 0,9/día, 4 en Banzer, 2 en Moreno) pedía producir 3;
    ahora 11 (+ 2 de Moreno); desde §4iy (piso de 4 días de fábrica) 12 (+ 2). El mes que viene (`mesNec`) sigue con el mayor: lo probable ya incluye lo vendido. ⚠️ No volver al
    `max`. `tests/test_proyeccion_suma.js` (9).
  - ⚠️ **Hay DOS §4od**: la del stock (esta, de otra sesión, `cea26bd`; la que nombran el código y las pruebas) y «📅 Administración
    abre en «Hoy»» (31/10). En la bitácora, «§4od (STOCK, la otra sesión)» va arriba de §4oi.
  - **🧑‍💼 Eduardo adentro; mayoristas e internos afuera** (§4od, 01-02/11/2026; dueño: *«los pedidos de Eduardo cuentan como demanda,
    menos los que van a Tienda Amiga, José Carlos Copacaba y Luis Franco»* y, el 02/11, *«los internos, todos afuera»*; PUBLICADO
    02/11/2026, `cea26bd`). **Reemplaza la mitad (2) de §4dj** («los pedidos de Eduardo nunca cuentan»). `stockPedidoUnico` sigue
    siendo LA regla del pedido, en este orden: 1. RPT → nunca es venta (en almohadas sí, `stockEsDemanda`); 2. **`stockEsInterno(p)`**
    → afuera: vendedor en `CONTA_INTERNOS` (ALBA, FABRICA, MULTIESPUMA/S, MORENO, ALZER, REPOSICION DE ALMACEN), con la MISMA identidad
    que Contabilidad (`cliEsInterno`, §4jd) — una sola lista; ALBA entra aunque a veces cargue ventas B2B (dueño: todos afuera);
    3. **`stockClienteFuera(p)`** → afuera: el CLIENTE con `normNombre` contra **`STOCK_CLIENTES_FUERA`** (`/\bTIENDA AMIGA\b/i`,
    `/CO(?:PA|AP)CABA/i`, `/\bLUIS FRANCO\b/i`) o el VENDEDOR en **`STOCK_VENDEDORES_FUERA`** (`['TIENDA AMIGA']`), lo venda quien lo
    venda; un «JOSE CARLOS» suelto NO es Copacaba; ⚠️ el patrón de Copacaba va SIN `\b` final a propósito (casa «COPACABANA» y «JOSE
    CARLOSCOPACABA»; 0 falsos positivos en los 1.413 clientes del 01/11); 4. Eduardo → Multicenter → demanda (§4gm, por delante de
    `stockPuntual`); 5. `stockPuntual` (Multicenter de otro vendedor, consignación, ROHO → «TIENDA n») → afuera; **todo lo demás
    —Eduardo incluido— es demanda**. Un mayorista nuevo se agrega en `STOCK_CLIENTES_FUERA` y nada más.
    · 🏪 **Eduardo → «ROHO TIENDA 1» / «roho T1» CUENTA** (dueño, 02/11): es la única señal de lo que venden las Tiendas Roho (no
    cargan venta de tienda y su RPT no es almohada). `stockPuntual` saca «TIENDA n» SOLO con vendedor ROHO (la reposición de
    Ernesto); la misma reposición cargada por Eduardo entra y la de FABRICA sale por interno. Es a propósito: no «arreglar» la
    asimetría sin el dueño.
    · Entra en TODO lo que pasa por `stockPedidoUnico`/`stockEsDemanda`: ritmo de 15 días (→ rotación, «Se corta», reserva), 30 días,
    `stockObjetivo` (μ/σ), `ventasPanelIndex`, ranking, tiendas y las zonas de «📍 Banzer o PTF». ⚠️ **Las entregas de Eduardo
    cuentan también para `STOCK_VENTAS_MIN`** (3 entregas distintas; el dueño lo aceptó); las de los internos ya no (el 01/11: ORO
    ANATÓMICO 140, PILLOW FLEX 140 y TITANIO LATEX 140 perdieron el candado). Sus pedidos a Multicenter del mismo día siguen siendo
    UNA entrega (§4gy). Lo vendido a un mayorista o por un interno y sin entregar se cubre igual (`comp`); lo que no arman es ritmo.
    `o.vendidosFuera` / `o.vendidosInt` lo cuentan; `stockUnicoEtq` / `stockUnicoQuien` dicen «mayorista» / «pedido interno».
  - **📈 Lo que rota y no cae tiene 5 días sobre el punto de pedido** (§4od, 01-02/11/2026; dueño: *«+5 días de venta en el objetivo
    de lo que rota y no está cayendo»*): en `stockObjetivo`, para colchones y somieres con objetivo, `extra` = **`STOCK_OBJ_EXTRA_ROTA`**=5
    si NO viene cayendo y `STOCK_OBJ_EXTRA`=1 si viene cayendo. **Cayendo** = la venta por día hábil de los últimos
    **`STOCK_OBJ_CAIDA_VENTANA`**=15 días hábiles COMPLETOS (`o.objMuCorta`; dueño 02/11: 15, no 10; sin histéresis) es menor que
    **`STOCK_OBJ_CAIDA_UMBRAL`**=0,75 × la de los 26 completos (`o.objMuLarga`), con la MISMA serie (`o.objDia`: fecha de venta,
    `pryDiaHabil`). ⚠️ **El día en curso queda afuera de la prueba** (`V.hoyHabil`; `objDia` junta un día de más, `V.nSerie`; un domingo o feriado, lo
    vendido hoy se descuenta del último día hábil, `o.objHoyNoHabil`): con hoy a medias la clase saltaba entre la mañana y la tarde. La μ del objetivo (punto de pedido) sigue incluyendo hoy, como la regla
    validada de §4ls. Justo en el 75 % no cae; con μ = 0 no cae. Deja `o.objClase` (`rota` / `cayendo` / `almohada`), `o.objCaida`,
    `o.objSinHoy`. Almohadas siguen con `STOCK_OBJ_EXTRA_ALMOHADA`=5; lo que no rota y lo discontinuado siguen sin objetivo.
    ⚠️ Nada se calcula aparte: 7 / 15 / 30 días, el mes, «Pedido a producción» y «Qué va a dónde» salen de `o.objS` como antes (bajar
    `STOCK_OBJ_EXTRA_ROTA` a 1 los baja a todos); «Se corta» no se mueve (sigue con `o.porDia`).
    · 🧮 (17/11, dueño: *«¿Pedir 3 rota +5? ¿En total 8 o cómo?»*) «Tener» es el TOTAL (ya incluye la reserva): la etiqueta dice solo «rota» /
      «cayendo», abajo «ya con N días de reserva · pedir cuando queden X · libre Y» y lo libre negativo «faltan N para lo vendido»
      (`stockObjReservaTxt`, `stockLibreTxt`); la leyenda arranca diciéndolo. Los números no cambiaron.
    · En el Plan, la celda «Tener» lleva la etiqueta `.pl-clase` («rota +5» turquesa / «cayendo +1» gris, `stockObjClaseHtml`) y, al
    lado de «cayendo +1», **«¿cayó o faltó?»** (`stockObjFalto`: hoy quedan ≤ 1 para cargar, o en la ventana hubo «✗ no hay»
    (`o.objNoHay`) o hechos a pedido 🏭 (`o.objAPedido`)) — SOLO AVISO, no cambia ningún número. La leyenda, «Cómo se calcula»
    (`stockObjClasePorque`) y la copia para la fábrica (`stockObjReglaTxt`) lo dicen.
    · Con la planilla del 01/11 (c+s, «7 / 15 / 30 d / dic / 15 d + dic»): 42/145/387/674/819 → **64/187/430/685/872**; 28 con
    objetivo, 25 rota y 3 cayendo (ORTOPÉDICO SUEÑA 140, SEMIORTOP. 140, ESPECIAL SEMIORTOP. 140, con stock: caída real).
  - **📅 El 24/09/2026 no se trabajó** (§4od): entra a `FERIADOS_PASADOS` → `pryDiaHabil` (proyección y `stockObjVentana`;
    septiembre = 24 días hábiles). `FERIADOS` (entregas, cupos, `.gs`) no cambia. ~~SOMIER BAHIA BEIGE y NEGRO discontinuados~~ → **desde el 14/12 se FABRICAN** (dueño: *«los somier bahía sí se fabrican,
    son para Tienda Amiga… quita lo de ya no se fabrica»*): `STOCK_DESC_NOMBRES` quedó VACÍA (el mecanismo por nombre sigue para otra línea).
    · `tests/test_demanda_objetivo_od.js` (53). Cambiadas A CONCIENCIA: `test_rotacion` §6, `test_eduardo_multicenter`, `test_banzer_ptf`
    §2, `test_adm_alta` §3, `test_stock_final_cuenta` FC4, `test_circuito.cjs`, `test_stock_reunion` RN-U37, `test_stock_rev2_cuanto`,
    `test_producir`, `test_proyeccion_suma`, `test_stock_rev2_calculo`, `test_stock`, `test_proyeccion` §18, `test_rev30_proyeccion` §2.
  - **🎄 Fin de año: Sueña y ROHO con +1 del 20/12 al 15/01** (§4oe del STOCK, 15/12/2026, PUBLICADO con la página 2026-12-15-b; dueño, 02/11: *«anótalo para recordarme y hacerlo en la fecha que
    mencionas»*). ⚠️ Hay DOS §4oe: el precio obligatorio (31/10) y este. En `stockObjetivo`, con `todayStr()` entre **`STOCK_FINDEANIO_DESDE`**='2026-12-20' y
    **`STOCK_FINDEANIO_HASTA`**='2027-01-15' (inclusive), un colchón o somier que rota y NO cae y cuyo bloque de «Qué producir» (`stockBloqueDe`) está en
    **`STOCK_FINDEANIO_MARCAS`** (Sueña, ROHO) lleva `STOCK_OBJ_EXTRA` (+1) en vez de `STOCK_OBJ_EXTRA_ROTA` (+5): `o.objFinAnio`, clase sigue «rota». Heaven, las
    almohadas y lo que cae no cambian. El 16/01 vuelve solo a +5. Se ve en el Plan («rota» + «fin de año +1», `.pl-cl-finanio`), «Cómo se calcula», la leyenda
    y la regla copiable (`stockFinAnioTxt`, `stockFinAnioHoy`). Por qué: la simulación del 01-02/11 dio ~360 u de lo que rota al 31/12 con +5 (≈ 17 días
    hábiles de venta de enero; ROHO ~24, Sueña ~17): en enero Sueña y ROHO venden la mitad que en diciembre (ERP 2025) y «cayendo» tarda 5-8 días hábiles.
    Para otro año, cambiar las dos fechas. `tests/test_fin_de_anio.js` (13).
  - **⚠️ Si volvés a tocar `STOCK_VENTANA` o los umbrales de rotación**: revisá que ningún
    texto quede con un número hardcodeado (pasó dos veces, §4dc — «4 semanas» sobrevivió un
    cambio de ventana entero) y que los fixtures de `test_stock.js`/`test_rotacion.js`, que
    reparten entregas en días fijos, sigan cayendo DENTRO de la ventana nueva.
  - `tests/test_stock.js`, `tests/test_existencias.js` y `tests/test_revstock.js` (fixtures
    sintéticos: el repo es público y el inventario real no va ahí).
  - **🏭 Qué producir** (§4dr, 10/09): cuadro arriba de la tabla de stock, un bloque por
    fábrica —**Heaven → Industrias Moreno (`MORENO`), ROHO/FLEX/PEDIC → Industrias Moreno
    también pero en bloque aparte (dueño, 21/09), Sueña → Multiespumas (`MULTI`)**
    (`MARCA_FABRICA`)— y por producto **7 días** (= `o.fabricar`
    de la tabla, una sola verdad), **15 días** (acumulada, nunca menor) y **el mes que viene**
    (ritmo de `STOCK_VENTANA_MES`=30 días con la MISMA regla de rotación, × los días del mes,
    menos lo que queda el día 1; el `PRODUCIR_1RA`=70% para la 1ª quincena — «si en
    septiembre se vendieron 70 soft, en octubre el 70% para la primera quincena»). Solo
    unidades: el dueño no quiere plata ahí. La marca sale del NOMBRE del catálogo
    (`stockMarcaDeNombre`; lista de los catálogos del sistema que viven en `rotacion.html`),
    si no de la última fábrica pedida (`o.fab`), y si no → «❓ Sin fábrica asignada». Sin
    conteo no se calcula nada. ⚠️ El respaldo «por la última fábrica» recorre
    `PRODUCIR_BLOQUES` **en orden**, no las claves de `MARCA_FABRICA`: dos marcas comparten
    fábrica (Heaven y ROHO), y el que no dice su marca tiene que caer en Heaven. El pie «por medida» se **toca y despliega los modelos** que la componen
    (`producirMedida`, estado en `PRODUCIR_MED_ABIERTA`); la medida del pie va unificada por
    `producirMedidaEtq` («130X190CM» = `130x190`). Cada bloque scrollea dentro de `.prod-wrap`
    (`max-height:70vh`) para que el encabezado quede **clavado arriba** y el TOTAL **abajo**:
    ⚠️ `position:sticky` sin una caja con altura tope NO se clava en nada — se clava contra el
    scrollport más cercano, que sin `max-height` se va entero con la página (le pasa también
    a la tabla grande de stock). `tests/test_producir.js` (56, reloj clavado en el 10/09/2026).
    ⚠️ `rotacion.html` (12/08, matriz Ene-25 a Jul-26, proyección a 5 meses con backtest)
    es una FOTO: no se alimenta sola y el dueño no quiere subir reportes; por producto se
    equivoca 62% a un mes (13% en el total), así que no sirve para pedir por producto.
  - **📦 La fila del stock en vuelo manda la memoria** (§4ev): `filaSistemaEnVuelo(id)`
    (`saveReciente` o en la cola) frena el `STOCK=leerStock(stk)` de `leerCierresDeLista` —y
    el `ARQUEO=parseArqueo(...)`— mientras haya un guardado en curso; antes un `list` tardío
    borraba la recogida recién anotada y la siguiente anotación la borraba del servidor.
    `autoOcupado` incluye `stock`; `mergePending` no mete filas del sistema en `STATE`.
    ⚠️ En un test de «en vuelo», el doble de `apiSave` NO anota `SAVE_ULTIMO`: usar el
    `apiSave` real y simular `apiPost` (`tests/test_adm_alta.js`).
  - **Recogida cerrada desde el Excel** (§4ev): `confirmarImportExist` resta lo pendiente de
    `STOCK.g[de].u[k]` como «Llegaron»; si no, Moreno se cuenta dos veces.
  - **`ventasPanelIndex` sin `stockPedidoUnico`** (§4ev): la historia mensual del plan del mes
    va sin Eduardo, puntuales ni RPT (regla de §4dj; el cartel del cuadro lo dice). Desde §4gm (28/09, publicada 15:02): **con** las ventas de Eduardo a Multicenter, que ya no son `stockPedidoUnico`.
  - **📥 De qué almacén se va a buscar** (§4ey): la marca del producto es `x.chk='im'` +
    **`x.chkDe`** con el almacén (vacío = IM, el de siempre: nada de lo viejo se migra) y,
    si la línea salió de DOS almacenes, **`x.chkDes`** = `[{de,u}]` con el desglose.
    `recogerLista()` arma un botón por almacén en la ficha — IM + los de `STOCK.g` + los de
    `RECOGER_EXTRA` (hoy vacío: Banzer pasó a `ALM_SALIDA`, §4ge), sin repetir; `recogerCorto(x)` es el nombre para un
    renglón («Moreno», o «IM 3 + BANZER 1») y `recogerLugaresTxt(p)` para el pedido entero.
    `stockAsignar` reparte por almacén (`imAlm`/`tomarIM`) y devuelve el desglose, no un
    nombre. ⚠️ Si `enOtros` trae unidades sin el desglose `otrosAlm`, se cuentan como IM: no
    se pierde stock.
    - **🥇 El orden lo dictó el dueño (21/09) y no se toca sin que lo pida**: *«primero a la
      mano en fábrica que es de donde salen los camiones, luego banzer y si no hay pedir
      fabricar a IM o recoger de IM»*. O sea **acá en fábrica → Banzer → IM**: IM es la
      FÁBRICA además del almacén, su stock repone a todos los demás y se gasta al final.
      El depósito se descuenta antes de `tomarIM`; dentro, el orden es `pref` → **el que la
      cubre entera** → **el que NO es IM** → el que más tenga. ⚠️ «Cubre entera» va ANTES que
      «IM último»: partir una línea son dos viajes.
    - ⚠️ **IM y «Industrias Moreno» son EL MISMO LUGAR** y hay que unificarlos: el histórico
      (`chkDe` vacío) y el del Excel (`IM - PRODUCTOTERMINADO`). **Todo** lo que compare o
      guarde un almacén pasa por `recogerCanon` (IM/Moreno → `''`) y **`recogerMismo`**, que
      además acepta que un nombre contenga al otro («Banzer» a mano vs «01-05-006 ALMACEN
      BANZER» del Excel). Sin eso: «Recoger de Moreno + IM» en un solo galpón, ningún botón
      encendido en la ficha, y marcas huérfanas el día que suban un Excel nuevo.
    - `cambia` mira la marca **y el lugar** (`recogerMismosLugares`): si no, un cambio de
      almacén se proponía en la tabla y Aplicar no lo tocaba.
    - `almMal` (cartel ámbar en la revisión) avisa cuando una marca a mano apunta a un
      almacén que no tiene esas unidades: se reservan del otro igual, pero se dice.
    - ⚠️ La tira de botones no puede llevar `flex:none` —con seis botones se sale de la
      pantalla del celular— y el nombre del botón va recortado a 12 letras.
    - ⚠️ **Los nombres largos del reporte de Moreno**: el de Banzer es
      `01-05-025  Almacen Distribucion Banzer` (27 letras, dos espacios tras el código) y el
      corte a 22 lo dejaba como «Almacen Distribucion …», **sin la palabra Banzer** — dos
      botones para el mismo lugar y las marcas a mano huérfanas. `stockAlmCorto` saca primero
      las palabras que no distinguen (`ALM_GENERICAS`) y recorta después; `recogerClave` va
      por el nombre **entero**, nunca por el corto. ⚠️ En `ALM_GENERICAS` no van «PRODUCTOS»
      ni «TERMINADOS»: dejaban el almacén de logística como «FAB.».
    - **Dónde está ≠ dónde se hace** (dueño, 21/09): las líneas FLEX/PEDIC se fabrican en
      Moreno pero pueden estar guardadas en Banzer o Multiespumas. La fábrica sale de
      `MARCA_FABRICA`, el lugar de `STOCK.g` + `x.chkDe`. No se mezclan.
    `tests/test_banzer.js` (55).
  - **🛏️ «PILLOWPEDIC» de ROHO = PILLOW PEDIC** (07/12, dueño: «sí, uní los pillow pedic»; PUBLICADO 07/12, versión 2026-12-07-d): un renglón más en `PROD_ALIAS`, como FORTEFLEX/PILLOWFLEX/DYNAMICPEDIC. Los 42 códigos DCHRP… de ROHO ya caían en nuestro producto; quedan sin unir el MILA 160 (sin código nuestro), «ANTIALERGICO 180x190» y «CARIOCA BAHIA 140X190» sin código (el dueño pasa los códigos). `tests/test_alias_pillowpedic.js` (5).
  - **🛏️ Sueña: los nombres de Carioca son los de la lista de precios de hoy** (07/12, dueño: *«el carioca bahía se sigue vendiendo… lo que hay ahí es lo que sigue en venta con su nombre actual»* y *«somier bahia negro se fabrica solo a pedido para tienda amiga… son productos aparte»*; PUBLICADO 07/12, versión 2026-12-07-d): en `CODIGOS` los códigos viejos llevan el nombre de la lista y sin `x:1` — CARIOCA BAHIA (colchón) = **SUEÑA PREMIER DELUXE**, CARIOCA PREMIER = **CONFORT PLUS**, CARIOCA RÍO = **SUEÑA ESSENTIAL**, SOMIER CARIOCA PREMIER = **SOMIER SUEÑA**, SOMIER BAHIA sigue; +CH1299, CD1948, CH20532. Lo escrito a mano con el nombre viejo va por `PROD_ALIAS`. `STOCK_DESC_NOMBRES` queda SOLO con SOMIER BAHIA BEIGE/NEGRO (a pedido de Tienda Amiga: nunca «hay que fabricar»). Lo único discontinuado del catálogo es el ESPECIAL JUNIOR (`x:1`). Con la planilla real: las unidades totales no cambian, 13 renglones se juntan; CONFORT PLUS 140 pasa de fabricar 14 a 0 (había 23 con el nombre viejo en Moreno). Cambiadas a conciencia: `test_stock` §1, `test_stock_reunion` RN-U51, `test_demanda_objetivo_od` F2, `test_circuito`, y `test_producir`/`test_stock_oferta` usan el ESPECIAL JUNIOR como «lo discontinuado». SMART y SOFT: el dueño no sabe, quedan como estaban. `tests/test_suena_nombres_viejos.js` (17).
  - **🔎 El buscador del stock vive en la barra de arriba** (§4hp, 05/10, PUBLICADO 06/10 12:37, `3443703`; dueño: *«no hay un buscado en stock»*): el
    `<input id="stk-q">` está en la barra fija de `#stock-overlay`, fuera de `#stock-body`, y `renderStockFiltros` NO lo dibuja
    (deja un chip «🔎 «q»»). Con algo escrito, `renderStock` esconde los cuadros grandes (`renderStockHoy`, `renderRevisionFija`,
    `renderProducir`, `renderTiendas`) y pone el cartel `#stk-buscando`; se borra la búsqueda y vuelven. ⚠️ No volver a dibujar
    el campo dentro de la tabla (quedaba 1.100-1.400 px abajo, nadie lo encontraba) ni a mover el cursor al final en el refoco
    de `renderStock`: la barra no se redibuja, el cursor se queda donde está. `stockFiltroLimpiar` vacía también el campo de
    arriba y `abrirStock` lo sincroniza con `STOCK_FILTRO.q`. `tests/test_stock_buscador.js` (22; 9 rojas contra `64bcb37`).
  - **📍 Banzer o PTF: qué tener en cada depósito según dónde se entrega** (§4ht, 07/10, PUBLICADA 07/10 15:10, `2c5ad8c`; la línea del dueño, 17:33, `faff9a0`; informe para Codex en `RESPUESTA_CLAUDE.md` §33; dueño: *«según
    los focos de calor de entrega y rotación… tener el stock a la mano según la zona de entrega»*). Botón en la barra de Stock →
    `abrirAlm` (`#alm-overlay`, z 3100). **Solo mira**: no marca pedidos ni toca stock ni planilla.
    · Dónde quedan: `ALM_UBIC` (coordenadas escritas). PTF exacto (Plus Code 7V24+CRP); **Banzer `aprox`** (su dirección escrita:
    Google no le da el pin de un LUGAR con nombre a un programa, ni al servidor). Si el dueño manda las coordenadas, se cambian ahí.
    · `almZonaData`: entregas de 60 días (`ALM_ZONA_DIAS`) con las reglas de la rotación de Stock (`stockCuenta`, sin venta de
    tienda, sin `stockPedidoUnico`, sin `esProdDeTienda`); **lado = de qué lado de la LÍNEA DE LOGÍSTICA cae** (08/10, §4hy, PUBLICADA 08/10 12:36, `2a7c7bd`; reemplaza la del dueño del 07/10: `ALM_DIVISION`, 41 puntos de norte a sur sacados de los píxeles negros
    de su captura; `almLadoDeLinea`: izquierda/oeste → Banzer, derecha/este → PTF; a < `ALM_LINEA_BANDA_KM`=0,5 km, mitad y mitad).
    ⚠️ La línea tiene un tramo casi horizontal (El Trompillo): el lado sale del POLÍGONO del oeste (`almLineaGeo`) y la distancia
    del tramo más cercano; no volver a elegir el tramo «de la misma latitud» (daba el lado al revés en el quiebre); sin línea, el más cerca (`ALM_EMPATE_KM`); sin pin, la zona escrita
    aprendida de los pedidos CON pin (`almZonas`, ≥3). Por unidades. Las zonas que defina logística van a mandar sobre la línea.
    · **Tener = `stockNecesario(o)`**, la MISMA cuenta de `stockCuantoPedir` (sacada a función: no la dupliques). La venta de
    tienda cuenta para el tener (es rotación) pero no para el lado. Se reparte con la proporción; lo que rota poco y lo
    discontinuado no (todo en PTF); < 3 unidades ubicadas = «pocos datos».
    · Acciones: «🚚 Pasar N a Banzer» solo con lo que a PTF le sobra de lo suyo; «🏭 lo próximo que llegue»; «✋ no mandar más».
    🚫 **Nunca traer de Banzer a fábrica** (dueño, 26/09). La revisión automática NO cambió (PTF → Banzer → IM, 21/09) y **no se
    cambia todavía** (dueño, 07/10: *«aún no porque debemos definir bien con logística las zonas que abarca cada almacén»*): cuando
    logística defina zona → depósito, esa lista puede reemplazar la línea recta y, si el dueño lo pide, alimentar la revisión.
    · Los enlaces cortos que el panel no lee los abre el servidor en segundo plano (`almGeoPedir`: tandas de 20, los más nuevos
    primero, una vez por apertura de la página); lo abierto va a `MAPA_COORDS` y al teléfono. El 07/10 el servidor abrió 12 de 12
    enlaces de clientes: solo fallan los de lugares con nombre.
    · Filtro «🏪 Tener en Banzer» y el texto para logística arranca con «TENER EN BANZER (lo demás, en PTF)». Mapa: manchas en
    píxeles (15 px), `zoomSnap:0.25`.
    · `tests/test_banzer_ptf.js` (56, reloj clavado en el 07/10, Leaflet de mentira que anota lo dibujado; §11 = la línea del
    dueño). Batería con la línea: 137 suites, 5.185, 0 rojas.
    · **🗓️ El plan desplegable de 7, 15 y 30 días** (§4hv, 07/10 noche; PUBLICADA 07/10 18:10, `3f44b05`; dueño: *«qué tener en Banzer y
    qué tener en PTF para los próximos 7-15-30 días… sin cálculos de qué pedir a producción… mover más que todo a Banzer pero sin
    descuidar las entregas de PTF»*): `<details id="alm-plan">` arriba del mapa; `almPlanDe` por producto y plazo, cada lado.
    Llevar: a Banzer solo lo que a PTF le SOBRA de lo suyo (PTF nunca baja de su «tener»). Nunca de Banzer a PTF (`cubreB`:
    «pueden salir de Banzer»). «📋 Copiar el plan de N días» (`almCopiarPlan`).
    · **✏️ Segunda vuelta (§4hw, 07/10 noche, PUBLICADA 07/10 18:46, `0d20d04`)**, con el caso real del dueño (ESPECIAL SEMIORTOPEDICO, 6
    vendidos y 0 en PTF, «Traer 2»): *«traer lo que ya está vendido… MÁS lo que debería tener para los próximos días, y lo mismo
    Banzer»*, *«¿qué pasa cuando el saldo es 0 en ambos?»*, *«no "pedir"… TRAER DE MORENO»* y *«si el Excel de Moreno muestra menos,
    una alerta de "recordá revisar la producción"»*. **Tener = ya vendido en su zona (`o.compIds`, `almLadoPedido`) + `porDia`×H
    con `sB`, SUMADOS** (no el mayor: ya no es `stockNecesario`). Lo que falta se TRAE entero de la fábrica del producto
    (`almPlanFuente`: Moreno; Sueña → Multiespumas), PTF primero, con cuánto ya está vendido (`uF`). ⚠️ `almPlanAlertaDe`: si
    hay que traer más de lo que dicen los Excel de donde se trae, y existe el Excel de ESA fábrica (`almPlanAlmsDe`), «⚠️ Recordá
    revisar la producción» en la fila, arriba (con «Ver cuáles»), en el filtro y en la copia. Nunca «pedir/producir/fabricar».
    `test_banzer_ptf` §12 (→ 101; 30 rojas contra `3f44b05`).
    · **🚫 Solo los Excel del día (§4hx, 08/10, PUBLICADA 08/10 21:05, `27c8d0d`; dueño: *«no usan ese botón… simplemente cargan los saldos de almacén
    cada día; si en Moreno aumenta el saldo, ese producto se fabricó»*)**: el plan resta SOLO las recogidas de Moreno ya
    programadas (`almPlanRecogidas`), nunca lo anotado como «pedí a fábrica» (Codex F1: daba por cubierta una entrega de mañana).
    `cubreB` es acción («↪️ Cargar en Banzer…», en «Qué hacer» y en la copia, F2); sin el Excel de PTF, «⚠️ Falta el Excel de PTF»
    y nunca «cada depósito tiene lo suyo» (F3). ⚠️ No volver a restar `stockEnCaminoSeguro` en el plan. `test_banzer_ptf` → 106.
    · **🚫 Sin «🏭 Pedí a fábrica»** (dueño, 08/10: *«ellos crean su Excel y correo, quítalos»*): fuera de la barra de Stock;
    «🚨 PEDIR YA» y «🏭 Pedir esta semana» son solo aviso. `abrirStockPedido` queda sin botón. No volver a ponerlo sin que lo pida.
    Qué se habló y por qué: `INFORME_08-10.md` (leerlo antes de proponer algo que dependa de lo que logística anota a mano).
  - **Dos manos en el mismo panel** (§4dc): el dueño también usa otra herramienta de IA para
    tocar `pedidos.html` cuando yo no estoy. Sus tests (`tests/test_stock_*.cjs`) usan
    `require('playwright')` a secas + `CHROME_PATH`/`NODE_PATH` por variable de entorno —
    no la ruta absoluta que uso yo — y `correr.sh` ya los corre (antes no: buscaba solo
    `*.js`). Antes de asumir que algo está roto porque un test propio falla, verificar si
    cambió una constante compartida (como `STOCK_VENTANA`) desde otra sesión.
- **🗺️ Mapa de entregas y ubicar por la dirección** (§4dh): el mapa dibuja SOLO los pedidos
  con link en `maps`; los de ROHO entran del Excel con la dirección escrita y `maps:''`, así
  que no estaban. Ahora la barra cuenta «N sin ubicación» (`mapaSinLinkList`: del período,
  sin entregar, sin link — distinto de «sin ubicar» = con link ilegible) y el botón **📍 Ubicar
  por dirección** (`ubicarSinLinkMapa` → `ubicarPorDireccion`) manda las direcciones al
  servidor (`action:'geocode'` → `geocodeTexto`, geocoder de Google acotado a Santa Cruz) y
  guarda lo encontrado ADENTRO del pedido como `https://www.google.com/maps?q=LAT,LNG&aprox=1`.
  Ese `&aprox=1` (`esUbicAprox`) es la marca de «por la dirección escrita, la cuadra y no la
  puerta»: la muestran el globo del mapa, la tarjeta del chofer («≈ aproximada: preguntá la
  casa») y 📍 Revisar ubicaciones (sección «≈ ubicados por la dirección», y botón para ubicar
  los sin link). El importador de ROHO lo hace solo al terminar (`ubicarImportadosRoho`, caja
  `#roho-geo`). Reglas: no pisa un `maps` existente; dirección de ≥8 letras (`ubicables`);
  misma dirección = una consulta; se guarda DE A UNO (`guardarEnFila`); tope 80 por toque en
  el mapa, los más nuevos primero. `tests/test_ubicar.js`.
  ⚠️ `tests/test_roho.js` y `tests/test_existencias.js` corren contra Excel con FECHAS
  FIJAS (última entrega de ROHO 09/09/2026; reporte de existencias del 07/09/2026) mezcladas
  con pedidos de fechas relativas: se pudren solos con el calendario. Los dos tienen el reloj
  de la página clavado en el 08/09 (`page.clock.setFixedTime`). Si se cambia un Excel, mover
  esa fecha. Un test nuevo que mezcle una fecha fija con `atras(n)` tiene que hacer lo mismo.
  📍 **Waze y el Plus Code en `maps?q=`** (§4ln, 15/10): `coordsDeLink` lee `ll=…%2C…` (Waze) y el Plus Code con el «+» sin codificar
  («maps?q=8R6C+72P,+Santa+Cruz»). Las búsquedas de Google (`google.com/search?…kgmid=`) no traen ubicación: no se inventa. `test_ubicar` §5.
  **Servidor `2026-10-15-a`** (§4ln-b; IMPLEMENTADO 16/10 por el dueño, página PUBLICADA 16/10, `6a55598`; volver atrás: ✏️ a la versión
  anotada Y pegar la 14-c de `19ee2bc…`): lo mismo en `extractCoords` y, sin coordenadas, el texto de `q=`
  (`textoDeQ_`: nombre y dirección de un lugar con nombre o de una búsqueda de Google) → `geocodeTexto`, aproximado. Medido con el servidor
  ya implementado (16/10): de 21 enlaces que la página no lee, el servidor ubica **18** (antes 8); los 3 que quedan no traen nada que buscar. ⚠️ El `staticmap?center=` de la página de Maps es el centro de QUIEN PIDE (~7.700 km): no usarlo.
- **⏳ Primera carga con reintentos y cartel** (§4di): al abrir, el panel muestra la copia
  guardada en el dispositivo (`loadMirror`; en una compu nueva, nada = todo en 0) y pide la
  planilla con `cargaInicial()` → `refrescarEstado()`. Si falla, reintenta solo
  (`CARGA_INTENTOS` = 3 s, 8 s, 20 s) y el cartel `#carga-banner` (arriba de todas las
  pestañas) dice el MOTIVO en castellano (`motivoDeError`: sin red / Google devolvió una
  página / pide clave / otro) con «🔄 Volver a intentar»; `renderConnEstado` dice «Conectado»
  recién cuando el servidor contestó (`CARGA_ESTADO`), antes decía «Conectado» con solo
  mirar la forma de la URL. `refrescarEstado` deja `ULTIMO_ERROR` y, si `STATE` está vacío,
  pone el cartel en error desde cualquier refresco. `CARGA_GEN` descarta resultados tardíos
  de un intento viejo. ⚠️ En un test con la red cortada, la carga de arranque queda
  reintentando: si el test lee el cartel de conexión, que haga `CARGA_GEN++; CARGA_ESTADO='ok'`
  y limpie `CARGA_TIMER`/`CARGA_TIC` en su setup (ver `test_conflicto.js`). `tests/test_carga.js`.
  ⚠️ **Y si el test reemplaza `apiList`, también** (§4fy): el reintento de los 3 s usa el `apiList`
  del test, y si ese devuelve otra lista que `STATE` (la vacía, un fixture) le borra los pedidos
  del ejemplo a mitad de la prueba. Sola llega antes de los 3 s y pasa; con la batería cargando la
  máquina, no — `test_existencias` salió 52/3 así dos veces.
- **⏱️ Una lectura colgada se corta sola** (§4ds): `refrescarEstado` envuelve `apiList()` en
  `conTopeDuro(…, CARGA_TOPE=45 s, 'tardo_datos')`. ⚠️ **`CARGA_TOPE` tiene que ser MAYOR que
  el `waitLock(30000)` del `.gs`**: con los dos en 30 s el panel cortaba justo antes del
  `busy` del servidor y «está ocupado» no se veía nunca. `motivoDelServidor` traduce `busy`.
  La cuenta regresiva se dibuja en DOS lugares (cartel y chip): las dos laten con `cargaTic`.
  📌 Propuesto y NO hecho: sacarle el candado al `list` del `.gs` (`readAll` es un solo
  `getValues`, o sea una foto atómica: leer no necesita candado, y es la mayor fuente de
  `busy`). Exige republicar. ⚠️ Sin eso, un `fetch` que no resuelve NI
  falla dejaba el panel en «⏳ Conectando con la planilla del equipo…» **para siempre**: el
  reintento se agenda dentro del `.then` del intento anterior, así que no llegaba nunca (mismo
  agujero que las fotos, §4dq). **Solo la LECTURA lleva tope**: cortar un guardado que el
  servidor quizá ya grabó y reintentarlo a ciegas es peor. El chip muestra los **segundos**
  que lleva (`cargaSeg`/`cargaTic`) y, al cortarse, en cuánto reintenta solo.
- **🚨 Si el panel no carga nada (§4dm)**: mirar el cartel. Desde el 09/09 `apiPost` mira el
  código HTTP y `motivoDeError` lo traduce con QUÉ HACER. Un **404** = la dirección `/exec`
  del Apps Script ya no existe (crear una implementación NUEVA estrena otra dirección en vez
  de reemplazarla): Implementar → Administrar implementaciones → ✏️ la de siempre → Versión
  nueva. Pasó de verdad el 09/09 entre las 14:23 y las 17:53.
  ⚠️ Todo doble de `fetch` en los tests tiene que traer `ok:true, status:200`: una `Response`
  real siempre los trae, y sin ellos el doble simula un 404 (rompió `test_conflicto.js`).
  ⚠️ **Un 404 en el navegador NO significa que el Apps Script esté caído** (§4do, §4dp): el
  09/09 el mismo `/exec` le contestaba bien a GitHub Actions mientras el navegador del dueño
  daba 404, **y en incógnito andaba**. Era la **caché**: `/exec` contesta con un redirect a
  `script.googleusercontent.com` que el navegador guarda, y al reimplementar esa dirección
  muere. Por eso `apiPost` agrega `?_=<ms>` + `cache:'no-store'` (y `credentials:'omit'`), y
  `CARGA_INTENTOS` llega a 45 s. ⚠️ Ese parámetro **no puede llamarse `k` ni `kommo`**:
  `doPost` desviaría al webhook de Kommo y el panel dejaría de guardar.
  **Prueba de 20 segundos: abrir el panel en incógnito.** Y **NO volver a implementar**: cada
  «Nueva implementación» estrena otra dirección y empeora el enredo.
  ⚠️ **Pero el 404 no es SOLO del navegador** (§4fx, corrección del 23/09): el respaldo de Kommo,
  pedido desde los servidores de GitHub, recibió 404 dos veces el 22/09 (corridas 128 y 132). El
  redirect de Google a veces se pierde con cualquier cliente.
- **🔀 Google a veces convierte un POST en GET** (§4fx): contesta `doGet` —`{ok:true, version,
  pedidos:[…]}`, la planilla entera— y `doPost` nunca corre (corridas 131 y 136). El panel lo daba
  por **guardado** (`ok:true` sin `pedido`): ✓ verde y nada en la planilla. Ahora `apiPost` lanza
  `respuesta_de_lectura` cuando una acción que NO es `list` vuelve con `pedidos` (o con
  `get_cerrado`), `errorPasajero` lo reintenta una vez y si no, a la cola. Solo `list` y `doGet`
  devuelven `pedidos`: si algún día otra acción devuelve una lista, hay que cambiar esa señal.
  `traer_kommo.py` reintenta una vez (lectura, 404, 5xx) y no imprime nada de esa respuesta.
  `tests/test_lectura.js`, `tests/test_traer.py`.
- **`correr.sh` corre también los `.py`** (§4fx): antes `test_traer.py`, `test_kommo.py` y
  `test_duplicados.py` quedaban afuera de la batería.
- 🚫 **Las pruebas NO pueden llegar a la planilla real** (§4lu, 21/10): el contenedor ahora tiene salida a Google y `page.route('https://**',
  abort)` NO corta el fetch de un file:// (las pruebas leían las 1.393 filas reales). `correr.sh` exporta `HTTPS_PROXY=http://127.0.0.1:9`
  (y `https_proxy`/`HTTP_PROXY`/`http_proxy`): el navegador no llega a ningún https y `route.fulfill` sigue andando. Una prueba SUELTA se corre
  con esas variables. Para cortar dentro de una prueba: `ctx.route(/^https:\/\//, r=>r.abort())` (ese sí corta).
- **📷 Subir una foto (§4dq)**: las 4 rutas pasan por `fotoCronometro` → `achicarFoto`
  (`createImageBitmap`, con `achicarFotoLento` de reserva) y `conTopeDuro(…, 90 s)`. ⚠️ Un
  `fetch` **no tiene tope**: sin él, si Google se cuelga el cartel dice «subiendo» para
  siempre — eso eran los «4 minutos» que reportaron las vendedoras. Al terminar, el aviso
  dice **«achicar Ns · subir Ns»**: sin separar las dos mitades no se puede saber si el
  problema es el celular o Google. Si el tiempo está en **subir**, lo que queda es el `.gs`
  (guardar el id de la carpeta en propiedades — `fotosFolder_()` busca en Drive en CADA foto
  — y sacar `setSharing` del camino crítico); eso exige republicar.
- ⚠️ **Si publicaste algo y «no se ve», mirá el deploy de Pages ANTES de tocar el código**
  (§4dp): el 09/09 falló con `Failed to get ID Token. Request timeout` — infraestructura de
  GitHub dentro de `actions/deploy-pages@v5`, nada del repo. Se arregla con cualquier push
  nuevo. ⚠️ **Desde el 31/10 Pages publica por «GitHub Actions»**: el deploy es `publicar-pages.yml` (workflow `402814225`, jobs «ver» y
  «publicar»; el log dice «Achicado pedidos.html: … KB → … KB»), ya no `273388817`.
- **Verificar qué `.gs` está publicado sin entrar a Google**: Actions → «Traer ventas de Kommo (respaldo)»
  → Run workflow. El registro imprime `servidor del panel: versión …` y `último aviso de Kommo al panel: …`
  (ese segundo dato separa «Kommo no avisa» de «el servidor no procesa el aviso»). Ver §4ch.
  Desde §4et con leads en la ventana dice «el panel encoló N ids» (lo creado se lee en «último
  repaso del script»), y si la respuesta no trae `origen:'repaso'` la corrida **falla a
  propósito**: `PANEL_URL` apunta a otra implementación o el `.gs` publicado es viejo.
  Desde §4fz-b también **falla si el «último repaso del script» tiene más de 30 minutos**
  (`REPASO_PARADO_MIN`; encola igual): el 23/09 las corridas 137 y 138 lo imprimieron parado desde
  las 11:24 y salieron en verde.
- **🩺 «No conecta» pero el servidor anda (§4hb, 29/09)**: el respaldo de Kommo usa `kommoLeads`, que el `.gs` atiende
  ANTES que todo, así que NO prueba la lectura. Para eso está «Diagnóstico de la lectura del panel»
  (`herramientas/diagnostico_lectura.py`; corre al pushear sus archivos, y a mano cuando esté en `main`): hace la MISMA
  lectura que el navegador y dice código, tiempo, tamaño, CORS y filas, sin datos de clientes. El 29/09 22:31-22:39: 200 en
  2-3 s, 901 KB **sin comprimir** (Google no comprime aunque se pida gzip), y a las 22:36 una lectura tardó 59 s también
  desde GitHub: Google lento a ratos. «Nunca se pudo leer la planilla en este dispositivo» = desde que se abrió la página
  (`ULTIMO_REFRESCO` vive en memoria). **Hecho en §4he (página publicada el 30/09 a las 12:46, `3606980`)**: el cartel ya no culpa a la versión y dice
  «desde que abriste la página», la lectura va comprimida y solo con lo cambiado (con el `.gs` 2026-09-30-a). El
  diagnóstico también hace esas dos lecturas y rehace la cuenta de control.

## ✅ Cierre de entregas y 🧮 control del corte (§4hn, 05/10 — PUBLICADA 05/10 17:01 de Bolivia, `211705f`, con la revisión de Codex y la regla del dueño para los destildados; el `.gs` sigue `2026-10-02-a`; diseño en `RESPUESTA_CLAUDE.md` §30)
El dueño (05/10): *«logística no marca que llegó de fábrica, solo lo que se pidió, y cada día solo suben las existencias de
los almacenes»*. Codex (PDF del 05/10) marcó el camino en cuatro etapas; hechas la 1 y la 2.
- **✅ Cierre de entregas** (etapa 1): botón en Administración + cartel desde las **16:30 de Bolivia** (`CIERRE_ENT_HORA`).
  Lista de hoy (`cierreEntEntra`: sin sistema, retiros, borradores de Kommo ni tienda; ATC y RPT sí) **tildada como
  propuesta**; atrasados (14 días) aparte y **destildados**, con «¿qué día se entregó?». Abrir no escribe. Confirmar
  **relee la planilla** (`refrescarEstadoYa`) y saltea borrados, reprogramados y ya marcados, diciéndolo. Guarda
  `p.entregado` + **`x.eF/eT/eQ` adentro de cada producto** (las columnas de la planilla son fijas; un panel viejo los ignora).
  «Quién cierra» = `me_cierre_quien` por aparato. **Sin parciales por línea** (dueño: no pasa). `tests/test_cierre_entregas.js`.
- **🧮 Control del corte** (etapa 2): al subir el Excel, `stockConciliar` compara **esperado = previo + llegadas anotadas −
  salidas de la ventana** (`stockVentanaCorte`: UNA ventana; el día del corte entra solo con la casilla «ya incluye las
  entregas») con el archivo. **Nada se cierra por fecha** (la casilla «Darlos por llegados» se fue; `existPedidosVencidos` es
  solo informativo). `dif>0` = «entrada sin explicar» → queda como **detección** (`STOCK.det`) y se **sugiere** contra los
  pedidos pendientes, **destildada**; tildar crea la recepción `x:<huella de detección y pedido>` (`se:1`, `enConteo`: no mide plazos).
  `dif<0` = «salida o ajuste sin explicar» → se puede anotar como salida sin pedido (`STOCK.sm`; también «📤 Salió sin
  pedido» en la pantalla de stock). Líneas 🏭: su llegada se sugiere sellar (`prodR`), su entrega explica la baja.
  ⚠️ **Ids derivados del corte** (`existCorteId` = huella de almacén|fecha|hora|contenido, §4hs): dos equipos con el mismo archivo → la misma
  recepción (3 de 10 dos veces = 3/7). ⚠️ **Deshacer = lápida `an`, nunca borrar** (la junta por id revive lo borrado):
  `stockNormalizarRecepciones`, `fusRecs` y la poda la respetan. El mismo corte corregido anula lo que cerró la versión
  anterior y lo vuelve a sugerir (`mismoCorte`). `o.detectado` → **`stockEnCaminoSeguro(o)`** en `libre`, `stockCuantoPedir`,
  `stockMesesSobra`, `pedir`: lo «en camino» que una detección sin asignar ya podría ser no se cuenta como seguro. `o.reclamar`
  → «🚚 Ya pedido · ⚠️ reclamar». Un campo nuevo de `STOCK` (`sm`, `det`, `v`, `pv`, `h[].d/hu`) ya entra en `stockFusionar`,
  `leerStock` y `filaStock` (tope: `STOCK_CONTROL_DIAS`, §4hs). `tests/test_control_corte.js` (32); `test_existencias` §6, `test_rev_stock` y
  `test_adm_alta` §2 cambiaron a conciencia (esperaban el cierre por fecha).
- **📅 Segunda parte, por el dueño (06/10, §4hs, PÁGINA PUBLICADA 06/10 16:56, `45d3108`; servidor `2026-10-06-a` IMPLEMENTADO 06/10
  ~20:30 por el dueño, probar ✅ 20:22, diagnóstico 20:34 «🔒» — volver atrás: ✏️ a la versión anotada, la 36, Y pegar la 10-02-a de `6b76e7a…`)**: *«que no permita subir corte de días anteriores, tiene que ser del
  día… ¿de qué me sirve un stock de hace dos semanas? Si cada día te subo la lista actualizada»*.
  · **Solo el Excel del DÍA** (`existNoEsDeHoy`, día de Bolivia): «existencias al» y cuándo se sacó (pie o nombre) tienen que ser
  de hoy; sin fecha no entra; sin botón para usarlo. **Ya no hay «usarlo igual»**: un corte más viejo que el vigente no entra
  (`existBotonUsar`); el mismo día sin hora de un lado decide `stockSubidoAntesDe` (la hora de subida del vigente) o no entra.
  · **La hora sale del PIE primero** (`existPonerHora`): el mismo archivo con dos nombres da el mismo corte.
  · **`fusFoto` es monótono** (`stockCompararCortes`): ninguna junta vuelve atrás un corte.
  · **La celda guarda 3 días** (`STOCK_CONTROL_DIAS`, `stockPodarControl` dentro de `stockPodar`: los tres caminos): `det`, `sm`
  (salvo la manual que ningún Excel incluye), el historial (+ el último de cada almacén, `STOCK_HIST` 15; `h[].d` entero solo en
  el último de cada almacén, nunca de Moreno) y los recibidos enteros (`STOCK_RECIBIDOS_DIAS`; la MUESTRA sigue a 120 días: con 60
  cambiaba el tiempo medido). Ids de 64 bits (`huellaId`: `c…`/`d:`/`x:`/`s:`), el historial viaja sin `id`. Medido con la
  simulación de la auditoría: máx 39.573 en 60 días de uso pesado (antes, 50.000 el día 8).
  · **🧓 Página vieja**: `STOCK.pv=3` en cada guardado; una copia sin `pv` que vuelve atrás un corte o borra el control se JUNTA
  al leer y se reguarda (`stockProtegerDePaginaVieja`/`stockRepararLuego`; sin pedirle `pv` a la memoria: si no, una copia vieja
  inocente la apagaba). De fondo, el **servidor `2026-10-06-a`**: `__stock__` sellado sin `sf ≥ 3` → `actualizar`. ⚠️ **Primero
  la página y todos F5, después el servidor** (la página de hoy no manda `sf`). ⚠️ **Lo que la página vieja deja en el navegador
  no entra tal cual después del F5**: `sisCargarPestana` no carga una memoria sin `pv`, y `apiSaveAhora` manda SIN sello (`rev:0`)
  una fila del stock sin `pv` (`stockTextoAlDia`) → `conflicto` → se junta. Sin eso, la página nueva le ponía su `sf` al Excel
  del sábado que quedó en la cola y el servidor lo aceptaba. ⚠️ Una prueba que suba un Excel de otro día a propósito apaga SOLO
  esa regla (`window.existNoEsDeHoy=…`, ver `_otroDia` en `test_rev_corte_codex`); y un doble del servidor que guarde el stock
  «como el panel nuevo» manda `sf:3`.
  · B2 (`ofrecido`/`pendQ`), B3 (`stockRecYaEnFoto`), B5d, B6 (`difAnt` desde `h[].d` + lápida en `sm`), B8 (`stockMigrar`).
  · **Revisión independiente (06/10 a la tarde)**: B3 mira el corte ANTERIOR de acá (`ev.p` en la recepción): Moreno del mismo
  día sacado después de ese corte ya tiene la recogida descontada (Moreno 09:50 y acá 09:55 se le restaba otra vez). El mismo
  archivo subido dos veces conserva las diferencias de la primera (`existJuntarDif`: si no, el corregido comparaba contra 0).
  El mismo archivo ya subido con la hora del NOMBRE (página de antes) usa esa hora (`existAlinearHora`: misma huella, a menos de
  2 min). Un «Conté a mano» más nuevo frena el Excel con su propio texto (`previoAMano`).
  ⚠️ El 06/10 a la mañana ya se subieron Excel con la página de antes: hay detecciones con el nombre largo. La página nueva
  las lee y las ofrece por su nombre (§16). `tests/test_corte_del_dia.js` (56, con .xlsx armados en la prueba), `test_servidor` §22.
- **📅 Reprogramar ahí mismo** (§4kv, 13/10, dueño: *«al tildar lo entregado debería permitir ahí mismo reprogramar lo que no se entregó»*;
  en la rama): cada renglón (hoy y atrasados) tiene «📅 No salió · reprogramar» → recuadro AFUERA del `<label>` (`cierreEntRpHtml`: Hoy PM ·
  el próximo camión · el siguiente · fecha · turno, con cupos y `reproAvisos`) → `cierreEntRpConfirmar` mueve con **`reproAplicar`** (la
  MISMA de 📅 Reprogramar de la ficha: `nroDia` nuevo, `atcSeguirViaje`, `forzar` con avisos + `asegurarClaveAdmin`) SIN cerrar el cierre.
  Abrirlo destilda; queda en «📅 Reprogramados en este cierre» (`CIERRE_ENT_RP_HECHOS`). El bot avisa el día nuevo como cualquier cambio.
  `tests/test_cierre_reprogramar.js` (17).
- **🏭 Lo hecho a pedido que llega en dos veces y el Excel corregido** (§4mh, 25/10, auditoría Codex/Astra S1/S2; PUBLICADO `f1b5fe2`): una línea
  🏭 tiene DOS partes y van por separado: `prodUnidDeCortes(x)` (lo que anotaron los Excel: `prodU`/`prodC`, en el conteo) y
  `prodUnidAMano(x)` (el resto, del ✔ a mano: en el conteo solo si `stockEntradaVale` con `prodR` + la HORA `prodRt`). ⚠️ No volver a
  dar toda la línea por adentro del Excel por tener un `prodC` (reservaba 10 de un depósito con 3 → «fabricar 7»). Cada corte deja
  `prodCu` [[id, u, almacén, día, hora]] y, si sella, `prodCk` (la marca de antes): un archivo CORREGIDO del mismo corte primero devuelve
  (`prodRevertirCorte`; vista previa con `prodTrasCorte`, aviso `existFabDevueltas`) y después anota. Un campo nuevo de la línea 🏭 va en
  `heredarMarcas`. `tests/test_parcial_corregido.js`.
- Decisiones del dueño (05/10) y lo que falta (etapas 3-4: asignación automática con evidencia, plazos estimados aparte,
  patrones de diferencias, Moreno): bitácora §4hn y `RESPUESTA_CLAUDE.md` §30.
- 🚨 **Auditoría del 06/10 (bitácora §4hq)**: lo del control del corte quedó arreglado en §4hs (celda, página vieja, B2-B8).
  Los 🌆 PM van tildados A PROPÓSITO (dueño, 06/10, *«que logística destilde lo que no se entregó. Habíamos quedado»*). Antes de tocar el
  cierre o el control del corte, leer §4hq.
- **✅ Un pedido entregado que se mueve a otro día no se entregó** (§4lo, 16/10, dueño eligió la «F»; PUBLICADO 16/10 11:10, `92d08ff`): `entregadoSeMueve(p, f,
  desde)` = ✅, no ATC ni venta de tienda, fecha nueva distinta y **≥ hoy** → `entregadoDeshacer` (sin ✅ ni `eF/eT/eQ`). 📅 Reprogramar y
  ✏️ Editar PREGUNTAN antes (`entregadoMueveTxt`; Cancelar no toca/no guarda); `reproAplicar` (cierre, adelanto) lo aplica solo. A un día que
  ya pasó = corregir el registro: queda ✅. (21/11, Fable) De la mañana a la TARDE del mismo día también pierde el ✅ (`entregadoSeMueve(p, f, desde, t, tDesde)`); de la tarde a la mañana, no. Destildar a mano (`toggleEntregado`, `quickEntregado`, `choEntregado`) y guardar un pedido no
  entregado sacan el registro del cierre (`entregaRegistroBorrar`: su `eF` manda en las salidas del stock). **`heredarMarcas`** pasa
  `prodU/prodC/prodRm` (misma cantidad, como `prodF/prodR`) y el registro del cierre a TODOS los renglones. `tests/test_reprogramar_entregado.js`
  (26; 18 rojas contra `6a55598`).
- **🏷️ Un código que la lista aprendió después ya no parte el producto** (§4ia, 08/10, dueño: *«Si, salen dos, está partido.
  Arréglalo»*; PUBLICADA 08/10 15:54, `409a077`): pasó de verdad con el SUEÑA LITE 105 (CH2531, en `CODIGOS` desde el 05/10): 20 en
  una fila, los pedidos en otra con 0, y el control del Excel con «−20 / +20 sin explicar». `stockMigrar` ahora reescribe el
  mapa `cod` de cada foto: todo código de `CODIGOS` apunta a SU clave (`stockNorm(d)|stockNorm(m)` con las uniones 🔗) y lo
  guardado con la clave vieja la sigue (`renom`; dos códigos de la lista con productos distintos sobre la misma clave vieja:
  no se toca). **`stockFundirDifs`**: las diferencias de un corte que caen en la misma clave se suman (0 = se van), y lo que el
  control anotó por una diferencia que en neto no hubo queda con lápida (`det`: entrada; `sm` con `pre`: salida) o se achica
  a lo neto. Los códigos que la lista NO conoce siguen crudos (§4cy). `tests/test_codigo_nuevo.js` (15; 12 rojas contra `2a7c7bd`).
  ⚠️ Va a pasar con cada código nuevo (el SMART 160x190 cuando llegue): ya no hace falta nada a mano.
- **🔎 La revisión de Codex del 05/10 (7 hallazgos, R1–R10), corregida en la rama (segunda vuelta de §4hn; `RESPUESTA` §31)**:
  · **El día del corte lo decide la casilla, no la marca ✅** (`stockSalioVentana`). **Lo destildado en el cierre no lleva
    ninguna marca** (dueño, 05/10: *«un pedido que queda como pasado y no fue tildado, logística lo entregó; lo que no entregan
    lo reprograman»*): la convención de §4co (fecha pasada sin ✅ = salió) sigue entera y el cierre guarda SOLO lo tildado. La
    marca «no salió» (`x.eX`) que pedía Codex en R2 se hizo y se sacó el mismo día; no volver a ponerla sin que el dueño lo pida.
  · **🏭 parcial**: `x.prodU` (llegadas) + `x.prodC` (cortes que las anotaron, idempotente); el sello `prodR`/`prodRm='excel'`/
    `chk='ok'` recién al completarse. **`enProduccionPendiente(x)`** = en producción y sin sello. **`prodUnidEnConteo(x)`** = lo
    llegado que YA está en el conteo (desde el control de un corte, o a mano con `prodR` anterior al corte vigente): se RESERVA
    (`comp`) y al entregarse SALE (`salidas`); lo que falta sigue en `aFab`. Lo usan `stockData`, `stockComprometido`,
    `stockSalidas`, `stockSalidasVentana`. En la conciliación: sellada a mano después del corte → causa `fabLlego` (sin detección);
    pendiente entregada → `fabSalio` (solo pendientes).
  · **Guardado pedido + stock**: `confirmarImportExist` espera a las dos partes y el toast dice «guardado N de M / pendiente de
    sincronizar / rechazado»; nunca ✅ antes de tiempo. La cola converge sin duplicar (los ids llevan el corte).
  · **Orden de cortes por fecha Y hora**; mismo día con hora de un solo lado = `ambiguo` («falta la hora», exige el tilde). Los
    movimientos anotados (`STOCK.e`, `STOCK.sm`) entran a la ventana por **`stockMovEnVentana(f, ts, v)`** (días límite por hora);
    la pantalla de stock resta las salidas a mano con **`stockMovDespuesDelCorte`** (hora del corte, no la de subida). ⚠️ Las
    entradas `STOCK.e` siguen con `stockEntradaVale` (`c.t`) y se vacían al confirmar un corte de fábrica: regla de siempre.
  · **Cierre sin conexión**: NO confirma sobre la copia; queda en `localStorage` **`me_cierre_pend`** (plan: ids, días, cómo
    estaba cada pedido) y **`cierreEntSincronizar()`** lo aplica revalidado con la próxima lectura buena (gancho en
    `refrescarEstadoYa`). La ventana de resultado dice «guardado en la planilla: ok de total», cola y rechazados.
  · **Lápidas monótonas** (`fusLapidas` en `stockFusionar`): una recepción o detección con `an` en cualquiera de las tres copias
    sigue anulada en la junta. Una copia sin `v`≥2 (página vieja) no toca `det`/`sm`. **`STOCK.v2t`** + `stockRecsPaginaVieja()` →
    aviso ámbar en la vista previa con «↩️ anular» para lo que una página sin F5 «dio por llegado» por la fecha.
  · `tests/test_rev_corte_codex.js` (45). ⚠️ Una prueba del control del corte que anote movimientos con `ts` tiene que armarlos
    con la hora de Bolivia (`new Date(f+'T'+h+'-04:00')`); con el reloj clavado, `Date.now()` es SIEMPRE el mismo instante (y
    coincide con `c.t`): no sirve para «antes/después».

## 📋 Stock para la reunión con logística del 22/10 (§4lr, 16-17/10, y §4ls, 18-19/10; PUBLICADO 19/10 20:20 de Bolivia, `bd3164c`; el `.gs` no cambió)
Revisión de 81 agentes con la planilla real (59 hallazgos, cada uno verificado dos veces). Lo que hay que respetar:
- **El plazo medido** (`stockTiemposFabrica`): con un empate en el corte de las 6 últimas llegadas entran TODAS (si no, dependía del
  orden de las filas: Moreno daba 7 con los mismos datos; ahora 4, confirmado por el dueño). **Una fábrica por producto**: `o.fabLead`
  (la del bloque de «Qué producir»), nunca la última 🏭 de un pedido.
- **Un ✅ con fecha futura y sin `eF` no salió** (`stockEntregadoFuturo`, regla de §4lo); marcar ✅ antes del día anota `eF` = hoy
  (`entregaAdelantadaAnotar`). Un camino nuevo que marque ✅ tiene que llamarla.
- **Detecciones del Excel**: `stockDetectadoReparto` (cada detección contra los pedidos a fábrica ANTERIORES a su corte, con capacidad)
  y `stockMenosDetectado` en la proyección y el cuadrito. No volver a restar lo detectado «a las primeras llegadas».
- **🛏️ Almohadas: la RPT ES la venta** (dueño, 16/10): `stockEsDemanda(p, k)` renglón por renglón (ALMOHADA/ALM/TRAVESSEIRO/NASA:
  la RPT cuenta y su venta de tienda no; lo demás = `!stockPedidoUnico(p)`). Ritmo, 30 días, índice del mes, ranking y tiendas.
- **🏭 «En producción» automático** (dueño, 17/10: *«Sí, que se acuerde solo»*): al terminar los Excel del día el panel anota «Pedir 7
  días» en **`STOCK.ap`** (`{clave:{día:[u, llegó, a mano, anulado, t]}}`); cuenta desde el día siguiente hasta `stockAutoVence`; lo
  cierra la entrada NETA del lote de los 3 almacenes (`existLoteProduccion`, un traspaso se anula; una vez por lote, `STOCK.apL`); si
  no aparece avisa «¿se pidió?». `fusAuto` en `stockFusionar`, `stockPodarAuto` en `stockPodar`. ⚠️ No guardarlo en `STOCK.p` (la
  celda corta en 50.000). 🔌 **APAGADO desde el 18/10** (dueño, decisión 1 de §4ls: «apagarlo hasta el jueves»):
  `STOCK_AUTO_ACTIVO=false` — no anota, no cuenta lo anotado, no muestra nada; lo guardado se sigue leyendo/juntando/podando. Prenderlo
  solo después de la Prioridad 0 del informe de la revisión 2 (bitácora §4ls). Una prueba del automático lo prende y lo APAGA aparte.
- **El lector de varios almacenes** (`existSeccionesError`): un archivo que no se entiende NO se lee entero como un almacén.
- **«📍 Banzer o PTF» NO es para pedir a producción** (su plan es otra cuenta, §4hw): en la reunión vale el Plan de stock / Qué producir.
- El Plan tiene «📋 7 días / 15 días / <mes>» por fábrica (`copiarProducirTodo`). PTF negativo con el Excel de hoy: `stockNegTxt`.
- `tests/test_stock_reunion.js` (59; 48 rojas contra `27f0134`). Lista completa y datos para logística: bitácora §4lr.
- 🏪 **Las tiendas ya están en el pedido a producción, y el panel lo dice** (§4lt, 19/10; dueño eligió «Mostrarlo en el panel», sin cambiar
  números; PUBLICADO 20/10 con §4lt-c): la venta de tienda es demanda, en almohadas la RPT; la RPT de un colchón NO suma encima (contaría dos veces). El Plan
  (`.pl-tiendas`) y cada TOTAL de «Qué producir» (`tr.prod-tiendas`) dicen cuánto es por las tiendas = pedido − el mismo pedido con
  `STOCK_SIN_TIENDAS` (`stockTiendasParteCalc`, un momento después de dibujar, 60 s de caché). ⚠️ Ese interruptor es SOLO para medir: siempre
  en `finally`, y con `STOCK_DIBUJO` apartado. Tiendas Roho no carga ventas y su RPT no cuenta: decisión pendiente del dueño.
  `tests/test_stock_tiendas_parte.js`.
- 📦 **El total a producir** (§4lt-b, 20/10): la columna del mes va ADEMÁS de 15 días, así que `f.tot = quin + mes` («Hasta el 30/11») va en
  cada fila, medida, TOTAL, encabezado y copia (`copiarProducir(k,'tot')`). ⚠️ Una cuenta nueva del total sale de `B.tot`/`f.tot`, nunca aparte.
- 🏭 **«Pedido a producción», una ventana aparte** (§4lt-c, 20/10; dueño: *«lo veo muy cargado… al hacer el pedido se genere el consolidado…
  y en otra pestaña qué va a qué tienda en los próximos 7 días, 15, 30 y para el siguiente mes»*; vio el ejemplo y dijo «Publica»; PUBLICADO 20/10 00:25 de Bolivia, `b42198c`):
  `#pap-overlay` (z 3100) desde la barra de Stock (`#stk-pap-btn`), el Plan (`.pl-pap`) y la línea de «Qué producir» (`#prod-pap`; el cuadro
  del total y la planilla de §4lt-b se sacaron de ahí). Plazos 7 (sin fecha: U17) / 15 / **30 días** (`f.d30` = el mayor de la cuenta de 15 días
  con `PRODUCIR_30` y el piso de fin de mes —`antes` + la parte del mes que viene que cae adentro—, tope `quin + mes`, `stockProducirD30`) /
  «Todo <el mes que viene>» (`f.tot`, con «N para terminar <este mes>» aparte), cada uno incluye al anterior; lo de las tiendas no achica al
  alargar el plazo. Al abrir y con 🔄 lee la planilla (con Stock abierto no se relee sola); avisa el Excel que no es de hoy y lo que no está contado. Pestaña «📦 Qué pedir a producción» (por FÁBRICA:
  Industrias Moreno = Heaven + ROHO, Multiespumas = Sueña; «📋 Copiar para <fábrica>») y «🗺️ Qué va a dónde» (PTF / Banzer / cada tienda con
  `producirRepartoFila`: suma exacto; tiendas por su venta de tienda de 30 días + la RPT pendiente; el resto con la regla de «📍 Banzer o PTF»).
  Solo mira. ⚠️ Clases `pap-*` (no reusar nombres del panel); la cuenta sale de `stockProducirCalc`/`STOCK_TP`, nunca aparte.
  `tests/test_producir_reparto.js` (67).
  · ⬇️ **Excel del pedido a cada fábrica** (24/11, dueño: *«no se supone que generaba un Excel?»* → «sí así»; página 2026-11-24-a, en la rama): «⬇️ Excel» al lado
  de «📋 Copiar para <fábrica>» (`papExcelFab`, `data-pap-excel-fab`) baja el MISMO pedido del plazo elegido: CÓDIGO, PRODUCTO, MEDIDA, MARCA y CANTIDAD
  (sale de `papOrden`/`papSumaFab`, nada aparte) + TOTAL; `pedido-a-<fábrica>-<plazo>-<día>.xlsx`. Antes de bajar abre un cuadro con las cantidades para corregir (`papExcelHtml`, `PAP_EXCEL`, mismo diseño que «¿Lo mandaste?»; 0 = ese producto no va, el total se recalcula; «Bajar el Excel» = `papExcelBajar`, «Cancelar» no baja nada) (24/11, dueño: *«antes de que baje no me sale el cuadro para editar como el de WhatsApp»*; página 2026-11-24-b); al bajar deja abajo «¿Lo mandaste?» con esas cantidades, como después de «Copiar». Bajar el archivo no anota nada como pedido.
  · **👥 Para clientes de cada tienda y las tiendas en 0** (§4lt-d, 20/10; dueño: *«no aparece Mia Plaza ni en 7 ni en 15 ni en 30?»*; PUBLICADO
  06/11 con la 06-c, `51b4896`): la columna de una tienda es lo de su LOCAL; Mia Plaza vende casi todo a domicilio (sale de PTF/Banzer). Lo de PTF y Banzer se muestra «para
  clientes de» la tienda de quien vendió (`producirTiendaCliente`, `D.C`, `r.CP`/`r.CB`, solo para mostrar) y las tiendas sin nada para su local salen con
  «0» y el porqué (`papCeros`). Entre tiendas se reparte con `producirRepartirParejo` (un plazo más largo nunca da menos). ⚠️ NO alargar la ventana de
  pesos para «hacer aparecer» una tienda: le daría unidades que el pedido calculó por otras (backtest: 30/60/90 días dan casi lo mismo).
  `tests/test_pap_clientes.js` (30).
- 🎨 **Lo que se le publica al dueño (páginas, artefactos con clave) va SIEMPRE claro, con los colores del panel** (dueño, 19/10: *«no uses
  fondo negro… usa los mismos colores que el panel»*): fondo `--bg-app`, tarjetas blancas, turquesa `#00B5AD`/`#00A09A`, encabezado `--grad-header`,
  letra Inter, y SIN modo oscuro aunque el aparato lo tenga.
  📸 **Capturas para el dueño** (25/10, §4mo): un `.html` mandado por el chat NO se le abre en la app («sale puro código»). Se le publica una página
  (Artifact) y, como tiene enlace, con las capturas sacadas de una copia de la planilla con clientes INVENTADOS (nombres, celulares, NIT,
  direcciones, pines, observaciones), nunca con los datos reales.

### §4ls — la revisión 2 implementada (18-19/10; PUBLICADA 19/10 20:20, `bd3164c`; decisiones del dueño del 18/10)
- **U2 por turno** (decisión 2): dos casillas al subir el Excel, `#exist-inc` (mañana) y `#exist-inc-pm` (tarde), igual en «Conté a
  mano» (`#conteo-inc`, `#conteo-inc-pm`); las propone `stockIncPropuesta` (camión: GPS/«🚚 Ya salió» con `STOCK_INC_CAMION_MIN`; sin
  dato, `STOCK_INC_AM`=09:30 y `STOCK_INC_PM`=16:00). Lo de HOY de un turno incluido no se reserva (`stockFueraHoy`) ni se resta otra vez
  (`stockBajaDelCorte`), con ✅ o sin ✅; sin turno = mañana. ⚠️ El turno se guarda en **`incT`** (`'am'|'pm'|'ampm'`) en `STOCK.c`,
  `STOCK.g[nm]` y `h[]`; `inc:true` sin `incT` es de una página vieja (`leg`: no saca lo de la tarde sin ✅). ⚠️ Un pedido cargado
  después de la hora del Excel no estaba en él (`stockCargadoDespuesDelCorte`, por `p.ts`): una prueba que arme un pedido de hoy tiene
  que darle un `ts` ANTERIOR a la hora de su Excel. Todo lo que reserve o descuente lo de hoy pasa por `stockAntesDelCorte`.
  🌅🌙 **Dos Excel por día** (§4lx, 23/10, dueño: la mañana ANTES de cargar y otro al FINAL del día; PUBLICADO 23/10, `4724a33`; la hoja «Historial stock» guarda solo el último del día, decidido por el dueño): sin dato del
  camión el Excel de la mañana se da por cargado desde `STOCK_INC_AM_EXCEL`=12:00 (conteo a mano y página vieja siguen con 09:30); el de la
  noche va después del ✅ Cierre de entregas (aviso `stockIncSinCierreHtml`); `stockSalioVentana` deja entrar el día del corte anterior con
  los dos turnos solo para lo cargado después de su hora; `onExistArchivo` relee la planilla antes de la vista previa (`EXIST_RELEER_MS`);
  `STOCK_HIST`=24. ⚠️ Una prueba con un Excel «de la mañana» después de las 09:30 tiene que marcar la casilla a mano o usar ≥12:00.
  `tests/test_dos_cortes.js` (26).
- **Cuadrito por fecha** (decisión 3, `saldoVeredicto`): `v.libres`/`v.faltan` son A LA FECHA prometida (`v.pendFecha`, `v.fechaRes`),
  `v.pend` es el TOTAL; aviso ámbar `saldoDespues` (a lo vendido para después le falta / se atrasaría). La reserva del servidor manda
  el libre a la fecha. Lo descontinuado descuenta todo.
- **Cuánto tener de lo que rota** (decisión 4): UNA cuenta, `stockObjetivo` (`STOCK_OBJ_*`): μ/σ de 26 días hábiles por FECHA DE VENTA,
  punto de pedido μ·5+z·σ·√5, objetivo = punto + 1 día (almohadas +5; desde §4od, 02/11: +5 lo que rota y no cae), libre = PTF+Banzer+seguro en camino − vendido 15 días desde hoy;
  se pide hasta el objetivo al llegar al punto (Moreno primero). Qué rota NO cambió (§4dj). Lo que no rota: solo lo vendido. ⚠️ El
  margen/reserva de §4dj ya no deciden CUÁNTO pedir de lo que rota; `o.porDia` (15 días) sigue en «Se corta» y en Banzer o PTF (dos
  ritmos en pantalla, a propósito hasta que el dueño decida). **El mes** (decisión 5): deja el objetivo puesto el último día, redondeo
  único. **Lo que no rota no se fabrica en el mes por historia** (Mes-VM9). ⚠️ Mes-VM4 se probó y se SACÓ (no mover a 15 días lo que
  falta antes del 1°).
- **Revisión automática**: la ✗ se reparte por fecha solo si la entrega es dentro de 15 días (`revStkNoQuedaComoEsta`); ✔/📥
  protegidas; plazo medido solo con `prodR`/`eF` (una muestra por pedido). Recogidas que vencen (`STOCK_RECOGIDA_VENCE_DIAS`), «Conté a
  mano» con `mano:1`, «Salió sin pedido» con depósito y lápida `an`, control del Excel con protectores aparte (`existControlFueraHtml`).
- Números 16/10 12:00: pedido de hoy 221 → **208** (= la regla validada, 325/325); Qué producir 210/392/424 → **194/476/653**.
- Pruebas `tests/test_stock_rev2_{auto_off,calculo,u2_turno,cuadrito_fecha,cuanto,flujos,resto,textos}.js`. 
- **Verificación final (19/10)**: `5d0dc82`, `22d4615`, `225ccf6`, `ad25885`, `e3ed48a`; pruebas `tests/test_stock_final_{cuenta,excel,
  cuadrito,pantalla}.js`. Batería **213 / 7.502 / 0 mal**. ⚠️ `renderStock` dibuja con una foto (`STOCK_DIBUJO`/`stockMemo`): stockData,
  stockTiemposFabrica, ventasPanelIndex y stockProducir se calculan UNA vez por dibujo; algo que cambie el stock en medio de un dibujo tiene
  que llamar a `renderStock` de nuevo. `stockSalidas(k)` lee de `stockSalidasMapa` (una pasada). La hoja «Historial stock» guarda `it`
  (qué turnos traía cada Excel). Lo 🏭 de otro ya salido de fábrica lo apartan el cuadrito y la revisión (`stockFabVencidoU`), el Plan NO.

## 🏭📲 Lo que logística tiene que pedir a producción, dos veces por día (08/12; dueño: *«pedidos que entran para de aquí a 5, 7 o 10 días, logística no lo ve… la idea es que ellos presionen a producción»* y *«una bola de nieve»*; diseño con Fable; PUBLICADO 08/12 (página 2026-12-08-c, servidor `2026-12-08-a`); con la revisión de Astra: página 2026-12-08-d y servidor `2026-12-08-b` PUBLICADOS 08/12, `701b36a9`; volver atrás del servidor: publicar-gs con la 08-a de `912499a9`)
- La PÁGINA arma la cuenta (`plogDatos`) y la deja en la fila del sistema **`__prod_log__`** (`PLOG_ID`, en `esFilaSistema`; `plogGuardar`: al terminar los Excel
  —olvida la cuenta de antes, `plogOlvidar`— y, en los aparatos que ven todo (`asisVeAdm`), en el tic de 1 minuto cuando cambió, cada 5 min como mucho; sin cambios,
  cada hora). POR PRODUCTO con el saldo de los Excel y NO con las marcas («✔ hay» sin stock igual falta), RENGLÓN POR RENGLÓN (`compIds` lleva `i` y `fab`):
  se aparta PRIMERO lo que es de un cliente (lo 🏭 suyo ya en el conteo y `saldoFabVencidos`) y lo de fecha pasada que sigue apartado (✗/📥: no se le pide nada);
  la medida especial no cuenta en el producto (va por renglón); «el cliente avisa» no entra. Contra lo a mano (lo que el Excel de PTF no trae = 0; algo que ni la
  lista ni ningún Excel conoce = «sin contar», `sc`), Moreno/recogidas (`saldoEntradas`) y lo que viene de fábrica, cada cosa desde el día en que se puede entregar.
  Lo que falta se asigna a RENGLONES ENTEROS (lo de más queda a favor del faltante siguiente), lo último cargado primero, y cada renglón lleva SU último día
  (`lmpUltimoDia`): 🔴 ya no llega / 🟠 el próximo corte / 🆕. **`lmpDatos` (la lista «🏭 Mandar a producir», el chip y lo de la vendedora) sale de
  `plogDatos().lineas`** (TODAS las fechas); a la fila van solo los de `PLOG_DIAS`=15 días, `L:[[pedido|renglón, producto, u, entrega, último día, cat]]` (tope 250,
  `Ln` = cuántos eran). Además ⏰ apurar (`fdItems`: lo pedido que ya debía estar y lo 🏭 que llega DESPUÉS de la entrega), 📥 llegó (recepciones desde el día
  hábil anterior, también en parte) y 📋 hoy se pidió. `ex` = los cortes de los Excel con día, `hora` y `t` (`plogExClave` = `waPlogEx_`); `lec` = la lectura
  con que se hizo (`SALDO_VISTO`); el memo mira `SALDO_GEN` y `ex` (el stock se cambia en el lugar). `plogAgrupar` junta por producto para mostrar.
- El SERVIDOR (`waPlog*`): cada aviso es una FOTO por día y turno en la hoja **«Producción avisos»** (día, turno, hora, la foto, a quién se mandó; `waPlogFotoHacer_`
  con el candado): la MISMA para Ernesto, Alba y cada reintento; la mañana sin nada también queda. La mañana se compara con la foto anterior (la tarde de ayer)
  y la tarde con la de esa mañana, por renglón (`waPlogComparar_`); sin mañana, «no hubo aviso a la mañana». `pm` a WA_PEDIR_HOY desde las 07:00, cada 5 min hasta
  que la fila es de los Excel de hoy de **PTF, Banzer e IM** (`waExcelTres_`); a las 10:30 (sábado 9:30) sale igual y lo dice; `pmListo` solo con la de hoy. `pt` a las 14:30
  (sábado 10:30); sin nada pendiente no sale. Un discontinuado que falta solo ya hace salir el aviso («🛑 … avisar al cliente»). «Pedido hoy» de una fila de otro
  día = «sin dato de hoy». Plantillas `logistica_produccion` y `logistica_produccion_tarde` (7 datos) SIN respaldo: hasta que Meta las apruebe, no sale nada. El
  reclamo a la fábrica (`rf`) antes de las 10:00 solo con los tres Excel de hoy. Una cuenta con `lec` más vieja que la guardada (o sin `lec`, la página de antes)
  → `cuenta_vieja` (en `RECHAZOS_FIRMES`; al terminar los Excel la página relee y guarda otra vez, una vez); la página de antes (sin `lec`)
  recibe «ok» con la fila que ya estaba (si no, le quedaba en la cola para siempre). Ya no existe la propiedad `WA_PLOG`. ⚠️ En la hoja, el día y la hora se
  escriben con «'» y se leen con `waPlogCelda_` (Sheets las convierte en fecha). Una foto que no le llegó a nadie (sin la plantilla aprobada) no es «el aviso
  anterior». El encabezado va por `waPlogCab_` (≤ 245 letras: `waParam_` corta en 250). «Sin contar» (`sc`) se dice en el panel y en el encabezado.
  Solo avisa: no marca nada.
- 🧪 **`probarProduccion`** (servidor 08-c, con la clave de Administración): arma el aviso de la mañana (`turno:'pm'`) o la tarde (`'pt'`) con la cuenta de
  ahora y, con `mandar:1`, lo manda SOLO al primero de WA_DUENO; no guarda la foto ni toca WA_HECHO. Desde acá: `cargar_pedidos.post({'action':'probarProduccion', …})`.
- 🏭 **Las «_v2»** (servidor 08-d, dueño 08/12: *«le falta orden»* → «la B y mientras la A»): `logistica_produccion_v2` (7 datos: lo de HOY primero, después ya no
  llegan, próximos días, atrasado en fábrica y llegó, con títulos) y `logistica_produccion_tarde_v2` (9: vencen hoy / ya no llegan / próximos días, entraron, resuelto,
  pedido hoy). La foto guarda `params` (las de antes) y `params2`; sale la «_v2» y, si Meta no la tiene, la de antes (`alts`). Cada producto con su día
  (`waPlogItemCat_`): «(11/12)», «(hasta el 10/12)», «(ya pedido, atrasado en fábrica)» si está en «apurar». Cada dato ≤ 250 letras y el cuerpo ≤ 1.000: lo que no
  entra dice «y N más» (el panel tiene todo).
- Hueco conocido (dicho al dueño): lo que entra entre las 14:35 y el corte (16:30) no avisa hasta la mañana siguiente. Primera vez: sin la fila de la página nueva,
  la mañana espera (un aparato de logística o Administración con la página nueva la deja).
- 📋 **Los atrasados del ⬇ Excel de Administración, en una pestaña aparte «ATRASADOS»** (08/12; el dueño pidió primero «en rojo», después «solo los de
  este mes… así empezamos limpios» y al final *«revierte todo y deja como estaba y adicional crea una pestaña que diga ATRASADOS así no se mezcla»*:
  logística arma su planilla copiando la hoja «Pedidos»; página 2026-12-08-h). La hoja «Pedidos» y el «Resumen» salen IGUAL que antes (comparado
  byte a byte con la de `701b36a9`); `exportExcel` arma las filas con `armar(L, atr)` y suma la pestaña «ATRASADOS» (en rojo, la fecha con
  «· ⚠️ atrasado N días», `exportDiasAtraso`) con `exportAtrasados()` = `cierreEntAtrasados(diaNegocio())` de fecha de ESTE MES (el día 1 arranca de
  cero), en cualquier alcance (Hoy, Mañana, Este mes, Todo). Sin atrasados no sale. 🚫 No volver a mezclarlos en «Pedidos». `tests/test_excel_atrasados.js` (7).
- 🙈 `cuenta_vieja` no es «un guardado que el servidor NO aceptó» (08/12, captura del dueño: *«¿qué es esa falla?»*; página 2026-12-08-i): es la cuenta
  que el panel guarda solo y el servidor se quedó con una más nueva. `rechazoNoSeMuestra` (cuenta_vieja o la fila `__prod_log__`): `rechazoRecordar` no la
  anota y `rechazosLocales` esconde las que ya estaban. `tests/test_rechazo_plog.js` (4; 3 rojas contra la página de antes).
- Pendiente: que «en producción» se apague solo con el Excel (commit aparte), la línea al dueño en el cierre de las 21:15 y la medición de los lunes.
  `tests/test_plog_pagina.js` (23), `tests/test_wa_produccion.js` (47).

## 🏭 La fábrica de Eduardo con vida (§4oi, 31/10 → 01/11; PUBLICADO 01/11, `2fae574`, versión 2026-11-01-a; dueño: *«Jajajaa publica»*)
Solo en la fábrica 3D de Mis pedidos con Eduardo elegido (`depConstruir` → `depVida` → `depFabrica`). Eduardo habla con sus números, Isabel y el
café, choferes, perro, pizarra y reloj, adornos del tema; adelante la línea de colchones con Ernesto llevando pallets; con el piso libre la
acolchadora, el producto terminado (Heaven/Sueña), un segundo montacargas, inspector y limpieza; el galpón con ventanales y estanterías llenas.
Eduardo SIN panza ni bigote (dueño, 01/11). **Yerson** en costura acullica coca (el cachete es el BOLO, nunca enfermedad; ojos grandes; habla de coca despalada, bolo, bico). Solo dibujo.
⚠️ `depFundir` junta lo fijo, también en `depAmbiente` (lo comparten los camiones 3D de Administración): algo que se mueva o se toque no va ahí.
⚠️ Un camino terminado queda `null` (`depVidaMover`). `tests/test_fabrica_vida.js` (54 con `PATIO_THREE`).
🎬 **Movimientos con peso** (§4pg, 10/11, dueño: *«mejora mis animaciones 3D»*; PUBLICADO 10/11, versión 2026-11-10-b, `6c25405`): las posturas se mezclan
(`depVidaPoseDe` → `depVidaAnimar`), se camina arrancando y frenando (`depVidaMover`: `Q.v`, `Q.ac`, `P.fase`), los giros de parado van de a poco
(⚠️ un giro NUEVO de alguien de `VIDA.q` va con `depVidaGira`/`depMirarA`, nunca `rotation.y=` a mano), el perro se sienta, el montacargas cabecea
(`depFabCabeceo`), el colchón y la carga caen (`depFabCaer`, `depCae`, `depRebote`) y la cámara entra bajando la primera vez (`W.entro`). Con
«reducir movimiento», todo de una. `cv3dConstruir` no cambió. 🧍 Los personajes tienen rodillas (`P.ri/rd`), codos (`P.mi/md`) y tronco
(`P.tr`); ⚠️ lo que se lleva en la MANO va en `P.mi`/`P.md` (altura desde el codo), y dos colores en una pieza = `depUnir` (no sumar dibujos por cuadro).
🎬 **Las 14 mejoras 144-157** (§4pg, 10/11, dueño con las muestras: *«Me gusta hazlo y piblica»*; PUBLICADAS con lo de arriba): viven en
**`fabrica-mas.js`** (`window.fabMas`, cada una en `fabMas.on`), que se baja al abrir la fábrica 3D (`fabMasCargar`, 6 s de tope; `fabMasQuiere()`:
siempre salvo `me_fab_mas`=0 en ese aparato; en Playwright solo con `FAB_MAS_PRUEBA`). 144 el montacargas lleva al camión lo recién tildado · 145 el
camión sale por el portón con «Ya salió»/GPS y vuelve (`afueraDe` = `camionSalio` sin `gpsVolvioDelTodo`) · 146 las pilas = stock de PTF
(`saldoDatos().d.lista`, solo con el piso libre) · 147 torre de luz · 148 la luz por la hora de Bolivia (noche: lámparas y sereno) · 149 piso ·
150 viruta, bolsa y dos operarios · 151 afuera del portón · 152 bocas y cejas · 153 gato, bocina, bandeja · 154 «Recorrer» y «Seguir a Eduardo» ·
155 la pantalla (próximo camión y clientes del mes) · 156 sonido (apagado de entrada; se calla al esconderse y con el 🔇 de Bloki) · 157 festejo.
Ganchos: `fabMas.armar/paso/salir` (⚠️ `salir` devuelve la luz: el dibujante es compartido). SOLO DIBUJO: ⚠️ el archivo no puede nombrar nada que
escriba (`tests/test_fabrica_mas.js` lo mira; 44 con `PATIO_THREE`). ⚠️ Al cambiarlo: subir `FABMAS_V` y `node --check fabrica-mas.js`. 144 y 157
valen solo contra la misma vista de hace < 15 min (`S.mismo`); una mejora nueva que se mueva va en `S.cada` (con «reducir movimiento» corre UNA vez).

## 🎨 Las mejoras visuales 159, 161, 166, 167, 168, 171, 172 y el cielo según la hora (§4ph → §4pj, 10/11; dueño: *«me gustan todas para publicar menos 158, 160, 162, 164, 173… solo añadiría lo del amanecer, día, atardecer, noche»* → *«Publica»*; PUBLICADO 10/11, versión 2026-11-10-d, `a7a5363`)
Muestras: https://claude.ai/artifact/FeYLnhWt5EqbuDhmADy82f. Afuera: 158, 160, 163, 164, 165, 169, 170, 173 y la 162 entera salvo el cielo. Solo dibujo.
- 🌅 **Cielo**: `hdrCieloPintar(h)` (hora de Bolivia) → `#h-cielo` + `.h-astro` (en `.h-ruta`, detrás de los edificios) con variables en `.header`
  y `data-momento`. ⚠️ Un tema con luna propia esconde `.h-astro[data-luna="1"]` (como Halloween y Navidad).
- 🙌 **171 Bloki con gestos** (el MISMO dibujo): `BLOKI_GESTOS` adentro del SVG + `blokiGesto(g, ms)` (`.asis-g-<g>`): festeja al guardar, señala al
  llevar a algo, mira un aviso nuevo, duerme a los 3 min sin actividad. 🫣 **159 no tapa**: `asisTapaMirar()` → `.asis-chico` si debajo hay algo
  para tocar o leer (las letras sueltas se miden con un `Range`: un renglón a lo ancho con el texto lejos NO cuenta).
- 🧹 **161**: ATC desde 1100 px con los filtros en un renglón y las fichas en una fila (`data-min="150"`); Stock con `#stock-info` en pastillas
  (`stockInfoChips`; el texto sigue empezando con «corte del …»; en el celular, el texto de siempre).
- 🪄 **168**: `openModal` → `naceAbrir` (crece desde lo tocado, `Element.animate`) y `closeModal` → `naceCerrar` (contorno `.nace-eco`). Nunca
  cambia cuándo abre o cierra. `NACE_PRUEBA`. ⚠️ La entrada `pop` de `.modal` se apaga al abrir y NO se repone con la ventana a la vista (reponerla
  la corría de nuevo: el «doble parpadeo» del 10/11, página 2026-11-10-e, PUBLICADA `5a9d06f`); la repone la próxima apertura. 🍃 **172**: `#bienv` + script justo después de `<body>`, solo instalado, una vez por apertura
  (`me_bienv`). `BIENV_PRUEBA`.
- 🏁 **166 carrera** (`pryCarreraDatos`: las ventas de «Por vendedor» en su día de carga; el último día = lo «vendido» de Proyección) y 🟩 **167
  calendario** (`pryCalorDatos`: vendido por la CARGA, entregas agendadas, cobrado por la fecha del pago; el pie avisa que no es el total de la
  ficha, que va por entrega). 🏬☀️ Tocar un día dice lo de cada tienda (`vt/et/ct`, la tienda de quien vendió
  en ese mes, como «Por tienda»; suman el día) y un DOMINGO en «Vendido», los domingos del mes hasta ese, por tienda, contra los mismos del mes
  anterior (`pryCalorDomingos`; 17/11, dueño: *«al dar clic debería decir Mia Plaza xxxx, Banzer xxxx»*). La regla de «A esta altura» con domingos sigue apagada hasta el 01/12. ⚠️ No calculan plata aparte: salen de `pryVentas`, `contaFecha`, `ventaTotal`, `contaPagos`.
- La ficha de logística ya no dice «RPT RPT …» ni «Mañana MAÑANA». `tests/test_visual_4pj.js` (51).

## 🤖 Encuesta post venta por WhatsApp (§4oh, 31/10; estructura propuesta, NADA programado)
Asesora, entrega y producto, 2 días después del ✅: https://claude.ai/artifact/FkVXuRP3ccS3SWWEZti2Qu. Espera 6 decisiones del dueño. Al programarla,
las respuestas del cliente (`enc|…`) van al motor de la encuesta ANTES que Claude, y el estado por número va en una hoja, no en Propiedades.

## 🎯📧🏪📍🛍️🏭 Las mejoras 174-185, 190, 193, 203, 204 y 207 (§4px, 13/11; dueño: «174, 175, 177, 178, 179, 180, 181 (solo a Eliana), 182, 183, 185», «190, 193», «203, 204, 207» y «avisás que esté y publicás»; página PUBLICADA 13/11, versión 2026-11-13-d; el servidor `2026-11-13-b` (181 y el GPS de la 204) no se implementó sola: va adentro de la `2026-11-14-a`, IMPLEMENTADA 14/11 por el dueño)
- **👥 174 Las metas de cada vendedora en «🎯 Metas por marca»**: debajo de cada marca, mínima y presupuesto editables (`metasVd*`), lo vendido y la proyección de
  `proyeccionMes(ym).marcas[].filas` (los de «Por vendedor»: no calcular nada aparte), % y si llega; abajo la suma contra la meta de la marca. Son las MISMAS de
  `__metas__` → `m[ym].vd` del cierre comercial (`ccmMetas`); sin guardar se muestran las sugeridas y guardar las confirma. La meta de una vendedora = su
  presupuesto (si es 0, la mínima). Guardar conserva `esc`, las metas por marca, los otros meses y las vendedoras que no están en `MARCAS`. `test_metas_vendedoras` (31).
- **🎯 175 El dashboard toma la meta en Bs del panel**: `generar.py` → `metas_del_panel(YEAR, MONTH)` lee `__metas__` con el secreto `PANEL_URL` (POST `list`,
  agregado en `panel.yml`). NO es esencial: si falla queda `VENDOR_CFG` y se publica igual; del registro y del index.html (públicos) solo sale cuántas vendedoras.
  `metaCierres` sigue en `VENDOR_CFG`. Con `metaFuente:"panel"` el template no deja que lo guardado en el navegador tape esa meta («del panel»). ⚠️ Una lectura nueva
  del panel en `generar.py` no puede imprimir nada de la lista. `test_generar_integridad` §11-16 (50), `test_panel_meta` §4.
- **🛍️ 177 Black Friday en números**: ficha `#pry-bf` en Proyección (con la contraseña) desde el primer día de la campaña hasta `BFN_DIAS_DESPUES`=7 después. Los días
  los da `bfCampana(año)` del `<head>` (la cuenta de `BF_DIAS`). Lo vendido por el día de CARGA con `pryVentas` (equipo; mayoristas aparte; sin ATC/RPT/ROHO) contra los
  mismos días hábiles justo antes (a esta altura mientras dura). Todo sale de `bfnDatos`. `test_bf_numeros` (53).
- **🎧📉 178-180 ATC y calidad**: en la pestaña ATC (`#atc-calidad`, `atcqPintar`) y dos hojas del informe PDF (`atciCalidadHojas`, `atciMesesHoja`, `D.cal`). **178** ATC cada
  100 colchones y somieres vendidos por línea (`atcqTasa`; marca y línea con `atciProdDe`, la MISMA regla para ATC y ventas; ventas de `cliEntra` sin lo que ROHO manda a
  «TIENDA n»; **las de Eduardo cuentan**, decisión pendiente del dueño), ventana fija de `ATCQ_MESES`=6 meses desde `PRY_PRIMER_MES`, rojo arriba de `ATC_TASA_ALERTA`=8 % con
  ≥ `ATCQ_MIN_VENDIDOS`=20. **179** el mismo celular (`cliCelClave`): aviso `#atc-otra` en el formulario (no frena), chip «🔁 Nª ATC» (`atcRepChip`, `ATCQ_REP` en
  `renderAtc`). **180** meses desde la compra (`atcqMeses`) en tramos (`ATCQ_TRAMOS`) por línea y por motivo. ⚠️ Una hoja nueva del informe corre los conteos de
  `test_atc_informe` (ahora 11 hojas). `test_atc_calidad` (54).
- **🏭⏳ 181 Lo vencido de los mayoristas, los lunes a Contabilidad** (servidor **`2026-11-13-b`**, lo implementa el dueño): los lunes 08:00 (lunes feriado → primer
  hábil de la semana) `mayoristas_vencido` (6 datos, UTILITY, sin respaldo) SOLO a `WA_CONTABILIDAD`, nunca a `WA_DUENO`; sin nada vencido ni por vencer en 7 días no
  sale (`WA_HECHO.mv`). ⚠️ `waMv*` copia la Cobranza de la página (`cbzMayCliente`, `CBZ_PLAZOS`, `CBZ_MAY_ALIAS`, `cbzMayDatos`, `sinMontoAnotado`): **un plazo nuevo va
  en `CBZ_PLAZOS` Y en `WA_MV_PLAZOS`**. Una OC entregada sin fecha cuenta vencida, como en la ficha. `test_wa_mayoristas` (56) compara página y servidor.
- **📧 182 El estado de cuenta del mayorista al correo**: Cobranza → Mayoristas → la ficha: «📧 Mandar el estado de cuenta por correo» (`cbzCorreoHtml`): Abrir en
  Gmail (con `atcCorreoUrl`, baja el Excel), Otro correo, Excel para adjuntar, Copiar. «Para» por cliente (`me_cbz_correo`); el mensaje = el texto de «📋 Copiar»
  (`cbzCliTexto`, también Copiar agrupa ahora por vencidas/por vencer); con OC tildadas, solo esas (`cbzCliResumen`, `cbzCliExcel(k, ids)`). El panel no manda nada.
  `test_cobranza_correo` (37).
- **🏪 183 Efectivo por retirar por tienda**: «👤 Por persona | 🏪 Por tienda» (`me_efe_mano_vista`); por tienda (`efeTiendaDatos`) regroupa `efeManoDatos` (la tienda
  de quien tiene la plata el día del cobro; choferes aparte; tiendas + choferes = la ficha) y «📋 Copiar la ruta» (`copiarEfectivoRuta`). ⚠️ Una cuenta nueva del
  efectivo por retirar sale de `efeManoDatos`. `test_efectivo_tienda` (26).
- **💰 190 Tu comisión en «Tu día»**: con una vendedora elegida y las metas del mes GUARDADAS (`ccmMetas(ym).ok` y ella en `vd`), `misComisionHtml` dice la comisión que
  lleva (su fila del Cierre comercial: tramo + bono Titanio + ajustes), el tramo siguiente (`ccmTramoSig`, la mínima es escalón) y lo que falta para el presupuesto por día
  hábil (`pryDiaHabil`, hoy cuenta hasta `MIS_COM_HORA_FIN`=20 h). Sin metas guardadas, sin meta suya, Eduardo, ROHO, internos o «Ver todos»: nada. ⚠️ La cuenta del cierre
  vive en `ccmCuenta(ym)` (la usan `ccmDatos` y el bloque): un cambio del cierre va ahí. Playwright solo con `MIS_TOP_PRUEBA`. `test_mis_comision` (25).
- **🏷️ 193 Qué ofertar** (para Black Friday): Stock → «🏷️ Qué ofertar», solo con la contraseña (`ofertaBotonPintar`, chip al final de «Más»). Ventana `#oft-overlay` que
  SOLO MIRA: libres = `stockHaySalir` − `o.comp`; vendido en `OFERTA_DIAS`=60 con las reglas de la rotación (`ofertaVentas`; mayoristas, RPT e internos aparte); meses =
  `stockMesesSobra` al ritmo de 60 días; entra (`ofertaEntra`) con ≥ `OFERTA_MESES`=6 meses, sin ventas con ≥2 libres, o discontinuado (🛑 liquidar). Precio = `precioTipico`
  del código con más ventas y, si ninguno junta 3 ventas, **≈ la mediana de todo lo cobrado por ese producto** (sus códigos de ventas y del catálogo, `ofertaCodsDeK`;
  ajuste mío al juntar: con la planilla real 40 de 47 salían «sin precio», quedaron 30). Ordena por plata parada; filtros, Copiar y Excel. `test_stock_oferta` (39).
- **🚚 203 ¿Qué camión lo llevó? y 204 Entregas por camión**: en ✅ Cierre de entregas, cada pedido sin camión (hoy y atrasados) trae un selector (`cierreEntCamHtml`) elegido
  con la propuesta del GPS (`gpsCamionPropDe`); lo que retira el cliente dice «lo retiró el cliente». Elegir no guarda: va en `plan.cam` (también en `me_cierre_pend`) y
  `cierreEntAplicar` → `cierreEntCamPoner` lo escribe en el MISMO `guardarDurable` del ✅, con el chofer de ese camión ESE día (`camChoferDelDia`), sin pisar nada; lo
  tildado sin camión se confirma igual y ofrece «🚚 Elegir el camión» (`camAnotarAbrir`). Herramientas → «🚚 Entregas por camión» (`#ec-overlay`, `ecDatos`,
  `ecFilasPorCamion`/`ecFilasPorChofer`): las entregas del mes que ya salieron (fecha pasada o ✅; hoy solo con ✅) por camión o chofer y por tienda de quien vendió
  (`sucursalDeVendedor` con `contaFecha`; aparte Mayoristas, ROHO, RPT, ATC, Internos), con unidades, detalle, Copiar y Excel; solo mira. ⚠️ Una columna nueva por camión
  (el GPS) sale de `ecFilasPorCamion`. `test_cierre_camion` (19), `test_entregas_camion` (27).
- **🗺️ 207 Dónde se vende**: Proyección → «🗺️ Dónde se vende» (solo con la contraseña) → `#dsv-ov` (`adm-ov`, `dsv-*`): lo vendido por zona y marca (Todas/Heaven/Sueña) este mes,
  el pasado o los últimos 3. ⚠️ Sale de `pryVentas` (el equipo de tiendas): zonas + «vendidas en tienda» + «sin zona» = lo vendido de Proyección; mayoristas aparte, ROHO no.
  Este mes se compara a esta altura (`pryCorteAltura`). Zona = la escrita (`zonaCanonica`) o `zonaCercaDe` con pin. Mapa Leaflet al abrir (sin internet, la lista): un círculo
  por zona en el promedio de sus pines (`almPunto`), tamaño por Bs, color de la marca que más vende. «📋 Copiar para la publicidad». Solo mira. `test_mapa_ventas` (58).
- **🛰️📚 204 Cómo le fue a cada camión (GPS)** (servidor **`2026-11-13-b`**, junto con la 181): `gpsRepaso` suma en `GPS_DIA` por placa los km (haversine; sin < 30 m ni
  saltos > 150 km/h, `gpsHistPaso_`), las horas fuera de PTF/Banzer/Moreno (`fm`, recién después de haber estado en una base), las salidas a repartir (`ns`) y las paradas
  (`np`/`nc`). A las 21 h (`gpsHistCierre_`, o en el primer repaso del día siguiente) deja una fila por día y camión en la hoja «Historial GPS» (el mismo día reemplaza,
  `GPS_DIA.h`). `gpsHist` {desde, hasta} la lee sin candado (+ el día en curso, `c:1`). En «🚚 Entregas por camión» → Por camión, con servidor ≥ 13-b, `ecGpsSumar` (desde
  `ecFilasPorCamion`) agrega días con GPS, salida promedio y la más tarde, horas fuera, km, paradas y entregas por día con GPS (también Copiar y Excel). Los km son en línea
  recta entre lecturas de un minuto: un poco menos que el odómetro. ⚠️ Un dato nuevo del día va en `GPS_DIA` y en `gpsHistFilas_` + `GPS_HIST_ENC`. `test_gps_historial` (66).
- **📍 185 Las ubicaciones que faltan para hoy y el próximo camión**: «Para hacer» de Administración → «📍 Faltan N ubicaciones» (`ubfHacer` → `ubfDatos`) y la lista
  (`ubfAbrir`): «💬 Pedir por WhatsApp» (`ubfMsg`, enlace de `misWaCliente`; el panel no manda nada), «✏️ Pegar ubicación», «📍 Abrir el pedido» (con «← Volver») y
  «✓ Ya la pedí» por aparato (`me_ubic_pedida`, por pedido y día). Sin ubicación = sin enlace, enlace ilegible (`fxMapaCoords`) o pin fuera de Santa Cruz; la aproximada
  aparte; el enlace corto y el `&wa=1` valen. Afuera (`ubfEntra`): `fichaRetira`, venta de tienda, sistema, borradores, entregados, RPT a sucursal con pin y, como el bot,
  **Eduardo, ROHO y los internos** (con la planilla real salían «Roho» a la Tienda 1 y dos de FABRICA). Bloki se lo dice a logística (`l-ubic|…`). `test_ubic_faltan` (37).

## 🛏️🕓🧾📅⚡ Las mejoras 211, 212, 216, 217 y 218 (§4py, 14/11; dueño: «211,212,216,217,218» y «si publica»; PUBLICADO 14/11, versión 2026-11-14-a, `7b0910b`; 216 y 217 piden el servidor `2026-11-14-a`, que lleva también la 13-b: IMPLEMENTADO 14/11 por el dueño, probar ✅, contesta `2026-11-14-a`, enlace fijo `f22f45b…`, 8.941 líneas; volver atrás: ✏️ a la versión anotada Y pegar la 13-a de `0f1eefe…`, 8.104 líneas. `main` con el `.gs` y `SCRIPT_VERSION_ESPERADA` en 14-a desde esta publicación)
- **🛏️ 211 El dibujito de cada producto** (`prodIcoTipo` → colchón/somier/combo/almohada/respaldar/textil/otro; `prodIcoHtml`, memo `PICO_MEMO`): en la ficha
  y las fichas de Administración, la Lista de carga (`cargaAgrupar` guarda una línea de muestra en `px`), Mis pedidos y `#fx-der`. Colchón/somier/combo salen de
  `pryTipoProd` (el código manda); lo demás por la primera palabra (`PICO_ALM`, `PROD_MUEBLE`+`PICO_RESP`, `PROD_TIENDA`+`PICO_TELA`). ⚠️ Solo dibujo: el SVG no lleva
  `<text>` ni `<title>` (las pruebas comparan los textos con y sin el dibujo). En la ficha el nombre cede su ancho (`.pico + .fl-pn{flex-basis:194px}`) para que los
  renglones se partan donde se partían. `tests/test_prod_ico.js` (20).
- **🕓 212 La historia del pedido**: cada guardado que cambia el día o el turno deja `fH` en los productos (`{t, de, a, q, d}`, últimos `FH_HIST_MAX`=8;
  `fhHistAnotar` en `guardarDurable`/`apiSave`, junto a `entHistAnotar`; `FH_SRV` = lo de la planilla, desde `mergePending`, `aplicarSello` y el `conflicto`).
  ⚠️ Un camino NUEVO que mueva la fecha o el turno dice desde dónde con `fhDonde('…')`; `heredarMarcas` pasa `fH` y `deshDevolver` lo saltea. `pedHistHtml` /
  `pedHistDatos`: «🕓 Historia del pedido (N)», plegada, en la ficha de Administración y la de Mis pedidos — la carga, cada cambio de día, los pagos, quién tocó el ✅,
  el cierre, el camión que salió, el GPS de hoy y lo que el cliente escribió al bot (lo que el bot MANDÓ no está: haría falta el servidor). **`FH_DESDE` = el día de
  publicar** (antes de esa fecha la carga no dice «para el …»). Playwright solo con `FH_PRUEBA`. `tests/test_historia_pedido.js` (31).
  🧾 Al juntar: después de un `conflicto` también `entSrvAnotar(actual)` (§4pl): el ✅ que traía la planilla ya no se le anota a quien guarda después (`test_entregado_quien` 7b).
- **🧾 216 «Leer la nota»** (servidor `notaLeer_`, acción `leerNota` afuera del candado, con la clave del equipo): la foto de la nota de venta (`achicarFoto` 1600 px,
  tope 60 s) → Claude (`IA_COMP_MODELO`/`IA_MODELO`, esfuerzo bajo, `NOTA_ESQUEMA`) devuelve nota, fechas, cliente, celular, NIT, facturar a, dirección, productos,
  montos, observaciones y dudas. La página (`#nota-leer` bajo «📦 Datos del pedido», `notaLeer*`) llena SOLO lo vacío, los productos con el código de la nota si
  coincide o `prodCodigoAuto`, y muestra «Revisá lo que leí»; con productos ya cargados ofrece «Usar estos productos»; la fecha de entrega solo con «Usar ese día».
  🚫 Nunca guarda. Tope `NOTA_TOPE_DIA` (80; `NOTA_DIA` cuenta, devuelve lo que Claude no contestó); `IA_NOTA=0` lo apaga; no anota nada en hojas ni registros.
  Solo con servidor ≥ `NOTA_SERVIDOR` (14-a) y, POR AHORA, con la contraseña (`UNLOCKED`; dueño 14/11: «solo al poner la contraseña, de momento la probaré yo»: para
  abrirlo a las vendedoras, sacar `UNLOCKED &&` de `notaLeerVe`); Playwright con `NOTA_PRUEBA`. ~USD 0,02-0,05 por nota. `tests/test_leer_nota.js` (49, el `.gs` real),
  `tests/test_leer_nota_pagina.js` (45).
- **📅 217 El cliente elige el día nuevo por el bot**: si Claude dice `no_esta` u `otro_dia`, la respuesta sale con hasta 3 botones (`rd|<pedido>|<día>|<AM|PM>`,
  `rdOpciones_`: días hábiles con lugar AHORA con las reglas del portero, el mismo turno primero, solo DESPUÉS del día que tenía, `RD_ANTES_DEL_DIA=false`; una vez por
  pedido y día, `RD_OFRECE`). Tocar uno (`rdElegido_`, primero en `waHookAnotar_`) valida y guarda el pedido de cambio en `RD_PEND`, le contesta al cliente y avisa a
  logística (`logistica_cambio_v2`). 🚫 **La fila del pedido no se toca**: el panel (`rd*`: pestaña Bot, «Para hacer», la ficha) ofrece «📅 Mover» (= `reproAplicar`,
  con `forzar` y la clave si hay avisos) y «No, dejarlo»; `rdMarcar` lo marca. Sin plantillas nuevas (los botones son mensaje interactivo). Solo con Claude prendido.
  `rdNoVa_` = `waNoCliente_` + lo que retira el cliente. Página con servidor ≥ `RD_SERVIDOR`; Playwright con `RD_PRUEBA`. `tests/test_wa_otro_dia.js` (60),
  `tests/test_wa_otro_dia_pagina.js` (33).
  🔒 **«📅 Mover» toma ANTES de mover** (16/12, revisión de Jarvis W05-W08; dueño: *«arregla lo que haya que arreglar»*; página 2026-12-16-a, sin tocar el `.gs`):
  `rdMover` llama primero a `rdTomarPedido` (= `rdMarcar` «hecho», bajo el candado del servidor) y mueve SOLO si contesta `ok` sin `ya`; con `ya`
  (el cliente eligió otro día, otra persona tocó «No, dejarlo» o ya lo movió), «no está», un error o sin conexión, NO mueve y lo dice. Si después la
  planilla no acepta el cambio, la tarjeta ya quedó tomada: `avisoVentana` «El pedido NO se movió… movelo con 📅 Reprogramar». Una tarjeta pedida
  desde un celular que ya no es el del pedido (`r.num` ≠ `misWaCliente(p.celular)`, la regla del servidor) es `otronum`: sin «Mover», ámbar en «Para hacer» (también las
  de prueba de `WA_PRUEBA`). ⚠️ No volver a mover primero y marcar después. El cambio automático del bot (la v2, `RD_MOVER`) sigue SIN publicar.
- 💰 **La venta grande va por MARCA** (16/12, dueño: *«una venta grande para Heaven es arriba de 10.000 Bs, para Sueña arriba de 5.000»*, con la de
  Carola de Bs 8.070 que le llegó; `.gs` 2026-12-16-a): `VG_UMBRAL_MARCA` (marca de `WA_MARCAS`; sin marca, la de Heaven), y «arriba de» = MÁS que
  (Bs 10.000 justos no; `vgPasa_`, centavo 0.005). `VENTA_GRANDE_BS` ya no cambia el monto: solo «0» la apaga (`vgApagada_`); otro número,
  probarAntesDeImplementar lo avisa. Un umbral nuevo de una marca va en `VG_UMBRAL_MARCA`. `test_servidor_mall` §4 y 6r/6s cambiaron a conciencia.
- **⚡ 218 Frases rápidas en las observaciones** (`#frq`, `solo-entrega`; `FRQ`, `frqPintar`/`frqTocar`): 📞 Llamar 1 h antes · 📞 Media hora antes · 🏢 Edificio · piso
  · 💵 Paga al recibir · 🛍️ Doble bolsa. Van al final con «. »; prendido = la nota ya lo dice (también escrito a mano: misma lectura que `fichaNota`);
  tocarlo prendido saca SOLO ese pedazo (también lo escrito a mano); los dos «llamar» se reemplazan. La ficha de logística suma «🏢 Es un edificio» (sin piso).
  🚫 **Sin botón «🕐 Horario…»** (dueño, 14/11: *«no me convence ya que no tenemos horas específicas»*): no volver a ponerlo sin que lo pida; la hora escrita
  a mano la sigue leyendo la ficha (`fichaNota`), como antes. `obsRevisar` no avisa por estas frases. `tests/test_frases_rapidas.js` (57).

## 💬🤖🧠🏆 Las mejoras 344-389 (§4qb, 16/11; dueño: «286. Añádelo / 344: 3C,5B / 345,347,349,353,356,359,360,362,364,365…389» y «1A, 2B» para el bono; PUBLICADO 16/11, versión 2026-11-16-a, con todo lo de la 14-b y la 15-a; servidor `2026-11-16-a` IMPLEMENTADO 16/11 por el dueño (probar ✅, contesta `2026-11-16-a`; enlace fijo `263f43d…`, 13.141 líneas; volver atrás: ✏️ a la versión anotada Y pegar la 14-a de `f22f45b…`, 8.941 líneas))
Siete ramas de agentes juntadas (`mej-ia1/ia2/ia3/vis1/vis2/fun/chat`). Todo lo nuevo de la página va APAGADO en Playwright salvo su bandera, y lo que
habla con el servidor nuevo, solo con `servidorTiene('2026-11-16-a')`.
- **💬 344 Chat del equipo** (`chat.js`, archivo aparte, `CHAT_PRUEBA`; `.gs`: hojas «Chat»/«Chat vistos», `chatEnviar/chatLeer/chatBorrar/chatFoto` SIN el candado
  de doPost —candado corto `mallCandado_`—, lo sin leer viaja en `list` como `chat:{v,n,t}`, 90 días con `chatPodar` 4 am): grupo, privado con Eduardo y entre
  compañeras, ventanillas `b:log|…`/`b:conta|…`; @Bloki SIN IA (nunca plata en el grupo); `#11-188` abre la ficha; avisos de Windows (`escritorio.js` tipo «chat»),
  Bloki y el número rojo; SIN WhatsApp (3C). ⚠️ `chatLeer` está en `PRACTICA_LECTURAS`. `test_chat` (76), `test_servidor_chat` (71).
- **🤖 345/349** `obsIa` (Claude lee las observaciones al guardar, 4 s, `OBS_IA_PRUEBA`; lo prometido va a «Para hacer» en `cmp`, lo que dijo tarde en `oia`: los dos
  pasan por `heredarMarcas`) · **347** `atcFotos` (motivo de `ATC_MOTIVOS`, prefijo `atf`, `ATF_PRUEBA`) · **353** la nota contra los precios (`IAC_PREGUNTA_V` 5,
  `renglones:1`). Topes `OBS_IA_TOPE_DIA`/`ATC_FOTOS_TOPE_DIA`; `IA_OBS=0`/`IA_ATC_FOTOS=0` apagan.
- **🧠 356** `porque_semana` lunes 08:00 y día 1 10:00 a WA_DUENO (hoja «IA semanal», sin Claude sale con reglas) y **362** «Quién necesita una mano» en Proyección
  (`iaSemanalAccion_`, `PORQUE_PRUEBA`, `MANO_PRUEBA`) · **359/360/364** `iagAccion_` (`iaAtc`/`iaProductos`/`iaStockSemana`; filas `__atc_ia__`, `__prod_ia__`,
  `__stock_ia__` en `esFilaSistema` vía `esFilaIag`; `IAG_TOPE_*`, `IA_GESTION=0` apaga).
- **🗓️ El «al día» cuenta desde noviembre** (17/11, dueño: *«les cuenta mal por cosas de octubre… debería ser por faltantes y cosas por hacer desde
  noviembre»*): `AL_DIA_DESDE`='2026-11-01'. Un aviso de Contabilidad cuenta por el día del PAGO (`ctaAvCuenta`, `ctaAvCuentan`); los de antes van
  al final de la lista en gris («De antes de noviembre») y en «Para hacer» como 🗂️ sin color, sin contar para el al día, el bono, el rojo ni Bloki.
  Kommo igual por el `ts` del borrador. La factura (`DOCV_DESDE`) y el efectivo (`EFE_CERRADO`) ya arrancaban en noviembre. El «Buen día» del
  `.gs` 17-a tampoco nombra los de antes (`waCtaAvCuenta_` = `ctaAvCuenta`, `WA_AL_DIA_DESDE`; `test_wa_buen_dia_cierre` 7c/7e). `test_al_dia` 7b.
  Página PUBLICADA 17/11, versión 2026-11-17-c.
- **🤖 Las fotos de los avisos se leen solas en CUALQUIER aparato** (17/11, dueño: *«Claude debería hacerlo solo, tiene luz verde total… son
  10-15 en el mes… hablamos de dinero»*): `ctaAvReleer`/`ctaAvLeerPagando` sin la contraseña, cada foto una vez por página (`CTA_AV_RELEO.pedidas`);
  una foto nueva (`iasSubida`) adelanta la revisión. «✓ Ya lo corregí» con una foto sin leer la LEE en ese momento (`ctaAvCorregiDecidir`): coincide
  → se cierra; no coincide o no se pudo leer → pide la razón; el pago borrado se cierra con «borró ese pago». Ya no se cierra nada a ciegas.
  `test_avisos_arreglo` 6d, 7d-7f.
- **🏆 376 b el bono Titanio** (regla del dueño «1A, 2B»): cobra con la MÍNIMA y el panel al día (nada en rojo; el ámbar se perdona) en TODAS las fotos de los lunes
  del mes; la foto la saca la página los lunes desde las 08:00 en `__al_dia_sem__` (nunca pisa una ya guardada); rige desde el 23/11/2026; un lunes sin foto no castiga.
  ⚠️ La regla está DOS veces: `alDiaBonoCumple`/`ccmBonoRegla` (página) y `waAlDiaBonoCumple_`/`waCcmBonoRegla_` (`.gs`, en `waCcmCuenta_`): `tests/test_bono_al_dia_gs.js`
  compara las dos. `AL_DIA_BONO_PRUEBA`.
- **🏆 El bono Titanio antes de cerrar diciembre** (24/12, dueño: *«sí, ármalos y mostrame cómo quedan»*; Jarvis J02-J06 y K63; revisado por Fable; PUBLICADO 24/12, servidor `2026-12-24-a`, página 2026-12-24-b): la foto se juzga con SU
  día en hora de Bolivia (`AL_DIA_REF`, `alDiaProxEntrega`; ⚠️ nada de `todayStr()` en `alDiaCalcular`), aunque salga a la madrugada; el servidor JUNTA las fotos adentro del candado
  (`alDiaFotosJuntar_`: gana la que ya estaba, un `perdon` nuevo entra, lo ilegible no se pisa: `fotos_ilegibles`; ⚠️ SACAR un `perdon` o cambiar una foto vieja ya no se puede guardando la fila); con la fila rota (`alDiaSemMala`) no se cierra el mes; el cierre comercial
  manda `cv` = `CCM_CV` y las fotos `fv:1` (⚠️ también un guardado a mano de `__al_dia_sem__`), y el .gs pide `CCM_CV_MIN` (⚠️ si cambia la cuenta de la comisión o del bono, subir los dos); los textos dicen el día y la hora de la próxima foto (`alDiaSemProx`,
  `alDiaSemDiaTxt` = `waAlDiaDiaTxt_`). `test_bono_al_dia` §8, `test_fotos_lunes_gs`.
- **🔗✂️ Dos ventas en la misma ficha de Kommo** (23/12, dueño: «Si»; servidor `2026-12-23-j`): un lead ya unido a una venta no se usa para otra, aunque su borrador siga en la
  bandeja (`kSnapshot_().venta` en `kcOcupados_`; pasó con la 12-148 y la 12-164). Para separar las que ya la comparten: `kommoCierre` {id, total, separar:1} (`kcSeparar_`) le da a
  `id` su ficha y le devuelve a la compartida el total y la fecha de la otra. `test_kommo_cierre` h2, i1-i3.
- **🏆 El bono Titanio, tres arreglos** (23/12, dueño: *«se paga solo si pasan su mínimo, con el panel al día, y es el 1 % de solo colchones titanio (latex y ice)»* y *«sí las dos
  cosas, desde la entrega»*; servidor `2026-12-23-i` + página 2026-12-23-j, PUBLICADOS 23/12): (1) la factura se pone en rojo a los 4 días de la ENTREGA (`alDiaFacDesde`), no de la carga;
  (2) `CCM_TITANIO` (= `WA_CCM_TITANIO` del .gs, iguales) reconoce el Titanio mal escrito («TITNIO»); (3) la foto del lunes se arma con la planilla recién leída (Jarvis J01). Las fotos de diciembre que solo estaban en rojo por eso se corrigieron con `perdon` + `antes`. `test_al_dia` §8.
- **📶 Las comisiones con los escalones en Bs de CADA vendedora** (§4qf, 17/11; dueño: *«calculas por % de presupuesto y mínimo. Nosotros se los
  asignamos cada mes»*): `vd[v] = [mínima, presupuesto, [[Bs, %]…]]` en `__metas__`; con escalones vale el más alto alcanzado (debajo del primero, 0) y
  NO la escala de la marca (`ccmEmVend`, `ccmTramoMonto`; Sueña sin escalones sigue con `esc`). Noviembre = las tablas del dueño (`CCM_TRAMOS_DUENO`,
  mientras no haya escalones guardados; la de Mia Plaza sin nombre = Jonathan). Se editan en 🏁 Cierre comercial → ✏️ Metas («2 % desde 90.000 · …»).
  ⚠️ Toda cuenta nueva del % usa `r.em` (la escala de la vendedora), nunca `es.esc[r.g]` a secas. `.gs` **2026-11-17-a** con lo mismo (`waCcmEmVend_`;
  lo implementa el dueño, la página sigue esperando la 16-a). PÁGINA PUBLICADA 17/11, versión 2026-11-17-a (dueño: «Sí es Jonathan, publica»), junto con §4qe.
  Playwright: solo con `CCM_TRAMOS_PRUEBA`. `tests/test_comision_escalones.js` (27).
- **Visuales**: 366 ficha de Contabilidad ancha (`CTA_ANCHA_PRUEBA`; ⚠️ la ficha se arma por bloques `cab/arriba/row/prods/formPago/acciones`: algo nuevo de la ficha va
  en su bloque, y `acciones` lleva la caja de la 379) · 368 Stock con el Plan primero · 369 Proyección con índice · 370 filtros en un renglón con la ficha al costado ·
  371 «Tu día» al costado · 372 Guardar en «Tu pedido» · 373 globito de ayuda · 374 un renglón por producto en Contabilidad · 375 ATC con la lista arriba ·
  376 la comisión en escalera · 377 «ⓘ Cómo funciona» (`ayudaComo`) · 378 encabezado bajo en 768 · 385 la fecha en letras. 367 quedó SOLO en fotos.
  📏 **El encabezado en UN renglón** (§4qe, 17/11, captura del dueño desde el iPad: con la meta chica, «Buscar», «💬 Chat» y la campanita los
  anillos bajaban a un 2º renglón y el encabezado bajo medía 193 px): `hdrCompactar` (desde `hdrMedir`; un `ResizeObserver` de `.header-in` lo
  llama cuando entra algo después, p. ej. el chat; al cambiar la ventana vuelve a probar desde 0) achica de a un paso hasta que entra:
  `hc1` sin «Ctrl K» · `hc2` «Buscar» y «Chat» en círculo · `hc3` la meta chica sin barrita · 4-6 la cuenta de la 434 (`hc-chica` → `hc-mini` →
  `hc-no`; `hcAcomodar` ya no decide sola, llama a `hdrMedir(true)`) · 7 `hc-sindia` sin el día. ⚠️ Algo NUEVO en `.header-in` entra en ese orden
  (y si tiene versión chica, va en un paso). No mide con el encabezado chico (al bajar) ni en el celular (≤ 560). `tests/test_hdr_un_renglon.js` (16),
  `test_v434_cuenta_tema` 4c-4e cambiaron a conciencia (la cuenta se achica después de los botones).
  📱 **La ventana larga (430) resta la franja de arriba** (17/11, captura del dueño: el título de la ficha medio tapado y empañado debajo de la hora
  del iPad): con `html.sa-top`/`html.wco` el `max-height` de `#modal-box.alta` resta `--sa-t`/`--wco-h` y `mpieAplicar` cuenta el borde de arriba
  de la ventana; sin eso medía 24 px más que la pantalla y se arrastraba para arriba. `test_v430_ventana_pie` §7.
  🌙 **«Antes de irte» (310) solo para un nombre de vendedora y con el campo quieto** (17/11, dueño: *«al querer cambiar de nombre de vendedor cada
  vez que borré una letra me salió ese aviso como 10 veces»*): `renderMis` corre con cada tecla de «Tu nombre» y cada pedazo («Isabel Robled»,
  «I») era otra vendedora sin verlo hoy. `antesIrteQuizas` exige `antesIrteConocido(v)` (de `VENDEDORES` o con pedidos) y, con el campo en uso,
  espera `ANTES_IRTE_QUIETO_MS`=1,5 s con el mismo nombre. ⚠️ Algo NUEVO que salga solo desde `renderMis` por vendedora, igual. `test_antes_irte` 5c-5e.
- **📥 Cuándo se cargó cada pago, solo con la contraseña** (08/12, dueño, con la ficha de Isabel: dos pagos «del 02/12» y uno se cargó el 07/12;
  *«quiero que esos historial se puedan ver, pero solo cuando se colocan la contraseña»*; página 2026-12-08-a): `pagHistAnotar` también anota un pago
  NUEVO en `pH` (`tp:'nuevo'`) y cada renglón guarda las claves de lo que quedó (`ak` = `pagClaveDe`: fecha|método|banco|monto). La ficha de
  Contabilidad (`contaPagosHtml` → `pagCargaHtml`) dice debajo de cada pago «🔒 📥 cargado el … · quién · desde dónde» (o «corregido por última
  vez», o «con la venta» para el anticipo y las ventas desde `PAG_CARGA_DESDE`; lo de antes: «no quedó anotado»), y la 🕓 Historia del pedido
  «cargó un pago», las dos SOLO con `UNLOCKED`. ⚠️ `tp:'nuevo'` NO es una corrección: `phSemanaDatos` lo saltea. `test_pago_corrigieron` 3-3c.
- **Funcionales**: 379 factura/remisión al marcar «cargada» · 380 una venta cargada que cambia vuelve a «sin cargar» (`rc`) · 386 quién corrigió cada pago (`pH`) ·
  387 lo atrasado que el GPS vio, aparte · 389 «🧹 Ordenar mi bandeja» · 384 el lugar guardado en los pedidos por correo (`cargar_pedidos.py` lee `__destinos__`) y
  la zona de ROHO · 381/382 Bloki enseña y «📊 Uso del panel» (fila `__ensena__`) · 383 las ventas de tienda salen de «Por cargar» (dueño: «cada tienda carga al sistema
  sus ventas propias»; `talCargaAfuera`).
- ⏸️ `mayoristas_vencido` (181) APAGADO desde la 16-a (dueño: «A»): `WA_MV_ACTIVO=1` lo prende (`prenderMayoristasVencido`).
- Página de las ideas visuales 390-440 con fotos de antes y después: https://claude.ai/artifact/UiXo1B76sghNpj2XpYW183 (nada programado).
- 🔐 **Revisión de Fable del `.gs` 16-a (16/11, ANTES de implementar)**: la clave del equipo se CIERRA ante un error (`cfgLeer_`/`cfgProp_`: una
  `getProperties` por llamada; sin poder leer → `busy`, nunca pasa; GET_CERRADO → cerrado); «Rechazos» sin nada de lo que trae un pedido sin la
  clave (`rechazoAjeno_`, 6 por minuto en la caché); WA_HOOK_MAL en la caché; texto libre con «'» si empieza con = + - @ ' (`celdaTexto_`/`celdaLeer_`,
  `filaTexto_` en «Bot WhatsApp», «Borrados», «Geo», «IA comprobantes»; formato `@` en 17 columnas, marca TXT_COLS); el cuerpo de una plantilla ≤ 1.000
  letras (`waCuerpoTope_`, 132005 = `WA_PLANTILLA_LARGA` baja al respaldo); `waRepasoBot_` no pierde lo tomado (try por mensaje + general).
  🧷 **La ÚLTIMA línea del `.gs` es `var FIN_DEL_ARCHIVO = '<SCRIPT_VERSION>';`** (probar da ❌ CORTADO sin ella): al dar el enlace al dueño, decir
  esa línea, ya no «`}` con `return borrador;`». Un `.gs` nuevo cambia las TRES (`SCRIPT_VERSION`, `ESTA_VERSION`, `FIN_DEL_ARCHIVO`).
  `tests/test_gs_fable.js` (34), `tests/test_gs_texto_seguro.js` (53).

## 🟠 «Productos que no hay» en naranja y Bloki lo dice una vez por día (15/12; dueño: *«eso debería estar como alerta naranja no roja, y gritalo 1 vez en la mañana la primera vez que abren el panel no cada 3 min»* → «solo cambia lo de stock»; página 2026-12-15-a)
En «📋 Para hacer» de la vendedora y del equipo va con `sev:'a'` y 🟠 (`stk:1` en el de la vendedora); el cartel de Mis pedidos (`avisoMisHtml`), en
ámbar. El golpe de Bloki (`blokiGolpeDatos`) lo suma SOLO si hoy no se lo dijo a esa vendedora en este aparato (`blokiStockGritado`/`blokiStockMarcar`,
`me_bk_stock`); sin nada rojo, el golpe dice «🟠 ¡Ojo, …!» y «Te lo digo una vez por día». Las demás alertas rojas siguen cada 15 min. No toca el «al
día» ni el bono (`alDiaDatos` no lo mira). `test_bloki_golpe` 14-18, `test_mis_arriba` 2a (cambiada a conciencia).
🧾 **La factura, 2 veces por día** (15/12, dueño: *«lo de factura 2 veces al día»*; página 2026-12-15-c): «Anotá la factura o la nota de remisión»
sigue ROJA en «Para hacer» (`doc:1`), pero el golpe de Bloki la suma solo si `blokiDocPuede` (`me_bk_doc`: `BLOKI_DOC_VECES`=2 por día y vendedora, con
`BLOKI_DOC_ENTRE_MS`=4 h entre una y otra); sola, el pie dice «Lo de la factura te lo recuerdo 2 veces por día». `test_bloki_golpe` 19-21.

## 💚🛏️ ATC: garantía y contra costo, por marca (15/12; dueño: *«quiero ver cuántas son de Sueña y cuántas de Heaven en el mes»* → *«atc por garantía, atc contra
costo, atc garantía x marca»*; página 2026-12-15-d)
En la pestaña ATC, arriba de «Garantía o contra costo», la tablita `atcMarcasHtml` (`.atc-mx`): una fila por marca del PRODUCTO (`atciMarcaAtc`, la
del informe PDF; sin producto de marca, la del vendedor) y columnas Garantía / Contra costo (/ Sin marcar) / Total, con los otros filtros. Tocar un número
pone los filtros «Marca» (`#atc-marca`, nuevo, en `atcLista`) y «Tipo»; otra vez, los saca (`atcMarcaFiltro`). Diciembre real: Heaven 7+1, Sueña 3+0,
1 sin marca. Solo mira. `tests/test_atc_marca.js` (5).

## 🔐🛏️📷 Las ideas 451-470 elegidas por el dueño (22/11; «Quiero las ideas 451, 452, 453, 456, 457, 458, 459, 461, 462, 464, 465, 466, 467, 469, 470» y la 455 con las fotos reales; PÁGINA PUBLICADA 22/11, versión 2026-11-22-c (dueño: «1,2,3,4 si»: la Papelera 30 días, el «sin camión» de mañana una vez arriba, 2 h / 4 h hábiles del cliente que espera, publicar); la 451-453 piden el servidor `2026-11-22-a`, lo implementa el dueño (enlace fijo `5b9059f…`, 14.430 líneas); volver atrás: ✏️ a la versión anotada Y pegar la 21-a de `92c7cfa…`, 14.111 líneas)
Muestra de las ideas: https://claude.ai/artifact/AS5G5Tp85Bmq7d2VDKq1rk. Cinco agentes en ramas aparte (`ag-a`…`ag-e`) juntadas a mano; todo lo nuevo de la página apagado en
Playwright salvo su bandera.
### 📷 455 La foto de cada producto (22/11; dueño: «Si ármalo», «Si conviértelas y si tb no olvides sueña»)
- Una foto por LÍNEA en lugar del dibujito de la 211 (`prodIcoHtml` → `prodFotoDe`/`prodFotoImg`): renglón del formulario (`.prod-foto`, `prodFotoFila`, desde
  `pintarTotalProds` y los `input`/`change` del renglón), ficha, Lista de carga, Mis pedidos, `#fx-der`. Solo colchón y somier (`prodIcoTipo`); combos, ROHO
  (Carioca/Bahía/Flex) y lo de tienda siguen con el dibujo. `alt=""` (no suma letras). Tocar = `pfotoVer` (la grande; en la Lista de carga NO cambia el tilde).
- `PFOTO_LINEAS` (25: 15 Heaven, 10 Sueña —Lite y Smart (22/11, dueño: *«te faltó el lite y el smart»*): las fotos de estudio que MANDÓ el dueño por el chat, puestas a mano en `fotos-productos/` (no están en `elegidas.txt`: el robot las pisaría)—; el somier ANTES que el colchón de la misma línea; el somier de Sueña por el COLOR escrito, beige/plomo; sin color, sin foto).
  ⚠️ Una foto nueva = el archivo en `fotos-productos/` (360 px) y `fotos-productos/grande/` (1000 px) + un renglón en `PFOTO_LINEAS` + subir `PFOTO_V`.
- 🤖 Las fotos vienen del Drive con el robot «Fotos de productos desde el Drive» (`fotos-drive.yml`, solo en una rama, nunca main): `herramientas/fotos_drive/bajar.py`
  pide la MINIATURA de Drive (desde la sesión no se llega al Drive y la conexión no baja más de 10 MB; las de Heaven son TIF de 140-210 MB). `carpetas.txt` (Heaven
  «FOTOS HEAVEN 2026», Sueña «SUEÑA - FOTOS» y «Fotos Colchones Sueña», las tres compartidas con el enlace) → hojas para elegir en `salida/` (`HOJAS_DE_NUEVO=1`
  para rehacerlas); `elegidas.txt` (`clave|id`, y `|abajo:NN` para quedarse con el NN % de abajo: saca gente o escritorios del fondo) → las fotos. Playwright: `FOTO_PRUEBA`. `tests/test_prod_foto.js` (16). Muestra: https://claude.ai/artifact/EvgFM189kumuVZPdUcA6CR
### 🔐🗑💾 La puerta GET, la Papelera y el respaldo probado (451, 452 y 453, 22/11; dueño: «451, 452 y 453» con la muestra https://claude.ai/artifact/AS5G5Tp85Bmq7d2VDKq1rk; servidor `2026-11-22-a`, lo implementa el dueño)
- 🛑 **DESCARTADO (23/11, dueño: «dejarlo como está… dejar la 21-a»)**: la Papelera (452) y la prueba del respaldo (453) NO se implementan. Siete
  revisiones de Jarvis (23-a … 23-g) siguieron encontrando casos de recuperación a medias y de reconstrucción del historial; Jarvis recomendó
  mantener la 21-a. **En producción queda la `2026-11-21-a`.** Desde el 23/11 el `.gs` del repo es la **`2026-11-23-h` = la 21-a + «✍️ creó
  el lead y anota»** (sin Papelera ni prueba del respaldo); la 22-a vive en el historial (`254f324…`), y `test_papelera`, `test_respaldo_prueba`
  y `test_puerta_get` la prueban desde ahí. La página prende «🗑 Lo borrado» y el aviso del respaldo SOLO con un servidor 2026-11-22-x
  (`servidorPapelera`): «≥ 22-a» ya no alcanza.
  Lo de la página («🗑 Lo borrado», el aviso del respaldo) queda inerte: se prende solo con un servidor ≥ 22-a. Las versiones 23-a … 23-g están
  en la rama LOCAL `respaldo-papelera-23g` (no subida), por si algún día se retoma. La puerta GET (451) sigue sirviendo sin tocar el servidor:
  la 21-a ya respeta `GET_CERRADO` (archivo aparte `herramientas/cerrar_puerta_get.gs`).
- 🚪 **451** `herramientas/cerrar_puerta_get.gs` = archivo APARTE del proyecto (Propiedades es de solo lectura): ▶ `cerrarPuertaGetUnaVez` pone `GET_CERRADO=1` (`doGet` → `get_cerrado` sin leer la hoja), `abrirPuertaGetUnaVez` la saca, `verPuertaGetUnaVez` solo mira. Nada del repo lee por GET; la verificación de Meta (`hub.challenge`) va ANTES de la puerta. Lo que Google convierte de POST a GET (§4fx) vuelve `get_cerrado` y se reintenta: página (`respuesta_de_lectura`), `traer_kommo.es_lectura`, `cargar_pedidos.post`; el diagnóstico lo dice «bien». Probar (§26) dice si está cerrada. `tests/test_puerta_get.js` (16).
- 🗑 **452** `doDelete` → `borradoAnotar_` → `papeleraAnotar_`: la fila entera (`rowToRec_`) en la hoja **«Papelera»** (aparte de «Borrados», que sigue sin celulares; poda a 35 días, tope 3.000). Sin filas del sistema salvo retiros (`papeleraRecuperable_`). `borradosLeer` (sin candado) = 30 días, lo de antes de la 22-a sale de «Borrados» con `sinCopia`. `borradoRecuperar` {id, t} (con el candado): `ya_esta` si el id existe; si no, la fila tal cual con sello NUEVO, `recientesAnotar_('r')`, fuera de KOMMO_DESCARTADOS (`kNoDescartar_`), fotos de vuelta de la papelera de Drive / «Fotos huérfanas» (`papeleraFotosVolver_`; las que no están, `fotosPerdidas`), `ocRepetida` si otro tomó el N°. Sin bot ni reservas. Página: «🗑 Lo borrado» en «⚙️ Ajustes y claves», solo con la contraseña (`lbrBotonPintar`), `#lbr-overlay` (adm-ov, `lbr*`), «↩️ Recuperar» con `preguntaYa` → `refrescarEstadoYa`; con servidor < 22-a, un cartel. `apiDelete` manda `quien: quienEdita()` (y `apiPost` lo respeta para `delete`/`borradoRecuperar`). Playwright solo `LBR_PRUEBA`. `tests/test_papelera.js` (35).
- 💾 **453** `probarRespaldo()` (también desde el editor) abre la última copia de «Backups Pedidos MultiEspumas» (`SpreadsheetApp.openById`) y compara fila por fila: mismo sello = igual (si no, `distintas`), sello y carga anteriores a la copia = tiene que estar (`faltan`), lo de después no es error; copia ≤ 36 h y sumas de control iguales. Resultado en `RESPALDO_PRUEBA`; la `list` lo lleva chico (`rp`, de `cfgProp_`: sin operaciones de propiedades de más). `probarRespaldoAuto` (disparador de los lunes 5 am, `onWeekDay` o cada madrugada) corre el primer lunes del mes, o si la última falló o tiene > 31 días. Ningún WhatsApp. Página: «Para hacer» de Administración `rspHacer` (🔴 falló, 🟡 nunca o > 40 días; `ADM_AV.resp`; solo `asisVeAdm` y servidor ≥ 22-a) y la línea en «📊 Uso del panel» (`rspLinea`). Playwright solo `RSP_PRUEBA`. `tests/test_respaldo_prueba.js` (32).
- ⚠️ Una lectura de la planilla NUEVA en una herramienta: por POST y aceptando `get_cerrado` como «reintentar». Un camino nuevo que borre filas pasa por `doDelete` (si no, no hay Papelera). `test_servidor` §11 A/H, `test_avisa_cuando` 1a, `test_wa_mayoristas` 6a y `test_wa_pedir_hoy` aceptan la página en 21-a con el servidor 22-a.
### 🗑️💵🏷️ Cuidar la plata y los precios: 461, 462 y 466 (22/11; el dueño las eligió de la muestra https://claude.ai/artifact/AS5G5Tp85Bmq7d2VDKq1rk; en la rama `ag-b-precios`)
- **🗑️🔑 461 Borrar una venta con pagos pide la contraseña**: `borrarPagosPuede(id, otraVez)` al empezar `borrarConDeshacer` (por ahí pasan TODOS los botones de
  borrar un pedido). Con pagos (`borrarPagosDe`: `contaPagos` con monto > 0.005, flete cobrado incluido, o una «PAGADA sin monto»), la ventana del panel dice
  cuánto, de qué fecha y con qué, y que sale del Cuadre; sin `UNLOCKED` pide la contraseña del PANEL (`LS_ADMIN`, como `cupxClave`; `asegurarClaveAdmin` es la
  ADMIN_KEY del servidor, hoy sin poner: no protegería nada); con ella, solo confirma. Contabilidad con pagos ya no hace además su «Última confirmación».
  Retiros, filas del sistema y borradores de Kommo no. Playwright: `BORRAR_CLAVE_PRUEBA`. `tests/test_borrar_con_pagos.js` (18).
- **✏️ 462 `prH` = quién cambió el precio después de cargar** (`prhHistAnotar` en `guardarDurable`/`apiSave`, ANTES de `pagHistAnotar`: comparte `PAG_DONDE`;
  contra `PRH_SRV`, el texto de la planilla de `mergePending`/`aplicarSello`/`conflicto`; en camino, `PRH_LOC`): {t, q, d, r:[{c, n, de, a, u}], tot:{de, a}, k}.
  ⚠️ Un precio puesto POR PRIMERA VEZ (renglón en 0) no es un cambio, ni el total que se movió por eso; cambiar el producto por otro tampoco (eso es `mod`/`rc`).
  Sin ATC/RPT (`pagNoVa`). `heredarMarcas` lo pasa, `deshDevolver` lo saltea. Historia del pedido + Contabilidad → «💵 Precios del mes» (`prmAbrir`, botón
  `#prm-btn` solo con la contraseña; Copiar y Excel con la plata `{v,t:'n',s:2}`). Playwright: `PRH_PRUEBA`. `tests/test_precio_historia.js` (21).
- **🏷️ 466 Precio muy por debajo del de siempre** (`dscRevisar`, en `submitPedido` DESPUÉS de todas las validaciones, antes de «¿se entregó?»): venta del equipo
  (sin ATC/RPT, Eduardo, ROHO, internos ni mayoristas), un renglón NUEVO o con el precio CAMBIADO más de `DSC_UMBRAL`=15 % debajo de la mediana del EQUIPO para
  ese código en `DSC_DIAS`=90 días (≥ `DSC_MIN_VENTAS`=3; no `precioTipico` a secas: mezcla los precios de mayorista de Eduardo) → `preguntaOpcionYa` (nueva:
  la ventana con varios botones, `o.opciones`) con promoción · cliente antiguo · combo · otro (pide escribirlo) · «Corregir el precio». Nunca frena. Un combo
  con ≥ 2 renglones cuya suma no baja 15 % no pregunta. El motivo: `dsc` {m, x, tip, t, q} en el renglón (`heredarMarcas` lo pasa con el mismo precio).
  Con la planilla real: 8 de 229 ventas de noviembre (casi todas el CONFORT PLUS a 1.230 de la promoción). Playwright: `DSC_PRUEBA`. `tests/test_precio_bajo.js` (25).
### ⚠️▤🔁 Las mejoras 459, 469 y 470: logística y Administración (22/11; dueño las eligió con la muestra https://claude.ai/artifact/AS5G5Tp85Bmq7d2VDKq1rk; en la rama `ag-c-logistica`)
- **⚠️ 459 Entregas de mañana en riesgo** (`riesgo*`): desde `RIESGO_HORA`=11:00 de Bolivia (dueño, 23/11: «a las 11 am»; antes 15:00), los pedidos del próximo día con camión (`proximoDiaEntrega`, los de
  `cierreEntEntra`: ATC y RPT sí, la ATC no mira stock) con (a) stock ⬜/🔴 (`semanaLinea` rev/nohay), (b) sin ubicación (`ubfEntra` + `ubfEstado`, la ≈ no cuenta) o
  (c) sin camión (`vehiculoDe` vacío y no `fichaRetira`) → «Para hacer» en rojo («N entregas de mañana en riesgo»); (d) `saldoACobrar` > 0.005 va aparte, solo informativo
  (azul si es lo único). ⚠️ Si NINGÚN pedido de ese día tiene camión todavía (`camG`), «sin camión» no hace a cada uno «en riesgo»: la lista lo dice una vez arriba (con la
  planilla real los camiones se asignan esa mañana; el renglón «🚚 Sin camión para …» de siempre ya lo cuenta). Lista `riesgoAbrir` con «📦 Abrir el pedido» (← Volver),
  «💬 Pedir ubicación» (`ubfWaUrl`), «✏️ Pegar» y «🚚 Asignar camión…» (`cvAsignar`). Bloki a logística: `l-riesgo|…` en `asisLogistica`. Solo mira. `RIESGO_PRUEBA`.
  `tests/test_riesgo_manana.js` (13).
- **▤ 469 Compacta**: tercera vista de Administración (`admVista()` → 'compacta'; `me_adm_vista`), una línea por pedido (`admCompactaHtml`: N° del día, `admFichaColor`,
  `clfNombre`, productos sin lo de tienda, `pedidoLugaresHtml`, camión), en `admFichasPintar` con los mismos grupos y la misma lista. ⚠️ Lo que decía `admVista()==='fichas'`
  ahora es `admVista()!=='tabla'` (la compacta tampoco arma la tabla). En el celular (≤700 px, `admCelu`) se ve como fichas y no se ofrece. Playwright: la tabla salvo
  `ADM_FICHAS_PRUEBA`/`ADM_COMPACTA_PRUEBA`. `tests/test_adm_compacta.js` (10).
- **🔁 470 Qué cambió hoy** (`chv*`, barrita `#adm-chv` + «Para hacer» con lo sin ver + `chvAbrir`): pedidos de hoy en adelante (o «avisa cuándo») sin entregar. Día y turno de
  `fH`; lo marcado «⚠️ Modificado» de `mod` (con `por`); lo demás (productos, dirección, zona, ubicación, observaciones de un pedido que nadie revisó) NO deja historia: lo nota
  ESTE aparato comparando con su foto (`me_cambio_foto`, ~28 KB con la planilla real; `me_cambio_hoy` solo lo de hoy) y dice la hora en que lo notó, no quién. La primera vez
  solo toma la foto. Lo guardado desde este aparato (`chvPropio`, al lado de `fhHistAnotar` en `guardarDurable`/`apiSave`) o con el mismo nombre de `quienEdita()` no cuenta.
  Visto = «✓ Visto» (`me_cambio_visto`) o abrir la ficha (`me_ficha_vista`; `showPedidoModal` corre `chvMirar(true)` antes de anotarla). `CAMBIOS_PRUEBA`. `tests/test_cambio_hoy.js` (11).
### 👁💬⚠️ Las mejoras 458, 464 y 465: quién vio cada aviso, el cliente que espera respuesta y el cliente que debe (22/11; dueño, con la muestra de las ideas 441-470; en la rama)
- **👁 458 Quién vio cada aviso**: el aviso de Contabilidad a la vista en «📋 Para hacer» de SU vendedora (los 5 de arriba, o todos con «Ver más»),
  abrir su lista (`ctaAvVer`) o el anuncio en grande (`anuncioGrito`, no el de la semana) anota la PRIMERA vez (`vistosAnotar`). Fila del sistema
  NUEVA **`__vistos__`** (`VISTOS_ID`, en `esFilaSistema`), `{v:1, k:[["v","cta:<id>"|"an:<ts>",quién,ms]…]}`, por `REESCRITAS` (relee + sello + `juntar`),
  en LOTE a los 20 s, una vez por aviso y persona; poda a 45 días y 30.000 letras. ⚠️ NO va en `__anuncio__` (gana el último: pisaría el texto) ni
  en `__avisos_conta__` (una página vieja la reescribe entera). ⚠️ El `.gs` 21-a no la tiene en `SISTEMA_JUNTA_OPCIONAL` (no compara el sello): lo
  anotado vive también en `me_vistos` y `vistosRecuperar` (desde `nxBadges`) lo reenvía si una lectura ya no lo trae, cada 10 min como mucho. Sin
  conexión no entra a la cola. Con la contraseña puesta, mirar la lista de otra no cuenta (`vistosEsElla`). Se ve con la contraseña: «👁 Lo vio el …» /
  «🙈 No lo abrió · hace N días» en `ctaAvVer('')` y `ctaAvEstadoHtml`; «📢 Decir anuncio» dice quiénes lo vieron y qué vendedoras no
  (`vistosVendedoras`). `VISTOS_PRUEBA`. `tests/test_avisos_vistos.js` (22).
- **💬 464 Cliente que espera respuesta del bot**: `waSinResp(minH, v)` sobre `WA_RESP` sin atender (sin reacciones «—» ni la ubicación que ya quedó
  sola) con `horasHabilesEntre` (lunes a sábado 08:30-19:00 de Bolivia, `pryDiaHabil`). Más de 2 h hábiles → «Para hacer» de su vendedora, ROJO
  arriba de todo («💬 Carmen Ortiz espera respuesta hace 3 h», `sinRespHacerVend`); más de 4 → «Para hacer» de Administración (`sinRespHacerAdm`, solo
  `asisVeAdm`); Bloki igual. «Contestar» = `waSinRespVer` (su WhatsApp con `misWaCliente` + «✓ Ya lo atendí» = `waRespAtender`). El renglón azul de
  siempre ya no cuenta las que van en rojo. Eduardo, ROHO e internos no. `SINRESP_PRUEBA`. `tests/test_wa_sin_respuesta.js` (17).
- **⚠️ 465 El cliente debe o tiene una ATC abierta**: en un 📄 OC (nuevo o al editar), `#cli-debe` debajo del celular (`cliDebeDatos`: mismo
  `cliCelClave`, otra venta `docVentaEntregada` con `contaFaltaCobrar` > 0.005 y sin `fueraDeConta`; o una ATC con `atcEstado` ≠ cerrada; la que se edita
  no cuenta). Solo avisa. «Ver» (ficha de Mis pedidos / `verAtc`, encima del formulario) solo si es suya o con la contraseña; si no, «· de otra
  vendedora». No con Eduardo, ROHO, internos ni RPT. `CLI_DEBE_PRUEBA`. `tests/test_cliente_debe.js` (11). Con la planilla del 22/11: de 213 clientes
  con ventas de noviembre, 4 lo habrían visto (2 por deuda, Bs 10.300 en total; 2 por una ATC abierta).
### 📸🔥📊 Mi día en una imagen (456), el mapa de calor de las ATC (457) y la semana en una imagen (467) (22/11; el dueño las eligió con la muestra; en la rama `ag-e-visual`)
- **📸 Una sola ventana para las dos imágenes** (`imgVentana`): vista previa + «⬇️ Bajar la imagen» + «📤 Compartir» (solo con `navigator.canShare({files})`) +
  «📋 Copiar la imagen» (solo con `ClipboardItem`). El panel no manda nada. Se dibuja con Canvas 2D (`imgTexto` achica la letra si no entra, `imgParrafo`,
  `imgDegrade`, `imgLogoPoner` recorta el margen y el marco del `LOGO_B64`), con Inter cargada (`imgPreparar`) y SIN emojis adentro (sin su letra salen cuadraditos).
- **456** (`midiaDatos`/`midiaDibujar`/`midiaAbrir`, botón `#midia-btn` en «☀️ Tu día»; no Eduardo, ROHO, internos ni «👑 Ver todos»): HOY = lo cargado hoy (`pryVentas`
  con `x.reg`, = `recoVentasPorDia` y `metaDiaDatos().hoy`); EL MES = su fila de «Por vendedor» (`proyeccionMes`), el puesto = su lugar en esa marca; la meta =
  `ccmMetas` (presupuesto, si no la mínima; = `misComisionDatos().meta/falta`). Sin metas del mes, sin barra ni «te faltan». Playwright: `MIDIA_PRUEBA`.
- **457** (`atcCalorHtml` en `atcqPintar`, caja `#atq-calor` a lo ancho): la MISMA cuenta de «⏳ A cuántos meses» (`atcqEdades`, que ahora guarda `l.ids[tramo]`), «Sin fecha»
  en gris aparte; tocar una celda (`ATC_CALOR`, `atcCalorSel`) filtra `atcLista` (2° argumento `sinCalor` para la cuenta sin la celda) con el cartel `#atc-calor-chip`;
  frase con ≥ `ATC_CALOR_MIN_FRASE`=3. Playwright: `ATC_CALOR_PRUEBA`.
- **467** (`semImgDatos`/`semImgCosas`/`semImgDibujar`/`semImgAbrir`, botón `#pry-semimg-w` en Proyección): lunes a sábado por el DÍA DE CARGA (`x.reg`), por marca (`x.g`) y tienda
  (`x.st`), mayoristas y ROHO aparte, el domingo aparte; «3 cosas para mirar» solo con datos (las entregas que cambiaron de día salen de `fH`, desde `FH_DESDE`). ‹ › con
  `SEMIMG.off` (0 = la semana pasada, no hay más nueva). Alto de la imagen variable (≥ 1350). Bloki (`semImgAviso` en `asisAvisos`): lunes desde las 08:00, con
  `UNLOCKED`, una vez por semana y aparato (`me_semimg_lun`, lo marca abrir la imagen). Playwright: `SEMANA_IMG_PRUEBA`.
- ⚠️ Nada se calcula aparte: si cambia `pryVentas`, `proyeccionMes`, `ccmMetas` o `atcqEdades`, las imágenes y la grilla cambian solas.
  `tests/test_mi_dia_imagen.js` (16), `tests/test_atc_calor.js` (15), `tests/test_semana_imagen.js` (23).

## 📷🧾 La foto de la nota de venta, obligatoria para los vendedores, y la revisión de Claude (11/12; dueño: *«nota de venta obligatorio para los vendedores, con imagen cargada, y revisión de IA que está llenada»*; página 2026-12-11-e)
- A quién (`notaFotoPide`): una venta NUEVA de 📄 OC (también la venta de tienda y el borrador de Kommo que se completa) de un vendedor del equipo;
  no Eduardo, ROHO, internos, ATC, RPT ni editar una venta ya guardada. Sin la foto Guardar no deja (`markErr('nota-foto-box')`, «Para guardar» y
  los pasos con `notaFotoListo`); con la contraseña pregunta «Guardar sin la foto».
- La foto (`notaFotoSubir`, una sola) va en `productos[0].nfot` Y en la columna de fotos (el barrido de huérfanas); `fotosEntregaDe` no la cuenta.
- 🤖 Apenas sube la lee Claude con la acción `leerNota` del servidor (la de «🧾 Leer la nota», tope NOTA_TOPE_DIA, sin servidor nuevo) y
  `notaFotoProblemas` dice: no es una nota, borrosa, sin N°, otro N°, sin llenar, otro total. Al guardar se pregunta («✏️ Corregir» / «💾 Guardar
  igual»); sin Claude (tope, práctica, red…) se guarda igual. Mientras lee, Guardar espera hasta `NOTA_FOTO_ESPERA_MS`. En el pedido queda
  `nfia` {n, t, ok, av, g, err}. ⚠️ `notaFotoAlRec` va DESPUÉS de la pregunta (si no, «Guardar igual» no se anota).
- Una página sin F5 no lo pide (no hay control en el servidor). Playwright solo con `NOTA_FOTO_PRUEBA`. `tests/test_nota_foto.js` (36).
- 🛡️ **El servidor también la exige, no se saca al editar, y la página nueva se pone sola** (21/12; dueño, con la 12-267 de María: *«¿cómo pudo
  cargar un pedido sin SUBIR LA NOTA DE VENTA?»* → *«si arma 1 y 2, menos la 3»*, y *«las actualizaciones se deben forzar y hacer solas»*; servidor y
  página **2026-12-21-b**, EN LA RAMA `nota-foto-servidor`). Cinco ventas sin foto (12-188 del 12/12; 12-255, 12-259, 12-267 del 17/12; 12-278 del 18/12):
  la planilla no dice con qué página se guardaron; lo más probable, una ventana sin F5 o una edición.
  · Servidor: `notaFotoFalta_` en `doSave` (después de `falta_cliente`) → **`falta_nota_foto`** (a «Rechazos»): venta del equipo (OC; no ATC/RPT,
    Eduardo, ROHO, `WA_EFE_FUERA`, `__`, borradores) sin `nfot` en NINGÚN producto, nueva, al completar un borrador o al editar una que ya la tenía;
    con `nfia.err='sin_foto'` (la contraseña) pasa; una vieja sin foto se sigue corrigiendo. 🔌 **Solo con la propiedad `NOTA_FOTO_SRV`=1**, que pone
    ▶ `prenderFotoNotaServidorUnaVez` del archivo APARTE `herramientas/foto_nota_servidor.gs` (sin ella, como antes: así las pruebas de siempre, que
    guardan ventas inventadas sin foto, no cambian). ⚠️ Un camino NUEVO que cree ventas del equipo manda `nfot`.
  · Página: editar una venta CON la foto la sigue pidiendo (`notaFotoTenia`); ✕ pasa a 🔄 cambiar (`notaFotoFija`, `notaFotoAdjuntar(true)`; la que
    se cambió y nadie guardó se borra); con la contraseña se puede quitar. Una venta vieja sin foto muestra la caja para subírsela (`notaFotoDelEquipo`),
    sin exigirla. `falta_nota_foto` en `RECHAZOS_FIRMES`, `motivoDelServidor`, `rechazoTxt`; el formulario marca la caja.
  · 🔄⏱️ **La versión nueva se pone sola** (`verAuto*`): con `panel-version.json` más nuevo, la página se recarga sola cuando `verOcupado()` da ''
    (sin pedido a medio escribir ni corrección, guardado en el aire, ventana del panel o de pantalla completa —`VER_VENTANAS`, la misma lista de la
    franja—, campo con el cursor, imágenes sin pegar, y quieta `VER_AUTO_QUIETO_MS`=60 s; escondida, enseguida). Avisa 15 s con «Actualizar ahora» y
    «✋»; tocar la frena. Freno de vueltas: si se recargó por X y llegó una más vieja, no vuelve a recargar sola por X (`me_ver_auto_no`). Solo
    alcanza a las ventanas que ya tienen esta página: lo abierto hoy necesita UNA recarga más. Playwright: solo con `VER_AUTO_PRUEBA`.
  · `tests/test_nota_foto_servidor.js` (42); `test_nota_foto` 10a cambió a conciencia (editar con foto la sigue pidiendo).
- 📷💵 **La nota de venta es el recibo del efectivo** (21/12; dueño: *«la nota es el comprobante, arma el botón… si paga en efectivo y ya subieron la
  nota de venta, esa es el recibo»*; página **2026-12-21-c**): con el pago en EFECTIVO y la foto de la nota subida, el comprobante del cobro ofrece
  «📷 Usar la foto de la nota de venta como recibo» (`compNotaHtml`/`compUsarNota`): la MISMA foto (mismo id de Drive) va a `FORM_COMPS`, sin subirla
  otra vez. Cambiar la nota (🔄) lleva el recibo a la nueva y quitarla lo saca (`compNotaSeguir`), salvo un pago YA registrado al editar (sigue con
  la que tenía). Con QR o tarjeta no aparece. `tests/test_nota_recibo.js` (11).
- ✅ **Marcar entregado desde la ficha de Mis pedidos** (11/12, dueño: *«en mis fichas poneme un botón para marcar entregado»*; página 2026-12-11-f):
  con Eduardo elegido (`MIS_VE_DEP`) o con la contraseña, «✅ Marcar entregado» / «↩️ Sacar» (`misEntBtnHtml` → `misEntregado` → `toggleEntregado(id,
  donde)`, lo mismo que Administración; queda «Mis pedidos (ficha)» en la historia). Una vendedora no lo ve. `tests/test_mis_entregado.js` (7).
- 👊 **Bloki golpea la pantalla con las alertas ROJAS** (11/12, dueño: *«los vendedores no leen a Bloki… que se haga gigante y golpee o rompa la pantalla»*;
  página 2026-12-11-g): si el «📋 Para hacer» de la vendedora elegida (`misHacerDatos`, `sev:'r'`) tiene algo, `blokiGolpeTic` (desde `anuncioTic`) abre
  `#bk-golpe`: Bloki gigante entra, golpea, la pantalla se raja (grietas SVG), destello, tiembla y suena (🔇 lo calla); queda la lista de lo rojo con «Ver»
  (`blokiIrHacer`) y «👍 Ya lo veo». Algo rojo NUEVO (o con más cantidad) golpea enseguida; lo mismo, cada `BLOKI_GOLPE_CADA_MS`=15 min (`me_bk_golpe`).
  No a Eduardo, ROHO, internos, con la contraseña ni con el rol logística/admin/conta; nunca con una ventana abierta, escribiendo, con el anuncio
  gritando ni con la pestaña escondida. Solo avisa. 🔊 Suena `bloki-golpe.mp3` (el «golpe 3» que eligió el dueño, hecho con ElevenLabs, 1,6 s;
  cambiarlo = subir el `?v=` de `BLOKI_GOLPE_MP3`; si no carga, el golpe sintético). Playwright solo con `BLOKI_GOLPE_PRUEBA`. `tests/test_bloki_golpe.js` (15).

⚖️ **Criterio del dueño para «Ventas en pugna»** (23/12, caso 12-311, Mirian contra Maria): *«Mirian no tiene seguimiento en 7 días posterior a la charla, eso también se considera»*. La que reclama y no le
volvió a escribir al cliente en los 7 días siguientes a su última charla pierde fuerza. Kommo da la fecha del último mensaje de una persona (`ultVend`); una llamada o un WhatsApp personal, no. PUBLICADO 23/12 (servidor **2026-12-23-b**, página 2026-12-23-e): `qaSeguimiento_` (solo con `hist`) → `crvIaSeg_` (`k`: no / si / vigente / nada / '') → el texto para Claude + `CRV_IA_SISTEMA` + `ia.seg` → la caja «📅 Seguimiento al cliente» (`crvSegHtml`). Se cuenta hasta la hora de la venta, con los mensajes de TODOS los leads del cliente; Kommo incompleto = no afirma nada; no decide solo. `tests/test_crv_seguimiento.js` (26).

## 📣 De qué anuncio de Meta vino cada venta de Sueña (23/12; dueño: *«para que el panel refleje de dónde vienen las compras o qué anuncio»* · *«solo de sueña»* · *«en la etapa compradores dice de qué anuncio llegó, el panel debe mostrar eso»*; servidor `2026-12-23-d` + página 2026-12-23-g, PUBLICADO 23/12 (dueño: «si publica… tb los arreglos pendientes»))
- Kommo guarda SOLO el número del anuncio en el lead (`META_AD_ID`) desde la semana del 02/11 (hoy ~90 % de los leads de Sueña). `anvRepaso_` (en `kommoRepaso`,
  de a 20 ventas; quieto 25 min sin pendientes) lo copia a la hoja **«Anuncios»**: primero el lead de la venta, si no el del mismo CELULAR (el último con
  anuncio antes de la venta). Solo GET, sin candado, no toca «Pedidos». `KOMMO_ANUNCIOS=0` lo apaga. Acción `anuncios` (solo lee la hoja).
- ⚠️ **Manda el NÚMERO, no el texto «Anuncio Origen»** del flujo de Kommo (el 23/12 tenía cambiados los pasos 24 y 26). El nombre sale de `ANV_NOMBRES` (página,
  sacado de Meta Ads, cuenta 3475940726049285): un anuncio nuevo se agrega ahí; mientras, usa el del flujo o «Anuncio nuevo …».
- 🛏️💚 **Dividido en Sueña y Heaven, y por qué una venta no tiene anuncio** (23/12, dueño: *«debe estar dividido anuncio en "sueña" y "heaven"»*, *«me explicas por qué no
  explica lo demás»*; servidor `2026-12-23-e` + página 2026-12-23-h, PUBLICADOS 23/12): cada marca en SU Kommo (`anvCta_`; si una cuenta cae, la otra sigue). Motivos:
  `solo` (escribió sin tocar un anuncio), `mano` (lead cargado a mano: vino a la tienda), `viejo` (lead de antes del 02/11), `no` (no está en Kommo con ese celular).
  Medido en Sueña (diciembre, 171): 77 con anuncio, 51 en Kommo sin anuncio (18 solo, 19 a mano, 14 viejo) y 44 que no están (34 de tienda).
- Página: caja `#pry-anuncios` en Proyección (`anvDatos`: las mismas ventas de Sueña de `pryVentas`, suman lo de «Por vendedor»; mismo nombre, juntos) y
  «📣 Vino del anuncio …» en las fichas (`anvFichaHtml`). Medido el 23/12: 76 de 171 ventas de diciembre (36 por su lead, 40 por el celular). Playwright: `ANV_PRUEBA`.
  `tests/test_anuncios_suena.js` (22, `.gs` y página reales). El conteo: `herramientas/contar_anuncios_suena.py` (en la rama, workflow a mano).

## 🛡️ La revisión total de Jarvis, primera parte: la plata, el bot y el turno (23/12; dueño: «Ok dale»; página 2026-12-23-f y servidor 2026-12-23-c, PUBLICADO 23/12 (dueño: «si publica… tb los arreglos pendientes»))
Informe en la carpeta de Drive «Claudio → Jarvis · REVISIÓN TOTAL · 23/12/2026» (64 puntos K; faltan el bono Titanio —K51 a K56— y lo demás). Lo que hay que respetar:
- **Efectivo** (`crsCalc`): una foto de QR, transferencia o tarjeta (`crsEsBanco`) NO respalda efectivo; el faltante del banco y el del efectivo se SUMAN (`e.ef`, `e.banco`) y se dicen los dos (K01, K06).
- **Comprobantes compartidos** = `cpvGrupos` (cada transferencia con todos sus pagos; `cpvGruposTodos` vale mientras valga `crsMapa`). Si a un grupo de 2+ ventas le sobra plata y nadie lo explica
  (`cpvSobraGrupo`), sale en rojo en la primera venta que se cargó. «Está bien así» guarda la firma del grupo (`g:…`): si cambia un pago, vuelve al rojo (K03, K09, K10).
- **Antes de guardar** una venta con comprobante recién subido se baja la planilla y las lecturas de las últimas 6 h (`crsLeerRecientes`, `leer:1`) y se vuelve a pasar `crsFreno` (K02). Queda una ventana de 1-2 s: si pasa, las dos salen en rojo.
- «Guardar precios y montos» y «Corregir este pago» arman una COPIA y pasan por `crsFreno` + **`crsFavorFreno`** (K04, K05). ⚠️ Un camino NUEVO que cambie pagos o precios, igual. `aplicarMontos(…, true)` = solo la cuenta.
- **Forzar un turno**: el permiso viaja con lo que espera en la cola (K20) y un guardado forzado espera su turno (`SAVE_OPTS_ESP`, K21). `cambiarTurno` de un entregado pregunta y le saca el ✅ (K22).
- **Bot**: 0 o un número que no se entiende no anota nada (`t:'cero'`), «todos» con un monto pregunta, un cobro que entra en el medio avisa, «DESHACER» citando un comprobante borra ESE (`h.w`); al
  cliente se le escribe con su fila de ahora (`waFilaAhora_`, K34) y sin recordatorio pegado a la confirmación (K33).
- `tests/test_jarvis_2312_plata.js` (32), `test_jarvis_2312_bot.js` (14), `test_turno_forzar` 12-16.

## 📞 «¿Quién lo atiende?» (20/11; dueño, con la Comunicación Interna 032-2026: *«un buscador donde coloquen un número de teléfono y salga si otro asesor lo está atendiendo»*; servidor `2026-11-20-a` IMPLEMENTADO 20/11 por el dueño, enlace fijo `aafde03…`, 13.650 líneas; volver atrás: ✏️ a la versión anotada Y pegar la 17-d de `0078708…`; página PUBLICADA 20/11, versión 2026-11-20-a)
Pestaña `#tab-qa` / `#view-qa`: la vendedora escribe un celular (o nombre y apellido) y el servidor (`quienAtiende_`, SIN candado, solo LEE Kommo de
📄 **El instructivo completo en «📜 La regla»** (12/12, dueño: *«que ahí tengan para ver el instructivo completo»*; eligió «PDF en mi Drive»): botón `.qa-instr` al PDF firmado de la Comunicación Interna 032-2026 + Instructivo 001/2026 en el DRIVE del dueño (id `1qrk1PCFMSA4hx3LU1Z7TJI32oUL7iHPQ`, visible con el enlace). 🚫 El PDF NO va al repo (es público y lleva firmas). Página 2026-12-12-d.
⚖️📎 **La decisión con motivo y «Pedir más pruebas»** (12/12, dueño: *«falta la opción que él puede escribir el motivo… o qué respaldo del instructivo… si Eduardo solicita más pruebas, lo puedan adjuntar ahí»*; página 2026-12-12-e): «Es de …» abre `crvDecidirAbrir` (quién + puntos del instructivo `CRV_RESPALDO` → `crv.rs`, al menos uno, + motivo `crv.rm` ≥ 15 letras; cambiar guarda la anterior en `crv.rh`). «📎 Pedir más pruebas» (`crvPruebasAbrir`) → `crv.pp:[{t,q,a,x,rsp}]`; la vendedora lo ve en «Para hacer» en rojo y en Bloki (`crpHacerItem`, `k:'crp|…'`) y responde con texto y capturas (`crpAbrir`). ⚠️ Las capturas de la respuesta van TAMBIÉN en `crv.fot` (lo único que cuida `idsFotoEnUso_` del servidor); las del reclamo se muestran con `crvFotosReclamo`. Todo se guarda sobre la fila releída (`crvCambiar`, reintenta una vez ante `conflicto`). La ficha del pedido y «Ya decidieron» muestran motivo, respaldo y pruebas (`crvDecisionHtml`, `crvPruebasHtml`). `tests/test_crv_motivo.js` (17).
🤖 **La pre-decisión de Claude** (12/12, dueño: *«hasta Claude puede tomar la decisión… si no hay una respuesta del cliente, más allá de envío de plantillas, catálogo… puede tener una predecisión tomada, respaldada en el instructivo, y Eduardo decide o añade algo»*; servidor **`2026-12-12-a`** = la 10-b + la acción `crvPredecir` (`crvPredecir_`: lee la venta y su `crv` DE LA PLANILLA, las capturas de la carpeta del panel con `iacBytes_` (hasta `CRV_IA_FOTOS`=8), lo que Kommo mostraba al CARGAR la venta (`qaConsulta_` con `hist`; Kommo no guarda el texto de los mensajes) y le pregunta a Claude con los criterios del instructivo RESUMIDOS en `CRV_IA_SISTEMA`; JSON fijo `CRV_IA_ESQUEMA`: carga / reclama / gerencia (Caso D o Kommo incompleto) / faltan_pruebas; sin candado, no escribe la planilla, tope `CRV_IA_TOPE_DIA`=40, `IA_CRV`=0 lo apaga; nada a registros); página 2026-12-12-f: con la contraseña y el servidor ≥ `CRV_IA_SERVIDOR`, `crvIaAuto` la pide sola (hasta 3 por apertura) y la guarda en `crv.ia` con su huella (`crvIaHuella` = `crvIaHuella_`); evidencia nueva → se vuelve a pedir. Se ve SOLO con la contraseña (`crvIaHtml`, §6); «⚖️ Usar esta pre-decisión» llena la ficha de decidir (`crvIaLlenar`, la decisión lleva `ri:1`) y «📎 Pedir esas pruebas» llena el pedido de pruebas. 🚫 Nunca decide sola. ⚠️ `CRV_RESPALDO` (página) = `CRV_IA_PUNTOS` (servidor): un punto nuevo va en los dos. Las capturas: primero las respuestas a «Pedir más pruebas», hasta 8 (`nt` = cuántas había); una que Drive no entrega → `ocupado` sin preguntar; con Kommo incompleto, «gerencia» con confianza baja y sin caso, y el motivo no se precarga. Se pide sola solo con la lista abierta o «¿Quién lo atiende?» a la vista. `tests/test_crv_ia.js` (26, el `.gs` real, también con la fila de `recToRow`), `tests/test_crv_ia_pagina.js` (13).
Heaven y Sueña) devuelve los leads, de quién son, la última conversación y las tareas; la página (`qaVeredicto`) decide el cartel. **Regla del dueño**:
15 días (`QA_DIAS`) desde la última conversación = un mensaje del cliente Y uno de una persona (no el bot) a ≤ 24 h (`QA_PAR_H`); una tarea abierta de
una persona a ≤ 90 días la mantiene; lead perdido no retiene; etapa de compra («Compradores»/«COMPRO» o 142) con «Fecha contrato» ≤ 15 días = «Ya compró»
(si además conversa, «Lo está atendiendo»). Los mensajes se piden POR CONTACTO (por lead Kommo da 204). **Nunca «Libre» si algo quedó incompleto**
(una cuenta sin token, `/users` caído, topes): «no se pudo saber». Por nombre: todas las palabras a Kommo, hasta 4 páginas, un cartel por cliente con el
final de su celular. Tope de 80 por persona y día (propiedad `QA_DIA`); cada consulta queda en la hoja «Quién atiende». Playwright solo con `QA_PRUEBA`.
Prueba contra el Kommo real (solo lectura, solo cantidades en el registro): Actions → «Probar ¿Quién lo atiende? contra Kommo» (`herramientas/probar_quien_atiende.js`;
el 20/11 con los arreglos: 39/39 por número, 12/12 compradores). `tests/test_quien_atiende.js` (61). Dos revisiones de Fable (20/11).
🙈 **Las vendedoras no ven QUIÉN lo atiende** (13/12, dueño: *«quita la opción de que los vendedores puedan ver quién lo atiende… que les responda si está libre o no está libre, pero que no les diga quién»*; página 2026-12-13-a): `qaVeQuien()` = SOLO la contraseña (`UNLOCKED`; dueño: «los que ponemos la contraseña [vemos] la opción completa»; elegir Logística o Administración en «¿Quién está usando…?» no alcanza); si no, `qaCartelVend`: «Libre», «No está libre: otra asesora lo está atendiendo», «No está libre: ya compró hace poco», «Ojo: tiene un lead reciente de otra asesora» («Lo estás atendiendo vos» sigue), SIN los leads (`qaLeadHtml`) ni la vendedora de los pedidos ajenos de «En el panel»; el aviso del formulario y la pregunta de antes de guardar dicen «otra asesora». Solo lo que se MUESTRA: la regla y el servidor no cambian (la respuesta del servidor todavía trae los nombres). En Playwright la vista de siempre salvo `QA_VEND_PRUEBA`. `tests/test_qa_sin_nombres.js` (10).
📝 **La nota de Kommo de visita o compra** (21/11, dueño: *«si la vendedora avisa en notas que pasará por X sucursal a comprar… debería avisar»*; eligió
«solo visita o compra»; servidor **2026-11-21-a** IMPLEMENTADO 21/11 por el dueño (contesta `2026-11-21-a`; enlace fijo `42b7722…`, 14.111 líneas; volver atrás: ✏️ a la versión anotada Y pegar la 20-d de `f8d5e7a…`); página 2026-11-21-a PUBLICADA 21/11): una nota COMÚN de una persona, de los últimos 15 días,
que nombra pasar / visitar / venir / sucursal / tienda / comprar / stock (`QA_NOTA_RE`, `qaNotaVisita_`; las del panel, «🧾 …», no) retiene para quien
la ESCRIBIÓ, como la conversación: `l.nota` {ts, quien, txt} → `qaVeredicto` (`por:'nota'`), `qaResumenDe_`, `cruceOtros_` (el WhatsApp a la otra) y el
cartel del formulario. Sin las notas (`notasOk:false`) = incompleto, nunca «Libre». (Fable, 21/11) «pas…» solo con lo que sigue («pasa POR», «pasa MAÑANA»), `QA_NOTA_SI` sin `QA_NOTA_NO` («no va a comprar», «compró en otra», «competencia»); las del panel («🧾», «🙅», «Cotización COT») no; las notas van de a 4 páginas de 250 (`QA_NOTAS_PAGINAS`; más = incompleto); la consulta del formulario manda `solo:<marca>`. Sin charla, sin tarea y sin nota no avisa (dueño: *«un cliente
puede pasar por 3 tiendas a cotizar, no hay lío»*). 🟡 **Pero si hay un lead de OTRA asesora creado o tocado en los últimos
15 días** (no perdido, no el propio) el cartel dice «Ojo: el lead es de X… preguntale antes» en vez de «Libre» (23/11, dueño: «Ojo, en amarillo»;
`qaVeredicto` → `V.rec`, `qaCartel`). SOLO el cartel: `k` sigue «libre», así que el aviso al guardar, el WhatsApp y la revisión no cambian. `test_quien_atiende` L0-L4.
✍️ **Creó el lead y anota** (servidor **`2026-11-23-h`**, 23/11, después de tres revisiones de Jarvis; dueño: «decide tu y publica»; PÁGINA PUBLICADA 23/11, versión 2026-11-23-e, con `SCRIPT_VERSION_ESPERADA` 23-h; el `.gs` lo implementa el dueño: volver atrás = ✏️ a la versión anotada Y pegar la 21-a de `42b7722…`, 14.111 líneas; dueño: *«si un cliente visita la tienda y ellos lo crean…»* y, al comprobar que el chat
de Kommo no deja escribirle primero, *«un cliente creado en visita tienda, sería por las notas nomás»*): en un lead que CREÓ una persona (`created_by`
≠ 0), cada nota de ESA persona en ese lead (cualquiera, menos las del panel, `qaNotaPanel_`) de los últimos 15 días la deja atendiéndolo 15 días desde
la nota: `l.creoNota` {ts, quien, txt, cre} → `qaResumenDe_`, `cruceOtros_` (WhatsApp), `qaVeredicto` (`por:'creo'`, `qaCreoTxt`), el aviso al guardar,
y la revisión (letra `l`). La de otra persona en ese lead sigue la regla de la nota de visita. Sin nota, el «🟡 Ojo». `test_quien_atiende` W1-W14.
🔎 **Revisión de Jarvis (23/11), arreglada en la misma 23-h**: (1) el tope de leads que se MUESTRAN (8 por celular, 3 por nombre) ya no deja
afuera uno que retiene: tareas, notas y mensajes se miran en todos (hasta 120) y un lead con algo que retiene se muestra igual (`verL`,
`qaRetiene_`); (2) el cruce mira Kommo como estaba al GUARDAR la venta (`x.ms` → `qaConsulta_(…, alVender, mk, true)`, `hist`: mensajes hasta
esa hora, notas y tareas creadas antes; caché solo de una consulta de antes de la venta, nunca la deja); (3) `qaVeredicto` junta las notas
de una persona por la MÁS NUEVA (con su tipo, texto y lead; la conversación y la fecha acordada siguen ganando); (4) «🗑 Lo borrado» sin botón
si el servidor no es 22-x. Sus pruebas, tal cual: `tests/test_jarvis_23h_{hora_aviso,leads_omitidos,vigencia_notas}.cjs`. `test_quien_atiende` N1-N16, `test_cruce_ventas` 3f-3h y 8g.
🔎 **Segunda revisión de Jarvis (23/11), también en la 23-h**: (1) el cruce usa la caché solo de una consulta del MISMO segundo que la venta y
evalúa con `alVender` (una de antes no veía la nota nueva ni la que vencía en el medio); (2) los leads de otra persona que quedan fuera de la lista
por el tope viajan en `recientes` (sin mensajes ni notas) y el «🟡 Ojo» de `qaVeredicto` los mira; (3) con `hist`, un lead cerrado (142/143) después
de la venta cuenta abierto, uno creado después no existe y una nota EDITADA después no prueba una visita (`notasDudosas`; «creó y anota» sí);
(4) las tareas siguen las páginas de cada lote de 40 (`QA_NOTAS_PAGINAS`; pasado el tope, `tareasOk:false` = incompleto). Sus pruebas:
`tests/test_jarvis_23h_r2_{cache_al_guardar,ojo_segun_cantidad,cierre_y_tareas,nota_editada}.cjs`.
🔎 **Tercera revisión de Jarvis (23/11), también en la 23-h**: el cruce NUNCA usa la caché (`cacheOk` = `!hist`; la del formulario queda para
la consulta en vivo); una nota editada después de la venta no prueba visita pero sí «creó y anota» (el texto de ahora decide si es del panel;
no se muestra); una tarea cambiada después de la venta no prueba nada (`tareasDudosas`); por nombre, los clientes se separan por el celular
ENTERO (`g` = huella de los últimos 8, `qaClaveCli_`/`qaGrupo_`; en la página, `l.g || l.t4 …`); el verificador ya no corta las tareas en
una página (vacía con enlace, no 204) y marca «tarea cambiada después». `tests/test_jarvis_23h_r3_{cache,hist,tareas,recientes,verificador}.cjs`.
Medido contra el Kommo real (21/11, «Probar ¿Quién lo atiende?» §5b): el pedido de notas da 200/204, el filtro por lead anda, y de 158 notas de
personas en 15 días, 57 hablan de visita o compra.
⚠️ **Antes de guardar, el aviso se vuelve a mostrar** (21/11, dueño: *«antes de guardar debería volver a este mensaje, mostrarlo y de ahí recién permitir
guardar»*): `cruceAntesDeGuardar(_otraVez)` en `submitPedido` (antes de las observaciones) → `preguntaYa` «Guardar la venta igual» / «Volver al
pedido»; si Kommo todavía no contestó espera (toast «Revisando en Kommo…», otro Guardar no hace nada) hasta `CRUCE_GUARDAR_MS`=15 s y, sin respuesta,
guarda igual (la venta nunca se frena; el servidor manda el WhatsApp al minuto). Mientras espera, el cartel dice «Revisando en Kommo» con «💾 Guardar sin esperar»; tocar el formulario o salir de él corta la espera (no guarda solo lo cambiado); el tope del día o los reintentos agotados (`CRUCE_F.fin`) terminan la espera antes; las respuestas ya dadas en ese guardado siguen valiendo (`PREG_MEMO`) y no se abren dos ventanas iguales (`CRUCE_F.preg`). Cuenta por vueltas de 250 ms, no por el reloj. `tests/test_cruce_guardar.js` (13).

## 🔀 Cruce de ventas y «Pedir revisión» (20/11; dueño, con la Comunicación Interna 032-2026; servidor `2026-11-20-c` IMPLEMENTADO 20/11 por el dueño, enlace fijo `1450933…`, 14.038 líneas, termina en `var FIN_DEL_ARCHIVO = '2026-11-20-c';`; página PUBLICADA 20/11, versión 2026-11-20-c, `ab6e4eb`)
- Al guardar una venta, `doSave` → `cruceAlGuardar_` → `CRUCE_COLA`; `waRepasoBot_` (`cruceTomar_` en el candado, `cruceElegir_` afuera) mira con
  «¿Quién lo atiende?» si OTRA asesora de la MISMA marca atiende a ese cliente y le manda UNA vez `asesora_cliente_compro` (termina con «pedí
  revisión desde el panel: Mis pedidos → Para hacer»). Nunca frena la venta. `CRUCE_HECHO` {t, v, n, c, a}; `list.cx` (`cruceParaLista_`, 20 días).
- 🔕 **Sin WhatsApp desde el servidor `2026-12-07-a`** (07/12, dueño: *«quita del bot que envíe mensaje por WhatsApp si otro asesor está atendiendo tu
  cliente o lo cerró, muchos conflictos, que aparezca nomás en el panel»*): `CRUCE_WA_ACTIVO = false` → el cruce se sigue mirando en Kommo y queda en
  CRUCE_HECHO (`n`, la lectura `list.cx`), así que la asesora lo ve en «Para hacer» → Pedir revisión, pero `asesora_cliente_compro` ya no sale. Volver a
  prenderlo = `true`. Los textos de la página dicen «le aparece en su panel» con un servidor ≥ 12-07-a. `test_cruce_ventas` prende el WhatsApp para
  seguir cuidando la regla y §14 prueba el apagado.
- Formulario: cartel que SOLO avisa («Este cliente puede ser de X… que haya mensajes no significa que lo haya atendido»), sin botón (`cruceFormPintar`).
- «Pedir revisión» la pide SOLO la asesora que reclama (la del WhatsApp), desde Mis pedidos → Para hacer (`crxMios`/`crxHacer`, `crvFormAbrir`):
  TODO obligatorio (gestión, cuándo, la excepción de la 032 si va, detalle) y mínimo 2 capturas, al menos 1 de Kommo (`CRV_FOTOS_MIN`, ≤ 15 días).
  Se guarda en `productos[0].crv` (pasa por `heredarMarcas`; `idsFotoEnUso_` cuida `crv.fot`). Administración decide con la contraseña (`crvAbrir`,
  `crvResolver`). `tests/test_cruce_ventas.js` (71). Revisión de solo lectura contra Kommo: workflow «Verificar cruces de ventas».
  🔎 **La revisión de ventas anteriores en «Ventas en pugna»** (23/11, dueño: *«se supone que debería salirme acá, en el panel»* → «SI»): el
  workflow «Verificar cruces de ventas» (los lunes 07:00 de Bolivia y a mano; GUARDA solo desde main y fuera de un push, `CRUCE_GUARDAR`) deja
  el resultado en la fila del sistema **`__cruces_rev__`** (`CRUREV_ID`, en `esFilaSistema`; `filaRevision`/`guardarRevision` del verificador:
  solo ids de pedidos y nombres del equipo, nunca del cliente; sin sello, la escribe solo él). El panel (`crvRevDatos`/`crvRevHtml`, al final
  de `crvCuerpoHtml`) la muestra con la contraseña: cada venta de la misma marca con su cliente (de la planilla), quién atendía y por qué,
  «lo que más se repite» y las de la otra marca aparte. Solo muestra. 🔗 (23/11, dueño: *«¿y yo soy adivino? ¿cómo sé que lo hizo por celular?»*)
  cada venta dice «Se encontró por el celular N (no por el nombre) en el Kommo de X» y lleva al chat (`crvRevLeadUrl`: el lead que guarda el
  verificador en `o[4]`, que sale de `lid` en `qaVeredicto`; «c<n>» = contacto). `test_verificar_cruce` §14, `tests/test_cruces_rev_pagina.js` (15).
  🗓️ **El efectivo «desde el …» de «Tu día» / al día** = el cobro más viejo que ningún retiro tapó (`misEfectivoDatos().viejo`, el mismo
  emparejamiento que «Efectivo por retirar»); antes, con un retiro que tapó otros cobros, salía el primero del mes («18 días» contra «2 días»).
  `tests/test_efectivo_desde.js` (5; 2 rojas contra lo de antes). La foto del lunes 23/11 no cambia con el arreglo.
  🔀 **«Ventas en pugna» en «¿Quién lo atiende?», solo con la contraseña** (22/11, dueño: *«¿Eduardo dónde ve lo que está en pugna… y de quiénes?»*
  → «Sí» → *«No en administración, eso más lo usa logística, que esté en quien atendió pero salga solo con la clave»*): `#qa-pugna` (`qaPugnaPintar`,
  desde `qaPintar`, `mostrarBotonesTodos`, `crxTomar` y `crvResolver`), plegado salvo con pedidos de revisión, con lo mismo de la ventana (`crvCuerpoHtml`):
  los pedidos con «Es de …», «Ya decididas» y «🔀 Cruces avisados» (`crvCruces`/`crvCruceHtml`: los `cx` de 15 días con la venta en la planilla: quién
  cargó, a quién se avisó, «sin reclamo» / «revisión pedida» / «decidido»). 🚫 Nada de esto en «Para hacer» de Administración (`crvHacer` ya no existe).
  Página 2026-11-22-a PUBLICADA 22/11 (`a2ea59e`).
  ⚖️ **La decisión les llega a las dos** (12/12, dueño: *«el asesor que solicitó o impugnó, ¿dónde ve el resultado?»* → «ármalo y publica»;
  página 2026-12-12-a): cuando Administración decide (`crvResolver` → `crv.r/rt/rq`), la que PIDIÓ la revisión y la que CARGÓ la venta ven en
  «📋 Para hacer», a la vista y en ámbar, «Decidieron tu revisión: es de X» / «Revisaron tu venta: el cliente es tuyo» (`crdHacerItem`,
  `crdAbrir`) y Bloki lo dice, hasta «✓ Visto» (`me_crd_visto`: id → `rt`; una decisión cambiada vuelve a avisar). Decididas en los últimos
  `CRD_DIAS`=30 días; no depende de los 15 días del cruce. El renglón del cruce dice «revisión pedida · pendiente de Administración» o «· ya
  decidida». Solo avisa; sin WhatsApp. Playwright solo con `CRD_PRUEBA`. `tests/test_crv_decidida.js` (11).
- ⚖️ **El importador de ROHO viene con «Repartir AM/PM» marcado** (23/11, dueño: «si»; página 2026-11-23-f): `ROHO_TURNO_DE_ENTRADA='repartir'`, cada Excel nuevo vuelve a eso.
- 📅 **Importar ROHO para el día que elige logística** (dueño: *«no importa si está lleno… que muestre 29/15»*): `ROHO_FECHA` (todos a ese día, también
  notas pasadas); un turno lleno o un día cerrado va con `forzar:true` (la vista previa dice «quedarían 15/12… se cargan igual»), pero **nunca** un día
  o turno sin camión (`rohoNoSale`: feriado, domingo, sábado a la tarde). La clave se pide si alguno VA a quedar forzado (`rohoHayQueForzar`). `tests/test_roho_fecha.js` (9).
- 🚚 **Un pedido NUEVO forzado entra** (20/11, captura del dueño: *«roho no me deja cargar»*: «3 no entraron», turno lleno y día cerrado): hasta la 20-c el
  `.gs` miraba `forzar` SOLO al MOVER uno que ya estaba. Servidor **2026-11-20-d** (IMPLEMENTADO 20/11 por el dueño, enlace fijo `f8d5e7a…`, 14.047 líneas;
  volver atrás: ✏️ a la versión anotada Y pegar la 20-c de `1450933…`): en `doSave`, `esNuevo && forzar` → entra con su N° del día; feriado y turno sin
  camión siguen afuera. Página 2026-11-20-e PUBLICADA (`5a17cf1`). Las notas de días pasados van a SU fecha sin ✅ (dueño: logística verifica o
  reprograma); las ya cargadas se saltean por N° de nota. `tests/test_roho_forzar_servidor.js` (12; 5 rojas contra la 20-c).

## 🔗 Varias OC, una entrega (30/11; dueño: *«la idea es adelantar y hacer 1 solo viaje… debe especificar que son distintas OC»* → *«si armalo y mueve los de hoy y publica»*; página 2026-11-30-b; muestra: https://claude.ai/artifact/9s4kJbmk9AqGbxjFjSgD2N)
Pedidos del mismo cliente (`cbzMayCliente`), el mismo día y turno y la misma dirección (`jntDir`: sin tildes ni signos, «…, Santa Cruz» = «…, Santa Cruz
de la Sierra.») son UNA parada: `jntDe(p)`. Administración en fichas los pone en una caja violeta (`jntFichasHtml` → `jntCabHtml`: «1 entrega · N OC
distintas», cada N° con su OC, «adelantada del …» de `adel`, el camión de todas o «⚠️ camiones distintos»), la ficha dice con cuáles va (`jntFichaHtml`,
Administración y Mis pedidos) y la Lista de carga lo dice arriba (`jntCargaHtml`). Cada OC sigue siendo su pedido: no cambia cupos, camiones ni nada
guardado. Sin ATC, RPT, venta de tienda, retiros, borradores ni lo que retira el cliente. `adel` (el día que le tocaba) pasa por `heredarMarcas`. La rutina
de los correos adelanta sola una OC nueva de Multicenter o Tienda Amiga a la entrega pendiente si hay stock (`juntar_con` en `cargar_pedidos.py`, en la
rama; LEEME). Una caja con fichas adentro deja ese turno sin el acomodo sin huecos (`afMasonry` no toca un grupo que no sea solo fichas). Playwright:
`JNT_PRUEBA`. `tests/test_una_entrega.js` (11).

## 💵💵 «Pagó con dos métodos» en Contabilidad y editar un pago sin perder fotos (20/11; dueño: *«en la pestaña cargar pago no sale la opción de 2 métodos como en el "pedido"»* y el «SE GUARDÓ INCOMPLETO» al partir un QR en QR + efectivo; PUBLICADO 20/11, versión 2026-11-20-d, `5aff719`)
- Registrar pago → «➕ Pagó con dos métodos» (`CTA_PAGO.mx`, `ctaMx*`, `ctaMxHtml`): Pago 2 con su monto, método, banco e imagen; `ctaRegistrarPago` anota
  DOS renglones (frena el mismo método, `mixtoMismoMetodo`); el efectivo de cualquiera de los dos pide quién lo recibió (`ctaHayEfe`). `tests/test_cta_dos_metodos.js` (13).
- Editar: el rescate del método de antes (§4jd A2-3) ya no corre con el mixto prendido ni cuando las fotos de antes se quitaron; y una red al final de
  `submitPedido` pega en un pago con lugar (`COMP_MAX`) toda imagen subida que no quedó en `metodoPago` (sin lugar, no guarda y lo dice). `tests/test_editar_partir_pago.js` (7).

## 🏬 Las tiendas desde el 21/12 y quién es cada usuario de Kommo (22/12; dueño, con la lista de los 13; página 2026-12-22-d, servidor 2026-12-22-b)
- *«a partir de hoy y toda venta ingresada desde 21 diciembre; las ventas hechas anterior a esa fecha sigue en la sucursal que era antes»*: Carola Chávez y
  Fabián Godoy → Ventura Mall («Ventura Sur»). Tres listas por fecha: `VENDEDOR_SUCURSAL` (desde `VENDEDOR_SUC_CAMBIO`='2026-12-21'), `_NOV` y `_ANTES` =
  `WA_SUC_VEND`, `_NOV`, `_ANTES` del `.gs` = `SUC_LISTAS` de `generar.py` (las compara `test_generar_integridad` §27 y `tests/test_tienda_desde_21dic.js`).
  ⚠️ **Manda el día en que se CARGÓ la venta**: una cuenta por MES usa `sucursalDeVentaMes(v, ym, día de carga)` (`waSucDeVentaMes_`), nunca `ym+'-01'`
  a secas. Quien cambió de tienda a mitad de mes reparte su meta por lo vendido en cada una (`pryTMetaDatos`, `waMetaPartes_`). Otro cambio = otra
  fecha y otra lista en los TRES archivos. Una prueba que inventa vendedores los agrega a `VENDEDOR_SUCURSAL_NOV` y a `VENDEDOR_SUCURSAL`.
- 👥 **Dashboard** (dueño: *«patricia sale 2 veces, hay un vendedor llamado heaven»*): `usuario_kommo` traduce cada usuario de Kommo al nombre del panel
  («Carola Landivar» = Patricia Landivar, `VEND_ALIAS` = `VENDEDOR_ALIAS` = `WA_VEND_ALIAS`; en el `.gs`, `kUsuNom_`) y le pone la tienda de la lista,
  no la escrita en Kommo. «Colchones Heaven» (`USUARIOS_GENERALES`) no lleva ficha salvo que tenga una venta o un monto. `sched_for(name, ts)` mide
  con el horario de la tienda de ese día. ⚠️ Un usuario de Kommo NUEVO que lea el `.gs` pasa por `kUsuNom_`.
- 🕙 **Ventura Mall abre de lunes a LUNES, de 10 a 22** (dueño, 22/12; abrió el sábado 19/12): `TIENDAS_DOMINGO` = `WA_SUC_DOMINGO`, `PRY_DOM_TIENDA` =
  `WA_DOM_TIENDA` (domingos desde el 20/12) y `SCHED_VENTURA` del dashboard. El «Buen día» del domingo usa la tienda de la lista, no la de Kommo. Página
  2026-12-22-e, servidor 2026-12-22-c.

## 📄 El PDF del pedido del cliente en la ficha (20/11; dueño: *«cada vez que cargues un pedido de Multicenter, Tienda Amiga, debes adjuntar el PDF para que Ernesto lo pueda descargar… en el pedido en el panel»*; servidor `2026-11-20-b` lo implementa el dueño; página 2026-11-20-b en la rama)
La revisión de correos pone `"pdf": "<ruta>"` en el JSON de cada pedido de Multicenter y Tienda Amiga; `cargar_pedidos.py` (`subir_pdf`, solo con
servidor ≥ 20-b) lo sube con la acción **`pdfPedido`** (`guardarPdfPedido_`: solo `%PDF`, ≤ 10 MB, carpeta APARTE «PDF de pedidos MultiEspumas»
—la de fotos la barre `barrerFotosHuerfanas`—, id en `PDF_PEDIDOS_FOLDER_ID`, visible con el enlace) y deja `opdf` = [{i, n}] en el primer producto.
La página solo lo muestra (`pdfPedidoHtml`: «👁 Ver» y «⬇️ Descargar» en la ficha de Administración y la de Mis pedidos) y anda con la 20-a;
`heredarMarcas` lo conserva al editar. ⚠️ `post` del cargador manda el cuerpo por la entrada estándar (un argumento de Linux corta en 128 KB).
`test_servidor` §28, `tests/test_pdf_pedido.js` (7).

## 🔧 La ATC contra costo se cobra, y 👤 cada vendedora ve solo sus ATC (20/11; dueño: *«atc contra costo, falta la opción de registrar el pago… aparte de solo ATC porque no suma a su global de ventas»*, *«a veces pagan por QR también, o tarjeta»*, eligió «Ficha de la ATC + Contabilidad»; y *«los vendedores solo deberían ver SUS atc que ellos cargan»*; página 2026-11-20-b en la rama, el `.gs` 20-b lo implementa el dueño)
- `atcCobra(p)` = ATC con `atc.tipo='stc'`; **`fueraDeCaja(p)`** = `fueraDeConta(p)` salvo la STC (sin sistema ni `CONTA_EXCLUIR`, `atcCobraCaja`). La usan los caminos de la
  PLATA (`cuadrePagos` con `stc:true`, `efePareo`, `compsPagosDe`, `cxPagosRango`, `m418PagosMes`, `nxPstLista`, `cuadreAlertas`); ventas, Proyección, metas y comisión siguen
  con `fueraDeConta` (la STC no suma). ⚠️ Un camino NUEVO de caja usa `fueraDeCaja`; uno de ventas, `fueraDeConta`. La ficha de Contabilidad de una STC trae siempre el
  formulario de pago (cualquier método), sin total ni saldo («🔧 Reparación que paga el cliente · Cobrado»); `aplicarCobros` la deja con saldo 0 (objetivo = lo cobrado).
  `noSeCobra` sigue en true (el chofer no la cobra). Contabilidad → `#cta-stc` (`ctaStcDatos`/`ctaStcPintar`: cobrado por vendedor, aparte); la ficha de la ATC
  «💵 Registrar pago» (`#atc-stc-pago`). En el `.gs` `waAtcStc_` en `waEfeCuentas_` (el efectivo por WhatsApp; `test_wa_efectivo` 2f-2g compara). `tests/test_atc_stc_pago.js` (16).
- 👤 La pestaña ATC: `atcSoloDe()`/`atcEsMia(p)` en `atcLista` y `atcViejasAbiertas`; ven todas la contraseña, Logística, Administración, el aparato de
  Administración (`asisVeAdm`), Contabilidad (rol `conta`) y Eduardo; sin nombre elegido, ninguna (cartel `#atc-solo`, que solo existe cuando filtra). Solo esconde.
  Los números de calidad siguen siendo de la empresa. Playwright: todas salvo `ATC_MIAS_PRUEBA`. `tests/test_atc_mias.js` (10).
- 🔎 **Revisión de Fable (20/11) y sus arreglos**: cambiar el tipo de una ATC que YA tiene pagos, entrando o saliendo de contra costo, pide la clave y
  pregunta cuánto entra o sale de la caja (`atcStcCambio`, en `submitPedido` y `atcTipoMarcar`); el recibo de un pago STC tapa su número del talonario
  (`talonarioHuecos`); «De dónde sale lo vendido» suma «＋ 🔧 ATC contra costo cobradas» a la caja (`pryPlata` → `stcMes`); el botón solo con
  `atcCobraCaja` (Eduardo/ROHO/internos no); la ficha sin «Corregir precios y montos» ni recargo; el WhatsApp del pago y la confirmación dicen
  «ATC contra costo»; el Cuadre no la cuenta como «venta» ni como «sin cargar al sistema»; el parte/reporte/vista del chofer no le suma lo de una ATC
  o RPT (`noSeCobra`). Servidor: la vendedora de Sueña se resuelve por el NÚMERO de usuario (`kSuenaVendedor_` con `kcUsuario_`; `kcMeta_` guarda
  `ids`), un nombre corto que es de UNO solo vale; el cargador de correos sube el PDF UNA vez y si falla sigue (`post(…, intentos=1)`).

## 🧾 ROHO: ningún pedido sin el nombre del cliente (§4qc, 16/11; dueño: *«algunos pedidos salen sin nombre de cliente siendo que están… gravísimo si no tomas todos los datos… cómo no vuelva a pasar»*; PUBLICADO 16/11 con la 2026-11-16-a)
El sábado 15/11, 21:37-21:47, entraron 18 pedidos de ROHO con el cliente, el celular, la dirección, el NIT y «quién recibe» VACÍOS (todo K-R).
Con el Excel del dueño (`_7`) el importador publicado y el de la rama leen las 54 notas con nombre: esa carga no vino de ese archivo por el botón
(los pedidos se crearon de a dos, intercalados; el botón crea de a uno). El agujero del panel: solo exigía nota, fecha y producto.
- `rohoArmarPedidos` → `rohoColumnas` (títulos sin tildes ni «*», variantes «NOMBRE DEL CLIENTE», «CELULAR», «DIRECCIÓN»): sin NOMBRE CLIENTE, sin
  TELEFONO/WHATSAPP o sin DIRECCION/REFERENCIA **no importa nada** y lo dice. Una nota en varias filas junta los datos de TODAS (`rohoArmarNota`); sin
  nombre en ninguna va a «no se pueden». `xmlDes` traduce las entidades hex (`&#xa;`, `&#xa0;`); el enlace de Maps de la referencia va a `maps` (`rohoMapsDe`).
- «📥 Crear» no corre dos veces (`ROHO_CREANDO`) y no crea uno sin nombre. 🩹 Volver a subir el Excel ofrece **Completar** las notas ya cargadas
  (`rohoQueCompletar`, `rohoCompletar`): solo lo vacío; solo si falta cliente/celular/dirección o todavía no se entregó; nunca fecha, turno ni productos.
- Servidor **2026-11-16-a**: `pedidoSinCliente_` → `falta_cliente` para una fila NUEVA sin cliente (no sistema, no retiro, no borrador de Kommo); en
  `RECHAZOS_FIRMES` y `motivoDelServidor`. ⚠️ Un camino nuevo que cree pedidos tiene que mandar `cliente`. `tests/test_roho_cliente.js` (40; 37 rojas contra lo de antes).

## 🎨❓🧾 Las visuales 367 y 390-440, todas las preguntas en la ventana del panel y la nota en «Datos» (§4qd, 16/11; dueño: «todas menos la 403», con la captura del Modo práctica *«¿no que mis alertas no salían ya esas feas?»* y *«ok avisame y publica»*; PUBLICADO 16/11, versión 2026-11-16-b)
- 🎨 **367 y 390-440 (menos la 403, *«que cosa más antiestética, NO»*)**: SOLO presentación, cada una con su bandera en Playwright (`vdVa('<X>_PRUEBA')`:
  PS_FRANJA 390, MIS_ORDEN 391, FALTA_CAMPO 392, AG_LLEGA 393, MIS_TARJ 394, KX_LADO 395, AL_DIA_PALABRAS 396, GUARDADO_ANCHO 397, DOC_COLOR 398,
  TURNO_CARDS 399, MIS_BOTONES 400, MIS_MES 401, FICHA_BARRA 402, CAM_COLOR 404, SAL_FRANJA 405, DIA_LOG 406, ADM_CHICAS 407, PLAN_COLOR 408, EXCEL3 409,
  CAL_CUPOS 410, HACER_PILLS 411, SEM_RENGLON 412, CANT_PRIMERO 413, RUTA_LISTA 414, PRY_VD_BARRA/PRY_TABLERO/PRY_CURVA_META/… 415-417 y 425-426, Contabilidad
  418-424/427/428, HDR_TABS 429, MODAL_PIE 430, NOCHE_DIC 431, WZ 432, PG 433, CUENTA 434, META_OSC 435, ATC_CAMINO 436, CEROS 437, BARRAS 438, GLOBO 439,
  TINTE 440, FH_CORTO 367) y su prueba `tests/test_v<NNN>_*.js`. Las cuentas salen de las funciones de siempre. Fotos de cómo quedaron:
  https://claude.ai/artifact/4iCAAgc9LX6uo6GAk82GFD. ⚠️ Un `vh`/`vw` nuevo va `calc(N / var(--vz,1))` (la 397 lo olvidó: `test_vidrio_agrandar`) y un id que
  se arma al vuelo no se busca con `getElementById('literal')` (`test_onclicks`).
- ❓ **Ninguna ventanita gris del navegador** («…github.io dice»): la 282 había pasado 5; ahora todas (~115, en 4 lotes) salen en la ventana del panel con
  título, renglones y botones que dicen lo que hacen. Tres piezas, al lado de `preguntar`: **`preguntaYa(texto, o, otraVez)`** (= `confirm`: la 1ª vez abre la
  ventana y devuelve **null** —el lugar CORTA sin hacer nada—; al contestar vuelve a correr `otraVez()` y en el mismo lugar devuelve true/false; las respuestas
  de una tanda se recuerdan en `PREG_MEMO`), **`preguntaTextoYa(texto, valor, o, otraVez)`** (= `prompt`; `o.campoClave` tapa lo escrito: claves y contraseñas)
  y **`avisoVentana(texto, o)`** (= `alert`, no frena). Fuera de la bandera (Playwright sin `PREG_PRUEBA`) hacen lo del navegador con el MISMO texto: las
  pruebas viejas contestan diálogos. ⚠️ **Un `confirm`/`prompt`/`alert` NUEVO va con estas**, con el texto de siempre como 1er argumento y un `o` que se lea.
  ⚠️ `otraVez` vuelve a correr TODO lo de antes de la pregunta: eso tiene que poder repetirse sin efecto (leer, calcular), nunca guardar/encolar/mover antes.
  ⚠️ Una función que pregunta y la llama otra recibe y pasa `otraVez` (`fmovPreguntar`, `confirmarReemplazoForm`, `reproStockConfirmar`, `asegurarClaveAdmin`
  → `pedirClaveAdmin`, `confirmarImportExist` —«Usar los tres» sigue con los demás—, `cupxClave`); sin él, sale la del navegador. `submitPedido` vuelve a
  empezar entero con `_otraVez` (repone `TV_PROXIMA`). En el primer medio segundo tocar el fondo no contesta (el 2º clic de un doble clic en «Guardar»).
  Quedan con `confirm` solo los caminos SIN bandera (`fxDupConfirmar`, `saldoConfirmarAlGuardar`, `ctaBorrarPago`: con la bandera ya preguntan por la 282).
  `chat.js` usa `window.preguntaYa` (`?v=20261116b`). Pruebas: `test_preg_todas` (25), `test_preg_lA` (41), `test_preg_lB` (39), `test_preg_lC` (46),
  `test_preg_lD` (47), `test_preguntas_panel` (17).
- 🧾 **El N° de la nota de venta en «📋 Datos»** de la ficha de Mis pedidos (`misNotaFila`, primer renglón, grande; dueño, con la ficha del 11-207: *«eduardo
  necesita ver el nro de nota de venta»*): misma regla de §4hu (solo con Eduardo elegido, no ATC ni RPT). `test_mis_nota` (21).
- ✅⏳ **Proyección → «Por vendedor»: lo vendido partido en dos** (dueño, con la captura: *«en ese espacio en blanco… para entender su total»* y *«dijimos
  que ENTREGADO ES FACTURADO… eso confunde»*): en el hueco del medio de cada fila (debajo de la barra de la 415 si hay metas), «✅ Entregado o facturado
  Bs X · N» (`pryEntCerrada`: ✅, venta de tienda, o factura/remisión con su N° = la regla de cierre de la 335) y «⏳ Pendiente Bs Y · M» (con cuántas ya
  debían salir sin ✅), con su barrita. Las MISMAS ventas de la fila (`pryEntDatos` sobre `pryVentas`, mismo `ym` y `vk`; sin ROHO): las dos partes suman lo
  vendido. 🚫 Nada de «por facturar» aparte. `pryMedioHtml`, `PRY_ENT_PRUEBA`, `tests/test_pry_entregado.js` (19).
  ✅⏳ **También en las fichas de marca, de tienda, el tablero, «Cómo van contra la meta» y «Cada tienda contra su meta»** (17/11, dueño: *«no me
  mostrás separado… como en la ficha de los vendedores»*): `pryEntDatos` suma además por `g|<marca>`, `st|<tienda>` y `eq`; `pryEntMini` es el renglón chico.
  Los % dicen cuál es cuál: «vendido N % · llegaría al M %» y «llegaría al N % de la meta» (antes «N % de la meta» era la proyección, al lado de lo vendido).

## 🎅 Nochebuena, el 24/12 (09/12, dueño: «el 24… trabajábamos y tenemos a la gente ahí para ver lo de Navidad» → «la 1, 2 y 3»; página 2026-12-09-a)
`html.nochebuena` SOLO el 24/12 (fecha de Bolivia; `?nochebuena=1` para verlo antes), sobre cualquier tema: el trineo de Papá Noel con tres renos
(`.h-trineo`, Rudolph con nariz que brilla) cruza la ciudad EN LUGAR del camión (y del trineo chico de diciembre, `.h-murc`); más nieve
(`.h-nb-nieve` y `.nb-nieve-hdr` en todo el encabezado) y luces de colores (`.h-nb-luces`); y `nbSaludo`: Bloki con gorro («¡Feliz Nochebuena,
<nombre>!», `blokiSvg` con el tema de Navidad aunque el aparato use el oscuro) una vez por día y aparato (`me_nb_saludo`), espera a que se cierre
«¿Quién está usando…?»/el anuncio/el login, campanitas WebAudio (`nbCampanitas`, calla con `asisMudo`). Playwright: solo con `NB_PRUEBA`. Solo dibujo.
Muestra: https://claude.ai/artifact/PuSrKtwxD4EfeT8Nh4L7dV

## 🎄🚚 La ruta de Navidad en 3D de Jarvis (21/12; dueño: «jarvis te pasó el nuevo modelo de navidad para el fondo de arriba»; página 2026-12-21-d, EN LA RAMA hasta que el dueño diga «publica»)
Carpeta `navidad3d/` (navidad.css, navidad.js y 4 WebP, 2,3 MB; del Drive, carpeta «10 · Navidad 3D · Recorrido con parada · Para Claudio»), cargada
SOLO con `tema-navidad` o `nochebuena` por el cargador del final de `pedidos.html` (`nav3dCargar`/`nav3dMontar`, `NAV3D_V`). Un lienzo dentro de
`.header .h-ruta` (sin clics): el camión con la marca entra, frena en el medio 4,48 s y sale (14 s), Santa cruza detrás (24 s); el 24 sin camión y el
trineo al revés (16 s). Si falta una imagen queda la calle de siempre. ⚠️ Cambiar los archivos = subir `NAV3D_V`. Playwright: solo `NAV3D_PRUEBA`.

## 🛍️ Tema de Black Friday (§4pr, 13/11; dueño: «ármame la muestra de black friday» → «C y sí también Dashboard»; PUBLICADO 13/11, versión 2026-11-13-a, `828251f`)
`tema-black-friday`: negro con dorado. Etiqueta dorada al lado del nombre (🚫 SIN la cinta amarilla de arriba: el dueño la marcó, «no me gusta»), ciudad de noche,
etiquetas de precio que caen en `#hdr-fx` (efecto `etiquetas`), fondo negro con etiquetas apenas visibles (`body::before`) y las tarjetas grandes en vidrio
oscuro con borde dorado (las mismas reglas que noviembre). Bloki: una bolsa de compras negra a los pies (`bk-bolsa`). Dashboard: la caja de la marca negra con la
etiqueta. **Los días: `BF_DIAS=[-14, 3]`** (dueño eligió la «C» = [-7, 3] y el 13/11 al mediodía dijo *«que salga desde ahora»*, PUBLICADO versión 2026-11-13-b): de dos semanas antes del viernes al lunes siguiente, contados desde el viernes después del
cuarto jueves de noviembre (2026: del 13 al 30/11; 2027: del 12 al 29/11); esos días gana sobre Todos Santos, en el panel Y en el dashboard. ⚠️ El mismo
`BF_DIAS` en el `<head>` de `pedidos.html` y de `panel_template.html`. Otro día se ve con `?tema=black-friday`.
🌅 **El encabezado sigue la hora** (13/11, dueño: *«el fondo no iba por hora del día, el sol bajando?»*; PUBLICADO versión 2026-11-13-c): en Black Friday el
`--grad-header` del `.header` cambia con `[data-momento]` de `hdrCieloPintar` (amanecer violeta, día azul, atardecer anaranjado, noche negra); las ventanas siguen negras.
Muestra: https://claude.ai/artifact/8DPvoK1VUiHnRvapnyvVhh. Pruebas: `test_temas_mejoras` (12/11 sigue Todos Santos), `test_navidad` (10/11), `test_bloki` §7, `test_vidrio_agrandar` §2.

## 🎃 Tema de Halloween (§4hm, 03/10, dueño: «la 1 y sí también al dashboard»; PUBLICADO 03/10 11:06, `093862f`)
- Clase `tema-halloween` en `<html>` SOLO en octubre con la fecha de Bolivia (script de una línea en el `<head>` de
  `pedidos.html` y de `panel_template.html`); se apaga sola el 1/11 (Todos Santos) y vuelve cada octubre. Solo CSS:
  encabezado de noche + 🎃 + telaraña + cupos en naranja + pestaña elegida en morado (pedidos); caja de la marca y menú
  elegido (dashboard). También en el dashboard de **Sueña**, que vive en OTRO repo (`MULTIESPUMAS-VISCARRA`). ⚠️ No usar naranja para nada que se pueda confundir con los avisos en ámbar. `tests/test_halloween.js`.
- **🧙‍♀️ Risa de bruja** (03/10): `halloween-risa.mp3` = **el archivo que mandó el dueño, ENTERO y tal cual** (9,6 s, tres
  risas, 230 KB, el mismo que le suena en su panel de SPADENTAL; dueño: *«mejor no la recortes, que suene entera»*), en la raíz
  de los DOS repos. Suena con `new Audio(...).play()` en el PRIMER `touchend`/`click`/`keydown` después de abrir la página —los
  navegadores no dejan sonar al abrir— **una vez por apertura, sin tope por día** (como en SPADENTAL). Solo con el tema.
  ⚠️ Cambiar el archivo = subir el `?v=` de `hwRisaArchivo` (hoy `?v=2`). Publicada 03/10 11:47 (`529afcb`; Sueña `62e55bf`)
  y corregida la misma tarde (bitácora §4hm).
  🚫 **No recortar un MP3 por cuadros desde el medio**: el recorte de la primera risa (cuadro 20 del original, con
  `main_data_begin`=367: dependía del depósito de bits de cuadros que ya no estaban) sonaba en Chromium y **en el iPad no**
  («no suena nada»). Safari rechaza lo que Chromium perdona. Si hay que recortar, desde el cuadro 0 o codificando de nuevo, y
  probarlo en el iPad del dueño antes de dar por bueno. La de «una vez por día» (`hw_risa_dia`) se sacó: le impedía probarla.
  ⚠️ En una prueba, esperar a que `play()` conteste antes de contar (`__pend`): con la batería cargando la máquina tarda.

## 🛰️ El GPS de los camiones (§4ko, 13/10; dueño: *«Sí, armá lo del GPS»*; servidor `2026-10-13-a` IMPLEMENTADO 13/10 ~10:00 por el dueño, `probarGps` ✅ 4 de 4 placas, hora en UTC verificada, Banzer a 35-44 m: el pin sirve; página PUBLICADA 13/10, `2e2eb42` y `7f53be3`; volver atrás: ✏️ a la versión anotada Y pegar la 12-f de `2232b59…`, 3.299 líneas. **`2026-10-13-b` IMPLEMENTADO 13/10 tarde por el dueño (§4kp) y página PUBLICADA `528d2a0`**; volver atrás de la 13-b = ✏️ a la versión anotada Y pegar la 13-a de `d2963b1…`, 3.524 líneas)
La plataforma del GPS (service24gps, documentación en docs.redgps.com): `gettoken` (apikey + usuario + contraseña → token de 6 h) y
`getdata` (apikey + token → cada unidad: placa, posición, km/h, motor, conductor, hora del reporte). **30 s entre pedidos.**
- 🔐 **Propiedades del script**: `GPS_APIKEY`, `GPS_USUARIO`, `GPS_CLAVE` (nunca en el código ni en el chat); `GPS_TOKEN_AUTO` lo
  maneja el script; opcional `GPS_DEPOSITOS` (JSON) corrige el pin de Banzer sin reimplementar. Sin las tres, nada corre ni se escribe.
- **`gpsRepaso`** (disparador cada minuto, `instalarDisparadores`; 6 a 21 h de Bolivia, ni domingo ni feriado): UN pedido por vuelta
  (el token o las posiciones). Posiciones a la caché `gps_pos` (10 min), resumen en `GPS_ULTIMO`, salidas del día en `GPS_DIA`.
  La lectura `list` las lleva en `gps` (de la caché, sin red). Desde el editor: `probarGps` (dice qué camión es cada placa y la hora
  del reporte: con `UseUTCDate=1` se lee en UTC, **verificarlo la primera vez**) y `estadoGps`. `probarAntesDeImplementar` §12.
- **«Salió»** = estuvo a ≤ `GPS_DENTRO_M` (300 m) de PTF o Banzer y pasa `GPS_FUERA_MIN` (15) minutos a ≥ `GPS_SALIDA_M` (700 m) de
  los dos; la hora es cuando se alejó. Ir de PTF a Banzer a cargar no cuenta; visto primero en la calle, no se adivina. «Volvió» al entrar.
- ⚠️ `GPS_DEPOSITOS` = `ALM_UBIC` y `GPS_PLACAS` = `VEHICULO_PLACA` de la página (`test_gps` §1): un camión nuevo va en los dos.
- **Página (solo mira, no escribe)**: `apiList` → `gpsTomar(j.gps, j.ahora)` (una caché de más de `GPS_VIGENCIA_MS` = 10 min no se
  toma); `camionGps(veh)`; **`camionSalio` = la marca a mano o, si no, la del GPS de hoy** (`GPS_SALIO`, se recuerda en la pestaña);
  la ficha del camión dice «🛰️ Salió … · lo dice el GPS» (sin «deshacer»: solo se deshace lo marcado a mano) + `cvGpsLinea`; el
  mapa de entregas (Hoy) dibuja `mapaGpsPintar` y el recorrido no pone su 🚚 estimado si hay GPS; la ciudad (`cams[].gps`,
  `manejar` va por las calles hasta el punto del GPS; «volvió» → al andén; `api.gps` lo actualiza SIN rearmar la escena).
- Cuota: la cuenta es gmail (90 min/día de disparadores): gpsRepaso ≈ 1-2 s × ~900 vueltas. Si se pasa, mirar Ejecuciones.
- **La ciudad sigue al GPS** (13/10, dueño: *«los 4 camiones salen en el mismo lugar»*): lejos → en la calle en su punto; en PTF o Banzer →
  en ese depósito (`c.gpsCalle`/`c.gpsDep`). ⚠️ `geoAEscena` está ANCLADO (afín por cuadrados mínimos sobre PTF, Banzer, Moreno, la plaza y
  las tiendas + ajuste local): un ancla nueva va en `geoArmar`. Recorrido del día y paradas: en el aparato (`gpsHistAnotar`, `me_gps_hist`,
  `gpsParadas`, `gpsEventosHoy`); pestañas «🛰️ Recorrido GPS» y «📡 Lo que dijo el GPS»; «Por cargar» incluye lo sin camión.
- **📍 13-b (§4kp; dueño: *«¿y las entregas automatizadas… camión se detuvo en una ubicación marcada para entrega? ponte serio»*)**:
  el SERVIDOR anota el día para todos (aunque nadie tenga el panel abierto). **Paradas** (`GPS_PAR`): ≥4 min quieto fuera de PTF,
  Banzer y Moreno; nombra los pedidos de HOY a ≤300 m (de ese camión; si no, sin camión; nunca de otro), leyendo la planilla UNA vez
  por parada. **Moreno = recoger** (`GPS_MORENO`, 400 m): un viaje que llega a Moreno sin pararse en ningún pedido deshace su «salió»;
  salir de Moreno cuenta con la primera parada o a los 45 min; PTF ↔ Banzer sin parar = traslado. **Registro** `ev` en GPS_DIA. La lectura
  lleva **`gpsDia`** (caché 6 h: sigue después de las 21 h) y el recorrido va aparte (**`gpsRuta`**, sin candado; la página lo pide solo con
  la 13-b). Página: `gpsDiaTomar`, `gpsParadas` (servidor o aparato, misma regla `gpsPedidosCerca`), `gpsLlegadaDe(p)`; «📍 Llegó HH:MM» en
  Mis pedidos; en el **cierre de entregas** cada pedido dice qué vio el GPS y **«📍 Tildar los N que vio el GPS»** solo tilda (confirma
  logística). 🚫 **Nada se marca ✅ solo** (dueño, 12/10). ⚠️ GPS_DIA y GPS_PAR son propiedades: aguantan 9 KB (`GPS_PROP_TOPE`).
- **📥 En Moreno, no en la calle de atrás** (13/10, dueño: *«¿por qué está parado ese camión? Está atrás de la fábrica en plena calle»*):
  `gpsEnMoreno(x)` (`mor` de la 13-b o ≤400 m de `GPS_MORENO`, = el del `.gs`) → «en Moreno»; la ciudad lo estaciona en el andén de Moreno
  (`gpsLugar(g)`, UNA cuenta para `sincronizar` y `gpsAlDia`: si difieren, la escena se rearma cada 1,5 s). ⚠️ Un camión «en la calle» se
  dibuja en la calle MÁS CERCANA a su punto (`z` redondeado a la grilla): un lugar nuevo donde los camiones «están» va como depósito, no como calle.
- **🚪 La puerta de los depósitos no es una parada** (§4kq, 13/10, captura del dueño: el KSC «se paró 17 min» y «llegó a PTF»): quieto a
  < 700 m de PTF, Banzer o Moreno SIN pedido cerca no se muestra (página: `gpsBaseCerca`, `GPS_PUERTA_M`) ni se anota ni suma `tp`
  (servidor **`2026-10-13-c`**, `s.qb`); de Moreno, los 45 min corren solo lejos de las bases. Sin eso, Moreno → PTF con espera en la
  puerta era «salió de Moreno». «volvió a Banzer» cuando sale y vuelve al mismo lugar. ⚠️ El aviso de la ciudad es `.pt-toast`: una
  clase dentro de `#pt-ov` que se llame como una de la página hereda sus reglas (`.toast` lo estiraba de arriba hasta abajo).
- `tests/test_gps.js` (99, el `.gs` real con una plataforma de mentira), `tests/test_gps_pagina.js` (58). Bitácora §4ko, §4kp, §4kq.
- **🙈 Ocultar en Mis pedidos y Administración** (13/10): `misPlegar(k)` (`me_mis_plegado`) para las ventas de Kommo y las respuestas al bot. `tests/test_ocultar.js`.
- **🚚 El GPS completa el camión que faltó** (§4po, 13/11, idea 133; dueño: «136, 143, 129, 133»; PUBLICADO 13/11, versión 2026-11-13-a, `828251f`): un pedido de HOY sin camión
  (`vehiculoDe` vacío) que el GPS vio en la puerta (`gpsLlegadaDe`) → el panel PROPONE «lo llevó <camión> · <chofer>» (`gpsCamionPropuestas`/`gpsCamionPropDe`;
  chofer = `choferDeCamion` con los pedidos de hoy, rotan). Cartel azul `#gps-cam-bar` al lado del de §4ok-106 (tabla y fichas) y «· lo llevó» en la fila del
  cierre de entregas; una persona toca «🚚 Asignar» (`gpsCamionAsignar`, por `persistPedido` → `guardarDurable`) o «Asignar los N» (`gpsCamionAsignarTodos`).
  🚫 Nada se asigna solo. Solo con `gpsDiaHay()` y solo HOY (el día del GPS no queda guardado). Afuera: sistema, borradores, venta de tienda, `fichaRetira`.
  Al tocar se vuelve a mirar: uno que mientras tanto recibió camión no se toca. `tests/test_gps_camion.js` (22).

## 🏬 Recoger de una tienda (§4kr, 13/10; dueño: *«a veces no hay stock en fábrica y los vendedores piden que recojan de sus tiendas»*; en la rama, `f4e796b`)
- En las marcas de cada producto, **«🏬 Tienda»** → elegir la sucursal (`SUCURSALES` sin Tiendas Roho, la del vendedor primero). Guarda la
  MISMA marca de «📥 recoger» con `chkDe='Tienda X'` (`TIENDA_PREF`): una página vieja la lee como «📥 Recoger de Tienda X».
- `recogeTiendaDe(nm)`/`recogeDeTienda(x)`; `recogerClave` = `tienda:<sucursal>` y `recogerMismo` no la junta con ningún almacén.
- ⚠️ **No es stock del panel**: `stockData`, `stockComprometido`, `stockSalidas`, `stockSalidasVentana` y `stockAsignar` (`tot.deTienda`) la
  saltean; no reserva ni descuenta PTF/Banzer/Moreno y el control del corte no la espera. **Sí cuenta para la rotación.** Un camino nuevo
  que reserve o descuente stock tiene que saltearla igual. Se ve con 🏬 en Administración, «Lo del día, por lugar», los camiones 3D y la
  ciudad. `tests/test_recoger_tienda.js` (20). Bitácora §4kr.

## 📢 «Decir anuncio» (§4ks, 13/10; dueño: *«que Eduardo lo repita cada 3 min a los vendedores… "no hay insumos para el ICE" hasta nuevo aviso»*; en la rama)
- Fila del sistema **`__anuncio__`** (`ANUNCIO_ID`, en `esFilaSistema`; JSON `{v,t,d,ts,por}`; quitar = `t` vacío; sin sello: gana el último).
  El servidor no cambió.
- Administración → «📤 Mensajes y partes» → **«📢 Decir anuncio»** (`#anu-btn`, `anuncioAbrir`, solo con la contraseña).
- **📣 Eduardo lo GRITA en TODOS los aparatos UNA VEZ al entrar al panel** (§4kw + §4ky, 14/10, PUBLICADO `3e2dd38`; dueño: *«haz que grite, tiemble la pantalla, que
  Eduardo aparezca con su megáfono gritando!»*) **y después, cada `ANUNCIO_CADA_MS` (3 min), solo el globo de Eduardo, callado**
  (`anuncioRecordar`; dueño, mismo día: *«si sale en pantalla completa cada 3 min sería molesto… solo la primera vez… y luego el
  pequeño saca el anuncio cada 3 min sin molestar»*). ⚠️ No volver a gritar en grande cada 3 min. Un anuncio NUEVO se grita otra vez.
  `anuncioGrito` = pantalla entera `#anu-grito` (z 10050) con Eduardo grande,
  megáfono SVG (`anuncioMegafonoSvg`) y ondas; tiembla (`body.anu-tiembla` sobre `.header`/`.nav`/`.wrap`: ⚠️ nunca sobre `body`, saltarían
  los `fixed`); sirena WebAudio (`anuncioSirena`) y la voz del navegador (`anuncioHablar`, castellano, sin emojis). Mientras habla no se
  cierra; tocar, «Entendido» o Esc lo cierran y lo callan. 🔇 = sin sirena ni voz. Escribiendo (`anuncioEscribiendo`, 8 s) espera. Sin un
  toque el navegador no deja sonar: sale callado (`ANUNCIO.sinVoz`) y el primer toque lo hace gritar (`anuncioEscuchar`). Espera la risa
  de Halloween (`window.hwRisaAudio`). En los avisos de Eduardo sigue primero y **sin «Entendido»** (`fijo`).
- `asisRefrescar` no lo cuenta entre los nuevos y llama a `anuncioTic`. `tests/test_anuncio.js` (47; ⚠️ Playwright evalúa con «gesto del
  usuario», así que `navigator.userActivation` siempre dice que sí: la prueba simula el primer toque con `anuncioPuedeSonar`). Bitácora §4ks, §4kw.

## 🎧 La ATC no se guarda sin sus datos + 📷 hasta 2 fotos del producto (§4lh, 15/10, PUBLICADO `a21dfe7`; dueño: *«no les permita guardar si no tienen todos los datos llenados… fecha de compra, motivo… detallar. Añade… adjuntar fotos del producto, hasta dos imágenes»*)
- Obligatorio al crear Y al editar por el formulario (`atcFaltan`/`atcFaltanDe` en `submitPedido`): motivo, detalle (≥ `ATC_DETALLE_MIN`=10 letras),
  fecha de compra (ni futura, ni posterior a cuando entró la ATC, ni antes de 2000) y qué se le recoge (≥1 casilla). Fotos NO obligatorias.
  Recuadro `#atc-falta` + `atcCampoListo`; «Para guardar» (`fxDerPintar`) las lista. 🔑 Con la clave de Administración, una ATC vieja a la que YA
  le faltaba lo mismo se guarda igual tras un `confirm` (`atcFaltanHeredados`); lo que tenía no se borra ni con clave. El detalle se guarda en una línea.
- 📷 `ATC_FOTOS_MAX`=2, `FORM_ATC_FOTOS`, `atcFotosElegidas`/`subirAtcFoto`/`quitarAtcFotoForm`. Quedan en `atc.fot` **y** en `p.fotos` (columna 29:
  la única que cuida el barrido de huérfanas del servidor, §4ep). ⚠️ **`fotosEntregaDe(p)`** (la columna sin las del producto) para todo lo que MUESTRA o
  CUENTA fotos de la entrega; `fotosDe` para guardar/comparar la fila. `abrirVisor(pid,i,'atc')`, `atcFotosTiraHtml` en la ficha ATC y los modales.
  El eco del formulario compara contra `rec` (lo mandado). Una página sin F5 no conoce nada de esto: al publicar, todos F5.
- `tests/test_atc_obligatorio.js` (57). Bitácora §4lh.
- **📧 El correo de la ATC** (§4li, 15/10, PUBLICADO `ea4978a`; dueño: *«que al crear la ATC se genere el mensaje para copiar al correo, y ellas enviar»*): al guardar
  una ATC sale «✅ ATC guardada» con `#atc-correo` ARRIBA del WhatsApp: Para (por compu, `me_atc_correo`; si no, `ATC_CORREO_PARA`, hoy vacío),
  Asunto (`atcCorreoAsunto`) y Mensaje (`atcCorreoTexto`: todo lo de la ATC + enlaces de Drive de las fotos). Copiar / «📧 Abrir en Gmail» /
  «✉️ Otro correo» (`atcCorreoUrl`). El panel NO manda nada. También desde la ficha («📧 Correo de la ATC», `atcCorreoVer`). `tests/test_atc_correo.js` (32).
- **📄 El formulario de la ATC en Excel** (06/11; dueño mandó `ATC_MODELO.xlsx` y los seis correos; PUBLICADO 06/11, `4138911`, versión 2026-11-06-b): `atcHoja` = su «FORMULARIO DE ATENCION
  AL CLIENTE» lleno (logo y dibujos `ATC_IMG_*`, sin grilla, una hoja), «⬇️ Bajar el Excel de la ATC» en el correo y «⬇️ Excel de la ATC» en la ficha;
  `ATC_CORREOS` en el «Para» y escritos en el Excel. `buildXlsx` acepta `imgs`, `sinGrilla`, `unaHoja`; un estilo nuevo de Excel = `xsExtra(o)`
  (se suma al final, los 0-28 no se mueven). El navegador no adjunta: la vendedora baja y adjunta. `tests/test_atc_excel.js` (36).
- **🛡️🔧 Garantía o contra costo (STC)** (§4lj, 15/10, PUBLICADO `8af3831`; dueño: *«solo es para marcar y filtrar la información al llenar… las recogidas y fechas
  se mantienen»*): `atc.tipo` = `gar`|`stc` (`atcTipo`), OBLIGATORIO en el formulario (`#f-atc-tipo`, en `atcFaltanDe`). El número sigue «ATC …»:
  nada del circuito, estados, cobro ni del bot cambia (con «STC …» el bot del `.gs` lo tomaba como venta). Las viejas quedan «❓ Sin marcar» y se
  marcan desde la ficha (`atcTipoMarcar`; cambiar una ya marcada pide la clave). Filtro «Tipo» en la pestaña (`#atc-tipo` → `atcLista`) con chips
  (`atcTiposHtml`), columna «Tipo» al FINAL de «📋 Copiar», asunto/mensaje del correo, línea del WhatsApp, «🔧 STC» en `atcChip` y el informe PDF
  (`#atci-tipo`, `atciDatos(mes, tipo)`). `tests/test_atc_tipo.js` (48).
- **🧽 Bloki lo enseña** (§4lk, PUBLICADO `48fe59c`): «¿Cómo mando el correo de una ATC?» y «¿Cómo separo las de garantía y las de contra costo (STC)?» al final de
- **🧩 El informe por marca y línea** (§4ll, 15/10; dueño: *«9 titanio por hundimiento, 3 especial semi ortopédico… separar Heaven y Sueña»*): hoja(s)
  «¿Qué líneas y por qué?» después de «Productos y marcas» (`atciLineasHojas`): por marca, cada línea con su total y una columna por motivo, y
  debajo sus productos; «Lo que más se repite» (2+). Marca = la del NOMBRE del producto (`stockMarcaDeNombre`), si no la de quien la cargó;
  ⚠️ la dona «De qué marca» usa la MISMA regla (`atciMarcaAtc`). Línea = la primera palabra de una línea de esa marca (`ATCI_LINEAS`; ICE/LATEX
  = TITANIO); «SEMI ORTOPEDICO» a secas en Heaven NO se adivina («Sin línea en el nombre»). Producto = `atciNomBase` (sin medidas, abreviaturas
  enteras). Las marcas llenan la hoja y siguen en otra con «· sigue» (`ATCI_LIN_ALTO`, medido). `tests/test_atc_lineas.js` §1-4.
- **📅 «Mes» = las ATC que ENTRARON ese mes** (13/11, dueño: *«filtro ATC por mes para ver los problemas del mes y me muestra ATC desde agosto»*; PUBLICADO
  versión 2026-11-13-c): las abiertas de meses anteriores (§4ea) se suman tocando la ficha «ATC en el período» (`atcViejasCambiar`, por aparato en
  `me_atc_viejas`, `atcViejasAbiertas`). `tests/test_atc_mes.js` (11).
- **🧹 La barra de ATC** (§4lm, 15/10; dueño: *«demasiados botones»*): sin «📋 Copiar» ni «🔗 Completar con Trello» (las funciones quedan). «📋 Copiar»
  va en la ficha (`copiarAtcUna`: SOLO su fila, las mismas 17 columnas, `atcCopiaFila`). **«📄 Informe PDF» solo gerencia** (`atcVeInforme` =
  `asisVeAdm`: la clave, Administración o Logística; Contabilidad y vendedores no). `tests/test_atc_lineas.js` §5-6.
  `ASIS_AYUDA` (21; 17 para un vendedor). Sinónimo `stc:'costo'` — ⚠️ nunca «contra» (está adentro de «encontrar»).

## 📄 Informe de ATC en PDF (§4le, 15/10, PUBLICADO 09:31 de Bolivia, `9cdb86d`; dueño: *«un botón que genere un informe en PDF… tipo presentación… sobre las ATC del mes, que uno puede elegir el mes»*)
- Pestaña ATC → **«📄 Informe PDF»** (`#atc-informe-btn`, `abrirInformeAtc`, ventana `#atci-ov`): el mes arranca en el de la pestaña. **Mes = las
  ATC que ENTRARON** (`atcEntro`); las abiertas de meses anteriores van APARTE. Estado = el de HOY. Cuentas en `atciDatos(mes)` (las de la
  pestaña: `atcEstado`, `atcDias`…; no calcular nada aparte), hojas en `atciHojas(D)`: A4 apaisadas 1123×794 px (portada, resumen + «Lo más
  importante», motivos, productos/marcas, dónde están, tiempos, 6 meses, detalle de 11 por hoja).
- **⬇️ Descargar PDF** = html2canvas 1.4.1 + jsPDF 2.5.1 de cdnjs, cargados al tocar (`atciCargarLibs`), sobre una copia sin `zoom` ni sombra
  (`#atci-render`). Sin internet → ventana de imprimir; el `@page` apaisado vive solo con la ventana abierta (`atciPaginaCss`).
  ⚠️ En el CSS de las hojas nada de `color-mix()`/`oklch()` ni `box-shadow` en la copia (html2canvas los pinta mal); tablas con
  `table-layout:fixed` + `white-space:normal`. `tests/test_atc_informe.js` (55; `ATCI_LIBS_DIR` con las librerías de npm, `ATCI_SALIDA` deja PDF y capturas).
- **🗂️ «Todas, desde el inicio»** (§4le-b, 15/10, PUBLICADO `e05ba67`; dueño: *«elegir mes seleccionado o TODAS»*): selector `#atci-alc` → `atciDatos('todas')` (mismas
  cuentas, sin comparar con un mes; tendencia mes por mes desde la primera, hasta 12; «Por mes, en promedio»; abiertas por mes de entrada).
- **🛒 La fecha de compra y sin «y N más»** (§4le-c, 15/10, PUBLICADO `e468cc0`; dueño: *«NO ME PUSISTE EL DATO MÁS IMPORTANTE»* y *«si mi jefe quiere ver
  los demás, ¿qué onda?»*): columna «Compra» en las que esperan, las que siguen y el detalle (`atciCompraTd`): la guardada o, con 📎, la de Trello
  SOLO del mismo celular y no posterior (`atciTrelloMapa`, carga `atciTraerTrello` al abrir; el informe no guarda nada). Lo que no entra va en
  hojas aparte (`atciProductosResto`, `atciAbiertasResto`) y «Quién las cargó» va entero (`.ai-vlist` con más de 6). `test_atc_informe` §1c-1d (67).

## 🔗 Completar las ATC con Trello (§4lf, 15/10, PUBLICADO 09:54, `f4239a3`; adjuntos §4lf-b PUBLICADO 10:19, `e2c3e5f`; dueño: *«revisá todas las atc del panel con las del trello y añadí los datos faltantes: motivo y fecha de compra»*)
- Pestaña ATC → **«🔗 Completar con Trello»** (`abrirAtcTrello`, `#atct-ov`, solo con la contraseña). Lee `atc-semanal.csv` (el respaldo diario del
  tablero que baja el workflow «Reporte Semanal ATC»: el panel no tiene la clave de Trello) y cruza cada ATC por **celular** (tildado) o **nombre**
  (sin tildar). **Solo completa lo vacío** (motivo, fecha de compra, detalle; se vuelve a mirar al guardar) y deja `a.tre` = la tarjeta (la ficha
  muestra «🗂️ Ver su tarjeta en Trello»). La fecha de compra solo con día/mes/año (`atctCompra`); mes/año o año solo se muestran. `tests/test_atc_trello.js` (33).
- **📎 Las fotos y Excel adjuntos** (§4lf-b, dueño: *«eso en el trello está en fotos… ya puse mi api key en github»*): `herramientas/trello_adjuntos.py`
  (workflow «Leer adjuntos de Trello (ATC)», 19:10 de Bolivia, secretos `TRELLO_API_KEY`, `TRELLO_TOKEN`, `ANTHROPIC_API_KEY`) lee los Excel directo y
  las fotos/PDF con Claude, UNA vez por adjunto (`vistos`), y deja `atc-trello-adjuntos.json`; una tarjeta con la fecha entera no gasta en sus otras
  fotos. ⚠️ Registro público: el script imprime SOLO cantidades. En el panel (`atctSumarAdjuntos`) **el texto de la tarjeta manda**; del adjunto
  entran celulares, la fecha si el texto no la tiene entera («📎 En la factura «…» dice…»), reclamo/motivo/nombre si faltan. `tests/test_trello_adjuntos.py` (61).
  **PUBLICADO 15/10 10:19, `e2c3e5f`**. Con los datos reales: fecha entera en 42 de 88 tarjetas (antes 30). 50 Excel son el formato viejo, sin
  casillero de fecha de compra (solo «NRO DE FACTURA»): ahí no hay más que sacar.
  **Trello se deja de usar (dueño, 15/10)**: el workflow quedó SOLO A MANO (`df92a42`; la clave de Claude de GitHub vence). El CSV y el JSON
  quedan en el repo como foto final. «Reporte Semanal ATC» sigue prendido hasta que cierren el tablero.
  🧾 **El certificado de garantía** (dueño: *«en los certificados que subieron las fotos»*): la pregunta a Claude lo nombra (la FECHA de abajo
  = la de compra; `PREGUNTA_V`=2) y una foto leída antes sin fecha se relee UNA vez. Releídas las 17 (15/10): ninguna tenía fecha (15 fotos del
  colchón). El lector corre también al cambiar `trello_adjuntos.py`.
- **📥 Las ATC que están en Trello y no en el panel** (§4lf-c, 15/10, PUBLICADO `0169c1a`; dueño: *«deberían estar, si cuando creamos las ATC
  "exportamos" todas las del trello»*: NO estaban, 72 de 88). En «🔗 Completar con Trello», arriba: lista para revisar + **«📥 Traer al panel»**.
  · El viaje sale de **`atc-trello-historial.json`** (`herramientas/trello_historial.py`, API de Trello SIN Claude, corre al cambiar el script):
  día de creación de la tarjeta (= ENTRÓ la ATC, `ts`; ⚠️ NUNCA la fecha de compra) y la primera vez en cada lista.
  · Estado por la lista de hoy: devuelta → cerrada (`ent`=`pdev`= día que entró a DEVUELTAS, `rec`= a PRODUCCIÓN), lista (`dev`), en fábrica
  (`entregado`=✅ = recogida), solicitada/programada → por recoger. **Sin `fecha` de viaje**: no ocupan cupo, el portero no las mira (un alta
  con fecha pasada la frena `dia_cerrado`) y el bot no manda nada (`waAlGuardar_` sale sin fecha). Id `atc-tre-<tarjeta>`; N° = `nextOcMes`
  del mes en que entró. Compra = la de la tarjeta o sus adjuntos, si no es posterior a la ATC. `a.trh=1`.
  · No se ofrece la que ya está (mismo celular, 2+ palabras del nombre, el enlace o el id). Sin tildar: archivadas, POST VENT sin devolver,
  la misma en dos tarjetas, abiertas quietas > 60 días (`ATCT_QUIETA_DIAS`). `atctCruzar` reconoce la traída por su enlace.
  · Las 24 del panel SIN fecha de compra son de agosto-octubre y Trello casi no las tiene (en esos meses se crearon 9 tarjetas y entraron 45
  ATC al panel): esa fecha hay que pedirla. `tests/test_atc_trello.js` §6 (56).
  · **«📋 Copiar» de la pestaña ATC trae la «Fecha de compra» tercera, al lado de «Entró»** (§4lf-d, 15/10, PUBLICADO `d74791d`): como la
  columna que el dueño completaba a mano en su Excel. `test_rev2_atc` §4.
  · **El avance a la vista** (15/10, PUBLICADO `1eadf0a`; dueño: *«no sé si está cargando, guardando o qué»*): barra «Guardando en la planilla:
  N de M», botón «⏳ Guardando N de M…» y estado por renglón (`#atct-fe<i>`); se guardan DE A UNA (1-3 min para 70). No se ofrecen la tarjeta
  de ejemplo, fotos sueltas ni la plantilla (`atctNoEsAtc`); «Tildar las recomendadas» reemplaza a «Tildar todas» (tildaba la de ejemplo y
  las repetidas). Misma ATC = mismo cliente Y (≤ `ATCT_MISMA_DIAS`=10 o mismo producto: `atctMismaAtc`). **«🗂️ Ya traídas de Trello»**
  (`atctTraidas`) con «🗑 Sacar del panel» (`realDelete`, el borrado de siempre) y «Sacar las que no son ATC o están archivadas».

## 📇 Clientes para Excel (§4kz, 14/10, PUBLICADO `61dbaf8`; dueño: *«un botón para exportar Excel en administración… por mes, o todo, y elegir de qué vendedores (en plural): nombre del cliente, número de celular, valor de la compra»*)
- Administración → «🏭 Stock y ventas» → **«📇 Clientes (Excel)»** (`#cli-btn`, `abrirClientes`, ventana `#cli-overlay`). Un mes o Todo; vendedores
  con tildes (todos de entrada; la lista = `VENDEDORES` + los de las ventas, sin `CONTA_INTERNOS`); «Sumar sus compras» (un renglón por
  cliente, junta por los últimos 8 números del celular o, sin celular, por nombre) o «Repetir el contacto» (una fila por venta).
- Entran las VENTAS (`cliEntra`: sin filas del sistema, borradores, ATC, RPT ni internos; ventas de tienda sí). El mes = el de la venta
  (`contaFecha`). Valor = `ventaTotal(p)` (TOTAL VENTA de Contabilidad); sin montos, `prodTotal`. Columnas: CLIENTE, CELULAR (texto), VALOR
  (número, formato Bs) y después compras/fecha, vendedor y última compra/nota. Solo arma el archivo. `tests/test_clientes_excel.js` (23).

## 🏙️ El Patio de carga 3D (§4kn, 13/10; dueño: *«Me gusta, publica y vemos cómo queda»*)
La muestra de la ciudad (https://claude.ai/artifact/DvJvxjSQAQchD5g5h4LVxL, v13) pasada al panel con los datos de verdad. El que putea a todos se llama **EDUARDO** (antes «Garnícula»; dueño, 13/10: *«cambia el nombre de garnicula a EDUARDO»*; en el código sigue `gar`/`GARN`).
- Botón **«🏙️ Ver la ciudad»** (`#cv-ciudad`, y desde 13/10 también `#adm-ciudad-btn` arriba de Administración, al lado de «Ocultar camiones»: con la vista 3D `.cv-tit button` lo pintaba blanco sobre blanco y el dueño no lo encontraba) en los camiones de Administración → `patioAbrirCiudad()` baja **`patio.js?v=PATIO_V`** (archivo
  aparte: cambiarlo = subir `PATIO_V` y `node --check patio.js`). Pantalla completa `#pt-ov` (CSS con `#pt-ov` adelante, ids `pt-`).
- ⚠️ **Un solo lienzo**: dibuja con `DEP.w3` vía **`DEP.w3.alt={cuadro,tam}`** (el bucle de `depIniciar3D` le cede el cuadro); mientras
  está abierto `depIniciar3D(otra caja)` devuelve false. Al cerrar, `alt=null`, tono ACES 1.08 y `cargaVivaPintar()`. No crear otro renderer.
- **Datos = `cargaVivaDatos()`** (`patioDatos()` sin three.js): una línea = un pallet (🚚 tildada / 🅿️ PTF o Banzer / 📥 Moreno / ⛔ ✗).
  Escribe SOLO la tilde (`setCargaChk`, la de la Lista de carga) y «Ya salió» (`camionSalioMarcar`). Sin GPS: el recorrido en la calle es
  ESTIMADO y no marca ✅. La RPT va a su tienda (`TIENDAS` en patio.js, con los pines del dueño, norte arriba).
- **La ciudad** (13/10, decidida por el dueño con fotos, versión 31 de la muestra; PUBLICADA con `PATIO_V='20261013b'`; `20261013c` = el reclamo de David por lo que va tarde: `dia.tarde` a las 12:00 con entregas AM sin «Ya salió», a las 16:00 las PM, `jefeTarde`, la hora fuera de la firma con `diaFirma`): manzanas de dos filas de
  casas mirando a SU calle (techo a dos aguas con `PRISMA`, puerta, alero) + construcción del fondo; pasajes de calle a calle (`PASAJE`) y a veces
  uno a lo largo; 4 anillos INTEGRADOS a la cuadrícula alrededor de la plaza 24 de Septiembre (`ANILLOS` = calles hechas avenida, curvas solo en
  las esquinas: `AV_ARCOS`; el camellón se corta antes de la cebra; 1ro y 2do con árboles, 3ro y 4to solo faroles); catedral (`plazaPrincipal`);
  Equipetrol al oeste (`zonaAlta`) pegado al cinturón ecológico y el río Piraí con el PUENTE URUBÓ (sale del 4to anillo, `ZU`); Hipermaxi en la
  esquina del 4to anillo y el puente; restaurantes (`RESTO_EN`); cebras con gente cruzando (`CEBRAS`/`CRUZAN`); micros en el semáforo con los
  autos puteando (`COLAS`, `colasPaso`, con la hora del semáforo). ⚠️ `patio.js` se arma con `armar.py` (scratchpad) por rangos de líneas de
  `cuerpo.js`: si se agrega una línea, los rangos se corren (bitácora §4kn).
- **🔥 El Fidalga en llamas** (§4kq-b, 13/10, dueño: *«nomás por diversión»*): manzana `'385,385'`, al lado de la obra. Solo adorno.
  `fidalga()`/`fuegoPaso()` en `patio_real/fuego.js` (adelante de `p3_vivo.js`); ⚠️ `var FUEGO;` sin valor (corre después del armado).
  EDUARDO (el de la ciudad) dice *«¡Carajo, otra vez se está quemando un Fidalga!»* (dueño) en `s_npc.js`; el asistente del panel, no.
- **💁‍♀️ ISABEL** (§4lu, 21/10, dueño: *«que se llame Isabel y viva siguiendo y tratando a Ernesto»*; PUBLICADO 21/10 17:47, `a651e05`): vendedora de Mia Plaza, fucsia,
  pelo largo y celular (`persona` con `melena`/`cel`); `isaPaso` la lleva pegada atrás de Ernesto y cada 11-18 s lo PARA (como David: `ERNN.st='escucha'`)
  si está libre (`isaErnLibre`) y le reclama con SUS pedidos del día (`dia.isabel*`); él contesta. Solo adorno. ⚠️ `patio.js` se edita DIRECTO
  (los fuentes de `armar.py` ya no existen). `window.patioNpcAvanzar(seg)` = solo para las pruebas (sin placa de video la ciudad va a ~2 cuadros/s).
- **📦 «Por cargar» legible** (§4lv, 21/10, captura del dueño; PUBLICADO 21/10 18:24, `fa5d524`): en `tabEsp` cada grupo es un renglón a lo ancho (no tres columnas de 70 px), «🚚 En el camión» plegado, el cuerpo de abajo con tope de alto en pantalla ancha, y «▾ Achicar» esconde `#pt-tab-cuerpo` (la regla decía `#tab-cuerpo`).
- `tests/test_patio.js` (48 con `PATIO_THREE=<paquete three 0.128>`, que se baja con `npm pack three@0.128.0`). Bitácora §4kn, §4kq.

## 🛏️ «COLCHON» en la lista de productos y el código que se pone solo (§4mf, 25/10, PUBLICADO `6f3b393`)
La lista emergente busca y muestra los colchones con «COLCHON» adelante (`nombreVenta`, por `pryTipoProd`), y al elegir queda ese nombre con su
código. ⚠️ `CODIGOS[k].d` NO cambia (es la clave del stock). Escrito a mano, al salir del campo `prodCodigoAuto` pone el código con la identidad
del stock y lo dice («✓ Lo reconocí…»); no pisa uno escrito, no toca un renglón que ya traía el pedido (`data-orig`: el código es parte de
`prodClave`), nada en medida especial. `tests/test_colchon_nombre.js` (20).

## ✨ Mis pedidos arriba (§4mf, 25/10, PUBLICADO `de2c36b`)
Con un vendedor elegido: «📋 Para hacer» (`misHacerDatos`, con «✅ Al día») + «☀️ Tu día» (`misTopPintar`; 💵 efectivo desde el último retiro,
`misEfectivoDatos`) y la bandeja de Kommo en filas (`borrBandejaCompacta`). En Playwright apagado salvo `MIS_TOP_PRUEBA`. La fábrica de
Eduardo, igual. `tests/test_mis_arriba.js` (14).
🏪👑 **§4nn (27/10, PUBLICADO `ebc2c4d`)**: «Tu día» suma el renglón de las **ventas de tienda** del mes por el día de la venta (`misTiendaDatos`/`misTiendaFila`;
«Ver» = chip «🏪 Ventas de tienda», que aparece solo si hay; Eduardo y ROHO no lo ven). **«👑 Ver todos» con el diseño nuevo** (`misEqPintar`):
«Para hacer · el equipo» con los nombres, «El día del equipo» (efectivo sin rendir = vendedoras + choferes, `misEqEfectivo`) y una fila por
vendedora que abre sus pedidos (`misEqElegir`). ⚠️ El equipo = sin Eduardo, ROHO ni internos (`contaExcluido`): la suma de las filas da lo de
arriba. Sin donas: el dueño no las quiere más. `tests/test_mis_tienda_equipo.js` (16). 👯 «Revisar» de las ventas dos veces abre la lista
(`.cx-dup-vis`, PUBLICADO `db5c860`), `tests/test_dup_revisar.js`.

## ✨ Contabilidad y Stock arriba, colores, cargando y vacíos, 4 pasos, cierre y comprobantes (§4mg, 25/10, PUBLICADO `128bc86`; servidor 25-a IMPLEMENTADO 26/10 por el dueño, contesta `2026-10-25-a`; `main` con el `.gs` y `SCRIPT_VERSION_ESPERADA` en 25-a desde `ad16340`)
V2 `cxTopPintar` (Para hacer + libro en Bs por marca; lee `CX_TOP_M`/`CX_TOP_MK`/`cxMarcasDatos`, no cuenta nada; `.cx-nuevo` esconde lo
viejo; clase `cx-libro`, nunca `.lb`). V3 `stkTopPintar` (4 fichas + «Más» en la barra de Stock; `.s3-on`). V5 `ahBotonCls` (rojo arreglar,
ámbar revisar, turquesa lo demás). V6 `esqCargando`/`esqMisHtml`/`esqContaHtml`. V7 `vacioPoner` (misma frase + dibujo). En Playwright
apagados salvo `CX_TOP_PRUEBA`, `STK_TOP_PRUEBA`, `MIS_TOP_PRUEBA`, `FP_PRUEBA`. V4 `fpArmar`/`fpPintar` (el formulario en 4 pasos: mueve los MISMOS
nodos, «Listo» = `fxPasosEstado`). C3 `nxCierreControl` (lista de control del cierre; rojo bloquea «Bajar», la contraseña lo abre). C2
`compsAbrir` (comprobantes del mes por banco con nombre de archivo y Excel con enlaces). 📁 La carpeta en Drive = **servidor `2026-10-25-a`**
(`compsCarpeta_`, sin candado, solo fotos de la carpeta del panel, no duplica, tope de tiempo con `pendientes`; IMPLEMENTADO 26/10, enlace fijo `d4495c2…`, 4.407 líneas):
la página solo la llama con `SERVER_VER` ≥ 25-a. ⚠️ Primero el dueño implementa el `.gs`, después se publica la página. Volver atrás:
✏️ a la versión anotada Y pegar la 15-a de `6a5559844026edc3594b9a1b8d3724c348d3bd53` (4.358 líneas).
Pruebas: `test_conta_arriba`, `test_stock_arriba`, `test_vacio_cargando`, `test_form_pasos`, `test_cierre_control`, `test_comprobantes_mes`.
🤖 **C4 + carpeta rápida = servidor `2026-10-26-a`** (§4mr; IMPLEMENTADO 26/10 por el dueño, PÁGINA PUBLICADA `037b86a`; volver atrás: ✏️ a la versión anotada Y pegar la 25-a de `d4495c2…`, 4.407 líneas): «🤖 Revisar las fotos con IA» en
Comprobantes (`iacAbrir`/`iacComparar`: monto, banco, día, N° repetido; el servidor `iaComprobantes_` lee cada foto UNA vez, hoja «IA
comprobantes», `leer:1` sin gastar) y la carpeta de a 20 por la API de Drive (`compsRapido_`). Las dos siguen con la ventana cerrada
(`IAC`/`COMPS_CORRE`, `modalMuestra`). Con un servidor anterior la página NO las llama. Con todo leído queda «🔄 Revisar de nuevo» (`iacBuscarNuevos`: relee la planilla, NO gasta; si entró una foto, aparece «Leer…» con su costo) y, con Contabilidad filtrada por una vendedora, «Solo los pagos de X · Ver todas las vendedoras» (`iacTodas`; §4mw, PUBLICADO `0564f1f`). `tests/test_ia_comprobantes.js`, `test_servidor` §26-27.
🔒 **Solo con la contraseña de Administración** (`iacPuede`, dueño: «si no los vendedores se gastarán mis tokens»; PUBLICADO `881b14a`). 📤 **Compartir con
las vendedoras** (PUBLICADO `fc1d028`): PDF por vendedora (`iacPdf`), texto para el grupo (`iacTextoGrupo`) y aviso en el panel (fila **`__avisos_conta__`**,
`ctaAv*`; Mis pedidos → Para hacer + Bloki, «✓ Ya lo corregí»). «La foto dice menos/más» sin acusar; 🧾 la nota de venta con el servidor **26-b** (IMPLEMENTADO
26/10 por el dueño; `main` con el `.gs` y ESPERADA 26-b desde `d8550a1`; volver atrás: ✏️ a la versión anotada Y pegar la 26-a de `f6272ef…`, 4.698 líneas). 📅 **La fecha (regla del dueño)**: el primer pago = el día en que se cargó la venta (`x.ant`/`x.fCarga`), los demás = el día
en que se registraron; si no coincide, se dice SIN preguntas (§4mt). 💵 «Guardar pide el saldo» (`997f2d6`): PUBLICADO 31/10 (`63745b8`, versión 2026-10-31-g; dueño: «Si publica lo de guardar»), §4oh.
📁 **Comprobantes con el estilo nuevo y el Excel con enlaces** (§4mu, PUBLICADO 26/10, `cfc901b`): «Ver foto» es un hyperlink de verdad
(`link` en la celda → `sheetLinks`, `XS_LINK`=28 al final de `STYLES_XML`, `textoOk` = sin triangulitos); la ventana: total + anillo, acciones en
tarjetas, bancos que filtran (`COMPS_VER`), buscador, miniaturas. ⚠️ Las pruebas leen `.cps-r`, el cliente en el PRIMER `<b>` de cada fila y `.cps-ok`.
🎬 **Videos para los nuevos** (§4mv, 26/10; PUBLICADOS `735c9f5`): cargar un pedido, cobrar el saldo pendiente y registrar una venta de tienda, en
`videos/`, 1920×1080. 🖥️ **Los vendedores trabajan en la COMPUTADORA: video o material para ellos = formato compu (16:9), NUNCA de celular** (el
dueño lo reclamó fuerte). Los enseña **Bloki** (`VIDEOS {pedido,pago,tienda}` + `verVideo(k)`; `vid:'…'` en la ayuda, 22 respuestas / 18 para un
vendedor; la oferta de una vez por aparato es solo la del pedido, `me_asis_video`, antes que el recorrido). Se rehacen con `herramientas/video_pedido/`
(`grabar.js … [pedido|pago|tienda|atc|rpt|repro]`, datos inventados, nada sale a la red, `?tema=espuma`) y se sube el `?v=` de `VIDEOS`. 🎬 **§4np (29/10, PUBLICADO `eb9114a`)**: ATC, RPT y cambiar el día, con su «▶️ Ver el video» en Bloki. ⚠️ La foto del recibo es obligatoria
también en efectivo, y el cliente recibe la confirmación del bot. ⚠️ Publicar con `format-patch` de los commits del cambio, nunca un diff contra `main`.
🔧 **Arreglado en §4mj (PUBLICADO `cd0c73d`, auditoría Codex/Astra)**: ⚠️ `fpVisible` mide con el paso DESTAPADO y `fpPintar` no hace nada con el
formulario en otra pestaña (medir escondido daba alto 0 y escondía los cuatro pasos para siempre); `fxPasosEstado` pide lo MISMO que `submitPedido`
(si Guardar pide algo nuevo, va también ahí); `.s3{min-width:0}`; en un Excel, `s` es SIEMPRE un índice de `cellXfs` (`cellXml` ignora otra cosa) y la
plata va `{v, t:'n', s:2}`. `tests/test_regresiones_128.js`.
🎨 **Cuatro arreglos visuales (§4mn, PUBLICADO 25/10, `f3db549`)**: la venta de tienda usa el ancho (`#view-form.active.venta-tienda`, selector ≥160 px); los tres
montos de arriba de Contabilidad van enteros (`lbMontoEntero`, sin «…»); los botones naranjas `.ah-go-a` con letra oscura `#2b1700`; las etiquetas
de la ficha de Administración a `.72rem` (en ≤420 px `clamp`, sin `min-width:0` en los botones). `tests/test_visual_4mn.js`.
🎨 **Lo que se veía mal en compu e iPad (§4mo, 25/10, PUBLICADO `0b87635`; capturas propias con la planilla real)**: el encabezado se achica al bajar
(`hdrScroll`/`hdrMedir`, `body.hdr-chico`; el alto escondido pasa a margen y ⚠️ se le suma el margen de arriba de lo que sigue, si no la página
salta 20 px). **`--hdr-h`** = lo que tapa el encabezado: todo lo pegajoso nuevo va con `top:calc(var(--hdr-h) + …)`, nunca con el alto medido a
mano; para llevar algo a la vista, `hdrAltoEn(dest)`. Administración en fichas: de un día pasado se ve SOLO lo sin ✅ y lo entregado va plegado
en `.af-pas` («▾ Ver todo», `ADM_PASADOS_VER`; buscando no se pliega). Ventas de Contabilidad con productos a la vista; campos de `.filters` a
44 px; «Herramientas» `.as-pes`; anillo PM con fondo en Halloween; «0 de 4 listos» se va si no entra (`@container`). `tests/test_estetica_4mo.js`.
🎨 **Segunda vuelta (§4mp, 25/10, PUBLICADO 26/10, `05852cd`)**: celular sin el margen doble (`.wrap` 8 px, `.card` 16/12); iPad parado con las seis pestañas en una
fila y el número de cada pestaña en la esquina (≥701); el **Plan de stock parte renglones y entra entero** (antes 1.929 px en 1.386: las columnas
«Pedir» quedaban afuera) — ⚠️ sus anchos mínimos solo con `min-width:821px` (debajo es en tarjetas); «De dónde sale lo vendido» con las dos
tablas alineadas (`table-layout:fixed`); la ficha con los botones de cada producto en la misma columna (`.fl-pls` 96 px). `tests/test_estetica_4mp.js`.

## ⏳ Cobranza: antigüedad de saldos (136), lo que va a entrar (143) y el estado de cuenta de cada mayorista (129) (§4pp, 13/11; dueño: «136, 143, 129, 133»; PUBLICADO 13/11, versión 2026-11-13-a, `828251f`)
Contabilidad → «📅 Cobranza» (`#cbz-btn` en Revisar, `#cbz-btn2` en el libro de arriba) → `cbzAbrir()`: la planilla que se mira (Ventas = el equipo,
Mayoristas = Eduardo) y TODO el historial, no el período de la pantalla. Solo mira, salvo «Pagó las tildadas».
- 🏭 **La antigüedad es SOLO de Mayoristas** (dueño, 13/11: *«¿la 136 sería con la 129? Solo los mayoristas se atrasan en pagar»*): en Ventas la
  ventana tiene solo «📈 Lo que va a entrar». Lo viejo del equipo (39 de 46 ventas, de julio-agosto) es casi seguro pago no anotado, no deuda.
- **📅 Antigüedad** (`cbzDatos().deuda`): lo ya entregado con saldo por días desde `fechaSalida` (0-7, 8-30, 31-60, +60, sin fecha). «Ya entregado» = fecha
  pasada, u hoy con ✅ (regla de siempre). Tramo tocable, cliente → su venta (`POR_COBRAR_VOLVER.origen='cbz'`, «← Volver a la cobranza» = `cbzVolver`).
- **📈 Lo que va a entrar** (`.viene`): saldo de lo no entregado por plazo (hoy sin ✅, 7, 14, más adelante, `entregaAConfirmar` aparte) + lo ya cobrado de esas.
- **🏭 Por cliente** (solo Mayoristas, `cbzMayDatos`): `cbzMayCliente` junta Multicenter (`stockEsMulticenter`), Tienda Amiga, ROHO, Copacaba (también «Juan
  Carlos Arce») y Luis Franco; los demás por nombre sin tildes. Casillas + «💵 Pagó las N tildadas» (`cbzPagoRegistrar`): banco (QR = transferencia), fecha,
  N° y comprobante OBLIGATORIOS como «Registrar pago»; un renglón por OC por su saldo entero con `aplicarCobros`, de a una, revisando el saldo antes (la
  pagada mientras tanto se saltea). Excel y texto del estado de cuenta (`cbzCliExcel`/`cbzCliCopiar`).
- 🔎 **Revisión de Fable (13/11, alto)**: totales y escritura de pagos OK; arreglados: «Asignar los N» del GPS asigna solo los `data-ids` que el cartel
  mostró; venta SIN MONTO de Eduardo = `'sinm'` aparte («⚠️ N OC sin monto anotado», no tildable, «SIN MONTO» en el Excel; 14 en la copia del 12/11, 9 de
  Multicenter); «Pagó las tildadas» anota todo en memoria y espera con `Promise.all` (un guardado colgado no traba el botón); lo tipeado mientras sube el
  comprobante se recuerda; «N clientes» de Mayoristas por `cbzMayCliente`; Luis Franco antes que Arce y «MULTI CENTER»/«TIENDAAMIGA»; efectivo con el chofer
  (`ctaChoferSugerido`); venta de tienda y ✅ adelantado = deuda; GPS respeta un chofer puesto a mano y avisa la ubicación aproximada.
- ⏳ **El plazo de pago de cada mayorista** (§4pt, 13/11, dueño, consultado con gerencia y corregido: *«Tienda Amiga es 120 días, ROHO y Multicenter 60»*,
  Copacaba 15, Luis Franco 15; CAMSA, Karina Torrico, Electrocenter y los demás *«al entregar»*; PUBLICADO 13/11, versión 2026-11-13-b): `CBZ_PLAZOS` (por el nombre de
  `cbzMayCliente`; uno que no está = al entregar, plazo 0). 🏠 Una entrega a domicilio de Multicenter cargada con el nombre de SU cliente va a Multicenter
  (dueño: *«son de Multicenter»*): la nota o «Facturar a» dicen Multicenter, o el nombre está en `CBZ_MAY_ALIAS` (la Sra. Villarreal). En Mayoristas cada deuda
  lleva `plazo`, `vence` (entrega agendada o día de la venta de tienda + plazo) y `venc` (días de atraso; ≤0 = no venció) con `cbzConPlazo`, y la antigüedad va
  por el VENCIMIENTO (`CBZ_TRAMOS_MAY`: por vencer / vencido 1-30 / 31-60 / +60 / sin fecha; `cbzTramos()`). Arriba «Vencido (pasó su plazo)» y «Por vencer»;
  cada fila «a N días · vencida hace N d»; la ficha de cada cliente con «Paga a N días», Vencido / Por vencer / próximo vencimiento, «Las vencidas»; copia y
  Excel con PLAZO / VENCE / DÍAS VENCIDA al FINAL. En Ventas (el equipo) nada cambia. Un plazo nuevo va en `CBZ_PLAZOS` y nada más.
- ⚠️ Saldo = `contaFaltaCobrar`; nada se calcula aparte. Un cliente mayorista nuevo con varios nombres va en `cbzMayCliente`. `tests/test_cobranza.js` (52), `test_gps_camion` (25).

## 🔎 Lo que quedaba del informe de Codex/Astra del 25/10 (§4mk, PUBLICADO 25/10, `fd0d889`)
El dueño: Grupo 1 *«Sí, todo»*, el efectivo *«igual que el Cuadre del mes»*, el almacén vacío *«saltarlo con un aviso»*, Comprobantes con «N° de pago».
- **Precios**: `mismoContenido` compara el renglón ENTERO (`prodHuellaComparar`): un reintento viejo ya no pisa una corrección de precios.
- **«💵 Efectivo en tu mano»** = recibido en efectivo en el MES − retirado en el mes (`cuadrePagos(pe, vend)`, `retirosDe(pe, vend)`).
- **Durables**: `guardarUbicacion`, `setEstado`, `setProdProduccion`, `setProdChk`, `toggleVerificado` → `guardarDurable`. La tilde de carga entra a la
  cola al tocarla (`REESCRITA_ESPERA` la frena en `flushPending` durante los 700 ms). Lo forzado que queda en la cola sale forzado (`me_forzar_cola`,
  por el texto exacto de esa copia). ⚠️ Un botón NUEVO que guarde un pedido va con `guardarDurable`.
- **Comprobantes**: «N° DE PAGO» y «FOTO» al final; el MONTO solo en la primera fila de cada pago. No mover las columnas de antes.
- **Recogidas de Moreno**: `g.rs[rid]={k, u:lo restado de verdad, q, c:lo de la recepción, ts}` y `stockRecogidasRepartir(S)` recuenta en orden de
  `ts`. ⚠️ No volver a restar con `max(0,…)` a secas: anular devolvía lo que no se había restado.
- **Existencias**: un bloque vacío del archivo de los tres se salta (`saltados`); dos códigos desconocidos con el mismo nombre crudo son dos
  productos (`colisiones`: la clave la conserva el que la tenía en el corte anterior).
- **Proyección**: un mes en 0 cuenta (`pryCurva`; un mes SIN ninguna venta del equipo va a `sinDatos`) y la 🧪 prueba usa solo los meses ANTERIORES
  (`pryPrueba`: `m<ym`). Con la planilla real cambió octubre: Sueña pasó de la curva al ritmo (equipo 1.077.486 → 1.067.634).
- **🗓️ `diaNegocio()`** = la fecha de Bolivia para la plata y la proyección (Contabilidad, Cuadre, retiros, «Tu día», Proyección). ⚠️ `todayStr()`
  sigue siendo el reloj de quien mira para todo lo demás (§4fu): no reemplazarlo en bloque.
- **⌨️ Teclado**: una ficha con `role="button"` sin `onkeydown` se abre con Enter/Espacio (handler global). `openModal` lleva el foco a la ventana
  (no a un campo), Tab da la vuelta adentro y `closeModal` lo devuelve (`MODAL_FOCO_ANTES`). `formEtiquetar` une cada campo del formulario con su
  etiqueta (también los renglones de `addProdRow`): un campo nuevo del formulario va con su `<label for>`. 320 px: `.af-cg` con `min(285px,100%)` y
  `#fx-busca` acotada a la pantalla.
- Dashboard de ventas (CRM-02/05/06/07/08): días en hora de Bolivia, `<=` el último segundo, sin «Fecha contrato» no publica, meta 0 = 0. ⚠️ Publicarlo
  dispara el workflow del panel.
- Pruebas: `test_flw1_precios`, `test_efectivo_tu_dia`, `test_marcas_durables`, `test_form_foco`, `test_comprobantes_pagos`, `test_recogidas_moreno`,
  `test_existencias_bordes`, `test_mixto_mover`, `test_proyeccion_auditoria`, `test_teclado_320` (+ `test_generar_integridad`, `test_panel_meta`).
- **§4ml (PUBLICADO 25/10, `003a095`)**: «Quién vendió qué» sin los pedidos internos; el centavo del flete; **`saldoACobrar(p)`** (0 para ATC/RPT) en chofer, Entregas,
  Envío, Hoja de ruta y Reporte —⚠️ un total nuevo de «por cobrar» del camión usa esa función—; la barra de pasos con cantidades válidas; deudas
  «sin fecha»/«fecha futura» (`deudaEdad`); «De dónde sale lo vendido» con centavos; la mediana de `precioTipico`. `tests/test_codex_f1b5.js`.
- **🪙 §4mm (PUBLICADO 25/10, `003a095`) el centavo cuenta**: toda comparación de plata va contra **0.005**, nunca 0.01 (los montos ya vienen en centavos, `r2`).
  ⚠️ Una comparación de plata NUEVA, igual. `tests/test_centavo_exacto.js`.

## 🗂️ La ficha de Administración para logística (§4lz, 23/10, PUBLICADA `d96cd4d`; el dueño eligió la «B»)
`showPedidoModal`: ancha (`fl-ficha`), arriba N° del día, cliente, 📥 Ingresó, 🚚 Entrega, camión; observaciones en amarillo grande; tres
columnas (dónde entregar / qué se carga y de dónde + Estado de stock con sus tres botones A LA VISTA / camión y entrega); venta, cobro y
facturación en «Más datos» (`<details>`). Las marcas de cada producto en «Cambiar de dónde sale…». **Prender «Listo para cargar» con
observaciones pregunta «¿Las leíste?»** (`obsAntesDeListo`: ficha y 📦 de la tabla; directo en Playwright salvo `OBS_PRUEBA`). ⚠️ No
volver a poner la plata a la vista ni a esconder los botones de stock (dueño). `tests/test_ficha_logistica.js` (14).
**Segunda vuelta (§4ma, 24/10, PUBLICADA `3165b85`)**: etiquetas de las observaciones (`fichaObsChips`), «lo retira el cliente» (`fichaRetira`: por la
dirección; «recoger el colchón viejo» NO), avisos (`fichaAvisos`), camión sugerido (= `nxSugDatos`), ◀ ▶ del día (`fichaVecinos`), HOY/MAÑANA
(`fichaDias`), la suma de precios en «Más datos» (`prodResumen(p,true)`). «Sin camión» con «🙈 Ocultar» (`me_sug_oculto`) y reparto por GRUPOS de
zona, parejo entre todos los que trabajan, zona por el mapa y mapita. ⚠️ El dueño quiere ideas de la FICHA, no de camiones. `test_ficha_mejoras`, `test_sug_reparto`.
**Compacta, una pantalla de PC (§4mb, 24/10, PUBLICADA `08c5073`)**: la nota leída (`fichaNota`: recibe, horario, cobrar, lo que no se lleva) y lo que no
coincide (`fichaContras`, ⛔) en «Antes de cargar» con etiquetas para tildar (`me_ficha_tilde`) y la nota plegada; «MODIFICADO… DESPUÉS de que lo viste»
(`me_ficha_vista`) y cambios por renglón; «🧭 Qué hacer» en una línea; los botones de dónde sale A LA VISTA en cada producto (`prodBtnsHtml(…,true)`:
«✔ PTF»); lo de tienda SOLO en la línea de los bultos; Dónde + Camión a la derecha; la tira del stock abajo (sin «Qué quiere decir cada botón»).
⚠️ No volver a esconder los botones de los productos ni a repetir lo de tienda. `tests/test_ficha_nota.js`.
✂️ **«Ya se entregó en tienda» con medida y cantidad** (§4pd, 09/11, PUBLICADO 09/11, versión 2026-11-09-b, `bbd2d4d`; dueño: *«marca LOS 2 COLCHONES ENTREGADOS si la nota dice claramente 1 y INDICA LA
MEDIDA»*): `fichaNoLlevar` (desde `fichaNota`) lee por renglón y viñeta (el encabezado «ENTREGADOS EN TIENDA:» vale para las viñetas), no corta en el
«.» de «2.5», filtra por la MEDIDA (`flNlMedida`) y la CANTIDAD (menos que lo del pedido y sin un renglón justo → `N.noLlevarDuda` en «⛔», sin tachar),
y «LAS ALMOHADAS» = la familia entera salvo «DE/PARA COLCHON» u otro producto de la lista (`flNlQual`). El renglón dice el motivo (`N.noLlevarPor`).
⚠️ Probar un cambio acá contra las notas reales (copia local) antes de publicar: el 09/11 la primera versión tachaba el colchón por «PROTECTOR DE
COLCHON». `tests/test_ficha_no_llevar.js` (24).
↩️ **«Lo demás / el resto ya se entregó»** (§4pi, 10/11, ficha del 11-097; PUBLICADO 10/11, versión 2026-11-10-c): «ENTREGAR SOLO EL COLCHON-LO DEMAS SE ENTREGO
EN TIENDA» tachaba el colchón. Ahora lo nombrado justo antes es lo que SÍ se lleva y se tacha lo otro (`FL_NL_RESTO`, `resto()`/`nombrados()` en
`fichaNoLlevar`); sin decir qué se lleva, no tacha y avisa en «⛔». Contra las 1.108 notas reales del 09/11 no cambia ninguna otra.
🏪 **En una REPOSICIÓN (RPT) las BOLSAS sí viajan; protectores y sábanas no** (§4pi, 10/11, dueño: *«en RPT, si piden a fábrica bolsas, sí deben
llevar; protectores y sábanas no»*; PUBLICADO 10/11, versión 2026-11-10-c): **`deTiendaNoViaja(p, x)`** = `esProdDeTienda(x)` salvo `esEmpaqueDeRpt` (`PROD_EMPAQUE` en una RPT).
La usan la ficha (renglones, bultos, «Qué hacer», `fichaLugarHtml(x, p)`), la ficha rápida y su color, «Lo del día, por lugar», `rutaSalida` y el
viaje de Mis pedidos. ⚠️ Una vista NUEVA de «qué se carga» usa esa; las cuentas del STOCK siguen con `esProdDeTienda` (las bolsas nunca son stock de
fábrica). `tests/test_rpt_tienda_viaja.js` (9).
**🕐 + ✨ (§4mc, 24/10, PUBLICADA `1816a4a`)**: la etiqueta de la hora sale de `fichaNota` (UNA lectura: «de 11 a 12», «a las 12:00», «después del medio día»…);
cada producto dice «Stock para este pedido: …» con «💡 Marcar…» y «✨ Marcar los N como dice el stock» (`stockAsignar` + `revStkMarcarLinea`, la misma
de «Aplicar»; lo marcado a mano no se toca); `fichaAcomodar` pone Dónde y Camión lado a lado en un pedido corto; la nota sin nada para tildar va
en una línea. `tests/test_ficha_auto.js`.

## 🃏 Administración en fichas + 🤖 pestaña Bot (§4md, 24/10, PUBLICADA `3b4327b` + `6992638`; dueño: *«la tabla es la vista resumen… abrir la ficha para editar»*)
- `admVista()` = 'fichas' (por compu, `me_adm_vista`); **en Playwright sigue la TABLA salvo `window.ADM_FICHAS_PRUEBA`** (las pruebas de siempre la leen).
  `admFichasPintar`/`admFichaHtml`: por día y turno; N° del día con fondo; 🌅/🌆 a la DERECHA de «OC · vendedora»; botones Entregó · WhatsApp ·
  Editar · Reprog. · A tarde/A mañana (`admTurnoPuede`/`admTurnoCambiar` → `cambiarTurno`) · Borrar; 📍 abre el mapa; **sin «Cobrar»** (ni el saldo ni la etiqueta 💵 de la nota).
- **Arriba a la derecha solo lo que los productos no dicen** (Entregado, Modificado/Cambió la fecha, Salió, ✅ Listo). ⚠️ No repetir el stock ahí.
- **Color de la ficha (`admFichaColor`)**: 🟢 listo · 🔴 le falta algo (sin stock/sin revisar/producción/ir a buscar) · 🩷 ATC · 🟤 RPT café. Nada
  más (sin amarillo, violeta, naranja de ficha entera). 50×70 y medida especial se marcan en la medida del producto.
- 🛍️ **Lo de tienda (`esProdDeTienda`) no cuenta ni se muestra en la ficha rápida ni en «Lo del día, por lugar»**, aunque lo marquen «recoger de
  tienda» (dueño: lo entregan en la tienda). Un colchón con «🏬 Tienda X» sí (rojo).
- **Pestaña «🤖 Bot»** (`#tab-bot`/`#view-bot`, `botVe()`, `botTabPintar`): las respuestas al bot salieron de Administración. Solo con la clave de
  ESA visita o eligiendo Logística, Administración o Eduardo (`f555b4a`); ⚠️ NO con `me_adm_dev` (queda para siempre). `test_saldo_almacen`
  cuenta `tab-bot` entre las pestañas. `tests/test_adm_fichas.js` (13), `tests/test_bot_tab.js` (9). Bitácora §4md.
- **🎧 Botón «ATC» en los filtros** (19/11, dueño: *«¿y acá dónde filtro por ATC?»* → *«sí, agregalo»*): `{k:'atc'}` en `QUICK_DEFS`, al lado de
  «🏪 Reposiciones»; deja solo las ATC del período (viven en el día de su viaje: recojo o devolución) y parpadea con `recogerFabPendientes()`
  (las que hay que ir a buscar a la fábrica y nadie tildó «✓ Recogido»: el mismo aviso de la ficha del chofer y la Lista de carga). Solo filtra.
  `tests/test_chip_atc.js` (10; 8 rojas contra el panel de antes). Desde el 19/11 también cuenta los recojos sin marcar («🔴 N por marcar»).
- **🎧 La ATC en Administración** (19/11, dueño con la maqueta https://claude.ai/artifact/1ZwMvsN7WrAPxJymvEQV5L: *«ahorita está marcando
  entregado cuando se recoge»*, *«al momento de marcar RECOGIDO debe salir el botón para programar devolución»*, *«que no se marquen solas…
  logística debe marcar recogido»*, *«con el GPS sí, cuando ya se programa la devolución»*): `atcViaje(p)` = 'rec' | 'dev' | ''. La ficha grande
  y la chica dicen «🎧 Recojo» / «🔁 Devolución», el ✅ se llama «Recogido» / «Devuelto» (`entMarcaNombre`), recuadro `atcFichaBoxHtml` (4 pasos +
  el botón que toca), `atcCargaHtml` en vez de los botones de stock, `atcChicaLinea` en la chica. ✋ **Desde `ATC_RECOJO_A_MANO_DESDE` (20/11) el
  recojo NO se da por hecho porque pasó el día** (`atcFueRecogida`): lo marca logística, y `atcTrasRecoger` abre `abrirProgramarDevAtc(id,
  {trasRecoger})` con «Más tarde» (`pdevMasTarde`). `cierreEntGps` no propone el recojo (la devolución sí). Los recojos de antes del 20/11 siguen
  con la regla vieja (§4bs). 🚚 En «Salió el camión» el recojo NO viene tildado (`salioRecojoAMano`; 21/11, Fable) y lo recogido ofrece «🔁 Programar devolución» en el resultado (`atcRecogidosHtml`, también en el cierre; `tests/test_logistica_fable_21.js`). 📅 **El vendedor agenda el recojo de una ATC solo lunes o martes** (`ATC_DIAS_RECOJO`, `atcDiaMal` en `submitPedido`;
  con la clave de Administración pregunta; la devolución no se mira). 🔒 **ATC NUEVAS desde el 14/12** (dueño: *«bloquea las ATC… lunes o martes de enero 2027 en adelante»* → solo lunes/martes desde
  el 04/01/2027, con la clave pregunta, recojo Y devolución, no las ya cargadas): `submitPedido` le pone `atc.dr=1` al crearla; `atcReglaNueva`,
  `atcDiaOk`, `ATC_DIAS_DESDE`; el formulario (`atcDiaMal`) y `atcFechaFrena` en programar/cambiar devolución, 📅 Reprogramar, «No salió ·
  reprogramar» y «Mover» del bot. Cambiar solo el turno no frena. `test_atc_admin` §10. En Playwright: `ATC_RECOGER_PRUEBA`, `ATC_DIA_PRUEBA`. `tests/test_atc_admin.js` (35).

## 🔎 La auditoría de Astra (27/10) y la revalidación de Codex (28/10) (§4nl, 28/10, PUBLICADO `bb9fa20`; batería 279 suites · 8.945 · 0 mal)
- **El `ts` de una venta de tienda es su DÍA** (§4nm): `mismoContenido` lo compara como número (R-01; si no, un `conflicto` de fecha pasaba por «ok
  tardío» y decía «Cambios guardados ✓»). ⚠️ Un campo que la persona pueda cambiar NO va en `salta`.
- **Deshacer**: después de un `conflicto` no hay «Deshacer» (`deshSiRechaza`); sobre una versión más nueva devuelve solo lo que cambió la entrega.
  **Borrar** deja la intención en `me_borrar_pend` (`borrarPendRetomar` relee y compara); si el aparato no puede guardarla, se borra YA y se dice (A09).
- **Pases entre tiendas**: el id nace al armarlo (`me_tst_pase_pend`) y sin poder guardarlo NO se manda (A02, la regla de §4hh). «Ya está en el
  conteo» = **`tstAdentroDelConteo(base, f, h)`** (día Y hora), la misma en `tstCalcular` y `tstJuntar` (A05).
- A03/A04 (salida por `x.eF`, hora del conteo), A06-A08 («Tu mes» con `pryCargadaAl` y `diaNegocio`), A10/A11 (nota de Eduardo entera; lo recibido
  deja «En producción»), A12/A13 (ficha al costado, Ctrl+K). A14 (barra de 60,72 px en Chrome/Windows) no se puede medir acá.
- Pruebas: `test_r01_fecha_conflicto` (la página contra el `.gs` real), `test_astra_{deshacer,pases,tstfecha,mis,nota,produccion,ficha_costado,buscador}`.

## 📥✅💾 Servidor `2026-10-29-a` → `2026-10-29-b`: avisos a logística, respaldo diario y lecturas más livianas (§4no + §4nq, 29/10; el dueño eligió la «2» y la «4» y pegó el pedido de la 29-b; **29-b IMPLEMENTADA 29/10 ~13:00 por el dueño**, enlace fijo `38864f6…`, 5.085 líneas; **página PUBLICADA 29/10, `eb9114a`**)
- Por WhatsApp a **`WA_AVISOS`** (opcional) o, si no, a `WA_PEDIR_HOY`; solo días hábiles, una vez por día: **10:00 `logistica_excel_falta`** si falta el
  Excel de HOY de algún almacén (`waExcelFaltan_`: PTF de `STOCK.c` + los de `STOCK.g` con Excel en los últimos 7 días, nombre corto `waAlmCorto_`) y
  **19:00 (sábado 13:30) `logistica_cierre_falta`** si quedan entregas de hoy sin ✅ (`waCierreFaltan_` = `waEsEntrega_` de hoy). Se arma con la planilla
  de ese momento: lo ya hecho no sale. Plantillas en `WA_PLANTILLAS` (`crearPlantillasWhatsApp`). Solo avisa.
- `instalarDisparadores` prende **`backupDiario`** (2 a 3 am, 30 copias en «Backups Pedidos MultiEspumas»); `probarAntesDeImplementar` §15 lo mira.
- ⚠️ Un aviso nuevo de logística va en `WA_TIPOS` + `WA_PLANTILLAS` (mismos datos) + `waArmar_` (recalcular con la planilla de ahora). `tests/test_wa_avisos_log.js` (50).
  Volver atrás: ✏️ a la versión anotada Y pegar la 27-a de `2aa4fde7edb8fd8d12345b0a9ea67c6eb001557e` (4.861 líneas).
  ⚠️ `logistica_pedir_hoy` quedó en categoría MARKETING (Meta la recategorizó): `crearPlantillasWhatsApp` la da ❌ «UTILITY no coincide»; sigue
  saliendo. En la próxima versión del `.gs`, leer ese error como «ya existía · categoría MARKETING».
- **📸 29-b (§4nq)**: el repaso de Kommo lee la planilla UNA vez (`kSnapshot_`: `cargados` = fila `kommo-<lead>` o marca `klead`; `borr` = la primera
  fila del borrador) y adentro del candado relee con `kSnapshot_(sh,false)` (ahí sigue la garantía de no duplicar); ids repetidos se sacan; KOMMO_DESCARTADOS
  una vez. `leadYaCargado_` = `kSnapshot_`. El aviso de Meta lee solo las últimas **`WA_HOOK_FILAS`=1500** filas de «Bot WhatsApp» (`waHookPedidoDe_` con
  `desde`). `probarSnapshotKommo()` (solo lee, antes de `borradorDeLead_`) compara la regla nueva con la de antes sobre la planilla real.
  ⚠️ Un lugar NUEVO que pregunte «¿este lead ya está?» usa `kSnapshot_`, no otra lectura propia. `test_hook` §10, `test_wa_bot` §16.

## 👤📍🗂️🧽 Del muestrario 24-33: ficha del cliente, zona sola, tablas a tu gusto y prolijidad (§4nr, 29/10; PUBLICADO 29/10 ~19:00 de Bolivia, `80f7e73`)
Dueño: *«28 me gusta 29 tb 30 tb 33 tb. Ármalo y mostrame cómo quedaría con los datos reales»* (página con capturas y clientes inventados:
https://claude.ai/artifact/Vzr6KUyYnn3LGjQ7w99uFd). La 24, 25 y 26 se le explicaron de nuevo: espera que diga si las quiere.
- **👤 Ficha del cliente** (`clf*`): el nombre se toca (`clfNombre`, `.clf-lk`) en Administración, Contabilidad y Mis pedidos; mismo cliente =
  `cliCelClave` + el mismo nombre sin celular (sin RPT ni `cliEsInterno`); cuentas de siempre; cada compra abre su pedido con «← Volver a la ficha»
  (`CLF_VOLVER`). ⚠️ Un lugar nuevo que muestre el nombre del cliente en una lista usa `clfNombre(p, txt, origen)`. `CLF_PRUEBA`. `tests/test_ficha_cliente.js`.
- **📍 Zona sola** (`zonaCercaDe`, `zonaDePlaza`): al pegar el enlace con «Zona» vacía, la de ≥2 pedidos a ≤400 m, o hacia dónde queda de la plaza
  (la plaza la agregué yo: con la planilla real acierta 294 de 507 contra 191; dicho al dueño). Nunca pisa lo escrito. `ZONA_PRUEBA`. `tests/test_zona_sola.js`.
- **🗂️ Tablas a tu gusto** (`tbl*`): «☰ Columnas» y ordenar por título en Contabilidad → Ventas (`CTA_SORT`) y la tabla de Administración (`SORT_KEY`),
  guardado en `me_tbl_conta`/`me_tbl_admin`; esconder es un `<style>` con `nth-child`. ⚠️ Una columna NUEVA en esas tablas va en `TBL_DEF[...].cols`.
  `TBL_PRUEBA`. `tests/test_tablas_gusto.js`.
- **🧽 Prolijidad** (CSS al final del último `<style>`): `--r-lg` 16, `--sh-card` una sola sombra, filtros y pestañas internas como `.adm-filtros`,
  chips 32 px/.76rem, botones chicos .76rem. El formulario de un pedido no cambió. Los nombres en minúscula NO (se le preguntó).

## 🖥️🔔 El panel como programa y los avisos de Windows (§4ns, 29/10; dueño: «ok todas menos la 24»; PUBLICADO 29/10 ~19:00 de Bolivia, `80f7e73`, con §4nr)
Archivo APARTE `escritorio.js` (`defer`, subir su `?v=` al cambiarlo, `node --check`) + `sw.js` (subir `VERSION`) + `manifest.webmanifest` + `iconos/`.
- 📲 Instalar: el service worker es SOLO de `pedidos.html` y NO guarda el panel (va siempre a internet; sin internet, un cartel). ⚠️ No hacerle
  guardar páginas: una copia vieja del panel es justo lo que §4fz-b/§4hs cuidan («la página vieja»).
- 🔔 Avisos (`Notification`): respuesta al bot, aviso de Contabilidad, venta de Kommo, Excel de hoy (logística), anuncio; por compu
  (`me_esc_tipos`), lo visto en `me_esc_vistos`; lo que ya había al abrir/prender/cambiar de vendedora no avisa. Escondido, lee cada 3 min solo
  con avisos prendidos. ⚠️ Un aviso NUEVO va en `TIPOS` y en `pendientes()` con una clave estable por cosa. `ESC_PRUEBA`. `tests/test_escritorio.js`.
- **§4ns-b (revisión de Fable)**: con el panel cerrado el aviso lo abre en lo que nombra (`pedidos.html#esc=<tipo>&id=<id>`, `destinoDeHash` lo
  borra de la dirección); lo pendiente se renueva en `me_esc_vistos` (no vuelve a avisar a los 10 días); `permMirar` (permiso cambiado desde el
  candado); tope de 60 s a la lectura escondida; el día es `diaNegocio()`; en la esquina, el último mensaje de cada cliente (`tag` por cliente).
  ⚠️ `refrescarEstado` NO mira `document.hidden` (solo `autoRefrescar`): si eso cambia, la lectura escondida de los avisos deja de leer.
- **§4ns-c (segunda revisión)**: `waRespTraer` devuelve su promesa y la lectura escondida espera las dos (`Promise.all`); el aviso del anuncio
  abre el globo de Bloki; `sw.js` pide la página con `cache:'no-cache'` (si `new Request` falla, la de siempre; probado en Chromium).
- **§4nt (30/10, captura del dueño desde el iPhone; PUBLICADO `d874624`)**: «📲 Instalar» SIEMPRE mientras no esté instalado (`yaInstalado`, `me_esc_inst`): con
  `beforeinstallprompt`, un clic; sin él (iPhone/iPad nunca lo tienen), la guía `guiaHtml` (`escGuia`, tres pasos con dibujo según `aparato()`).
  ⚠️ `.esc-banner[hidden]{display:none!important}`: sin eso el cartel escondido era un recuadro vacío (en el iPhone y con los avisos prendidos).
- **🔄 «Hay una versión nueva del panel»** (§4nx, 30/10, PUBLICADO `f62e8d7`): una ventana abierta mira `panel-version.json` (a los 20 s, cada 5 min y al volver);
  si `v` > `PANEL_V` sale `#ver-nueva` con «Recargar» (`verRecargar`: pregunta con un pedido a medio escribir; va a `?nv=` y lo saca al abrir). Nunca
  recarga sola. ⚠️ **Al publicar pedidos.html, subir `PANEL_V` y `panel-version.json` JUNTOS** (`tests/test_version_nueva.js` §1). `VER_PRUEBA`.
- **🪟🍃🖱️ Sin barra, el ícono de las hojas y los atajos** (§4ny, 30/10, dueño: «B, 2 y atajos sí»; PUBLICADO 30/10 ~11:44 de Bolivia, `818db82`): manifest con `display_override`
  window-controls-overlay, nombre «MultiEspumas», íconos `iconos/hojas-*`, `shortcuts` (`#ir=form|mis|conta|admin`) y `focus-existing`; el color
  de la barra sale del tema (`BARRA` en el script del `<head>` → `meta theme-color`). Sin barra, `wcoMedir` pone `html.wco` + `--wco-h/l/r/bg`:
  el encabezado se arrastra y se corre (≥1100 px) o baja (más angosto), y **cada ventana a pantalla completa lleva la franja de arriba**.
  ⚠️ Una ventana NUEVA a pantalla completa va con `class="adm-ov"` o en esa lista del CSS (`tests/test_sin_barra.js` §5c falla si falta).
  Los atajos y el título «Pedidos» viven en `escritorio.js` (subir su `?v=`).
- **📱 El iPad instalado: la franja de la hora** (§4nz, 30/10, captura del dueño: *«se ve raro arriba y transparente»*; PUBLICADO `ccba5ca`): `viewport-fit=cover` +
  `black-translucent`; `--sa-t` = `env(safe-area-inset-top)` y el encabezado lleva `padding-top:var(--sa-t)` (su color tapa la franja; `--hdr-h`
  la cuenta). Con franja, `wcoMedir` pone `html.sa-top` y cada ventana a pantalla completa lleva la franja del tema: la MISMA lista de `html.wco`
  menos `#pap-overlay` (su `.pap-cab` ya la suma). ⚠️ Una ventana NUEVA a pantalla completa va en las DOS listas. Toast, Deshacer y Bloki suben
  `env(safe-area-inset-bottom)`. `tests/test_ipad_franja.js` (simula la franja con `--sa-t`).
- **🌙 El fondo de la noche** (§4ob, 30/10; dueño: *«se ve muy blanco el panel»* y *«que se integre con lo de arriba»* → eligió la «B»; PUBLICADO
  `05d1cc1`, SOLO octubre): `body::before` fijo detrás de todo (z −1, sin clics, sin animación; el `body` transparente) con la franja de colores del
  encabezado que baja a la noche + murciélagos/calabacitas/telaraña; pestañas de la compu oscuras con borde del mes; pie en letra clara (lo único
  directo sobre el fondo). ⚠️ Un elemento NUEVO directo sobre el fondo de la página necesita su color claro con este tema. **Noviembre (Todos Santos:
  cempasúchil, velitas, borde dorado) PUBLICADO el 31/10 (§4od, 31/10 ~10:52 de Bolivia, `7b2cfce`, versión 2026-10-31-b).** `tests/test_fondo_noche.js`.
- **🪟🔍 Vidrio oscuro y el panel agrandado** (§4oc, 31/10; dueño: «Vidrio oscuro y el agrandado» → «Publica»; PUBLICADO 30/10 23:20 de Bolivia, `4c6c5b2`,
  versión 2026-10-31-a; el vidrio de noviembre, `8ec441b`, PUBLICADO con el fondo de Todos Santos el 31/10, §4od): con el fondo de la noche, la tarjeta grande de Mis pedidos, Contabilidad, Administración, ATC, Bot y Chofer es de vidrio oscuro y lo
  directo sobre ella va en letra clara (⚠️ un texto NUEVO directo sobre la tarjeta grande, igual). Desde 1.800 px de ancho `body{zoom:1.25}` (`--vz`).
  ⚠️ **Toda medida `vh`/`vw` va `calc(N / var(--vz,1))`** (también en los `style="…"` del JS): con `zoom` se agrandan y las ventanas salían de la
  pantalla. ⚠️ **`getBoundingClientRect()`/`clientX`/`innerWidth` son px de PANTALLA; `style.left/top/width` adentro del `body`, `offsetHeight` y
  `clientWidth`, px del PANEL: se pasa con `zoomPag()`.** Un PDF con html2canvas lleva `onclone:sinAgrandarCopia`. `tests/test_vidrio_agrandar.js`.
- **⚡ Velocidad 84-90** (§4oa, 30/10; revisada dos veces por otra IA; PUBLICADA el 31/10, §4od, 31/10 ~10:52 de Bolivia, `7b2cfce`, versión 2026-10-31-b; la 90 publica achicado desde el 31/10 12:35 de Bolivia: el dueño puso Pages en «GitHub Actions», §4of): copia del aparato con tope (`mirrorRecortar`, `lsPoner`:
  sin lugar, primero se va la copia, nunca la cola), lectura sin cambios liviana (`_igual`, `STATE_GEN`/`AUTO_PINTADO_GEN`), Contabilidad y Mis
  pedidos de a partes (`trozosHtml`, `TROZOS_N`; en Playwright todo de una salvo `TROZOS_PRUEBA`) y publicar `pedidos.html` achicado
  (`herramientas/achicar_panel.js` + `publicar-pages.yml`: solo con Pages en «GitHub Actions»; esbuild pasa `PANEL_V='…'` a `"…"`).
  ⚠️ Todo camino que cambie `STATE` termina en `saveMirror()` sin argumento (si no, «sin cambios» puede no repintar). `test_velocidad_4oa`, `test_achicar`.
- **📅 Administración abre en «Hoy»** (§4od, 31/10; dueño: *«entra por defecto en "todas"… ralentiza y satura»*; PUBLICADO 31/10 ~10:52 de Bolivia, `7b2cfce`, versión 2026-10-31-b): `QUICK_FILTER='hoy'`
  (`ADM_HOY_DEF`); el período sigue en «Mes» (§4cj). Sin chip elegido, buscar mira todo y al borrar vuelve a Hoy; Hoy vacío ofrece el próximo día y
  «Ver todos» (`admVacioPintar`). ⚠️ Un camino NUEVO que ponga `QUICK_FILTER` a mano lleva `ADM_HOY_DEF=false`, y uno que cambie el período, el día, el mes o escriba la
  búsqueda llama a `admHoySoltar()` (revisión de Fable, §4of: con «Hoy» de entrada, el calendario «ver ese día» mostraba hoy). En Playwright «Todos» salvo
  `ADM_HOY_PRUEBA`. `tests/test_adm_hoy.js`.
- **💵 El precio de venta es obligatorio** (§4oe, 31/10; dueño: *«que al cargar una venta los vendedores coloquen sí o sí precio de venta del producto»*;
  PUBLICADO 31/10, `404215d`, versión 2026-10-31-c): en una venta (OC, también de tienda) cada producto con «Precio c/u» > 0 para guardar
  (`precioObligatorio`/`preciosFaltan`); no en ATC/RPT, Eduardo, ROHO ni internos. Pedido viejo sin precio (`data-sin-precio` + `data-orig`): la
  vendedora lo pone; con la clave, `confirm`. ⚠️ `fxPasosEstado` y «Para guardar» piden lo mismo. En Playwright solo con `PRECIO_PRUEBA`.
  Dueño (31/10): un regalo NO va en 0 y a Eduardo no se le pide («ellos cuadran los montos de los productos»), y una venta VIEJA sin precio
  también lo pide al guardarla (*«que ponga el precio, déjalo así»*, tras la revisión de Fable): no cambiarlo sin que lo pida.
  `tests/test_precio_obligatorio.js`.

## 🗓️ El botón «Semana» de Administración: el stock de los productos de los próximos 5 días hábiles (§4my, 27/10, PUBLICADO `dce5fcc`)
Dueño: *«¿por qué decís camión? Lo que nos interesa es ver a futuro si se pidió o llegó el producto… recordarle a logística: tenés este pedido
el jueves y aún no marcás el stock… producción tarda hasta 4 días»*. ⚠️ Nada de camiones, carga ni cupos en este botón.
Chip `semana` (`todo:true`). Días = `semanaDias()`: HOY y los hábiles siguientes hasta 5 (`diaHabil`). Cada PRODUCTO (`semanaLinea`): ⬜ `rev` ·
🔴 `nohay` (✗ sin pedir) · 🏭 `prod` · ⚠️ `tarde` (`semanaLlega` = `saldoSaleDeFabrica(prodF)`: se entrega desde después de la fecha o ya
debía haber salido) · ✔ `listo` (hay, Banzer, llegó, Moreno/tienda). Sin tienda, ATC ni entregados. Parpadea (`qchip-alerta`, «🔴 N por revisar»)
con ⬜/🔴; al tocarlo arranca en «Lo que falta» (`semanaArrancar`), `#adm-semana` (`semanaPintar`) con la lista de productos por día, el filtro
«🔥 Pedir hoy» (`urge`) y «🤖 Revisión automática». «Para hacer»: `semana` (rojo) y `semana-t` (ámbar). Solo mira. `tests/test_semana.js` (41).
⚠️ **Los plazos son los del cuadrito, nunca «4 días»** (dueño, 27/10: *«los plazos que ya tenemos definidos»*): `semanaPlazos()` = `diaArranque()`
→ `saldoSaleDeFabrica` → se entrega desde `sigDiaHabil` (E1; pedido en la próxima ocasión, E2). `SEMANA_PROD_DIAS` ya no existe.
📣 **Bloki le grita a Ernesto** (§4mz, PUBLICADO `d41ae21`): media hora antes del corte (16:00; sábado 11:30), SOLO en el aparato de LOGÍSTICA (`semanaGritoVe` = `quienRol()==='logistica'`; dueño, 31/10:
*«solo para logística y Ernesto… no para Eduardo»*: la clave, Administración y la compu de administración ya no; PUBLICADO `fdc777d`),
`anuncioGrito` con `semana:1` y lo ⬜/🔴 que se entrega antes de E2 (`semanaUrgentes`); cada 15 min mientras falte (`me_sem_grito`); abrir el panel
tarde grita en el primer tic. El anuncio va primero (`anuncioTic` = `anuncioTicAnuncio` + `semanaGritoTic`). Con el panel cerrado no grita nada.
`tests/test_semana_grito.js` (27).

## 🏬🎯🎄📲 Tiendas, metas, Navidad, Bloki por pestaña, «pedir hoy» y la seguridad del automático (§4na-§4ne, 27/10, PUBLICADO `2aa4fde`; servidor `2026-10-27-a` IMPLEMENTADO 27/10 ~10:40 por el dueño)
- **🏬 Stock de cada tienda** (§4na): Stock → «🏬 Stock de las tiendas» (`abrirTst`). Fila **`__tiendas_stock__`** (`TST_ID`, en `esFilaSistema`).
  Se cuenta el **último día hábil del mes** (`tstUltimoHabilMes`) con el Excel del sistema («EXISTENCIAS ALMACEN» del almacén de la tienda) o a
  mano; `tstCalcular` = contado + RPT que salieron − ventas de tienda − «🏬 Tienda» que salió ± pases (todo DESPUÉS del conteo); «🏬 Tienda» sin
  salir = apartado. Un almacén con otro nombre se elige en la vista previa y queda en `al` (`tstAlias`). Bloki avisa a logística el último día
  hábil desde las 15 y los 3 primeros días hábiles si falta el de cierre (`tstAviso`). ⚠️ SOLO MIRA: nada del stock de fábrica la lee. Sin
  `esProdDeTienda` (dueño: «otra cosa», sin decir qué; preguntarle). `tests/test_tiendas_stock.js` (47).
- **🎯 Metas por marca y mes** (§4nb): Proyección → «🎯 Metas» (con la contraseña). Fila **`__metas__`** (`META_ID`). Lo vendido = `pryVentas`
  (la proyección da igual con o sin metas). `tests/test_metas.js` (24).
- **🎄 Navidad** (§4nc): `tema-navidad` en diciembre (Bolivia), pedidos.html + panel_template.html; Bloki con gorro (`temaNavidad()`). También
  en el dashboard de **Sueña** (repo `MULTIESPUMAS-VISCARRA`, `5013a40`, su `tests/test_navidad.js`). `tests/test_navidad.js` (20).
- **🧽 Bloki** sigue la pestaña (desde §4ni, para TODOS, no solo con «Administración»): pedido y Mis pedidos → vendedor, Contabilidad → conta, Administración → logística (casco).
- **📲 «Pedir hoy» por WhatsApp** (`.gs` 27-a): media hora antes del corte (16:00; sábado 11:30), a la propiedad **`WA_PEDIR_HOY`** (Ernesto y
  Alba), plantilla **`logistica_pedir_hoy`** (5 datos). La regla es `semanaUrgentes` pasada al `.gs` (`waPh*`); ⚠️ si cambia `semanaLinea`,
  `semanaEntra`, `esProdDeTienda`, los `PROD_*` o los plazos, cambia el `.gs` también: **`tests/test_wa_pedir_hoy.js` (64) compara los dos**.
  Volver atrás del servidor: ✏️ a la versión anotada Y pegar la 26-b de `d41ae21b7198a0b4014e144d07ab8f38f706574f` (4.714 líneas).
  🚫 **APAGADO desde el `.gs` 2026-12-01-a** (dueño, 01/12: *«lo de pedir hoy eliminemosla, nadie le tira pelota»*): `WA_PH_ACTIVO=false` y no sale;
  la regla y la plantilla quedan (true lo prende). No volver a prenderlo sin que lo pida.
  🔁 En la misma 12-01-a (dueño: *«¿no deberían salir solas y ya no las de marketing viejas?»*): `cierre_del_dia_v4` y las «_v2» de reporte interno
  (cierre del mes, cómo va cada vendedor, alertas de leads) salen DE ENTRADA, con la vieja de respaldo si Meta no tiene la nueva; `WA_CD_V4=0` /
  `WA_UTIL_V2=0` (▶ `noUsar…UnaVez`) vuelven a las de antes. `test_wa_reenvio131` §3-4.
  🚌 **Por flota** (`.gs` 2026-12-02-a, dueño 02/12: *«el bot informa la dirección pero no que es por flota»*): con `flota` en los productos (`waFlota_` = `flotaDe`
  de la página), la confirmación y el recordatorio salen con `confirmacion_flota` / `recordatorio_flota` (8 datos, sin «el camión pasa»; `T.flota` en WA_TIPOS) y, si Meta
  no las tiene, la de siempre con «🚌 por flota…» en la dirección o los productos (`out.viejos`); Claude lo sabe (`iaPedidoTxt_`) y no se pide la ubicación (`waUbToca_`).
  `test_wa_bot` §30.
- **🏭 «En producción» automático sigue APAGADO**, con la Prioridad 0 lista: para prenderlo, `STOCK_AUTO_ACTIVO=true` y
  `STOCK_AUTO_DESDE='<ese día>'` (al lado de `STOCK_PV`, que pasa solo a 4); el `.gs` 27-a ya no deja que un formato de stock más viejo pise uno
  más nuevo (`stockPvGuardado_`). Poda solo por fecha, «Ya pedí» en `STOCK.ap` (un solo reparto), lo del camión que nadie vio salir no es
  producción (`existLoteSinCamion`). Lo decide el dueño con logística. `tests/test_auto_p0.js` (26).
- 🔑 **Token de Kommo renovado el 27/10** (el viejo vencía el 28/10): generado en la integración privada «Panel de pedidos» y pegado en el
  secreto `KOMMO_TOKEN` de GitHub y en la propiedad `KOMMO_TOKEN` del Apps Script. Cloudflare no se tocó (no usan las tareas de Seguimiento).

## ✨ Arriba de Administración: «Para hacer» + «Hoy» + fichas grandes (§4me, 24/10, PUBLICADA `07d522a`; dueño: *«parece noticiero de alertas… un mix de la B con la C»*)
- `#adm-hacer` ordena los avisos de siempre (rojo → ámbar → info, tres a la vista) con los números que cada cartel deja en **`ADM_AV`** al dibujarse;
  ⚠️ nada se cuenta aparte. Los carteles enteros siguen con sus ids en `#adm-avisos` («📄 Avisos completos»). Un cartel nuevo de Administración
  deja sus números en `ADM_AV` y entra en `admHacerDatos`.
- `#adm-hoy` (`admHoyDatos`: `cargaVivaDatos` de hoy, `camionSalio`, cupos): botones **📦 Pedidos · 🚚 Camiones y día** (cambian lo de abajo) **· 🏙️ Ciudad**.
- Fichas grandes `#adm-secs`: **📦 Stock y reposición** (abre; avisa si falta el Excel de hoy) · **📥 Importar ROHO** (abre) · **🧰 Herramientas** (vista).
  Vistas `.adm-sec[data-sec=ped|cam|her]`, por aparato `me_adm_sec`; `admRevelar` abre la vista de lo que Bloki señala. Herramientas = los mismos botones.
- Barra de filtros única (mes con ‹ ›, «🃏 Fichas | ☰ Tabla»); cada día y turno dice listos y cupos (sin la barrita verde).
- Se sale de Herramientas y de Camiones y día con «← Volver a los pedidos» o tocando la ficha de Herramientas otra vez (`20a686a`).
- ⚠️ En Playwright todo junto como antes salvo `window.ADM_TABS_PRUEBA`. `tests/test_adm_arriba.js` (25). Bitácora §4me.

## 🚛 Los camiones en Administración (§4hz, 08/10, PUBLICADA 12:36, `2a7c7bd`): lo que hay que respetar
El dueño, con la imagen que le hizo ChatGPT: *«que solo se vea en administración, no en la pestaña lista de carga, reemplazá
lo de Codex»*. La escena 3D de Codex (`7941fec`) se sacó entera, con sus archivos y su prueba.
- `#carga-viva` va arriba del 📅 calendario (`#adm-cal`, debajo de los camiones: dueño, 09/10) con su botón «🙈 Ocultar camiones» (`toggleCamionesAdm`, `LS_CAMIONES`, por
  compu; escondidos no se dibujan). Se pinta en `renderAdmin` y en `renderCargaSiActiva`. **🧹 El resumen de Administración YA NO
  EXISTE** (§4io, 09/10, dueño: *«al tenerlo ya en 3D y los focos de calor… eso ya no es útil para logística, quítalo»*): fichas,
  línea de cobros, consolidados, camión, rendición, «Ocupación de cupos» y «Concentración por zona», con su «Ocultar resumen». No
  volver a ponerlo. El feriado lo dice el calendario (`admCalFeriado`).
- **Las líneas de color van en el PISO** (§4ib, dueño: *«esas líneas quedaron encima del camión, no abajo… se ve raro»*): `huella` es
  el rectángulo del piso y `cuerpo` la silueta de cada camión, que se vuelve a dibujar ENCIMA (`img.cv-cuerpo` con `clip-path`
  sobre la misma imagen); las luces (`cv-faros-*`) van en un segundo `svg` arriba de todo.
- La imagen `carga-viva/escena.jpg` es FIJA y lo vivo va en coordenadas de la imagen (`CV_POS`, 1212×800). ⚠️ Los carteles tapan
  los textos que la imagen trae pintados: si se cambia la imagen, hay que volver a ubicarlos.
- **Los tildes son LOS MISMOS de la Lista de carga** (`cargaChkKey`/`setCargaChk`), y la agrupación por camión es UNA:
  `cargaAgrupar`, que usan la lista y `cargaVivaDatos`. No duplicar la cuenta.
- Tiene su propio Hoy/Mañana (`CV_DIA`). La Lista de carga NO lleva la tira, por pedido del dueño.
- **Tocar un cartel o un camión de la imagen cambia el panel de la derecha, nunca abre otra pantalla** (§4ic, 08/10, dueño: *«si le
  doy al camión de Banzer abre otra cosa, no el lateral, como el PTF»*): `CV_VISTA` = `''` (el camión elegido) / `'bz'` (lo que se
  carga en Banzer ese día, por camión, con los MISMOS tildes) / `'im'` (lo marcado «📥 recoger», por camión; sin tildes: se cambia
  en el pedido). `cvVer(v)`; «← Volver al camión»; los recortes `img.cv-cuerpo` se tocan dentro de su silueta. La Lista de carga
  se abre solo con «📋 Ver…» y «📦 Ver su carga».
- **Un camión sin pedidos dice por qué** (§4id: ningún pedido del día lo tiene asignado, cuántos esperan, botón a «Sin vehículo»),
  y **en «Sin vehículo» se asigna el camión ahí mismo** (§4ie, `cvAsignar` = `setVehiculo` sin reabrir fichas: vehículo + primer
  chofer). `c.stops` de `cargaVivaDatos` = los pedidos de cada camión.
- `tests/test_camiones_admin.js` (27). ⚠️ En una prueba de tildes, el doble de `apiList` tiene que devolver las filas del sistema.
- **🌅🌆 Mañana y tarde por separado** (§4la, 14/10, PUBLICADO `2bd1bf3`; dueño: *«¿solo muestra los AM?… sí, hazlo, separa mañana y tarde»*): `cargaChkKey(fecha,
  veh, prod, lugar, turno)` — lo de la TARDE lleva `|~PM` al final; la mañana y lo sin turno siguen con la clave de SIEMPRE (lo ya tildado
  no se pierde). `cargaVivaDatos` arma las líneas por turno (`l.t`), las fichas (`cv3dColsPintar`) ponen «🌅 Mañana»/«🌆 Tarde» con lo
  cargado de cada uno, y la Lista de carga separa con `cargaSeccionesHtml(o, fecha, k, t)` (cartel `.carga-turno` solo si hay tarde: un
  camión solo de la mañana se ve como siempre). `depCargado`, `cv3dPedidos` y `textoCargaChk` usan el turno del pedido (`normTurno`).
  ⚠️ Todo lo que lea un tilde de carga de un producto tiene que pasar el turno. `tests/test_carga_turnos.js` (16).
  📦 **La tilde recuerda cuántas unidades se tildaron** (21/11, revisión de Fable): al tildar se anota además `<clave>|#<unidades>`
  (`cargaChkPoner`, `cargaChkTotal` con las cuentas de `cargaVivaDatos`); si la línea tiene MÁS (entró otro pedido igual al mismo camión),
  `isCargaChk` dice que no y hay que volver a tildar. Sin cantidad (tildes de antes o de una página vieja) vale como siempre. `adelantoTildesAM`
  pasa a la mañana lo cargado + lo de ese pedido. ⚠️ Una tilde nueva de producto va por `setCargaChk`/`cargaChkPoner`, nunca `CARGA_CHK[k]=1`
  a mano. `tests/test_carga_cantidad.js` (12).
- **🚛 En 3D, por camión (§4jq, 10/10, PUBLICADA 16:21, `e497b11`; dueño: *«publica y veamos»*)**: con `CV_3D` (prendido salvo `me_cv3d`=0; APAGADO en Playwright)
  la imagen se reemplaza por la escena 3D (`cv3dConstruir`: camión en su andén con lo cargado, un montacargas por producto que falta,
  Sin vehículo, Banzer, Moreno) y el panel oscuro por **una ficha clara por camión** abajo (`cv3dColsPintar`, `#cv-cols`) con los
  MISMOS tildes. El dueño NO quiere el panel lateral ni el diseño oscuro con el 3D. ⚠️ Un solo dibujante three.js para esta escena y
  la fábrica de Eduardo: `depIniciar3D(box)` muda el lienzo (`depMudar`); no crear otro `WebGLRenderer`. `tests/test_camiones_3d.js`.
  **Montacargas = «Lo del día, por lugar» (§4jy, PUBLICADA 11/10 23:06, `91fa2fe`)**: un montacargas por producto por cargar (Banzer incluido), color de su columna (`cv3dLug`/`CV_LUGCOL`), fila hasta 24 y «⏳ ESPERAN» se toca (`cv3dEsperan`). `test_camiones_3d` §5c.
  **Sin camión espera en su lugar (12/10)**: lo de Banzer de los pedidos sin camión espera delante de Banzer y lo de Moreno delante de Moreno (`cv3dSinParte`, `cv3dEsperan(k, desde, lugar)`); en el andén «Sin camión» quedan PTF y lo que falta. Un camión asignado no cambia.
  **Tocar (§4jv, PUBLICADA 11/10 20:06, `258e672`)**: `depHitDe` hace ganar lo tocado sobre la caja invisible del andén (`dep.zona`); camión → `cv3dCamPanel`, Banzer/Moreno → `cv3dLugarPanel`, montacargas → `cv3dPedidos`: la ventana de Mis pedidos (`depPanel`).

## ✨ Las escenas del formulario de pedidos (§4if, 08/10, dueño: *«todas… quiero escenas wow»*; PUBLICADA 08/10 16:35, `19a2ec0`)
Lo demás del formulario queda igual: esto SOLO MIRA (no cambia cupos, fechas, saldo ni el guardado).
- `#fx-dias` (debajo de la fecha, 7 días con lo libre; tocar = `change` de `f-fecha`), `#fx-camion` (debajo del turno, lugares del
  turno con el «tuyo»), el dibujo del cuadrito (`fxEscenaSaldo` en `saldoCajaPintar`), `#fx-mes` (lo vendido en el mes por la
  vendedora, contra el mes pasado) y `fxGuardado(rec)` (la escena al guardar un pedido NUEVO, encima de la ventana de WhatsApp).
- Todo se repinta desde `renderCupoForm` (= `renderCupoFormBase` + `fxFormPintar`). Un cambio a los cupos se ve solo.
- ⚠️ En Playwright (`navigator.webdriver`) la escena de guardar NO sale salvo `window.FX_PRUEBA`: si no, tapa la ventana de
  WhatsApp de todas las pruebas. ⚠️ Animaciones: un solo `requestAnimationFrame` para muchos elementos (con 90 se trababa la
  página) y nada de `blur` animado a pantalla completa. `carga-viva/camion-recorte.png` = `camion.png` sin fondo.
- **🖥️ Pantalla ancha (§4ig, PUBLICADA 08/10 17:03, `cdc1fab`; desde 1120 px por §4ij, PUBLICADA 08/10 19:57, `63f9d68`: el iPad acostado mide 1180 y con 1300 no los veía; entre 1120 y 1299 los costados van fijos, 236 y 262 px)**: `#fx-izq` (agenda de 7 días por turno + el camión) y
  `#fx-der` (el pedido en vivo: productos con su estado, suma, «Para guardar», hoy y el mes) a los costados, `sticky`. «Para
  guardar» es solo una ayuda: las validaciones siguen en `submitPedido`. Más angosto no cambia nada.
- `tests/test_escenas_form.js` (23).
- **🧰 Más ayudas (§4ih, PUBLICADA 08/10 17:56, `e533511`)**: ¿pedido repetido? (`#fx-dup`, pregunta al guardar; **para Eduardo SOLO la nota de venta repetida**, en toda la planilla, `fxDupNotaBuscar`, §4ja, PUBLICADA 09/10 18:33 — dueño: *«Eduardo repite clientes… Eduardo únicamente»*), 🚫 la plata que escribe sola el AUTOCOMPLETAR del navegador se borra con aviso (`formPlataAutollenada`, `:autofill`, §4jb: el «recargo 1023» que el dueño no puso), buscar el producto por nombre con el
  saldo (`#fx-busca`, reemplaza el `datalist` de `.prod-desc`), el mapita de la ubicación (`#fx-mapa`) y los pasos en el celular
  (`#fx-pasos`, hasta 1119 px desde §4ij: también el iPad parado). `tests/test_ayudas_form.js` (22).

## ✨ Seis vistas que solo miran (§4ik, 09/10; dueño: *«todo menos lo de Kommo y Contabilidad y cupos»*; PUBLICADA 09/10 00:57, `044f661`)
🏬 galpones 3D arriba de Stock (`stockGalponesHtml`; el cartel separa «🚨 pedir ya» de «🏭 esta semana», §4is; 🌡️ el termómetro de líneas se SACÓ en §4iq: *«esto no se entiende»*, y volvió en barras como la muestra 2 en §4it, PUBLICADA 09/10 09:28, `71111be`: `stockTermoHtml`, `o.corte` de `stockProyectar` + `stockTermoLlega`), 📊 gráfico en «Qué producir» (`producirGraficoSvg`), 🛣️
recorrido en el Mapa de entregas (`mapaRutaPintar`, Hoy/Mañana), 🔥 semanas en Banzer o PTF (`almSemanas`) y ⭕ anillos en Mis
pedidos (`misAnilloHtml`). Cada una sale de la cuenta que ya existe: ⚠️ el termómetro usa `stockProyectar(o, serie)` (segundo
argumento opcional), NO una copia de la cuenta. Ninguna guarda nada. **📍 §4iq**: la tabla de Administración y la ficha muestran de
dónde se carga cada producto (`prodLugarTag`: 🏭 PTF · 🏪 Banzer · 📥 Moreno), con la misma marca de la Lista de carga. **📍 §4ir** (dueño: *«a,E»*): columna «Sale de» pegada al N° (`pedidoLugaresHtml`; corre las columnas un lugar) y «📍 Lo del día, por lugar» arriba de la tabla (`admLugaresPintar`, Hoy/próximo día, los pedidos de `cierreEntEntra`); todo de `prodPartes`. `test_fichas_4ip` §7. `tests/test_visuales.js` (34). Bitácora §4ik.
**📈 Barrios que crecen** (§4il, 09/10, PUBLICADA 01:20, `a9bc37a`): en Banzer o PTF, por zona escrita, los últimos 30 días contra los 30 de antes
(`almTendencias` sobre `almZonaData().ents`, la MISMA ventana de la pantalla) + flechas en el mapa con «Todas». Cuenta entregas,
no unidades. `test_visuales` §5b.

## 🚛 Seis vistas más (§4im, 09/10, PUBLICADA 02:04, `d94ca49`, con §4io: fuera el resumen de Administración; dueño: *«todo menos a,c,d, me gusta la B»*)
🚛 camión cargándose en la Lista de carga (`cargaCamionSvg`, cuenta los tildes de siempre con su `data-u`), 🏆 ranking por semana en
Stock (`stockRankingDatos`, reglas de la rotación), 📅 calendario de entregas en Administración (`admCalHtml`), 🔔 avisos de lo que
pasó a urgente desde la última vez (`stockAvisosNuevos`, `me_vis_avisos`), 🌅 salud del día SOLO con la clave (`saludDelDia`, una vez
por mañana) y 🛤️ el viaje del pedido en Mis pedidos (`pedidoViajeHtml`). Solo miran. `tests/test_vistas_4im.js` (29). Bitácora §4im.

## 🃏 Mis pedidos con menos letras y Stock en fichas (§4ip, 09/10, PUBLICADA 09:12, `67b337b`, con §4iq y §4ir; dueño: *«la 13 no me gustó quítala, lo demás aplica»*)
Mis pedidos (`misCardHtml`): borde por estado (`misEstadoCard`), íconos en vez de títulos, camioncito en el viaje chico
(`pedidoViajeHtml`), sello «ENTREGADO» solo con ✅ y 💬 WhatsApp al cliente (`misWaCliente`). Stock: fichas arriba de la tabla
(`stockFichasHtml`, la MISMA fila de `stockData` y el mismo «Qué hacer»: `sfAccion`), catálogo en colores (`stockCatalogoHtml`), historia
de 30 días al tocar (`sfElegir`) y el Excel del día animado (`STOCK_DELTA_ANTES` → `stockDeltaTomar`). ⚠️ La tabla de stock sigue
ENTERA, plegada en `#stk-tabla-det`: no sacarla, las pruebas y logística la usan. `tests/test_fichas_4ip.js` (24). Bitácora §4ip.

## 📋 Stock simple: cinta «Hoy» + Plan de stock + «👁️ Más vistas» (§4iv, 09/10, PUBLICADA 10:27, `68a5dc6`, con §4iu; dueño: *«quedó muy cargado… una dice una cosa, la otra otra»*)
Arriba de Stock, sin buscar: la cinta `stockCintaHtml` (colchones por carril: pedir ya / esta semana / traer de Moreno / revisar) y
siempre el **📋 Plan de stock** (`stockPlanHtml`): Hay · Vendido sin entregar · Se corta · Qué hacer hoy · Pedir 7 / 15 días / el mes.
⚠️ **Una sola verdad**: «Qué hacer» = `sfAccion`, «Se corta» = `sfReloj`, 7 días = `o.fabricar`, 15 y el mes = `stockProducir`. No
calcular nada aparte en el plan. Todo lo demás (Qué producir, galpones, ranking, fichas, termómetro, catálogo, tabla completa…) va
plegado en `<details id="stk-mas">` (`visPref('masVistas')`, cerrado): una prueba que mire esas vistas hace `visPrefSet('masVistas',true)`
(sin eso, `innerText` vacío). `test_fichas_4ip` §10.

## 🚚 Arriba del panel (§4iw, 09/10, PUBLICADA 12:10, `960fdaa`; dueño: *«A», «C, aprobado», «D2, D3, D5, D6»*)
Encabezado: el día (`hdrDiaTxt`) y dos anillos con los cupos libres del próximo camión (`hdrPintar`, desde `updateStats`); `#stat-hoy-l`
sigue escrito (las pruebas lo leen). El camión 🚚 mira a la izquierda: va de DERECHA a IZQUIERDA (`h-viaje` anima `right`), si no parece en
reversa. En el celular (≤700 px) las pestañas van fijas al pie (`.t-ic`/`.t-cr`), `#fx-pasos` encima y `scroll-padding-bottom` para no tapar
nada. D2 fichas 3D, D3 números que cuentan (`fxCuentaUno`), D5 sellos (`fxSello`), D6 `.late-dot`. ⚠️ D3/D5 apagados en Playwright salvo
`window.FX_PRUEBA`. `tests/test_arriba_4iw.js` (24).

## 🔎 Stock revisado el 09/10 (§4ix, PUBLICADA 12:10, `960fdaa`; dueño: *«no pueden haber errores… para nunca tener faltantes»*)
- `revisarStock` ya no esconde la urgencia: se corta antes de la fábrica → `urgente`, dentro del margen → `pedir`, y la acción dice «· ⚠️ revisá
  el saldo». ⚠️ No volver a `if(o.revisarStock) return 'revisar'` a secas.
- Con `fabricar>0` el aviso nunca es «✅ Alcanza» ni «📦 Pedido único». Lo vendido en «7 días» = `stockCompHorizonte` (15 días como mínimo; con
  menos se rompe el caso de §4ii). `consumoResto` suma (§4ii). «Traé N» = `o.recoger`, nunca `max(1,…)`.
- `stockAsignar` devuelve `sinRespaldo` (lo marcado ✔ sin unidades) y la revisión lo lista; no toca marcas.
- `tests/test_stock_4ix.js`.

## 🔎 Segunda revisión del stock + 🚚 camiones (§4iz, 09/10 tarde, PUBLICADA 18:33, `097c56a`)
- **Detecciones del Excel**: `stockDetectadoSinAsignar(k,T)` cuenta cada detección solo contra lo pedido ANTES de su corte (hora en `q.t`). ⚠️ `o.detectado`
  va ANTES de `stockProyectar` (que descuenta lo detectado de las primeras llegadas); `stockProducirDe` y `encargados` usan `stockEnCaminoSeguro`.
- **Revisión automática**: lo marcado que no está en su lugar se busca en PTF → Banzer → IM y se reserva antes que lo sin marcar; `realoja` /
  `revRealojaHtml` lo dicen sin cambiar marcas. 🏭 llegado se reserva primero. ✗ en `A.faltan`; ✗ con stock libre en `noHayConStock`.
- **El mes**: `mesQueda = floor(hay + quin − consumoResto)` SIN tope (puede ser negativo). `stockEsperado` en día hábil. `o.fabLead` (fábrica de la marca).
  Todos los «Ya pedí» vigentes en el plan (`planYaVigentes`). `x.eF` manda en las salidas. Alias: todo «SOMIER <plazas> … HEAVEN» de ROHO = SOMIER ORO (dueño), EURO PEDIC,
  ANTIALERGICO … HEAVEN (CH2391). `PROD_NO_ES_STOCK` (PROTETOR COLCHAO, PANEL, REPARACION, SERVICIO) fuera del stock (dueño, 09/10).
- **Camiones** (dueño: *«B y C / H3»*): arriba (H3) un camión SVG grande en `.h-camion` que entra, frena en el medio y sigue (`h-viaje`: quieto entre el 30% y el 62%); `fxCamionEn` con ciudad/árboles/calle, humo, ruedas y cajas que caen.
- `tests/test_stock_4iz.js` (17), `tests/test_camiones_4iz.js` (8). Detalle y preguntas pendientes: bitácora §4iz.

## 🤖 El bot de WhatsApp (§4jt, 11/10; EN MARCHA con clientes reales desde el 12/10; servidor `2026-10-12-f` IMPLEMENTADO 12/10 ~18:30, página PUBLICADA 18:33, `c4cff91`)
Número propio de la API de WhatsApp de Meta («Multiespumas»), 6 plantillas de «Utilidad» (`WA_TIPOS`, nombres EXACTOS). Al cliente:
confirmación, cambio de día y recordatorio (17:00 los de la mañana y sin turno, 19:00 los de la tarde y lo que faltó: §4km, 12/10); a Ernesto y David, por separado: pedido nuevo, cambio y «sin camión» a las 16:00.
- `doSave` → `waAlGuardar_` solo anota en `WA_COLA` (sin red, adentro del candado); `waRepaso` (cada 5 min + `waDespierta` de una vez)
  manda AFUERA del candado, armando cada mensaje con la planilla de ese momento, tras 2 min de espera (`WA_ESPERA_MS`). Reintentos en
  `WA_SALIDA` (solo qué y a quién). Todo queda en la hoja «Bot WhatsApp». `estadoBotWhatsApp()`; `probarAntesDeImplementar` §11.
- 🚫 Al cliente no: Eduardo (dueño), ROHO, ATC, RPT, tienda, entregados, `__`, `kommo-`, sin celular, fecha pasada (`waNoCliente_` =
  `nxBotManda` de la página). `WA_MARCAS` = `MARCAS` de la página (`test_wa_bot` §1 las compara): un vendedor nuevo va en los dos.
- Propiedades del script (NUNCA en el código): `WA_TOKEN`, `WA_PHONE_ID`, `WA_LOGISTICA`, `WA_ACTIVO`=1, opcionales `WA_PRUEBA`,
  `WA_IDIOMA`, `WA_API`. Cada respuesta trae `wa:1|0` y la página dice «🤖 lo manda el bot» (el botón a mano queda).
- ⚠️ La página nueva espera `2026-10-11-a`: publicarla DESPUÉS de que el dueño implemente el `.gs`. `.gs` sin `normalize` (ES5).
- **📬 Escucha a Meta (§4ki, `.gs` 2026-10-12-a)**: webhook `?wa=<WA_HOOK_KEY>` (`waHook_`, antes de todo en doPost; la verificación
  `hub.challenge` en doGet antes de la clave). Estados en la columna «Meta dice» de «Bot WhatsApp» por `wamid` (nunca para atrás) y lo que
  contesta el cliente como «💬 Respondió». Solo el `WA_PHONE_ID`; el número de Kommo NO se suscribe.
- **💬 Lo que contesta el cliente (§4kk, `.gs` 2026-10-12-c)**: la fila «💬 Respondió» con su pedido, respuesta automática una vez
  cada 12 h por número (`WA_AUTORESP`=0 la apaga) y al panel por `waRespuestas` (`#wa-resp-mis` de su vendedora, `#wa-resp-adm` todas,
  aviso de Eduardo); «✓ Ya lo atendí» = `waRespAtendida` (columna K, para todos).
- **🤖 v2 (§4kl, `.gs` 2026-10-12-d)**: plantillas `*_v2` con 🤖 _Mensaje automático_ y emojis; si Meta no la tiene aprobada sale la vieja
  (`WA_TIPOS[k].vieja/nv`, errores 132001/132015/132016). Al cliente, el WhatsApp de su vendedor desde **`WA_VENDEDORAS`** (`Nombre:celular, …`,
  en Propiedades, nunca en el código); «tu vendedor/a» por `waTuVend_` (`WA_VENDEDOR_HOMBRE`). **Sin entregado automático** (dueño, 12/10):
  el cierre de entregas no tilda nada solo y fecha pasada sin ✅ = «❓ Sin confirmar»; la regla del stock (§4co) no cambió.
- **🚀 Lo de la tarde que sale cargado a la mañana** (§4lb, 14/10, dueño: *«Ernesto no va a "reprogramar"… debería ser automático, al
  marcar cargado y saliendo»*; PÁGINA PUBLICADA 14/10 15:58, `c68a00c`; servidor `2026-10-14-a` IMPLEMENTADO 14/10 por el dueño (re-pegado y reimplementado ~15:50: el editor había vuelto al código viejo), plantilla `pedido_en_camino` APROBADA por Meta; volver atrás: ✏️ a la versión anotada Y pegar la 13-c de `b2c831d…`, 3.735 líneas): al salir un camión antes de las 12:00 («🚚 Ya salió» o
  el GPS de hace ≤ 60 min, en un aparato de logística/Administración), `adelantoAlSalir` pasa a AM los pedidos de HOY de ese camión que
  están en la TARDE y van ENTEROS en la carga (tildes de «🌆 Tarde»; copia los tildes a «🌅 Mañana»), con `reproAplicar(…, forzar,
  {adelanto:1})`. El servidor: evento `e` → plantilla **`pedido_en_camino`** solo al cliente (respaldo `cambio_entrega_v2` → `cambio_entrega`);
  sin `adelanto` o de otro día, el cambio de siempre. Nada se marca ✅. `tests/test_adelanto.js` (14), `test_wa_bot` §14.
- **🧠 Claude le contesta al cliente** (§4lc, 14/10, dueño: *«Entiende y contesta»*, con Claude y USD 100 de crédito; 14-b
  IMPLEMENTADO 14/10 ~19:05 por el dueño, primera respuesta real 19:13; **`2026-10-14-c` IMPLEMENTADO** (el diagnóstico del 15/10 11:56 lo lee);
  **15/10: el dueño sacó `IA_SOLO` — Claude le contesta a TODOS los clientes**; las tarjetas del panel PUBLICADAS 15/10, `15eb607`): el webhook pone «⏳» en la columna M y
  **⚡ desde la 14-c contesta AL VUELO** (dueño: *«escribo y demora 3-5 min»*): `iaAlVuelo_` espera 5 s (`IA_VUELO_MS`) y procesa SOLO sus
  números con 4 s de quietud (`IA_VUELO_QUIETO_MS`) → ~15 s; el tiempo del webhook no gasta la cuota de disparadores; `IA_AL_VUELO`=0 lo apaga
  sin reimplementar. De respaldo sigue `iaRepaso` (disparador `iaDespierta` a los 30 s + al final de `waRepaso`), que junta los mensajes de cada número con 20 s de quietud, le pasa a Claude SU pedido de la
  planilla y lo hablado en 24 h, y le manda la respuesta firmada «🤖 _Asistente automático · <marca>_». Columnas N/O/P = qué quiere, resumen,
  lo que le contestó; hora/saldo/confirma sin urgencia = atendido «🤖 Claude»; urgente con entrega hoy o el próximo camión → `logistica_cambio`
  (una vez por pedido y día). 🚫 Claude no cambia nada ni marca ✅; el texto del cliente va entre `<mensaje_cliente>` con `<`/`>` cambiados.
  Si falla (clave, crédito, refusal, 3 × ocupado, topes `IA_TOPE_DIA` 300 / `IA_MAX_NUMERO` 8, más de 6 h) sale la automática de siempre.
  Llamada cruda (`iaLlamar_`): `x-api-key`, `anthropic-version: 2023-06-01`, beta `server-side-fallback-2026-07-01` + `fallbacks:'default'`,
  `output_config` con `effort:'low'` y `json_schema`, SIN `thinking`; un 400 que no es crédito → una vez la consulta simple.
  Propiedades: `ANTHROPIC_API_KEY` (NUNCA en el código ni en el chat), `IA_ACTIVA`=1, `IA_SOLO` (probar con un número). `probarAsistente` desde
  el editor (una consulta, sin WhatsApp). Página: `waRespIaHtml`/`waRespIaHechas`. `test_wa_bot` §15, §15b y §15c (al vuelo), `tests/test_wa_claude.js` (11).
  ⚠️ **Nunca dos respuestas**: `IA_HECHO` (Propiedades) se anota ANTES de mandar y la toma de mensajes lo respeta; un número con un mensaje
  tomado por otra vuelta espera entero; lo que Claude contestó va en la columna **P** (la J es de Meta). `waAnotar_` va con `appendRow`.
  🎙️ **Un audio o un video solo** (§4oq, `.gs` `2026-11-07-d` IMPLEMENTADO 07/11, página 07-f PUBLICADA `63b947d`, dueño: *«debería recordarle que sos un bot… de manera cordial y que entiendan»*):
  la regla 9 le pide a Claude decir que es un asistente automático (un bot) y dar el contacto; si no lo dice (`iaDiceBot_`), sale `iaMedioTxt_`.
- **📍📉💬 `.gs` `2026-11-07-f`** (§4ou, dueño: *«13 A, 25 C, 26 A con 20%»*; IMPLEMENTADO 09/11 por el dueño, contesta `2026-11-07-f`, enlace fijo `7b7cb6e…`, 8.059 líneas; página 2026-11-09-a PUBLICADA `9c78e8f`; volver atrás: ✏️ a la versión anotada Y pegar la 07-e de `1eb5c58…`, 6.938 líneas): **13 A** `pedir_ubicacion` a las 10:00 al
  cliente de cada pedido SIN pin que se entrega en 2 días (el sábado, solo el martes: el del lunes lo cubre el recordatorio, §4pa; domingo nada), una vez
  por pedido (`WA_UB_PEDIDA`), con `waNoCliente_`. **26 A** `vendedoras_bajan` el lunes 08:00 (desde el día 7) a todos los de WA_DUENO: más de 20 % abajo
  de su mes pasado a esta altura = el MoM de Proyección (`waVbDatos_` copia `pryVentas`/`pryCargadaAl`/`pryMomDe`: si cambian en la página, cambian acá;
  `test_wa_13_25_26` §3b compara), botón «Ver el detalle» (`vb|<ms>`). 📅 **«A esta altura» = los MISMOS DÍAS HÁBILES** (§4pa P1, dueño 08/11: «A»):
  el otro mes corta en su n-ésimo día hábil a la misma hora (`pryCorteAltura` en la página = `waVbCorte_` en el `.gs`, con `FERIADOS_PASADOS` =
  `WA_FERIADOS_PASADOS`), en el bot, Proyección («A esta altura», la fila y la tablita de cada vendedor), «Tu mes» y Bloki. ⚠️ Una comparación nueva «a
  esta altura» usa `pryCorteAltura`, nunca el mismo día del mes; un día que no se trabajó va en las DOS listas. **25 C** lo que escribe un número de WA_DUENO/WA_PRUEBA es una PREGUNTA
  (`waPregQuien_` en `waHookAnotar_`, después de «productos»): el menú sin IA (`waPregQue_`) o Claude con esos mismos números (`waPregContexto_`,
  tope `WA_PREG_TOPE_DIA`); el efectivo, solo al PRIMERO de WA_DUENO (ni la palabra ni el contexto de Claude para el jefe). ⚠️ Una palabra nueva
  del menú va en `waPregQue_`, `waPregMenu_` y `waPregTexto_`. `tests/test_wa_13_25_26.js` (88).
- **👥 `.gs` `2026-11-09-a`: lo que escribe un número del EQUIPO no es un cliente** (§4pe, 09/11; dueño: «si hazlo»; IMPLEMENTADO 09/11 por el dueño,
  contesta `2026-11-09-a`, enlace fijo `fba6325…`, 8.087 líneas; página 2026-11-09-c PUBLICADA `eb21cdf`): el saludo automático del WhatsApp Business de Isabel contestó el
  «Buen día» y el bot lo tomó por un cliente (tarjeta «No sé de qué pedido es» + la respuesta automática de vuelta). `waEquipoCels_`/`waEquipoQuien_`
  = WA_VENDEDORAS, WA_LOGISTICA, WA_PEDIR_HOY, WA_AVISOS, WA_CONTABILIDAD y WA_DUENO, SIN WA_PRUEBA: después de «recibí», «productos» y las preguntas
  del dueño, fila «👥 Del equipo» y nada más (ni tarjeta, ni Claude, ni la automática, ni ubicación); `waRespuestasLeer_` los saltea también en las filas
  de antes. ⚠️ Una propiedad nueva con celulares del personal va en `waEquipoCels_`. `tests/test_wa_equipo.js` (18). Volver atrás: ✏️ a la versión
  anotada Y pegar la 07-f de `7b7cb6e…` (8.059 líneas).
- `tests/test_wa_bot.js` (208), `tests/test_wa_pagina.js` (12), `tests/test_wa_resp.js` (7). Bitácora §4jt, §4ki, §4kk, §4lb, §4lc.

## 🧑‍💼 Eduardo: las ideas A–K (§4kh, 12/10; dueño: «A,B,C,D,E,F,G,H,I,K»; PUBLICADA 12/10, `c13dc1c`)
A «Datos de las HH:MM» (`asisDatos`) · B «⏰ En 1 hora / 🌙 Mañana», «Entendido» vence a las 24 h (`me_asis_vistos` = hasta cuándo, `asisPosponer`)
· C logística sin clave en cualquier pestaña (`asisLogistica`) · D mensaje al cliente según el cuadrito al guardar (`asisMsgEspera`, la MISMA
cuenta `saldoVeredictoFila`) · E resumen del día 5–14 h (`asisResumenDia`, `a.res`) · F sinónimos + errores de tipeo + la pestaña primero
(`ASIS_SINONIMOS`, `nxDist`) · G seis respuestas más AL FINAL de `ASIS_AYUDA` (19; un vendedor 15) · H `body.asis-escribe` · I recorrido guiado
(`asisTour*`, `me_asis_tour`) · K lo que no supo → fila del sistema **`__asis_preguntas__`** (en `esFilaSistema`), la ve solo Administración.
⚠️ Una respuesta nueva va AL FINAL y su `f` tiene que existir en la página (`test_asistente_ak` §G). `tests/test_asistente_ak.js` (38).

## ✨ Adentro de las ventanas de Administración + Eduardo que lleva a algo visible (§4kc + §4kd, 12/10; PUBLICADA 01:41, `f233130`)
Solo presentación: fichas `mc` vivas (`admVestir`/`cxFichasVivas` + `admIcoDe`/`ADM_ESC`), barras de columna (`admBarras`), barra «N de M»
(`admAvanceHtml`; en el cierre `#cie-av` se repinta en `cierreEntToggle`), Lista de carga con `cargaResumenPintar`, el mapa dentro de
`.mapa-cv` con `#mapa-flota`. ⚠️ Lo que leen las pruebas (textos, recuadro verde de ROHO, tablas) quedó igual: no sacarlo al «limpiar».
Eduardo: `asisDestino` (si el lugar no se ve: la contraseña, «elegí tu nombre» o `alt`), avisos con `lista` y «Ver cuáles» → `showMisModal`;
asignar camión y cierre de entregas con `solo:'adm'` → solo `asisVeAdm()` (logística, Administración, clave o `me_adm_dev`; dueño: *«no es
para los vendedores»*). `tests/test_asistente.js`. Bitácora §4kc, §4kd.

## 🛣️ El recorrido sale de donde se carga (§4ke, 12/10; PUBLICADA 02:09, `e2f1021`; dueño: *«¿toma en cuenta si sale de PTF o Banzer?»*)
`rutaSalida(pedidos)` = depósitos en orden con la marca de cada producto (`prodPartesCarga`): acá/sin marcar/Moreno → PTF, «✔ Banzer» → Banzer,
las dos → PTF y después Banzer. La usan el recorrido del mapa (`mapaRutaDatos`/`mapaRutaPintar`, ordena desde el último depósito) y la Hoja de
ruta (`nxRutaOrdenar`). Sin ningún camión asignado el panel lo dice (`.mrp-vacio`) en vez de esconderse. `tests/test_ruta_salida.js`. Bitácora §4ke.

## 🔎 Revisión del 11-12/10 con 6 agentes y 📥 «Sí, es la misma» (§4kf, 12/10; PUBLICADA 10:48, `3ad6cc1`; los arreglos del bot siguen en la rama)
- **«Sí, es la misma» / «Descartar»** van de a uno (`borrEnSerie`) y un borrado que Google no hizo (ocupado, sin respuesta) DEVUELVE la
  tarjeta y lo dice; el ✓ sale con el sí del servidor. Antes lo callaba: el dueño veía la bandeja vacía en el teléfono y al otro día
  volvían todas (las filas nunca se borraron: «esperando hace 6 días»). `tests/test_borr_misma.js` (panel + `.gs` reales).
- **Eduardo**: el aviso al guardar lo llama `submitPedido` → `after` con el pedido YA guardado (`asisAlGuardar(rec, tienda)`; clave
  `g-map|<id>`; «Abrir el pedido» = `asisEditarEn`), sin tienda/ATC/RPT ni celular para Eduardo/ROHO; «Mañana» solo si es mañana
  (`asisCuando`); globo y pop una vez por aviso (`ASIS.anunciados`); la ventana se repinta solo si cambió algo y conserva foco y scroll;
  sin lectura buena no dice «Todo en orden» (`asisSinDatos`); «sin ubicación» sin RPT/ATC; cierre esperando señal; botones de 44 px;
  en el celular la ventana entra en la pantalla y la figura se corre con «Guardar» a la vista (`body.asis-guardar`).
- `misWaCliente` y `waCel_` con borde a la izquierda (un dígito de más armaba el celular de OTRA persona). «👛 Quién tiene el efectivo»
  nombra al chofer (`E.fuera`). El recorrido del mapa calcula el depósito con TODOS los pedidos del chofer.
- **🖼️ Varias imágenes a la vez** (dueño: *«no deja subir más de 1 foto a la vez»*): `comp-input`, `fcomp-input` y `ret-foto-input` llevan
  `multiple` y pasan por `compVarias(ev, fn)`: de a una con el manejador de siempre (que ahora devuelve su promesa), reponiendo
  `COMP_DESTINO` en cada vuelta; más de `COMP_MAX`, se cortan y se dice. `tests/test_comp_varias.js` (5).
- **🛣️ «Ya salió el camión»** (dueño: *«falta cómo hacemos que "ya salió el camión" mientras»*, hasta el GPS): botón «🚚 Ya salió» en la ficha
  del camión (`cvSalioHtml`, 3D y 2D, solo hoy y con pedidos) → `camionSalioMarcar`: una tilde más en `__carga_chk__`,
  `fecha|camión|🚚 SALIÓ|HH:MM` (hora de Bolivia; `salioClave`/`camionSalio`), con sello y junta como las demás; pregunta si falta carga;
  «deshacer». En 3D el andén queda vacío con «🛣️ salió a las…» (la firma de la escena incluye `camionSalio`); en Mis pedidos el viaje dice
  «Salió HH:MM» (`pedidoViajeDatos`).
  🙈 **El BOTÓN se sacó el 22/11** (dueño: *«Ya salió a mano quítalo si nunca se usó en los últimos 20 días»*; el último, el 26/10, según
  «📊 Uso del panel»): ni la ficha del camión (`cvSalioHtml`) ni la ciudad (`patio.js`, `PATIO_V`) lo ofrecen; la salida la marca el GPS. Una
  marca a mano que ya estaba se lee y se deshace; `camionSalioMarcar` sigue para el cierre de entregas. No volver a ponerlo sin que lo pida. El cartel «⚠️ SIN CAMIÓN» se toca → `cv3dSinCamion` (lista con `cvAsignar`). `tests/test_camion_salio.js` (10).
  🛰️ GPS: Monnet i-monnet 5.0, `VEHICULO_PLACA`; ya tiene las geocercas «Centro de Dist. MULTIESPUMAS» y «Centro de dist. BANZER» con alertas
  «Unidad <placa> Generó ALERTA FUERA/DENTRO DE GEOCERCA <nombre> el AAAA/MM/DD HH:MM:SS» (rebotan en segundos: hace falta filtrar). Bitácora §4kg.
- **Bot (`.gs` 2026-10-11-a, sin implementar)**: el borrador se reconoce por `estado`, no por `kommo-` (una venta de Kommo completada no
  recibía nada); el recordatorio de las 17:00 no sale antes de una confirmación que espera en la cola. `test_wa_bot` §5b,
  `tests/test_asistente_rev.js` (17; 16 rojas contra `e2f1021`), `test_ruta_salida` §5b.

## ✨ Administración: herramientas en grupos (§4kb, 12/10; PUBLICADA 00:21, `55eaf9c`)
Los mismos botones en `.btn-row.adm-tools` (cuatro `.at-g`); el color va en `--c` y la explicación en `data-d` (con `::after`: no cambia el
`textContent`). Un botón nuevo de Administración entra en su grupo con esa forma. Las ventanas llevan `class="adm-ov"` (cabecera nueva, solo
CSS). `tests/test_adm_tools.js`. Bitácora §4kb.

## 👋 Quién usa el panel (§4ka, 11/10; PUBLICADA 23:53, `4ab5c90`; dueño: *«que al entrar al panel cada vendedor se identifique»*)
Una vez por pestaña (`sessionStorage` `me_quien_ok`) sale «¿Quién está usando el panel?»: vendedores, logística, administración. Elegir
usa `setVendedorMem` (el mismo «Tu nombre») y llena el formulario y Mis pedidos; se cambia con «¿No sos …?» en la ventana de Eduardo.
No es control de acceso. En Playwright no sale salvo `QUIEN_PRUEBA`. `tests/test_quien.js`.
🔒 **Elegir Administración, Contabilidad, Logística o Eduardo pide la CONTRASEÑA DEL PANEL** (05/12, dueño: *«al momento de elegir quién soy… aparezca directamente la opción para colocar la contraseña»*; versión 2026-12-05-b): `quienPassPedir` (desde `quienElegir`) abre la ventana del panel con la contraseña de Administración (`LS_ADMIN`): bien → `admAbrirSesion`, mal → la pide otra vez, «Ahora no» → sigue cerrado. Ya abierta (`UNLOCKED`) no sale; una vendedora no la ve. La 🛡️ Clave de administración del servidor (`quienClaveAdmPedir`, la del 27/11, solo si el aparato no la tiene) va DESPUÉS. Dos casillas en esa ventana (05/12, revisión de Fable → dueño: «Hazlo»; versión 2026-12-05-c): «Recordar en esta compu hasta la noche» (la misma `ADM_DIA_LS` de Administración) y «No preguntar más en este aparato» (con «Ahora no»; por rol/nombre en `me_quien_pass_no`; la contraseña bien puesta en ese aparato lo borra). En Playwright solo con `QUIEN_PASS_PRUEBA`. `tests/test_quien_clave_panel.js` (13).

## 🎧 ATC con el estilo nuevo y 🙈 Chofer escondida (§4jz, 11/10; PUBLICADA 23:21, `7a6085f`)
`#tab-chofer` va `hidden` (la vista sigue). ATC: fichas vivas (`cxFichasVivas(…, atvIcoDe)`), «🛤️ El viaje» (`atcLista(true)` = sin el
filtro de estado; tocar un paso filtra), motivos en barras que filtran y tarjetas bajo 900 px (`me_atc_tabla`). Solo presentación: la tabla
`#tbl-atc` se sigue armando. `tests/test_atc_4jz.js`. Bitácora §4jz.

## 🧽 Bloki, el asistente (§4lg, 15/10; dueño, con su dibujo y cinco capturas: *«Bloki, el asistente de Multiespumas · un bloque de espuma con la franja turquesa del colchón. Cambia de traje según quién usa el panel»*; PUBLICADO 15/10, `cd028a8`)
- 📚 **Claude para todos** (10/12, dueño: *«tenemos 100 USD en tokens… Bloki DEBERÍA PODER RESPONDER CUALQUIER COSA respecto al panel, productos y etc»*;
  dueño: «si publica todo y haz las pruebas»; PUBLICADOS 10/12 la página 2026-12-10-d y el servidor **2026-12-10-b** (publicar-gs.yml; volver atrás: correrlo con la 2026-12-10-a de `81f52c21`)): con el servidor ≥ `BLOKI_GUIA_DESDE`
  lo que Bloki no sabe va a Claude SIN la contraseña, para cualquiera. Manda además `guia` (`blokiGuia`: las pestañas, cada «¿Cómo hago…?» de `ASIS_AYUDA`
  con sus pasos y los modelos de `CODIGOS` con sus medidas, ~12.000 letras) e `historial` (`blokiHistorial`: lo último de la MISMA identidad, `blokiIdent`
  = vendedora | rol | contraseña); el contexto suma los productos que nombra la pregunta (`blokiCtxProductos`: código, stock y precio cobrado en 180 días;
  sin producto, el de la pregunta anterior en la medida nueva; hasta `BLOKI_PROD_MAX`=30). 🔒 La plata según quién (`blokiCtxPlata`): todo para Administración/Contabilidad/la contraseña, una vendedora
  SOLO lo suyo, Logística sin contraseña o sin nombre elegido, nada. Servidor: topes `BLOKI_TOPE_PERSONA` (30), `BLOKI_TOPE_DIA` (150 entre todos) y
  `BLOKI_USD_MES` (50) contados con el candado corto, `BLOKI_MODELO` opcional; la regla 3 del sistema: de qué está hecho un colchón, firmeza o garantía NO
  está en el panel («no tengo esa ficha»). Con los datos reales, ~20.000 letras por pregunta ≈ USD 0,03; las 6 de prueba contra Claude (10/12) tardaron 4-9 s y dijeron «no tengo esa ficha» de la firmeza, no le dieron a una vendedora la plata de otra y cortaron lo que no es del trabajo. Un servidor anterior: como antes (solo con la
  contraseña, 300 letras). `test_bloki_preguntas` §10, `test_wa_buen_dia_cierre` §6b.
  🖥️ La ventana de Bloki en la compu (>900 px) es más grande (10/12, dueño: *«creo que es pequeña… 27" pero en una de 21 o 24?»*; página 2026-12-10-e): hasta
  520 px de ancho y la pantalla menos 210 px de alto (tope 780), sin tapar los números de arriba. El celular no cambia.
- 🛏️ (10/12, dueño: *«se supone que tenés los códigos»*; página 2026-12-10-f) «SOMIER **ROHO** PEDIC» = SOMIER NEGRO (SR2011…SR2016) como «somier pedic»
  (07/09): con ROHO en el medio caía en el SOMIER ROHO MILA (`PROD_ALIAS`). El SOMIER BAHIA (CH1299/1506/1499) sigue en venta (dueño 07/12 y 10/12).
  `SCRIPT_VERSION_ESPERADA` = 2026-12-10-b (ya no el aviso gris de Cerrar día) y `#nb-ov` (el saludo de Navidad) con la franja de `html.wco`/`html.sa-top`.
- 🏷️ (11/12, dueño: *«el ch1521 es 160x200, ojo con eso»*; página 2026-12-11-a) en `CODIGOS` el CH1521 es SOMIER TITANIO ICE **160x200** y el CH1606 **180x200** (así los nombra
  el histórico del sistema; estaban como 160x190 y 180x190, duplicando al CH1208 y al CH1223, y el cuadrito mostraba el stock de la otra medida).
  Con la lista de precios que mandó el dueño (11/12): CH1281 = SOMIER TITANIO ICE **140x200**, CH2172 = SOMIER BiRELAX **180x190** (no «ESPECIAL») y el
  CH1612 nuevo = SOMIER TITANIO LATEX 160x200. Los colchones «Med.Esp.» x200 (CH1280, CH1389, CH1231, CH1788…) ya salen bien del Excel o del histórico.
  🗑️ (11/12, dueño: *«elimina los combos»*; página 2026-12-11-b) los 60 combos (CMB…) salieron de `CODIGOS`: el formulario ya los rechazaba (`rechazarCombo`) y
  confundían (CMBSE020-022 repetían los BEIGE). Un pedido viejo con código CMB sigue contando como combo por el NOMBRE («COMBO …», `pryTipoProd`).
- Reemplaza la figura 3D de Eduardo en TODO el asistente: la esquina (`#asis-yo`), la cabecera de la ventana («Soy Bloki, tu asistente del panel»),
  «¿Quién está usando el panel?», la ventana «📢 Decir anuncio» y el grito del anuncio. Las fotos `asistente/eduardo-*.webp` quedan sin usar.
- **Es un SVG armado en la página** (`blokiSvg(traje)` → `blokiSrc` = `data:image/svg+xml`, memo por traje), sin archivos: cinco trajes
  (`BLOKI_TRAJES`): `bloki` (chispa), `vendedor` (gorra y tablita), `logistica` (casco, chaleco y camión), `conta` (anteojos, lápiz y calculadora),
  `anuncio` (megáfono y cejas de enojo). El saludo de la mano, el parpadeo y el megáfono que vibra van ADENTRO del SVG (sin movimiento con
  «reducir movimiento»); el balanceo sigue en `.asis-fig`.
- **El traje** = `blokiTraje()`: el globo del anuncio a la vista (`ASIS.anuncioFig`) → `anuncio`; si no, quién eligió ser (`quienRol`:
  `logistica`, **`conta` —botón nuevo «🧾 Contabilidad» en «¿Quién está usando…?»—**, `admin` → `bloki`; un nombre de vendedor → `vendedor`); si
  nadie eligió, la pestaña (Nuevo pedido y Mis pedidos → vendedor, Contabilidad → contabilidad, lo demás → bloki). `blokiPoner()` cambia solo
  el `src` de la figura (al refrescar, al cambiar de pestaña y al elegir quién es). `asisGloboOcultar()` esconde el globo y le saca el megáfono.
  ⚠️ El rol `conta` NO ve lo de logística (`asisVeAdm`) ni el resumen de logística: solo cambia el traje y deja «Todos» en Contabilidad.
- ⚠️ **Solo el ASISTENTE se llama Bloki**: Eduardo sigue siendo el dueño/vendedor («La fábrica de Eduardo», «preguntale a Eduardo por WhatsApp»,
  la nota de venta, Multicenter) y el EDUARDO de la ciudad 3D.
- `tests/test_bloki.js` (19; 16 rojas contra `15eb607`); `test_asistente` y `test_anuncio` cambiaron a conciencia (miraban la foto y el megáfono suelto).
- **🎃🌼🎄 Se viste según el tema del mes** (§4og, 31/10, PUBLICADO `d48e7df`, versión 2026-10-31-f): `blokiTemaPartes(blokiTema(), traje)` suma lo de
  cada tema a los CINCO trajes; lo de la cabeza solo con la cabeza libre (la gorra del vendedor y el casco de logística no se tapan). `BLOKI_SRC` va
  por `traje|tema`. Todos Santos = SOLO una calaverita a sus pies (dueño eligió la «B»; la cara pintada «se ve raro», no volver a ponerla).
  ⚠️ Un tema NUEVO del `<head>` va también en `blokiTemaPartes` (si no, Bloki sale sin nada). `test_bloki` §7.
  🎨 Rediseño DESCARTADO (31/10): se le mostraron seis mascotas («Ni uno»), Bloki con lentes estilo ACME y la A con manos y colores; el dueño:
  *«Nah olvídalo»*. Bloki queda como está: no volver a proponer otro diseño sin que lo pida. Bitácora §4og.
- **🧸 Bloki en 3D** (19/12, dueño, con sus imágenes y las de Jarvis: *«a bloki si podés hacerlo ya así? y no tan plano como hoy?»* → *«si armalo así,
  el gritando 3D para el grito y mostrame antes de publicar»*; página 2026-12-19-b, en la rama `bloki-3d`): una FOTO por traje y por momento
  (`asistente/bloki-3d-<nombre>.webp`, fondo transparente; quietas 320 px, animadas a la mitad de cuadros). Trajes: vendedor (también «bloki»),
  logística, contabilidad, anuncio (enojado, quieto). Momentos: festeja = campeón ANIMADO, señala, mira = alegre con megáfono ANIMADO, `navidad` =
  regalo/campana/árbol al azar cada `BLOKI_NAVIDAD_CADA_MS` en diciembre sin avisos (`blokiNavidadTic`; NO está en `BLOKI_GESTOS`: solo existe con
  fotos). El grito = «gritando 3D» ANIMADO (`blokiGritoSrc`, dado vuelta con `scaleX(-1)`); «Todo en orden» = pulgar arriba (`blokiAprobadoHtml`).
  Con «reducir movimiento», las animadas van quietas (`BLOKI_FOTO_QUIETA`). 🤖 Pestaña Bot (19/12, *«falta bloki bot»*, página 2026-12-19-c): traje `bot` (auriculares y celular; solo con fotos, NO en `BLOKI_TRAJES`)
  con burbujas que suben y «escribiendo…» en CSS (`blokiBotAnim`, `.bkb-*`); fuera de la Navidad, `bot-enero` (`BLOKI_FOTO_ENERO`). Son de Navidad: para enero hacen falta sin gorro ni acebo. Sin foto (o si no carga, `BLOKI_FOTO_MAL`), el dibujo. Cambiar una foto = subir
  `BLOKI_FOTO_V`. Playwright: dibujo salvo `BLOKI_FOTO_PRUEBA`.
  🎬 **Todas animadas** (19/12 a la tarde, dueño: *«los Bloki no tienen animaciones, solo el bot y el de anuncios… ahí Jarvis prepara
  animaciones»* → *«publica»*; página 2026-12-19-e): vendedor, logística, contador, bot y bot-enero, anuncio, aprobado, señala,
  regalo, campana y árbol = las animaciones de Jarvis (352 px, 28 cuadros, 36 los bots, 5 s en bucle, < 500 KB), cada una con su
  `-quieto.webp` para «reducir movimiento» (`BLOKI_FOTO_ANIM`; el grito → `anuncio-quieto`). La caja ya no se mece encima
  (`.asis-fig:has(img[src*="bloki-3d"])`); el bot animado lleva ENCIMA las burbujas de CSS (`blokiBotAnim`; dueño, con la captura: *«me gusta el
  celular de Bloki de ahora pero él debe animarse también»*), el cambio
  de foto espera a que baje (`blokiCambiarSrc`) y se precargan de a una (no con «ahorro de datos»). `tests/test_bloki_3d.js` (43).

## 🧑‍💼 Eduardo, el asistente (§4jx, 11/10; PUBLICADO 22:45, `7f54c33`; dueño: *«no me gusta… una cara en un círculo cuando podemos usar un avatar 3D»*) — desde §4lg la figura es BLOKI (arriba); lo demás sigue
Su imagen 3D de cuerpo entero en la esquina (`asistente/eduardo-3d.webp`, cabecera `eduardo-busto.webp`; `?v=` en `ASIS_IMG`/`ASIS_BUSTO`).
Avisa según la pestaña (`asisAvisos`: Mis pedidos del vendedor elegido, al guardar, Administración, Contabilidad) leyendo las cuentas de
siempre, ayuda «¿Cómo hago…?» (`ASIS_AYUDA`) y sonido WebAudio. Solo mira: nada va a la planilla; «Entendido» y 🔇 por aparato. En Playwright
no aparece salvo `ASIS_PRUEBA`. Avisarle al dueño lo de cada vendedor: lo pide después. `tests/test_asistente.js`. Bitácora §4jx.

## ✨ Contabilidad con el estilo nuevo (§4jw, 11/10; dueño: *«Ok pásalas y publica»*; PUBLICADA 11/10 21:09, `407f4a9`)
Solo presentación, bloque `cx*`: A fichas vivas + barra cobrado/falta (`#cx-vivo`, DEBAJO de `#cta-marcas`), B dona de marcas, C botones en
tres grupos (`#cx-grupos`), D chips que filtran SOLO la tabla (`CX_FILTRO`), E tarjetas bajo 900 px (`me_cx_tabla` vuelve a la tabla),
F «dos veces» con «Son distintas» por aparato (`me_cx_dup_ok` saca el par de `DUP_IDX`), G semáforo (tocar → la casilla de la tabla del
cierre), H quién tiene el efectivo (`cxRetiro`), I botón en cada aviso (`cxAvisoBtn`), J lo que entró día por día (⚠️ los cobros no tienen
hora), K curva por marca en Proyección (meta: falta dónde cargarla). ⚠️ No calcular nada aparte: todo lee las funciones de siempre.
`tests/test_conta_4jw.js` (38). Bitácora §4jw.

## ✨ Las nueve mejoras (§4js, 10/10, PUBLICADA 10/10 21:51 de Bolivia, `98771b8`; dueño: *«todo está bueno, solo falta pulir el diseño, los colores, animaciones»*)
Bloque `nx*` (CSS `.nx`, el estilo de las fichas de §4jj con su color, franja de la marca y dibujito). Solo completan, avisan o proponen:
- **P1** `nxCliBuscar` (`#nx-cli`): en un pedido NUEVO, el celular o el NIT (≥5 números) completan SOLO lo vacío con el pedido más nuevo de ese cliente; el NOMBRE NO completa solo: propone hasta 3 y se elige «Sí, es este» (dueño, 10/10). Desde §4ju (11/10, PUBLICADA `6e67b9d`) busca con UNA palabra de 5+ letras («MULTICENTER») y perdona un error de tipeo (`nxNomParecido`/`nxDist`); al elegir, el nombre queda como en sus pedidos. «No es él» lo vacía. `NX_CLI_LLENANDO` evita que lo completado vuelva a buscar.
- **P3** `nxMsgCliente`/`nxClienteBloque`: en «✅ Pedido guardado», el mensaje para el CLIENTE y su WhatsApp; al corregir con día/turno nuevo, `nxAvisarCambio`. Línea de logística concreta según día y turno (`nxLlamadaTxt`, dueño 10/10: AM «entre las 9:00 y las 12:00», PM «entre las 14:30 y las 18:30», y que llaman una hora antes).
- **M1** la 5ª ficha `mi-f5` «🔔 Mañana» en Mis pedidos + `#nx-m1`; late desde las 17:00 (`NX_M1_HORA`). ⚠️ «✓ Avisado» es por aparato (`me_m1_avisos`), no va a la planilla.
- **M3** `nxM3`: pasó lo vendido el mes anterior → dona dorada, medalla y papel picado una vez por mes (`me_m3_fiesta`).
- **C1** `nxCierreBajar`: un Excel con Ventas, Cuadre y Productos. ⚠️ Reusa `exportConta`/`exportCuadre`/`pmHojas` cambiando sus controles y
  `buildXlsx`/`downloadBlob`/`toast` por un momento (`nxCierreHojas`, con `finally`): si esos Excel cambian de controles, seguirlos.
- **C2** `nxPstLista`: pagos de ESTE mes (`NX_PST_DIAS`=0, dueño 10/10) sin recibo, sin foto (no efectivo), QR sin banco, sin método o PAGADA sin monto (`c.sinMonto`).
- **A1** `nxSugDatos`: camión que ya va a la zona → parada a ≤4 km → menos paradas. Aceptar = vehículo + primer chofer.
- **A2** `nxRutaOrdenar` en `renderRuta`: por cercanía desde PTF (`mapaRutaOrden`), AM primero; «Como estaba» (`me_ruta_cerca`). Los km NO van al pedido.
- **A3** `nxA3Pintar`: desde las 16:00 (`NX_A3_HORA`, dueño 10/10), cartel en Administración y número rojo en la pestaña (solo aparatos de administración, `me_adm_dev`).
- Números de pestañas: `nxBadges` (desde `updateStats` y cada minuto). `tests/test_nueve_4js.js` (55). Papel picado apagado en Playwright salvo `FX_PRUEBA`.

## 🔎 Revisión del 10/10 con 3 agentes + super + mega (§4jd, PUBLICADA 10/10 09:45, `135ff1e`)
- **Corte 16:30** (`HORA_CORTE`=16.5, dueño: *«48 h hábiles producir, 24 para entregar; si entra luego de las 4:30 las 48 empiezan al
  siguiente día»*). El «✓ Ya pedí» guarda `arr` y `esp` con esa regla (la MISMA del cuadrito: `q.arr||q.f`); id derivado `fy:`+huella
  (producto|día|n) para que dos equipos no lo dupliquen. Las cantidades de Stock siguen con el tiempo medido (dueño, 10/10: *«no, dejá los 5 días»*).
- **Pedidos internos fuera de Contabilidad** (`CONTA_INTERNOS`: ALBA, FABRICA, MULTIESPUMA, MORENO, ALZER, REPOSICION DE ALMACEN);
  en el stock siguieron hasta el 02/11/2026: desde §4od tampoco son demanda del stock (`stockEsInterno` en `stockPedidoUnico`).
- **Número de Eduardo**: solo contra SUS pedidos y número por número (es el N° de pedido del proveedor; cada vendedor tiene su
  numeración).
- Arriba saltea días cerrados (`hdrProximoAbierto`); `dias<=lead` = urgente; camiones sin líneas ✗; la copia a fábrica suma lo marcado
  sin respaldo. Detalle y lo que quedó sin hacer: bitácora §4jd. `tests/test_rev_4jd.js`.

## 📦 Stock con las respuestas del dueño (§4iy, 09/10, PUBLICADA 12:10, `960fdaa`)
- **Piso del tiempo de fábrica** (`stockLeadPiso`, la regla del cuadrito: 48 h + el día de recoger); muestras de menos de 2 días no cuentan.
- **Lo dormido** (sin venta en 30 días, el mes pasado ni este) no se fabrica por «el año pasado» (`stockRangoMes`).
- **La venta de tienda** cuenta para la rotación pero NO baja PTF/Banzer ni la espera el control del Excel (sale del stock de la tienda).
- `PROD_ALIAS`: SOMIER 2P HEAVEN y SOMIER 3 PLAZAS KING HEAVEN = SOMIER ORO. `PROD_ALIAS_MEDIDA` (nombre + medida, solo sin código): ALMOHADA FIBRA SILICONADA 50x70 = CD1403; la 50x90 es otra (CD1459). Publicado 09/10 18:33 (`097c56a`).
- **«✓ Ya pedí»** en el Plan de stock: `STOCK.p` con `ya:1` y `esp` fijo; vale hasta `esp`, se poda a los 15 días. No es el botón «Pedí a fábrica».
- **💡 Para entregar antes** (`stockAsignar` → `soltar`, `revSoltarHtml`): sugiere soltar lo apartado para un pedido más lejano. No cambia marcas.
- Banzer fantasma y lo 🏭 en Moreno: el dueño dijo que no. `tests/test_stock_4iy.js` (23).

## 📚 La hoja «Historial stock» (§4in, 09/10; página PUBLICADA 02:04, `d94ca49`; servidor `2026-10-09-a` lo implementa el dueño)
Una fila por día con lo que dijo el Excel de cada almacén (`histGuardar_`/`histLeer_`; acciones `histStock`, `histStockLeer`), fuera
de «Pedidos»: la celda `__stock__` sigue con sus 3 días. La página la manda sola después de leer (`histStockAlDia`) SOLO si el servidor
es ≥ `2026-10-09-a` (con uno anterior caería en «Rechazos» como «no id»). 730 días, junta por almacén, el Excel más nuevo gana.
`test_servidor` §23, `tests/test_historial_stock.js`.

## 🧾🗑 Página 2026-12-17-d (17/12, PUBLICADA; dueño: «publica todo si está bien»; el servidor sigue 2026-12-16-b)
- **«Partir en dos recibos» se SACÓ de la página** (se usó una vez y podía dejar Bs 140 en vez de 100: eran dos guardados sueltos). En la
  tarjeta del retiro con las dos cosas mezcladas dice «Por ahora se deja así: no lo borres ni lo cargues de nuevo». `test_retiro_doc` §5.
  ⚠️ Una página 16-c abierta sin F5 todavía puede partir: lo frena recién el servidor 2026-12-18-a (rama `caja-tanda1`, sin publicar).
- **«🗑 Borrar el pedido» en la ficha de Mis pedidos** (dueño: *«falta mi botón, solo a mí, Eduardo, borrar pedido»*): solo con Eduardo
  elegido y en SUS pedidos (no ATC, RPT ni filas del sistema; `misVeBorrar`); borra por `fichaEliminar` (la misma pregunta de Administración,
  5 s para deshacer y, con pagos, la contraseña). `tests/test_mis_borrar.js`.

## 📒 La foto diaria de las proyecciones (18/12; dueño: «sí agrégalas a la foto diaria», con la validación de la proyección de Jarvis; PUBLICADO 18/12, servidor y página 2026-12-18-c)
Cada noche, con el MISMO corte del cierre de las 21:15, el servidor (`waPdGuardar_`) deja en la hoja «Proyección diaria» una fila por marca:
vendido, oficial (`waPrLiveFoto_`, curva o ritmo), la lineal (ritmo; `b[g][3]`, nuevo 4.º dato), la «Prueba Heaven» de cupos
(`waCdCapDatos_` → `XC.cap`) y si sus cupos se pudieron verificar; la columna «Propuesta logística» queda vacía hasta tener el cálculo exacto
de Jarvis. Mismo día y marca = se reemplaza. Solo anota: no cambia ningún número. `tests/test_proyeccion_diaria.js` (5).

## 🌙 El bono Titanio: hasta el lunes a las 21:00 (18/12; PUBLICADO 18/12 por orden del dueño («publica») SIN la revisión de Jarvis: página 2026-12-18-b, `main` 60df7f88; servidor 2026-12-18-b con `publicar-gs.yml` = versión 117 de Google, contesta 2026-12-18-b; volver atrás: versión 116 = 2026-12-16-b)
- 🟠 Con lo mismo: «Te cambiaron el día o el turno» ya NO avisa por una ATC y va en ÁMBAR («no afecta tu bono»), no en rojo (dueño, 18/12).
- 🙏 El dueño perdonó a Isabel Robledo los lunes 07/12 y 14/12 (en `__al_dia_sem__`: `r:0` + `perdon` + `antes`, escrito a mano el 18/12).
El dueño (18/12, con la foto del 14/12 de Isabel: la venta 12-098 sin N° a las 08:10, factura F 440 anotada a las 14:40): *«démosle hasta
cada lunes a las 21:00 para arreglar sus cosas; si no, sí pierden el bono»*. Desde el lunes `AL_DIA_NOCHE_DESDE`='2026-12-21':
- la foto de las 08:00 queda como AVISO («Tu día»: «tenés hasta las 21:00 de hoy para arreglarlo»);
- la que decide es la de las 21:00 (`F[lun].n = {t, por}`, adentro de la del lunes en `__al_dia_sem__`), que saca el primer aparato con el
  panel abierto desde las `AL_DIA_NOCHE_HORA`=21 del día de la foto hasta las `AL_DIA_NOCHE_HASTA`=8 del día siguiente;
- sin foto de las 21:00 ese lunes no castiga (como un lunes sin foto); mientras es ese lunes queda «pendiente».
Los lunes de antes siguen con la de las 08:00 (el 14/12 de Isabel NO cambia: decisión aparte del dueño). ⚠️ Misma regla en el `.gs`
(`waAlDiaBonoCumple_`, `WA_AL_DIA_NOCHE_DESDE`): `test_bono_al_dia_gs` §2h-2m compara las dos; `test_bono_al_dia` §7 (la foto sola y «Tu día»).

## 🗑🏬 Borrar con una corrección (D29) y el cierre por tienda (D31) (17/12; PUBLICADO 18/12 dentro de la 2026-12-18-b, sin la revisión de Jarvis)
- **🗑 Borrar no pierde una corrección sin enviar** (D29): «Borrar con deshacer» saca de la cola la corrección del pedido por 5 s y ahora
  la guarda con la intención de borrar (`q` en `LS_BORRAR_PEND`, `borrarPendPoner`). Si el borrado no sale (sin señal, rechazo firme,
  conflicto, la intención vencida) `realDelete` la devuelve a la cola, también tras recargar; si Google no confirma (incierto) vuelve solo
  la que tiene sello (si el borrado sí entró, el servidor la rechaza «borrado»). Nunca encima de una versión más nueva de la cola.
  `tests/test_borrar_correccion.js` (4; 3 rojas contra 17-d); la prueba de Jarvis `mis.cjs` N01–N07 pasa entera.
- **🏬 El cierre de las 21:15 por tienda** (D31): `WA_SUC_VEND` = `VENDEDOR_SUCURSAL` de la página (Patricia Landívar → Ventura Mall,
  también «Carola Patricia Landívar»; Midori Saavedra → Central; Valeria Barboza → Tienda Banzer). `test_wa_cierre_metas` 10a deja de estar
  rojo. ⚠️ Una vendedora nueva va en las DOS tablas. Pendiente (D32): «Carola Patricia Landívar» no entra en Heaven por la marca (en el
  panel se elige como «Patricia Landivar», que sí).

## 🧾🛑 El recibo del retiro tiene que coincidir (24/12; dueño: *«¿por qué permitís guardar un retiro si el comprobante no coincide y tampoco lo marcado?»*; PUBLICADO 24/12, página 2026-12-24-c y servidor 2026-12-24-c)
- Claude lee el RECIBO OFICIAL: `iaComprobantes` con `que:'recibo'` (`IAR_*`, `iarNormal_`; caché `recibo:<foto>` en la misma hoja).
  Página: `RIA`, `riaMirar(r)` = N° impreso (sin ceros) o las notas del concepto, y el monto de la casilla o de las letras; $us con T/C; dos recibos que suman.
- `retFreno` (en `guardarRetiroForm` y `guardarRetiroAmbos`): sin foto, foto de otro recibo u otro monto, recibo ya usado o más plata que las ventas sin recoger → NO se
  guarda; con la contraseña pregunta y queda `rok` {s: `retFirma`, q, t} en los productos del retiro (vale para ESE monto, recibo y foto). Sin poder leer (o en
  dólares sin T/C) se guarda «por verificar». Un chofer sin foto no se frena; los 🤖 del bot no se miran. Corregir solo la observación no vuelve a pedir nada.
- `retirosMal()` (desde `RIA_DESDE`=2026-12-01): lo ya cargado en rojo en Retiros, el Cuadre (`retmal`) y «Para hacer» de Contabilidad, también una venta tildada que
  después borraron; lo que no se pudo verificar (en dólares, sin leer) va aparte en ámbar (`retirosMalTodos`, `pe`). Lo aceptado calla SOLO lo aceptado (`rok.v`, `rok.b`).
  Un comprobante de banco vale solo con «DEPOSITADO AL BANCO» (y una vez; las dos mitades de «Las dos» pueden compartirlo, `riaPareja`). Borrosa o sin el N° a la vista:
  no se guarda. Un retiro de antes de `RIA_DESDE` se corrige como siempre. Servidor: lo que falla se reintenta a los 30 min, 3 veces (`iarReintentar_`). Las fotos las lee solo un aparato con la contraseña o de Contabilidad, una vez. Playwright: `RET_IA_PRUEBA`. `tests/test_retiro_recibo.js`, `test_retiro_recibo_gs.js`.
- 👀 **Quién ve los avisos y dónde** (24/12, dueño: *«solo para administración o contabilidad ver de todos; el vendedor solo ve lo suyo… y salir ahí abajo, no al abrir un retiro solamente»*;
  PUBLICADO 24/12, página 2026-12-24-d): `retAlcance()` ('' = todos con la contraseña o los roles `conta`/`admin`; un nombre = solo lo suyo; null = nadie) manda en `retirosMalTodos` y
  `retirosRepetidos`, o sea también en «Para hacer» y «Revisar antes de cerrar». La caja (`retirosMalHtml(pe, vend)` → `#cua-ret-mal`/`#cua-ret-pe`) sale en el Cuadre, arriba de «Detalle de los
  retiros», con su período y vendedor, y cada renglón lleva «🛑 no coincide» / «⏳ por verificar». Un aparato de vendedora solo pide lo YA leído. $us: `riaTC(obs)` toma el «TC 11,67» de la
  observación; «cien» en letras de un recibo en dólares no son Bs.

## 🤖 La revisión de Jarvis del 23/12, parte D: bot, integraciones y resto (24/12; PUBLICADO 24/12, servidor 2026-12-24-d, página 2026-12-24-e, los dos dashboards y el cargador de correos)
- **K32** lo de `WA_COLA` sale solo si `waColaGuardar_` devolvió true; si no se pudo anotar `WA_HECHO`, no salen los avisos del día y lo de la cola sí. **K43** `bytes_`: los topes de propiedades van en
  BYTES. **K39** `waPost_` → `incierto` (cortó esperando a Meta): la respuesta de Claude y los botones NO se repiten; «❔ no se sabe si llegó». **K08** dos depósitos seguidos = dos avisos; se
  juntan solo las mitades de «Las dos» (mismo N° o la observación). **K61** la lista de vendedores del cierre se acorta juntando («y N más»), nunca cortada.
- **K23** la página manda `cu` {pedido: unidades que ya contó} (`saldoCantConClave`) y `reservaOtros_` cuenta el AUMENTO. **K35** «salió» del GPS mide de reporte a reporte (`s.xr`). **K38** `kRepasoIds_`
  recorre las páginas de Kommo (Heaven y Sueña). **K36** `doSave` con `tr4` y la misma `oref` → `ya_cargado` con el pedido que ya está. **K37** el stock de un correo vuelve por `_i`.
- **K41** `_pagina_rara` en `generar.py` de Heaven y de Sueña; el de Sueña ahora tiene `_FALLAS` y NO publica con una lectura incompleta ni sin «Fecha contrato».
- **K11** `cpvEstado`: una segunda foto de OTRA operación (otro N°, otro monto, que no es de otro pago de la venta) pregunta. **K42** sin lugar en el teléfono, una copia más corta o la anterior, nunca ninguna.
  **K44** `temaDeFecha`/`temaDiaTic`: la página abierta que cambia de tema se recarga sola con las guardas de `verOcupado`. ⚠️ El script del tema sigue usando `d/y/m/dd` más abajo.
- Sin hacer: K24 (ventana ya pasada), K45/K46 (login y fotos privadas: decide el dueño), K47 (solo el cartel de la práctica). Pruebas: `test_jarvis_d_servidor.js`, `test_jarvis_d_pagina.js`, `test_gps` §5a.

## 🧷 La revisión de Jarvis del 23/12, partes A, B y C (24/12; dueño: «sigue con los pendientes de la lista de jarvis»; revisado por Fable, sus 7 hallazgos arreglados; PUBLICADO 24/12, servidor `2026-12-24-c`, página 2026-12-24-c)
- **Mayoristas** (K81-K83): el pago es de ESE cliente: el comprobante que termina de subir después de cambiar de cliente queda en `CBZ.guard[cliente]`;
  una tildada que cambió de cliente (`cbzMayCliente`≠`CBZ.cli`) corta todo; lo que la planilla RECHAZÓ vuelve tildado con su N° y su foto (no está en la cola).
- **Total corto con cobro de más** (K98): `cortoFaltaDe(p)` = lo que falta de verdad, `cortoSube(p, monto)` = cuánto sube el total. ⚠️ Los tres lugares que usan
  `totalCortoDe` pasan por esas dos. **«Las dos»** (K94) compara lo que QUEDA de cada venta (`T.F.bs`), no su monto entero.
- **Borrar** (K57-K60, K73-K75): con un intento perdido, un «no» del siguiente es `incierto`. Lo que quedó en duda va a `me_borrar_duda` (`borrarDudaPoner`) y lo decide la
  planilla en `borrarDudaMirar` (la llama `mergePending`): solo con una lectura pedida ≥ `LECTURA_VIEJA_MS` después: no está → se borró; sigue → vuelve con su corrección. ⚠️ Una corrección SIN sello nunca
  vuelve a la cola a ciegas: crea de nuevo lo borrado. Un retiro en duda no se muestra. Lo que otra pestaña dejó en la cola no se tira.
- **«Las dos» son los dos o ninguno** (K76): `prepararDurable` de los dos ANTES de mandar.
- **Efectivo parcial** (K89): `efeTapar` = `waEfeTapar_`: primero qué cobro es cada tilde, después se reparte EN EL ORDEN tildado (con la planilla del 24/12, 0 de 339 cobros cambian).
- **El mismo retiro dos veces** (K77): `retirosRepetidos()` (persona, monto, tipo y recibo; sin los del bot ni meses cerrados) en Retiros, el Cuadre y «Para hacer» de
  Contabilidad; cargar uno nuevo lee antes la planilla (`retLeerAntes`; Playwright con `RET_LEER_PRUEBA`). ⚠️ Al volver la lectura se guarda SOLO si el formulario es el mismo que se mandó (Fable H1).
  Al borrar un retiro, la foto que comparte con otro («Las dos») no va a la papelera.
- **Bot** (K92): `waErEstPoner_` sin candado no escribe. **Fotos** (K84-K86): los 30 días para la papelera cuentan desde que quedó huérfana (`HUERFANAS_MARCA` en la
  descripción del archivo); lo tirado queda en `HUERFANAS_TIRADAS` y vuelve solo si una fila lo nombra; sin ninguna foto nombrada, el barrido no toca nada.
- Pruebas: `test_plata_mayorista_2412` (24), `test_borrar_en_duda` (27), `test_efectivo_2412` (17), `test_servidor` (425).

## 💵 Efectivo: quién tiene la plata (§4eq)
Cada cobro en efectivo puede decir **quién lo recibió**: la vendedora (sin marca, todo lo viejo)
o un **chofer** (`>Nombre` pegado a la nota en `metodoPago`: `Efectivo 500 @… #1004 >Luis
Pierre %IMG`). ⚠️ Va DESPUÉS del `#` a propósito: un panel viejo lo lee como parte de la nota y
sigue viendo el pago; un separador nuevo antes del `#` le borraba el pago entero. `parseCobros`
→ `c.recibio`, `pagoRecibio(c,p)` = en la mano de quién está. El chofer no hace nada: su cobro
desde la ficha sale con **fecha de hoy** y a su nombre (QR/tarjeta sin nombre: van al banco).
Contabilidad lo marca en «Registrar pago»/«Corregir» (**¿Quién recibió la plata?**). El Cuadre
«Efectivo cobrado vs. retirado» agrupa por quién la tiene (`cuadreEfectivo` → `{filas, fuera}`;
con filtro por vendedora, lo de sus ventas que tiene un chofer va a `fuera` y se dice). El
retiro lista a los choferes en su grupo y pone «Quién retira» = **Contabilidad** solo
(`RETIRA_CHOFER`): **el chofer rinde a Contabilidad, no a la vendedora ni a Eduardo** (dueño,
18/09). `choferesConocidos()` incluye a los que ya no están (Giordano salió de `VEHICULOS` el
18/09; `choferesParaSelect(p)` conserva el guardado en un pedido viejo). No se lleva la mano de
Eduardo. `tests/test_chofer_efectivo.js`.
**💵 «¿Quién recibió el efectivo?» es OBLIGATORIO** (§4ow, 07/11, dueño: *«debe ser obligatorio que los vendedores marquen quién carajo recibió
la plata»*; PUBLICADO 08/11, versión 2026-11-08-a, `529c21a`): en el formulario, cuando entra efectivo (`formEfectivoMonto`), y en «Registrar pago» de Contabilidad, hay que tocar la vendedora
o el chofer; sin eso no se guarda («Para guardar» y el paso del cobro lo piden igual). El chofer va solo en los renglones de efectivo NUEVOS
(`recibioAplicar`; el adelanto suelto nuevo pasa a renglón `~… >Chofer`). No en venta de tienda, ATC/RPT, Eduardo, ROHO ni internos; al editar sin
tocar el efectivo (`EDIT_PLATA0.ef`) no pregunta; el chofer puesto solo el día de la entrega (§4ok-112) cuenta. ⚠️ Un camino NUEVO que anote efectivo
pide lo mismo. Playwright solo con `RECIBIO_PRUEBA`. `tests/test_recibio_obligatorio.js` (21).
**📌 Lo de noviembre sin retiro va APARTE en el aviso del efectivo** (servidor `2026-12-15-b`, 15/12, dueño: *«olvidate de noviembre, noviembre ya está
cuadrado… lo de Isabel esos 980 salga en mensaje aparte, pendiente de ver con Contabilidad, solo me interesa lo nuevo»*): desde el 01/12, lo cobrado hasta
`WA_EFE_APARTE_HASTA` ('2026-11-30') que ningún retiro tapó no suma a «sin recoger» ni al ⚠️ (`waEfeResumen_` → `o.ap`, `R.aparte`); va al final de la
lista del `efectivo_del_dia` («📌 Aparte, a ver con Contabilidad: Isabel Robledo Bs 980 (nov.)», `waEfeAparteTxt_`; la lista se achica para dejarle lugar)
y de la pregunta «efectivo» del dueño. La página (Contabilidad, «Tu día») no cambió. «Ya lo recibí» (`waErPend_`) tampoco lo pide. `tests/test_efe_aparte.js` (10).
**💵🔗 Cada retiro tapa sus cobros** (§4ov, 07/11, dueño: *«¿no cuadra porque ingresó en octubre y se retiró en noviembre?… al darle al efectivo
¿no debería mostrar qué clientes pagaron?»*; PUBLICADO 08/11, versión 2026-11-08-a, `529c21a`): desde `EFE_EMPAREJA` (octubre) el Cuadre empareja cada retiro con los cobros en efectivo
que tapa (`efePareo` = `waEfeCuentas_` del `.gs` 07-f: mismo monto → tira seguida que dé justo, la más nueva primero → del más viejo; mismo
desempate). «Le queda en la mano» = lo cobrado en el período que nadie retiró; ↩️ lo retirado que era de antes, 📅 lo retirado después, ⚠️ lo que
no tapa nada. Fichas, texto, Excel (dos columnas al final) y «Tu día» salen de `cuadreEfectivo`. 👁 El monto cobrado y la ficha «Efectivo (caja)»
abren `abrirEfectivo` (clientes, «¿Se retiró?», qué tapó cada retiro). ⚠️ Si cambia la regla, cambia en los dos lados (`tests/test_efe_pareo.js`).
👆 **«Efectivo por retirar» se toca** (13/11, dueño: *«al dar clic ahí no pasa nada… ¿quién tiene la plata? ¿cuándo, dónde se cobró o qué cliente?»*):
la ficha del Cuadre y «Le queda en la mano» de la tabla abren `abrirEfectivo(q, 'mano')` → `abrirEfectivoMano` (`#efe-mano`): SOLO lo sin recoger
(`efeManoDatos`, de `cuadreEfectivo`), por persona, con día y hace cuántos días, cliente, OC y nota, vendedor, «dónde» (`efeManoDonde`: la tienda de
quien la recibió o «🚚 en la entrega · zona»; el panel no anota el lugar exacto), lo parcial («de Bs X · Bs Y ya retirado»), el faltante del mes
anterior, el último retiro y Copiar. «← Volver al efectivo por retirar» (`EFE_VER_SOLO`). Retirado de más abre la lista de siempre.
`tests/test_efectivo_por_retirar.js` (19). PUBLICADO 13/11, versión 2026-11-13-b.
**💵🔒 La regla del efectivo** (§4ox, 07-08/11, dueño: *«Sí, armá la regla del efectivo así»*; PUBLICADO 08/11, versión 2026-11-08-a, `529c21a`; va también en el `.gs` 07-f, IMPLEMENTADO 09/11): 🔒 `EFE_CERRADO`
(31/10) = lo cobrado hasta ahí sin retiro no se le pide a nadie («🔒 cerrado»; siempre por `efeCerrado(f)`, que exige el mes terminado); cuenta la fecha del COBRO, no la de la venta. Un retiro se lleva solo
cobros de su mes y del anterior que YA habían entrado (de días antes o, ese día, de una venta cargada antes de la hora del retiro; un retiro con la
fecha de otro día = el final de ese día). Orden (`efeTapar` = `waEfeTapar_`): 0. los tildados al cargarlo, 1. mismo monto, 2. tira que dé justo, 3. del
más viejo — hasta el día de gracia (`efeGracia`: primer hábil después de fin de mes) el mes anterior primero, después solo su mes. Lo que quedó de un
mes no cerrado sale como «⚠️ Faltante de <mes>». El formulario del retiro lista los cobros sin recoger con CLIENTE y nota (nunca la OC), tildados como
los tomaría la regla (`efeSimular`); los tildados van en la columna «Garantía» de la fila (`efe:id|día|monto;…`, `retTicksDe`/`retTicksTxt`). Los
avisos del `.gs` cuentan desde `WA_EFE_DESDE` por la fecha del cobro (sin `c.v`). ⚠️ `hhmmBolivia()` es la hora de AHORA (parte del día); la hora de
un `ts` es `hhmmDeTs(t)`. `tests/test_efe_regla.js` (`REAL=<copia>` compara página y `.gs` con la planilla real).
**🧷 Al tildar los cobros de un retiro** (27/11, dueño: *«cómo podemos evitar que pasen estos errores al tildar»*, tras el 21/11: la venta de Bs 2.730
con factura quedó partida 800 / 1.930 entre el recibo no facturado y el facturado; PUBLICADO 27/11, versión 2026-11-27-a): lo tildado que suma MÁS que el
retiro (o que uno de los dos recibos de «Las dos») NO se guarda sin la contraseña (`avisoVentana`; con `UNLOCKED`, pregunta); una venta con remisión
tildada en un recibo Facturado (o con factura en uno No facturado) se marca ⛔ en su renglón y pregunta al guardar (`retDocCruzado`/`retCruzados`); y una
venta que ya está en parte en otro recibo lo dice con el N° de ese recibo (`retCobroAvisos`). `retSetTipo` repinta los renglones. `tests/test_retiro_tildar.js` (11).
**🧾 El N° del recibo escrito sin «＋ Agregar» cuenta** (09/12, dueño con una foto: «no cierra el retiro… no funciona el botón»; página 2026-12-09-c): `retAbsorberNotas` toma al guardar lo que quedó escrito en el campo (también los dos de «Las dos»), sobre una COPIA: si el guardado se frena, el número sigue en su campo y no se suma a un recibo corregido después (revisión de Fable, página 2026-12-09-d); «＋ Agregar» vacío avisa. `tests/test_retiro_recibo_sin_agregar.js` (11).
**🧷 La caja del 19/12** (revisión de Jarvis D17, D21 y D26; página y servidor **2026-12-19-a**, en la rama `caja-v2`): (1) **un tilde de un retiro cuyo
cobro ya no está** (le corrigieron el monto o el recibo: 100 → 10 + 120) se sigue llevando su monto del efectivo de ESE pedido, del más viejo al
más nuevo; si el cobro tildado sigue pero pasó a QR o tarjeta (mismo día y monto, `nc`), no se lleva nada. Antes no tapaba nada y el bot pedía
otra vez esa plata. `efeTapar` (página) = `waEfeTapar_` (.gs), tercera vuelta después de «el mismo cobro» y «mismo pedido y monto». (2) **«Ya lo
recibí» en dos tiempos**: una pregunta nueva primero ANULA la anterior (`waErEstPoner_(de, null)`, con el candado si se puede; si no se puede
guardar, no se manda) y recién enviada se guarda abierta con su `wamid`; cada opción lleva la huella de los cobros que mostró (`waErHuella_`):
si al contestar cambiaron, no anota nada; un texto que CITA un mensaje que no es la pregunta abierta no anota ni cancela nada. (3) **«Corregir
precios y montos» de una venta cobrada de MÁS** (saldo negativo): si «Saldo por cobrar» queda con el número que puso el panel (sin tocar, «0»,
«0,00», «100,00»), el saldo negativo se conserva; para cambiarlo, otro número. `tests/test_caja_1219.js` (25; 16 rojas contra la 18-c).
**🧾 Una venta con NIT es con FACTURA** (27/11, dueño: *«no deberían anotar en remisión si es una venta facturada, por algo en el pedido tiene datos
de la factura»*; versión 2026-11-27-b): `docRemisionNoVa` en `ctaDocGuardar` y `ctaRegDocGuardar` no deja anotar «remisión» si el pedido
tiene NIT (`ventaTieneNit`: 5+ dígitos); para una remisión de verdad, primero se borra el NIT. En el retiro, una venta con NIT anotada con remisión (de
antes) sale ⛔. Con la planilla del 27/11: 147 ventas con factura tienen NIT y solo 3 con remisión lo tenían. `tests/test_remision_nit.js` (7).
**📲 WA_EFECTIVO** (03/12, dueño: *«agrega ese número para que también le llegue el mensaje del efectivo de las tiendas o por recoger»*; `.gs` 2026-12-03-a): propiedad opcional «Nombre:celular, …»; el efectivo de los VENDEDORES (`ef`) le llega a `cfg.efe` = el primero de WA_DUENO + esos (sin repetir); la venta grande y el TR4 siguen solo al dueño (`cfg.duenoEfe`). Y lo de los CHOFERES, «solo lectura» (`efcl`, plantilla `efectivo_del_dia` SIN «Ya lo recibí»; nunca al dueño ni a quien ya está en WA_CONTABILIDAD). Cuentan como equipo (`waEquipoCels_`). El número NO va al repo: se pone con una función en un archivo aparte del proyecto (Propiedades es de solo lectura). `test_wa_efectivo` 3i5.
**🗓️ Un cobro tildado al que después le cambian la fecha** (02/12, el retiro de Ysrael del 30/11: el bot volvió a pedir 690 y Contabilidad cargó un retiro repetido, que se borró): el paso 0 de `efeTapar` / `waEfeTapar_` (`.gs` 2026-12-02-b) hace una segunda vuelta con el MISMO pedido y el MISMO monto sin mirar el día; antes el «mismo monto» le daba el retiro a un saldo viejo. `tests/test_efe_tilde_fecha.js` (16).
**💵🚚 La ficha del efectivo del Cuadre, partida en dos con una vendedora elegida** (12/12, dueño: *«dividí la ficha en 2: efectivo en mano de Juan Pablo y
efectivo en mano del chofer de ventas de Juan Pablo»*; página 2026-12-12-c): «Efectivo por retirar — en mano de <vendedora>» (lo que tiene ella) y «Efectivo en mano del
chofer — ventas de <vendedora>» (`chFicha`: lo que el chofer NO rindió = `falta` del emparejamiento, con cada chofer por su nombre: «sin rendir» / «✓ ya rindió»). Antes
«lo tiene el chofer» sumaba también lo ya rendido (3.460 en vez de 1.980). Sin vendedora elegida, una sola ficha como siempre. Las fichas del Cuadre (`#cua-metrics`)
tienen su propio estilo (blancas, franja de color arriba, «Tocá…» como botoncito); el dueño se las pasa a Jarvis para darles textura y sombras.
**🏦 «Depositado al banco» en el retiro** (21/12, dueño: *«añade la opción DEPOSITADO AL BANCO solo para carola, patricia y fabian»*; página
2026-12-21-f): con Carola, Patricia o Fabián en «Quién ENTREGA» sale «🏦 Depositado al banco» (`retDepPintar`/`retDepToggle`, `RET_DEPOSITAN`), que pone
`RET_DEPOSITO` en «Quién RETIRA» (la misma columna `chofer`: la cuenta del efectivo no cambia) y pide el N° del comprobante del depósito; para otra
vendedora no se guarda. Una vendedora nueva que deposite va en `RET_DEPOSITAN`. `tests/test_retiro_deposito.js` (10).
🔎 (22/12, revisión de lo del 21; página 2026-12-22-a) UN solo depósito por lo facturado y lo no facturado: «Las dos» acepta el mismo N° en los dos (solo
con depósito); el N° de un depósito no cuenta como del talonario. La nota usada como recibo sale del comprobante si cambian a QR o tarjeta
(`compNotaSoloEfectivo`; antes la venta se guardaba como QR sin la captura). Un mensaje del chat sin mandar frena la recarga sola.
**🚚 Los choferes fuera de «Retirado con factura y sin factura»** (27/11, dueño: «saca a los choferes del aviso»; versión 2026-11-27-c): `retDocDeRetiro` con `esChoferNombre(r.entrega)` da `ok` (el chofer rinde todo a Contabilidad) y la fila dice «✓ chofer». `test_retiro_doc` §7.
**🧾 El retiro pide el N° del RECIBO de entrega** (13/11, dueño: *«ahí va el número del recibo que suben la imagen, porque es el recibo donde firma el
vendedor a Eduardo que entregó el dinero… arriba en la lista va tildado qué ventas cubre»*): el campo de siempre (`nota` → `r.notas`, lo usa el control del
talonario) ahora se llama «N° del recibo de entrega»; las ventas que cubre son los cobros tildados (`efe:` en `garantia`). Solo cambian los textos.
🧾📄 **Dos recibos: lo facturado y lo no facturado** (13/11, dueño: *«¿y si tienen dos recibos? 1 de lo facturado y otro de lo no facturado… y que explique
ahí que se refiere si las ventas es con factura o nota remisión»*; PUBLICADO 13/11, versión 2026-11-13-a, `828251f`): «¿De qué ventas es la plata?» explica Facturado = ventas con factura y No
facturado = ventas con nota de remisión (`docVentaDe`), cada cobro de la lista dice «🧾 con factura» / «📄 con remisión» / «sin anotar», y mientras nadie
toque los botones el tipo sale de lo tildado (`retTipoDocs`; `tipoMano`). «🧾+📄 Las dos» (solo en un retiro NUEVO) pide los DOS N° de recibo y cuánto es lo
facturado (propuesto: lo tildado con factura) y `guardarRetiroAmbos` carga DOS retiros comunes (cada uno con su tipo, recibo, monto y cobros tildados; lo
sin anotar va con lo no facturado; la foto en los dos). Frena sin un recibo, con el mismo recibo en los dos o con lo facturado en 0 o igual al total.
`tests/test_retiro_dos_recibos.js` (16). ⚠️ `test_wa_er` §10 guarda el retiro en su propio `page.evaluate`: en la misma llamada a veces se cortaba con
«Execution context was destroyed» (también con la página de antes; la página no navega).
**📒💵 «Mayor y saldos» del efectivo** (§4pf, 09/11, Contabilidad por el dueño: *«cuánto efectivo pendiente de retiro tenía Juan Pablo el 2, el 5 y el 8 de
noviembre…»* → *«En contabilidad se llama Mayor y saldos»* → *«Publica, pero antes que analice Fable»*; revisado por Fable 5.2 y PUBLICADO 10/11, versión 2026-11-09-d, `8ae2aa2`):
botón en la caja del efectivo del Cuadre (`abrirEfectivoFecha`; desde el botón abre de nuevo en hoy y Saldos).
Cada persona es una cuenta de caja (debe = cobró, haber = retiros, saldo): ⚖️ Saldos al cierre de cualquier día y 📒 Mayor de una cuenta o de todas, Copiar
y Excel. `mysMovs` = `efePareo` + «Saldo de antes del 01/10» (`sobra` de los retiros de octubre) + «🔒 Cierre de <mes>» (lo de un mes cerrado que ningún
retiro tapó, el día de gracia): nunca negativo y hoy = el Cuadre. El saldo de antes va el 30/09 (saldo anterior, no debe de octubre). Lo sin recoger de una
cuenta (pantalla y hoja «Sin recoger») = `x.saldo` de `efdDatos` + `mysExtras` (antes del 01/10 − retirado de más): SUMA su saldo. Un retiro que no tapa
nada deja la cuenta en negativo y va APARTE del total (`tot.pos`/`tot.neg`). El Mayor lista las cuentas con `mysCuentas(D, desde)`. ⚠️ Si cambia la regla
del efectivo, esto cambia solo; si el emparejamiento deja de ir en orden de fecha, ya no vale cortarlo por fecha. `tests/test_efectivo_fecha.js` (47).
📅 **«Efectivo por retirar al cierre»** (05/12, dueño, con noviembre de Mirian: *«¿en noviembre no debería quedar mostrando un saldo por retirar… así
como muestra el libro?»*; versión 2026-12-05-a): en el Cuadre de un período cerrado, lo cobrado en él que se retiró DESPUÉS (`o.despues` de `cuadreEfectivo`)
era plata por retirar al cierre: la ficha dice ese total (= el saldo del Mayor al último día) con «✅ X se retiró después, en <mes>» (verde) y, si algo sigue
sin retirar, «sigue en la mano» (ámbar); se toca → `abrirEfectivo('')` (verde) o `abrirEfectivo('','mano')` (ámbar, lo que sigue en la mano). Mirando un DÍA,
el mes del retiro que es el mismo del período no se nombra («se retiró después»); en «Todo» no hay «al cierre». Solo presentación. El texto copiado y el Excel ya lo decían por persona («📅 … se retiró en <mes>», columna al final). Con la planilla del 05/12 la ficha = el Mayor al 30/11 en cada vendedora y en el equipo. `tests/test_cuadre_al_cierre.js` (15; revisión de Fable: Día, Todo, el toque en ámbar y lo que cobró un chofer).
🧾 **«Tu día» se toca** (04/12, dueño): «Vendido en», «✅ Entregado o facturado» y «⏳ Pendiente» abren la lista de esas ventas (`tdLista`, las de `misAnilloDatos`: suman lo de arriba); cada una abre su ficha. Solo mira. `tests/test_tu_dia_listas.js` (6; con `TD_ENT_PRUEBA`).
**💵✅ «Ya lo recibí»: Contabilidad anota por WhatsApp la plata de un chofer** (§4oz, 08/11, dueño: *«Si así está bien / No, sólo para contabilidad»*; va en el
`.gs` 07-f, IMPLEMENTADO 09/11): el efectivo de los choferes a Contabilidad sale con `efectivo_del_dia_boton` (botón «Ya lo recibí», `WA_ER_BOTON`; sin aprobar,
`efectivo_del_dia` sin botón). Tocarlo o escribir «recibí» → «¿De quién?» (`waErPend_` = lo sin recoger del mensaje; botones ≤ 2, lista ≥ 3) → el bot
carga el RETIRO con la fila de `filaDeRetiro` (entrega el chofer, retira «Contabilidad», FACTURADO, `ts` ahora, cobros tildados en `garantia`) con
`doSave` adentro del candado (`waErCargar_`). «Ysrael 500» pregunta y va sin tildes; DESHACER 15 min con el sello. Solo WA_CONTABILIDAD (y WA_PRUEBA con
lo de esto); lo demás de Contabilidad recibe la ayuda. ⚠️ Si cambia `filaDeRetiro` o `efePareo` en la página, cambia `waEr*`: `tests/test_wa_er.js` §10.
🔎 **Revisado con 4 agentes antes de implementar** (§4pa, 08/11): cada botón lleva el id de su pregunta (`er:<qué>:<id>`: uno viejo no carga), lo que
carga o borra relee WA_ER ADENTRO del candado (dos avisos de Meta no cargan dos veces), el retiro tilda SIEMPRE sus cobros del más viejo al más nuevo
hasta el monto y lleva en `nota` las notas de venta y recibos (`waErNotas_`). La 13 A no le escribe a quien RETIRA (`waRetira_` = `fichaRetira`,
`test_wa_er` §10f) ni al cliente del próximo día con camión (le llega el recordatorio). 📅 P1 decidido (dueño, 08/11: «A»): «cómo va cada vendedor» y
todo «a esta altura» del panel comparan los mismos días hábiles (`waVbCorte_` = `pryCorteAltura`); el lunes 09/11 bajan Jonathan y Mirian, no 5.

## ⏰🏭 El último día para mandar a producir (07/12, dueño, con el 11-337: «si armalo y publica»; PUBLICADO 07/12, versión 2026-12-07-f)
Cada renglón de un pedido con fecha (de hoy en adelante, sin ✅, no ATC/sistema/borrador/tienda ni «el cliente avisa») que está ⬜ sin revisar o 🔴 no
hay (`semanaLinea`) y que la revisión automática (`stockAsignar`) no cubre con ningún almacén —o es medida especial—, sin 🏭: `lmpDatos` calcula el
ÚLTIMO día para mandarlo a producir (`lmpUltimoDia`: desde `diaArranque`, con `prodSaleDeFabrica` y `sigDiaHabil`, los plazos del cuadrito). Rojo desde
el día hábil antes del límite (dueño: «1 día»); sin día posible, «ya no llega». «Para hacer» de logística (`lmpHacer` → `lmpAbrir`, «Pedir a más
tardar» + «📦 Abrir») y en Mis pedidos, en el pedido de la vendedora, «⏳ esperando que logística lo mande a producir» (`lmpMisHtml`). Sale de la lista
cuando logística lo marca 🏭. Chip **«🏭 Producir»** al lado de «Semana» (`QUICK_DEFS` k `producir`, todo, parpadea con `lmpDatos().rojo`; versión 2026-12-07-g). Solo mira. Falta el WhatsApp de las 8 y las 14 a Ernesto, David y el dueño (servidor). `tests/test_mandar_producir.js` (8).

## 📥 «Cargado al TR4», solo para Eduardo (07/12, dueño: *«un botón en mis pedidos, exactamente en el perfil de Eduardo… tique lo que ya he cargado al TR4 y lo que no… únicamente para mí»*; versión 2026-12-07-i)
Con Eduardo elegido en Mis pedidos (`misVeNota`): botón «📥 TR4 (N sin cargar)» arriba (`tr4BotonPintar` → `tr4Abrir`: «Sin cargar» y «Ya cargados» con su casilla, «📋 Copiar»), la casilla en cada pedido y en su ficha (`tr4CasillaHtml`, `data-tr4-id`: `tr4Marcar` la repinta ahí mismo; 07-j, el dueño la buscaba en la ficha) y «Para hacer» (`tr4HacerItem`). Entran sus pedidos cargados desde `TR4_DESDE` (01/12), sin ATC/RPT/internos/borradores. La marca es `tr4c` {t, q} en los productos, por `guardarDurable`; `heredarMarcas` la pasa al editar. ⚠️ No confundir con `tr4:1`, que es el aviso por WhatsApp de la revisión de correos (va en el pedido de guardar, no en el pedido). `tests/test_tr4_eduardo.js` (9). 🔎 (07-k, dueño: «para buscar tengo que subir de nuevo» y «lo mismo los vendedores») el buscador de Mis pedidos (`#mis-busca`) va SIEMPRE justo arriba de los filtros Hoy…Todos, pegado arriba al bajar (`.mis-busca-pega`), con «📥 TR4» al lado (`misBuscaLugar`); ya no sube a la barra de «Tu nombre». `test_mis_arriba` 6a-6b cambiaron a conciencia.

## 🚫🔑 Sin autocompletar del navegador (07/12, dueño: *«cómo quito esos llenados de autocompletar… se me escriben nombres, claves que no son»*; PUBLICADO 07/12, versión 2026-12-07-h)
Un script al final de `pedidos.html` pone `autocomplete="new-password"` a toda contraseña y `off` a todo campo de texto, también a los que se arman después (`MutationObserver`, `window.sinAutocompletar`). Chrome rellenaba el buscador de Mis pedidos con «2026» porque lo tomaba como «usuario» de una contraseña guardada. Un campo que SÍ quiera autocompletar lleva `data-autocompletar`. `tests/test_sin_autocompletar.js` (5).

## 🔗 Entregas juntas: APAGADO
🚫 (07/12, dueño: *«deja de juntar las entregas, se están confundiendo… que entren individual y no las junten»*; pasó con Multicenter: las OC 34239, 34318 y 34214 se adelantaron por correo al 01/12, el panel las dejó en su día y se entregaron y facturaron DOS veces; PUBLICADO 07/12, versión 2026-12-07-e): el cargador de correos no adelanta ni junta (`JUNTAR_ACTIVO = False` en `cargar_pedidos.py`, rama de trabajo) y el panel no muestra la caja violeta (`JNT_ACTIVO=false`; las pruebas con `JNT_PRUEBA`). No prenderlo sin que el dueño lo pida.

## 🚚 Los choferes de cada camión, que rotan (§4om, 06/11; dueño: *«Carry Omar-Ysrael · Fotón nuevo Fernando-Luis Pierre · Fotón encarpado
Cristhian-Diego · Fotón insumo Miguel Melgar… Es rotativo sí»*; PUBLICADO 06/11, versión 2026-11-06-d)
- `VEHICULOS` con la lista del dueño; el PRIMERO de cada camión es el que se pone solo al elegir el camión (Carry → Omar). Luis Eyzaguirre YA NO
  TRABAJA (dueño, 07/11; es otra persona que Luis Pierre: un alias que los juntaba se hizo y se deshizo, `6d720d7`/`fd8b621`): sus pedidos lo
  conservan (`choferesParaSelect`, `choferesConocidos`).
- **Rotan**: elegir un chofer ya NO pasa el pedido al camión «suyo» de la lista (`choferCamionSiFalta`: solo pone camión si el pedido no tenía),
  en la ficha (`setChofer`) y en el mapa (`asignarChoferMapa`). El chofer que se muestra de un camión en la fábrica de Eduardo es el de sus pedidos
  (`choferDeCamion`), si no el primero. Los camiones de Administración ya usaban el de los pedidos. `ctaChoferCruce` sigue preguntando con la lista.
- ⚠️ Cambiar la lista = cambiar `VEHICULOS` y las pruebas que nombran choferes (`test_choferes_rotan`, `test_camiones_admin`, `test_chofer_efectivo`,
  `test_chofer_cobro_auto`, `test_ficha_mejoras`, `test_nueve_4js`, `test_patio`, `test_plata_borrar`, `test_fabrica_vida`). `tests/test_choferes_rotan.js` (12).

## ☀️🌙💬📝📄 Buen día, cierre del día, Bloki contesta, revisar observaciones e informe del mes (§4on, 07/11; dueño: *«Todas menos la 116 y 117»*; PÁGINA PUBLICADA 07/11, `9eedc2f`, versión 2026-11-07-c; servidor: la 07-b no se implementó, el dueño implementó directo la `2026-11-07-c` (07/11, §4op) que la trae; volver atrás: ✏️ a la versión anotada Y pegar la 06-d de `ca63dd15…`)
- ☀️ **`vendedora_buen_dia`** 08:30 lun-sáb hábil a cada vendedora de `WA_VENDEDORAS` (sin Eduardo/ROHO/internos; sin nada pendiente no sale) y
  👔 `WA_DUENO` puede tener varios (el dueño PRIMERO y su jefe): a todos el cierre, el reclamo y la alerta de leads; el efectivo, solo al primero (§4or, `.gs` 07-e
  IMPLEMENTADO 07/11, enlace fijo `1eb5c58…`, 6.938 líneas; volver atrás: ✏️ a la versión anotada Y pegar la 07-d de `ff6f932…`). Con más de 50 propiedades la pantalla
  es de solo lectura: el jefe se agrega con una función en un archivo aparte que SUMA al final de WA_DUENO (el número nunca al repo).
  🌙 **`cierre_del_dia`** 21:15 a `WA_DUENO` (desde la 07-d, §4oq: CADA vendedor con «N prod., Bs X», `waCdProds_`, y la v2 con el botón «Ver qué vendió cada uno» → `waCdPide_`/`waCdResponder_` le mandan, como texto, cada vendedor con sus productos sumados y su monto, sin OC ni cliente; también si el dueño escribe «productos»); el mes sale de la última foto de `__pry_hist__`. ⚠️ El `.gs` copia `ventaTotal`, `saldoACobrar`,
  `docVentaFalta`, `fueraDeConta`, `ctaAvAbiertos`, `ctaAvSoloFecha`: si cambia uno en la página, cambia en el `.gs` (`test_wa_buen_dia_cierre` compara).
  Kommo «sin responder» = `/events` sin `filter[entity]` (§4ng), la respuesta del bot de Kommo no cuenta, lo dudoso dice «sin dato».
- 🧽 **Acción `bloki`** (afuera del candado, tope `BLOKI_TOPE_DIA`=30 por día, `IA_ACTIVA` + clave). 💬 En la página, «💬 Preguntame»: stock, saldo
  de un cliente, cupos y entregas con las cuentas del panel (`blokiStock` = `saldoVeredicto`, etc.; «a la mañana» = turno, «mañana» = día); a Claude
  solo con `UNLOCKED` y `servidorTiene('2026-11-07-a')`. Una vendedora ve lo suyo. `tests/test_bloki_preguntas.js` (66).
  🏷️ **El código de un producto** (§4os, página 07-g PUBLICADA `1b14876`; dueño: *«¿y no que Bloki respondía preguntas?»*): «código del cloud 90x190», «¿qué es el CH1220?»
  (`blokiCodigo`): la lista de precios, los Excel de los almacenes (lo que la lista no tiene, `blokiCodIdx().alm`) y, si en ninguno, el histórico
  (`VENTAS_HIST`); en otra medida dice en cuáles hay, con su código. El STOCK también busca en los Excel si la lista no tiene nada (`blokiCandDe`).
  El «no sé» dice qué sí contesta (`blokiQueSe`). `tests/test_bloki_codigo.js` (25). ☁️ El CLOUD en `CODIGOS` (CH2510 90x190 … CH2514 180x190, del dueño) con
  `d:"CLOUD"`: la clave del stock no cambia.
  💬 **Idea 9: siete grupos más** (§4ot, página 07-h PUBLICADA `2c50384`; dueño: *«Idea 9 todas de Bloki»*): mis ventas (= Proyección, a esta altura, meta, la más grande,
  ranking con alcance de todo), cobranza (quiénes deben, efectivo = «Efectivo en tu mano», avisos de Contabilidad, sin factura), mis pedidos (sin stock =
  `semanaLinea`, sin camión/ubicación, «¿cuándo llega el pedido de…?», la semana que viene), productos (precio cobrado de verdad en 60 días, medidas,
  lo más vendido), logística (qué falta cargar = tildes de la Lista de carga, recoger de Moreno, cierre, GPS), «¿qué me falta hacer?» (el «Para hacer»
  de su pestaña, con botones) y el mensaje al cliente (texto + WhatsApp; **Bloki no manda nada**). Todo en `blokiTipo2` y lo que sigue, solo mira.
  🔒 Logística sin la contraseña no ve plata (`blokiPlataLog`). ⚠️ El color de un renglón es `bkp-s*`, nunca `bkp-a` (la burbuja). `tests/test_bloki_mas.js` (59).
- 📝 **Revisar las observaciones** (`obsRevisar`, al final de `submitPedido`): día/turno, cantidades y plata contra lo cargado; «Corregir» / «Guardar
  igual», nunca frena; calla en lo dudoso. ⚠️ El final de `submitPedido` vive en **`seguirAlGuardar`**: algo nuevo ahí va adentro. `OBS_REV_PRUEBA`.
  `tests/test_revisar_obs.js` (72).
- 📄 **Informe del mes** (Proyección → «📄 Informe del mes», solo con la contraseña, `#imes-ov`): 6 hojas A4 con «3 cosas para mirar» por reglas;
  números de `proyeccionMes`/las fichas de Contabilidad/`atciDatos`, nada aparte. `hojasAPdf` es la foto a PDF de los dos informes (ATC y este).
  `tests/test_informe_mes.js` (51).
- ☀️ **Domingo** (servidor `2026-11-07-b`): el «Buen día» sale también el domingo SOLO a las vendedoras cuya sucursal en Kommo está en
  `WA_SUC_DOMINGO` (Mia Plaza, Tienda Banzer); sin Kommo, no sale (`waBdDomingo_`). 🔒 Bloki no le muestra saldos de clientes a Logística sin la
  contraseña (`blokiPlataNo`). 📅 «Sábado en la tarde» ofrece pasarlo al lunes (o el próximo hábil) a la tarde (`obsRevSabMover`, `OBS_REV_MOVIDO`).

## 🛏️💚 El cierre del día con la proyección de cada marca (§4pm, 11/11; dueño: *«separaría cuánto da Heaven y cuánto Sueña en esa proyección»*; servidor `2026-11-11-a` IMPLEMENTADO 11/11 por el dueño, contesta `2026-11-11-a`; página 2026-11-11-a PUBLICADA `0bd8588`)
`waCdPry_` dice la proyección de Heaven y de Sueña que ya trae la foto de `__pry_hist__` (`b`), entre paréntesis y la más grande primero, como
`waPregMesTxt_`. La plantilla no cambia. Volver atrás: ✏️ a la versión anotada Y pegar la 09-a de `fba6325…` (8.087 líneas).

## 🪶 Las almohadas no cuentan como productos en el cierre del día (§4pn, 12-13/11; dueño, con el cierre en la mano: *«No deberían contar las almohadas, inflan los números en cantidad productos vendidos»*; servidor `2026-11-13-a` IMPLEMENTADO 13/11 por el dueño, contesta `2026-11-13-a`, enlace fijo `0f1eefe…`, 8.104 líneas; página 2026-11-13-a PUBLICADA 13/11, `828251f`)
`waCdEsAlmohada_` (`WA_CD_ALMOHADA`: ALMOHADA, ALMOH, ALM, TRAVESSEIRO, NASA, la familia de `stockEsAlmohadaK`): `waCdProds_` no las suma (el «N productos» del
cierre y el «N prod.» de cada vendedor) y «Qué vendió cada uno» las lista APARTE en cursiva, «+ 6 almohadas (no cuentan como productos): …». La plata no
cambia. Sábanas, protectores y lo demás siguen contando (el dueño solo nombró las almohadas). `test_wa_buen_dia_cierre` 5k2, 5a-alm, 5b13.
Volver atrás: ✏️ a la versión anotada Y pegar la 11-a de `0bd8588…`.

## 📥⬆️ El TR4 para todos y comparar con su Excel (10/12; dueño: *«entrega agendada / facturado porque eso debe coincidir con el TR4»*, *«añade lo del botón subido o no subido al TR4 que yo tengo en Eduardo para todos los vendedores»* y *«un botón subir Excel… comprueben si están igual en el panel o si están en el TR4 y falta el panel o qué errores hay»*; PÁGINA PUBLICADA 10/12, versiones 2026-12-10-a/b/c; servidor `2026-12-10-a` con `waFactMes_` publicado con `publicar-gs.yml`)
- 🧾📅 **«🚚 Entrega agendada / Facturado»**: una venta cuenta el día de su entrega agendada o, si ANTES se anotó su factura o remisión (`fdocT`), ese día;
  nunca antes de la carga; solo documentos anotados desde `FACT_DESDE` (01/12). `factDia`/`fechaEntregaFact` → `contaFechaBase` (Contabilidad) y `ventaMes`
  (Proyección y todo lo que la lee). ⚠️ El `.gs` lo copia (`waFactMes_` en `waVentaMes_`, sin publicar): `tests/test_tr4_comparar.js` §1 compara las dos.
- 👥 La casilla «📥 Cargado al TR4» (`tr4c`), la lista y «Para hacer» valen para CUALQUIER vendedor elegido en Mis pedidos (`tr4VeVend`: no ROHO, internos ni
  «👑 Ver todos»), cada uno con sus ventas (ventas de tienda incluidas). No cuenta para el «al día» ni el bono.
  🧾 **Es la MISMA marca que «✅ REGISTRADO» de Contabilidad** (dueño, 10/12: «sí exactamente»): `tr4De` = `regEnSistema`; tildar pone el REGISTRADO
  (`tr4Poner`, con `tr4c` {t, q, r:1} = quién y cuándo) y destildar lo saca; un pago nuevo que saca el REGISTRADO (`registradoSigue`) la vuelve a «sin
  cargar»; desmarcar en Contabilidad (`ctaToggleRegistrado`) saca también `tr4c`. Los tildes de Eduardo del 07 al 10/12 (`tr4c` sin `r`) siguen como cargados
  (`tr4Viejo`, también en `porCargarSistema`).
- 🔒 **Por ahora SOLO con la contraseña de Administración** (dueño, 10/12: *«que los vendedores aún no puedan usarlo… hay mucho que pulir»*; 2026-12-10-c): `tr4CmpVe()` = `UNLOCKED`; sin ella los botones se esconden (`tr4CmpBotonPintar`, desde `mostrarBotonesTodos` y `tr4BotonPintar`) y `tr4CmpAbrir` no abre. Para abrirlo a los vendedores, cambiar `tr4CmpVe`.
- 🧾 **Los vendedores** (11/12, dueño con el Excel de Isabel y el de Sueña: *«¿por nro de factura? ¿cliente? ¿monto?»* y *«ellos a veces no facturan, usan nota de
  remisión»*; página 2026-12-11-c): después de la factura/remisión, el **NIT** (`tr4CmpNit`: 5+ cifras, sin 0/99001-99003) y el **celular** (`tr4CmpTel`: 8 cifras que empiezan
  con 6 o 7; «12345678» no) unen, SIEMPRE con el mismo monto, y no cuentan para «repetidos» (un cliente compra dos veces). La «Ref. Nro.» solo vale si es un número
  (`tr4CmpRefVale`): los vendedores escriben ahí su propia cuenta («OC-39-11-ISABEL»). Con los Excel reales: Isabel 13 de 13 iguales; Juan Pablo (Sueña, 12
  remisiones) 15 de 17 (antes 4 y 8 «parecen»). Lo del panel que no está en el Excel y tiene la factura anotada lo dice («buscala en el TR4»). `test_tr4_comparar` §9.
- 🔎 **Lo de Fable con los Excel reales** (11/12, dueño: *«arma 1, 2, 3, 4 y 6»*; página 2026-12-11-d): (1) el N° del PRINCIPIO de las Observaciones
  («1310 - EF», `tr4CmpRecibo`/`tr4CmpPagoObs`) une contra la nota o el N° de recibo de un cobro (`tr4CmpNumsPed`, clave `r…`) con monto o cliente;
  (2) `R.avisos`: «pagó» en el TR4 y ningún cobro en el panel, recibo tipeado distinto en un dígito (`tr4CmpUnDigito`), y en lo que falta en el panel «el
  anterior o el siguiente sí están» (`d.vecino`); (3) `R.fuera`: la factura/remisión anotada antes de la primera o después de la última del Excel no
  falta (va aparte, gris); (4) «🧾 Anotar en el panel la factura o remisión de N ventas» (`tr4CmpCompletar`: unidas por número, mismo monto, sin
  documento; con el día del TR4; una remisión a una venta con NIT avisa; el mismo N° de factura solo choca en el mismo vendedor o tienda, `tr4CmpDocEnOtra`:
  el talonario es por tienda); (6) «parece» a ±5 días (`TR4_PARECE_DIAS`) con desempate factura↔NIT. «2026/1611» en Ref. no cuenta. `test_tr4_comparar` §10.
- ⬆️ **Comparar con el TR4** (`tr4Cmp*`): Mis pedidos («⬆️ Subir Excel del TR4» y en la ventana del TR4) y Contabilidad → Revisar (el vendedor elegido; en
  Mayoristas, Eduardo). Lee el Excel de ventas del TR4 por los TÍTULOS (dos «Código» y « Vendedor»: vale el primero) y une cada documento con una venta por la
  referencia (`Ref. Nro.`/observaciones contra `nota`), la factura (`F`+`Nro. Factura`) o la remisión (`FR…`+`Nro. Doc.`) contra el N° de Contabilidad, y sin
  número por monto ±1 + cliente + fecha ≤ 10 días («parece»). Dice iguales, otro monto, otro mes, en el TR4 y no en el panel, en el panel y no en el TR4
  (y si estaba tildada), todavía sin entregar, repetidos y anulados aparte. Solo mira; «Tildar las N» pone la casilla de las encontradas. Con el Excel de
  🔎 **Revisión de Fable (10/12), arreglada en la 2026-12-10-b**: el orden es factura/remisión → `Ref. Nro.` → un número de las observaciones SOLO
  con el mismo monto o cliente (sin fechas, celulares ni años: `tr4CmpObsNums`); los repetidos del TR4 por referencia o documento y por vendedor; «parece»
  pide dos palabras del cliente (o el mismo mayorista) y fecha, va APARTE (nunca «igual», no da el cartel verde) y no une un documento con referencia con
  una venta de otra nota; «Tildar» solo lo unido por número, con el mismo monto, sin repetidos y que `tr4Entra` acepte; con «Todos» cada documento solo
  con ventas de su vendedor; el período es el de todo el Excel; «avisa cuándo» va a «todavía sin entregar»; sin fecha no es documento; `tr4VeVend` pide un
  vendedor conocido; los saldos de meses anteriores van con `fechaVentaMes`. Dueño (10/12): Multicenter NO repite OC; la referencia solo la pone Eduardo,
  los vendedores no (con ellos manda la factura o remisión y, sin número, cliente + monto + fecha; el Excel del TR4 no trae productos).
  Eduardo del 10/12: 27 documentos, 23 iguales, 3 «parecen» (Luis Franco y Copacaba, sin referencia), 1 con otro monto. El TR4 no distingue entrega de venta de tienda: el Excel es el mismo para todos (dueño).

## 📅 «Te cambiaron el día o el turno»: el aviso a la vendedora (27/11; dueño: *«¿dónde sale el aviso al vendedor que se modificó el turno o la fecha de entrega? A Isabel le modifiqué una entrega y no sale»* → *«solo en el panel por el momento»*; página 2026-11-27-e)
Antes el cambio solo quedaba en `fH` (la historia del pedido). Ahora `fcvDatos(v, mine)`: pedido SUYO sin entregar, con día de hoy en adelante, cuyo ÚLTIMO
renglón de `fH` es de los últimos `FCV_DIAS`=7 días, lo hizo OTRA persona (`e.q` no es ella) y sigue siendo el día de ahora (`fhClave`) → «Para hacer» en
ROJO (`fcvHacerItem`, después de `crxHacer`) + Bloki (`k:'fcv|…'` en `asisAvisos`). La lista (`fcvAbrir`) dice de qué a qué (`chvFhTxt`), quién, cuándo y
desde dónde, con «Ver el pedido» y «✓ Visto» (`me_fcv_visto`, por aparato: id → hora del cambio visto; un cambio NUEVO vuelve a avisar) y «Ya los vi
todos». No cuenta para el «al día» ni el bono (`alDiaDatos` es aparte). Sin WhatsApp (dueño: por ahora no). Playwright solo con `FCV_PRUEBA`.
`tests/test_cambio_dia_vendedora.js` (14).
🎧 **En una ATC** (14/12, dueño con la captura: *«¿modificaron la fecha de recojo o la de devolución? ¿por qué sale alerta si recién hoy recogieron
y programaron la devolución?»* y *«ATC con contraseña tb quiero ver el historial de cambios»*): la fecha de una ATC es la de SU viaje, así que
programar la devolución movía la fecha y avisaba. `fhAtcViajes(H, p)` dice de cada renglón de `fH` si fue 'prog' (programar la devolución),
'quitar', o un cambio del recojo ('rec') / de la devolución ('dev'); `fcvDatos` NO avisa 'prog'/'quitar' y `fcvCambioTxt(e, vj)` empieza con
«🎧 RECOJO ·» o «🔁 DEVOLUCIÓN ·». «Cambiar devolución» deja ahora «🎧 cambiar la devolución de la ATC» (un «programar» con la devolución ya puesta
también cuenta como cambio). La historia del pedido (`pedHistDatos`) dice «programó la devolución para el…» y «Recojo · / Devolución · …», y la
ficha de la ATC (`verAtc`) la muestra SOLO con la contraseña. Página 2026-12-14-b, PUBLICADA 14/12 (`7b928baa`).

## 🧾 Quién puso o sacó el «Entregado» (§4pl, 10/11; dueño: *«quiero ver quién lo puso o qué pasó»* → *«si armalo»*; PUBLICADO 10/11, versión 2026-11-10-g, `4f830a3`)
El 11-096 (entrega 13/11) salió ENTREGADO en Mis pedidos y no había forma de saber quién: la planilla no guarda historia del ✅. Ahora cada guardado
que cambia `entregado` deja `eH` en cada producto (últimas 8: puesto/sacado, cuándo, quién = `quienEdita()`, aparato `entAparato`, desde dónde
`entDonde`, para qué día). `entHistAnotar` en `guardarDurable` y `apiSave`, contra `ENT_SRV` (`mergePending`/`aplicarSello`); un cambio de OTRA página
sin F5 no se le anota a nadie (`ENT_PROPIO`). Deshacer, reprogramar y Editar no lo borran (`deshDevolver` saltea `eH`, `heredarMarcas` lo pasa). Se
ve en la ficha de Administración y en la de Mis pedidos (`entHistHtml`). ⚠️ Un camino NUEVO que cambie `entregado` llama a `entDonde('…')` y guarda por
`guardarDurable`/`apiSave`. Playwright solo con `ENT_HIST_PRUEBA`. `tests/test_entregado_quien.js` (15; §7b = el `conflicto`, §4py).

## 🎟️ Cupos del camión (§4fh)
- Son **dos bolsas por día**: 12 en 🌅 AM y 13 en 🌆 PM (sábado 15 y solo AM; domingo y feriados cerrados, §4gy).
  `cuposUsadosTurno(fecha,turno)` y el portero del `.gs` (`porteroFecha_`) cuentan **igual**:
  todas las filas de esa fecha **y ese turno**, entregadas incluidas. **Mover un pedido de AM
  no libera lugar en PM.** Lo que va con **fecha vacía a propósito** —ventas de tienda, retiros
  (`__ret_…__`), filas del sistema y borradores de Kommo— nunca ocupa cupo.
- ⚠️ **Un turno puede tener MÁS de los que entran**: administración fuerza uno con la clave
  (`_forzar`, y el `.gs` lo acepta con `forzar:true`). El cartel decía `(12/12)` porque
  imprimía el **límite** dos veces, así que 13 se veía igual que 12 y sacar uno «no liberaba
  nada». Ahora **cuenta**: `(13/12)` + aviso de cuántos sobran. No volver a armar ese texto
  con `lim+'/'+lim`.
- **👀 Ver los N pedidos del turno** (`cupoVerBtn` → `verCuposTurno`/`cuposDelTurno`) abre la
  lista con OC, cliente, zona, vendedora y un botón para abrir cada pedido.
- ⚠️ **El número sale de `STATE`, que puede ser la COPIA del dispositivo** (§4fi): si la última
  lectura falló, el cupo puede ser de hace horas. `cupoViejoAviso()` lo dice ahí mismo, y
  `loadFromServer` ya deja `CARGA_ESTADO='error'` + `ULTIMO_ERROR` (antes solo tiraba un toast
  y el cartel seguía en verde diciendo «Conectado» con el 404 a la vista).
  `desdeCuandoLaCopia()` dice de cuándo es lo que se mira.
- `tests/test_cupos.js` (23). ⚠️ El fixture busca el **próximo miércoles**: con fecha fija o con
  «mañana» se pone rojo los sábados (15 y sin PM) y los domingos.

## 💰 Plata anotada que no se puede perder (§4eu)
- **`p.acuenta` = TODO el adelanto** (anticipo + 2° método del pago mixto, §4ej); la ficha
  de Contabilidad muestra solo el anticipo (`anticipoDe`), así que `aplicarMontos` y la rama
  del anticipo de `ctaGuardarPago` vuelven a sumar `mixtoDe(p)`. Una venta cargada «SÍ,
  pagado» lleva `acuenta` en 0 a propósito (§4cb): no se le inventa uno.
- **El flete cobrado no se reescribe desde el formulario**: `submitPedido` separa `cobrados`
  y `pactados`; el campo mueve solo lo pactado (`monto − envioCobrado`), vaciarlo no borra lo
  cobrado, y `editPedido` marca «¿ya lo cobraste?» DESPUÉS de mostrar el método (si no,
  `pintarEnvioCobrado` lo fuerza a «NO» y guardar sin tocar borraba un flete cobrado entero).
- **`aplicarCobros`**: una venta cuyo precio entero fue el adelanto (objetivo 0) está pagada;
  corregir un cobro SIN monto suma el monto al objetivo (como `ctaAnotarMonto`).
- **🚚 Los tres botones del recargo por entrega** (§4fe): `CTA_TIPO` vuelve a `'pago'` después
  de anotar un flete (si no, el pago siguiente entraba como flete y la venta no se cerraba
  nunca); un cobro PARCIAL deja el resto pactado; **`ctaIdxEnvio(p,i)`** dice CUÁL renglón se
  está tocando (`ae[0]` a secas pisaba el primero: efectivo que figuraba como QR); y 🗑 Quitar
  nombra el total, lista los renglones y junta TODAS las fotos. `tests/test_conta_alta.js`.
  ⚠️ En un test, registrar un pago desde la ficha exige **`CTA_PAGO.comps`**: sin imagen,
  `ctaRegistrarPago` se planta y abre el gato de comprobantes — el pago no se registra.
- **↩️ «Era un pago de la venta»** (§4gr, **publicada el 28/09 a las 18:28**, `bf19fc8`). El dueño: *«no eran recargos por entrega
  sino pagos»*.
  - `ctaEnvioAPago(id, e)` pasa un recargo **ya cobrado** a los cobros de la venta tal cual: fecha, monto, método, banco,
    nota, `>quién recibió` y fotos, sin mandar ninguna foto a la papelera.
  - Usa `aplicarCobros` con el objetivo de antes, así que el total de la venta no cambia y baja el saldo. Hace un solo
    guardado.
  - Si la venta ya figuraba pagada queda «cobrada de más», y se dice.
  - Le pasa `cobrosDe`, no `cobrosReales`: en una «PAGADA sin monto», las fotos del método suelto se mudan al pago nuevo.
  - No aparece en un recargo pactado, ni en una ATC o RPT.
  - `tests/test_envio_a_pago.js` (28; 20 rojas contra `7fe7551`).
- **🗑 Borrar un pago registrado, ✅→📥 el pago nuevo saca la marca, 💵 quién recibió el efectivo** (§4hk, 02/10, dueño: *«hazlo»*, PUBLICADA 02/10 17:26, `5caebd6`;
  `tests/test_plata_borrar.js`, 39, 33 rojas contra `f491137`):
  - **`ctaBorrarPago(id, i)`**, botón «🗑 Borrar este pago» dentro de «✏️ Corregir este pago» (solo con monto > 0 y sin `sinMonto`).
    Un COBRO: `aplicarCobros` con el objetivo de antes (el total no cambia, lo borrado vuelve a «falta cobrar»); si era el 2° método
    del mixto, `p.acuenta` baja al anticipo (la regla de `ctaGuardarPago`). El ADELANTO: se reescribe `metodoPago` sin él, **`p.acuenta=0`**
    (si no, `anticipoDe` lo rearma) y `aplicarCobros(p, cobrosReales, ventaTotal de antes)`; una «SÍ, pagado» (§4cb) vuelve a deber
    el total. Un RECARGO: solo ese renglón (`ctaIdxEnvio`). Fotos a la papelera DESPUÉS y con `borrarFotoSiNadieLaUsa`. El pago de
    mentira (§4fg) se niega. La marca ✅ no se toca y la pregunta lo avisa. No se puede deshacer.
  - **`registradoSigue(p, nuevo)`** (MEDIA-5): `aplicarCobros` compara `cobros.length` con **`cobrosDe(p).length`** (el de mentira
    incluido: anotarle el monto no es un pago nuevo; si el de mentira llegó, `huboSuelto`, cualquier real que lo acompañe sí lo es) y
    `aplicarEnvios` cuenta los cobrados; un pago/recargo NUEVO sobre una venta ✅ la deja «📥 sin cargar» con aviso rojo. Corregir,
    borrar y `ctaEnvioAPago` (**`opts.mismaPlata`**, 4° argumento de `aplicarCobros`) la conservan. En el formulario, `_regFin`
    (`submitPedido`): «SÍ, pagado» con `_nuevos`, un flete cobrado nuevo o un adelanto recién anotado la sacan, y `_avisoPlata` lo dice.
    ⚠️ Una fuente NUEVA de cobros tiene que pasar por `aplicarCobros`/`aplicarEnvios` para heredar esto.
  - **`admQuienRecibio(id, desde)`** (MEDIA-4): `quickCobrado` (tabla) y `markPaid(…,'Efectivo')` (ficha) preguntan quién recibió
    SOLO con `admEfectivoConDuda(p)` = hay chofer y el camión ya salió (`entregado`, o `fechaSalida(p) <= hoy`); «🚚 El chofer» /
    «🧑‍💼 la vendedora» / otro chofer (`choferesParaSelect`) → `admCobrarEfectivo` → **`applyPaid(p, metodo, banco, recibio)`** (4°
    argumento nuevo, `>Nombre` §4eq). Sin chofer o con la entrega por delante, directo como siempre (los fixtures viejos no cambian).
- **🔁 El mismo pago dos veces pregunta** (§4jr, 10/10, PUBLICADA 19:05, `82e869d`; auditoría de Antigravity y Codex): `ctaRegistrarPago` llama a
  `pagoRepetido(p, linea)` (mismo monto, día, método, banco y recibo contra `contaPagos`) y hace `confirm` antes de anotarlo;
  nunca frena. `tests/test_pago_repetido.js`. Y `tests/correr.sh` ahora sale 1 si alguna prueba falla («== HAY PRUEBAS EN ROJO ==»).
- **🧾 El pago de MENTIRA de una venta «PAGADA sin monto»** (§4fg): esas ventas no tienen
  renglón —el campo guarda el método suelto, `Efectivo %IMG`— y `cobrosDe` fabrica uno con el
  monto de **`p.cobradoBs`**, que NO viaja en la planilla (vale 0 apenas se relee la lista).
  Lleva la marca **`sinMonto:true`**, y **todo lo que REESCRIBE `metodoPago` usa
  `cobrosReales(p)`, nunca `cobrosDe`** (`aplicarCobros`, `aplicarEnvios`,
  `aplicarCompsAnticipo`): escribirlo lo volvía un renglón de Bs 0 que `parseCobros` tiraba, y
  la venta quedaba sin pago, sin comprobantes y NO pagada por tocarle una imagen.
  `sueltoDe`/`textoHistorial` le devuelven el método suelto cuando no queda ni anticipo ni
  cobro; `aplicarCompsSinMonto` reescribe SOLO las imágenes (adjuntar no es una operación de
  plata); y si queda algún cobro real, las imágenes del suelto **se mudan al primero** (por eso
  `choCobrarMetodo`/`choQuitarCobro` pasan `cobrosDe`, no `cobrosVisibles`).
  ⚠️ **`ctaAnotarMonto` y `ctaGuardarPago` hacen `delete c.sinMonto` a propósito**: son los dos
  caminos que SÍ lo vuelven un pago de verdad. Si se toca esa marca, dejan de funcionar.
  `tests/test_sinmonto.js` sección 8.
- **🧮 La 2ª vuelta de la auditoría (§4fj…§4fr)** — `tests/test_cuadre_alta.js` y los bloques
  nuevos de `tests/test_conta_alta.js`:
  · **`mixtoDe` es una HEURÍSTICA** (mismo día + mismo recibo que el anticipo, §4ej): la rama
  del anticipo de `ctaGuardarPago` mueve el 2° renglón JUNTO con el anticipo cuando le cambia
  la fecha o el recibo. Sin eso, corregir el recibo —lo que §4ei recomienda— lo volvía
  invisible y la corrección siguiente le borraba los Bs 500 (§4fj).
  · **Una venta ya pagada NO convierte el pago en flete sola** (§4fk): al recargo se va solo
  con `CTA_TIPO==='envio'`; con saldo 0 y tipo «pago» se PREGUNTA y queda como cobro de más.
  · **`p.acuenta = acu + mxM` solo mientras quede anticipo** (§4fl): con `acu` en 0 fabricaba
  un anticipo fantasma y contaba el 2° método dos veces.
  · **El Excel de Contabilidad usa `contaCobrado(p)`** (§4fm), no `totalCobrado`: si no,
  COBRADO + SALDO ≠ TOTAL VENTA (la brecha son todos los adelantos) y no coincide con la
  tarjeta «Ya ingresó».
  · **Un pago sin fecha no es de ningún mes** (§4fn): `cuadreAlertas` lo busca en TODAS las
  ventas, no solo en las del período, y dice cuántos son de otro mes.
  · **Un arqueo sin ningún pago detrás es una diferencia entera** (§4fo): antes quedaba
  huérfano y el panel decía «El cuadre cierra ✅».
  · **La ventana «✅ Guardado» se repinta en ámbar si el servidor rechazó** (§4fp):
  `aplicarCobros`/`aplicarEnvios` devuelven la promesa y `pagoWaEstado` la mira.
  · **Corregir el adelanto desde el FORMULARIO conserva fecha, recibo y `>chofer`** (§4fr) —
  ⚠️ solo cuando el adelanto YA ERA un renglón del historial (`_antPrev`); una venta NUEVA con
  «A cuenta» sigue guardándose como método suelto.
  ⚠️ En un test, `editPedido` termina de llenar el formulario UN TIC después: esperar ~150 ms
  antes de tocar `f-acuenta`, o se mide «guardar sin tocar la plata», que es otro camino.
- **🧮 Lo que quedaba del cuadre (§4fs…§4fw)**, también en `tests/test_cuadre_alta.js`:
  · **Lo cobrado se suma SIEMPRE** en el parte del día, la vista del chofer, la rendición y el
  reporte (§4fs): con `if(p.pagado) cob+=…` un cobro parcial valía Bs 0. No volver a poner esa
  guarda: lo PENDIENTE sí sale de las no saldadas (`if(!p.pagado) pend+=saldo`).
  · **«Sin método anotado» no es banco** (§4ft): `cuadrePorForma` marca `sinMetodo` y va en su
  propia tarjeta ámbar, no en «Bancos y tarjeta».
  · **Un `ts` se lee en hora de Bolivia** (§4fu): `contaFecha`, `atcEntro` y
  `rptFechaSolicitud` usan `isoDeTsBolivia(ts)` (UTC−4 fijo, sin horario de verano), no
  `isoLocal(new Date(ts))`. `todayStr()` sigue siendo el reloj del dispositivo a propósito.
  · **Con algo en «Buscar», las tarjetas y el Excel de Ventas lo dicen** (§4fv): «solo lo que
  coincide con…» y el archivo `…-SOLO-<búsqueda>.xlsx`. En el Cuadre la búsqueda filtra solo la
  tabla y lo aclara al lado.
  · **«Productos del mes» muestra lo conocido** con «Incompleto» en vez de «Sin dato» (§4fw,
  `productos-mes.js`, `?v=20260923a`).
  · ⚠️ **Espera al dueño**: «Entrega» corta por la fecha PROGRAMADA (se le explicó el 10/11 y quedó como está). El SALDO crudo del
  Excel se deja **a propósito** (es lo que hace cerrar cada fila desde §4fm).
  · ↩️🏦 **Lo devuelto y los bancos en el Cuadre** (07/12, dueño, con noviembre de Andrea: *«¿le quitaste los 770 devueltos?… en vez de la ficha Sueña debería mostrar dinero devuelto… es como si no hubiera entrado ese dinero»* y *«al dar clic debería mostrarme las ventas que entraron por banco y tarjeta»*; PUBLICADO 07/12, versión 2026-12-07-c): las fichas «Entró», «Efectivo (caja)», «Bancos y tarjeta» y las marcas muestran lo que ENTRÓ (sin las devoluciones, `dev:true` de `cuadrePagos`), y abajo dicen lo devuelto y el neto. La ficha **«↩️ Dinero devuelto»** (entró − devuelto = neto) va con una vendedora elegida en lugar de la marca vacía, y en «Todos» si hubo devoluciones. «Bancos y tarjeta» se toca → `abrirBancos()` (los pagos por forma, como cada extracto, y lo devuelto aparte; «← Volver a bancos y tarjeta», origen `bco`). El cierre por forma de pago, el texto y el Excel siguen con la salida en negativo (el extracto la muestra). `tests/test_cuadre_devuelto.js` (10).
  · 📊 **El Excel del Cuadre va en DOS hojas** (§4pk, 10/11, dueño: *«si arregla lo del excel»*; PUBLICADO 10/11, versión 2026-11-10-f, `261f139`): «Cuadre»
  = SOLO los pagos (la columna MONTO se suma entera; ⚠️ ni una fila más ahí, ni total ni nota) y «Cierre y efectivo» (`CUADRE_HOJA_CIERRE`)
  = cierre por forma de pago (con encabezado, columnas A-E), efectivo cobrado vs. retirado y detalle de los retiros. En el cierre del mes la
  2ª se llama «Cuadre (cierre)». Una prueba que lea el cierre o el efectivo del Excel junta las hojas. `test_rev2_cuadre` §8.
- **💰 Los ocho botones de plata (§4fy)**, `tests/test_botones.js` (50; 42 rojos contra el panel viejo):
  · **El chofer toca SOLO lo suyo**: `cobroDeLaPuerta(c)` = sin recibo, sin imagen, con monto, ni
  anticipo ni flete ni `sinMonto`. ↺ y ✕ de su ficha no pasan de ahí (antes ↺ hacía
  `aplicarCobros(p,[])` y se llevaba el QR registrado por Contabilidad y el 2° método del mixto).
  · **Nunca `apiBorrarFoto` a secas sobre una imagen de pago**: `borrarFotoSiNadieLaUsa(fid)`,
  DESPUÉS de reescribir el renglón. El flete «¿ya lo cobraste? SÍ» del formulario comparte el id
  con el pago de la venta.
  · **El formulario no reescribe fletes cobrados**: quedan tal cual y el campo mueve lo pactado. Solo
  el renglón ÚNICO con el control **a la vista** se corrige como en §4eu (SI/NO y monto). Poner
  menos de lo cobrado en varios renglones pregunta (se corrige en Contabilidad) — `_cancelarEnvio`.
  · **`ctaIdxEnvio` devuelve la posición en `enviosDe(p)`** (que trae los pactados), no el n-ésimo
  cobrado. Todo `COMP_DESTINO` de flete lleva `e`.
  · **Todo lo que repinta la ficha con un pago a medio cargar llama `ctaPagoRecordar()` antes**
  (📎, ✕, ✅, ✏️, ✏️ flete), y el monto se recuerda solo si difiere de `data-def` (el que puso el panel).
  · `submitPedido` repone ✅ REGISTRADO si el pedido ya la tenía.
  · Ni una ATC ni una RPT se cobran (`noSeCobraTxt`), y el 📱 QR de la ficha de Administración va
  con banco (`bancosParaCobrar`).
  · MEDIA-4 (💵 de Administración dejaba el efectivo en la vendedora aunque hubiera cobrado el chofer) y MEDIA-5 (un cobro
  nuevo sobre una venta ya ✅ no avisaba) quedaron hechos el 02/10 (§4hk, arriba: `admQuienRecibio`, `registradoSigue`).
- **§4fz (informe de la otra herramienta)**: corregir el **2° método del pago mixto** actualiza
  `p.acuenta` (`mixtoEn`, antes y después del cambio; «SÍ, pagado» sigue en 0, §4cb) — el
  formulario sumaba 4.790 en vez de 4.990. ⚠️ **§4fz-b: el pago mixto es SOLO con el anticipo
  escrito («~», `anticipoEscrito`)** y `mixtoEn(a, cobros, p)` exige que «A cuenta» cierre con los
  dos: con un adelanto reconstruido de `p.acuenta` (venta de antes del «~»), un cobro del mismo día
  y recibo «parecía» el 2° método y corregirlo inflaba el total 3.000 → 3.600. `ctaGuardarPago`
  toca `p.acuenta` solo si el renglón ERA el 2° método antes (sin la fecha que rellena
  `ctaCobrosConFecha`). `tests/test_mixto.js` §4c. El **cierre por forma de pago** sale de
  `cuadreCierre()` para la pantalla, el texto y el Excel (con los arqueos SIN pagos, §4fo, y la
  diferencia total). El botón de Contabilidad dice **«Entrega agendada»**: es `p.fecha`, que se
  reescribe al reprogramar.
- `tests/test_conta_alta.js` (`PEDIDOS=…` para los dientes contra un panel viejo).
- **🔎 La revisión de Fable de Contabilidad (21/11)**: una venta YA pagada que se vuelve a cargar «SÍ, pagado» (partir un QR en QR + efectivo,
  cambiar el reparto) rehace los renglones con el día del primer pago de antes (`_diaPagoPrev`), nunca con hoy (se mudaba de mes en el Cuadre);
  «¿ya lo cobraste?» del recargo recuerda el «SÍ» mientras no hay cobro a la vista (`pintarEnvioCobrado` → `w._sinCobro`; fijarlo a propósito va
  con `envioCobPoner`); bajarle el monto al único pago de una «SÍ, pagado» deja «A cuenta» = ese pago (`_sigPagada`); el bot compara el saldo
  contra 0.005 (`waSaldo_`). `tests/test_conta_fable_21.js` (13; 8 rojas contra lo de antes).
- **⏳ «Falta cobrar» se toca y dice quiénes son** (§4hr, 06/10, PUBLICADO 06/10 12:37, `3443703`; dueño: *«contabilidad no sabe qué clientes son»*): la ficha
  «Falta cobrar» de Ventas, «⏳ Con saldo» del resumen y «Por cobrar» del Cuadre (`mcToca`) abren **`abrirPorCobrar(origen)`**
  con la MISMA cuenta que la ficha (`porCobrarDatos`: Ventas = `contaFaltaCobrar` sobre `contaLista()`; Cuadre =
  `cuadrePendientes()`), armada al abrir, de la más vieja a la más nueva. Un cliente abre su venta con «← Volver a la lista»
  (`POR_COBRAR_VOLVER`, solo si se abrió desde la lista con la ventana abierta). «Revisar antes de cerrar» tiene el aviso
  `k:'cobrar'` (`sev:'plata'`, abierto): antes la deuda solo salía como «entregada y sin cobrar», y los choferes no marcan ✅.
  ⚠️ Una ficha NUEVA que tenga que abrir su detalle va con `mcToca`, no con un `onclick` pegado a mano. `tests/test_por_cobrar.js` (24).
- **Los chicos de §4ew** (13 MEDIA/BAJA, `tests/test_medias.js`): `p.cobradoBs` NO viaja en
  la planilla — toda cuenta de «cobrado» usa `totalCobrado(p)`; en «👑 Ver todos» el efectivo
  va a `p.chofer`; la foto de la entrega reintenta una vez tras `conflicto` y el «✓» sale con
  el `ok`; `cambiarTurno` en día cerrado y `quitarProgramarDevAtc` van con `forzar`;
  `showPagoWhatsapp` recibe el índice del cobro (los recargos van al final); `cuadreTexto`/
  `exportCuadre` no comparan con el arqueo con filtro por vendedora; `borrarRetiro` mira la
  respuesta; `loadFromServer` con `conTopeDuro`; `admVerRptAtrasadas()`; «Hay» =
  `max(0,deposito)+…`; buscador con `sinTildes()`.
  ⚠️ En un test, `showView(...)` dispara un refresco con la foto de STATE de ese momento:
  esperar ~120 ms antes de armar el fixture o el `list` tardío lo pisa.
- **«Mañana» de entrega = `proximoDiaEntrega()`** (§4ex): mañana, saltando domingos y (§4gy) feriados.
  Va en todo lo que mira el camión (chofer, carga, ruta, mapa, faltantes, parte, WhatsApp,
  Excel, estadísticas); el formulario, «Cerrar día», la recogida de Moreno y el importador de
  ROHO siguen con `tomorrowStr()`. Un test que arme un pedido «para mañana» y lo espere en el
  chip «Mañana» tiene que usar `proximoDiaEntrega()` o se pone rojo los sábados.
  `tests/test_sabado.js` (reloj clavado).

## 🔎 La revisión con cuatro agentes del 25/09 (§4ga): lo que quedó y hay que respetar
- **Agosto «entregado»** (pedido del dueño): `herramientas/marcar-entregados-agosto.gs`, archivo APARTE que el
  dueño agrega al proyecto de Apps Script (➕ → Secuencia de comandos), **nunca adentro de Código.gs**, y corre
  desde el editor (`verPendientesAgosto` → `marcarEntregadosAgosto` → `deshacerEntregadosAgosto`). Anda con el
  `.gs` 20-a y con el 23-b (usa `getSheet`, `rowToRec_`, `HEADERS`, `REV_COL`…). ⚠️ **Todos los archivos de un
  proyecto de Apps Script comparten los nombres**: uno repetido pisaría al de Código.gs. Desde esta sesión NO hay
  salida a Google (el proxy rechaza `script.google.com`): no se puede escribir la planilla desde acá.
  `test_servidor.js` §13 lo prueba contra los dos `.gs`.
- **Plata**: `CTA_FORM_ENV` — el botón de la ficha de Contabilidad hace lo que dice el bloque (venta pagada =
  bloque del flete); la pregunta de §4fk queda para «💵 Pago» visto y la venta saldada en otro lado. El **💰✓ de
  Administración solo deshace cobros de la puerta** (`cobroDeLaPuerta`). `aplicarMontos` usa `cobrosReales` +
  `textoHistorial` (§4fg) y no desmarca una «PAGADA sin monto». El formulario conserva día y recibo del adelanto
  también en el MIXTO, y fecha el monto de una «PAGADA sin monto» el día de la venta. «Corregir precios y montos»
  lee con `parseMonto` («1.500» = 1500). ⚠️ El FORMULARIO todavía lee `f-acuenta`/`f-saldo`/`f-cobrado`/
  `f-envio`/`f-monto2` con `parseFloat` (pendiente, §4ga). Excel del Cuadre: columna «RECARGO POR ENTREGA» al
  FINAL (no mover las otras).
- **ATC/RPT en la puerta**: `noSeCobra(p)` va ANTES de `sinMontoAnotado` (tarjeta del chofer, hoja de ruta,
  fichas); `choCobrarMetodo` se niega. Todo camino que mueva fecha o turno de una ATC que vive en su devolución
  pasa por **`atcSeguirViaje(p, antes)`** (`antes` = `atcViajeDevolucion(p)` medido ANTES de mover — §4gd: con `atcEnDevolucion` una devolución ya entregada quedaba en el día viejo). El ✅ marca
  `rfAuto` y destildar saca solo eso.
- **La cola**: `flushPending` saca de la cola SOLO lo que se mandó y sigue igual (JSON de antes de mandar).
  ⚠️ **Nunca volver a `setPending(remaining)`**: pisaba lo que entraba mientras se mandaba. Un borrador de Kommo
  completado que espera en la cola NO vuelve a la bandeja (`borradorEnColaComoPedido`) y no se puede descartar.
- **Formulario**: una «Ubicación de Google Maps» que no se entiende FRENA el guardado (vacía es válida; la que no
  se tocó se guarda como estaba). `metodoFormulario` devuelve `comps` también en el método suelto, y
  `descartarImagenesSinPegar` no borra una imagen que algún pedido nombra (`fotoEnUso`). `heredarMarcas` pasa
  `prodF`/`prodR`. El «ok tardío» toma la OC de la fila si el servidor la renumeró.
- **Stock**: `stockMigrar` NO re-resuelve por nombre las claves de un código que el catálogo no conoce (salen del
  `cod` de cada foto); 🔗 Unir mueve también `g[..].u` y el `rs` de las recogidas, y `stockClaveInv` sigue la
  unión. Existencias sin la hora en el nombre: «ya incluye las entregas del día» arranca SIN marcar (§4cn).
- Pruebas nuevas: `test_rev_conta.js`, `test_rev_entregas.js`, `test_rev_stock.js`, `test_rev_pedidos.js` (todas
  con reloj clavado). ⚠️ **Una prueba que arma pedidos «para mañana» y mira un filtro de MES se pudre los días 29-30**:
  mirar en «Todo» o clavar el reloj. ⚠️ Los agentes con `isolation: worktree` arrancan de `main`, no de la rama:
  decirles que se muevan a la rama antes de empezar.
- **Esperan al dueño** (§4ga, «Quedan para decidir»): Moreno con unidades fantasma si se entrega una línea 📥 sin
  anotar la recogida; recojos de ATC en «A cargar»; sacar un pedido de un día cerrado sin clave; la celda de 50.000
  del stock (podar `STOCK.p` recibidos); `ocAutoGs_` sin RPT (exige republicar).

## 🔎 La revisión por pestaña del 26/09 (§4gb): lo que hay que respetar
- **Plata tipeada**: todo campo de plata es `type="text" inputmode="decimal"` (con `type=number` Chromium tira
  la coma: «1500,50» valía 150.050) y se lee con `parseMonto` (`montoForm` en el formulario); el signo menos se
  mira con `montoNegativo` y FRENA. Lo que el panel escribe en esos campos va con `r2`. Un campo de plata NUEVO
  va igual. Cantidades: enteros ≥1 (`cantidadesMal`).
- **Chofer**: desmarcar ✅ pregunta; el ✅ que choca se reaplica una vez (la plata no); el flete pactado se ve en
  la tarjeta pero lo registra la vendedora (§4ai). **Sin señal**: `rechazoPerdido` anota qué se perdió en un
  conflicto y `choRechazosHtml` se lo dice al chofer hasta «Ya lo revisé» — no se reaplica solo, a propósito.
- **Cerrar día relee la planilla** antes de reescribir `__dias_cerrados__` y aplica solo `CIERRES_CAMBIOS`.
- **ATC**: cerrar/reabrir desde «Anotar avance» mueve el ✅ si vive en su devolución (`atcEntregadoComoEnt`); el
  comodín va en `atcChip`/`atcComodinAviso` (un solo lugar).
- **Stock**: «Conté a mano» parte de lo calculado para hoy y conserva `c.cod`; una recepción `nr` (el Excel del
  origen ya no la tiene) suma acá sin restar del origen.
- Pruebas: `tests/test_rev2_*.js` (8), `test_montos_texto.js`, `test_chofer_sin_senal.js`.

## 🔎 La tercera vuelta del 26/09 (§4gc): lo que hay que respetar
Publicada el 26/09 a las 10:11 de Bolivia (`main` = `a8e3c5e`), junto con §4gb, con el servidor 20-a todavía
implementado.
- **`parseMonto` ignora los separadores de las puntas** («Bs. 1.500.-» = 1.500; antes 0,10) y, con separadores
  repetidos, toma el último como decimal. ⚠️ «.50» vale 50. Un campo de plata de texto deja entrar lo que se pega
  de WhatsApp: cualquier cambio a `parseMonto` se prueba con esos textos (`test_rev3_plata` §1).
- **`rechazoResuelto(id, t0, que)`**: un reintento que volvió a poner algo (el ✅, una foto) saca SOLO eso del
  rechazo; lo demás que se perdió se sigue diciendo. Nunca borrar el rechazo entero.
- **La recepción `nr` deja una marca en `g[de].rs` con 0 unidades (`nr:1`)**: es lo que frena a una página vieja
  que no conoce `nr`. No sacarla.
- **Las filas que se reescriben ENTERAS** (`__dias_cerrados__`, `__carga_chk__`) van por `REESCRITAS`:
  - se relee la planilla y se aplica solo lo tocado acá (`CIERRES_CAMBIOS`/`CARGA_CAMBIOS`);
  - en la cola llevan `_cambios`, que no viaja a la planilla;
  - `flushPending` las rearma con `mandarReescritaDeCola`, y sin lectura NO se mandan;
  - una fila nueva de ese tipo va ahí, no por `queuePending` a secas.
- **ATC**: `rec` vale solo mientras hay `pdev`, y «Quitar la devolución» repone `rturno`. `atcViajeDevolucion`
  (con el ✅ puesto) vale para mostrar y, desde §4gd, para el `antes` de lo que MUEVE la devolución.
- **«Corregir precios y montos» recuerda lo tipeado** (`ctaMontosRecordar`, igual que `ctaEditRecordar`);
  cancelar «¿borrar el pago?» repone «A cuenta». **`tsFmt` va en hora de Bolivia.**
- **Cuadre**: `setCuadreArqueo` guarda enseguida y repinta un instante DESPUÉS. Repintar dentro del `change` le
  saca el foco al campo siguiente.
- **Stock**: `stockEntradaVale` manda por hora cuando hay hora de los dos lados, y la entrada que sale de una
  recepción lleva su `ts`.
- La hoja de ruta dice el flete pactado (`cobroRutaTxt` → `f`) con las palabras de la tarjeta del chofer.
- Pruebas: `tests/test_rev3_*.js` (6) y `test_noborra` (el cancelar).

## 🔎 La revisión de Codex del 26/09 (§4gd): lo que hay que respetar
- **Plata tipeada: `montoError(t)` ANTES de `parseMonto`** (el texto entero: «1e3», «12abc», «.50», dos números,
  cualquier signo menos —`montoNegativo` ve los ocho, también «Bs -1500»—). Un campo de plata NUEVO frena con
  `montoFrena(el, nombre)`. Lo que se lee de la planilla NO pasa por ahí. Lo que el panel propone en un campo, con `r2`.
- **`rechazoPerdido`** compara cobro por cobro (método|monto|fecha|quién recibió) y cada cobro de la planilla vale
  por uno. El cartel del chofer (`choRechazosDe`) no se vence, es de cada chofer y el tope no tira lo no revisado.
- **`choEntregado` reaplica el ✅ solo sobre el MISMO viaje** (fecha + `atcViajeDevolucion`): si lo movieron, no
  marca y lo dice (`perdio.movido`).
- **Días cerrados y tildes de la carga con sello**: cada guardado va con `REESCRITA_REV` (`reescritaConSello`) y
  `{juntar:true}`; ante `conflicto`, `reescritaJuntarYGuardar`. El `.gs` **2026-09-26-a** (`SISTEMA_JUNTA_OPCIONAL`)
  compara el sello SOLO si llega `juntar`: un panel viejo no se traba. Con la 23-b sigue como antes. Página
  publicada el 26/09 a las 11:27 (`e2e613a`) y servidor 26-a implementado ~11:35. ⚠️ Una fila
  nueva que se reescriba entera va por `REESCRITAS` y este camino. `tests/test_codex26_cierres.js` (el `.gs` real).
- **Existencias**: la hora sale del nombre (también con guiones) o del pie (`existHoraDePie`). Hay UN solo depósito
  de fábrica (`STOCK.c`): hacer «log» a otro almacén pregunta antes.
- **Banzer es depósito de salida** (dueño, 26/09: «salen camiones de Banzer y de Productos Terminados; solo de
  Moreno hay que ir a traer»; carga separada en dos bloques). Hecho en §4ge (ver la sección siguiente).
- Pruebas: `test_codex26.js`, `test_codex26_cierres.js`, `test_rev4_montos.js`, `test_rev4_atc_flete.js`, `test_servidor.js` §14.

## 🚚 Banzer, depósito del que salen camiones (§4ge, 26/09)
El dueño: *«salen camiones de la banzer y de productos terminados fábrica; solo de moreno hay que ir a traer»*.
**Publicado el 26/09 a las 17:15 de Bolivia** (`main` = `39b833c`), sin tocar el servidor (sigue 2026-09-26-a).
- **Quién es de salida lo dice UNA función, `almEsSalida(nm)`**: el rol elegido al subir el Excel
  (`STOCK.al`: `'sale'` o `'trae'`) manda; con el `'otro'` de antes decide `ALM_SALIDA=['Banzer']`. IM/Industrias
  Moreno y el de fábrica nunca son de salida. `RECOGER_EXTRA` quedó vacío.
- **La marca**: «✔ hay en Banzer» = `chk:'ok'` + `chkDe` (el nombre del stock); partida, `chkDes` (lo de acá con
  `de:''`). El TIPO de cada parte lo da el lugar, no la letra (`prodPartes`: `aca`/`sale`/`trae`). `prodHay(x)` = se
  carga (acá o Banzer); `esRecoger(x)` = hay algo que ir a BUSCAR. ⚠️ Nunca volver a `x.chk==='im'` a secas para
  decir «recoger», ni a `x.chk==='ok'` para decir «hay acá».
- **Marcas viejas «📥 Banzer»**: se leen como ✔ Banzer sin reescribir la planilla, salvo que tengan una recogida de
  Banzer anotada (`saleRecogidaViva`): esa sigue como recogida hasta cerrarla (si no, se descontaba dos veces).
- **Cuentas**: lo entregado desde Banzer baja `STOCK.g[Banzer]` (`salSale`, misma regla de fecha que acá con su propio
  `g[nm].inc`); lo disponible para cargar es **`stockHaySalir(o)` = acá + Banzer** (proyección, pedir, Qué producir,
  plata parada). `deposito` sigue siendo solo acá; `enOtros`/«traer» solo lo de ir a buscar.
- **Revisión automática**: orden del dueño intacto (acá → Banzer → IM, «cubre entera» primero); `tomarIM` con
  `solo` (true = solo salida). `cambia` compara lugares con tipo (`partesMismosLugares`); la marca vieja → ✔ va
  como `migra` y no cuenta como «contradice a una persona».
- **Lista de carga**: «🏭 Cargar en fábrica» (claves de SIEMPRE) y «🏪 Cargar en Banzer» (clave `…|@Banzer`, 4° pedazo
  de `cargaChkKey`), podadas por `textoCargaChk` como siempre. Chofer, ruta, WhatsApp y Excel: `prodSaleTxt`.
- **Al publicar, todos F5**: una página vieja lee «✔ Banzer» como «✔ acá» y al corregir el pedido pierde el lugar.
- `tests/test_banzer_salida.js` (77; 62 rojos contra `e2e613a`). `test_banzer.js` arranca con la configuración de antes
  (`ALM_SALIDA=[]`, `RECOGER_EXTRA=['Banzer']`) para seguir cuidando varios almacenes de ir a buscar.
- **Revisión del 26/09 a la noche (§4gf, publicada 19:38, `2c777fe`)**: `normNombre`, `stockNorm` y `stockAlmLimpio` **recuerdan su resultado**
  (memo con tope): tienen que seguir siendo PURAS (mismo texto → mismo resultado, sin leer nada de afuera). Con eso la
  lista de carga de «Todos» con 900 pedidos bajó de ~1 s a 0,16 s. `leerStock` repone `g[nm].inc` desde el historial
  (`STOCK.h`, mismo almacén/día/hora) cuando una página vieja lo borró. `tests/test_rev_banzer.js` (25).
- **Orden dentro de los almacenes, confirmado por el dueño (26/09, 19:35)**: «el que la cubre entera» SIGUE antes que
  Banzer (0 acá, 3 Banzer, 5 IM y un pedido de 4 → los 4 de IM). No cambiarlo sin que lo pida.
- **Decidido por el dueño (26/09, 17:14)** — no cambiar sin él: una «📥 Banzer» de fecha pasada se da por salida (como
  cualquier ✔); NUNCA se trae de Banzer a fábrica (sin recogidas desde Banzer); el bloque de Banzer va bajo el camión de
  cada pedido («así alcanza por ahora»; asignar otro camión a Banzer queda para cuando lo pida).

## 🔎 La revisión de Pedidos del 26/09 a la noche (§4gg, publicada 20:40, `caef927`): lo que hay que respetar
- **Un pago YA REGISTRADO no se cambia callado desde el formulario**: `EDIT_PLATA0` guarda cómo se veía la plata al
  abrir la edición; si con los montos iguales se tocó el método, el banco o el «Monto total cobrado», `submitPedido`
  pregunta y dice que se corrige en Contabilidad → ✏️ Corregir este pago (los pagos quedan como están).
- **`_tieneHist` no cuenta el flete** (`esEnvio`): el bloque del recargo lo reescribe aparte. Y una venta con saldo
  NEGATIVO (cobrada de más) sigue «pagada» (`<=0.009`), sin preguntar «¿borrar el historial?».
- **Una venta cobrada sin adelanto** abre el «Monto total cobrado» con `contaCobrado(rec)` (no vacío).
- **«SÍ, pagado» propone el TOTAL** (`pagadoSugerirTotal`: a cuenta + saldo + lo ya cobrado), nunca el adelanto; lo
  tipeado a mano no se toca.
- **ATC/RPT → OC al editar**: toma el próximo número de las OC de su mes (`nextOcMes`) si el número era del panel.
- **Editar no cambia el vendedor recordado de la compu** (`setVendedorMem` solo en pedidos nuevos).
- **Lecturas tardías**: `BORRADO_AQUI` (90 s) impide que una lectura vieja devuelva lo recién borrado (pedidos y
  borradores de Kommo), y `mergePending` conserva lo guardado acá hace menos de 90 s que la lectura todavía no trae.
- **RPT**: `sucursalElegida` reemplaza zona/dirección/pin que puso OTRA sucursal de la lista; lo escrito a mano se respeta.
- **Decidido por el dueño (26/09, 20:37) y hecho en §4gh (`8194622`, publicado 21:21, `13d00ee`)**:
  · **A. Corregir el PRECIO conserva los pagos** (`_soloPrecio`): quedan tal cual (fecha, recibo, `>chofer`, imágenes,
  adelanto, mixto, flete) y el saldo y «pagado» se recalculan como `aplicarCobros` (saldo 0 = pagada; negativo =
  cobrada de más). Si cambió «A cuenta», se corrige SOLO el adelanto (`_rehaceAdel`, §4fr) y los otros cobros quedan.
  «¿Borrar el historial?» se pregunta solo si de verdad se va un pago (`_seBorran`). `_rehaceTodo` queda solo para
  cambiar el reparto del mixto de una venta YA pagada.
  · **B. «SÍ, pagado» al editar una venta con pagos sin saldar** (`pagoRestoPrev`): lo ya cobrado queda en su día (el
  adelanto suelto pasa a renglón con el día y el recibo de la venta) y lo que faltaba entra HOY como cobro nuevo, con el
  método/banco/imagen NUEVA del formulario (`faltaComprobanteForm` la pide como Contabilidad; las imágenes de pagos ya
  registrados no cuentan, `imgsPagoDe`). `p.acuenta` sigue siendo el adelanto. Menos que lo ya cobrado → pregunta y
  queda cobrada de más. El adelanto pagado con dos métodos no se toca desde acá (manda a Contabilidad).
  · `cobradoFueraDeAcuenta(p)` = lo cobrado fuera de «A cuenta» (sin el 2° método del mixto, que ya está en `acuenta`):
  lo usan «Usar como total», `pagadoSugerirTotal` y el saldo 0 con cobros aparte. Tocar SÍ y después NO repone «A
  cuenta» y «Saldo» (`PAGO_NO_VISTO`). Una venta pagada reabre con TODO lo que entró en «Monto total cobrado».
  · `tests/test_rev6_plata_form.js` (52; 42 rojas contra `e1e207b`). `test_rev5_pedidos` 8a cambió a conciencia.
- `tests/test_rev5_pedidos.js` (49; 30 rojas contra `2c777fe`).

## 📱 Pedidos desde el celular (§4gi, publicado 26/09 23:14, `bd5dde3`): lo que hay que respetar
- **«＋ Nuevo pedido» con una edición abandonada** (`tabNuevoPedido`): si hay `EDIT_ID` y la persona no está en el
  formulario, se pregunta; Aceptar = `resetForm()` y pedido NUEVO. Antes el formulario seguía siendo la edición y el
  pedido nuevo PISABA la venta anterior en la planilla (ALTA). La pestaña no vuelve a `showView('form')` a secas.
- **Avisos (`toast`)**: `width:max-content; max-width:min(90vw,640px); pointer-events:none` (solo texto) y duran lo que
  lleva leerlos (`toastMs`: 50 ms por letra, entre 2,8 y 12 s). No volver a `left:50%` sin ancho: en 390 px era una
  columna de 195 que tapaba Guardar.
- **Editar**: una venta de tienda vuelve a donde se abrió (no a Contabilidad) y «Cancelar» del cartel de tienda también;
  un pedido SIN turno sigue sin turno (`turnoDe`, `#f-turno-hint`); el 2° método del mixto se escribe SIEMPRE (vacío si
  no hay), para que no aparezca el de la edición anterior.
- **Mis pedidos** (dueño, 26/09): los números cuentan por la fecha de ENTREGA y el cartel lo dice («pedidos que se
  entregan hoy», «se entregan este mes», «saldo de lo que se entrega este mes»); las ventas de tienda no entran. Los
  botones de filtro (`#mis-chips`) van JUSTO ARRIBA de `#mis-lista`, debajo de los números.
- **🧾 La nota de venta en Mis pedidos, SOLO para Eduardo** (§4hu, 07/10, dueño: *«que solo a eduardo muestre tb número de
  nota»*; PUBLICADA 07/10 17:50, `07c4db3`): `MIS_VE_NOTA`/`misVeNota(v)` deciden por el nombre ELEGIDO en Mis pedidos (no por el
  vendedor del pedido); `misNotaTxt` pone «· Nota N» al lado de la OC (o «· sin nota»; nada en ATC/RPT) y la ficha
  (`showMisModal`) lo dice arriba. Las vendedoras no lo ven. `tests/test_mis_nota.js` (19; 8 rojas contra `faff9a0`).
- **🔎 Buscador en Mis pedidos** (§4jf, 10/10, PUBLICADA 11:42, `341a290`; dueño: *«eduardo necesita un buscador, para buscar por nro de nota, nombre
  cliente o producto»*): `#mis-q` fuera de la lista (no pierde el foco), `misBuscaTest` (nota, cliente, Facturar a, OC, celular, zona,
  productos; sin acentos; todas las palabras; número sin guiones), `misBuscar` pasa a «📋 Todos». Los chips cuentan lo encontrado; los
  números de arriba no. Para todos. `tests/test_mis_buscar.js` (16).
- **🏭 La fábrica de Eduardo** (§4jg → §4ji, 10/10, PUBLICADA 13:37, `244b5f1`; dueño: *«ME ENCANTA»*): SOLO con Eduardo elegido (`MIS_VE_DEP`), nunca en
  «👑 Ver todos». `#mis-izq` = la dona + las 4 fichas (`#mis-metrics` se MUDA ahí y vuelve con otro vendedor); al lado `#mis-dep`, la
  fábrica 3D (montacargas adelante con lo que falta cargar, camiones al fondo con lo ya cargado según los tildes de la Lista de carga,
  `depCargado`); abajo `#mis-dep-cols`, una columna por cliente (§4jl: columnas FIJAS, 4/3/2/1 según el ancho; nunca `auto-fit`, estiraba un cliente solo al ancho entero). Pendiente = sin ✅ (acá NO vale «fecha pasada = salió»).
  three.js r128 lazy (`depLibs`); sin 3D, las columnas. **§4jm (PUBLICADA 10/10 14:11, `0f95518`)**: tocar una ficha, un producto, un montacargas o un camión abre
  `depPanel` (ventana con los pedidos, el estilo de la imagen del dueño); fila de espera para lo que pasa de 5 (`DEP_COLA`); ruedas del
  camión con `ejeZ`; los carteles se acomodan en pantalla (el de un montacargas se esconde si igual pisa). `tests/test_mis_deposito.js` (25).
- **🎨 La dona de todas las vendedoras (§4jj, PUBLICADA 10/10 13:37, `244b5f1`; dueño: *«opción A pero con las animaciones del C»*)**: `#mis-metrics` vive
  en `#mis-izq` para todas; cada dato de la dona con su barra; las 4 fichas con su color y un dibujito animado (`misFichasVivas`,
  `MIS_ESC`, clases `mi-f1…4`, `mi-debe`, `mi-entra`). ⚠️ Sin letras dentro de los SVG (las pruebas leen el texto de las fichas).
- **🏙️ Arriba y 🚚 los camiones de Eduardo (§4jk, PUBLICADA 10/10 13:48, `788fb9a`)**: `.h-ruta` con ciudad (`.h-lejos`/`.h-cerca`, en octubre en ruinas con luna,
  murciélagos y niebla) y calle de verdad (`.h-calle`), dibujos de `herramientas/ruta_ciudad_gen.py`. En la fábrica de Eduardo los camiones
  van SIEMPRE al fondo: con carga, con pedidos asignados aunque vacíos, o la flota «esperando carga».
- **🚚 El camión de arriba (§4jn, PUBLICADA 10/10, `078c46b`; dueño eligió la opción 1)**: caja blanca con el logo (tres hojas + «MultiESPUMAS · Viscarra
  S.R.L.»), cabina azul marino y las tres franjas de colores abajo; mismas clases `hc-*` y `viewBox` 86×40.
- **🚛 Camiones (§4jh, PUBLICADA 10/10 13:37, `244b5f1`)**: la fiesta espera a `cargaSyncSet('ok')`; `#cv-sync` dice Guardando/Guardado/Sin enviar; con los
  camiones escondidos queda `#carga-viva-linea`. `tests/test_carga_sync.js` (9).
- `tests/test_rev7_celular.js` (35; 20 rojas contra `13d00ee`), viewport 390×844 con toques.
- **Pendientes (el dueño no los eligió)**: encabezado fijo alto en el celular; abrir ✏️ Editar de otra venta borra sin
  avisar un pedido NUEVO a medio escribir; la venta de tienda dice «Chofer: Sin asignar» y «Sin turno»; la ✕ de
  comprobantes (22 px) y «📎 abrir imagen» (18 px) son chicos para el dedo.

## 📦 El saldo debajo de cada producto del formulario (§4gj, publicado 27/09 11:16, `fecb3c6`): lo que hay que respetar
El dueño: *«los vendedores no saben cuál es el stock… que coloquen el código y les aparezca el producto, cuántos hay
pendientes de entrega, cuánto hay de saldo en almacén y si deben pedir a producción, informar al cliente que debe esperar
o si pueden agendar directamente»*. Primero pidió una pestaña; después, **en vez de pestaña, un aviso en el formulario**.
- **Un cuadrito debajo de cada producto** (nuevo y al editar; OC y RPT, nunca ATC, venta de tienda, entregados ni
  productos de tienda) cuando el renglón está completo: ✅ DISPONIBLE (programar desde el primer día con cupo) · 📥 HAY
  EN MORENO (se trae en 1 día) · ⏳ EN PRODUCCIÓN (esperar ~X días, llega el DD/MM) · 🏭 NO HAY (mandar a producir,
  esperar ~X días) · gris «Sin saldo cargado». Abajo «En almacén · Pendientes de entrega · Libres/Faltan», el reparto
  **PTF** · Banzer · Moreno y de qué corte y consulta es. ⚠️ «PTF» (productos terminados fábrica), NO «acá» (dueño,
  29/09, §4gz, publicada 11:43, `f722163`): los vendedores lo leen desde sus tiendas. **Libre = saldo en almacén − pendientes de entrega** (la
  cantidad del renglón; dos renglones del mismo producto se suman; al editar, el propio pedido no se cuenta).
  - **«Faltan N» lleva la cuenta escrita** (§4hf, dueño 01/10 «hazlo», publicada 01/10 12:29, `3b72cab`): «Faltan 2 (3 pendientes + 1 de este pedido − 2 en
    almacén)» = `v.faltan` = pend + cant − alm (`saldoFaltanCuentaTxt`). Hacía falta porque «Libres» no se muestra cuando da
    negativo y el dueño no veía que ya faltaba 1 antes de su pedido. Solo texto. `test_saldo_almacen` §1 (2 rojas contra `3606980`).
- **🏷️ Un código que NO está en la lista de precios pero SÍ en el Excel de un almacén** (dueño, 29/09, §4ha, publicada
  29/09 17:19, `2207922`): al
  escribirlo, `productoDeAlmacen(code)` completa el nombre y la medida. La medida sale de la clave del Excel. El nombre
  sale de `VENTAS_HIST` sin la medida si ese código está ahí y coincide; si no, de la clave. Un aviso dice «no está en la
  lista de precios… poné el precio a mano».
  - Aparece el cuadrito, también sin medida.
  - La medida del Excel no es 📐.
  - Si el código se escribió antes de que llegara el saldo, `prodCodigosDelAlmacen` lo completa en `saldoTrasLectura`.
  - ⚠️ **`stockIndiceApretado` y `ventasHistIndex` se rehacen cuando `STOCK` es OTRO objeto** (`_de`/`VENTAS_HIST_DE`).
    Antes `leerStock` los olvidaba ANTES de migrar y se volvían a armar con el stock viejo: un código de un Excel recién
    subido no se encontraba hasta la otra lectura. Quien cambie el stock EN EL LUGAR (sin asignar otro objeto) sigue
    llamando a `stockOlvidarIndice()`.
  - `tests/test_codigo_almacen.js` (13).
- **UNA sola cuenta**: todo sale de `stockData()` (`saldoDatos`/`SALDO_CACHE`, una vez por lectura) y de
  `saldoVeredicto(clave, cantidad, idEditado, fechaElegida, enCatalogo)`. `stockData` ganó `enRecogida` y un argumento
  opcional para productos del catálogo que no están en ningún Excel (sin él, da lo mismo que antes).
- **~X días** = los días REALES hasta el primer día de entrega con cupo (salta domingo, días cerrados y turnos llenos),
  no un número fijo. **La línea roja** «Para el <fecha elegida> no llega: programá desde…» se queda (dueño, 27/09): solo
  avisa, no frena.
- **Siempre al día** (el dueño: el corte se sube a las 9 y a las 15 ya entraron 9 pedidos de otros): los cuadritos se
  repintan con cada lectura; al completar un producto, si la última lectura buena tiene más de 1 minuto se pide otra
  (tope: una por minuto por dispositivo, `SALDO_LECTURA_MS`); botón 🔄 Actualizar; ámbar si el corte de acá no es de hoy
  («pedile a logística que suba el de hoy») o si no hay conexión.
- **Al guardar** (`submitPedido`), si algún producto quedó sin saldo libre o la fecha es antes de lo posible, un `confirm`
  con la lista; Aceptar guarda igual (nunca frena la venta). Usa la planilla recién leída (la última lectura de antes de
  guardar, la de cupos; una edición que cambia productos también lee). Al editar pregunta solo si cambió un producto, su
  cantidad o la fecha.
- **🏭⛔ Lo que se fabrica no se promete antes** (17/11, dueño, con el 11-152 —especial 160x200 cargado para el día siguiente—: *«sí, Eduardo y ROHO
  libres»*): la línea roja ya NO solo avisa para 📐 medida especial, 🏭 lo mandado a fabricar para ese pedido, ⏳ en producción y 🏭 «no hay»
  (`FAB_FRENO_TIPOS`): el formulario (`fabFrenoGuardar`, con `saldoFilasAGuardar`: solo si cambia la fecha o el producto) y 📅 Reprogramar
  (`reproStockConfirmar` → `fabFrenoPedido`, los cuatro caminos) no dejan una fecha antes del «desde» del cuadrito. Libres: `esVendedorLite` y
  `UNLOCKED`. Moreno y la recogida siguen solo avisando. Playwright solo con `FAB_FRENO_PRUEBA`. `tests/test_fab_freno.js` (12).
- ⚠️ **«Hay, pero ya está comprometido»** (03/12, dueño con la captura del CH1943: *«¿hay o no hay? dice que hay y luego que no»*): un «✅ hay»
  cuyo libre ya está contado para otra venta (`v.soloFecha` o `v.despues`) queda `v.compro` → ámbar y el título empieza «⚠️ HAY N, PERO YA ESTÁ
  VENDIDO PARA OTRA ENTREGA · solo sale si…» o «⚠️ HAY N, PERO SE LO QUITA A OTRA VENTA». Los números no cambian. `test_stock_final_cuadrito` FCU2f,
  `test_stock_rev2_cuadrito_fecha` CF1a/CF13b cambiaron a conciencia.
- 🎨 **Los respaldares Praga, uno por color** (03/12, tabla del dueño): CH194x CAFE, CH195x PLOMO, CH244x BEIGE, CH245x NEGRO llevan el color en
  `CODIGOS[k].d` («RESPALDAR PRAG. CAFE»); antes los 12 eran «RESPALDAR PRAG.» y el stock los sumaba. Lo del Excel anterior queda en una fila sin
  color hasta el siguiente Excel. `tests/test_respaldar_color.js`.
- **Ventana que quedaba** (dicha al dueño): dos que guardan la última unidad en los mismos 1-3 s la venden dos veces (el
  servidor no revisa stock); la lectura siguiente muestra «Faltan» a todos. **Desde §4hj (02/10, dueño: «hazlo») el servidor
  `2026-10-02-a` lleva el libro de reservas y el que guarda segundo se entera** (ver «📦 Servidor `2026-10-02-a`» más abajo).
- `tests/test_saldo_almacen.js` (83; 73 rojas contra `bd5dde3`), con el caso de dos vendedores contra el `.gs` real.
- **La revisión del 27/09 (§4gk, `8550355`+`89512b1`+`baa7e81`, publicada 12:58, `2040720`)** — tres renglones que NO salen del saldo del almacén, y a los que
  el cuadrito contestaba con el saldo de otro colchón. `saldoClasificar` les pone su grupo `f.g` (`esp|`/`cod|`/`fab|`),
  que es con lo que se suman y comparan (también el pedido guardado en `saldoFilasAGuardar`); solo `saldoDelAlmacen(f)`
  pide lectura:
  · **📐 Medida especial** (`saldoMedidaEspecial`, dueño: *«¿y qué pasa cuando es medida especial?»*): se fabrica a
  pedido, NUNCA sale del stock → azul «📐 MEDIDA ESPECIAL · se fabrica a pedido: ~X días» (fábrica del modelo,
  `saldoLeadModelo`, + 1 día, al primer día con cupo), sin números de almacén; con el código de la medida estándar
  pegado, avisa «borralo». ⚠️ NO es especial una medida estándar escrita distinto (`saldoMedidaCanon`: «160X190CM»,
  «2 plazas», «1,60 x 1,90»), un producto del catálogo en su propia medida, ni lo que algún Excel tiene con ese nombre y
  medida. Un producto desconocido en medida no estándar es especial (no gris).
  · **🏷️ Código de otra medida u otro producto** (`saldoCodigoOtro`): el stock identifica POR EL CÓDIGO, y la lista lo
  deja puesto aunque después se cambie la medida → ámbar «EL CÓDIGO ES DE OTRA MEDIDA… El de 140x190 es CH1220» y
  pregunta al guardar. «Otro producto» solo si el nombre es claramente otro del catálogo y no contiene al del código.
  · **🏭 Lo que ya se fabrica para ESTE pedido** (`enProduccion`, misma `prodClave` y MISMA cantidad, como
  `heredarMarcas`): «SE FABRICA PARA ESTE PEDIDO (pedido el…, llega ~…)», o verde si llegó.
  · Una ATC que al editarla pasa a OC se mira entera (`stockCuenta(prev)`); en una RPT la pregunta dice «a la sucursal».
  · **Decidido por el dueño (27/09)**: (1) el código de la medida estándar en una medida especial **se borra solo**
  (`codigoEspecialBorrar`: al salir del campo «Otros» y al empezar `submitPedido`), con aviso. ⚠️ NUNCA en un renglón
  ya guardado tal cual: lo de logística lo sigue por `prodClave` (`heredarMarcas`) y se perdería — ahí el cuadrito
  sigue diciendo «borralo». (2) Los borradores de Kommo **no** cuentan como pendientes. (3) **🔄 Actualizar: una lectura
  cada 15 s como mucho** (`SALDO_BOTON_MS`; con la última lectura fallida, lee igual).
  · **🏭 va antes que 📐**: la medida especial ya mandada a fabricar para ESE pedido dice cuándo llega. Y «🔵
  Especiales»/el celeste de la fila (`hasEspecial`) no marcan una medida estándar escrita distinto (`saldoMedidaCanon`).
  · `tests/test_rev8_saldo.js` (55; §1-5 rojas contra `fecb3c6`, §6-9 contra `89512b1`).
- **🕔 La hora en que entra el pedido, y las 48 h de fábrica** (§4gq → **§4gs**, **publicadas el 28/09 a las 18:28**, `bf19fc8`).
  - **📥 Moreno NO mira la hora** (dueño: *«da igual si son las 18 o las 11 o las 15: se cargó lunes, se recoge martes, se
    entrega miércoles»*): se recoge el día hábil siguiente (`saldoDiaRecoge`) y se entrega desde el otro. Si la recogida no
    es mañana (sábado, víspera de feriado), el cuadrito dice qué día: «logística lo recoge el lunes 05/10».
  - **🏭 Lo que hay que fabricar** arranca hoy si es día hábil y antes del corte (`HORA_CORTE`=17; el sábado
    `HORA_CORTE_SABADO`=12); si no, el siguiente día hábil (`diaArranque`). No son hábiles el domingo ni los `FERIADOS`
    (lista hasta fin de 2027; revisar cada año).
  - **Sale `DIAS_PRODUCCION`=2 días hábiles después** (dueño: *«debería salir en 48 horas y las otras 24 son para recoger y
    entregar»*, `saldoSaleDeFabrica`). Ese día se recoge y se entrega desde el siguiente: lunes 18:00 → viernes.
  - La misma regla vale para 📐 medida especial, ⏳ lo ya pedido a fábrica (desde `q.f`) y 🏭 lo que se fabrica para ESE
    pedido (desde `prodF`). Si no, la promesa se corría un día el día que logística pedía a fábrica.
  - ⚠️ **El cuadrito ya no usa el tiempo de fábrica medido ni `STOCK_DIAS_FABRICA`** (`saldoLeadModelo` y `saldoTiempos`
    se borraron). La pantalla de stock sí los usa, sin cambios: ahí los 3 días son las 48 h más el día en que se recoge,
    o sea hasta que se puede entregar. Por eso un pedido a fábrica puede decir «llegan el viernes» en Stock y «llega el
    jueves» en el cuadrito. Cambiar el 3 movería las cantidades a pedir, y eso el dueño no lo pidió.
  - El ✅ de lo que está a mano y el 🚚 de una recogida programada no cambian.
  - El cuadrito y la pregunta al guardar dicen la cuenta (`saldoArrancaTxt`): «🕔 Ya pasaron las 17:00: se manda a
    producir el martes 29/09, sale de fábrica el jueves 01/10 (48 h) y ese día se recoge.»
  - Prueba: `tests/test_corte_horario.js` (35; 24 rojas contra `7fe7551`, 18 contra `275b031`).
  - ⚠️ Una prueba nueva del cuadrito tiene que clavar el reloj antes de las 17:00: si no, da otros días según la hora a la
    que se corra.
  - **Quién se lleva el stock lo decide logística** (dueño, 28/09: *«es mucho kilombo»*). Se propuso y se **descartó** una
    regla única, «al que entrega primero sin dejar tarde a uno que ya vendió», con los estados HAY POR AHORA / SE FABRICA y
    un aviso en «Mis pedidos». No volver a proponerla sin que la pida (bitácora §4gq).

## 📈 Proyección del mes (§4gt, publicada 28/09 19:14, `6146f6d`): lo que hay que respetar
El dueño: *«que me muestre el total vendido en el período de cada vendedor, el total de cada marca y una proyección a fin
de mes… no me interesa el efectivo ingresado sino el vendido en el período»*. Lo usa en un **iPad Air** (820 px parado).
- **Solo con la contraseña de Administración**: la pestaña `data-val="proy"` de Contabilidad la muestra
  `mostrarBotonesTodos` con `UNLOCKED`; sin clave, `setContaTab`/`renderProyeccion` vuelven a Ventas. Todo repintado de
  Contabilidad pasa por `contaRepintar()`.
- **Lo VENDIDO, no lo cobrado**: `ventaTotal` por la fecha de `fechaSalida` (la entrega agendada), igual que Ventas →
  🚚 Entrega agendada; `test_proyeccion` §3 compara los dos números. Equipo = `fueraDeConta(p,'tienda')`, marca por
  vendedor (`marcaDe`, §4bl), mayoristas aparte (no se suman al equipo). Sin ATC, RPT ni ROHO.
- **El ritmo** (§4gt), por vendedor: hasta hoy + máx(agendado de mañana a fin de mes, ritmo × días hábiles que quedan);
  ritmo = hasta hoy ÷ días hábiles que pasaron (lunes a sábado sin `FERIADOS`). ⚠️ «Hasta hoy» es por la fecha AGENDADA:
  no mira `p.entregado` (los choferes no marcan, §4gp).
- Lo vendido va con centavos (como Ventas); la proyección y el ritmo, en Bs enteros (`fmtBs0`).
- ⚠️ Las fichas de esta pestaña piden 300 px (`data-min` en `#pry-metrics`, que `acomodarFichas` respeta): con 230 los
  totales de seis cifras salían cortados en el iPad. La lista por vendedor es lista y no tabla: en 390 px una tabla
  escondía la proyección.
- **🔁 La curva de cada marca (§4gu, publicada 29/09 00:24, `a904137`)**. El dueño: *«¿qué fórmula o algoritmo… algo realmente preciso?… en
  agosto los últimos dos, tres días se facturó 80.000 o 150.000… Heaven; Sueña es distinto… probar con agosto»*.
  - `pryCurva`/`pryCurvaF`/`pryAlDia`: faltando r días hábiles para el cierre, qué parte `f` de lo que vendieron los
    meses cerrados (desde `PRY_PRIMER_MES`='2026-08') ya estaba vendida (`contaFecha`). Alineados por días hábiles.
  - `pryMezcla`: (1) K ÷ f y (2) K + (1 − f) × promedio de los meses cerrados; la (1) pesa **f²**. ⚠️ No volver a la
    división sola (a principio de mes se dispara) ni a pesar con f (en f = 0 contaba K dos veces).
  - Se calcula por MARCA y cada vendedor lleva la proporción de su marca. Sin marca y mayoristas: ritmo. Menos de
    `PRY_MIN_VENTAS`=20 ventas de la marca en los meses cerrados: ritmo.
  - 🧪 `pryPrueba`: cada mes a los días 5/10/15/20/25, faltando 3 y la víspera del cierre, con lo vendido ESE día; la curva
    de un mes sale de los OTROS meses cerrados. 🏁 `pryErrores`: con dos meses cerrados, cada marca va con la forma que
    menos se equivocó; el ritmo, aunque gane, desde el `PRY_DIAS_RITMO`=5° día hábil.
  - 📅 `pryPatron`: lo entregado cada día, los últimos 3 días hábiles (y cuánto ya estaba vendido antes), cómo se fue
    llenando y qué días de la semana se vende más.
  - ⚠️ Los feriados de 2026 ya pasados (06/08, 07/08 —confirmado por el dueño— y 25/09) van en **`FERIADOS_PASADOS`**,
    que usa SOLO la proyección (`pryDiaHabil`: `pryHabiles`, `pryAlDia`, `pryPatron`; §4gy). No van en `FERIADOS` a
    propósito: las entregas no miran atrás y las pruebas del cuadrito entregan esos días.
  - **Decidido por el dueño (29/09)**: solo con los datos del panel. Sus montos de meses anteriores (Excel por vendedor)
    NO se cargan, y nunca van al repo. Las metas son **por marca y cambian cada mes** (todavía no hay dónde cargarlas).
    Julio y septiembre tuvieron campaña: la prueba del 1/10 compara un mes sin campaña con uno con campaña.
- **📐 Cada vendedor = su parte de la marca, también con el ritmo** (23/11, dueño: *«¿no se debería tomar la global que sí acierta y repartir
  según lo que cada vendedor…?»* → «hazlo»; página 2026-11-23-g): en Heaven y Sueña (equipo de tiendas) la marca sigue siendo la suma de
  `proyRitmo` de sus vendedores, pero `r.proy` = `r.vendido` × esa suma ÷ lo vendido de la marca (`pryRep`), como con la curva; `r.proyRitmo` queda
  con la cuenta de cada uno. Backtest vendedor por vendedor con septiembre y octubre (cada día hábil, lo cargado hasta ese día): error promedio
  21 % → 17 % (días 1-10: 38 → 29 %; 11-20: 16 → 13 %; 21+: 5,5 → 5 %). Con el TOTAL REAL repartido igual se equivoca lo mismo: el error por
  vendedor viene de que su parte cambia en el mes, no del total. Sin «±» en pantalla hasta tener más meses (dueño). Mayoristas y sin marca, igual.
- **📊 A esta altura y 📦 unidades (§4gv, publicada 29/09 01:10, `040e1df`)**. El dueño: *«la opción 2 [cada semana, cómo vas contra los meses
  anteriores a la misma altura]… y también unidades: puede que entre menos plata pero subió el número de unidades»*.
  - **Unidad = colchón (también colchoneta y colchón de cuna) o somier**, con su cantidad (dueño: *«quitá las almohadas,
    solo nos interesa colchones y somier y colchonetas o colchones de bebé, no mantas, sábanas, almohadas, patas, etc.»*).
    Un combo = un colchón y un somier (confirmado por el dueño; igual *«los vendedores no cargan combos, cargan producto
    por producto»*: cada renglón cuenta por su lado). `pryUnidadesDe` → `{u, c, s}`; `pryTipoProd` → `colchon|somier|combo|''`. El código
    del catálogo manda sobre el nombre escrito.
  - ⚠️ El colchón se reconoce por DESCARTE (como el stock, §4cx): lo que no cuenta es `esProdDeTienda` + `PRY_NO_UNIDAD`
    (accesorios, muebles, servicios). Un accesorio nuevo que aparezca contado como colchón va a esa lista.
  - En lo escrito a mano manda la PRIMERA palabra que dice qué es («PROTECTOR DE COLCHON» no cuenta), y un renglón con
    varias cosas va por pedazos (`PRY_PEDAZOS`): el primero es colchón si no dice otra cosa, los demás solo si dicen
    COLCHON/SOMIER («COLCHON TITANIO + 2 ALMOHADAS» = 1 colchón).
  - `pryAltura`/`pryAcum`: lo vendido para el mes cargado hasta el MISMO DÍA del mes y a la MISMA HORA (§4gy), contra
    otro mes («Comparar con», por defecto el anterior, `PRY_CMP`); por marca y equipo; semana por semana por el día en
    que se cargó; un mes cerrado se compara entero.
  - La meta por marca NO está hecha: el dueño eligió esto antes (la meta es por marca y cambia cada mes).
  - La tabla de cada marca tiene siete columnas y tiene que entrar en el iPad parado (820 px): relleno de 7 px en
    `#pry-altura` (`test_proyeccion` §17 lo mide).
- **💵 De dónde sale lo vendido** (§4je, 10/10, PUBLICADA 11:42, `341a290`; dueño: *«vendido + falta por cobrar no me coincide»*): `pryPlata`/`pryPlataHtml`
  (`#pry-plata`) parte lo vendido del mes por marca en cobrado en el mes / antes / falta (cargadas en el mes o antes) y muestra cómo se
  llega a la ficha del Cuadre (+ cobros del mes de OTRAS ventas + fletes). Mismas ventas que la ficha y mismos pagos que el Cuadre
  (`contaPagos`): si se toca una de las dos, revisar esta. `tests/test_pry_plata.js`.
- **🛏️ ROHO aparte y en unidades** (§4lt-e, 20/10; dueño: *«Ernesto cargó las ventas… te sirve para medir sus ventas»*; PUBLICADO 20/10 12:43, `dfec4b5`, con «📦 Ver sus productos», `R.roho.tot.prods`):
  `pryRohoCuenta` (sin ATC/RPT ni «TIENDA n») → `R.roho` con el ritmo en UNIDADES (sus pedidos no traen precio); ficha y grupo al final, fuera
  del TOTAL EQUIPO, de las curvas y de Contabilidad. Para Bs hace falta la lista de precios de ROHO (la pasa el dueño).
- **📒 Lo que dijo la proyección cada día** (§4mn, 25/10; dueño: *«si guardar la proyección hazlo»*; PUBLICADO `f3db549`): fila del sistema
  **`__pry_hist__`** (`PRY_HIST_ID`, en `esFilaSistema`) con una foto por día del mes en curso (hora, lo vendido, la proyección del equipo, de
  cada marca con «c» curva / «r» ritmo, mayoristas y ROHO). Se guarda al mirar Proyección (cada 30 min como mucho, `pryHistQuizas`) y SOLA una
  vez por día desde las 17:00 en cualquier aparato con la planilla al día (`pryHistAuto`, tic de `AUTO_TIMER`). Relee y junta día por día
  (`pryHistJuntar`: gana la foto más tarde), tope 40.000 letras. Se ve en «📒 Lo que dijo la proyección cada día» (`pryHistHtml`): con el mes
  cerrado, el error de cada día. El `.gs` no cambió. En Playwright no escribe salvo `PRY_HIST_PRUEBA`. `tests/test_pry_hist.js` (21).
  ⚠️ **Ninguna fila del sistema es una venta**: `fueraDeConta` devuelve true para `esFilaSistema(p)` (el `__anuncio__` contaba como venta de
  Bs 0 en Ventas y «1 sin monto» en Proyección). Una fila del sistema NUEVA va en `esFilaSistema`.
- 📊 **Cada tienda contra el mes anterior** (03/12, dueño: *«¿y el MoM por tiendas? No sé si subieron o bajaron»*): cada ficha de «🏬 Por tienda»
  lleva «▲/▼ N% vs <mes>» con lo vendido, ventas y unidades del otro mes (`cxPryTiendasMom` / `cxPryTiendaMomHtml`): el corte de `pryAltura`
  (a esta altura con `pryEnAltura`, entero si cerró) y las mismas ventas `R.V`. La tienda es el LUGAR: la del otro mes es la de quien vendía ahí
  ese mes (`x.st`) y, si cambió la gente, lo dice («en octubre vendían ahí: …»). `tests/test_pry_tiendas_mom.js`.
- 🎯 **Metas por marca**: muestra para el dueño (https://claude.ai/artifact/5btePeM2nYNDbWdrYhuiaj), nada hecho en el panel todavía.
- **🏬 Por tienda y 📅 la venta que cuenta en el mes en que se cargó** (§4pb, 08/11; PUBLICADO 09/11 con la 07-f, versión 2026-11-09-a, `9c78e8f`): debajo de las fichas de
  marca, una ficha por tienda con el MISMO diseño (`cxPryTiendas`; cada venta lleva su tienda en `pryVentas` → `st` = la de quien vendió en ESE
  MES, `sucursalDeVendedor(v, ym+'-01')`: cada vendedor entero en su tienda y la suma da el equipo; ⚠️ NO por el día de carga: el dueño lo vio
  mal, «están mal los nombres de vendedores por sucursal»). Andrea y Fabián se
  proyectan IGUAL que todos (dueño). La marca `vmes` (en los productos, la pone Contabilidad en la ficha con la contraseña, solo en una venta
  cargada un mes antes de su entrega): `ventaMes(p)` = el mes de la entrega o el marcado si es anterior; la usan `pryVentas` (`ym`), Ventas por
  entrega agendada en «Mes» y sus saldos anteriores (`contaFechaMesBase`), «Tu mes» y Productos del mes; la entrega, los cupos, el stock y los
  cobros no cambian. ⚠️ Lo VENDIDO de un mes por la entrega va con `ventaMes(p)`, nunca `p.fecha.slice(0,7)`; el `.gs` la cuenta con
  `waVentaMes_` (`test_wa_13_25_26` §3b5 compara). `tests/test_pry_tiendas.js`, `tests/test_venta_mes.js`.
- **☀️ Los domingos «a esta altura»** (17/11, Fable con los datos reales + dueño: *«Sí, prográmalo apagado hasta el 1/12»*): desde `PRY_DOM_DESDE`
  (2026-12-01) el k-ésimo domingo del otro mes contra el k-ésimo de este (hoy domingo: a la misma hora), lo demás los mismos días hábiles; la Tienda
  Banzer cuenta sus domingos desde el 02/11 (`PRY_DOM_TIENDA`, por `x.st`). `pryCorteAltura` (= `pryCorteHabil` + `dom/domMin/domCmp`) y
  **`pryEnAltura(x, C)`**: ⚠️ toda comparación «a esta altura» NUEVA usa `pryEnAltura`, no `pryCargadaAl(x, C.lim, C.min)`. Línea «☀️ Domingos» en A esta
  altura (`pryDomLinea`). NO cambia día hábil, metas por día, la curva ni comisiones. En el `.gs` **2026-11-17-b** (`WA_DOM_*`, `waEnAltura_`; lo implementa
  el dueño antes del 07/12). `tests/test_domingos_altura.js` (16) compara página y `.gs`.
- **🛏️ Lo vendido por línea** (17/11, dueño: *«¿Dónde vemos qué productos vendieron por línea? Y una tabla de ejemplo 40 ice 30 etc. En proyección
  al final?»*; en la rama, versión 2026-11-17-g): caja `#pry-lineas` después de «📣 publicidad» (sección `lineas` del índice). `pryLineasDatos(ym, q, C)`:
  las ventas de `pryVentas` (Equipo / Mayoristas / ROHO / Todo), colchones y somieres con `pryTipoProd` (combo = 1 + 1; suma = las unidades de «Por
  vendedor»), marca y línea con `atciProdDe` (la regla del informe de ATC: TITANIO = ICE/LATEX; **CLOUD** entró a `ATCI_LINEAS` de Heaven), Bs =
  `prodPrecio` × cantidad; contra el mes anterior a esta altura (`pryCorteAltura`/`pryEnAltura`). Cada línea con sus productos y medidas a la vista (tarjeta por marca; una línea de un solo producto lleva las medidas en su fila). Solo
  mira. Playwright solo con `PRY_LINEAS_PRUEBA`. `tests/test_pry_lineas.js` (15); `test_pry_indice` §10 cuenta 16 secciones.
- **📥 Los números de Kommo de cada vendedor en «Por vendedor»** (17/11, dueño: *«tenemos espacio para poner ahí KPIs, como leads, conversión»*):
  `pryKpiPoner` lee el dashboard publicado (`PANEL_DATA.team`: leads, cierres, conv, promTxt, respPct; Heaven = `index.html`, Sueña =
  `../MULTIESPUMAS-VISCARRA/`, `PRY_KPI_FUENTES`), del MISMO mes, cada 10 min como mucho, y pinta `.pry-kpi[data-kpi]` (nombre sin tildes ni « - Sucursal»,
  `pryKpiClave`). No calcula nada. `PRY_KPI_PRUEBA`. 🙈 «Quién necesita una mano» con «Ocultar» (`mnoOculta`/`mnoOcultar`, `visPref('mnoOculta')`;
  el botón de arriba la vuelve a abrir). `tests/test_pry_kpi.js` (8).
- **🙈 «Cada tienda contra su meta» no se muestra** (17/11, dueño: *«¿la ficha acaso no dice lo mismo que las barras?»* → «Dejar las fichas»):
  `PRY_TMETA_LISTA=false`; las fichas de «🏬 Por tienda» ya llevan la meta (`pryTMetaDatos`). En Playwright siguen con `PRY_TMETA_PRUEBA`.
- `tests/test_proyeccion.js` (118: §1-6 de §4gt, §7-14 de la curva con historiales inventados a mano `FIX2`/`FIX3`,
  §15-17 de §4gv).
- **🛏️💚 Fichas de cada marca en Contabilidad → Ventas (§4gw, publicada 29/09 01:10, `040e1df`)**. El dueño: *«falta la ficha de Sueña y de
  Heaven, sus montos, que se ajuste si se elige ingreso o entrega agendada»*.
  - `renderContaMarcas` (caja `#cta-marcas`, debajo de `#cta-metrics`): lo vendido de cada marca sobre la MISMA lista que
    «Vendido en el período» (`contaLista`: corte, período, vendedor y búsqueda). Marcas + «Sin marca» = lo de arriba.
    Ventas · unidades (§4gv) · % de lo vendido. Con una vendedora, solo su marca. En Mayoristas, nada.
  - `acomodarFichas`: `data-como="<id>"` copia las columnas de otra caja (las fichas de marca, alineadas con las de
    arriba), y `fichasMontoEntero` achica la letra SOLO del monto que no entra (antes «Bs 1.101.68…»), en todas las cajas.
  - `tests/test_ventas_marcas.js` (22).

## 📦 Servidor `2026-10-02-a` — el libro de reservas de stock: el que guarda segundo se entera (§4hj) — IMPLEMENTADO 02/10 ~17:21 (el dueño, probar ✅ 17:19, stock 22.166/50.000 = 44 %) y PÁGINA PUBLICADA 02/10 17:26 (`5caebd6`)
El dueño (02/10): *«Dos vendedores que guardan la última unidad en los mismos segundos la venden dos veces: la revisión del
saldo tendría que estar también en el servidor. hazlo»*. Lo que hay que respetar:
- **El servidor NUNCA frena una venta, no reparte stock y no sabe de catálogos ni de Excel**: la cuenta del saldo vive en UN
  lugar, `stockData` (§4gj, §4gq). El `.gs` solo lleva un **libro de reservas**: propiedad `RESERVAS` = `{por:{<id>:[{k,u,t}]}}`,
  escrita ADENTRO del candado de `doPost`, poda a `RESERVAS_VIGENCIA_MS` (6 h) y tope `RESERVAS_TOPE_LETRAS` (8.000).
- **`doSave(p, forzar, juntar, reserva)`** la mira al FINAL, con la fila ya escrita y releída (`reservaProcesar_`; si falla, el
  guardado vale igual). `reserva` = `{visto, lineas:[{k,u,libres,conocidos}]}`: `visto` = `ahora` de la lectura con la que la
  página calculó el saldo; `conocidos` = ids que esa cuenta ya miró. `otros` (`reservaOtros_`) = lo que apartaron otros pedidos
  de esa clave fuera de `conocidos` después de `visto − RESERVAS_MARGEN_MS` (30 min: solo acota). Si `otros>0 && libres−otros<u`
  → la respuesta trae **`saldo:[{k,u,libres,otros,faltan}]`**. Sin `visto` o sin `libres` anota y calla. Sin `reserva` (cola,
  chofer, Contabilidad, Kommo, filas `__`) nada cambia. **Volver a guardar reemplaza con cuidado** (`reservaAnotar_`: misma
  cantidad conserva la hora; más, entrada nueva por la diferencia); **`doDelete` → `reservaBorrar_`**. `probarAntesDeImplementar`
  §9 informa cuántas hay. `SCRIPT_VERSION`/`ESTA_VERSION`/`SCRIPT_VERSION_ESPERADA` = `2026-10-02-a`.
- **Página**: `saldoReservaArmar()` en `submitPedido` **ANTES del `upsert(rec)` optimista** (si no, `libres` descuenta al propio
  pedido y `conocidos` trae su id); una línea por grupo `f.g` que pase `saldoDelAlmacen`; `SALDO_VISTO` lo deja `mergePending`
  (0 con un servidor viejo → sin `visto`); viaja por `opts.reserva` de `apiSaveAhora`; **la cola no lo manda**. Con `res.saldo`,
  después de lo de siempre, `saldoAvisoServidor` (ventana ámbar «Mientras guardabas, otro vendedor vendió N de …: faltan M. Tu
  pedido quedó guardado igual»; «Entendido» devuelve la ventana tapada, `SALDO_MODAL_PREVIO`; «✏️ Abrir el pedido» relee con
  `conTope` 4 s y `editPedido`).
- **No cubre**: lo que sale de la cola (sin reserva); claves distintas entre páginas (un Excel recién subido en una sola). Con el
  servidor 30-a la página manda `reserva` igual y no pasa nada: se puede publicar la página antes de implementar.
- Pruebas: `test_servidor.js` §21 (24; 16 rojas contra `4a950cc`), `tests/test_saldo_servidor.js` (24; dos celulares contra el `.gs`
  real; 10 rojas contra `4a950cc`). El `.gs`: **2.430 líneas**, termina en `}` con `return borrador;` antes. Volver atrás = ✏️ a la
  **versión 35** (= 30-a) Y pegar la 30-a (`4a950cc354f88451555e2332fde09a4ae8f45f42`, 2.277 líneas). Procedimiento: §4fz-b «Publicar».
  ⚠️ Al dueño el enlace raw va PELADO en una línea (entre comillas de código no le sale tocable en su app: 02/10).

## 📦 Servidor `2026-09-30-a` y la lectura con hora, comprimida y de lo cambiado (§4he) — PUBLICADO 30/09: servidor ~12:40 (lo implementó el dueño), página 12:46 (`3606980`)
El dueño (30/09): *«1 no / 2 ok lo hago. / 3 hazlo»* — no se amplía el aviso «día sin camión»; el servidor nuevo lo implementa
él; la conexión (cartel, comprimida, de lo cambiado) la hice yo. Detalle en bitácora §4he y RESPUESTA §24. Lo que hay que respetar:
- **La lectura** (`apiList`): pide `z:1` (si hay `DecompressionStream`) y `desde` (si hay copia `LISTA_BASE` de menos de 15 min).
  A quien la pide le llega SIEMPRE la planilla entera (rearmada: `listaDeBase`), con `_ahora` = hora de Google de la copia.
  La copia guarda TEXTO por fila, no objetos (quien recibe la lista la toca). La cuenta de control (`n` + `huella`) que no da →
  lectura entera en el acto. ⚠️ `huellaFila` (página), `huellaFila_` (.gs) y `huella_fila` (diagnóstico en Python) son LA MISMA
  cuenta: `test_servidor` §16 compara las dos primeras. Si se toca una, van las tres.
- **Con `_ahora` y `okAhora` (servidor nuevo) `localManda` compara, no adivina**; sin ellos, la ventana (`LECTURA_VIEJA_MS`) y la
  sospecha (`BORRADO_CONFIRMA_MS`) de siempre, que siguen para el servidor de antes. `test_lectura_vieja` corre las dos vueltas.
- **Todo lo que escriba la hoja tiene que dejar sello, o anotarse** (si no, la de lo cambiado no lo ve y una copia vieja lo
  pisa): los borradores de Kommo nacen con `rev`; la corrección del nombre del borrador (`repararNombreAplicar_`) NO toca el
  sello a propósito (no hacer chocar a quien lo completa) y se anota en `BORRADOS_RECIENTES.r` (`recientesAnotar_`), que
  `leerCambiado_` manda igual; **una corrección A MANO en «Pedidos» estrena sello con `onEdit`** (disparador simple: anda
  apenas se guarda el código). **Todo borrado pasa por `doDelete`** (anota en `BORRADOS_RECIENTES.b` y en la hoja
  «Borrados»); una fila borrada a mano hace fallar la cuenta y se lee entera. Un camino NUEVO que escriba la hoja entra acá.
- **Retiros con sello**: el `.gs` compara el `rev` de `__ret_…`. El panel manda el sello con que se abrió ✏️ (`RET_FORM.rev`) o
  uno guardado desde acá (`SAVE_REV`), **nunca el de la lista de ahora** (pisaría la corrección de otro). El `conflicto` de un
  retiro va a `RETIROS`, no a `STATE`; si la fila del `conflicto` es EXACTAMENTE el alta propia que espera en la cola (su
  respuesta se perdió), `apiSaveAhora` saca el alta de la cola y reenvía la corrección con ese sello (una vez, `_altaPropia`).
- **Feriados**: `FERIADOS_GS` (.gs) = `FERIADOS` (página), fecha y nombre (`test_servidor` §15a). Un feriado nuevo va en los dos.
  `feriado` es un «no» firme (`RECHAZOS_FIRMES`); con `forzar` Administración lo mueve igual.
- `zOk_()` / la marca `zc` («ñ🔒€»): si Google no escribe en UTF-8, no se comprime; si la marca no llega bien, el panel descarta
  la comprimida y lee sin comprimir. Nunca se muestra una lectura con letras cambiadas.
- Pruebas: `test_lectura_delta.js` (29), `test_retiro_feriado.js` (16), `test_servidor.js` §15-§20. Su `Utilities` es de verdad
  (gzip de Node, bytes con signo): los otros arneses siguen con el de mentira y ahí el `.gs` contesta sin comprimir.
- **Publicado el 30/09** (bitácora §4he «Publicación»): el dueño pegó el `.gs`, probar dio ✅ y lo implementó ANTES de que se
  publicara la página (probado que anda: `test_lectura_delta` §10); la página salió a las 12:46. El diagnóstico de las 12:46:
  versión 2026-09-30-a, la comprimida viaja **260 KB en vez de 911 KB (~3,5 veces menos, no 7 como estimé)** y la de lo
  cambiado **1 KB**, las dos cuentas «da ✅». Volver atrás = ✏️ a la **versión 34** Y pegar la 28-a (enlace fijo a
  `4ded824…`, 1980 líneas). Los comentarios «~7 veces menos» de `pedidos.html` y del `.gs` ya dicen «~3,5» desde el `.gs`
  2026-10-02-a (§4hj).
  · El arqueo: probar mide SOLO la celda «Observaciones», que es donde vive (`filaArqueo` → `filaSistema`): 0 letras = vacío.
  El diagnóstico mide la fila ENTERA en JSON (496 = los nombres de los campos + el título «🧮 ARQUEO DEL CUADRE…» en
  `cliente`; una fila de sistema vacía da ~460 más el título). Dicen lo mismo: no es una pérdida.

## 🔧 Los 24 arreglos de la revisión en TRES niveles (§4hc → §4hd) — PUBLICADA 30/09 10:52 (`4ded824`)
Hallazgos en `RESPUESTA_CLAUDE.md` §22, arreglos en §23 y bitácora §4hd. El dueño: *«hazlo todo»*. Lo que hay que respetar:
- **Plata: dos funciones, dos usos.** `cobradoFueraDeAcuenta(p)` = solo cobros registrados, para el freno «poné el saldo»
  (lo que «A cuenta» tiene de más sobre el anticipo escrito es el 2° método, se reconozca como mixto o no).
  **`cobradoNoMostrado(p, acuForm)`** = para PROPONER montos («Usar como total», «SÍ, pagado»), con `contaCobrado` (una venta
  «SÍ, pagado» tiene el pago en el anticipo con «A cuenta» 0, §4cb). ⚠️ No mezclarlas: con la segunda el freno se apaga (X-2).
  Un adelanto en dos pagos que ya no se reconocen como mixto no se corrige desde el formulario (va a Contabilidad), y
  `ctaGuardarPago` decide «¿sigue siendo el 2° método?» mirando el PROPIO renglón.
- **Renglones del formulario**: uno con código o precio y SIN producto FRENA el guardado. Excepción: `data-de-pedido` (lo
  pone `editPedido`, se va al cambiar el código): vaciarle el nombre a un producto que ya traía el pedido lo SACA. `data-alm-pend`
  = el código se escribió sin saldo o sin ningún Excel (`stockHayAlgunExcel`); `prodCodigosDelAlmacen` completa SOLO esos, una
  vez, y la medida solo si está vacía. ⚠️ Nunca volver a completar en cada lectura todo renglón sin nombre (R4-2).
- **Código del almacén** = mismas protecciones que la lista de precios (`saldoCatDeCodigo`): «código de otra medida/producto»
  en el cuadrito, la pregunta al guardar y `stockAsignar` (no tilda ni reserva, `tot.codOtro`). Un código agotado se completa
  desde el histórico (`productoDeAlmacen` → `hist:true`, saldo 0).
- **El producto fuera de la lista que se agota sigue siendo él**: `stockCodRecordar` (en `confirmarImportExist`) conserva
  los códigos viejos mientras `stockCodRefs` los encuentre (pedido sin entregar o entregado ≤31 días, `STOCK.p`/`e`/`rs`), y
  `stockInfo` no adivina por nombre un código que el sistema conoce (`stockCodigoDelSistema`, está en `VENTAS_HIST`). ⚠️ Eso
  cambió el histórico de «Qué producir» (37/430 filas: las «Med.Esp. 160X200» ya no suman al 160x190): es a propósito (X-4).
- **Multicenter**: `ek30=stockEntregaClave(p, fs)` (30 días por fecha de ENTREGA, como los 15).
- **Días sin camión**: `resetForm` propone `proximoDiaEntrega()`; `sinCamionHtml()` arriba de Revisar y de la carga;
  «🚚 Próximo camión» en Cerrar día; «cambiale el DÍA» al cambiar solo el turno en un feriado; `saldoAvisos` contra el
  último día hábil; `atcRecogerFabDesde` con `diaHabil`.
- **Retiros**: `RETIROS`/`BORRADORES` se reemplazan SOLO con la lista del servidor (`leerCierresDeLista(…, true)`);
  `persistRetiro` saca de la cola las versiones viejas de ese retiro al guardar bien; un retiro borrado desde otro equipo no
  se vuelve a crear desde ✏️.
- **Proyección**: la curva va sin hora en domingo o feriado y, con hora, cada mes cerrado corta en su último día HÁBIL;
  `pryPatron` sin feriados; unidades: «P/» = «PARA», `PRY_CORTE`, y la palabra sola después de «FORRO/PROTECTOR DE COLCHON».
- **Pendiente (revisión de §23 con otra herramienta)**: `pedidosEnDiaSinCamion` mira de hoy−7 a hoy+90 y `sinCamionHtml` pone
  botón solo a los primeros 15; proponen todos los pendientes atrasados y «Ver todos». Y los tres del servidor de siempre.
- **Pruebas**: `tests/test_rev30_{plata,stock,dias,retiros,proyeccion}.js`. ⚠️ Un bucle que busque «el primer día de entrega»
  saltea domingo Y feriado (`typeof feriadoDe==='function' && feriadoDe(f)`), y para «el mes pasado» se fija el día ANTES de
  `setMonth(-1)` (el 31/10, «31/09» es el 01/10).

## 🔎 La revisión con cuatro agentes del 29/09 (§4gx) y sus arreglos (§4gy, PUBLICADA 29/09 10:02, `72aa862`)
Informe completo en `RESPUESTA_CLAUDE.md` §20 (hallazgos) y §21 (arreglos). Respuestas del dueño (29/09): *«No sale en
feriados, arreglá el 2, 3 y 4»*; el 6 y el 7/08 fueron feriado; logística NO sube el Excel de Moreno después de cargar
(M2 no pasa). Multicenter: *«a veces hasta 4 pedidos en el mismo día para su bodega»* → cuentan como UNA entrega (ver
«🏬 Eduardo a Multicenter»).
- **🚫 El camión no sale en feriados (A1)**: `feriadoDe(f)` lee `FERIADOS`.
  - `limTurno` da 0 (como el domingo), y `proximoDiaEntrega()` y `saldoDiaConCupo` los saltean.
  - El formulario no guarda un pedido NUEVO para un feriado, ni deja que una vendedora MUEVA uno a un feriado (aviso).
  - Uno que ya estaba en un feriado se corrige igual, y Administración lo mueve con `forzar`.
  - Lo dicen los carteles de cupos (formulario, Administración, semana de ocupación, 📅 Reprogramar, devolución de ATC),
    el cambio de turno y los avisos del importador de ROHO.
  - ⚠️ El portero del `.gs` NO conoce los feriados: una página vieja (sin F5) todavía puede guardar uno. Queda para la
    próxima versión del servidor.
- **Pago mixto (A2)**: `mixtoMismoMetodo(c, a)`: el 2° método nunca es el mismo método (y banco, si es QR) que el
  anticipo; el formulario no lo deja. Con varios candidatos del mismo día y recibo, vale el que CIERRA el «A cuenta».
  ⚠️ Ambigüedad que queda: en una «SÍ, pagado» (A cuenta 0), un pago de OTRO método del mismo día y recibo se lee como
  mixto. No se distingue de uno de verdad, y los montos igual cierran.
- **«A esta altura» y la curva, a la misma hora (A3)**:
  - `pryVentas` guarda `m` (minutos del día en Bolivia, `pryMinBo(ts)`), y `pryCargadaAl(x, d, min)` dice si la venta ya
    estaba cargada.
  - `pryAcum(V, ym, dia, min)` y `pryCurvaF(c, r, min)` cortan el otro mes al mismo día y a la misma hora de ahora.
  - La prueba (🧪) sigue con días enteros. Un mes más corto entra entero, y el texto lo dice.
- **Retiros con sello (A4)**: corregir un retiro manda `rev` (el de la lista o `SAVE_REV`). Con la 28-a, uno borrado
  desde otro equipo contesta `borrado` y no vuelve, tampoco desde la cola. ⚠️ Si dos equipos corrigen el MISMO retiro a la
  vez, gana el último: el `.gs` no compara el sello de las filas `__ret_`. Queda para la próxima versión del servidor.
- **Unidades (BAJA, regresión mía de §4gv)**: `PRY_SIN` saca «S/SOMIER», «SIN SOMIER» y «S/ COLCHON» antes de partir
  el renglón. `PRY_ES_SOMIER` acepta SOMMIER y BOX SPRING, y `PRY_NO_UNIDAD` suma servicios, muebles y errores de tipeo.
- Pruebas (rojas contra `040e1df`):
  - `tests/test_rev29_dias.js`: 26, 21 rojas;
  - `tests/test_rev29_pedidos.js`: 25, 15 rojas;
  - `test_proyeccion.js`: 126, 8 rojas.
- **Pendientes** (§20.3): M1, M3-M8 y las otras BAJA.

## 🔎 La revisión de Codex del 28/09 (§4gl): lo que hay que respetar
**PUBLICADA el 28/09 a las 15:02 de Bolivia** (`main` = `7fe7551`, junto con §4gm, §4gn y §4go; el dueño: «aprobado
todo»), con el servidor 2026-09-26-a. **El `.gs` 28-a se implementó ese mismo día ~15:24** (§4gp). El stock en el
servidor, «más adelante».
Codex revisó el informe §15 (`2040720`) y trajo `tests/test_codex28.cjs` (sus 8 comprobaciones, intactas; solo se le
agregó la línea de resumen y el JSON va a la carpeta temporal). Los cuatro hallazgos se arreglaron:
- **¿Manda la copia de acá o la de la lectura? Lo dice UNA función, `localManda(id, loc, srv, n0, enCola)`** (pedidos y
  retiros en `mergePending`): en vuelo, esperando turno o en la cola → acá; confirmado → si la lectura trae la fila, el
  sello MAYOR; si no la trae, acá solo si la lectura se pidió ANTES de la confirmación (atrasada). Pedida después, lo
  borraron desde otro lado: `borradoFuera` lo saca y avisa una vez (`BORRADO_FUERA`).
  ⚠️ «Antes/después» es un **contador** (`RED_N`: `apiList` → `_pedidaN`, `aplicarSello` → `SAVE_ULTIMO[id].okN`),
  **nunca la hora**: con el reloj quieto de las pruebas daban igual y se confundían. Una lista sin marca (una prueba que
  llama a `mergePending` directo) cuenta como pedida después de todo.
  ⏱️ **Y NADA SE DA POR BORRADO EN LOS PRIMEROS `LECTURA_VIEJA_MS` = 45 s** después de la confirmación (§4gn): si Google
  convierte la lectura en GET (§4fx), `doGet` contesta su caché de 20 s (§4du), que puede ser de ANTES del guardado, y
  con los servidores 26-a y 28-a esa copia tiene la misma forma que una lectura buena. Se mide con `relojMs()` (solo
  avanza): `apiList` → `_pedidaT`, `aplicarSello` → `okT`, `localManda(…, tPed)`. Sin esa ventana, un pedido recién
  cargado salía de la pantalla con «lo borraron» y su corrección no se guardaba (invitaba a un duplicado).
  `LECTURA_VIEJA_MS` tiene que ser ≥ `GET_CACHE_SEG` + 10 s (`test_lectura_vieja` §6 lo mide). En una prueba donde otro
  equipo borra en el mismo segundo, correr para atrás el `okT` (`pasaElTiempo` en `test_codex28_flujos`).
  🔁 **Y pasada la ventana, UNA lectura tampoco alcanza** (revisión de Codex de §18, §4go): un `doGet` lento deja su
  copia vieja más tarde. La primera ausencia es una SOSPECHA (`u.faltaT` = cuándo llegó; el pedido se queda, sin aviso) y
  `borradoConfirmarLuego` relee sola a los `BORRADO_CONFIRMA_MS` = 25 s (≥ `GET_CACHE_SEG` + 5 s). Recién una lectura
  pedida después la confirma (`borradoFuera`), y una que lo trae borra la sospecha. **No es garantía** (dos `doGet`
  lentos seguidos): la garantía es que el servidor diga de cuándo es su lectura, y la 28-a no lo dice.
  Los avisos de borrado **no invitan a cargarlo de nuevo** («confirmá con administración que de verdad lo borraron»):
  no volver a «hacelo como pedido nuevo».
- **`submitPedido` no guarda un pedido que la lectura de justo antes ya no trae** (lo borraron mientras estaba abierto):
  `guardarYa` lo recreaba.
- **Servidor `.gs` 2026-09-28-a — IMPLEMENTADO el 28/09 ~15:24** (§4gp: probar ✅ a las 15:21, 1063 filas, stock
  22.642/50.000 = 45 %; 🔒 Cerrar día dice «versión 2026-09-28-a» sin línea gris): un guardado CON sello de una fila que
  no existe → `borrado`, sin tocar la hoja. Excepto las filas fijas del sistema (`filaFijaSistema_`: `__…` salvo
  `__ret_…`). El panel lo trata como «no» firme (`RECHAZOS_FIRMES`): fuera de la pantalla y de la cola, a los rechazos
  con lo que se perdió, y aviso. Una página vieja (`2040720`, sin F5) deja el `borrado` en su cola y lo reintenta sin
  tocar la hoja; con F5, la nueva lo saca. **Volver atrás = ✏️ a la versión 33** («26 sept 2026, 11:30» = la 26-a)
  **Y** pegar la 26-a del enlace fijo a `ea81bb0…` (1965 líneas).
- **Saldo**: lo que va en una recogida programada llega el día de ESA recogida (`saldoEntradas`: Moreno sin programar en
  `STOCK_DIAS_RECOGIDA`, cada recogida con su `llega`, repartiendo `enRecogida` sin pasarse) → «🚚 VIENE DE MORENO ·
  logística lo trae el…». Sin cupo en `SALDO_DIAS_CUPO` días no se promete ningún día (`saldoDiaConCupo` → `sinCupo`,
  `saldoPonerDia`): «⚠️ SIN CUPO…», en ámbar. Todo lo que calcule un día prometido pasa por `saldoPonerDia`.
- ⚠️ `doGet` contesta igual que la lectura por POST y sale de una caché de 20 s. La primera versión de §4gl, con una
  caché de antes de un guardado, sacaba de la pantalla lo recién guardado con «lo borraron» y NO guardaba su
  corrección. **Resuelto en la página (§4gn) con la ventana de `LECTURA_VIEJA_MS`** (arriba). El arreglo de fondo sigue
  siendo que el servidor diga en la respuesta de dónde y de cuándo es su lectura (otra versión del `.gs`).
- **Los textos de `borrado` quedan como están** (dueño, 28/09, §4gp: *«los choferes hasta hoy no marcan nada…
  dejemos mientras como está todo»*). El cartel del chofer dice «otra persona cambió» y pide rehacer ✅ y la foto de
  un pedido que ya no está. El formulario queda abierto sobre un id que ya no existe. **Los choferes todavía no marcan
  ✅ ni cobros en el panel**: no volver a proponerlo hasta que lo hagan. La 28-a no protege filas nunca selladas
  (`rev` 0).
- Pruebas: `test_codex28.cjs` (8), `test_codex28_flujos.js` (23; 13 rojas con página 2040720 + `.gs` 26-a; con la página
  nueva y el `.gs` 26-a, 7 rojas = lo que necesita el servidor), `test_rev8_saldo.js` §10-11.
- **Espera al dueño**: validar el stock en el servidor al guardar (Codex: no bloquear la venta; antes, las mismas reglas
  que `stockData` en el `.gs`).

## 🏬 Eduardo a Multicenter en la proyección de stock (§4gm, 28/09): lo que hay que respetar
**PUBLICADA el 28/09 a las 15:02** (`7fe7551`), junto con §4gl, §4gn y §4go.
- **🏬 Varios pedidos de Multicenter el MISMO día son UNA entrega** (dueño, 29/09, §4gy, publicada 29/09 10:02, `72aa862`): *«hace pedidos por unidades, a
  veces hasta 4 pedidos en el mismo día para su bodega»*. `stockEntregaClave(p, f)` usa la fecha como clave de la
  entrega para Eduardo → Multicenter (`nVentasRotacion`, `nVentas`, `n30`); lo demás sigue por pedido. Las unidades se
  suman igual, y los umbrales no cambian. `test_eduardo_multicenter` §8.
  ⚠️ **«El mismo día» es la FECHA DE ENTREGA que pone el dueño** (dueño, 29/09 a la noche: *«cuando se entrega es la fecha
  que yo coloco de entrega, a veces cargo el pedido el mismo día para entregar ese mismo día»*; solo él y ROHO pueden
  agendar para hoy, `esVendedorLite`). Las dos ventanas (15 y 30 días) juntan por `fs` (fecha de salida) desde §4hd (R4-3,
  publicada 30/09). La ventana de 30 días se sigue MIDIENDO por fecha de venta (§4dv); lo que cambió es solo cómo se
  juntan los pedidos de Multicenter.
- **La regla vive en UN lugar, `stockPedidoUnico`, y en este orden** (🔁 desde el 02/11/2026, §4od; el orden de antes era
  RPT → Eduardo a Multicenter → `stockPuntual` → las otras ventas de Eduardo afuera):
  1. RPT → nunca es venta;
  2. `stockEsInterno(p)` (vendedor en `CONTA_INTERNOS`) → afuera;
  3. `stockClienteFuera(p)` (mayoristas: Tienda Amiga, Copacaba, Luis Franco) → afuera;
  4. **`stockEduardoMulticenter(p)` → es demanda** (por delante de `stockPuntual`);
  5. `stockPuntual` (Multicenter de OTRO vendedor, consignación, ROHO a «TIENDA n») → afuera; **todo lo demás, Eduardo
     incluido, es demanda**.

  Desde que todo Eduardo cuenta, esta excepción solo decide que Eduardo → Multicenter pasa por delante de `stockPuntual`
  (Multicenter de otro vendedor sigue puntual) y que sus pedidos del mismo día son UNA entrega (`stockEntregaClave`).
- **Identidades, definidas una vez y usadas por la exclusión y por la excepción**:
  - `stockEsMulticenter`: la palabra entera «MULTICENTER» en `normNombre(cliente)`. No hay id de cliente. Nunca «multi»
    a secas: traería a MULTIESPUMAS. «MULTI CENTER» y «MULTICENTRO» quedan afuera a propósito (no están verificadas).
  - `stockEsConsignacion`: manda sobre Multicenter.
  - `stockEsEduardo`: la palabra «eduardo» en el vendedor.
- **Entra en todo lo que proyecta**, porque todo pasa por `stockPedidoUnico`: el ritmo de 15 días (→ rotación, reserva,
  pedir y la columna **7 días** de «Qué producir»), los 30 días, `ventasPanelIndex` (60 d / 90 d / tendencia) y lo que se
  copia para la fábrica. `vendidosEduMc`/`v30EduMc` son solo para los textos. **Los umbrales no cambiaron.**
  ⚠️ El cuadrito del saldo del formulario NO cambia: usa lo pendiente de todos (`comp`), nunca el ritmo (§4gn).
- **La consignación, dos medidas a propósito** (§4gn): la excepción descarta lo que PAREZCA consignación
  (`stockPareceConsignacion`, `/\bCONSIG/`: «CONSIGNADO», «CONSIG.»), y los puntuales de los otros vendedores siguen con
  «CONSIGNACI…» (`stockEsConsignacion`), sin cambios. `stockPuntual` usa las mismas funciones de identidad:
  `STOCK_PUNTUAL` ya no existe.
- **Quién fue el pedido único, en palabras**: `stockUnicoQuien(o)`. No volver a escribir «Lo vendió Eduardo:» a secas.
- **Confirmado por el dueño (28/09)**: en los pedidos de Eduardo a Multicenter, «MULTICENTER» va en el **cliente** (no en
  «Facturar a»). La regla mira el cliente, como la exclusión de siempre. Codex revisó §4gm y dio conforme (§4go).
- **No hay caché que migrar**: el índice se arma de cero y `SALDO_CACHE` se renueva con cada lectura.
- ⚠️ **El histórico del sistema (`VENTAS_HIST`) no dice vendedor ni cliente** y trae todas las ventas: no se separa
  nada ahí. El cartel de «Qué producir» lo dice.
- **Decidido por el dueño (28/09)**: las compras grandes y sueltas de Multicenter **no se cargan al panel** («para no
  entorpecer los pedidos regulares»), así que **NO se agregó ningún tope** al plan del mes (60 d / 90 d no tienen umbral
  de entregas para nadie: una compra única de 40 en agosto subía octubre de 9 a 24). Se le avisó que así el panel no
  aparta ni descuenta esas unidades hasta el Excel siguiente, y que «Qué producir» no las pide.
  - **Los pedidos grandes van directo a logística, NO entran al panel** (dueño, 28/09: *«no nos compliquemos»*). Se
    fabrican aparte para no dejar sin stock a los vendedores; solo salen del almacén si hay la mitad y queda saldo,
    y eso lo decide logística. La marca «PEDIDO ÚNICO» que se propuso quedó **descartada**: no volver a proponerla.
  - Dicho y no es un error: los umbrales miran el PRODUCTO, no la compra. 8 de Multicenter + 10 del equipo pasaron el
    TITANIO de `media` a `alta`.
- Pruebas:
  - `tests/test_eduardo_multicenter.js`: 35 comprobaciones, 21 rojas contra `2040720`, con los números exactos del
    ejemplo. Abre la página publicada desde git (`ANTES=<sha>`) con los mismos pedidos, así que «lo que no cambia» (y
    el cuadrito del formulario) se compara literal.
  - `test_adm_alta` §3 se cambió a conciencia.

## Quién vendió qué (buscar por producto) y sacar un PDF
Administración → **🔎 Quién vendió qué** (§4db → §4df): productos (separados por coma, entra
el que tenga cualquiera, sin acentos: «bahía» = «BAHIA») + **vendedor** (desplegable: Todos +
la lista fija + los que aparezcan en los pedidos, Eduardo y ROHO incluidos — SIN
`contaExcluido`) + desde/hasta. **El filtro de cliente se fue** (09/09, pedido del dueño): el
cliente queda chiquito bajo la nota. La respuesta es el **cuadro por vendedor** (`porVend`:
pedidos, unidades, plata, qué productos; el que más vendió primero, empate por plata) y abajo
el detalle por **renglón**, agrupado por vendedor y por fecha. Sin producto ni vendedor pide un
dato. **Cada renglón del detalle abre el pedido** (`busAbrirPedido` → `showPedidoModal`, el
modal está en z-index 4000 sobre el overlay 3000) y hay un botón «Ver pedido» `no-print`;
**tocar un vendedor del cuadro lo deja como filtro** (`busElegirVendedor`). El PDF sale por
🖨 Imprimir → «Guardar como PDF» (sin librerías); la carátula impresa lleva productos,
vendedor, período y totales porque los filtros no se imprimen. `tests/test_buscar.js`.

## 📦 Productos del mes (Contabilidad → Ventas)
Botón al lado de ⬇️ Excel (lo hizo la otra herramienta, bitácora §4dd): consolidado por
producto (código + medida) y detalle por renglón de lo vendido en el **mes** elegido, para el
**vendedor** elegido, con el mismo corte Ingreso/Entrega de la tabla. Ignora el cuadro Buscar,
y en Día/Todo pide elegir Mes. Pide la lista entera al servidor (`apiList`), no usa `STATE`.
⚠️ **Vive en un SEGUNDO archivo, `productos-mes.js`** — `pedidos.html` ya no es uno solo:
se carga con `<script src="productos-mes.js?v=…">`, así que al tocarlo hay que subir el
`?v=` (si no, el celular sigue con el viejo en caché) y validarlo aparte con
`node --check productos-mes.js`. `tests/test_productos_mes.cjs`.

## 🏪 RPT — Reposición de tienda (§4dk)
- 🏪 **Una RPT atrasada no va en el rojo «Pasaron su turno sin entregar»** (16/12, dueño con la RPT 12-005 de Central: «no debería salir rojo y perjudicar
  su puntaje del vendedor»; PUBLICADO 16/12, versión 2026-12-16-b): sale aparte en gris (`atrRptItem`: «🏪 reposición de tienda que todavía no llegó ·
  la lleva logística»), en «Para hacer» de la vendedora y en «👑 Ver todos»; tampoco cuenta para el número rojo ni para Bloki (`blokiGolpeDatos`). El
  «Panel al día» y el bono nunca la contaron (miran factura, avisos, ubicaciones, Kommo y efectivo). Un pedido de cliente atrasado sigue en rojo.
  `tests/test_rpt_atraso.js`.
Tercer botón junto a 📄 OC y 🎧 ATC. El vendedor pide lo que necesita su tienda, logística lo
ve y lo **agenda como cualquier entrega**, y sale el **Excel del formato** para mandar por
correo + el mensaje de **WhatsApp**.
- **El tipo viaja en el propio número** (`RPT 09-001`), igual que la ATC: ninguna columna
  nueva en la planilla. `esRPT`/`ocTipoDe`/`ocPrefijo`; `nextOcMes(fecha,tipo)` lleva **tres
  series independientes**. El **destino se guarda en `cliente`** (la sucursal): así entra
  solo a la lista de carga, la ficha del chofer y el mapa. `SUCURSALES` (§4dn) son **siete**:
  Tiendas Roho, Mia Plaza, Buenos Aires, Central, Mutualista, Charcas, Carmelo — el campo es
  un `input` con lista, así que se puede escribir otra. Autocompleta zona/dirección/maps sin
  pisar lo escrito. **Ubicaciones y zonas las dictó el dueño** (§4dn) — no se tocan sin
  preguntarle: `Central→Central · Mia Plaza→Mia Plaza · Buenos Aires→Centro ·
  Mutualista→Mutualista · Charcas→Centro · Carmelo→Feria · Tiendas Roho→Norte`, y Buenos
  Aires y Charcas comparten «Centro» **a propósito**. Las ubicaciones son el pin exacto
  (`?q=lat,lng`, sin el `&aprox=1` de §4dh); **Tiendas Roho tiene zona pero NO pin**, también
  a propósito: no es tienda propia y sus entregas no van siempre al mismo lugar.
  ⚠️ Antes había ahí zonas que **inventé yo** («Norte», «Centro») y `sucursalElegida()` las
  escribía solas, desviando la ruta del chofer sin que nadie lo notara.
- ⚠️ **Las zonas se agrupan sin mayúsculas ni acentos** (§4dn, `zonasDeLista`/`zonaCanonica`):
  antes «Centro», «centro» y «CENTRO» eran tres zonas — tres sugerencias en `dl-zonas` y los
  pedidos repartidos en tres barras de «Concentración por zona». Mismo bug que el de «Carola
  Chavez»/«Carola Chávez», en otro campo. Se muestra la escritura que más se repite.
- **NO es una venta** → `fueraDeConta` la deja afuera de Contabilidad y del Cuadre.
  **SÍ sale del depósito** → `stockCuenta` la deja pasar y lo pendiente se cubre.
  ⚠️ **Pero NO es rotación**: va por `stockPedidoUnico` (como los pedidos de Eduardo, §4dj)
  porque el colchón **cambió de lugar, no se vendió** — contarlo como venta lo contaría dos
  veces y el panel mandaría a fabricar el doble. `vendidosRpt` la separa de la de Eduardo
  solo para que el cartel diga la verdad (`stockUnicoEtq`).
- Por renglón: `rtipo` (Reposición/Adicional) y `robs`, adentro del JSON de productos con la
  misma convención que `precio` (si no corresponde, la clave no se guarda).
- `pintarDocTipo(limpiar)` es el repartidor: esconde **y limpia** lo que ATC y RPT no usan
  (nota, cobro) — esconder solo no alcanza, se guardaba invisible.
- **El Excel** (`rptHoja`) copia el formato del dueño fila por fila, con el logo adentro
  (`LOGO_B64`) y la lista `"Reposición,Adicional"` en `E12:E31`. ⚠️ El orden dentro de
  `<worksheet>` **no es libre**: cols → sheetData → mergeCells → dataValidations → drawing.
  Los estilos nuevos van **al final** de `STYLES_XML` (`XS_TIT`…`XS_MAIL`, 18–27): mover uno
  del medio repinta todos los otros Excel del panel.
- ⚠️ `xlsxHoja` tenía la regex de celdas glotona: una **celda vacía con estilo** se tragaba
  la de al lado (valor corrido de columna, en silencio). Arreglado en §4dk.
- **§4do — logística las encuentra y le gritan**: chip **🏪 Reposiciones** en Administración
  (`QUICK_DEFS`), y aviso ámbar `sticky` en `#adm-rpt` (`rptAtrasadas`/`renderRptAtrasadas`,
  `RPT_DIAS_AVISO`=3) con las que pasaron 3+ días **desde la fecha de entrega** sin marcarse
  entregadas. ⚠️ El corte NO se mide desde que se cargó: una pedida hace 10 días para mañana
  está bien. Y al guardar una RPT, **el Excel va primero y ancho** — el dueño copió el texto
  de WhatsApp y lo pegó en una hoja creyendo que era el formato; `bajarRptExcel` además ya no
  falla en silencio.
- `tests/test_rpt.js` (109 checks).
- **§4dl** — repaso: (1) **«Quién vendió qué» ya no cuenta ATC ni RPT como ventas**
  (`buscarData`); lo que queda afuera se dice con `busFueraTxt`, abajo del cuadro y en la
  carátula impresa. ⚠️ Hasta el 09/09 las ATC SÍ entraban marcadas — está anotado en la
  bitácora y volver atrás es una línea. (2) Con **ROHO** el tipo vuelve solo a OC: el
  selector se esconde y el formulario quedaba sin salida. (3) Verificado: 25 productos en
  una RPT (la hoja crece), y los Excel de siempre siguen saliendo.

## 🛡️ La revisión de ChatGPT del 12/12, con la de Fable (13/12; dueño: «Aprobado publica»; página 2026-12-13-b, servidor 2026-12-13-a)
- `apiPost` de un `save`: `ok:true` vale solo con `pedido` del mismo id y `rev` numérico MAYOR al enviado (`_revEnviado`; filas `__` solo rev>0); si no,
  `sin_confirmacion_guardado` y la copia queda en la cola. ⚠️ Un doble de `fetch` en una prueba que conteste un `save` tiene que devolver `pedido` con `rev`.
- `mismoContenido(a,b,permitirRenumeracion)` compara la OC (solo admite la renumeración de un alta nueva de la misma serie y mes, nunca ROHO) y un campo
  que falta en la copia y tiene valor en la hoja = cambio (borrar desde una ficha vieja da `conflicto`). Verificado con las 2.959 filas reales.
- Servidor: `monto_invalido` (saldo/acuenta vacío, null o texto sobre un valor ≠ 0), `fecha_invalida` (solo si la fecha cambió), serie RPT propia
  (`ocSerieGs_`), la OC de ROHO nunca se renumera y se compara sin mayúsculas, 4 somieres fuera del Titanio (`WA_CCM_COD_NO`), Valeria «Nueva en práctica»
  y `waSucLista_` solo con tiendas reales. Los dos errores nuevos están en `RECHAZOS_FIRMES` y el formulario marca el campo.
- Una EDICIÓN no puede dejar sin nombre una venta que ya lo tenía, también las de la bandeja de Kommo (`quitaNombre`); una fila vieja sin nombre se
  sigue completando (`test_roho_cliente` 8e-8e3).
- `misReintentarCola(objetivo)`: «✓ Ya llegó» solo si el servidor confirmó ESE pedido (o su `SAVE_ULTIMO.okN`); `flushPending` devuelve
  `confirmados`/`negativos`. `pedirClaveEquipo` no dice «Conectado» con la lista incompleta u ocupada.
- Cuadre, «Efectivo en mano del chofer» con una vendedora en «Todo»: por cobro con `efePareo().porCob`; lo de un mes cerrado (`efeCerrado`) aparte;
  sin asignación fiable, «Sin desglose». `crdVer(id, rt, v)`: el «✓ Visto» de una revisión decidida es por asesora.
- Colores del formulario con más contraste (`#view-form{--green;--teal-dk;--amber}`, Guardar y los botones elegidos `#00766f`) y el texto nuevo de
  `claveMotivoLineas`. «Ir al monto del pago» (opcional de ChatGPT) NO se incluyó.

## 📷 Las fotos: hasta 10, el error que queda escrito y la foto de la nota en las fichas (14/12; dueño: «permite que puedan subir hasta 10 fotos… ¿qué pasa si no se sube? ¿sale mensaje de error?» → «10» en comprobantes, ATC y revisiones; y «las fotos que suben los vendedores en PEDIDO… no se ven en contabilidad… debería verse todo lo que se sube de cada cliente»; PUBLICADO 14/12: servidor 2026-12-14-a por `publicar-gs.yml` (versión 113 de Google, contesta 2026-12-14-a; volver atrás: la versión 112 = la 13-a) y página 2026-12-14-b, `7b928baa`; volver atrás de la página: la 2026-12-14-a, `c5a8eae5`)
- Topes: `COMP_MAX`=10 (antes 4: formulario, Contabilidad, retiros, cobranza), `ATC_FOTOS_MAX`=10 (antes 2), `CRV_FOTOS_MAX`/`CRP_FOTOS_MAX`=10
  (antes 4). Claude sigue leyendo 2 fotos de una ATC (`atfFotos`, el costo). ⚠️ `compsArr` corta al LEER en `COMP_MAX`: una página vieja lee 4.
  Por eso cada guardado lleva **`im:10`** y el servidor **2026-12-14-a** (`fotosQueSePierden_` en `doSave`) contesta `actualizar` (motivo
  `fotos`) a una página sin `im` que reescribe una fila con un pago de más de 4 imágenes o una ATC de más de 2 fotos y no las manda todas.
  ⚠️ Primero el servidor, después la página (la página sola manda `im` y una vieja no se frena hasta el servidor).
- Si una imagen NO se sube: `fotoFallo(e|res, qué, dónde)` arma el motivo en palabras (sin red / Google no la guardó / no es una foto /
  tardó) y lo deja en `FOTO_ERR`; la tira de comprobantes (`compTiraHtml` → `fotoErrHtml('comp')`) y la de la ATC (`'atc'`) lo muestran
  hasta la próxima subida buena (`fotoErrBorrar`), con «🔄 Elegir de nuevo». Varias juntas: «Subiendo la imagen 2 de 6» y al final un resumen
  (`COMP_LOTE`). El recuadro dice «N imágenes subidas… quedan con el pago al guardar» (antes «ya quedó», antes de guardar).
  ⚠️ Un camino NUEVO que suba fotos usa `fotoFallo` en sus dos errores (respuesta mala y `catch`).
- La foto de la nota de venta (`nfot`) en las fichas: Contabilidad «📎 Fotos de esta venta» (`archivosVentaHtml`: nota + entrega + ATC; los
  comprobantes siguen en cada pago), Mis pedidos y Administración (en «Más datos»; `notaFotoTiraHtml`); visor `abrirVisor(id, i, 'nota')`.
- 🔎 **Revisión de Fable (14/12), arreglada**: `im` es de la FILA, no de la página: `setPending` (el único que escribe la cola) anota la
  huella de lo que ESTA página encola (`me_im_cola`, `imColaMarcar`/`imColaEs`); lo que dejó una página vieja sale sin `im` (`opts.imNo`) y un
  `actualizar` con motivo `fotos` lo saca de la cola con aviso. El servidor también frena un RETIRO (`__ret_`, columna «Fotos» con más de 4) y
  `idsFotoEnUso_` cuenta `atc.fot` y `nfot`. El error escrito es de UNA tira (`fotoErrClave(agregarFn)`: la función de «Adjuntar» + el pedido
  o retiro), se olvida en `resetForm`, `closeModal` y `abrirRetiros`. El resumen de varias juntas dice cuántas no entraron. En Administración
  la foto de la nota va en «Más datos» (lleva precios, §4lz). `mismoContenido` compara las fotos sin el tope. Guía: «hasta 10» (`NOVEDADES_V`).
- 🔎 **Segunda revisión de Fable (14/12)**: la sospecha va también por ID (`me_im_cola.__s`): si en la cola hubo una fila sin marca de un
  pedido, lo que esta página encole de ese pedido tampoco se marca (`imColaCalcular`); se limpia tras una lectura buena sin nada de ese id en
  la cola (`imColaLimpiar`, desde `mergePending`). Un rechazo `fotos` trae la fila de la planilla y la pone en pantalla (`imColaTraerDelServidor`;
  hasta entonces la sospecha es `2` y no se limpia sola). La marca se escribe con `lsPoner` DESPUÉS de la cola. Durante un lote no sale
  «Ya subiste las 10» (lo dice el resumen). El registro de rechazos del `.gs` dice «quitaba fotos» para el motivo `fotos`.
- 🔎 **Tercera revisión de Fable (14/12)**: un guardado directo (`apiSaveAhora`) de un id sospechoso también va sin `im`. El rechazo `fotos`
  borra `SAVE_ULTIMO`/`SAVE_REV` de ese id (la copia recortada de acá no «manda» 90 s) y, con la fila YA fuera de la cola, pide una lectura
  NORMAL (`imColaTraerDelServidor` → `refrescarEstado`): pasa por `mergePending`, así un retiro va a RETIROS (no a los pedidos) y lo que está en
  camino sigue mandando. La sospecha (1 o 2; un 2 no baja a 1) se borra SOLO al final de `mergePending` si la pantalla quedó con la fila de la
  planilla (`imColaLimpiar(guardar)`: no en `deAca`, ni en la cola, ni en camino, ni abierto en el formulario `EDIT_ID` o en `RET_FORM`).
- 💵 **Los comprobantes de pago en las fichas** (14/12, dueño con la venta 12-202: *«¿dónde está la confirmación del pago? ahí yo no veo
  comprobante»* → *«agrega los comprobantes en la ficha y publica»*): `pagosFotosHtml(p)` (de `contaPagos`, agrupados por pago con método,
  monto, día y recibo) en la ficha de Mis pedidos y en «Más datos» de Administración (lleva plata); en Contabilidad ya van al lado de cada pago.
  Visor: `abrirVisor(id, i, 'pagos')` (`pagosFotosIds`). Página 2026-12-14-d.
- 💵 **El comprobante contra lo anotado y el total de la venta** (14/12, dueño con la 12-202: *«el comprobante dice 1.900… ¿acaso Claude no lee los
  comprobantes?»*, *«debió mencionar saldo a favor o pago de más»* → *«ármalo y publica»*; página 2026-12-14-e): `cpvEstado(p)` suma lo que dicen las
  fotos leídas (`IAC.res`) de los pagos con comprobante (sin efectivo ni recargos; por pago, como `iacComparar`; un N° cuenta una vez; un pago cuya
  foto o N° está en OTRA venta no se compara, `cpvOtrasVentas`), y da `dif` (contra lo anotado) y `favor` (= `contaCobrado` + dif − `prodTotal`,
  solo con todos los precios). Cuenta desde un centavo (`CPV_TOL`=0.005, dueño: *«en Contabilidad todo debe coincidir así sean centavos»*; página 2026-12-14-f). Al GUARDAR el formulario con una foto subida ahí y ya leída (`cpvEstado(rec,
  true)`), si se anotó de menos o hay saldo a favor, pregunta (después de `dscRevisar`): «Falta un producto» / «Corregir lo anotado» vuelven;
  «hay que devolverle» / «otro motivo» (escrito) guardan `cpv` {r, x, sig, t, q} en los productos (vale mientras `sig` = dice|anot|favor). A la
  vista hasta resolverse: `cpvBox` en la ficha de Contabilidad, Mis pedidos y «Más datos» de Administración (pide la lectura ya hecha con
  `leer:1`, no gasta), con botones para contestar ahí (`cpvResponder`), y «Para hacer» de la vendedora y de Contabilidad (`cpvHacerItem`).
  Con la planilla del 14/12, 4 de 393 ventas de 45 días. Playwright: `CPV_PRUEBA`. `tests/test_comprobante_total.js` (13).
- `tests/test_fotos_diez.js` (33), `tests/test_fotos_diez_servidor.js` (14; 5 rojas contra la 13-a). Cambiaron a conciencia:
  `test_comp_varias` (12 → 10), `test_atc_obligatorio` (fija el tope en 2 para probar la lógica), `test_cruce_ventas` 8z.

## 🧩 La segunda propuesta de ChatGPT, 03 + 04 + 01 (14/12; dueño: «aplica las propuestas» → «publica»; PUBLICADO 14/12, página 2026-12-14-a, `c5a8eae5`; el servidor no cambia)
- **03** la decisión de un «Pedir revisión» (`crvEstadoDeFicha`, `crvCambioDeFicha`, `crvPuedeUsarIa`): si la revisión cambió desde que se abrió la ficha
  (evidencia nueva), no deja confirmar («Cambió la revisión…»); en cola dice «quedó en cola y se manda sola» (nunca «ya lo ven»); la pre-decisión de
  Claude vieja sale «Sugerencia anterior desactualizada» y no se usa. ⚠️ Rechazada al reconectar, el motivo hay que escribirlo de nuevo (pendiente).
- **04** la ficha del chofer en «Todo» con todo rendido salvo meses cerrados: «Sin saldo por rendir en meses abiertos…» (`_chCerrado`). Ningún monto cambia.
- **01** lectura: montos enteros en la ficha de Contabilidad y Mis pedidos bajo 640 px, los cuatro pasos en el celular, `label for` en los campos del pago,
  colores más oscuros en la ficha (`:has(.cta-anc)`), la decisión (`:has(.crvd)`) y «¿Quién lo atiende?», y la pestaña corta «¿Libre?» (aria-label «¿Quién lo atiende?»).
- Afuera: la 02 «Ir al monto» (dueño, 13/12) y el experimento del calendario. Simulaciones en `scratchpad/gpt2chk` (no en el repo).
- 🔎 **Revisión de Fable (14/12), arreglada**: lo escrito en la decisión (a quién, casillas, motivo) se guarda en el aparato (`me_crv_borr`,
  `crvBorrPoner`, 7 días) al tocar Guardar y vuelve al reabrir («✍️ Recuperé lo que habías escrito»; «🔄 Ver lo nuevo» en el aviso); se borra al
  guardar en la planilla. «Cambió la revisión» dice si llegó evidencia (`crvEstadoDeFicha` [0..5]) o si otra persona ya decidió/pidió pruebas.
  Las casillas de 44 px y la barra de pasos nueva SOLO en el celular (`(max-width:899px),(pointer:coarse)`, `@container (max-width:440px)`):
  en la compu la barra queda igual que antes. `overflow-wrap:anywhere` de los montos solo bajo 640. `tests/test_crv_ficha_cambio.js` (11).

## 🚀 Publicar el `.gs` sin copiar y pegar (26/11, dueño: *«que modifiques el archivo directamente sin que yo tenga que copiar y pegar»*; EN MAIN y PROBADO el 27/11: run #4 puso la `2026-11-26-pry-b` = versión 89 de Google, el servidor contestó esa versión)
Workflow **`publicar-gs.yml`** (solo a mano; hay que escribir la `SCRIPT_VERSION`): `clasp pull` (copia de seguridad como artefacto 30 días) → `herramientas/gs_publicar/preparar.py`
cambia SOLO el archivo principal (el de `function doPost(`, con su nombre en Google) y deja los archivos aparte del dueño y `appsscript.json` →
`clasp push` → `clasp version` → `clasp deploy -i <la implementación de la /exec del secreto PANEL_URL>` (la dirección no cambia) → lee la versión que contesta el servidor.
⚠️ `clasp push` BORRA lo que no esté en la carpeta: nunca subir el `.gs` suelto. Secretos de GitHub (el repo es PÚBLICO, nada en el código): `APPS_SCRIPT_ID`
y `CLASPRC_JSON` (`~/.clasprc.json` tras `npx @google/clasp@2.4.2 login`), más `PANEL_URL` que ya existe; en Google, la API de Apps Script activada. Un permiso nuevo del `.gs` sigue pidiendo aprobarse en el editor.
`tests/test_gs_publicar.py` (13). ⚠️ clasp 2.x BAJA los archivos como `.js` (no `.gs`): `preparar.py` busca el principal en los dos; `node --check` no abre `.gs` (el workflow copia a `.js`). El proyecto del dueño tiene solo 2 archivos (el principal y `appsscript.json`): `herramientas/clave_equipo.gs` y demás archivos aparte NO están ahí; si se agregan al proyecto, `preparar.py` los conserva. Secretos `CLASPRC_JSON` y `APPS_SCRIPT_ID` cargados el 27/11.

## ✏️ «Cambiar productos» desde Contabilidad y 🔧 lo cobrado por ATC en el libro (04/12; dueño: *«desde contabilidad editar un producto / precio… por si hubo cambio, error o devolución»*, *«falta una línea… cobrado por ATC»*; la línea y el total PUBLICADOS 04/12, versión 2026-12-04-a)
- «✏️ Corregir precios y montos» de la ficha edita AHÍ cada renglón: producto, medida, código, cantidad y precio (`ctaProdFilaHtml`), ✕ lo saca
  (devolución), «＋ Agregar producto» (`ctaProdAgregar`), «Usar la suma» (`ctaUsarSuma`). Guardar (`ctaGuardarMontos` → `ctaProdsLeer`, `heredarMarcas`)
  no toca fecha, turno ni dirección (dueño: *«por error podrían mover la entrega»*: NO volver a mandar al formulario de Pedidos). «✏️ Cambiar productos»
  (`ctaCambiarProductos`) abre ese editor. Con pagos registrados, cambiar PRODUCTOS pide la contraseña del candado (`ctaProdsClave`); solo un precio,
  no. `tests/test_conta_cambiar_prod.js` (24).
- ↩️ **Lo devuelto al cliente** (dueño: *«pagó 3.400 y el producto le quiero poner 2.800… un botón que diga se devolvió la diferencia»* → «Salida el día
  de hoy»): con lo cobrado por encima de lo que suman los productos (`ctaDevDif`), la ficha ofrece «↩️ Se devolvió la diferencia» (`ctaDevHtml`,
  `ctaDevGuardar`, con la contraseña del candado; 🗑 `ctaDevAnular`). Va en `dvl` [{t, f, bs, m, b, e, q, n}] en TODOS los productos (`heredarMarcas` lo pasa).
  Los pagos NO se tocan: `contaCobrado` y `ventaTotal` restan `devueltoDe(p)`; `objetivoCobro`/`totalCobrado` siguen brutos y `ventaBruta` es la base
  de los pagos (lo que antes usaba `ventaTotal` para el objetivo). El Cuadre la pone ese día en negativo (`cuadrePagos`, `dev:true`); el efectivo de cada
  uno, tarjetas y la caja de la tienda la saltean. ⚠️ El `.gs` (cierre del día, efectivo) todavía no conoce `dvl`.
- El libro de Ventas (`cxTopPintar`) suma «🔧 Cobrado por ATC contra costo» (`.lb-stc`, la cuenta de `ctaStcDatos`; tocarla = `cxStcIr`) y «🧮 Total con ATC» (vendido + ATC; cobrado + ATC). No suma a «Vendido», metas ni comisión.

## 🛍️ Lo que va por transportadora lleva doble bolsa (04/12; dueño: *«los productos marcados para transportadora siempre llevan doble bolsa»*)
`fichaObsChips` pone «🛍️ Doble bolsa» (o cambia «Con bolsa» a doble) cuando `fichaVaPorTransporte(p)`: la flota marcada (`flotaDe`) o TRANSPORTADORA /
BIMODAL / FLOTA en la dirección, la zona o la nota (Copacaba y Luis Franco van a «TRANSPORTADORA ZONA BIMODAL»). Sale en «Antes de cargar» y en la ficha rápida
en rojo y PARPADEANDO hasta que se tilda (`c.tr` → `.fl-chip-tr`; dueño: *«que parpadee… para que no se olviden»*), y en el WhatsApp del pedido (`pedidoText`): «🛍️ *DOBLE BOLSA*». `test_flota_wa_texto`.

## 🧾 «Tu día»: lo vendido, lo entregado y lo pendiente se tocan (04/12; dueño: *«al dar click debería mostrar la lista de lo vendido, y en pendientes, lo pendiente»*)
El monto de «Vendido en» (y «Ver la lista ›»), «✅ Entregado o facturado» y «⏳ Pendiente» abren `tdLista('todo'|'cer'|'pen')`: las MISMAS ventas de
`misAnilloDatos` (`R.ids`, guardado en `TD_LISTA`), partidas con `pryEntCerrada`; cada una abre su ficha de Mis pedidos. Solo mira.

## Etapas del pipeline
`Incoming leads` → `Nueva consulta` → `Atendido` → `Interesado` → `Cotizacion enviada` → `Agendado / Visita` → `Compradores` → `No Responden`
("Atendido" = consulta respondida; cuenta para el tiempo de 1ª respuesta pero NO como calificado)

## Vendedoras
Mirian Salazar, Maria Flores, Isabel Robledo, Carola Chavez (+ Jonathan Monje). Sucursales: Mia Plaza, Buenos Aires, Central.
**👤 (21/12, dueño: «arregla lo del nombre completo») «Carola Patricia Landívar» = Patricia Landivar**: `VENDEDOR_ALIAS` (página: `vendClave` en `mismoVendedor`, `nombreCanonico`) y `WA_VEND_ALIAS` (`.gs`, en `waMarca_`) → Heaven, misma fila; página 2026-12-21-a, servidor 2026-12-21-a. Un alias nuevo va en los DOS (`tests/test_vendedor_alias.js` los compara).
**👥 (16/12, dueño) Midori Saavedra → Central y Patricia Landivar → Ventura Mall, Heaven; Valeria Barboza pasa de «Nueva en práctica» a la Tienda Banzer** (página 2026-12-16-c, servidor 2026-12-16-b solo con `WA_MARCAS`). ⚠️ En `VENDEDOR_SUCURSAL` `/LANDIVAR/` va ANTES de `/CAROLA/` (su nombre completo es «Carola Patricia Landívar»). Su WhatsApp para el bot va en la propiedad `WA_VENDEDORAS`.
**👥 Desde el 02/11/2026 (dueño): Andrea Orias y Fabián Godoy, los dos de Heaven** — Andrea en la **Tienda Banzer** y Fabián en **Ventura Mall** (desde el 07/11, como dice Kommo, Fabián en Central hasta que abra Ventura, §4oo),
tiendas nuevas. Un vendedor nuevo va en: `VENDEDORES`, `MARCAS`, `BANCOS_POR_VENDEDOR`, `VENDEDOR_SUCURSAL` (pedidos.html) y en el `.gs`
`WA_MARCAS` + `WA_VENDEDOR_HOMBRE` (servidor **`2026-11-02-a`**, solo eso; IMPLEMENTADO por el dueño, el 04/11 ya contesta `2026-11-02-a`; volver atrás: ✏️ a la
versión anotada Y pegar la 30-a de `89ca847…`). Su WhatsApp para el bot: la propiedad `WA_VENDEDORAS` (la pone el dueño).
⚠️ **«Tienda Banzer» lleva «Tienda» en el nombre A PROPÓSITO**: «Banzer» a secas es el ALMACÉN de distribución. `recogeTiendaDe` busca
primero el nombre entero y `tiendaConPref` no repite «Tienda»; el Excel «TIENDA BANZER» es de la tienda y el «Almacen Distribucion Banzer»
sigue siendo de fábrica. Las dos tiendas nuevas van SIN zona ni pin hasta que el dueño los dé (§4dn). El dashboard de Kommo
(`VENDOR_CFG` de generar.py) no se tocó: si aparecen en Kommo salen con «Sin sucursal» y sin meta. `tests/test_vendedores_nuevos.js` (23).
**👥 Valeria Barboza (08/12, dueño: Heaven, *«de momento como otra, sin sucursal asignada, llamémosla nueva en práctica»*)**: en `VENDEDORES`,
`MARCAS`, `BANCOS_POR_VENDEDOR`, `VENDEDOR_SUCURSAL` (→ «Nueva en práctica», que NO es una tienda: no va en `SUCURSALES`), `WA_MARCAS` del `.gs` (servidor
**2026-12-08-e**) y `PANEL_HEAVEN` de generar.py. Página 2026-12-08-f. Cuando tenga tienda, se cambia SOLO su renglón de `VENDEDOR_SUCURSAL`.

## 🏁🏭📦🤖🔢🏪 Las 7 elegidas de octubre: 74, 75, 76, 78, 81, 82, 83 (§4nv, 30/10; PUBLICADO `7a0f32f`; dueño: *«la escala está bien, publica todo»*; servidor `2026-10-30-a` IMPLEMENTADO 30/10 por el dueño (contesta `2026-10-30-a`): enlace fijo `89ca847…`, 5.133 líneas; volver atrás: ✏️ a la versión anotada Y pegar la 29-b de `38864f6…`, 5.085 líneas)
Salieron de mirar SOLO octubre (`scratchpad/reales`, el dueño rechazó 34-73 por usar agosto-septiembre). Página para el dueño: https://claude.ai/artifact/J4sAph88pxQH61tnBnwSxE.
- **74 🏁 Cierre comercial** (Proyección → `#pry-cierre-btn`, `#ccm-ov`, solo con la contraseña): por vendedora y marca lo vendido (= `pryVentas`, que ahora
  devuelve `id`), mínima, presupuesto, comisión, Titanio, bono y total a pagar. Metas por vendedor y escala en `__metas__` (`m[ym].vd`, `m[ym].esc`;
  `metasGuardar` los conserva). La escala sale de lo pagado en septiembre (`CCM_ESCALA_SEP`, 8 casos exactos; el dueño: «la escala está bien») y
  queda confirmada al guardarla en el editor. «🔒 Cerrar» relee y escribe **`__cierre_comercial__`** (en `esFilaSistema`): una venta ya pagada no vuelve
  a contar en otro mes; lo cambiado después es un ajuste del mes siguiente. Reabrir: contraseña y solo el último. Excel `{v,t:'n',s:2}`. `test_cierre_comercial` (52).
- **75 🏭 Lo que nos debe la fábrica** (`fd*`, arriba del Plan y en «Pedido a producción»): lo pedido se cierra con la entrada NETA del lote de Excel de
  los tres almacenes (`fdLoteCerrar`, no `stockAutoAnotar`: el automático sigue apagado); lo que no llega no se poda a los 7 días (60 días, 40 a la vez);
  **`STOCK.fd`** (lo del Excel para un 🏭 de cliente) va en `leerStock`/`stockFusionar`/`filaStock`/`stockPodar`. Apagar un 🏭 de otro día guarda la llegada
  (`prodR`/`prodRt`). «Reclamá antes de pedir más» al lado de «Ya pedí». `test_fabrica_debe` (46).
- **76 📦 El cliente avisa cuándo** (casilla en un 📄 OC): la venta queda SIN fecha y con `avisa:'AAAA-MM-DD'` (día de volver a llamar) en los productos;
  **`entregaAConfirmar(p)`** (página) = **`entregaAConfirmar_`** (`.gs`). Con fecha, la fecha manda. Fuera de cupos, carga, mapa, bot, «no hay» y el control
  del Excel; el stock la aparta al final (`AVISA_STOCK_F='9999-12-31'`). «📞 Llamá a N clientes» en «Para hacer». Cada guardado lleva `av:1` y el `.gs` 30-a
  contesta `actualizar` a una página sin `av` que le pone un día. ⚠️ Lo que va por día ya la deja afuera (fecha vacía); un camino NUEVO que no mire la
  fecha tiene que preguntar `entregaAConfirmar`. `test_avisa_cuando` (52).
- **78 🤖 El comprobante se lee al subirlo** (desde §4of, PUBLICADO `d24ed73` versión 2026-10-31-e, también el 📎 sobre un pago ya registrado: `iasPegada`/`iasPegBox`, compara solo con
  TODAS las fotos del pago leídas y pide las que falten aunque el pago sea de otro mes —dueño: «lee las fotos viejas»—; `compsPagosDe` lleva `ix`) (`ias*`, formulario y «Registrar pago»): la misma lectura y comparación de «Revisar las fotos con IA»
  (`iacComparar`, `compsPagosDe`), aviso con arreglo de un toque, nunca frena; nada con servidor < 26-a, sin crédito o con la IA pausada. Los avisos de
  Contabilidad que son SOLO de fecha van en ámbar (`ctaAvSoloFecha`, `ks`). `IAC_SUBIR_PRUEBA`. `test_comprobante_al_subir` (26).
- **81 📥 Kommo ya cargadas**: mismo lead, o mismo celular y vendedora con una venta viva (45 días) → no cuentan como pendientes («ya está cargada como
  10-294»); mismo monto ±1 = «parece». «🔗 Unir las N». `test_kommo_ya_cargadas` (21).
- **82 🔢 Talonario sin ruido** (`talAbrir`): los recibos de pagos del mes tapan su número; «Anulado / ya lo vi» en la fila **`__talonario__`** (por
  `REESCRITAS` con sello y `juntar`; en `SISTEMA_JUNTA_OPCIONAL` del `.gs` 30-a). Tiendas que se cargan al sistema en otro lado (con contraseña, lista vacía;
  **pregunta abierta al dueño: Buenos Aires, Mutualista y Charcas**, 166 ventas). `porCargarSistema` = UNA cuenta. `test_talonario_sin_ruido` (22).
- **83 🏪 La reposición que no fue entera**: al poner ✅ pregunta (✗ entero menos lo llegado; 🏭 solo si no pudo llegar a tiempo); «Sí» arma la RPT con lo
  que faltó (`persistPedido`) y la original queda con `rpf` (`heredarMarcas`). Chip y aviso en Administración. `RPT_FALTA_PRUEBA`. `test_rpt_faltante` (20).
- **Decidido por el dueño (30/10, «dejalo así»)**: una venta ya confirmada por el bot que después pasa a «avisa cuándo» NO manda ningún aviso (ni al
  cliente ni a logística). Para la próxima versión del `.gs` quedan 4 detalles menores anotados en la bitácora §4nv.

## 🗓️ El plan del jueves (§4ok, 05-06/11; `PLAN_JUEVES_05-11.json`; PUBLICADO 06/11, `main` = `38d36d6`, versión 2026-11-06-a; servidor `2026-11-05-a` IMPLEMENTADO 06/11 por el dueño, enlace fijo `893c46c…`, 5.991 líneas; volver atrás: ✏️ a la versión anotada Y pegar la 02-a de `39cc0ec…`, 5.133 líneas)
18 de la revisión del 02/11 (bitácora §4ok). Esperan al dueño: 94, 98, 103, 111, 113, E8, E9. Lo que hay que respetar:
- **E1** «Kommo sin cargar» del cierre comercial = `borrYaCargada` (la regla de la 81); no contar borradores a mano en otro lado.
- **E2** Bloki dice «no sé» bajo `ASIS_MIN_PARTE`: una respuesta nueva de `ASIS_AYUDA` comparte más de la mitad de las palabras (sin
  `ASIS_COMUNES`) con su pregunta típica, o no la encuentra.
- **E3** subir `IAC_PREGUNTA_V` relee SOLO las `cp:false` (`iacReleer_`); un campo nuevo del esquema va también en `required`.
- **E4** `waCel_` (.gs) y `misWaCliente` (página) son la MISMA regla (`test_wa_pagina` las compara). **95** el celular se escribe con
  `celTexto_` en `recToRow` (nunca crudo); en la página `celPartes` + `celFormFalta` (submitPedido, `fxPasosEstado`, «Para guardar»);
  «no tiene WhatsApp» = `sinwa` en los productos. Playwright solo `CEL_PRUEBA`. **95b** 🌎 un número de otro país (con «+»/«00»; sin «+» solo
  un código de `CEL_PAISES` con su largo) vale y se guarda «+<código><número>»; `CEL_PAISES`/`celExt` = `WA_PAISES`/`waCelExt_` del `.gs`
  (`test_wa_pagina` las compara): un país nuevo va en los dos.
- **E5** «fuera de Santa Cruz» = `ubicFueraDeSantaCruz`; frena solo lo escrito o cambiado. **E6** un enlace «cómo llegar» se lee por su
  DESTINO (`coordsDestinoDir` / `.gs` `dirDestino_`); nunca el primer par ni el `@`.
- **E7** saldos de meses anteriores = `saldosAnteriores`, APARTE, nunca sumados al mes; traer julio-septiembre = cambiar `SALDO_ANT_DESDE`.
  Un filtro nuevo de Ventas va en `contaFiltro()`.
- **92** un aviso nuevo de Contabilidad guarda `fs` y `fx`; un arreglo pasa por `ctaGuardarPago` (con `CTA_AV_SILENCIO`) o `aplicarCobros`,
  nunca reescribe `metodoPago` a mano (salvo `pagosAlDia`, §4nm); qué NO es error lo decide solo `ctaAvFiltrar` (avisos, PDF, texto, cierre solo).
- **93** «Guardar y cargar la próxima» depende de `_prox` (al empezar `submitPedido`); la fecha de la foto solo en ventas NUEVAS (`TV_FV`).
- **96** el contador de cambios de fecha es `fmov` en los productos: un camino nuevo que mueva la fecha suma con `setFmov` o pasa por
  `reproAplicar`, y `heredarMarcas` lo pasa. Playwright solo `FMOV_PRUEBA`. **99** el aviso de la nota es solo aviso (Eduardo/ROHO: §4ja).
- **101** `repetirPedido` arma los productos de cero (sin marcas ni ids); `REPETIR_DE` frena guardar sin fecha.
- **104** `STOCK.fdH` va en leerStock/stockFusionar/stockPodar; todo lo que cierre lo pedido con los Excel pasa por `fdLoteAsignar` y marca
  su día (`fdHMarcar`); no relajar `fdRepasoTramoSeguro` (cerraría dos veces).
- **104b** «¿Qué es esto?» = lo que `fdEsProducto` no reconoce; además de la lista y los Excel, son productos «+N CM» (`FD_MAS_ALTO`), un producto
  de la lista en otra medida y `FD_SON_PRODUCTO` (dueño, 06/11). Un nombre nuevo que el dueño confirme va en `FD_SON_PRODUCTO`. La Tienda Banzer
  tiene el pin del almacén Banzer (dueño: «mismo lugar») y zona Norte; Ventura Mall, zona Sur y el pin de su enlace (06/11).
- **104c** Los ARMAZONES no cuentan en ningún lado (dueño, 06/11): `^ARMAZON` en `PROD_NO_ES_STOCK` y en `WA_PH_NO_ES_STOCK` del `.gs` (las dos
  iguales, `test_wa_pedir_hoy`); servidor `2026-11-06-a` solo por eso: IMPLEMENTADO 06/11 por el dueño (contesta `2026-11-06-a`; enlace fijo `faf46c3…`, 5.991 líneas; volver atrás: ✏️ a la versión anotada Y pegar la 05-a de `893c46c…`). Página PUBLICADA con la 06-b (`4138911`). Lo pedido a fábrica con una clave que el stock no usa no arma fila.
- **106** el ✅ en lote de «los que vio el GPS» usa `cierreEntAplicar`, nunca `toggleEntregado` en serie. Nada se marca solo.
- **110** `__destinos__` (`DEST_ID`) en `esFilaSistema`, `REESCRITAS` y `SISTEMA_JUNTA_OPCIONAL`; solo un pedido NUEVO toma el lugar y
  un enlace pegado manda.
- **112** un camino nuevo que registre efectivo recalcula el chofer con la fecha del pago (`ctaChoferSugerido`) salvo `rEleg`, y pregunta con
  `ctaChoferCruce`; un efectivo ya registrado nunca cambia de mano solo.
- **91** escrituras a Kommo por `kPedir_` FUERA del candado; etapa y campos con `kcMeta_`, nunca a mano; un camino nuevo que cree borradores
  respeta `kcPropios_()`; la página llama a `kommoCierre` solo con servidor ≥ `KC_SERVIDOR`; `KC_INTERNOS` = `CONTA_INTERNOS`.
  PRENDIDO desde el 06/11 (`KOMMO_CIERRE=1`; `probarKommoEscribe` ✅). ⚠️ La pantalla de Propiedades del script tiene tope de 50: `KOMMO_CIERRE` se
  creó desde el archivo aparte `prender_cierre` del proyecto (`prenderKommoCierreUnaVez`/`apagarKommoCierreUnaVez`). Una propiedad NUEVA, igual:
  una función en un archivo aparte (nombre que no choque con el Código.gs).
- **91 en Sueña** (`.gs` **2026-11-17-c**, 17/11, dueño: *«sí ármalo lo de Sueña y publiquemos»*): la venta de un vendedor de Sueña (`WA_MARCAS`) cierra
  su lead en el Kommo de SUEÑA (`gerenciamultiespumasviscarra`, embudo 10989127, la etapa ganada se llama «COMPRO»), con la propiedad
  **`KOMMO_TOKEN_SUENA`** (opcionales `KOMMO_SUBDOMAIN_SUENA`, `KOMMO_EMBUDO_SUENA`). `KC_CTA` = la cuenta de la llamada en curso (la leen
  `kPedir_` y la caché de `kcMeta_`; vuelve a '' en un `finally`). `kcUsuario_` también junta al revés; **Juan Pablo Paredes = usuario 13073611**, que en ese Kommo se llama «multiespumas» (antes «Alberto Pareja»; manda el número, `KC_SUENA_NOMBRES` lo encuentra también por el nombre)
  (`KC_SUENA_USUARIOS`, = `USER_RENAME_ID` del generar.py de Sueña; `.gs` **2026-11-17-d**). **IMPLEMENTADO 17/11 por el dueño** (`probarKommoEscribeSuena` ✅ los tres vendedores y el token escribe;
  `KOMMO_TOKEN_SUENA` de una integración privada nueva; enlace fijo `0078708…`, 13.295 líneas; volver atrás: ✏️ a la versión anotada Y pegar la 17-b
  de `b6ca309…`). Sin ese token la de Sueña no hace nada. ▶️ `probarKommoEscribeSuena` desde el editor. ⚠️ Un camino NUEVO que hable con Kommo
  para una venta de Sueña pone `KC_CTA='suena'` y lo devuelve en `finally`. `test_kommo_cierre` §10.
- **🏪 91 también para la VENTA DE TIENDA, y el repaso** (23/12, dueño: *«lógico que las ventas deben cerrar a su cliente en Kommo y buscarse o crearse en
  Kommo»*; va en el servidor `2026-12-23-g` + página 2026-12-23-i, PUBLICADOS 23/12): la de tienda se busca por el celular y se cierra (con varios leads de ella, el último tocado) o se
  crea, sin preguntar. `kcRepaso_` (desde `kommoRepaso`) hace lo mismo con cualquier venta que a los 45 min nadie unió, cargada desde `KC_REP_DESDE` (1/12 desde el
  servidor `2026-12-23-h`; dueño: «sí, completa»); más atrás, solo si lo pide. Los motivos de lo que no pudo salen en «Traer ventas de Kommo». Sin celular no se puede. ⚠️ Un lead ya en «Compradores» sirve solo si su «Fecha contrato» es de esta compra (`kcMismaCompra_`, 10 días):
  antes pisaba la compra vieja del mismo cliente. El lead de OTRA vendedora nunca se toca: se crea el suyo. `KOMMO_CIERRE_REPASO=0` apaga el repaso.
  🔎 Fernando y Mauricio (23/12): de 35 ventas de Fernando unidas, 34 están a su nombre (1 lead borrado) y ninguna cerrada como Mauricio; el dashboard da 35 a 14 porque 40 de sus 52 no están unidas, 37 de
  tienda (no cerraban) y Mauricio pasa las suyas a mano (22 en diciembre). `herramientas/responsables_suena.py` (solo lectura).
  💸 Los «más de Bs 100 mil» de Mauricio (23/12): UN lead de julio (el de la 12-148, Bs 1.595) donde se fueron cargando los productos de otras ventas desde agosto; Kommo suma
  los productos solo y lo dejó en Bs 73.510, y el 10/12 el panel le puso la fecha de contrato de diciembre (lo que evita `kcMismaCompra_`).
- **91 en Sueña, la BANDEJA** (`.gs` 2026-11-20-b, 20/11; dueño: *«¿por qué a los de Sueña no les caza sus ventas en Kommo como a los de Heaven?»*): el
  repaso de cada 5 min (`kommoRepaso`) miraba SOLO el Kommo de Heaven. Ahora además `kommoRepasoSuena_` (con `KOMMO_TOKEN_SUENA`; `KOMMO_SUENA_BANDEJA=0` lo
  apaga) trae los leads de Sueña en «COMPRO» (etapa y embudo de `kcMeta_`) y arma el borrador con KC_CTA='suena': `kGet_` va a ese Kommo con su token,
  el teléfono por `field_code` PHONE (`kCampoCod_`), el precio por PRICE, la dirección por el nombre del campo (`kCampoNom_`), la vendedora con
  `kSuenaVendedor_` (KC_SUENA_USUARIOS). Mismas reglas de no duplicar. El resumen va en `KOMMO_REPASO_ULTIMO.suena` (solo cantidades). Mira las últimas
  `KOMMO_REPASO_MIN` (6 h): lo de antes de implementar no entra. ▶️ `probarKommoSuenaBandeja` (solo lee). `test_kommo_cierre` §11.
- 🚚 **Lo hecho a pedido de un pedido con la entrega YA PASADA no se reclama** (08/12, dueño: *«veo que hay pedidos ya entregados y el bot sigue
  diciendo que nos deben»*; página 2026-12-08-b): el mensaje (`reclamoFabDatos`, filtro `tarde`) saltea el 🏭 de un pedido con `fechaSalida` < hoy
  aunque no tenga ✅ (§4co: salió). ⚠️ `fdItemsCalc` NO cambia a propósito: de esa lista sale a qué pedido se asigna lo que entra en un Excel
  (`fdLoteAsignar`, `fdRepasoAplicar`), y la vista «Lo que nos debe la fábrica» los sigue mostrando. Con la planilla del 07/12 el reclamo de las 10:00 bajó de 17 renglones a 4 (16 de 21 eran pedidos ya entregados).
  El reclamo (`reclamo_fabrica`) le llega al dueño y su jefe (WA_DUENO) y a WA_AVISOS (si no, WA_PEDIR_HOY).
- **Bot**: 97 `logistica_hoy_falta` 08:45 (la de las 16:00 ya no sale) · 102 vigía de leads en `waRepaso` → `WA_DUENO`
  (propiedad nueva) · 105 `__reclamo_fab__` (en `esFilaSistema`; Playwright solo `RECLAMO_FAB_PRUEBA`) → `reclamo_fabrica` 10:00 · 108 la
  ubicación del cliente = `&wa=1` (`esUbicWa`), «Bot WhatsApp» tiene 17 columnas (Q = ubicación).
  Una plantilla puede llevar `a.viejos`/`a.alts` para el respaldo. 6 plantillas nuevas (bitácora §4ok).
  🚫 **100 (`pago_recibido`) y 109 (`atc_recojo`/`atc_devolucion`) se SACARON** (dueño, 06/11: *«esta no la quiero»*): un pago nuevo y una ATC no
  le mandan nada al cliente, como antes. No volver a ponerlos sin que lo pida.
- 🧮 **El total se completa solo** (06/11, dueño: *«el usar como total no le veo sentido… debería ir colocándose el total conforme van llenando»*):
  con todos los precios puestos, «Saldo por cobrar» = suma − «A cuenta» − lo cobrado aparte (`cobradoNoMostrado`) y con «SÍ, pagado» el monto
  cobrado = la suma (`totalAutoPoner`, desde `pintarTotalProds`). Solo con lo que toca la persona (`TOT_AUTO.toc`; abrir para editar no cambia nada);
  lo escrito a mano manda (`el._mano`, «Usar la suma» = `totalUsarSuma`); el campo con el foco no se toca. En Playwright apagado salvo `TOT_AUTO_PRUEBA`
  (queda «Usar como total», que las pruebas de siempre usan). 💵 **Precios en la ficha de Mis pedidos** (`misPrecioHtml`, `misPreciosTotalHtml`;
  ATC/RPT no). `tests/test_total_solo.js` (20).

## 📊 MoM B en Proyección + 🎨 arriba del pedido (§4nj, 27/10; PUBLICADO `4c7af2b`; dueño: «C ok, publica las dos»; dueño: «falta el mom en unidades y monto», eligió la B)
Tocar un vendedor (o Enter) abre debajo su tablita: el mes de comparación a esta altura (o entero), este mes, diferencia y % en ventas, unidades
y Bs, el mes de comparación entero y la línea de unidades. `pryMomDe` → `tres:{act,ant,ent}` con `{n,u,bs}` + `curU/prevU`; `pryMomTocar`
inserta `pryMomDetHtml` sin repintar (`PRY_MOM_CTX`, `PRY_MOM_ABIERTO`). ⚠️ El texto de la fila no cambia salvo «ventas · unidades ▸» al final
(lo leen `test_proyeccion` y `test_mejoras_3_10_11`). `tests/test_mom_b.js` (14).
🎨 **Arriba del pedido, la C** (dueño: «C ok»): `#fh` (`fhPintar`, desde `renderCupoForm` y `renderConnEstado`) reemplaza A LA VISTA a `#conn-form`,
`#cupo-form` y los dos enlaces de ayuda, que se siguen armando escondidos (`.form-card.fh-on`). Una tarjeta por turno con «👀 Ver los N pedidos»
siempre; aviso de una línea solo si hace falta. ⚠️ Al cambiar `guia-vendedor.html`, subir `NOVEDADES_V`. `FH_PRUEBA`. `tests/test_arriba_pedido.js` (24).
👀 **La ventana de los pedidos del turno** (§4nk, 27/10, en la rama; dueño: *«asquerosamente fea»*): `verCuposTurno` ya va con `.modal-b` (`.cupv-*`) y
sin `ancha`: resumen con barra, quién ocupa por vendedora, filas de dos renglones que abren el pedido, «Ver la tarde/mañana» en la misma ventana.
Las frases que leen las pruebas siguen abajo. 🎨 **Botones de la ficha en gris** (dueño eligió la 3, *«parecen un carnaval»*): `.af-tb .ico-b` sin
cuadrito, dibujo gris y su `--c2` al pasar. PUBLICADO `e8feb61`. `test_cupos` §5, `test_mejoras_5_7_9`.
🎨 **Las pestañas, la 4** (dueño: *«no me convencen los pinches botones»*; PUBLICADO `2130a6b`): pastillas blancas con dibujo gris y SOLO la elegida con el
color de su sección (`--c1/--c2` por id de pestaña), también con los temas del mes (reglas `html .nav button.active[id]`). `navFoto` lleva el degradé.
📅 **La fecha de la venta de tienda** (§4nm, PUBLICADO `0c6c09c`): «Fecha de la venta» en el recuadro celeste mueve el `ts` (su día en Contabilidad/Proyección)
a ese día con la misma hora; los pagos del día viejo van con ella, los de otro día no (y lo pregunta). Nunca después de hoy. `tests/test_venta_tienda_fecha.js`.

## 🧹 Seguimiento del dashboard sin tareas en Kommo (§4nf, 27/10; dueño: *«no quiero que Cloudflare haga eso ya, si no se usa»*; PUBLICADO 27/10, `c0f4dc0`)
En «Seguimiento», ✓ y 🕐 solo marcan la ficha en el panel (por aparato); ya no crean tareas en Kommo, y se fueron 📝 nota, «Acción masiva» y
«Copia para mí» (todo eso iba por el Worker de Cloudflare con su propia copia del token de Kommo). En Cloudflare queda solo el botón
«Actualizar» (token de GitHub) y el webhook `/kommo-hook`, que nada del repo lee. La disciplina por vendedora sale de `/events` con el token de
GitHub, no de Cloudflare. ⚠️ `cloudflare-worker.js` del repo es una copia vieja del Worker. `tests/test_seguimiento_sin_cloudflare.js`.
🔎 **Kommo SÍ guarda las respuestas de WhatsApp de las vendedoras** (§4ng, 27/10): `outgoing_chat_message` en `/events` con `created_by` = la
vendedora y `entity_type` lead, pero **solo SIN `filter[entity]`** (con `lead` da 204: por eso junio dio 0 y `generar.py` no los ve). Instrucción
para Codex en `RESPUESTA_CLAUDE.md` §34; inspector de solo lectura `herramientas/inspeccionar_respuestas.py`.

## ✨ Lo elegido del muestrario + 🌼 noviembre (§4ni, 27/10; PUBLICADO `a8dbe8c` + Bloki `3536736`; dueño: «Quiero las mejoras: 1, 6, 8, 14, 15, 16… el tema de noviembre, estilo Coco» y «Además quiero: 3, 10, 11»)
- **Temas**: el `<head>` de `pedidos.html` y `panel_template.html` elige UNO por la fecha de Bolivia (octubre Halloween, noviembre Todos Santos,
  1-30/12 Navidad, 31/12-2/1 Año Nuevo, Carnaval = 52 a 47 días antes de la Pascua, Madre 20-27/5, 6 de Agosto 1-7/8, 24 de Septiembre 18-24/9,
  el resto Espuma); `?tema=<nombre>` para verlo. Lo que se mueve va en el lienzo `#hdr-fx` (un cuadro en las pruebas, `HDR_FX_PRUEBA`). Las
  banderas van DIBUJADAS (el emoji 🇧🇴 en Windows sale «BO»). 🎸 `tema-melodia.js`: melodía PROPIA estilo Coco («Recuérdame» tiene derechos), solo
  el 1 y el 2 de noviembre (dueño, 13/11: «quitá la música, ya pasó el día de los muertos»), primer toque, una vez por apertura; ⚠️ cambiarla = subir el `?v=` del `<head>` en los DOS archivos.
- **🔇 Un solo silencio**: el de Bloki (`me_asis_mudo`) calla Bloki, el anuncio, `sonidoPanel` (16) y la melodía.
- **6** `guardarBtnFin` (tilde SOLO con el «sí»; «En cola» nunca ✓) · **8** `.ah-it.ah-r::after` · **1** `palAbrir` (Ctrl+K; lo de Administración solo
  con `UNLOCKED`) · **3** `fichaCostadoAplicar` (≥1200 px en Administración; `openModal`/`closeModal` lo sacan) · **10** `vivoPintar` (solo
  `asisVeAdm`; ⚠️ `.vivo-btn[hidden]` lleva su regla) · **11** `pryMomHtml` (al FINAL de la fila en el DOM: `test_proyeccion` lee el texto) y
  `misMesLineaHtml`.
- En Playwright apagados salvo `HDR_FX_PRUEBA`, `TS_MUSICA_PRUEBA`, `SON_PRUEBA`, `FX_PRUEBA` (Guardar), `FICHA_COSTADO_PRUEBA`, `VIVO_PRUEBA`.
- **5, 7 y 9** (dueño: «Además quiero: 5, 7, 9»; la del Bot sigue con 🤖): **9** `.ico-b` en las pestañas (escritos en la página) y en la ficha de
  Administración (`icoHtml`), se mueven con `icoAnimar` (`ICO_PRUEBA`); las pestañas quedan del mismo alto. **5** `navFoto`/`navDeslizar` (fantasma con
  el color de la pestaña de antes; la vista entra de costado, el formulario solo aparece: su barra de pasos es `fixed`; `NAV_PRUEBA`). **7** `#desh`
  «↩️ Deshacer» 5 s después de Entregó, cambio de turno y Borrar; ⚠️ borrar espera los 5 s ANTES de ir a la planilla (`borrarConDeshacer` →
  `realDelete`); deshacer = otro guardado por el mismo camino (foto `entregado`+`productos`, `cambiarTurno(id, antes, true)`); `DESH_PRUEBA`. Un
  borrado NUEVO que la persona hace a mano va con `borrarConDeshacer`.
- 🧽 **Bloki según la pestaña, para todos** (dueño: «Según pestaña, todos»): Nuevo pedido/Mis pedidos → vendedor, Contabilidad → contador,
  Administración → casco; en ATC/Bot/Chofer, el de quien eligió ser. `test_bloki` §2.
- `tests/test_temas_mejoras.js` (92), `tests/test_mejoras_3_10_11.js` (29), `tests/test_mejoras_5_7_9.js` (52). Bitácora §4ni.

## 👥 Los usuarios de Kommo con sucursal y tilde (06/11; PUBLICADO 06/11, `d401718`: Carola meta 35, equipo 179)
Desde noviembre Kommo nombra a cada usuario «Nombre - Sucursal» (Isabel Robledo - Central, Jonathan Monje - Mia Plaza, Carola Chávez - Tienda
Banzer, Fabián Godoy - Central, Andrea Orias - Tienda Banzer): la sucursal del dashboard sale de ese sufijo, no de `VENDOR_CFG`. Carola quedó con
tilde y `VENDOR_CFG.get` no la encontraba → meta de vendedora nueva (8 / Bs 20.000 en vez de 35 / 135.000; meta del equipo 152 en vez de 179).
⚠️ Toda búsqueda en `VENDOR_CFG` va por **`vendor_cfg(name)`** (sin tildes ni mayúsculas). El resumen de WhatsApp no da medalla con 0 cierres.
🕘 **El horario para medir la respuesta va por SUCURSAL** (dueño, 06/11: Isabel en Central, Jonathan en Mia Plaza, *«el horario de central es de 8
a 20:00, banzer de 8:30 a 20:30»*, Fabián en Central y *«cuando abramos [Ventura] de momento usa el horario de central»*): `sched_for` lee la sucursal
de Kommo (`SUC_DE_USUARIO`, lo llena `main` con /users) o la de `VENDOR_CFG`, y `SCHED_POR_SUC` (Mia Plaza 9-21, Central 8-20, Tienda Banzer
8:30-20:30, Buenos Aires el de siempre, Ventura Mall = Central), lun-sáb (el sábado no lo dijo). **Domingo** (dueño: *«solo banzer y mia plaza
atienden domingos»*, *«los domingos es de 10 a 16:00 banzer y mia plaza»*): Mia Plaza y Banzer 10-16; Central, Buenos Aires y Ventura cerrados. El texto «Ventana por sucursal»
del template lo dice. `test_generar_integridad` §9-10 (31).
⚠️ **El dashboard cuenta SOLO Kommo** (lead en «Compradores» con «Fecha contrato» del mes): una venta cargada en el panel sin lead en Kommo no
suma. Desde el 06/11 la 91 (`KOMMO_CIERRE=1`) pasa el lead a Compradores al guardar la venta; lo de antes, no.
🏪 **El panel usa las mismas sucursales** (§4oo, 07/11, dueño: «Si»; PUBLICADO `7a9f338`, versión 2026-11-07-d): `VENDEDOR_SUCURSAL` = Kommo (Carola → Tienda Banzer,
Jonathan → Mia Plaza, Isabel y Fabián → Central). ⚠️ Una venta de antes de `VENDEDOR_SUC_DESDE` (01/11) sin la tienda escrita sigue con la de
entonces (`VENDEDOR_SUCURSAL_ANTES`): `sucursalDeVendedor(v, fecha)` con el día de la venta. Un cambio de tienda futuro = otra fecha y otra lista.

## 📧 Pedidos de Multicenter y de Copacaba que llegan por correo (06/11; dueño: *«cuando entren pedidos de multi center, juan carlos arce los
cargues en el panel»* y *«SOLO CARGA los actuales de esta semana»*)
El Gmail conectado es **mithoseg@gmail.com**. Multicenter manda desde `vvargas@multicenter.com` («PEDIDO MULTICENTER - MULTIESPUMAS», PDF «OC <n> …»;
si es a domicilio, quién recibe, celular, dirección y fecha van en el correo); Copacaba, Juan Carlos Arce desde `jcarlosarce78@gmail.com` («PEDIDO
ARCE-JOSE CARLOS COPACABA», PDF con código, cantidad y precio). El PDF se abre con `get_message` RAW (el resultado grande queda en un archivo) + el
módulo `email` + `pdftotext`. Se cargan como **Eduardo Añez**, igual que los suyos: Multicenter con cliente «MULTICENTER» (así cuenta como demanda,
§4gm), la OC en «nota» y el precio de la OC; Copacaba a «TRANSPORTADORA ZONA BIMODAL», sin nota. OC y N° del día como `nextOcMes`/`nextNroDia`.
Antes de cargar: que no esté la misma OC en «nota». El 06/11 se cargaron 11-048 (OC 33278) y 11-049 (Copacaba Potosí); la OC 33170 del 29/10 NO
(«solo los de esta semana»). **ROHO** (dueño: *«añade también… los de roho de yessica yrojas@gruporoda.com y de [c]sejas@gruporoda.com»*): OC
de 9 dígitos en PDF (Provider SKU = nuestro código; «ALMACEN DESTINO … TIENDA n»; «Fecha de entrega» impresa). Las carga Eduardo con cliente «Roho»,
la OC en «nota», «Tienda N» al empezar «observaciones» y la dirección de la tienda (T1 «Banzer cuarto anillo» Norte · T2 «Virgen de cotoca 2do anillo»
Este · T3 «Doble vía cuarto anillo» Sur). El 06/11: 11-050 (260012844, T1 entrega 2), 11-051 (260012920, T1, 13/11) y 11-052 (260012946, T2: la OC
pedía el sábado 07/11 con la mañana llena —16 de 15—, quedó el lunes 09/11). ⚠️ **Juan Carlos Arce (Copacaba) se equivoca en los códigos y en el total** (dueño, 06/11:
*«aveces pone mal los codigo de colchones, debes verificar tambien el nombre del producto… y aveces su total el suma mal, lo que vale es el precio
individual por producto»*): el producto sale del NOMBRE + las plazas (1 = 90x190, 1½ = 105x190, 2 = 140x190, 2½ = 160x190, 3 = 180/200), cruzado con
el código (CODIGOS, el `cod` de los Excel en `__stock__`, los pedidos anteriores); si no coinciden, gana el nombre y se anota. El total = Σ cantidad ×
precio unitario; el «TOTAL» impreso no vale (si difiere, se anota). Ej.: el 06/11 su «CH301» era el CH1301.
🤖 **AUTOMÁTICO desde el 06/11** (dueño: *«3 veces al día, cárgalos directo como hoy»*): tarea programada `trig_01AjxEcAPLdbizzLLhix9aTT`, lunes a
sábado 6:47, 8:47, 11:47, 15:47, 17:47, 19:47 y 21:47 de Bolivia (dueño: *«a veces entran pedidos en las tardes a las 17:47 añade y otra a las 6:47 am»*; 14/11: *«Sí, agrega las de 19:47 y 21:47»*), que se ejecuta en ESTA sesión (las que abren una sesión nueva no pueden llevar el conector de Gmail en
esta cuenta). Sigue `herramientas/pedidos_correo/LEEME.md` + `extraer_pdf.py` + `cargar_pedidos.py` (relee la planilla, saltea lo que ya está
por su número, calcula OC/N° del día/total, día lleno → siguiente hábil anotado, nunca fuerza). Una regla nueva de un cliente va en LEEME.md.
🧪 **El cargador revisado por Fable** (21/11): «ya estaba» solo entre los pedidos de Eduardo y con el número ENTERO (`ya_esta`); una respuesta de
lectura (§4fx) a un `save` se reintenta en `post`; un `conflicto` con la fila del MISMO id (`uid` de esta vuelta) es «CARGADO»; `dia_del_dueno` con
0 cupos (domingo, sábado PM) no se fuerza. `tests/test_correo_cargar.py` (18; el `.gs` real detrás de `tests/correo_gs_http.js`).
🛒 **Tienda Amiga** (09/11; dueño: *«cuando lleguen a mi correo mensajes de Denisse… con pedidos recuerda cárgalos»*): la rutina busca también
`from:denisse.navarro@tiendaamiga.com.bo` (PDF «OC_Marketplace_N», cliente `TIENDA AMIGA ER S.A.`, Almacenes Ferrotodo Bodega 14, el día hábil
siguiente AM; ⚠️ el PDF trae dos precios encimados: vale el MENOR; sus `COLT00N` no son los nuestros: tabla en LEEME.md). ⚠️ El 09/11 esos
correos NO llegaban al Gmail conectado (mithoseg@gmail.com): el dueño tiene que reenviarlos ahí o subir los PDF al chat. Cargados 11-104/105/106.
📥 **Cada pedido que carga, un WhatsApp al dueño para subirlo al TR4** (§4oy, 08/11; dueño: *«un mensaje únicamente a mí con los datos del pedido…
y recordarme de que lo debo subir al TR4»*; `.gs` 07-f IMPLEMENTADO 09/11): `cargar_pedidos.py` guarda con `tr4:1` → solo un pedido NUEVO → plantilla
`pedido_correo_tr4` al PRIMERO de WA_DUENO (`cfg.duenoEfe`, el jefe no), con N° del panel y del día, cliente, su número (nota u «OP-…»), productos
con código/cantidad/precio, total y entrega (`waTr4Params_`). `tests/test_wa_tr4.js`.
📥 **Y a Ernesto** (`.gs` 2026-12-03-b, dueño 03/12: *«que le llegue a Ernesto… a veces no se entera que entraron pedidos»*): `cfg.tr4` = el dueño +
los de la propiedad opcional `WA_TR4`; sin ella, los de WA_LOGISTICA/WA_PEDIR_HOY que se llaman Ernesto. Sin repetir un número.

## 🏦 El bot avisa cuando depositan el efectivo en el banco (22/12; dueño: *«si notificas que Carola tiene xxx dinero en la mano y luego lo deposita, Walter y Eduardo deben enterarse»*; PUBLICADO 22/12, servidor `2026-12-22-a`, página 2026-12-22-c)
Un retiro NUEVO «DEPOSITADO AL BANCO» (`waDepEs_`, `waDepAlGuardar_` en `doSave`, evento `t:'d'` de `WA_COLA`) manda `deposito_banco` (vendedor, monto, fecha, N° del comprobante
con «⚠️ sin foto» si no tiene, y lo que le queda en la mano) a los mismos que el «efectivo del día» de los vendedores (`cfg.efe`: el primero de WA_DUENO + WA_EFECTIVO). «Las dos»
= un solo mensaje con la suma. No es retroactivo. Hasta que Meta apruebe la plantilla (`crearPlantillasWhatsApp`), sale como texto común, que solo llega a quien le escribió al bot en
las últimas 24 h. El lector de comprobantes (`IAC_PIDE`) dice que la fecha es DÍA/MES. `tests/test_wa_deposito.js` (13).
Volver atrás: `publicar-gs.yml` con la `2026-12-21-b` (desde `7341ea1e`).

## 🛑 Pagado sin respaldo (22/12; dueño, con la 12-197 de Bs 7.336 y comprobantes por 3.336: *«no debería dejar marcar pagado 100 % si no coinciden los comprobantes»*, *«si queda un saldo a favor tampoco»*; PUBLICADO 22/12, versión 2026-12-22-b)
El control del 14/12 (`cpv*`) solo avisaba cuando el comprobante decía DE MÁS. `crsCalc` junta los pagos con foto que comparten comprobante o venta y compara
lo anotado con los comprobantes DISTINTOS (`crsClave`: N° sin ceros adelante + monto); el efectivo, contra la nota de venta o el recibo (`crsEfectivosDe`: lo escrito en
efectivo; si no, el total). Desde `CRS_DESDE` = 01/12 (octubre y noviembre no se leen: dueño).
- **`crsFreno`** (formulario, «Registrar pago», «Corregir este pago»): espera la lectura (30 s) y NO guarda si falta más que antes; la venta se guarda dejando la
  diferencia como saldo. Con la contraseña, «✅ Lo vi en el banco» (`crs` en los productos, pasa por `heredarMarcas`, vale para esos números). Una falla de lectura no
  frena: «⏳ PAGO POR VERIFICAR». Saldo a favor (`crsFavor`) solo con la contraseña. QR o tarjeta de un toque en Administración (`markPaid`) va a la ficha.
- Lo ya cargado no dice «PAGADO» (`crsBadge`, `ctaK3Html`) y sale en rojo en «Para hacer» de Contabilidad, Administración y su vendedora, en Bloki y en «Entregas
  de mañana en riesgo». 🚫 Nunca cambia `pagado`, el saldo ni lo que ve el chofer.
- 📅 `iacFechaBien`: «03/12» leído como 12 de marzo se da vuelta (Bolivia es día/mes).
- ⚠️ Un camino NUEVO que anote un pago pasa por `crsFreno`; un lugar nuevo que diga «PAGADO» usa `crsBadge`. Playwright: `CRS_PRUEBA`.
  `tests/test_pago_sin_respaldo.js` (35), `tests/test_pago_simulacion.js` (16, el formulario de verdad). Con diciembre real: 2 de 311 pagos.

## 🧾💵🚚 Factura o remisión, el efectivo sin retirar y los recargos por vendedor (§4ol, 06/11; PÁGINA PUBLICADA 06/11, `51b4896`, versión 2026-11-06-c; servidor `2026-11-06-e` lo implementa el dueño, enlace fijo `92714a6…`, 6.263 líneas)
- 🧾 **Factura o nota de remisión obligatoria, la anota la vendedora DESPUÉS, en Contabilidad** (dueño: *«aún no saben qué nro de factura o nota
  remisión les tocará… que lo puedan colocar en contabilidad»*): el formulario del pedido NO la pide (no volver a ponerla ahí). Fila de la ficha de
  Contabilidad (`ctaDocHtml`/`ctaDocGuardar`): tipo + N° en los productos (`fdoc`/`fdocn`; `submitPedido` los rescata de `prev`). Obligatoria desde
  `DOCV_DESDE` (`docVentaFalta`) y SOLO para lo ya entregado (17/11, dueño: *«es solo de pedidos entregados… lo pendiente de entrega aún no se sabe el Nro»*;
  `docVentaEntregada`: ✅, venta de tienda o fecha pasada; el `.gs` 17-a igual con `waDocVentaEntregada_`): «Para hacer» de la vendedora (abre la ficha de Contabilidad) y de Contabilidad (filtro `sdoc`), el cierre en rojo,
  ⚠️ su botón dice «💾 Guardar N°» (07/11, versión 2026-11-07-a): con «💾 Guardar» `test_rev30_plata` tocaba ese en vez del de «✏️ Corregir este pago»;
  `docVentaChip` y dos columnas al FINAL del Excel («FALTA» en el tipo o el N° que falta). Todavía NO decide FACTURADO / NO FACTURADO de los retiros.
  `tests/test_factura_remision.js`, `tests/test_factura_conflicto.js` (página + `.gs`: la vendedora sin contraseña, y la carrera con el formulario abierto).
- 🚚 **Recargos por vendedor** (dueño eligió «el recargo por entrega»): `exportRecargos` (Contabilidad → ⬇️ Bajar): «Resumen» + una hoja por
  vendedor, las ventas de `contaLista` con recargo; cuentas de `enviosDe`. `tests/test_recargos_vendedor.js`.
- 💵 **El efectivo de cada día** (servidor 06-b; **06-c**, dueño: *«el dinero que reciben los choferes el mensaje debería llegar a contabilidad… no a
  eduardo»*; **06-d**, dueño: *«la idea es que cada día llegue el mensaje haciendo recuerdo de cuánto efectivo ingresó y cuánto no se marcó como
  recogido… cuánto hay acumulado para organizarnos a recoger»*): `efectivo_del_dia` (5 datos) a las 9:00 (lo que ingresó el día hábil anterior; el
  lunes, sábado y domingo: `waEfeTramo_`) y a las 18:00 (lo de hoy), con lo ACUMULADO sin recoger por persona (`waEfeResumen_`: desde cuándo, ⚠️ con
  2 días o más, «(+Bs…)» lo que ingresó), AUNQUE esté en 0. Lo de los VENDEDORES a WA_DUENO (`ef`) y lo que recibió un CHOFER (`>Nombre`, `o.ch`) a la
  propiedad **`WA_CONTABILIDAD`** (`efc`, `waEfeDe_`); sin esa propiedad lo de los choferes no va a nadie (nunca al dueño). `efectivo_sin_retirar`
  (06-b/c) ya no se usa. **06-e** (dueño: *«desde noviembre… lo de octubre ya se recogió»*): solo ventas CARGADAS desde el 01/11 (`c.v`); las de
  octubre siguen solo para emparejar con los retiros. `waEfeCuentas_` empareja cobros y retiros — el efectivo es de
  quien lo recibió; un retiro cubre lo de esa persona hasta su día (mismo monto primero, después del más viejo); se avisa lo cobrado desde el 01/11
  (`WA_EFE_DESDE`) y de hace 2 días o más. ⚠️ Copia la lectura de pagos de la página: si cambia `parseCobros`/`anticipoDe`/`cobrosDe`/`contaPagos` o
  `CONTA_EXCLUIR`, cambia `waEfe*` también (`tests/test_wa_efectivo.js` compara). 🧾 **07-c** (§4op; servidor IMPLEMENTADO 07/11 por el dueño, contesta `2026-11-07-c`, enlace fijo `aa40393…`, 6.790 líneas; página 07-e PUBLICADA `aa40393`): un retiro que es JUSTO la suma de lo más
  nuevo sin recoger de esa persona se lleva eso (si no, del más viejo): el efectivo de octubre sin retiro ya no se come el retiro de noviembre. Volver atrás de la 06-b: ✏️ a la versión anotada Y pegar la 06-a de
  `faf46c3…`; de la 06-c, pegar la 06-b de `06898746…`; de la 06-d, pegar la 06-c de `68822ae2…`; de la 06-e, pegar la 06-d de `ca63dd15…`. `crearPlantillasWhatsApp` lee «la categoría… MARKETING» como «ya existía» (sale igual).

## Campo "Canal" en Kommo
Campo lista obligatorio que las vendedoras llenan a mano (Facebook, Instagram, Tiktok, Visita tienda, Referido, Cliente antiguo). `detect_channel()` en generar.py devuelve el valor **TAL CUAL** de Kommo (sin renombrar, para coincidir con la lista); el ícono lo pone `channel_icon()` por palabra clave. Fallback: tags (normalizadas) → `created_by` (0 = bot → "Automático (bot)", otro → "Carga manual vendedora").

## Para actualizar manualmente
GitHub → Actions → **Generar Panel Heaven (Kommo → GitHub Pages)** → **Run workflow** (dejar month/year vacíos para el mes en curso).
El botón "Actualizar" del dashboard dispara esa misma corrida por el Worker de Cloudflare (token de GitHub) y espera hasta 12 min mostrando el
tiempo; tarda ~6 min y recarga sola al terminar (§4nw, 30/10; antes se rendía a los 3,5 min sin avisar). `tests/test_actualizar_espera.js`.

## Reglas de oro
- NO pushear a `main` mientras el workflow del panel corre (el push del bot falla en silencio).
- Validar `generar.py` con `ast.parse` y el template con `node --check` antes de pushear.
- Si Pages se atasca: desde el 31/10 publica `publicar-pages.yml` (Pages en «GitHub Actions»): mirar sus corridas y volver a correrla (Run
  workflow, a mano). Volver a publicar la rama tal cual = Settings → Pages → Source «Deploy from a branch» → main / (root).

## 🔐 «La clave del equipo se borra» (09/12; dueño: *«es la 5ta vez que me pide en la semana»*; página 2026-12-09-b)
El panel NUNCA borra `ME_CLAVE_EQUIPO_V1`: la ventana sale cuando el servidor contesta `clave`. Si se repite, o el navegador borra los datos del
sitio (Chrome «borrar cookies y datos de sitios al cerrar», un limpiador) o la clave guardada ya no es la del servidor. Ahora la página pide
`navigator.storage.persist()`, anota `me_ls_desde` (cuándo empezó este navegador a guardar) y `claveMotivoLineas()` dice en la ventana cuál de las
dos pasó. El aviso «El servidor no aceptó el cambio: cuenta_vieja» ya no sale (como `rechazoNoSeMuestra`).
## 🎨 La cabecera y los 7 botones de Jarvis, verde pino y dorado (22/12; PUBLICADO 22/12, página 2026-12-22-f)
Drive, carpeta «17 · Panel actual · Íconos dorados y 7 botones» (la 16, con iconos 3D de color, la descartó el dueño: *«no, te pasara una nueva version»*).
SOLO DIBUJO: `<style id="cab3d-css">` en el `<head>` + `cabecera3d/` (el arbolito, el robot y 2 letras). Las pestañas usan sus dibujos de línea de siempre; lupa,
chat y campana son máscaras de CSS y el robot un dibujo 3D a color, sobre el emoji escondido: ningún texto, función, permiso ni contador cambia. `html:is(#_,.cab3d)` = la
clase con el peso de un id (le gana a los temas). Fondo oscuro del mes → teclas oscuras con dibujo dorado; fondo claro → marfil con dibujo verde.
El arbolito y el cartel rojo («NOCHEBUENA faltan N días», antes «NAVIDAD»), solo con `tema-navidad`. Un tema oscuro NUEVO va en las listas `:is(.tema-…)`.
Playwright: `CAB3D_PRUEBA`. ⚠️ En iPad y notebook va más apretado para que `hdrCompactar` no esconda más que antes. `tests/test_cabecera3d.js` (26).
💡 (PUBLICADO 22/12, página 2026-12-22-g; dueño: *«al pasar el mouse… ¿no debería alumbrar su color?»*) Al pasar el mouse o tocar, cada pestaña alumbra con su
`--c1/--c2` (antes, todas en dorado). Y `.header-in` se mide otra vez al terminar su transición de `max-width` (si no, quedaba sin «Ctrl K»).
🤖 (PUBLICADO 22/12, página 2026-12-22-h; dueño: *«mi robot me gusta a colores y 3D»*) La pestaña Bot lleva SIEMPRE `cabecera3d/nav-bot.webp` (elegida, chica y en el celular): no volver al de línea.
## 🙈 El mostrador de Ventura Mall, apagado para todos (22/12; dueño: *«quitalo hasta nuevo aviso que no les salga a nadie»*; PUBLICADO, página 2026-12-22-i)
`MALL_RUEDA_VE=false`: ni barra, ni toques (tampoco los automáticos al vender o cotizar), ni «En el mostrador» en «Tu día», ni el botón de Herramientas.
Volver a prender = `true`, SOLO si el dueño lo pide. La caja de la tienda no depende de esto. `tests/test_mall_apagado.js` (6).
## 🎁 El regalo de Nochebuena de Jarvis (22/12; Drive carpeta 18; página 2026-12-22-j)
SOLO el 24/12 (Bolivia), una vez por aparato: Bloki en 3D abre el regalo, con música, fuegos y la dedicatoria firmada «Con cariño, Eduardo». Es
`nochebuena.js` (5,4 MB, tal cual lo mandó Jarvis; se baja solo el 24; cambiarlo = subir `NB_MOD_V`), abierto por `nbSaludo`; si no baja o falla, el
saludo de antes (`nbSaludoViejo`). Espera al ingreso y a los anuncios; un panel abierto desde el 23 lo muestra al llegar el 24. Para verlo antes:
`pedidos.html?nochebuena=1`. `tests/test_regalo_nochebuena.js` (14 + 7, `PARTE=1|2`).
- 🎁🎁 **Dos regalos** (24/12, dueño: «jarvis te pasó nuevos regalos para subir al panel»; PUBLICADO 24/12, página 2026-12-24-a): el de Eduardo (caja roja) y después el del Equipo de Logística, Ernesto y Alba
  (caja azul), en la misma tarjeta. `nochebuena.js` nuevo (9 MB, `NB_MOD_V`). La cuenta de visto pasó a `me_nb_dos` = `{d, p:[los dos o lo cerró], u:[abrió el primero]}`: a quien vio el de la mañana le salen los
  dos; el que cierra con uno solo abierto arranca en el segundo la próxima vez que abre el panel. `tests/test_regalo_nochebuena.js` 5b, 8b-8c, 13b.
- 👤 **Una vez por PERSONA** (23/12, dueño por Jarvis, carpeta 18 «00_MENSAJE_DE_EDUARDO…»; PUBLICADO 23/12, página 2026-12-23-d): `persona()` = lo elegido en «¿Quién está usando el panel?» en esa pestaña
  (`quienSesion`), nunca la vendedora que se mira; logística con su nombre (`quienLogNombre`); `me_nb_saludo` = `{d, p:[personas]}`. Si entra otra con el regalo abierto, se cierra y sale el suyo. El 24 y el
  25, tocar el cartel rojo (`hcRegalo`) lo repite; el 25 no sale solo. `tests/test_regalo_nochebuena.js` `PARTE=3`.
- 🐞 **Elegir el nombre no es un pedido a medio cargar** (23/12): `f-rpt-quien` se llenaba solo y `formNuevoHuella` cambiaba → `verOcupado()`='pedido' para las 15 vendedoras: no salía la versión nueva sola, ni el
  regalo, y abrir otra venta preguntaba de más. ⚠️ Un campo del formulario que el PANEL llena solo no va en `formNuevoHuella`. `tests/test_form_vacio_quien.js` (6).
- 🛡️ **El botón «A tarde / A mañana» también fuerza** (22/12, dueño: *«Ernesto quiere mover turnos y no le permite forzar… debería poder»*; página 2026-12-22-k):
  con el turno lleno, `cambiarTurno` pregunta y, con la 🛡️ clave para forzar (ADMIN_KEY, no la del candado), pasa con `forzar` como 📅 Reprogramar. Domingo,
  feriado y sábado a la tarde siguen sin turno. `tests/test_turno_forzar.js` (10).

## 🔒 Programar ATC, bloqueado (23/12; dueño: *«bloquea las ATC CONTRA COSTO hasta nuevo aviso, igual que las ATC por garantía»*, *«EL PROGRAMAR ATC BLOQUEALO»*; PUBLICADO 23/12, página 2026-12-23-c)
`ATC_PROG_BLOQ=true` (`atcProgBloq`): sin la contraseña nadie pone ni cambia el DÍA de una ATC, garantía o contra costo, nueva o ya cargada, recojo o devolución (`atcDiaMal`,
`atcFechaFrena`, `abrirProgramarDevAtc`); con ella, pregunta. Como el formulario pide el día, un vendedor tampoco puede cargar una ATC nueva. Lo ya agendado sigue en su día y cambiar solo el
turno no frena. Destrabarlo = `false` (vuelve lunes o martes desde `ATC_DIAS_DESDE`), SOLO si el dueño lo pide. Playwright: `ATC_BLOQ_PRUEBA`. `tests/test_atc_bloqueo.js` (15).

## 🔎 La auditoría de Fable del 22/12 (23/12; PUBLICADO 23/12 con OK del dueño, página y servidor 2026-12-23-a)
- 👇 **«Ya lo recibí» en los resúmenes del efectivo** (23/12): Meta manda el botón de una plantilla con `context.id` = el mensaje que lo traía. La regla «un texto que CITA una
  pregunta vieja no anota» (19-a) lo tomaba por viejo: `waErResponder_` no la aplica a `inicio`. ⚠️ En las pruebas del webhook un botón de plantilla va SIEMPRE con `context`; no agregar
  líneas arriba de la 169 de `test_wa_er.js` (`test_caja_1219` copia ese pedazo).
- 🛑 `crsFreno`: los pagos de la venta que se guarda cuentan tengan la fecha que tengan (`crsPagosDe(p, true)` → `ya`; `crsNuevo`): antes una fecha de noviembre
  salteaba el control. `crsFaltaDe` usa las mismas reglas que el freno. El rojo no vence a los 45 días (`crsTodos` desde CRS_DESDE).
- 🚚 `cpvEstado` descuenta el recargo por entrega que va en la MISMA transferencia (`fle`). El voucher de tarjeta, igual en Contabilidad que en el formulario.
- 🔁 Lo forzado se anota en `SAVE_EN_VUELO`; «Deshacer» un turno espera la respuesta; una copia nueva de algo forzado en la cola sigue forzada (`prepararDurable`).
- 👤 `.gs`: `waEfeNorm_` con `WA_VEND_ALIAS` (Patricia = Carola Patricia Landívar).
- 🎁 El regalo espera a que no haya un pedido a medio cargar ni otra ventana, frena la recarga sola y se da por visto recién al abrirlo o cerrarlo.
- 🔗 **Una transferencia que paga DOS ventas** (23/12, dueño: «si hazlo asi, que quede en rojo para contabilidad»; PUBLICADO 23/12, página 2026-12-23-b): con el comprobante
  mayor que lo anotado (y lo anotado ≤ el total de ESA venta) la vendedora guarda sin contraseña con «🔗 son de OTRA venta» escribiendo cuál (`cpv.r='otra'`, `cpvOtraPreguntar`). Queda en
  rojo (`cpvPendiente` → 'otra', Contabilidad y ella) hasta que lo anotado en TODAS las ventas que comparten el comprobante lo sume (`cpvOtraCuenta`), o hasta que alguien con la contraseña lo
  cierre. Anotar en una venta más que su total sigue frenado. `cpvOtrasVentas` reconoce también la foto subida de nuevo sin N° (`k:` + `crsClave`). 🔒 «Está bien así» de la ficha (`cpvResponder` 'otro') también pide la contraseña. `tests/test_transferencia_dos_ventas.js`.
