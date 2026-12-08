# Para Astra: revisión de «Producción a logística dos veces por día»

**Publicado el 08/12/2026:**
- Página `pedidos.html`, versión **2026-12-08-c**.
- Servidor Apps Script, versión **2026-12-08-a**.
- Commit `912499a9` en `main` (repo `eduardoxyz22-maker/MULTIESPUMAS`).
- El diff completo de código y pruebas va aparte, en `PARA_ASTRA_produccion_logistica.diff`.

Te pido una revisión de **correctitud**: que los mensajes digan la verdad, que no falte ni sobre nada y que nada se rompa. Estilo y nombres no hacen falta. Al final hay una lista de lo que más me preocupa.

## 1. El problema que pidió resolver el dueño

Logística (Ernesto y Alba) pide a producción tarde. Un pedido sin stock que entra para dentro de 5, 7 o 10 días queda olvidado y se pide recién 3 o 4 días antes de la entrega. El 07/12 se marcaron «en producción» unas 20 líneas para entregas del 08 y 09/12 que llegan recién el 10/12.

El dueño quiere que el bot de WhatsApp los empuje a pedir en el **primer corte de producción** (16:30; sábado 12:00) después de que entra el pedido. Lo llama «una bola de nieve»: en cada control se compara qué quedó pendiente del anterior, qué se resolvió y qué entró nuevo.

Plazos (sin cambios):
- **Producto estándar:** 48 h hábiles de fábrica.
- **Medida especial:** 4 días hábiles en temporada (`ESP_TEMPORADA`).
- **Después de fábrica:** ese día se recoge y se entrega desde el día hábil siguiente.

## 2. Qué se hizo

### 2a. La cuenta, en la página (`pedidos.html`)

**`plogDatos()`** calcula **por producto** (una clave de stock: `stockData().lista`) lo que falta para los pedidos con entrega **desde hoy hasta 15 días** (`PLOG_DIAS`).

**Demanda:**
- Los `compIds` del producto, por **`fechaSalida(p)`**.
- Un pedido con fecha **ya pasada** y sin ✅ **no cuenta**, aunque siga marcado «📥 recoger». Es la regla §4co: fecha pasada sin ✅ = salió. Antes inflaban la demanda de hoy.
- Más lo hecho a pedido para otro cliente que ya salió de fábrica (`saldoFabVencidos`).

**Oferta:**
- Lo que hay a mano: PTF + Banzer (`stockHaySalir`). Un producto que el Excel de PTF no trae cuenta **0**, como lo toma la revisión automática; sin ningún Excel cargado, no se calcula.
- Moreno y las recogidas (`saldoEntradas`), cada una desde el día en que se puede entregar.
- Lo pedido a fábrica, «Ya pedí» (`stockMenosDetectado`), desde que sale de fábrica más un día.

**Cálculo:**
- Se recorren las fechas en orden. Lo que falta en cada fecha es la demanda acumulada menos la oferta disponible a esa fecha.
- Cada aumento de lo que falta se **asigna a renglones de pedidos de esa fecha que no estén marcados 🏭**, empezando por lo último cargado, porque el stock va primero a lo que entró antes.

**Clasificación**, según el último día para pedir (`lmpUltimoDia`, el mismo plazo que el cuadrito del formulario de las vendedoras):
- 🔴 `ta`: ya no llega.
- 🟠 `ho`: el último día es el próximo corte.
- 🆕 `nu`: todavía hay tiempo.

**Las marcas a mano no se usan.** Una línea marcada «✔ hay» o «📥 recoger de Moreno» que el Excel no respalda igual falta. Caso real del 08/12: 13 Eco Flex 140 marcados «recoger de Moreno» con Moreno en 0.

**Medida especial:** va renglón por renglón (no sale del stock). Su clave se excluye de la cuenta por producto (`espK`) para no contarla dos veces.

**Además calcula:**
- **⏰ `ap`, apurar en fábrica** (`fdItems`): lo pedido que ya tenía que estar, y lo 🏭 de un cliente que llega recién el día de la entrega o después. Se excluye lo 🏭 de pedidos con entrega ya pasada.
- **📥 `ll`, llegó:** lo pedido que entró desde el día hábil anterior.
- **📋 `ph`, se pidió hoy:** los 🏭 con `prodF` de hoy y los «Ya pedí» de hoy.

