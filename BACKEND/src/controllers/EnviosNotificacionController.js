// ==========================================================
// controllers/EnviosNotificacionController.js
// HU-58: Historial de envios y reenvio de notificaciones
// ==========================================================

const { capturarAsync } = require('../middlewares/errorHandler');
const EnviosNotificacionServices = require('../services/EnviosNotificacionServices');
const AppError = require('../utils/AppError');
const respuesta = require('../utils/respuesta');

const service = new EnviosNotificacionServices();

// GET /api/v1/envios-notificacion?estado&tipo&pagina&limite
const listar = capturarAsync(async (req, res) => {
  const { filas, total, pagina, limite } = await service.listar(req.query);
  return respuesta.exito(res, {
    mensaje: 'Historial de envios obtenido correctamente.',
    data: filas,
    meta: respuesta.construirMeta({ total, pagina, limite, devueltos: filas.length })
  });
});

// POST /api/v1/envios-notificacion/:id/reenvio
const reenviar = capturarAsync(async (req, res) => {
  const id = _parsearId(req.params.id);
  const envio = await service.reenviar(id);
  return respuesta.creado(res, { mensaje: 'Reenvio registrado correctamente.', data: envio });
});

function _parsearId(valor) {
  const id = parseInt(valor, 10);
  if (!Number.isInteger(id) || id <= 0) {
    throw AppError.validacion('El parametro "id" debe ser un numero entero positivo.');
  }
  return id;
}

module.exports = { listar, reenviar };
