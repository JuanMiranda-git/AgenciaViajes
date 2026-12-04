const test = require('node:test');
const assert = require('node:assert/strict');
const { once } = require('node:events');

process.env.NODE_ENV = 'test';

const fetchHttp = global.fetch.bind(globalThis);

const { crearPayload, crearRespuesta, fechasDesde } = require('./helpers');
const { OpenMeteoClient, WeatherService } = require('../services');
const WeatherController = require('../controllers/WeatherController');
const app = require('../../src/config/app');

let filasPaquete = [];
let filasItinerario = [];
let filasParadas = [];
let respuestaProveedor = null;

const dbFalso = {
  async ejecutarConsulta(sql) {
    if (sql.includes('FROM itinerarios')) {
      return filasItinerario;
    }

    if (sql.includes('FROM actividades_itinerario')) {
      return filasParadas;
    }

    if (sql.includes('FROM paquetes_turisticos')) {
      return filasPaquete;
    }

    return [];
  },
};

let fetchProveedor = async () => crearRespuesta(crearPayload());

global.fetch = (...args) => fetchProveedor(...args);

const cliente = new OpenMeteoClient({
  fetchImpl: (...args) => global.fetch(...args),
  sleep: async () => {},
  timeoutMs: 20,
  maxReintentos: 0,
});

const servicio = new WeatherService({
  cliente,
  database: dbFalso,
  ahora: () => new Date('2026-06-01T12:00:00Z'),
  config: {
    diasPronosticoDefecto: 2,
    diasPronosticoMax: 16,
    zonaHorariaDefecto: 'auto',
  },
});

WeatherController.establecerServicioClima(servicio);

let servidor;
let baseUrl;

test.before(async () => {
  servidor = app.listen(0);
  await once(servidor, 'listening');
  baseUrl = `http://127.0.0.1:${servidor.address().port}`;
});

test.after(async () => {
  await new Promise((resolve) => servidor.close(resolve));
  global.fetch = fetchHttp;
});

test.beforeEach(() => {
  servicio.cache.limpiar();
  filasPaquete = [];
  filasItinerario = [];
  filasParadas = [];
  respuestaProveedor = null;
  fetchProveedor = async () => crearRespuesta(crearPayload());
});

async function pedir(ruta) {
  const respuesta = await fetchHttp(`${baseUrl}${ruta}`);
  return {
    status: respuesta.status,
    cuerpo: await respuesta.json(),
  };
}

test('integracion: 400 por validacion incluye atribucion', async () => {
  const { status, cuerpo } = await pedir('/api/weather');

  assert.equal(status, 400);
  assert.equal(cuerpo.success, false);
  assert.equal(cuerpo.data.error.code, 'VALIDACION');
  assert.equal(cuerpo.data.attribution.provider, 'Open-Meteo');
});

test('integracion: 404 de paquete inexistente incluye atribucion', async () => {
  filasPaquete = [];

  const { status, cuerpo } = await pedir('/api/paquetes-turisticos/999/weather');

  assert.equal(status, 404);
  assert.equal(cuerpo.success, false);
  assert.equal(cuerpo.data.error.code, 'NO_ENCONTRADO');
  assert.equal(cuerpo.data.attribution.license, 'CC BY 4.0');
});

test('integracion: 200 available en /api/weather', async () => {
  const fechas = fechasDesde('2026-06-01', 2);
  fetchProveedor = async () => crearRespuesta(crearPayload({ fechas }));

  const { status, cuerpo } = await pedir(
    '/api/weather?latitude=10.391&longitude=-75.479&forecastDays=2&refresh=true'
  );

  assert.equal(status, 200);
  assert.equal(cuerpo.success, true);
  assert.equal(cuerpo.data.status, 'available');
  assert.equal(cuerpo.data.daily.length, 2);
  assert.equal(cuerpo.data.attribution.provider, 'Open-Meteo');
});

test('integracion: degradacion a 200 unavailable ante 500', async () => {
  fetchProveedor = async () => crearRespuesta({ error: true }, { status: 500 });

  const { status, cuerpo } = await pedir(
    '/api/weather?latitude=10.391&longitude=-75.479&forecastDays=2&refresh=true'
  );

  assert.equal(status, 200);
  assert.equal(cuerpo.success, true);
  assert.equal(cuerpo.data.status, 'unavailable');
  assert.equal(cuerpo.data.error.code, 'ERROR_UPSTREAM');
  assert.equal(cuerpo.data.attribution.provider, 'Open-Meteo');
});

