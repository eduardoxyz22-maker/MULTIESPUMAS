# Para Jarvis: auditoría COMPLETA del panel (29/11/2026)

El dueño pide revisar **todo** el panel. Esto incluye la página, el servidor, el dashboard, las herramientas, los workflows y las pruebas.
El objetivo es encontrar **errores reales** que hagan perder plata o pedidos, o que muestren un número equivocado. No buscamos opiniones
de estilo.

> Repo **público**: `eduardoxyz22-maker/MULTIESPUMAS`. No escribas en ningún archivo, commit ni informe nombres de clientes, celulares,
> NIT, direcciones, montos por cliente, claves ni tokens. Si probás con datos reales, que sea una copia local fuera del repo.

## 0. Qué es lo publicado y qué no

- **Página publicada:** `main` → `pedidos.html` versión **2026-11-29-b** (`bbea8b84`). Es lo que usa el equipo hoy.
- **Servidor publicado (Apps Script):** **`2026-11-28-a`** (`a1d4e951` en `main`). Se publica con `publicar-gs.yml`.
- **Rama de trabajo** `claude/pedidos-fecha-entrega-bgt0em` (`4bd26a9a`). Trae cosas **sin publicar** que también hay que revisar,
  marcadas aparte:
  - el **login por usuario** (servidor `2026-11-27-a` de la rama y página 2026-11-27-j; sección «👤 El login» de `CLAUDE.md`);
  - `cargar_pedidos.py` con la clave del equipo;
  - el `.gs` de la rama, que todavía se llama 27-a. Hay que renombrarlo antes de publicarlo.
- **Sin publicar, listo para decidir:** el servidor **`2026-11-29-a`**. Es tu parche de la proyección de prueba de Heaven aplicado
  sobre la 28-a, guardado en el commit local `986115c8`. Está en `servidor-2026-11-29-a.patch`, en la raíz de la rama.

**Revisá primero lo publicado (`main`) y después la rama.** En cada hallazgo, decí en cuál de las dos está.

## 1. Qué hay

| Archivo | Líneas | Qué es |
|---|---|---|
| `pedidos.html` | ~86.500 | El panel entero (un solo HTML con JS adentro). Pestañas: Nuevo pedido, Mis pedidos, Contabilidad (Ventas, Cuadre, Proyección, Mayoristas), Administración, ATC, Bot, Chofer, «¿Quién lo atiende?». |
| `google-apps-script.gs` | ~14.700 | El servidor: lee y escribe la planilla, el bot de WhatsApp, Kommo, GPS, Claude, respaldos y disparadores. |
| `chat.js`, `escritorio.js`, `patio.js`, `fabrica-mas.js`, `productos-mes.js`, `sw.js` | — | Archivos aparte que carga la página. |
| `generar.py` + `panel_template.html` | ~2.400 + ~9.900 | El dashboard de ventas desde Kommo (GitHub Pages). |
| `herramientas/` | — | Diagnóstico de la lectura, verificador de cruces, cargador de pedidos por correo, publicador del `.gs`, archivos `.gs` aparte (clave del equipo, puerta GET). |
| `.github/workflows/` | 19 | `panel.yml`, `publicar-pages.yml`, `publicar-gs.yml`, `traer-kommo.yml`, `diagnostico-lectura.yml`, `verificar-cruce-ventas.yml`, … |
| `tests/` | ~590 | Pruebas con Playwright (página) y con el `.gs` en un `vm` de Node (servidor). |

**Leé antes:** `CLAUDE.md` (las reglas del dueño, sección por sección) y `BITACORA_CLAUDE.md` (las decisiones y por qué). Muchas
cosas que parecen error son **decisiones del dueño**. Ejemplos: los pedidos de Eduardo cuentan como demanda, «fecha pasada sin ✅ =
salió», los PM tildados en el cierre, lo de tienda sin «pagado» por cobrar. Si un hallazgo contradice una regla escrita, decilo así:
«contradice la regla X de CLAUDE.md», y no lo presentes como bug.

## 2. Cómo correr

```
cd MULTIESPUMAS
HTTPS_PROXY=http://127.0.0.1:9 https_proxy=http://127.0.0.1:9 TZ=America/La_Paz node tests/<prueba>.js
bash tests/correr.sh          # la batería entera (larga; sale 1 si algo falla)
python3 tests/<prueba>.py     # las de Python
node --check <archivo.js>     # sintaxis; para el .gs, copialo a .js primero
```

