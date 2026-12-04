const { capturarAsync } = require('../middlewares/errorHandler');
const UsuariosServices = require('../services/UsuariosServices');
const AppError = require('../utils/AppError');
const respuesta = require('../utils/respuesta');

const usuariosService = new UsuariosServices();

/**
 * POST /api/v1/usuarios — HU-09
 */
const crear = capturarAsync(async (req, res) => {
  const usuario = await usuariosService.crearUsuario(req.body ?? {});
  return respuesta.creado(res, { mensaje: 'Usuario creado correctamente.', data: usuario });
});

/**
 * GET /api/v1/usuarios?page&limit&q&estado&rol — HU-10 / HU-11
 */
const listar = capturarAsync(async (req, res) => {
  const { filas, total, pagina, limite } = await usuariosService.listarUsuarios(req.query);
  return respuesta.exito(res, {
    mensaje: 'Lista de usuarios obtenida correctamente.',
    data: filas,
    meta: respuesta.construirMeta({ total, pagina, limite, devueltos: filas.length })
  });
});

/**
 * GET /api/v1/usuarios/:id — HU-13
 */
const detalle = capturarAsync(async (req, res) => {
  const id = _parsearId(req.params.id);
  const usuario = await usuariosService.obtenerUsuarioPorId(id);
  return respuesta.exito(res, { mensaje: 'Usuario obtenido correctamente.', data: usuario });
});

/**
 * PUT /api/v1/usuarios/:id — HU-12
 */
const actualizar = capturarAsync(async (req, res) => {
  const id = _parsearId(req.params.id);
  const usuario = await usuariosService.actualizarUsuario(id, req.body ?? {});
  return respuesta.exito(res, { mensaje: 'Usuario actualizado correctamente.', data: usuario });
});

/**
 * PATCH /api/v1/usuarios/:id/estado — HU-14
 */
const cambiarEstado = capturarAsync(async (req, res) => {
  const id = _parsearId(req.params.id);
  const { estado, observacion } = req.body ?? {};

  if (!estado) {
    throw AppError.validacion('El campo "estado" es obligatorio.');
  }

  const usuario = await usuariosService.cambiarEstado(id, { estado, observacion });
  return respuesta.exito(res, { mensaje: 'Estado actualizado correctamente.', data: usuario });
});

/**
 * GET /api/v1/reportes/usuarios?rol&estado — HU-15
 * Registrado en ReportesRoutes.js
 */
const reporte = capturarAsync(async (req, res) => {
  const { filas, totales } = await usuariosService.reporte(req.query);
  return respuesta.exito(res, {
    mensaje: 'Reporte de usuarios generado correctamente.',
    data: { usuarios: filas, totales }
  });
});

function _parsearId(valor) {
  const id = parseInt(valor, 10);
  if (!Number.isInteger(id) || id <= 0) {
    throw AppError.validacion('El parametro "id" debe ser un numero entero positivo.');
  }
  return id;
}

module.exports = { crear, listar, detalle, actualizar, cambiarEstado, reporte };
