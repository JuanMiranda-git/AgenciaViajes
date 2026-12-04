// ==========================================================
// controllers/NotificacionesController.js
// HU-55: Configuracion y plantillas de notificaciones
// ==========================================================

const { capturarAsync } = require('../middlewares/errorHandler');
const NotificacionesServices = require('../services/NotificacionesServices');
const respuesta = require('../utils/respuesta');

const service = new NotificacionesServices();

// GET /api/v1/notificaciones/configuracion
const obtenerConfiguracion = capturarAsync(async (req, res) => {
  const config = await service.obtenerConfiguracion();
  return respuesta.exito(res, { mensaje: 'Configuracion de notificaciones obtenida correctamente.', data: config });
});

// PUT /api/v1/notificaciones/configuracion
const actualizarConfiguracion = capturarAsync(async (req, res) => {
  const config = await service.actualizarConfiguracion(req.body ?? {});
  return respuesta.exito(res, { mensaje: 'Configuracion de notificaciones actualizada correctamente.', data: config });
});

// GET /api/v1/notificaciones/plantillas
const listarPlantillas = capturarAsync(async (req, res) => {
  const plantillas = await service.listarPlantillas();
  return respuesta.exito(res, { mensaje: 'Plantillas de notificacion obtenidas correctamente.', data: plantillas });
});

// PUT /api/v1/notificaciones/plantillas/:tipo
const actualizarPlantilla = capturarAsync(async (req, res) => {
  const plantilla = await service.actualizarPlantilla(req.params.tipo, req.body ?? {});
  return respuesta.exito(res, { mensaje: 'Plantilla de notificacion actualizada correctamente.', data: plantilla });
});

module.exports = { obtenerConfiguracion, actualizarConfiguracion, listarPlantillas, actualizarPlantilla };
