/**
 * open_meteo/services/index.js
 * ---------------------------------------------------------------------
 * Export publico del modulo de clima. El resto de la aplicacion debe
 * importar desde aqui, no desde los archivos internos.
 */

const OpenMeteoClient = require('./OpenMeteoClient');
const WeatherService = require('./WeatherService');
const WeatherCache = require('./WeatherCache');
const WeatherError = require('./WeatherError');
const WeatherNormalizer = require('./WeatherNormalizer');
const DestinosService = require('./DestinosService');
const { ATRIBUCION, obtenerAtribucion } = require('../utils/atribucion');

/**
 * Fabrica para produccion y para pruebas.
 * @param {object} opciones
 * @returns {WeatherService}
 */
function crearServicioClima(opciones = {}) {
  return new WeatherService(opciones);
}

module.exports = {
  OpenMeteoClient,
  WeatherService,
  WeatherCache,
  WeatherError,
  WeatherNormalizer,
  DestinosService,
  ATRIBUCION,
  obtenerAtribucion,
  crearServicioClima,
};
