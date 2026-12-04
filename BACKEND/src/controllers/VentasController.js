/**
 * controllers/VentasController.js
 * Capa de controladores de Ventas y Pagos — Spec 011
 * HU-59 a HU-62
 */

const { capturarAsync } = require('../middlewares/errorHandler');
const VentasServices = require('../services/VentasServices');
const AppError = require('../utils/AppError');
const respuesta = require('../utils/respuesta');

const service = new VentasServices();

function _parsearId(valor, campo = 'id') {
  const id = parseInt(valor, 10);
  if (!Number.isInteger(id) || id <= 0) {
    throw AppError.validacion(`El parametro "${campo}" debe ser un numero entero positivo.`);
  }
  return id;
}

/**
 * POST /api/v1/ventas — HU-59: registrar venta sobre reserva confirmada
 */
const crear = capturarAsync(async (req, res) => {
  const venta = await service.crear(req.body ?? {}, req.usuario);
  return respuesta.creado(res, { mensaje: 'Venta registrada correctamente.', data: venta });
});

/**
 * GET /api/v1/ventas — HU-61: historial de ventas
 */
const listar = capturarAsync(async (req, res) => {
  const { filas, total, pagina, limite } = await service.listar(req.query);
  return respuesta.exito(res, {
    mensaje: 'Historial de ventas obtenido correctamente.',
    data: filas,
    meta: respuesta.construirMeta({ total, pagina, limite, devueltos: filas.length })
  });
});

/**
 * GET /api/v1/ventas/:id — HU-61: detalle venta
 */
const obtener = capturarAsync(async (req, res) => {
  const id = _parsearId(req.params.id);
  const venta = await service.obtenerPorId(id);
  return respuesta.exito(res, { mensaje: 'Venta obtenida correctamente.', data: venta });
});

/**
 * POST /api/v1/ventas/:id/pagos — HU-60: registrar pago/abono
 */
const registrarPago = capturarAsync(async (req, res) => {
  const id = _parsearId(req.params.id);
  const pago = await service.registrarPago(id, req.body ?? {}, req.usuario);
  return respuesta.creado(res, { mensaje: 'Pago registrado correctamente.', data: pago });
});

/**
 * PATCH /api/v1/ventas/:id/anulacion — HU-62: anular venta
 */
const anular = capturarAsync(async (req, res) => {
  const id = _parsearId(req.params.id);
  const venta = await service.anular(id, req.body ?? {}, req.usuario);
  return respuesta.exito(res, { mensaje: 'Venta anulada correctamente.', data: venta });
});

/**
 * GET /api/v1/ventas/:id/comprobante.pdf — HU-59: descargar comprobante (stub)
 */
const comprobantePdf = capturarAsync(async (req, res) => {
  const id = _parsearId(req.params.id);
  // Verificar que la venta exista
  await service.obtenerPorId(id);
  return respuesta.exito(res, {
    mensaje: 'La generacion del comprobante en PDF aun no esta implementada.',
    data: { implementado: false, id_venta: id }
  });
});

module.exports = {
  crear,
  listar,
  obtener,
  registrarPago,
  anular,
  comprobantePdf
};
