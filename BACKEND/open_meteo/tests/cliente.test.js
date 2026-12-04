const test = require('node:test');
const assert = require('node:assert/strict');

const OpenMeteoClient = require('../services/OpenMeteoClient');
const { crearRespuesta, crearPayload } = require('./helpers');

function crearFetch(respuestas) {
  const llamadas = [];
  let indice = 0;

  const fetchFalso = async (url, opciones) => {
    llamadas.push({ url, opciones });
    const respuesta = respuestas[Math.min(indice, respuestas.length - 1)];
    indice += 1;

    if (respuesta instanceof Error) {
      throw respuesta;
    }

    return respuesta;
  };

  return { fetchFalso, llamadas };
}

function crearCliente(fetchFalso, overrides = {}) {
  const esperas = [];
  const cliente = new OpenMeteoClient({
    fetchImpl: fetchFalso,
    sleep: async (ms) => {
      esperas.push(ms);
    },
    timeoutMs: 20,
    maxReintentos: 2,
    retryDelayMs: 250,
    maxRetryWaitMs: 5000,
    ...overrides,
  });

  return { cliente, esperas };
}

async function esperarError(promesa, codigo) {
  await assert.rejects(promesa, (error) => {
    assert.equal(error.code, codigo);
    return true;
  });
}

test('cliente: construye la URL con una coordenada, variables y unidades', () => {
  const { cliente } = crearCliente(async () => crearRespuesta({}));
  const url = new URL(
    cliente.construirUrl({
      latitude: 10.391,
      longitude: -75.479,
      timezone: 'America/Bogota',
      forecastDays: 3,
    })
  );

  assert.equal(url.origin + url.pathname, 'https://api.open-meteo.com/v1/forecast');
  assert.equal(url.searchParams.get('latitude'), '10.391');
  assert.equal(url.searchParams.get('longitude'), '-75.479');
  assert.equal(url.searchParams.get('timezone'), 'America/Bogota');
  assert.equal(url.searchParams.get('forecast_days'), '3');
  assert.equal(url.searchParams.get('temperature_unit'), 'celsius');
  assert.equal(url.searchParams.get('wind_speed_unit'), 'kmh');
  assert.equal(url.searchParams.get('precipitation_unit'), 'mm');
  assert.equal(
    url.searchParams.get('daily'),
    'temperature_2m_max,temperature_2m_min,precipitation_probability_max,precipitation_sum,wind_speed_10m_max,weather_code'
  );
  assert.equal(url.searchParams.get('start_date'), null);
});

test('cliente: construye la URL con varias coordenadas y rango de fechas', () => {
  const { cliente } = crearCliente(async () => crearRespuesta({}));
  const url = new URL(
    cliente.construirUrl({
      latitude: '10.391,4.637',
      longitude: '-75.479,-75.570',
      startDate: '2026-06-01',
      endDate: '2026-06-03',
    })
  );

  assert.equal(url.searchParams.get('latitude'), '10.391,4.637');
  assert.equal(url.searchParams.get('longitude'), '-75.479,-75.57');
  assert.equal(url.searchParams.get('start_date'), '2026-06-01');
  assert.equal(url.searchParams.get('end_date'), '2026-06-03');
  assert.equal(url.searchParams.get('forecast_days'), null);
});

test('cliente: reintenta errores 5xx con backoff exponencial', async () => {
  const payload = crearPayload();
  const { fetchFalso, llamadas } = crearFetch([
    crearRespuesta({ error: true }, { status: 500 }),
    crearRespuesta(payload),
  ]);
  const { cliente, esperas } = crearCliente(fetchFalso);

  const resultado = await cliente.obtenerPronostico({
    latitude: 10.391,
    longitude: -75.479,
    forecastDays: 1,
  });

  assert.deepEqual(resultado, payload);
  assert.equal(llamadas.length, 2);
  assert.deepEqual(esperas, [250]);
});

test('cliente: respeta Retry-After en 429', async () => {
  const payload = crearPayload();
  const { fetchFalso, llamadas } = crearFetch([
    crearRespuesta({ error: true }, { status: 429, headers: { 'Retry-After': '1' } }),
    crearRespuesta(payload),
  ]);
  const { cliente, esperas } = crearCliente(fetchFalso);

  const resultado = await cliente.obtenerPronostico({
    latitude: 10.391,
    longitude: -75.479,
    forecastDays: 1,
  });

  assert.deepEqual(resultado, payload);
  assert.equal(llamadas.length, 2);
  assert.deepEqual(esperas, [1000]);
});

