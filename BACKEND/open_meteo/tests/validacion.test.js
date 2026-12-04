const test = require('node:test');
const assert = require('node:assert/strict');

const WeatherService = require('../services/WeatherService');
const { crearPayload, crearClienteFalso } = require('./helpers');

const AHORA = () => new Date('2026-06-01T12:00:00');

function crearServicio(overrides = {}) {
  const cliente = overrides.cliente || crearClienteFalso(crearPayload({ fechas: ['2026-06-01'] }));

  return {
    cliente,
    servicio: new WeatherService({
      cliente,
      ahora: AHORA,
      config: {
        maxUbicaciones: 20,
        diasPronosticoMax: 16,
        diasPronosticoDefecto: 7,
        ...overrides.config,
      },
      ...overrides.opciones,
    }),
  };
}

async function esperarValidacion(servicio, opciones) {
  await assert.rejects(
    () => servicio.obtenerClima(opciones),
    (error) => {
      assert.equal(error.code, 'VALIDACION');
      assert.equal(error.httpStatus, 400);
      assert.ok(error.message.length > 0);
      return true;
    }
  );
}

test('validacion: latitude/longitude obligatorias', async () => {
  const { servicio } = crearServicio();

  await esperarValidacion(servicio, { longitude: -75.479 });
  await esperarValidacion(servicio, { latitude: 10.391 });
  await esperarValidacion(servicio, { latitude: '', longitude: '' });
});

test('validacion: limites de latitud y longitud', async () => {
  const { servicio } = crearServicio();

  await esperarValidacion(servicio, { latitude: 91, longitude: 0 });
  await esperarValidacion(servicio, { latitude: -91, longitude: 0 });
  await esperarValidacion(servicio, { latitude: 0, longitude: 181 });
  await esperarValidacion(servicio, { latitude: 0, longitude: -181 });
  await esperarValidacion(servicio, { latitude: 'abc', longitude: 0 });
});

test('validacion: listas de coordenadas desiguales', async () => {
  const { servicio } = crearServicio();

  await esperarValidacion(servicio, {
    latitude: '10.391,4.637',
    longitude: '-75.479',
  });
});

test('validacion: zona horaria invalida en query', async () => {
  const { servicio } = crearServicio();

  await esperarValidacion(servicio, {
    latitude: 10.391,
    longitude: -75.479,
    timezone: 'Marte/Olympus',
  });
});

test('validacion: fechas incompletas, invertidas o pasadas', async () => {
  const { servicio } = crearServicio();

  await esperarValidacion(servicio, {
    latitude: 10.391,
    longitude: -75.479,
    startDate: '2026-06-02',
  });

  await esperarValidacion(servicio, {
    latitude: 10.391,
    longitude: -75.479,
    startDate: '2026-06-05',
    endDate: '2026-06-02',
  });

  await esperarValidacion(servicio, {
    latitude: 10.391,
    longitude: -75.479,
    startDate: '2026-05-31',
    endDate: '2026-06-02',
  });

  await esperarValidacion(servicio, {
    latitude: 10.391,
    longitude: -75.479,
    startDate: '2026-02-31',
    endDate: '2026-03-02',
  });
});

test('validacion: forecastDays debe ser entero entre 1 y 16', async () => {
  const { servicio } = crearServicio();

  for (const valor of [0, 17, -1, 1.5, 'muchos', 100]) {
    await esperarValidacion(servicio, {
      latitude: 10.391,
      longitude: -75.479,
      forecastDays: valor,
    });
  }
});

test('validacion: exceso de ubicaciones', async () => {
  const { servicio } = crearServicio({ config: { maxUbicaciones: 2 } });

  await esperarValidacion(servicio, {
    latitude: '1,2,3',
    longitude: '1,2,3',
  });
});

test('validacion: acepta los limites inclusivos -90/90 y -180/180', async () => {
  const cliente = crearClienteFalso(
    crearPayload({
      latitudes: [-90, 90],
      longitudes: [-180, 180],
      fechas: ['2026-06-01'],
    })
  );
  const servicio = new WeatherService({
    cliente,
    ahora: AHORA,
    config: { diasPronosticoDefecto: 1 },
  });

  const data = await servicio.obtenerClima({
    latitude: '-90,90',
    longitude: '-180,180',
    forecastDays: 1,
  });

  assert.equal(data.status, 'available');
  assert.equal(data.locations.length, 2);
  assert.equal(data.daily, null);
  assert.equal(cliente.llamadas.length, 1);
});