**El WhatsApp suma exactamente los renglones asignados** (`plogDatos().lineas`, no enumerable). **`lmpDatos()`** (la lista «🏭 Mandar a producir», el chip de Administración y el aviso a la vendedora) **ahora sale de esas mismas líneas.** Antes usaba otra regla, basada en las marcas y en `stockAsignar`, y no coincidía con el WhatsApp.

**`plogGuardar(forzar)`** guarda la fila del sistema **`__prod_log__`** (agregada a `esFilaSistema`), con estas reglas:
- **Al terminar los Excel:** con `forzar`, exige una lectura de la planilla de hace menos de 30 minutos.
- **En el tic de un minuto:** solo en los aparatos que ven todo (`asisVeAdm`: logística, Administración o con la contraseña), cada 5 minutos como mucho, y solo si cambió. Sin cambios, una vez por hora.
- **Contenido:**
  - `{v, f (día de Bolivia), h, t, A, ex, ta, ho, nu, nf, ap, ll, ph, sc}`.
  - `ex` es la clave de los cortes de los Excel (`plogExClave`). El servidor arma la misma clave con `__stock__` (`waPlogEx_`).
- Sin sello de concurrencia: gana el último que escribe.

### 2b. El envío, en el servidor (`google-apps-script.gs`, `waPlog*`)

**Mensaje de la mañana (`pm`)**, a WA_PEDIR_HOY (Ernesto y Alba), solo días hábiles:
- Desde las 07:00 se prueba cada 5 minutos (`pmEspera`) hasta que se cumplan dos cosas:
  - `waExcelFaltan_` dice que están los Excel de hoy de todos los almacenes.
  - `__prod_log__` es de hoy y su `ex` coincide con el `__stock__` actual.
- Si a las 10:30 (sábado 9:30) no se cumplió, sale igual y lo dice: «⚠️ con los datos de las HH:MM del …».
- Se da por hecho después del envío, igual que el reclamo.

**Mensaje de la tarde (`pt`)**, 14:30 (sábado 10:30), una vez por día. Dice:
- Lo resuelto desde la mañana.
- Lo que sigue sin pedir: 🟠 primero, después 🔴, después el resto.
- Lo que entró nuevo y lo que se pidió hoy.
- Si no queda nada pendiente, no sale.

**Reclasificación al enviar:** 🔴/🟠/🆕 se recalcula con la hora del envío (`waPlogCats_`): un 🟠 cuyo último día ya pasó pasa a 🔴.

**La bola de nieve:**
- **Memoria:** la propiedad `WA_PLOG` `{k, uf, u: producto→unidades, prev}` guarda lo último mandado. La comparación es `waPlogComparar_`.
- **Reintento:** uno de otra vuelta compara contra `prev` y no pisa `WA_PLOG`.
- **Misma vuelta:** los dos destinatarios usan la misma cuenta (`WA_PLOG_MEMO`).

**Plantillas** `logistica_produccion` y `logistica_produccion_tarde`, con 7 datos cada una:
- Texto en tono de «aviso interno», porque Meta pasó a Marketing la de «pedir hoy», que tenía emojis.
- **Sin respaldo:** el de antes (`logistica_pedir_hoy_v2`) manda a «Semana → Pedir hoy», que el dueño apagó el 01/12. Mientras Meta no las apruebe, estos mensajes no salen.
- **Largo:** cada lista recibe su lugar dentro de las 1.000 letras (`waPlogLugares_`, en orden de urgencia) y termina en «y N más» en vez de cortarse a la mitad.

**Otro cambio:** el reclamo a la fábrica (`rf`) ahora empieza a probar desde las 07:00 en vez de las 10:00. Sale apenas el panel dejó su fila del día, después de los Excel.

## 3. Pruebas

| Prueba | Qué cubre | Resultado |
|---|---|---|
| `tests/test_plog_pagina.js` | La cuenta y la fila, en Playwright con la hora fija en el 07/12 | 15/15 |
| `tests/test_wa_produccion.js` | El `.gs` real con un Meta de mentira | 21/21 |
| `tests/test_mandar_producir.js` | La lista anterior, ahora alimentada por la cuenta nueva | 9/9 |
| `tests/test_wa_bot.js` | Cantidad de datos de las plantillas | 261/261 |

