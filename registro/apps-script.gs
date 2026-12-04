var HOJA_ID = '1GoJK3EVrR10J7opQ8H8cgNjlGgPcxw9KeGh5OtufqVs';

function registrar(d) {
  var libro = SpreadsheetApp.openById(HOJA_ID);
  var hoja = libro.getSheetByName('Registro') || libro.insertSheet('Registro');
  if (hoja.getLastRow() === 0) hoja.appendRow(['Fecha', 'Nombre', 'Lección', 'Evento']);
  var nombre = String(d.nombre || '').slice(0, 30);
  var leccion = String(d.leccion || '').slice(0, 10);
  var evento = { termino: 'terminó', bloqueado: 'intentó entrar bloqueada' }[d.evento] || 'entró';
  hoja.appendRow([new Date(d.fecha || Date.now()), nombre, leccion, evento]);
}

function doPost(e) {
  registrar(JSON.parse(e.postData.contents));
  return ContentService.createTextOutput('ok');
}

function probar() {
  registrar({ nombre: 'Prueba', leccion: '0', evento: 'entro' });
}