test('cliente: agota los reintentos y conserva el ultimo error', async () => {
  const { fetchFalso, llamadas } = crearFetch([
    crearRespuesta({ error: true }, { status: 500 }),
  ]);
  const { cliente } = crearCliente(fetchFalso);

  await esperarError(
    cliente.obtenerPronostico({
      latitude: 10.391,
      longitude: -75.479,
      forecastDays: 1,
    }),
    'ERROR_UPSTREAM'
  );

  assert.equal(llamadas.length, 3);
});

test('cliente: los 4xx no se reintentan', async () => {
  const { fetchFalso, llamadas } = crearFetch([
    crearRespuesta({ error: true }, { status: 400 }),
  ]);
  const { cliente } = crearCliente(fetchFalso);

  await esperarError(
    cliente.obtenerPronostico({
      latitude: 10.391,
      longitude: -75.479,
      forecastDays: 1,
    }),
    'SOLICITUD_RECHAZADA'
  );

  assert.equal(llamadas.length, 1);
});

test('cliente: AbortController produce TIMEOUT', async () => {
  const fetchFalso = (url, opciones) =>
    new Promise((resolve, reject) => {
      const rechazar = () => {
        const error = new Error('abortado');
        error.name = 'AbortError';
        reject(error);
      };

      if (opciones.signal.aborted) {
        rechazar();
        return;
      }

      opciones.signal.addEventListener('abort', rechazar, { once: true });
    });

  const { cliente } = crearCliente(fetchFalso, { maxReintentos: 0, timeoutMs: 10 });

  await esperarError(
    cliente.obtenerPronostico({
      latitude: 10.391,
      longitude: -75.479,
      forecastDays: 1,
    }),
    'TIMEOUT'
  );
});

test('cliente: error de red produce RED', async () => {
  const { fetchFalso } = crearFetch([new TypeError('fetch failed')]);
  const { cliente } = crearCliente(fetchFalso, { maxReintentos: 0 });

  await esperarError(
    cliente.obtenerPronostico({
      latitude: 10.391,
      longitude: -75.479,
      forecastDays: 1,
    }),
    'RED'
  );
});

test('cliente: JSON invalido produce RESPUESTA_INVALIDA', async () => {
  const { fetchFalso } = crearFetch([crearRespuesta('esto no es json')]);
  const { cliente } = crearCliente(fetchFalso, { maxReintentos: 0 });

  await esperarError(
    cliente.obtenerPronostico({
      latitude: 10.391,
      longitude: -75.479,
      forecastDays: 1,
    }),
    'RESPUESTA_INVALIDA'
  );
});

test('cliente: cuerpo vacio produce RESPUESTA_INVALIDA', async () => {
  const { fetchFalso } = crearFetch([crearRespuesta('')]);
  const { cliente } = crearCliente(fetchFalso, { maxReintentos: 0 });

  await esperarError(
    cliente.obtenerPronostico({
      latitude: 10.391,
      longitude: -75.479,
      forecastDays: 1,
    }),
    'RESPUESTA_INVALIDA'
  );
});

test('cliente: error:true con HTTP 200 produce SOLICITUD_RECHAZADA', async () => {
  const { fetchFalso } = crearFetch([
    crearRespuesta({ error: true, reason: 'Parametro invalido' }),
  ]);
  const { cliente } = crearCliente(fetchFalso, { maxReintentos: 0 });

  await esperarError(
    cliente.obtenerPronostico({
      latitude: 10.391,
      longitude: -75.479,
      forecastDays: 1,
    }),
    'SOLICITUD_RECHAZADA'
  );
});

test('cliente: parsea Retry-After en segundos y fecha HTTP', () => {
  assert.equal(OpenMeteoClient.parsearRetryAfter('2'), 2000);
  assert.equal(OpenMeteoClient.parsearRetryAfter(''), null);
  assert.equal(OpenMeteoClient.parsearRetryAfter('no-es-fecha'), null);

  const futuro = new Date(Date.now() + 3000).toUTCString();
  const milisegundos = OpenMeteoClient.parsearRetryAfter(futuro);
  assert.ok(milisegundos >= 0 && milisegundos <= 3000);
});
