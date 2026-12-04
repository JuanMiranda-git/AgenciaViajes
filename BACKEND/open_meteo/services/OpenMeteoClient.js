/**
 * open_meteo/services/OpenMeteoClient.js
 * ---------------------------------------------------------------------
 * Cliente HTTP del proveedor Open-Meteo.
 *
 * - Usa el fetch nativo de Node (no agrega axios ni node-fetch).
 * - Timeout con AbortController.
 * - Reintentos con backoff exponencial y respeto de Retry-After.
 * - Traduce respuestas HTTP a WeatherError con codigos estables.
 */

const WeatherError = require('./WeatherError');
const { normalizarListasCoordenadas } = require('../utils/coordenadas');
const { crearConfig } = require('../utils/entorno');

const VARIABLES_DIARIAS = Object.freeze([
  'temperature_2m_max',
  'temperature_2m_min',
  'precipitation_probability_max',
  'precipitation_sum',
  'wind_speed_10m_max',
  'weather_code',
]);

function leerCabecera(headers, nombre) {
  if (!headers) {
    return null;
  }

  if (typeof headers.get === 'function') {
    return headers.get(nombre);
  }

  return headers[nombre] ?? headers[nombre.toLowerCase()] ?? null;
}

/** Convierte Retry-After (segundos o fecha HTTP) a milisegundos. */
function parsearRetryAfter(valor) {
  if (valor === null || valor === undefined || String(valor).trim() === '') {
    return null;
  }

  const texto = String(valor).trim();

  if (/^\d+$/.test(texto)) {
    return Number(texto) * 1000;
  }

  const fecha = Date.parse(texto);
  if (Number.isNaN(fecha)) {
    return null;
  }

  return Math.max(0, fecha - Date.now());
}

class OpenMeteoClient {
  #baseUrl;
  #timeoutMs;
  #maxReintentos;
  #retryDelayMs;
  #maxRetryWaitMs;
  #diasPronosticoDefecto;
  #fetchImpl;
  #sleep;

  constructor(opciones = {}) {
    const config = { ...crearConfig(), ...opciones };

    this.#baseUrl = config.baseUrl;
    this.#timeoutMs = config.timeoutMs;
    this.#maxReintentos = config.maxReintentos;
    this.#retryDelayMs = config.retryDelayMs;
    this.#maxRetryWaitMs = config.maxRetryWaitMs;
    this.#diasPronosticoDefecto = config.diasPronosticoDefecto;
    this.#fetchImpl = opciones.fetchImpl || globalThis.fetch;
    this.#sleep = opciones.sleep || ((ms) => new Promise((resolve) => setTimeout(resolve, ms)));

    if (typeof this.#fetchImpl !== 'function') {
      throw new WeatherError('No hay una implementacion de fetch disponible.', {
        codigo: 'ERROR_INTERNO',
        estadoHttp: 500,
      });
    }
  }

  get baseUrl() {
    return this.#baseUrl;
  }

  get variablesDiarias() {
    return [...VARIABLES_DIARIAS];
  }

