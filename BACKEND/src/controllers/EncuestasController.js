// ==========================================================
// controllers/EncuestasController.js
// HU-69, HU-70: Encuestas de satisfaccion
// ==========================================================

const { capturarAsync } = require('../middlewares/errorHandler');
const EncuestasServices = require('../services/EncuestasServices');
const AppError = require('../utils/AppError');
const respuesta = require('../utils/respuesta');

const service = new EncuestasServices();

// POST /api/v1/encuestas — HU-69
const crear = capturarAsync(async (req, res) => {
  const encuesta = await service.crear(req.body ?? {});
  return respuesta.creado(res, { mensaje: 'Encuesta registrada correctamente.', data: encuesta });
});

// GET /api/v1/encuestas/pendientes — HU-69
// DEBE ir ANTES de /:id en el router
const listarPendientes = capturarAsync(async (req, res) => {
  const { filas, total, pagina, limite } = await service.listarPendientes(req.query);
  return respuesta.exito(res, {
    mensaje: 'Encuestas pendientes obtenidas correctamente.',
    data: filas,
    meta: respuesta.construirMeta({ total, pagina, limite, devueltos: filas.length })
  });
});

// PATCH /api/v1/encuestas/:id/categoria — HU-70
const categorizar = capturarAsync(async (req, res) => {
  const id = _parsearId(req.params.id);
  const encuesta = await service.categorizar(id, req.body ?? {});
  return respuesta.exito(res, { mensaje: 'Encuesta categorizada correctamente.', data: encuesta });
});

function _parsearId(valor) {
  const id = parseInt(valor, 10);
  if (!Number.isInteger(id) || id <= 0) {
    throw AppError.validacion('El parametro "id" debe ser un numero entero positivo.');
  }
  return id;
}

module.exports = { crear, listarPendientes, categorizar };
