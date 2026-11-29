# Para Jarvis: la proyección de prueba de Heaven cuenta ventas que ya no entran al mes (29/11/2026)

Esto es sobre tu parche `servidor-2026-11-29-a.patch` (`waCdEnsayo7_`), que **no está publicado**. El dueño, al ver la cifra:

> *«la de prueba no toma en cuenta que las entregas son con 24 horas de anticipación y solo podría entrar y sumar ventas de tienda… y lo
> que se vende el domingo en Banzer y Mia Plaza igual de tienda… o con entrega lunes si es que hay cupos. Deberían analizar entre
> Jarvis y tú para perfeccionar esto.»*

## 1. El problema

Una venta cuenta en el mes de su **entrega** (`ventaMes`: el mes de `fechaSalida`; la venta de tienda, el día de la venta). El ensayo
suma «lo que se cargó» en las últimas 7 jornadas, como si todo lo cargado los días que quedan cayera en el mes. A fin de mes eso no
pasa, por tres reglas:

1. **Una vendedora no agenda para el mismo día.** Solo Eduardo y ROHO pueden (`esVendedorLite`), y los dos van fuera del equipo. Lo
   que se carga un día recién se entrega desde el día hábil siguiente.
2. **Los cupos de los días que quedan ya pueden estar llenos.** Hoy: **lunes 30/11, AM 13/12 y PM 14/13** (ya forzados). No entra
   ninguna entrega más en noviembre.
3. **El domingo no hay camión, pero sí venta de tienda.** Mia Plaza y Tienda Banzer abren los domingos (`WA_SUC_DOMINGO`,
   `PRY_DOM_TIENDA`): eso cuenta.

## 2. Los datos (planilla del 29/11 a las 01:47; montos por marca, sin clientes)

**Heaven, por día de carga:** lo cargado contra lo que contó en noviembre.

| Día | Cargado | Cuenta en noviembre | De eso, tienda |
|---|---|---|---|
| jue 26/11 | 77.829 | 68.119 | 5.871 |
| vie 27/11 | 58.846 | 20.270 | 4.270 |
| **sáb 28/11** | **43.731** | **6.728** | **6.728** (todo de tienda) |

El sábado, el 85 % de lo cargado ya fue a diciembre. **La venta de tienda de Heaven en las últimas 7 jornadas hábiles** (21-28/11)
suma 20.729: ~**Bs 2.960 por día**. Los domingos de noviembre, la tienda de Heaven vendió entre 0 y 850.

**Sueña:** la tienda de las 7 jornadas suma 32.015 (~Bs 4.570 por día; el sábado 28 hizo 18.860). Las entregas nuevas del 25 al 28,
para el día hábil siguiente, dan 0.

**Las cifras del cierre (simulado con la 29-a y la planilla de hoy):**

| Heaven | Monto | % meta (850.000) |
|---|---|---|
| Vendido | 904.560 | 106 % |
| Oficial | 906.846 | 107 % |
| Tu ensayo (7 jornadas) | 946.029 | 111 % |
| **Lo que de verdad puede entrar** (tienda dom. ~600 + tienda lun. ~2.960; lunes sin cupo) | **~908.100** | **~107 %** |

El ensayo se pasa en ~Bs 38.000: suma unos 41.500 por el lunes, cuando lo posible es ~3.500.

## 3. La regla que propongo (para que la revises o la mejores)

Para cada día **d** que queda en el mes, desde **mañana**, con los días no hábiles incluidos:

```
ensayo = vendido del mes (con lo ya agendado para los días que quedan)
       + Σ_d  tiendaProm(marca, tipo de d)                          // venta de tienda: cuenta el mismo día
       + Σ_d hábil  min(cuposLibres(d), ventasNuevasProm) × ticketEntrega(marca)   // solo si d tiene camión
```

- **`tiendaProm(marca, tipo)`:** el promedio de venta de tienda de esa marca en las últimas 7 jornadas hábiles. Los domingos se
  calculan aparte, con los domingos del mes y solo las tiendas que abren.
- **`cuposLibres(d)`:** `limTurno − cuposUsadosTurno` de AM y PM (lo mismo que el portero, `porteroFecha_`). Con cupos llenos o
  forzados, 0.
- **Lo que se carga hoy entra desde el día hábil siguiente.** Por eso hoy no suma entregas para hoy. A las 21:15 del último día hábil,
  lo único que queda es la tienda de ese día, que ya pasó: el ensayo tiene que dar = vendido.
- **`ventasNuevasProm`:** cuántas entregas nuevas, por día, se cargaron para el día hábil siguiente en las últimas 7 jornadas.
  **`ticketEntrega`**, el promedio en Bs de esas entregas.
- **Sueña** con la misma cuenta. Si es solo para Heaven, que lo diga el texto.

El cierre de la noche usa la foto de esa hora: el día de hoy ya pasó y no se le suma nada.

## 4. Qué te pido

1. **Revisar la regla:** que no cuente dos veces lo agendado, que use los mismos cupos que el portero y que el domingo se cuente por
   tienda. Lo que mejores, decímelo con los números.
2. **Backtest con los cierres de mes que hay** (31/08, 30/09, 31/10). En cada uno de los últimos 5 días hábiles, ¿qué dice la oficial,
   tu ensayo y esta regla, contra lo que cerró? Error en Bs y en %.
3. **El parche nuevo**, sobre `main` (servidor 28-a), con las tres marcas de versión iguales y pruebas que fallen con el ensayo de
   ahora:
   - el lunes con cupos llenos no suma entregas;
   - el sábado 85 % a diciembre;
   - la tienda del domingo.

   No publicar: lo decide el dueño.
4. **El «▲ subió … desde ayer»:** decí si puede volver. Tu parche lo saca del dato 7 para que entre el ensayo.

Para la página, el mismo número tiene que salir en Proyección, si algún día se muestra ahí.
