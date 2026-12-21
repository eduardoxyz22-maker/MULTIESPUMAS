/* 📷 EL INTERRUPTOR DE «LA FOTO DE LA NOTA LA EXIGE TAMBIÉN EL SERVIDOR» (21/12, servidor 2026-12-21-b).
   Archivo APARTE del proyecto de Apps Script (➕ → Secuencia de comandos, nombre «foto_nota_servidor»), NUNCA adentro de Código.gs.
   Desde el editor, elegir la función y ▶ Ejecutar:
     · prenderFotoNotaServidorUnaVez  → una venta del equipo sin la foto de la nota no entra (falta_nota_foto), venga de la página que venga.
     · apagarFotoNotaServidorUnaVez   → vuelve a como antes (solo la página la pide).
     · verFotoNotaServidorUnaVez      → solo dice si está prendido.
   No toca la planilla. Los nombres terminan en «UnaVez» para no chocar con los de Código.gs (todos los archivos comparten los nombres). */
function prenderFotoNotaServidorUnaVez() {
  PropertiesService.getScriptProperties().setProperty('NOTA_FOTO_SRV', '1');
  Logger.log('📷 Prendido: el servidor no deja guardar una venta del equipo sin la foto de la nota de venta.');
}
function apagarFotoNotaServidorUnaVez() {
  PropertiesService.getScriptProperties().deleteProperty('NOTA_FOTO_SRV');
  Logger.log('Apagado: la foto de la nota la pide solo la página, como antes.');
}
function verFotoNotaServidorUnaVez() {
  var v = PropertiesService.getScriptProperties().getProperty('NOTA_FOTO_SRV');
  Logger.log(v === '1' ? '📷 Prendido.' : 'Apagado.');
}
