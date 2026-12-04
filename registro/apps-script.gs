function doPost(e) {
  var d = JSON.parse(e.postData.contents);
  var libro = SpreadsheetApp.getActiveSpreadsheet();
  var hoja = libro.getSheetByName('Registro') || libro.insertSheet('Registro');
  if (hoja.getLastRow() === 0) hoja.appendRow(['Fecha', 'Nombre', 'Lección', 'Evento']);
  var nombre = String(d.nombre || '').slice(0, 30);
  var leccion = String(d.leccion || '').slice(0, 10);
  var evento = { termino: 'terminó', bloqueado: 'intentó entrar bloqueada' }[d.evento] || 'entró';
  hoja.appendRow([new Date(d.fecha || Date.now()), nombre, leccion, evento]);
  return ContentService.createTextOutput('ok');
}
