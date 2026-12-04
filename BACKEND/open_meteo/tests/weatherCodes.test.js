const test = require('node:test');
const assert = require('node:assert/strict');

const {
  CODIGOS_WMO,
  obtenerCodigoClima,
  esCodigoConocido,
} = require('../utils/weatherCodes');

test('weatherCodes: traduce un codigo WMO conocido al espanol', () => {
  const codigo = obtenerCodigoClima(0);

  assert.equal(codigo.codigo, 0);
  assert.equal(codigo.descripcion, 'Cielo despejado');
  assert.equal(codigo.categoria, 'despejado');
  assert.equal(codigo.nivelAviso, 'informativo');
  assert.equal(codigo.actividadAlAireLibre, true);
  assert.ok(codigo.notaOperativa.length > 0);
});

test('weatherCodes: devuelve una copia y no expone el mapa interno', () => {
  const primero = obtenerCodigoClima(95);
  primero.descripcion = 'MODIFICADO';
  primero.categoria = 'MODIFICADO';

  const segundo = obtenerCodigoClima(95);

  assert.equal(segundo.descripcion, 'Tormenta electrica');
  assert.equal(segundo.categoria, 'tormenta');
  assert.equal(CODIGOS_WMO[95].descripcion, 'Tormenta electrica');
});

test('weatherCodes: usa un fallback para codigos desconocidos', () => {
  const codigo = obtenerCodigoClima(1234);

  assert.equal(codigo.codigo, 1234);
  assert.equal(codigo.categoria, 'desconocida');
  assert.equal(codigo.actividadAlAireLibre, false);
  assert.equal(esCodigoConocido(1234), false);
});

test('weatherCodes: todas las entradas tienen la estructura esperada', () => {
  for (const [numero, entrada] of Object.entries(CODIGOS_WMO)) {
    assert.equal(typeof entrada.descripcion, 'string', `descripcion del codigo ${numero}`);
    assert.equal(typeof entrada.categoria, 'string', `categoria del codigo ${numero}`);
    assert.ok(
      ['informativo', 'precaucion', 'alto'].includes(entrada.nivelAviso),
      `nivelAviso del codigo ${numero}`
    );
    assert.equal(typeof entrada.notaOperativa, 'string', `nota del codigo ${numero}`);
    assert.equal(typeof entrada.actividadAlAireLibre, 'boolean', `actividad del codigo ${numero}`);
  }
});
