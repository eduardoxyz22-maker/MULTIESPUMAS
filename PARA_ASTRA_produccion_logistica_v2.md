# Producción a logística — respuesta a la revisión de Astra (08/12/2026)

Versión revisada: página **2026-12-08-d** y servidor **2026-12-08-b** (sobre lo publicado: página 2026-12-08-c, servidor 2026-12-08-a).
Commits en `main` local, sin publicar: `8d522e42` y `b1329e49`. El diff completo va en `PARA_ASTRA_produccion_logistica_v2.diff`.

## Página (`plogDatos` / `lmpDatos` / `plogGuardar`)

| # | Hallazgo | Qué se hizo |
|---|---|---|
| 1 | Un pedido se perdía cuando el faltante caía en un renglón 🏭 | `compIds` ahora lleva el renglón (`i`) y marca `fab:1` lo 🏭 ya en el conteo. Eso, más `saldoFabVencidos`, se **aparta primero** (sale de lo primero que hay) y no entra en el reparto por fecha. Prueba: `test_plog_pagina` 8a. |
| 2 | Marcar 🏭 aparta el renglón entero | El faltante se asigna a **renglones enteros**. Lo que sobra queda a favor del faltante siguiente; si en esa fecha no alcanza, se toma de fechas anteriores. 2b: el renglón de 2 sale ×2. |
| 3 | `espK` sacaba un producto entero por una medida especial histórica | La medida especial se descuenta **renglón por renglón** (`saldoMedidaEspecial(x)` sobre el renglón de `compIds`). `espK` ya no existe. 8d: una especial entregada con el código del 160×190. |
| 4 | Horizonte de 15 días también en el panel | `lineas` tiene **todas** las fechas (panel, chip, Mis pedidos). A la fila (WhatsApp) solo van las de `PLOG_DIAS`. 3c. |
| 5 | Referencias desconocidas tomadas como 0 | Sin `cat` y sin `cod` = «sin contar» (`sc`). Se dice en el panel y en el encabezado del WhatsApp. 8c. |
| 6 | ✗/📥 de fecha pasada | Se apartan primero, como la revisión automática, y no se les pide nada. 8b. Con los datos reales: un 📥 del 03/12 sin entregar aparta 1 de Moreno, y el Oro Anatómico 180 del 19/12 pasa a faltar. |
| 7 | `ult` mezclado por producto | Cada renglón lleva su `ult`. La fila manda `L:[[pedido\|renglón, producto, u, entrega, ult, cat]]`. `plogAgrupar` junta solo para mostrar. |
| 8 | «Llegó» solo con el pedido completo | Se suman las recepciones (`recs`) y `STOCK.fd` con `f ≥` el día hábil anterior, también si llegó solo una parte. 8e. |
| 9 | Apurar con `esp >= fs` | Ahora es `esp > fs` o vencido. Lo que llega justo el día de la entrega no se apura. 8f. |
| 10 | El discontinuado solo no avisaba | `nf` solo ya manda el aviso: «🛑 ya no se fabrica y falta (avisar al cliente)». `test_wa_produccion` 4d. |
| 11 | Tope sobre los datos | La fila trae las listas completas (renglones hasta 250, con `Ln`). «y N más» se calcula al presentar. |
| 12 | `ex` con `h` inexistente | Ahora es día + `hora` + `t` (subida), igual en `plogExClave` y `waPlogEx_`. Con el `__stock__` real coinciden. Hacen falta los tres almacenes de hoy por nombre (`waExcelTres_`). |
| 13 | Memo viejo (STOCK se cambia en el lugar) | La clave incluye `SALDO_GEN` (lo sube `guardarStock`) y `ex`. `plogGuardar(true)` olvida todo (`plogOlvidar`). 8g. |
| 14 | Concurrencia de la fila | `lec` = `SALDO_VISTO`. Si el servidor tiene un `lec` mayor, contesta `cuenta_vieja` (rechazo firme), y al terminar los Excel se relee y se guarda otra vez, una vez (8h). La página de antes, sin `lec`, recibe «ok» con la fila que ya estaba, sin tocar nada; si no, le quedaba en la cola para siempre. |
| 15 | Zona horaria del aparato | `hoy = diaNegocio()`. |

## Servidor

- **Una foto por día y turno** en la hoja «Producción avisos» (día, turno, hora, foto JSON, «Enviado a»), hecha con el candado.
  - Ernesto, Alba y cualquier reintento reciben la misma foto aunque la fila cambie (`test_wa_produccion` 2e).
  - La mañana vacía también queda (3f2).
  - Lo ya mandado a esa persona no sale otra vez; para eso está `WA_PLOG_ENV` en la vuelta y «Enviado a» en la hoja.
  - El día y la hora se escriben como texto y se leen con `waPlogCelda_`, que también acepta un `Date`: Sheets convierte «2026-12-08» en fecha (7a).
- **Comparación renglón por renglón**:
  - La mañana se compara con la foto anterior, con la etiqueta «de ayer a la tarde» / «del lunes 07/12 a la mañana».
  - La tarde se compara con la mañana de ese día; si no hubo, dice «no hubo aviso a la mañana».
  - Una foto que no le llegó a nadie, porque la plantilla no estaba aprobada, no cuenta como «el aviso anterior» (7c).
  - Mismo producto en otro pedido: no «sigue», es resuelto + nuevo (3b–3d).
- `pmListo` solo con la de hoy. La propiedad `WA_PLOG` ya no existe.
- «Pedido hoy» de una fila de otro día dice «sin dato de hoy» (3h).
- El reclamo `rf` antes de las 10:00 sale solo con los tres Excel de hoy (5c, 5d).
- El encabezado se arma por partes y entra en 245 letras (`waPlogCab_`); `waParam_` corta en 250 (7d).

## Queda dicho al dueño

- **Hueco 14:35–16:30**: lo que entra después del aviso de la tarde y antes del corte no avisa hasta la mañana siguiente. Se puede sumar un aviso extra antes del corte si él lo pide.
- **Primer arranque**: hasta que un aparato de logística o Administración con la página nueva deje la fila v:2, la mañana espera y a las 10:30 no sale; el servidor no lee la fila v:1.
- Las plantillas no cambiaron. Siguen esperando la aprobación de Meta (`crearPlantillasWhatsApp`).

## Pruebas

- `test_plog_pagina` 23/23.
- `test_wa_produccion` 47/47.
- `test_mandar_producir` 9/9.
- Simulación con la planilla real:
  - **Panel**: 21 renglones, 47 unidades. Antes: 15 renglones, 33 unidades. De esos 21, 5 son de más de 15 días; del resto, la diferencia es por renglón entero y por el 📥 apartado.
  - **Mañana**: 965–983 letras.
  - **Tarde**: 922 letras.
