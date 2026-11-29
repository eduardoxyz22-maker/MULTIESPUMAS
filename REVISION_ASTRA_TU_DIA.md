# Para Astra: revisar «Tu día» con la venta de tienda y el cierre del día sin Black Friday (28/11/2026)

Rama `claude/pedidos-fecha-entrega-bgt0em`. Hay dos cambios, los dos **publicados** (29/11):
- la página, en `main` como **2026-11-29-b** (`bbea8b84`);
- el cierre del día del servidor, en `main` como **`2026-11-28-a`** (`a1d4e951`).

La rama tiene además el login (sin publicar): revisá contra `main` o con los commits de abajo.

## 1. Qué pidió el dueño

- **«Tu día» (Mis pedidos):** una vendedora que vende mucho en tienda veía en «Vendido para noviembre» casi la mitad de lo que
  ve en Contabilidad. El dueño: *«¿no se supone que su dashboard muestra sus ventas totales?»*. Hasta ahora el número grande
  era solo lo que se entrega en el mes (por fecha de entrega), sin la venta de tienda. Eso venía de una decisión del 26/09 que
  el dueño cambió hoy. La comparación con el mes anterior («a esta altura», «te faltan Bs X») también salía sin tienda.
- **Cierre del día por WhatsApp:** el viernes 27/11 (Black Friday) llegó el cierre de las 15:00 y no el de las 21:15. La causa
  es una hipótesis que nadie verificó todavía: que Meta trate la plantilla `cierre_del_dia_bf` como marketing y no entregue dos
  el mismo día. El dueño: *«elimina lo de blackfriday de la plantilla»* y eligió que tampoco salga el envío de las 15:00.

## 2. Commits

| Commit | Qué |
|---|---|
| `c36d6d65` | Servidor: el cierre ya no usa `cierre_del_dia_bf` y se apaga el de las 15:00 (`WA_CD_15_ACTIVO = false`). |
| `a1d4e951` (en `main`) | El mismo cambio sobre lo publicado (`2026-11-26-pry-b`), versión **`2026-11-28-a`**. Publicado con `publicar-gs.yml`; el servidor contesta esa versión. |
| `159b3c42` | Página: «Tu día» suma la venta de tienda. |
| `e0036da3` | Arreglos de la primera revisión de Fable (página) y `cierre_del_dia_bf` fuera de `WA_PLANTILLAS` y `WA_TIPOS` (servidor, solo en la rama). |
| `c5f39122` | (Revertido por `5842ec59`.) Daba lo de tienda siempre por pagado. |
| `5633eea2` (en `main`) | Página **2026-11-29-a**: lo de arriba publicado. |
| `5a8eb975` | Arreglos de tu revisión anterior (Astra): la venta de tienda va por `ventaMes`, «Pendiente · N» no sale negativo, el pie de la comisión y «¡lo igualaste!». |
| `5842ec59` → `bbea8b84` (en `main`) | Página **2026-11-29-b**: lo de tienda sin «pagado» **sí** está por cobrar (regla del dueño, abajo). |

## 3. La regla nueva (pedidos.html)

- **`misAnilloDatos(mine, conTienda)`**, con `conTienda = true`:
  - La venta de tienda (`esVentaTienda`) suma al mes de `ventaMes(p)` (desde `5a8eb975`; también en `misTiendaDatos`) a
    `R.bs`, `R.bsAnt`, `R.bsTie` y `R.nTie`.
  - Si está cerrada (`pryEntCerrada`) suma también a `R.bsCer` y `R.nCer`. Lo de tienda sin «pagado» **sí** está por cobrar (dueño, 29/11:
    salir de tienda = entregada, no cobrada): suma a «Falta cobrar del mes» (`R.cobrarTie`).
  - **No** cuenta para `R.n` ni `R.ent` («Entregados del mes» es de lo que se entrega). «Falta cobrar del mes» = `R.cobrar + R.cobrarTie`;
    la dona («Cobrado»), la fila «🏪 Tienda» (`misTiendaDatos.cobrar`) y el total de «👑 Ver todos» también suman `cobrarTie`.
- **La regla del dueño (29/11, textual):** *«si sale de tienda es 100% que se entregó… pero si anotan mal o que falta lo que debió pagar,
  ¿cómo se darán cuenta que cobraron mal?… si no dice pagado lógico que es por cobrar»*. O sea: salir de tienda = **entregada**, no
  **cobrada**. Nunca dar por cobrado lo que no se anotó como pagado.
  - Lo demás sigue igual que antes: `ventaMes(p)`, que incluye «el cliente avisa cuándo» (sin fecha) y la marca `vmes`.
  - Fuera ATC, RPT, borradores y filas del sistema.
- **Quién lo usa con `conTienda`:**
  - `misTopPintar` («Tu día»): etiqueta «Vendido en <mes>», desglose «🚚 Entregas · 🏪 Tienda» y `misPartHtml` («Entregado o
    facturado / Pendiente · N»: `nP = n + nTie − nCer`).
  - `misMesLineaHtml` (la línea y «a esta altura», con `R.conTie`), el «X entero / te faltan…» y la dona (`misAnilloHtml`).
  - El festejo `nxM3` y «👑 Ver todos» (`misEqPintar`: cada fila y el total; la columna «🏪 Tienda» queda como desglose).
