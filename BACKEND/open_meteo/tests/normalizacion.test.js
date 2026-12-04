const test = require('node:test');
const assert = require('node:assert/strict');

const WeatherNormalizer = require('../services/WeatherNormalizer');
const { crearPayload, fechasDesde } = require('./helpers');

test('normalizacion: transforma el payload crudo al DTO de la agencia', () => {
  const normalizer = new WeatherNormalizer();
  const fechas = fechasDesde('2026-06-01', 3);
  const payload = crearPayload({
    fechas,
    weatherCodes: [0, 61, 95],
    temperatureMax: [30, 26, 24],
    temperatureMin: [21, 19, 18],
    precipitationProbabilityMax: [5, 80, 95],
    precipitationSum: [0, 4.2, 18.5],
    windSpeedMax: [10, 18, 45],
  });

  const [ubicacion] = normalizer.normalizar(payload, {
    latitudes: [10.391],
    longitudes: [-75.479],
    fechasSolicitadas: fechas,
  });

  assert.equal(ubicacion.timezone, 'America/Bogota');
  assert.equal(ubicacion.daily.length, 3);
  assert.equal(ubicacion.daily[0].date, '2026-06-01');
  assert.equal(ubicacion.daily[0].temperatureMax, 30);
  assert.equal(ubicacion.daily[0].condition, 'Cielo despejado');
  assert.equal(ubicacion.daily[0].advisory, 'informativo');
  assert.equal(ubicacion.daily[0].outdoorActivityRecommended, true);
  assert.equal(ubicacion.daily[1].condition, 'Lluvia ligera');
  assert.equal(ubicacion.daily[2].advisory, 'alto');
  assert.equal(ubicacion.daily[2].outdoorActivityRecommended, false);
});

test('normalizacion: alinea fechas y conserva con null los dias sin datos', () => {
  const normalizer = new WeatherNormalizer();
  const fechasPayload = fechasDesde('2026-06-01', 2);
  const payload = crearPayload({ fechas: fechasPayload });

  const [ubicacion] = normalizer.normalizar(payload, {
    fechasSolicitadas: ['2026-06-01', '2026-06-02', '2026-06-03'],
  });

  assert.equal(ubicacion.daily.length, 3);
  assert.equal(ubicacion.daily[2].date, '2026-06-03');
  assert.equal(ubicacion.daily[2].temperatureMax, null);
  assert.equal(ubicacion.daily[2].temperatureMin, null);
  assert.equal(ubicacion.daily[2].weatherCode, null);
  assert.equal(ubicacion.daily[2].condition, null);
  assert.equal(ubicacion.daily[2].advisory, null);
  assert.equal(ubicacion.daily[2].travelNote, null);
  assert.equal(ubicacion.daily[2].outdoorActivityRecommended, null);
});

test('normalizacion: calcula resumen y avisos por viento, temperatura y lluvia', () => {
  const normalizer = new WeatherNormalizer();
  const fechas = fechasDesde('2026-06-01', 2);
  const payload = crearPayload({
    fechas,
    weatherCodes: [95, 65],
    temperatureMax: [41, 38],
    temperatureMin: [-1, 2],
    precipitationProbabilityMax: [95, 90],
    precipitationSum: [30, 25],
    windSpeedMax: [50, 42],
  });

  const [ubicacion] = normalizer.normalizar(payload, { fechasSolicitadas: fechas });

  assert.equal(ubicacion.resumen.temperaturaMaxima, 41);
  assert.equal(ubicacion.resumen.temperaturaMinima, -1);
  assert.equal(ubicacion.resumen.precipitacionTotal, 55);
  assert.equal(ubicacion.resumen.probabilidadMaximaPrecipitacion, 95);
  assert.equal(ubicacion.resumen.vientoMaximo, 50);
  assert.equal(ubicacion.resumen.diasConLluvia, 2);
  assert.equal(ubicacion.resumen.outdoorActivityRecommended, false);

  const tipos = ubicacion.avisos.map((aviso) => aviso.tipo);
  assert.ok(tipos.includes('viento'));
  assert.ok(tipos.includes('temperatura'));
  assert.ok(tipos.includes('precipitacion'));
  assert.ok(ubicacion.avisos.every((aviso) => aviso.nivel === 'alto'));
});

test('normalizacion: soporta multiples ubicaciones', () => {
  const normalizer = new WeatherNormalizer();
  const fechas = fechasDesde('2026-06-01', 1);
  const payload = crearPayload({
    latitudes: [10.391, 4.637],
    longitudes: [-75.479, -75.57],
    fechas,
  });

  const ubicaciones = normalizer.normalizar(payload, {
    latitudes: [10.391, 4.637],
    longitudes: [-75.479, -75.57],
    fechasSolicitadas: fechas,
  });

  assert.equal(ubicaciones.length, 2);
  assert.equal(ubicaciones[0].latitude, 10.391);
  assert.equal(ubicaciones[1].latitude, 4.637);
  assert.equal(ubicaciones[0].daily.length, 1);
});

test('normalizacion: resumen vacio cuando no hay datos diarios', () => {
  const normalizer = new WeatherNormalizer();
  const [ubicacion] = normalizer.normalizar(
    { latitude: 1, longitude: 2, daily: { time: [] } },
    { fechasSolicitadas: ['2026-06-01'] }
  );

  assert.equal(ubicacion.resumen.diasConDatos, 0);
  assert.equal(ubicacion.resumen.temperaturaMaxima, null);
  assert.equal(ubicacion.resumen.condicionPredominante, null);
  assert.deepEqual(ubicacion.avisos, []);
});
