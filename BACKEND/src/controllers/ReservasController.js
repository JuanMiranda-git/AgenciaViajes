/**
 * controllers/ReservasController.js
 * Capa de controladores de Reservas — Spec 009
 * HU-50 a HU-54
 */

const { capturarAsync } = require('../middlewares/errorHandler');
const ReservasServices = require('../services/ReservasServices');
const AppError = require('../utils/AppError');
const respuesta = require('../utils/respuesta');

const service = new ReservasServices();

function _parsearId(valor, campo = 'id') {
  const id = parseInt(valor, 10);
  if (!Number.isInteger(id) || id <= 0) {
    throw AppError.validacion(`El parametro "${campo}" debe ser un numero entero positivo.`);
  }
  return id;
}

/**
 * POST /api/v1/reservas — HU-50: crear reserva
 */
const crear = capturarAsync(async (req, res) => {
  const reserva = await service.crear(req.body ?? {}, req.usuario);
  return respuesta.creado(res, { mensaje: 'Reserva creada correctamente.', data: reserva });
});

/**
 * GET /api/v1/reservas — HU-51: panel de reservas
 */
const listar = capturarAsync(async (req, res) => {
  const { filas, total, pagina, limite } = await service.listar(req.query);
  return respuesta.exito(res, {
    mensaje: 'Lista de reservas obtenida correctamente.',
    data: filas,
    meta: respuesta.construirMeta({ total, pagina, limite, devueltos: filas.length })
  });
});

/**
 * GET /api/v1/reservas/:id — HU-51: detalle reserva
 */
const obtener = capturarAsync(async (req, res) => {
  const id = _parsearId(req.params.id);
  const reserva = await service.obtenerPorId(id);
  return respuesta.exito(res, { mensaje: 'Reserva obtenida correctamente.', data: reserva });
});

/**
 * PATCH /api/v1/reservas/:id/confirmacion — HU-52: confirmar reserva
 */
const confirmar = capturarAsync(async (req, res) => {
  const id = _parsearId(req.params.id);
  const reserva = await service.confirmar(id, req.usuario);
  return respuesta.exito(res, { mensaje: 'Reserva confirmada correctamente.', data: reserva });
});

/**
 * PUT /api/v1/reservas/:id — HU-52: modificar reserva
 */
const actualizar = capturarAsync(async (req, res) => {
  const id = _parsearId(req.params.id);
  const reserva = await service.actualizar(id, req.body ?? {});
  return respuesta.exito(res, { mensaje: 'Reserva actualizada correctamente.', data: reserva });
});

/**
 * PATCH /api/v1/reservas/:id/cancelacion — HU-52/54: cancelar reserva
 */
const cancelar = capturarAsync(async (req, res) => {
  const id = _parsearId(req.params.id);
  const reserva = await service.cancelar(id, req.body ?? {}, req.usuario);
  return respuesta.exito(res, { mensaje: 'Reserva cancelada correctamente.', data: reserva });
});

/**
 * GET /api/v1/clientes/me/reservas — HU-53: mis reservas (cliente autenticado)
 * Este metodo se usa desde ClientesRoutes.js (spec CRM).
 */
const misReservas = capturarAsync(async (req, res) => {
  const { filas, total, pagina, limite } = await service.misReservas(req.usuario, req.query);
  return respuesta.exito(res, {
    mensaje: 'Mis reservas obtenidas correctamente.',
    data: filas,
    meta: respuesta.construirMeta({ total, pagina, limite, devueltos: filas.length })
  });
});

/**
 * GET /api/v1/reservas/:id/informe.pdf — HU-53: generar informe de viaje (stub)
 */
const informePdf = capturarAsync(async (req, res) => {
  const id = _parsearId(req.params.id);
  // Verificar que la reserva exista
  await service.obtenerPorId(id);
  return respuesta.exito(res, {
    mensaje: 'La generacion del informe de viaje aun no esta implementada.',
    data: { implementado: false, id_reserva: id }
  });
});

/**
 * POST /api/v1/reservas/:id/voucher/envio — HU-51: reenviar voucher (stub)
 */
const enviarVoucher = capturarAsync(async (req, res) => {
  const id = _parsearId(req.params.id);
  // Verificar que la reserva exista
  await service.obtenerPorId(id);
  return respuesta.exito(res, {
    mensaje: 'El envio del voucher aun no esta implementado.',
    data: { implementado: false, id_reserva: id }
  });
});

module.exports = {
  crear,
  listar,
  obtener,
  confirmar,
  actualizar,
  cancelar,
  misReservas,
  informePdf,
  enviarVoucher
};
