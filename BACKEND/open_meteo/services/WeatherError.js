/**
 * open_meteo/services/WeatherError.js
 * ---------------------------------------------------------------------
 * Error tipado del modulo de clima.
 *
 * A diferencia de un Error nativo, este objeto sabe:
 *   - que codigo interno reportar (VALIDACION, RED, TIMEOUT, ...),
 *   - que estado HTTP informativo asociarle,
 *   - si la operacion se puede reintentar,
 *   - cuanto esperar antes del siguiente intento (Retry-After).
 *
 * El servicio de clima NO propaga estos errores al cliente como 5xx:
 * los transforma en respuestas 200 con data.status = fallback/unavailable.
 * El controlador solo usa httpStatus para errores de validacion (400) y
 * recurso inexistente (404).
 */

class WeatherError extends Error {
  #codigo;
  #estadoHttp;
  #reintentable;
  #esperaReintentoMs;
  #detalles;

  constructor(mensaje, opciones = {}) {
    super(mensaje);

    const {
      codigo = 'ERROR_INTERNO',
      estadoHttp = 500,
      reintentable = false,
      esperaReintentoMs = null,
      detalles = [],
    } = opciones;

    this.name = 'WeatherError';
    this.#codigo = codigo;
    this.#estadoHttp = estadoHttp;
    this.#reintentable = reintentable;
    this.#esperaReintentoMs = esperaReintentoMs;
    this.#detalles = Array.isArray(detalles) ? detalles : [];

    Error.captureStackTrace(this, this.constructor);
  }

  get codigo() {
    return this.#codigo;
  }

  // Alias en ingles para cumplir el contrato documentado del modulo.
  get code() {
    return this.#codigo;
  }

  get estadoHttp() {
    return this.#estadoHttp;
  }

  get httpStatus() {
    return this.#estadoHttp;
  }

  get reintentable() {
    return this.#reintentable;
  }

  get retriable() {
    return this.#reintentable;
  }

  get esperaReintentoMs() {
    return this.#esperaReintentoMs;
  }

  get retryAfterMs() {
    return this.#esperaReintentoMs;
  }

  get detalles() {
    return [...this.#detalles];
  }

  get details() {
    return [...this.#detalles];
  }

  aJSON() {
    const cuerpo = {
      code: this.#codigo,
      message: this.message,
      httpStatus: this.#estadoHttp,
    };

    if (this.#detalles.length > 0) {
      cuerpo.detalles = this.detalles;
    }

    return cuerpo;
  }

  // ------------------------------------------------------------------
  // Fabricas para los casos que usa el modulo.
  // ------------------------------------------------------------------

  static validacion(mensaje, detalles = []) {
    return new WeatherError(mensaje, {
      codigo: 'VALIDACION',
      estadoHttp: 400,
      reintentable: false,
      detalles,
    });
  }

  static noEncontrado(mensaje) {
    return new WeatherError(mensaje, {
      codigo: 'NO_ENCONTRADO',
      estadoHttp: 404,
      reintentable: false,
    });
  }

  static destinoSinCoordenadas(mensaje = 'El destino no tiene coordenadas validas configuradas.') {
    return new WeatherError(mensaje, {
      codigo: 'DESTINO_SIN_COORDENADAS',
      estadoHttp: 400,
      reintentable: false,
    });
  }

  static limiteTasa(mensaje = 'Open-Meteo limito la tasa de solicitudes.', esperaReintentoMs = null) {
    return new WeatherError(mensaje, {
      codigo: 'LIMITE_TASA',
      estadoHttp: 429,
      reintentable: true,
      esperaReintentoMs,
    });
  }

  static errorUpstream(mensaje = 'Open-Meteo devolvio un error interno.', estadoHttp = 502) {
    return new WeatherError(mensaje, {
      codigo: 'ERROR_UPSTREAM',
      estadoHttp,
      reintentable: true,
    });
  }

  static solicitudRechazada(mensaje = 'Open-Meteo rechazo la solicitud.', estadoHttp = 422) {
    return new WeatherError(mensaje, {
      codigo: 'SOLICITUD_RECHAZADA',
      estadoHttp,
      reintentable: false,
    });
  }

  static timeout(mensaje = 'Open-Meteo no respondio dentro del tiempo configurado.') {
    return new WeatherError(mensaje, {
      codigo: 'TIMEOUT',
      estadoHttp: 504,
      reintentable: true,
    });
  }

  static red(mensaje = 'No fue posible conectarse con Open-Meteo.') {
    return new WeatherError(mensaje, {
      codigo: 'RED',
      estadoHttp: 503,
      reintentable: true,
    });
  }

  static respuestaInvalida(mensaje = 'Open-Meteo devolvio una respuesta invalida.') {
    return new WeatherError(mensaje, {
      codigo: 'RESPUESTA_INVALIDA',
      estadoHttp: 502,
      reintentable: false,
    });
  }

  static interno(mensaje = 'Ocurrio un error interno al consultar el clima.') {
    return new WeatherError(mensaje, {
      codigo: 'ERROR_INTERNO',
      estadoHttp: 500,
      reintentable: false,
    });
  }
}

module.exports = WeatherError;
