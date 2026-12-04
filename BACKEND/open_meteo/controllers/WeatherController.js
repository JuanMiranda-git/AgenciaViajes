/**
 * open_meteo/controllers/WeatherController.js
 * ---------------------------------------------------------------------
 * Controlador HTTP del modulo de clima.
 *
 * Contrato:
 *   - Exito: 200 { success: true, message, data }
 *   - Validacion: 400 { success: false, message, data: { error, attribution } }
 *   - No encontrado: 404 (mismo sobre)
 *   - Error inesperado: 500 (mismo sobre)
 *
 * La atribucion CC BY 4.0 se incluye en TODAS las respuestas.
 */

const {
  WeatherService,
  WeatherError,
  obtenerAtribucion,
} = require('../services');

let servicioActual = new WeatherService();

function establecerServicioClima(servicio) {
  servicioActual = servicio;
  return servicioActual;
}

function restablecerServicioClima() {
  servicioActual = new WeatherService();
  return servicioActual;
}

function obtenerServicioClima() {
  return servicioActual;
}

function parsearBooleano(valor) {
  if (valor === true) {
    return true;
  }

  if (typeof valor !== 'string') {
    return false;
  }

  return ['true', '1', 'si', 'sí', 'yes'].includes(valor.trim().toLowerCase());
}

function extraerOpciones(query = {}) {
  return {
    latitude: query.latitude,
    longitude: query.longitude,
    timezone: query.timezone,
    startDate: query.startDate,
    endDate: query.endDate,
    forecastDays: query.forecastDays,
    refresh: parsearBooleano(query.refresh),
  };
}

function responderError(res, error) {
  const esErrorClima = error instanceof WeatherError;
  const httpStatus = esErrorClima ? error.httpStatus : 500;
  const code = esErrorClima ? error.code : 'ERROR_INTERNO';
  const message = esErrorClima
    ? error.message
    : 'Ocurrio un error inesperado al consultar el clima.';

  const errorDto = { code, message, httpStatus };

  if (esErrorClima && error.detalles.length > 0) {
    errorDto.detalles = error.detalles;
  }

  if (!esErrorClima) {
    console.error('Error no controlado en el modulo de clima:', error);
  }

  return res.status(httpStatus).json({
    success: false,
    message,
    data: {
      error: errorDto,
      attribution: obtenerAtribucion(),
    },
  });
}

function responderExito(res, data) {
  return res.status(200).json({
    success: true,
    message: data.notice,
    data,
  });
}

const obtenerClima = async (req, res) => {
  try {
    const data = await servicioActual.obtenerClima(extraerOpciones(req.query));
    return responderExito(res, data);
  } catch (error) {
    return responderError(res, error);
  }
};

const obtenerClimaPaquete = async (req, res) => {
  try {
    const data = await servicioActual.obtenerClimaPaquete(
      req.params.id,
      extraerOpciones(req.query)
    );
    return responderExito(res, data);
  } catch (error) {
    return responderError(res, error);
  }
};

const obtenerClimaItinerario = async (req, res) => {
  try {
    const data = await servicioActual.obtenerClimaItinerario(
      req.params.id,
      extraerOpciones(req.query)
    );
    return responderExito(res, data);
  } catch (error) {
    return responderError(res, error);
  }
};

module.exports = {
  obtenerClima,
  obtenerClimaPaquete,
  obtenerClimaItinerario,
  establecerServicioClima,
  restablecerServicioClima,
  obtenerServicioClima,
  responderError,
  responderExito,
  parsearBooleano,
};