  /**
   * Construye la URL de /v1/forecast.
   *
   * Acepta una o varias coordenadas:
   *   latitude=10.391
   *   latitude=10.391,4.637&longitude=-75.479,-75.570
   */
  construirUrl(params = {}) {
    const latitudes = params.latitudes ?? params.latitude;
    const longitudes = params.longitudes ?? params.longitude;

    const { latitudes: lats, longitudes: lons } = normalizarListasCoordenadas(
      latitudes,
      longitudes,
      { maxUbicaciones: params.maxUbicaciones ?? 20 }
    );

    const url = new URL(this.#baseUrl);
    url.searchParams.set('latitude', lats.join(','));
    url.searchParams.set('longitude', lons.join(','));
    url.searchParams.set('daily', VARIABLES_DIARIAS.join(','));
    url.searchParams.set('timezone', params.timezone || 'auto');
    url.searchParams.set('temperature_unit', 'celsius');
    url.searchParams.set('wind_speed_unit', 'kmh');
    url.searchParams.set('precipitation_unit', 'mm');

    if (params.startDate && params.endDate) {
      url.searchParams.set('start_date', params.startDate);
      url.searchParams.set('end_date', params.endDate);
    } else if (params.forecastDays !== undefined && params.forecastDays !== null) {
      url.searchParams.set('forecast_days', String(params.forecastDays));
    } else {
      url.searchParams.set('forecast_days', String(this.#diasPronosticoDefecto));
    }

    return url.toString();
  }

  /**
   * Ejecuta la solicitud con reintentos.
   * @returns {Promise<object|object[]>} payload crudo de Open-Meteo.
   */
  async obtenerPronostico(params = {}) {
    const url = this.construirUrl(params);
    let ultimoError = null;

    for (let intento = 0; intento <= this.#maxReintentos; intento += 1) {
      try {
        return await this.#ejecutar(url);
      } catch (error) {
        ultimoError = error;

        const esErrorClima = error instanceof WeatherError;
        const puedeReintentar = esErrorClima && error.reintentable;

        if (!puedeReintentar || intento >= this.#maxReintentos) {
          throw error;
        }

        const esperaMs = this.#calcularEspera(error, intento);
        await this.#sleep(esperaMs);
      }
    }

    throw ultimoError;
  }

  // ------------------------------------------------------------------
  // Internos
  // ------------------------------------------------------------------

  async #ejecutar(url) {
    const controlador = new AbortController();
    const temporizador = setTimeout(() => controlador.abort(), this.#timeoutMs);

    try {
      const respuesta = await this.#fetchImpl(url, {
        method: 'GET',
        signal: controlador.signal,
        headers: { Accept: 'application/json' },
      });

      if (respuesta.status === 429) {
        const retryAfterMs = parsearRetryAfter(leerCabecera(respuesta.headers, 'retry-after'));
        throw WeatherError.limiteTasa(
          'Open-Meteo limito la tasa de solicitudes. Intenta mas tarde.',
          retryAfterMs
        );
      }

      if (respuesta.status >= 500) {
        throw WeatherError.errorUpstream(
          `Open-Meteo devolvio el estado HTTP ${respuesta.status}.`,
          respuesta.status
        );
      }

      if (respuesta.status >= 400) {
        throw WeatherError.solicitudRechazada(
          `Open-Meteo rechazo la solicitud con el estado HTTP ${respuesta.status}.`,
          respuesta.status
        );
      }

      let texto;
      try {
        texto = await respuesta.text();
      } catch {
        throw WeatherError.respuestaInvalida(
          'No fue posible leer el cuerpo de la respuesta de Open-Meteo.'
        );
      }

      if (typeof texto !== 'string' || texto.trim() === '') {
        throw WeatherError.respuestaInvalida('Open-Meteo devolvio una respuesta vacia.');
      }

      let cuerpo;
      try {
        cuerpo = JSON.parse(texto);
      } catch {
        throw WeatherError.respuestaInvalida('Open-Meteo devolvio un JSON invalido.');
      }

      if (cuerpo && !Array.isArray(cuerpo) && cuerpo.error === true) {
        throw WeatherError.solicitudRechazada(
          cuerpo.reason || 'Open-Meteo rechazo la solicitud.'
        );
      }

      if (Array.isArray(cuerpo) && cuerpo.length === 0) {
        throw WeatherError.respuestaInvalida('Open-Meteo devolvio una lista vacia de resultados.');
      }

      return cuerpo;
    } catch (error) {
      if (error instanceof WeatherError) {
        throw error;
      }

      if (
        error &&
        (error.name === 'AbortError' ||
          error.code === 'ABORT_ERR' ||
          error.name === 'TimeoutError')
      ) {
        throw WeatherError.timeout();
      }

      throw WeatherError.red(
        `No fue posible conectarse con Open-Meteo: ${error && error.message ? error.message : 'error de red'}.`
      );
    } finally {
      clearTimeout(temporizador);
    }
  }

  #calcularEspera(error, intento) {
    if (error.codigo === 'LIMITE_TASA' && error.retryAfterMs !== null) {
      return Math.min(Math.max(error.retryAfterMs, 0), this.#maxRetryWaitMs);
    }

    const backoff = this.#retryDelayMs * 2 ** intento;
    return Math.min(backoff, this.#maxRetryWaitMs);
  }
}

module.exports = OpenMeteoClient;
module.exports.VARIABLES_DIARIAS = VARIABLES_DIARIAS;
module.exports.parsearRetryAfter = parsearRetryAfter;
