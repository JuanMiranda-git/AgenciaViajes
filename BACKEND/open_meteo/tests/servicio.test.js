const test = require('node:test');
const assert = require('node:assert/strict');

const WeatherService = require('../services/WeatherService');
const WeatherCache = require('../services/WeatherCache');
const WeatherError = require('../services/WeatherError');
const { construirClaveCache } = require('../utils/coordenadas');
const { crearPayload, crearClienteFalso, fechasDesde } = require('./helpers');

const AHORA_ISO = '2026-06-01T12:00:00Z';

function crearReloj() {
  let actual = Date.parse(AHORA_ISO);
  return {
    ahora: () => new Date(actual),
    avanzar: (ms) => {
      actual += ms;
      return actual;
    },
  };
}

function crearServicio(opciones = {}) {
  const reloj = opciones.reloj || crearReloj();
  const cliente =
    opciones.cliente ||
    crearClienteFalso(
      crearPayload({ fechas: fechasDesde('2026-06-01', opciones.diasPayload || 3) })
    );
  const cache =
    opciones.cache ||
    new WeatherCache({
      ttlMs: 7200000,
      staleMaxMs: 21600000,
      ahora: () => reloj.ahora().getTime(),
    });

  const servicio = new WeatherService({
    cliente,
    cache,
    ahora: reloj.ahora,
    config: {
      precisionCoordenadas: 4,
      diasPronosticoMax: 16,
      diasPronosticoDefecto: 7,
      ...opciones.config,
    },
  });

  return { servicio, cliente, cache, reloj };
}

test('servicio: available, normaliza y reutiliza la cache', async () => {
  const { servicio, cliente } = crearServicio();

  const primero = await servicio.obtenerClima({
    latitude: 10.391,
    longitude: -75.479,
    forecastDays: 3,
  });

  assert.equal(primero.status, 'available');
  assert.equal(primero.daily.length, 3);
  assert.equal(primero.locations.length, 1);
  assert.equal(primero.attribution.provider, 'Open-Meteo');
  assert.equal(primero.cache.hit, false);
  assert.equal(cliente.llamadas.length, 1);

  const segundo = await servicio.obtenerClima({
    latitude: 10.391,
    longitude: -75.479,
    forecastDays: 3,
  });

  assert.equal(segundo.status, 'available');
  assert.equal(segundo.cache.hit, true);
  assert.equal(cliente.llamadas.length, 1);
});

test('servicio: partial recorta el rango al horizonte de 16 dias', async () => {
  const { servicio, cliente } = crearServicio({ diasPayload: 16 });

  const data = await servicio.obtenerClima({
    latitude: 10.391,
    longitude: -75.479,
    startDate: '2026-06-01',
    endDate: '2026-06-20',
  });

  assert.equal(data.status, 'partial');
  assert.equal(data.effective.endDate, '2026-06-16');
  assert.equal(data.forecastAvailability.requestedEndDate, '2026-06-20');
  assert.ok(data.notice.includes('recorto'));
  assert.equal(data.daily.length, 16);
  assert.equal(cliente.llamadas[0].endDate, '2026-06-16');
});

test('servicio: reserva lejana devuelve unavailable sin llamar al proveedor', async () => {
  const { servicio, cliente } = crearServicio();

  const data = await servicio.obtenerClima({
    latitude: 10.391,
    longitude: -75.479,
    startDate: '2026-08-01',
    endDate: '2026-08-03',
  });

  assert.equal(data.status, 'unavailable');
  assert.equal(data.locations.length, 0);
  assert.equal(data.daily, null);
  assert.equal(data.forecastAvailability.recommendedCheckDate, '2026-07-17');
  assert.ok(data.notice.includes('fuera del horizonte'));
  assert.equal(cliente.llamadas.length, 0);
});