- **Dónde tiene que coincidir:**
  - **Proyección → «Por vendedor»** (`pryVentas`).
  - **Contabilidad → Ventas en «🚚 Entrega agendada»**, filtrada por la vendedora y el mes. En «📝 Ingreso» Contabilidad cuenta por
    el día de carga y puede dar otro número; la ayuda del título lo dice.
- **Cambiado a conciencia en las pruebas** (esperaban la regla del 26/09):
  - `test_astra_mis` A06 y A08.
  - `test_mis_ancha` 7a, `test_mis_arriba` 3a.
  - `test_mis_tienda_equipo` 1b, 3c y 3d (y 1a/3f vuelven a esperar «falta cobrar Bs 200» con lo de tienda sin pagar).

## 4. El cierre del día (google-apps-script.gs)

- **En la parte `cd` de `waArmar_`:** se sacó el `if (XC && XC.bf) {…}`. El cierre sale siempre con `cierre_del_dia_v3` (9 datos),
  con la v2 y la primera de respaldo.
- **En el disparo:** el envío de las 15:00 (`hecho.cd15`) queda detrás de `WA_CD_15_ACTIVO` (false).
- **Solo en la rama (`e0036da3`):**
  - La entrada `cierre_del_dia_bf` salió de `WA_PLANTILLAS`, así que `crearPlantillasWhatsApp` ya no la crea.
  - El `bf:` salió de `WA_TIPOS.cd`.
  - `probarAntesDeImplementar` ya no la pide ni habla de las 15:00.
- **Cambiadas a conciencia:** `test_wa_cierre_metas` §1 y §4, `test_wa_buen_dia_cierre` 5o, `test_gs_texto_seguro` 7a y 7f,
  `test_wa_bot` (cuenta de plantillas con botón: 7).
- **Fallas que ya estaban antes** de estos commits (no las causa esto): `test_wa_cierre_metas` 2c y 2e, `test_wa_buen_dia_cierre` 5i y 5l.

## 5. Cómo correr

```
HTTPS_PROXY=http://127.0.0.1:9 https_proxy=http://127.0.0.1:9 TZ=America/La_Paz node tests/<prueba>.js
```

Las de este cambio:
- Página: `test_astra_mis`, `test_mis_ancha`, `test_mis_arriba`, `test_mis_tienda_equipo`, `test_visuales`, `test_nueve_4js`,
  `test_mis_comision`, `test_fichas_4ip`.
- Servidor: `test_wa_cierre_metas`, `test_wa_buen_dia_cierre`, `test_gs_texto_seguro`, `test_wa_bot`, `test_servidor`.

Para probar con datos reales, usá una copia local de la planilla, **nunca en el repo** (es público): ni clientes, ni celulares, ni
montos por cliente en lo que escribas.

## 6. Qué mirar

1. **Coincidencia con Proyección y Contabilidad:** para cada vendedora, ¿el número grande de «Tu día» coincide con Proyección →
   Por vendedor y con Contabilidad en «Entrega agendada»? Mirá los casos raros:
   - venta de tienda con «Fecha de la venta» cambiada;
   - venta reconocida como de tienda por la zona pero con fecha de entrega;
   - `vmes`, «avisa cuándo»;
   - mes de Bolivia contra el del aparato.
2. **Misma base en todo «Tu día»:** ¿«a esta altura», «te faltan», el festejo, la dona y «Ver todos» comparan con la misma base
   (con tienda los dos meses)?
3. **«Pendiente · N»:** ¿puede seguir saliendo negativo o de menos en algún caso (por ejemplo, una venta de tienda que
   `pryEntCerrada` no da por cerrada)?
3b. **Lo por cobrar de tienda:** ¿«Falta cobrar del mes», la dona, la fila de tienda y «Ver todos» suman lo mismo? ¿Se cuenta dos
   veces en algún lado (por ejemplo `cobrar` + `cobrarTie` en el total del equipo)? ¿Coincide con Contabilidad («Falta cobrar»,
   filtrada por la vendedora)? ¿Una venta de tienda «PAGADA sin monto» o con pago parcial da el saldo correcto?
4. **Otros usuarios:** Eduardo y ROHO (`esVendedorLite`: no ven la fila de tienda), una vendedora sin tienda, un mes en 0.
5. **Servidor:** ¿queda algún camino que pida `cierre_del_dia_bf` o el envío de las 15:00, o que reviente sin `WA_TIPOS.cd.bf`?
6. **Si el rechazo era de otra causa:** si el problema del 27/11 no era Meta con el marketing, ¿hay algo más en el envío de las
   21:15 que pudiera fallar? En la simulación con datos reales el mensaje se arma bien (773 letras, 9 datos).

Devolvé solo problemas reales con evidencia (archivo:línea, entrada → salida mala), con gravedad. Nada de estilo.
