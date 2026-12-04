/**
 * open_meteo/utils/atribucion.js
 * ---------------------------------------------------------------------
 * Atribucion exigida por la licencia CC BY 4.0 de Open-Meteo.
 *
 * Debe viajar en TODAS las respuestas del modulo de clima, incluidas
 * las respuestas de error 400, 404 y 500.
 */

const ATRIBUCION = Object.freeze({
  provider: 'Open-Meteo',
  url: 'https://open-meteo.com/',
  license: 'CC BY 4.0',
  licenseUrl: 'https://creativecommons.org/licenses/by/4.0/',
  notice: 'Datos meteorologicos proporcionados por Open-Meteo (CC BY 4.0).',
});

/** Devuelve una copia para no exponer el objeto congelado interno. */
function obtenerAtribucion() {
  return { ...ATRIBUCION };
}

module.exports = {
  ATRIBUCION,
  obtenerAtribucion,
};
