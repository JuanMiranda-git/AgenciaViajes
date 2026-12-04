const test = require('node:test');
const assert = require('node:assert/strict');

const WeatherCache = require('../services/WeatherCache');
const { construirClaveCache } = require('../utils/coordenadas');

function crearReloj(inicial = 1000000) {
  let actual = inicial;
  return {
    ahora: () => actual,
    avanzar: (ms) => {
      actual += ms;
      return actual;
    },
  };
}

test('cache: miss y hit', () => {
  const reloj = crearReloj();
  const cache = new WeatherCache({ ttlMs: 1000, ahora: reloj.ahora });

  assert.equal(cache.obtener('clave'), null);

  cache.guardar('clave', { valor: 42 });
  assert.deepEqual(cache.obtener('clave'), { valor: 42 });
  assert.equal(cache.tamano, 1);
});

test('cache: TTL y recuperacion de entrada vencida', () => {
  const reloj = crearReloj();
  const cache = new WeatherCache({ ttlMs: 1000, staleMaxMs: 5000, ahora: reloj.ahora });

  cache.guardar('clave', 'datos');

  reloj.avanzar(1000);
  assert.equal(cache.obtener('clave'), 'datos');

  reloj.avanzar(1);
  assert.equal(cache.obtener('clave'), null);
  assert.equal(cache.obtenerExpirado('clave'), 'datos');

  const entrada = cache.obtenerEntrada('clave');
  assert.equal(entrada.vencida, true);
  assert.equal(entrada.valor, 'datos');
});

test('cache: pasado el stale maximo no se sirve como fallback', () => {
  const reloj = crearReloj();
  const cache = new WeatherCache({ ttlMs: 1000, staleMaxMs: 5000, ahora: reloj.ahora });

  cache.guardar('clave', 'datos');
  reloj.avanzar(1000 + 5000 + 1);

  assert.equal(cache.obtener('clave'), null);
  assert.equal(cache.obtenerExpirado('clave'), null);
});

test('cache: la precision de coordenadas estabiliza la clave', () => {
  const base = {
    zonaHoraria: 'America/Bogota',
    fechaInicio: '2026-06-01',
    fechaFin: '2026-06-03',
  };

  const clave4a = construirClaveCache({
    ...base,
    latitudes: [10.391041],
    longitudes: [-75.479426],
    precision: 4,
  });
  const clave4b = construirClaveCache({
    ...base,
    latitudes: [10.391039],
    longitudes: [-75.479424],
    precision: 4,
  });
  const clave6 = construirClaveCache({
    ...base,
    latitudes: [10.391041],
    longitudes: [-75.479426],
    precision: 6,
  });

  assert.equal(clave4a, clave4b);
  assert.notEqual(clave4a, clave6);
  assert.ok(clave4a.startsWith('weather|v1|'));
});

test('cache: eviccion cuando se supera el maximo de entradas', () => {
  const cache = new WeatherCache({ maxEntries: 2, ahora: () => 1000 });

  cache.guardar('a', 1);
  cache.guardar('b', 2);
  cache.guardar('c', 3);

  assert.equal(cache.tamano, 2);
  assert.equal(cache.obtener('a'), null);
  assert.equal(cache.obtener('b'), 2);
  assert.equal(cache.obtener('c'), 3);
});

test('cache: eliminar y limpiar', () => {
  const cache = new WeatherCache({ ahora: () => 1000 });

  cache.guardar('a', 1);
  cache.guardar('b', 2);

  assert.equal(cache.eliminar('a'), true);
  assert.equal(cache.eliminar('a'), false);
  assert.equal(cache.obtener('a'), null);

  cache.limpiar();
  assert.equal(cache.tamano, 0);
  assert.equal(cache.obtener('b'), null);
});
