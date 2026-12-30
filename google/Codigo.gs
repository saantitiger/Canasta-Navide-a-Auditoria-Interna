/**
 * Guarda los votos en esta hoja de cálculo. Instrucciones en el README.
 * Hoja "Personas": un nombre por fila en la columna A, desde A2.
 *                  En C2 escribe SI para mostrar los ganadores en la página.
 * Hoja "Votos":    una fila por teléfono; si alguien vuelve a votar, se reemplaza.
 */
const CATEGORIAS = ['bano', 'madrugador', 'tarde', 'cafe', 'almuerzo', 'chiste', 'chisme', 'lupa', 'excel', 'fiesta', 'mute', 'frio'];

function hojas_() {
  const libro = SpreadsheetApp.getActive();
  let personas = libro.getSheetByName('Personas');
  if (!personas) {
    personas = libro.insertSheet('Personas');
    personas.getRange(1, 1, 2, 3).setValues([['Personas', '', '¿Mostrar ganadores? (SI / NO)'], ['', '', 'NO']]);
  }
  let votos = libro.getSheetByName('Votos');
  if (!votos) {
    votos = libro.insertSheet('Votos');
    votos.getRange(1, 1, 1, CATEGORIAS.length + 2).setValues([['Fecha', 'Id'].concat(CATEGORIAS)]);
  }
  return { personas: personas, votos: votos };
}

/** Ejecuta esta función una vez para crear las hojas y dar permiso. */
function preparar() { hojas_(); }

function nombres_(hoja) {
  const lista = hoja.getDataRange().getValues().slice(1).map(function (f) { return String(f[0]).trim(); });
  return lista.filter(function (n, i) { return n && lista.indexOf(n) === i; });
}

function json_(datos) {
  return ContentService.createTextOutput(JSON.stringify(datos)).setMimeType(ContentService.MimeType.JSON);
}

function doGet() {
  const h = hojas_();
  const personas = nombres_(h.personas);
  const visibles = /^s[ií]$/i.test(String(h.personas.getRange(2, 3).getValue()).trim());
  const filas = h.votos.getDataRange().getValues();
  const respuesta = { personas: personas, votantes: filas.length - 1, resultados: null };
  if (visibles) {
    respuesta.resultados = {};
    CATEGORIAS.forEach(function (c) {
      const col = filas[0].indexOf(c), cuenta = {};
      filas.slice(1).forEach(function (f) { if (col > 0 && f[col]) cuenta[f[col]] = (cuenta[f[col]] || 0) + 1; });
      respuesta.resultados[c] = cuenta;
    });
  }
  return json_(respuesta);
}

function doPost(e) {
  const candado = LockService.getScriptLock();
  try {
    candado.waitLock(20000);
    const datos = JSON.parse(e.postData.contents);
    if (!/^[a-z0-9-]{16,40}$/.test(datos.id)) return json_({ ok: false, error: 'id' });
    const h = hojas_();
    const personas = nombres_(h.personas);
    const fila = [new Date(), datos.id].concat(CATEGORIAS.map(function (c) {
      const voto = datos.votos && datos.votos[c];
      return personas.indexOf(voto) >= 0 ? voto : '';
    }));
    if (!fila.slice(2).some(String)) return json_({ ok: false, error: 'vacio' });
    const ids = h.votos.getDataRange().getValues().map(function (f) { return f[1]; });
    const previa = ids.indexOf(datos.id);
    h.votos.getRange(previa > 0 ? previa + 1 : ids.length + 1, 1, 1, fila.length).setValues([fila]);
    return json_({ ok: true });
  } catch (error) {
    return json_({ ok: false, error: 'servidor' });
  } finally {
    candado.releaseLock();
  }
}