`test_plog_pagina.js` cubre: 🔴/🟠/🆕, que no confía en las marcas, el reparto por fecha, que lo 🏭 no se pide dos veces, la ventana de 15 días, la medida especial, la fila del sistema, que la lista del panel coincide con la cuenta y que el servidor lee la fila con la misma clave de Excel.

`test_wa_produccion.js` cubre: la espera de los Excel, el tope de las 10:30, los destinatarios, la reclasificación, la tarde con resuelto, siguen, nuevos y se pidió hoy, que sin plantilla aprobada no sale nada, el largo de 1.000 letras, el sábado y el reclamo temprano.

**Batería entera:** las suites en rojo son las mismas que fallan en el `main` anterior (`3c5ecfe5`), que ya fallaban por fechas o por la versión esperada. Cuatro fallaron solo por la carga de la máquina y pasan corridas solas.

**Simulado con la planilla real** del 07/12 (los datos reales no van al repo):
- El mensaje de la mañana sale con unas 970 letras.
- La lista del panel tiene 14 renglones, y cada número del WhatsApp corresponde a esos renglones.

## 4. Lo que más me preocupa: revisá esto primero

1. **¿La reasignación de `lmpDatos` cambia algo que antes andaba bien?**
   - La usan el chip «🏭 Producir», «Para hacer» de logística y el aviso «⏳ esperando que logística lo mande a producir» en Mis pedidos.
   - Ahora aparecen también renglones marcados «✔ hay» o «📥» sin respaldo en el Excel.
   - Y ya no aparecen renglones que antes salían solo porque `stockAsignar` decía «no».
2. **El reparto «lo último cargado primero»:** si dos pedidos son del mismo día, ¿es la regla correcta? La revisión automática usa la fecha y después su propio orden.
3. **El producto ausente del Excel de PTF cuenta 0 + Banzer.** ¿Hay productos que se venden y nunca están en el Excel, por ejemplo algo de tienda que no está en `esProdDeTienda`? Saldrían siempre como faltantes.
4. **La frescura con `ex`.** `ex` es fecha y hora de cada corte. Si una página vieja o un aparato guarda el stock con otra forma, la mañana espera hasta las 10:30 aunque los Excel estén. ¿Ves algún caso?
5. **`plogGuardar` sin sello.** Dos aparatos de logística con planillas distintas pueden pisarse la fila. Lo acoté con «solo los que ven todo», hasta 5 minutos de antigüedad y solo si cambió. ¿Alcanza?
6. **La reclasificación en el servidor** usa `ult` guardado por la página con su `diaArranque()`. Si la página guardó después del corte (16:30), ¿algún 🟠 queda mal un día?
7. **`WA_PLOG` y los reintentos:** ¿alguna secuencia (Ernesto sale, Alba falla, al día siguiente Alba reintenta) deja una comparación equivocada?
8. **Pedidos con fecha pasada:** se excluyen de la demanda y por eso de la oferta consumida. Si alguno de verdad no se entregó y sigue esperando stock, la cuenta da más stock libre del que hay.

## 5. Lo que falta (aprobado por el dueño, todavía no hecho)

- Que «en producción» se apague solo cuando el Excel muestra que llegó: sellar la línea por el mismo camino que el control del Excel (`prodU`/`prodC`/`prodCu`/`prodCk`/`prodRt`). Va en un commit aparte porque escribe pedidos.
- Una línea al dueño en el cierre de las 21:15 si algo pasó el corte sin pedirse.
- La medición semanal de logística: cortes entre «hay que fabricar» y la marca 🏭.

## 6. Volver atrás

- **Página:** revertir `912499a9` en `main`.
- **Servidor:** el workflow «Publicar el .gs» con la `2026-12-07-a` (commit `3c5ecfe5`), o en el editor, ✏️ a la versión anotada.
- Mientras las plantillas no estén aprobadas por Meta, el servidor nuevo no manda estos dos mensajes. Lo único que ya cambió para el equipo es el reclamo a la fábrica, que sale más temprano.