test('integracion: degradacion a 200 ante 429', async () => {
  fetchProveedor = async () =>
    crearRespuesta({ error: true }, { status: 429, headers: { 'Retry-After': '0' } });

  const { status, cuerpo } = await pedir(
    '/api/weather?latitude=10.391&longitude=-75.479&forecastDays=2&refresh=true'
  );

  assert.equal(status, 200);
  assert.equal(cuerpo.data.status, 'unavailable');
  assert.equal(cuerpo.data.error.code, 'LIMITE_TASA');
});

test('integracion: degradacion a 200 ante timeout', async () => {
  fetchProveedor = (url, opciones) =>
    new Promise((resolve, reject) => {
      opciones.signal.addEventListener(
        'abort',
        () => {
          const error = new Error('abortado');
          error.name = 'AbortError';
          reject(error);
        },
        { once: true }
      );
    });

  const { status, cuerpo } = await pedir(
    '/api/weather?latitude=10.391&longitude=-75.479&forecastDays=2&refresh=true'
  );

  assert.equal(status, 200);
  assert.equal(cuerpo.data.status, 'unavailable');
  assert.equal(cuerpo.data.error.code, 'TIMEOUT');
});

test('integracion: degradacion a 200 ante error de red', async () => {
  fetchProveedor = async () => {
    throw new TypeError('fetch failed');
  };

  const { status, cuerpo } = await pedir(
    '/api/weather?latitude=10.391&longitude=-75.479&forecastDays=2&refresh=true'
  );

  assert.equal(status, 200);
  assert.equal(cuerpo.data.status, 'unavailable');
  assert.equal(cuerpo.data.error.code, 'RED');
});

test('integracion: clima de paquete con coordenadas del destino', async () => {
  filasPaquete = [
    {
      id_paquete: 1,
      nombre: 'Cartagena',
      fecha_inicio: '2027-01-10',
      fecha_fin: '2027-01-13',
      id_destino: 1,
      paquete_latitud: null,
      paquete_longitud: null,
      paquete_zona_horaria: null,
      destino_latitud: 10.391049,
      destino_longitud: -75.479426,
      destino_zona_horaria: 'America/Bogota',
    },
  ];
  const fechas = fechasDesde('2026-06-01', 2);
  fetchProveedor = async () => crearRespuesta(crearPayload({ fechas }));

  const { status, cuerpo } = await pedir(
    '/api/paquetes-turisticos/1/weather?forecastDays=2&refresh=true'
  );

  assert.equal(status, 200);
  assert.equal(cuerpo.success, true);
  assert.equal(cuerpo.data.status, 'available');
  assert.equal(cuerpo.data.effective.timezone, 'America/Bogota');
  assert.equal(cuerpo.data.locations.length, 1);
});

test('integracion: paquete sin coordenadas responde 400 DESTINO_SIN_COORDENADAS', async () => {
  filasPaquete = [
    {
      id_paquete: 2,
      nombre: 'Sin coordenadas',
      fecha_inicio: '2026-06-01',
      fecha_fin: '2026-06-02',
      id_destino: null,
      paquete_latitud: null,
      paquete_longitud: null,
      paquete_zona_horaria: null,
      destino_latitud: null,
      destino_longitud: null,
      destino_zona_horaria: null,
    },
  ];

  const { status, cuerpo } = await pedir('/api/paquetes-turisticos/2/weather');

  assert.equal(status, 400);
  assert.equal(cuerpo.success, false);
  assert.equal(cuerpo.data.error.code, 'DESTINO_SIN_COORDENADAS');
  assert.equal(cuerpo.data.attribution.provider, 'Open-Meteo');
});

test('integracion: clima de itinerario', async () => {
  filasItinerario = [
    {
      id_itinerario: 1,
      nombre: 'Itinerario',
      fecha_inicio: '2027-01-10',
      fecha_fin: '2027-01-13',
      paquete_fecha_inicio: '2027-01-10',
      paquete_fecha_fin: '2027-01-13',
      paquete_latitud: 10.391049,
      paquete_longitud: -75.479426,
      paquete_zona_horaria: 'America/Bogota',
      destino_latitud: null,
      destino_longitud: null,
      destino_zona_horaria: null,
    },
  ];
  filasParadas = [];
  const fechas = fechasDesde('2026-06-01', 2);
  fetchProveedor = async () => crearRespuesta(crearPayload({ fechas }));

  const { status, cuerpo } = await pedir(
    '/api/itinerarios/1/weather?forecastDays=2&refresh=true'
  );

  assert.equal(status, 200);
  assert.equal(cuerpo.success, true);
  assert.equal(cuerpo.data.status, 'available');
  assert.equal(cuerpo.data.attribution.provider, 'Open-Meteo');
});
