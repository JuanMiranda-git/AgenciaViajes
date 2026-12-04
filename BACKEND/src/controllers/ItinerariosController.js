/**
 * controllers/ItinerariosController.js
 * Endpoints de Itinerarios — Spec 005
 * HU-30 a HU-35
 */

const { capturarAsync } = require('../middlewares/errorHandler');
const ItinerariosServices = require('../services/ItinerariosServices');
const AppError = require('../utils/AppError');
const respuesta = require('../utils/respuesta');

const service = new ItinerariosServices();

function _parsearId(valor, campo = 'id') {
  const id = parseInt(valor, 10);
  if (!Number.isInteger(id) || id <= 0) {
    throw AppError.validacion(`El parametro "${campo}" debe ser un numero entero positivo.`);
  }
  return id;
}

/**
 * GET /api/v1/itinerarios?page&limit&paquete&estado — HU-30 / HU-31
 */
const listar = capturarAsync(async (req, res) => {
  const { filas, total, pagina, limite } = await service.listar(req.query);
  return respuesta.exito(res, {
    mensaje: 'Lista de itinerarios obtenida correctamente.',
    data: filas,
    meta: respuesta.construirMeta({ total, pagina, limite, devueltos: filas.length })
  });
});

/**
 * GET /api/v1/itinerarios/:id — HU-33
 */
const obtener = capturarAsync(async (req, res) => {
  const id = _parsearId(req.params.id);
  const itinerario = await service.obtenerPorId(id);
  return respuesta.exito(res, { mensaje: 'Itinerario obtenido correctamente.', data: itinerario });
});

/**
 * PUT /api/v1/itinerarios/:id — HU-32
 */
const actualizar = capturarAsync(async (req, res) => {
  const id = _parsearId(req.params.id);
  const itinerario = await service.actualizar(id, req.body ?? {});
  return respuesta.exito(res, { mensaje: 'Itinerario actualizado correctamente.', data: itinerario });
});

/**
 * PATCH /api/v1/itinerarios/:id/estado — HU-34
 */
const cambiarEstado = capturarAsync(async (req, res) => {
  const id = _parsearId(req.params.id);
  const { estado } = req.body ?? {};
  if (!estado) {
    throw AppError.validacion('El campo "estado" es obligatorio.');
  }
  const itinerario = await service.cambiarEstado(id, { estado });
  return respuesta.exito(res, { mensaje: 'Estado del itinerario actualizado correctamente.', data: itinerario });
});

/**
 * POST /api/v1/itinerarios/:id/actividades — HU-35
 */
const agregarActividad = capturarAsync(async (req, res) => {
  const idItinerario = _parsearId(req.params.id);
  const actividad = await service.agregarActividad(idItinerario, req.body ?? {});
  return respuesta.creado(res, { mensaje: 'Actividad agregada al itinerario correctamente.', data: actividad });
});

module.exports = { listar, obtener, actualizar, cambiarEstado, agregarActividad };