El proxy apagado es **a propósito**: las pruebas no pueden llegar a la planilla real (§4lu). **Fallas que ya estaban antes de esta
auditoría** (no las cuentes como nuevas, pero si sabés por qué fallan, decilo):
- `test_wa_cierre_metas` 2c y 2e;
- `test_wa_buen_dia_cierre` 5i y 5l;
- en `main`: `test_wa_mayoristas` 6a, `test_wa_pedir_hoy` (la versión) y `test_avisa_cuando` 1a, que son listas de versiones.

## 3. Qué auditar (todo, por áreas)

Para cada área: **la cuenta** (¿da el número correcto?), **lo que se guarda** (¿se puede perder o duplicar?) y **lo que se muestra**
(¿coincide con las otras pantallas que dicen lo mismo?).

### A. Guardar sin perder nada (lo más grave)
- La cola y el guardado durable: `guardarDurable`, `apiSave`, `flushPending`, `LS_PEND`, `colaEsperando`, el ok tardío y `mismoContenido`.
- Sellos y conflictos: `rev`, `conflicto`, `localManda`, `borradoFuera`, `LECTURA_VIEJA_MS` y la sospecha de borrado.
- Las filas que se reescriben enteras (`REESCRITAS`: días cerrados, tildes de carga, talonario, destinos y vistos), con `juntar` y su sello.
- Borrar: `borrarEnServidor`, `borrarConDeshacer`, `me_borrar_pend` y el borrado con pagos que pide la contraseña.
- La lectura comprimida y de lo cambiado (`desde`, `z`, la huella y la cuenta de control): ¿puede quedar una copia vieja sin
  enterarse?
- El servidor: el candado de `doPost` (qué entra y qué no), `doSave`, el portero de cupos y feriados, `forzar` y `falta_cliente`.

### B. La plata
- Pagos: `parseCobros`, `cobrosDe` / `cobrosReales`, el pago de mentira `sinMonto`, `aplicarCobros`, `aplicarEnvios`, el pago mixto
  (`mixtoDe` y `mixtoEn`), el adelanto (`acuenta`) y los recargos por entrega.
- Comparaciones contra 0.005 (§4mm) y montos de texto (`parseMonto`, `montoError`).
- Contabilidad, por un lado, y por el otro: el Cuadre, el cierre del mes, «Falta cobrar», los saldos de meses anteriores, la
  factura o remisión y la ATC contra costo (`fueraDeCaja` frente a `fueraDeConta`).
- Efectivo: `efePareo`, `efeTapar`, la regla del efectivo (octubre cerrado, el día de gracia), los retiros (los dos recibos y los
  cobros tildados) y «Mayor y saldos».
  - Página contra `.gs`: `waEfe*` y `waEr*` copian la regla de la página y tienen que dar lo mismo.
- Comisiones: `ccmCuenta`, los escalones por vendedora, el bono Titanio (página contra `.gs`) y «Tu comisión».
- «Tu día» (recién cambiado): lo vendido con tienda, «Falta cobrar» con lo de tienda impago, «Ver todos», la dona y «a esta altura».
  Contra Contabilidad en «Entrega agendada» coincidió al centavo el 28/11; revisá los casos raros.

### C. Ventas y proyección
- `pryVentas`, `proyeccionMes`, la curva y el ritmo, `pryCorteAltura` y `pryEnAltura` (los mismos días hábiles y los domingos desde el
  01/12), `ventaMes` y `vmes`, «el cliente avisa cuándo», `FERIADOS` contra `FERIADOS_PASADOS`, metas, tiendas, ROHO aparte y la foto
  diaria `__pry_hist__`.
- El servidor: `waPvVentas_`, `waPrLiveFoto_` y el cierre del día (`cierre_del_dia_v3`, el tope de 1.000 letras).
  - El cierre del 27/11 a las 21:15 no llegó: ¿hay algo además de Meta?
  - Tu parche 29-a sin publicar: ¿está bien sacar el «▲ subió … desde ayer»?

### D. Stock
- `stockData`, rotación (`stockPedidoUnico`, `stockEsDemanda`, internos y mayoristas), `stockObjetivo`, «Qué producir», «Pedido a
  producción», «Banzer o PTF».
