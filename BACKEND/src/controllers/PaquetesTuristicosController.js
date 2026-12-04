/**
 * controllers/PaquetesTuristicosController.js
 * Endpoints de Paquetes Turisticos — Spec 004 (admin autenticado)
 * HU-21 a HU-27, HU-29 (itinerario anidado), HU-49
 */

const { capturarAsync } = require('../middlewares/errorHandler');
const PaquetesTuristicosServices = require('../services/PaquetesTuristicosServices');
const AppError = require('../utils/AppError');
const respuesta = require('../utils/respuesta');

const service = new PaquetesTuristicosServices();

function _parsearId(valor, campo = 'id') {
  const id = parseInt(valor, 10);
  if (!Number.isInteger(id) || id <= 0) {
    throw AppError.validacion(`El parametro "${campo}" debe ser un numero entero positivo.`);
  }
  return id;
}

/**
 * POST /api/v1/paquetes — HU-21
 */
const crear = capturarAsync(async (req, res) => {
  const paquete = await service.crear(req.body ?? {});
  return respuesta.creado(res, { mensaje: 'Paquete turistico creado correctamente.', data: paquete });
});

/**
 * GET /api/v1/paquetes?page&limit&q&estado — HU-22 / HU-23
 */
const listar = capturarAsync(async (req, res) => {
  const { filas, total, pagina, limite } = await service.listar(req.query);
  return respuesta.exito(res, {
    mensaje: 'Lista de paquetes turisticos obtenida correctamente.',
    data: filas,
    meta: respuesta.construirMeta({ total, pagina, limite, devueltos: filas.length })
  });
});

/**
 * GET /api/v1/paquetes/:id — HU-24 / HU-25
 */
const obtener = capturarAsync(async (req, res) => {
  const id = _parsearId(req.params.id);
  const paquete = await service.obtenerPorId(id);
  return respuesta.exito(res, { mensaje: 'Paquete turistico obtenido correctamente.', data: paquete });
});

/**
 * PUT /api/v1/paquetes/:id — HU-24
 */
const actualizar = capturarAsync(async (req, res) => {
  const id = _parsearId(req.params.id);
  const paquete = await service.actualizar(id, req.body ?? {});
  return respuesta.exito(res, { mensaje: 'Paquete turistico actualizado correctamente.', data: paquete });
});

/**
 * PATCH /api/v1/paquetes/:id/estado — HU-26
 */
const cambiarEstado = capturarAsync(async (req, res) => {
  const id = _parsearId(req.params.id);
  const { estado } = req.body ?? {};
  if (!estado) {
    throw AppError.validacion('El campo "estado" es obligatorio.');
  }
  const paquete = await service.cambiarEstado(id, { estado });
  return respuesta.exito(res, { mensaje: 'Estado del paquete actualizado correctamente.', data: paquete });
});

/**
 * POST /api/v1/paquetes/:id/servicios — HU-27
 */
const asociarServicio = capturarAsync(async (req, res) => {
  const idPaquete = _parsearId(req.params.id);
  const servicio = await service.asociarServicio(idPaquete, req.body ?? {});
  return respuesta.creado(res, { mensaje: 'Servicio asociado al paquete correctamente.', data: servicio });
});

/**
 * DELETE /api/v1/paquetes/:id/servicios/:idServicio — HU-27
 */
const eliminarServicio = capturarAsync(async (req, res) => {
  const idPaquete = _parsearId(req.params.id);
  const idServicio = _parsearId(req.params.idServicio, 'idServicio');
  const resultado = await service.eliminarServicio(idPaquete, idServicio);
  return respuesta.exito(res, { mensaje: 'Servicio eliminado del paquete correctamente.', data: resultado });
});

/**
 * POST /api/v1/paquetes/:id/itinerarios — HU-29
 */
const crearItinerario = capturarAsync(async (req, res) => {
  const idPaquete = _parsearId(req.params.id);
  const itinerario = await service.crearItinerario(idPaquete, req.body ?? {});
  return respuesta.creado(res, { mensaje: 'Itinerario creado correctamente.', data: itinerario });
});

/**
 * GET /api/v1/paquetes/:id/transportes — HU-49
 */
const listarTransportes = capturarAsync(async (req, res) => {
  const idPaquete = _parsearId(req.params.id);
  const transportes = await service.listarTransportes(idPaquete);
  return respuesta.exito(res, {
    mensaje: 'Transportes del paquete obtenidos correctamente.',
    data: transportes,
    meta: respuesta.construirMeta({ total: transportes.length, pagina: 1, limite: transportes.length, devueltos: transportes.length })
  });
});

/**
 * POST /api/v1/paquetes/:id/transportes — HU-49
 */
const programarTransporte = capturarAsync(async (req, res) => {
  const idPaquete = _parsearId(req.params.id);
  const programacion = await service.programarTransporte(idPaquete, req.body ?? {});
  return respuesta.creado(res, { mensaje: 'Transporte programado correctamente.', data: programacion });
});

module.exports = {
  crear,
  listar,
  obtener,
  actualizar,
  cambiarEstado,
  asociarServicio,
  eliminarServicio,
  crearItinerario,
  listarTransportes,
  programarTransporte
};
