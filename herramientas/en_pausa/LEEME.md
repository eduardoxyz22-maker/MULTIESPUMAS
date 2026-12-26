# El login de cada usuario, EN PAUSA (26/12; dueño: «muy complicado eso del login lo dejaré en stand by de momento»)
- No volver a proponerlo ni publicarlo hasta que el dueño lo pida.
- `login-2026-12-25.patch` = todo el cambio sobre `main` (e0846e59, página 2026-12-24-e, servidor 2026-12-24-d): login, arreglos de la auditoría de Fable, el robot de la foto
  de los lunes y las pruebas. Para retomarlo: rama nueva desde main y `git apply --3way`; después volver a mirar todo lo agregado desde el 25/12 (la lista blanca `USU_PROD_VE`,
  `USU_SIS_ESCRIBE` y `USU_SIS_TAPA`).
- Quedó probado: 663 de 682 pruebas, y las rojas fallan igual en lo publicado. Falta para prenderlo: ADMIN_KEY en los secretos de GitHub, los usuarios, y saber si un vendedor cobra ventas de otro.
- Las contraseñas y claves que aparecen en las pruebas son inventadas.
