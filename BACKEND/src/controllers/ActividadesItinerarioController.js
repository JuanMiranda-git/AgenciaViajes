/**
 * controllers/ActividadesItinerarioController.js
 * Endpoints de Actividades de Itinerario — Spec 005
 * HU-35: actualizar y eliminar actividades
 */

const { capturarAsync } = require('../middlewares/errorHandler');
const ActividadesItinerarioServices = require('../services/ActividadesItinerarioServices');
const AppError = require('../utils/AppError');
const respuesta = require('../utils/respuesta');

const service = new ActividadesItinerarioServices();

function _parsearId(valor, campo = 'id') {
  const id = parseInt(valor, 10);
  if (!Number.isInteger(id) || id <= 0) {
    throw AppError.validacion(`El parametro "${campo}" debe ser un numero entero positivo.`);
  }
  return id;
}

/**
 * PUT /api/v1/actividades-itinerario/:id — HU-35: actualizar actividad
 */
const actualizar = capturarAsync(async (req, res) => {
  const id = _parsearId(req.params.id);
  const actividad = await service.actualizar(id, req.body ?? {});
  return respuesta.exito(res, { mensaje: 'Actividad actualizada correctamente.', data: actividad });
});

/**
 * DELETE /api/v1/actividades-itinerario/:id — HU-35: eliminar actividad
 */
const eliminar = capturarAsync(async (req, res) => {
  const id = _parsearId(req.params.id);
  const resultado = await service.eliminar(id);
  return respuesta.exito(res, { mensaje: 'Actividad eliminada correctamente.', data: resultado });
});

module.exports = { actualizar, eliminar };
