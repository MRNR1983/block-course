var HOJA_ID = '1GoJK3EVrR10J7opQ8H8cgNjlGgPcxw9KeGh5OtufqVs';
var ENCABEZADOS = ['Fecha (hora del alumno)', 'Zona horaria', 'Nombre', 'Lección', 'Evento'];

function registrar(d) {
  var libro = SpreadsheetApp.openById(HOJA_ID);
  var hoja = libro.getSheetByName('Registro') || libro.insertSheet('Registro');
  if (hoja.getLastRow() === 0) hoja.appendRow(ENCABEZADOS);
  else hoja.getRange(1, 1, 1, ENCABEZADOS.length).setValues([ENCABEZADOS]);
  var nombre = String(d.nombre || '').slice(0, 30);
  var leccion = String(d.leccion || '').slice(0, 10);
  var evento = { termino: 'terminó', bloqueado: 'intentó entrar bloqueada' }[d.evento] || 'entró';
  var local = String(d.local || '').slice(0, 19);
  var zona = String(d.zona || '').slice(0, 40);
  hoja.appendRow(["'" + local, zona, nombre, leccion, evento]);
}

function doPost(e) {
  registrar(JSON.parse(e.postData.contents));
  return ContentService.createTextOutput('ok');
}

function probar() {
  registrar({ nombre: 'Prueba', leccion: '0', evento: 'entro', local: '2026-12-04 12:00:00', zona: 'America/Mexico_City' });
}