test('servicio: fallback con cache vencida dentro del stale', async () => {
  const reloj = crearReloj();
  const cache = new WeatherCache({
    ttlMs: 1000,
    staleMaxMs: 5000,
    ahora: () => reloj.ahora().getTime(),
  });
  const cliente = crearClienteFalso(WeatherError.red());

  const clave = construirClaveCache({
    latitudes: [10.391],
    longitudes: [-75.479],
    zonaHoraria: 'auto',
    fechaInicio: '2026-06-01',
    fechaFin: '2026-06-01',
    precision: 4,
  });

  cache.guardar(clave, {
    locations: [
      {
        latitude: 10.391,
        longitude: -75.479,
        timezone: 'auto',
        daily: [],
        resumen: {},
        avisos: [],
      },
    ],
    zonaHoraria: 'auto',
    generadoEn: AHORA_ISO,
  });

  reloj.avanzar(2000);

  const { servicio } = crearServicio({ reloj, cliente, cache });

  const data = await servicio.obtenerClima({
    latitude: 10.391,
    longitude: -75.479,
    forecastDays: 1,
  });

  assert.equal(data.status, 'fallback');
  assert.equal(data.cache.stale, true);
  assert.equal(data.error.code, 'RED');
  assert.equal(data.locations.length, 1);
  assert.ok(data.notice.includes('cache'));
});

test('servicio: unavailable sin cache cuando el proveedor falla', async () => {
  const { servicio } = crearServicio({
    cliente: crearClienteFalso(WeatherError.timeout()),
  });

  const data = await servicio.obtenerClima({
    latitude: 10.391,
    longitude: -75.479,
    forecastDays: 1,
  });

  assert.equal(data.status, 'unavailable');
  assert.equal(data.error.code, 'TIMEOUT');
  assert.equal(data.locations.length, 0);
  assert.equal(data.daily, null);
});

test('servicio: multiples coordenadas devuelven locations y daily null', async () => {
  const fechas = fechasDesde('2026-06-01', 1);
  const cliente = crearClienteFalso(
    crearPayload({
      latitudes: [10.391, 4.637],
      longitudes: [-75.479, -75.57],
      fechas,
    })
  );
  const { servicio } = crearServicio({ cliente });

  const data = await servicio.obtenerClima({
    latitude: '10.391,4.637',
    longitude: '-75.479,-75.570',
    forecastDays: 1,
  });

  assert.equal(data.status, 'available');
  assert.equal(data.locations.length, 2);
  assert.equal(data.daily, null);
});

test('servicio: refresh ignora la cache fresca', async () => {
  const { servicio, cliente } = crearServicio();

  await servicio.obtenerClima({
    latitude: 10.391,
    longitude: -75.479,
    forecastDays: 1,
  });

  const data = await servicio.obtenerClima({
    latitude: 10.391,
    longitude: -75.479,
    forecastDays: 1,
    refresh: true,
  });

  assert.equal(data.cache.hit, false);
  assert.equal(cliente.llamadas.length, 2);
});

test('servicio: zona horaria invalida del recurso cae al default configurado', async () => {
  const { servicio } = crearServicio({
    config: { zonaHorariaDefecto: 'America/Bogota' },
  });

  const data = await servicio.obtenerClima({
    latitude: 10.391,
    longitude: -75.479,
    forecastDays: 1,
    zonaHorariaRecurso: 'Zona/Invalida',
  });

  assert.equal(data.effective.timezone, 'America/Bogota');
  assert.equal(data.effective.timezoneSource, 'defecto');
});

test('servicio: zona horaria valida del recurso tiene prioridad sobre el default', async () => {
  const { servicio } = crearServicio({
    config: { zonaHorariaDefecto: 'auto' },
  });

  const data = await servicio.obtenerClima({
    latitude: 10.391,
    longitude: -75.479,
    forecastDays: 1,
    zonaHorariaRecurso: 'America/Bogota',
  });

  assert.equal(data.effective.timezone, 'America/Bogota');
  assert.equal(data.effective.timezoneSource, 'destino');
});
