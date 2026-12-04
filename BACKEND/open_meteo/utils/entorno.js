/**
 * open_meteo/utils/entorno.js
 * ---------------------------------------------------------------------
 * Configuracion del modulo de clima.
 *
 * Se mantiene separada de src/config/env.js para no mezclar las
 * variables obligatorias de la base de datos con las del proveedor.
 * dotenv es idempotente: si la aplicacion ya cargo el .env, volver a
 * llamarlo no tiene efectos adversos.
 */

const path = require('path');

require('dotenv').config({
  path: path.resolve(__dirname, '../../.env'),
});

function leerEntero(nombre, defecto) {
  const valor = Number(process.env[nombre]);
  return Number.isInteger(valor) ? valor : defecto;
}

function leerTexto(nombre, defecto) {
  const valor = process.env[nombre];
  return typeof valor === 'string' && valor.trim() !== '' ? valor.trim() : defecto;
}

function acotar(valor, minimo, maximo) {
  return Math.min(Math.max(valor, minimo), maximo);
}

/**
 * Construye una configuracion nueva. Los tests pueden pasar overrides
 * sin tocar process.env ni el objeto compartido.
 */
function crearConfig(overrides = {}) {
  const diasPronosticoMax = acotar(
    leerEntero('WEATHER_MAX_FORECAST_DAYS', 16),
    1,
    16
  );

  const diasPronosticoDefecto = acotar(
    leerEntero('WEATHER_DEFAULT_FORECAST_DAYS', 7),
    1,
    diasPronosticoMax
  );

  const base = {
    baseUrl: leerTexto('OPEN_METEO_BASE_URL', 'https://api.open-meteo.com/v1/forecast'),
    timeoutMs: acotar(leerEntero('OPEN_METEO_TIMEOUT_MS', 5000), 1, 120000),
    maxReintentos: acotar(leerEntero('OPEN_METEO_MAX_RETRIES', 2), 0, 10),
    retryDelayMs: acotar(leerEntero('OPEN_METEO_RETRY_DELAY_MS', 250), 0, 60000),
    maxRetryWaitMs: acotar(leerEntero('OPEN_METEO_MAX_RETRY_WAIT_MS', 5000), 0, 120000),
    cacheTtlMs: acotar(leerEntero('WEATHER_CACHE_TTL_MS', 7200000), 0, 86400000),
    staleMaxMs: acotar(leerEntero('WEATHER_STALE_MAX_MS', 21600000), 0, 604800000),
    cacheMaxEntries: acotar(leerEntero('WEATHER_CACHE_MAX_ENTRIES', 500), 1, 100000),
    precisionCoordenadas: acotar(
      leerEntero('WEATHER_CACHE_COORDINATE_PRECISION', 4),
      0,
      8
    ),
    zonaHorariaDefecto: leerTexto('WEATHER_DEFAULT_TIMEZONE', 'auto'),
    diasPronosticoDefecto,
    diasPronosticoMax,
    maxUbicaciones: acotar(leerEntero('WEATHER_MAX_LOCATIONS', 20), 1, 100),
  };

  return { ...base, ...overrides };
}

const CONFIG = Object.freeze(crearConfig());

module.exports = {
  CONFIG,
  crearConfig,
};
