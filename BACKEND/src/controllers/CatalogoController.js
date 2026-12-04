/**
 * controllers/CatalogoController.js
 * Endpoints publicos del catalogo — Spec 004
 * HU-28: listar y ver detalle de paquetes publicados
 * HU-50: disponibilidad
 * Sin autenticacion requerida.
 */

const { capturarAsync } = require('../middlewares/errorHandler');
const CatalogoService = require('../services/CatalogoService');
const AppError = require('../utils/AppError');
const respuesta = require('../utils/respuesta');

const service = new CatalogoService();

function _parsearId(valor, campo = 'id') {
  const id = parseInt(valor, 10);
  if (!Number.isInteger(id) || id <= 0) {
    throw AppError.validacion(`El parametro "${campo}" debe ser un numero entero positivo.`);
  }
  return id;
}

/**
 * GET /api/v1/catalogo/paquetes?destino&tipo&desde&hasta&precioMax — HU-28
 */
const listar = capturarAsync(async (req, res) => {
  const { filas, total, pagina, limite } = await service.listar(req.query);
  return respuesta.exito(res, {
    mensaje: 'Catalogo de paquetes turisticos obtenido correctamente.',
    data: filas,
    meta: respuesta.construirMeta({ total, pagina, limite, devueltos: filas.length })
  });
});

/**
 * GET /api/v1/catalogo/paquetes/:id — HU-28
 */
const obtener = capturarAsync(async (req, res) => {
  const id = _parsearId(req.params.id);
  const paquete = await service.obtenerPorId(id);
  return respuesta.exito(res, { mensaje: 'Detalle del paquete turistico obtenido correctamente.', data: paquete });
});

/**
 * GET /api/v1/catalogo/paquetes/:id/disponibilidad — HU-50
 */
const disponibilidad = capturarAsync(async (req, res) => {
  const id = _parsearId(req.params.id);
  const datos = await service.disponibilidad(id);
  return respuesta.exito(res, { mensaje: 'Disponibilidad del paquete obtenida correctamente.', data: datos });
});

module.exports = { listar, obtener, disponibilidad };
