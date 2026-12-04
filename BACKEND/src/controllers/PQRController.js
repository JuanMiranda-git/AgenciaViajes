// ==========================================================
// controllers/PQRController.js
// HU-67, HU-68: Gestion de PQR
// ==========================================================

const { capturarAsync } = require('../middlewares/errorHandler');
const PQRServices = require('../services/PQRServices');
const AppError = require('../utils/AppError');
const respuesta = require('../utils/respuesta');

const service = new PQRServices();

// POST /api/v1/pqr — HU-67 (cliente o admin radica PQR)
const crear = capturarAsync(async (req, res) => {
  const idUsuario = req.usuario?.sub ?? null;
  let idClienteAuth = null;

  if (idUsuario) {
    idClienteAuth = await service._obtenerClienteIdPorUsuario(idUsuario);
  }

  const pqr = await service.crearPQR(req.body ?? {}, idClienteAuth);
  return respuesta.creado(res, { mensaje: 'PQR radicado correctamente.', data: pqr });
});

// GET /api/v1/clientes/me/pqr — HU-67 (cliente ve sus propias PQRs)
// Registrado en ClientesRoutes
const listarPropios = capturarAsync(async (req, res) => {
  const idUsuario = req.usuario.sub;
  const pqrs = await service.listarPropios(idUsuario);
  return respuesta.exito(res, { mensaje: 'PQRs del cliente obtenidas correctamente.', data: pqrs });
});

// GET /api/v1/pqr?estado — HU-68 (admin lista PQRs)
const listar = capturarAsync(async (req, res) => {
  const { filas, total, pagina, limite } = await service.listar(req.query);
  return respuesta.exito(res, {
    mensaje: 'Lista de PQRs obtenida correctamente.',
    data: filas,
    meta: respuesta.construirMeta({ total, pagina, limite, devueltos: filas.length })
  });
});

// PATCH /api/v1/pqr/:id/respuesta — HU-68
const responder = capturarAsync(async (req, res) => {
  const id = _parsearId(req.params.id);
  const pqr = await service.responder(id, req.body ?? {});
  return respuesta.exito(res, { mensaje: 'PQR respondido correctamente.', data: pqr });
});

// PATCH /api/v1/pqr/:id/cierre — HU-68
const cerrar = capturarAsync(async (req, res) => {
  const id = _parsearId(req.params.id);
  const pqr = await service.cerrar(id);
  return respuesta.exito(res, { mensaje: 'PQR cerrado correctamente.', data: pqr });
});

function _parsearId(valor) {
  const id = parseInt(valor, 10);
  if (!Number.isInteger(id) || id <= 0) {
    throw AppError.validacion('El parametro "id" debe ser un numero entero positivo.');
  }
  return id;
}

module.exports = { crear, listarPropios, listar, responder, cerrar };
