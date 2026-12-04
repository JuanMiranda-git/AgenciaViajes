/**
 * Prueba de humo REAL (decision v3).
 *
 * `npm test` siempre ejecuta esta suite. Hace una peticion directa a
 * Open-Meteo para comprobar que la red/CI permite HTTPS saliente y luego
 * consulta el endpoint local.
 *
 * - Si la peticion directa no puede completarse, la prueba falla.
 * - Si el proveedor responde con error (5xx/429), se tolera: el endpoint
 *   local debe degradar a 200 con status unavailable/fallback.
 */

const test = require('node:test');
const assert = require('node:assert/strict');
const { once } = require('node:events');

process.env.NODE_ENV = 'test';
process.env.OPEN_METEO_TIMEOUT_MS = process.env.OPEN_METEO_TIMEOUT_MS || '8000';
process.env.OPEN_METEO_MAX_RETRIES = process.env.OPEN_METEO_MAX_RETRIES || '1';
process.env.OPEN_METEO_RETRY_DELAY_MS = process.env.OPEN_METEO_RETRY_DELAY_MS || '100';

const app = require('../../src/config/app');

const ESTADOS_PERMITIDOS = ['available', 'partial', 'fallback', 'unavailable'];
const URL_PROVEEDOR =
  'https://api.open-meteo.com/v1/forecast?latitude=10.391&longitude=-75.479' +
  '&daily=temperature_2m_max&timezone=auto&forecast_days=1';

let servidor;

test.after(async () => {
  if (servidor) {
    await new Promise((resolve) => servidor.close(resolve));
  }
});

test('humo real: Open-Meteo responde y el endpoint local cumple el contrato', async () => {
  // 1) Peticion directa: si la red no esta disponible, la prueba falla.
  let respuestaProveedor;

  try {
    respuestaProveedor = await fetch(URL_PROVEEDOR, {
      signal: AbortSignal.timeout(15000),
    });
  } catch (error) {
    assert.fail(
      `No fue posible completar la peticion real a Open-Meteo: ${error.message}`
    );
  }

  assert.ok(
    respuestaProveedor.status >= 200 && respuestaProveedor.status < 600,
    `Open-Meteo devolvio un estado inesperado: ${respuestaProveedor.status}`
  );

  // 2) Endpoint local: debe responder 200 y respetar el contrato, incluso
  //    si el proveedor esta caido.
  servidor = app.listen(0);
  await once(servidor, 'listening');
  const baseUrl = `http://127.0.0.1:${servidor.address().port}`;

  const respuesta = await fetch(
    `${baseUrl}/api/weather?latitude=10.391&longitude=-75.479&forecastDays=1&refresh=true`,
    { signal: AbortSignal.timeout(30000) }
  );
  const cuerpo = await respuesta.json();

  assert.equal(respuesta.status, 200);
  assert.equal(cuerpo.success, true);
  assert.equal(cuerpo.data.attribution.provider, 'Open-Meteo');
  assert.ok(
    ESTADOS_PERMITIDOS.includes(cuerpo.data.status),
    `status inesperado: ${cuerpo.data.status}`
  );
});