- El Excel del día: un solo almacén y los tres en un archivo, el control del corte, las detecciones, `sm`, las lápidas `an`, la poda y la
  celda de 50.000 letras.
- Recogidas de Moreno, 🏭 parciales, `stockAsignar` (la revisión automática), el cuadrito del saldo del formulario y las 48 h con el corte de 16:30 / 17:00.
- La página vieja contra la nueva (`pv`, `sf` y la junta).

### E. Pedidos, entregas y logística
- Formulario: lo obligatorio (precio, quién recibió el efectivo, celular, ATC), el código del producto, la medida especial, el freno de
  lo que se fabrica, ROHO (el importador, el cliente obligatorio y la fecha elegida) y los pedidos por correo (`cargar_pedidos.py`).
- Cupos por turno, feriados, `proximoDiaEntrega`, reprogramar (`reproAplicar`) y el entregado que se mueve.
- Cierre de entregas, lista de carga (las tildes con cantidad), camiones, GPS (salió, paradas, Moreno), adelanto AM y RPT.
- ATC: recojo y devolución a mano, contra costo y «cada vendedora ve solo las suyas».

### F. Bot de WhatsApp y Claude
- `waAlGuardar_`, `waRepaso`, plantillas y respaldos, `waNoCliente_` (a quién NO le escribe), números del equipo y del dueño
  (`WA_DUENO`, el primero para el efectivo), recordatorios, ubicación y «el cliente elige otro día».
- Claude contestando (`iaAlVuelo_` y `iaRepaso`: nunca dos respuestas, topes), «Leer la nota», comprobantes con IA, observaciones y Bloki.
- ¿Puede salirle un mensaje a quien no debe, o dos veces, o con datos de otro cliente?

### G. Kommo
- La bandeja «por cargar» (`kSnapshot_`, sin duplicar), la de Sueña, cerrar el lead al vender (`kommoCierre`, `KC_CTA`), «¿Quién lo
  atiende?» (`quienAtiende_`, `qaVeredicto`: nunca «Libre» con datos incompletos) y el cruce de ventas.
- El dashboard (`generar.py`): «una lectura que falla no publica», tiempos en hora de Bolivia y las ventas del panel sin ficha.

### H. Seguridad y privacidad
- La clave del equipo (`PANEL_KEY`, `cfgLeer_`: se cierra ante un error), `ADMIN_KEY`, la puerta GET, `celdaTexto_` (inyección de fórmulas).
- El login de la rama: qué se le tapa a una vendedora (`usuTapar_`, `usuSisFiltrar_`), si puede escribir lo ajeno, las sesiones y el freno.
- Que ningún registro (`console.log`, Actions, la hoja «Bot WhatsApp», «Rechazos») deje datos de clientes ni claves.
- Que ningún archivo del repo tenga una clave escrita.

### I. Lo que se ve
- Que un mismo número dicho en dos pantallas dé lo mismo: Tu día, Contabilidad y Proyección; el stock en el Plan, «Qué producir» y el
  cuadrito; los cupos en el formulario, Administración y el portero.
- Celular a 390 px, iPad (820 y 1180) y compu. Lo que se corta, se tapa o no se puede tocar. Solo si afecta el uso.

## 4. Cómo devolver

Un `.md`, con los hallazgos ordenados de más grave a menos. En cada uno:

1. **Gravedad:** 🔴 pierde plata o pedidos / manda algo a quien no debe · 🟠 número equivocado en pantalla o en WhatsApp · 🟡 menor.
2. **Dónde:** `archivo:línea` y si es de `main` (publicado) o de la rama.
3. **Cómo pasa:** la entrada concreta → lo que sale mal. Si se puede, una prueba que falle (`.cjs` o `.js`, como las tuyas de la 23-h).
4. **Por qué no es una decisión del dueño:** citá la regla de `CLAUDE.md` que lo cubre, o «no hay regla».
5. **Arreglo propuesto**, corto. No hace falta el parche entero.

Al final, aparte: lo que **no** pudiste revisar y por qué. «Revisado sin hallazgos» también sirve, si decís qué miraste.

No publiques nada, ni la página ni el servidor, y no cambies secretos ni disparadores: solo leé y probá.
