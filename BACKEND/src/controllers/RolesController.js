const { capturarAsync } = require('../middlewares/errorHandler');
const RolesServices = require('../services/RolesServices');
const AppError = require('../utils/AppError');
const respuesta = require('../utils/respuesta');

const rolesService = new RolesServices();

/**
 * POST /api/v1/roles — HU-01
 */
const crear = capturarAsync(async (req, res) => {
  const rol = await rolesService.crearRol(req.body ?? {});
  return respuesta.creado(res, { mensaje: 'Rol creado correctamente.', data: rol });
});

/**
 * GET /api/v1/roles?page&limit&q&estado — HU-03
 */
const listar = capturarAsync(async (req, res) => {
  const { filas, total, pagina, limite } = await rolesService.listarRoles(req.query);

  return respuesta.exito(res, {
    mensaje: 'Lista de roles obtenida correctamente.',
    data: filas,
    meta: respuesta.construirMeta({ total, pagina, limite, devueltos: filas.length })
  });
});

/**
 * GET /api/v1/roles/:id — HU-05
 */
const detalle = capturarAsync(async (req, res) => {
  const id = _parsearId(req.params.id);
  const rol = await rolesService.obtenerRolPorId(id);
  return respuesta.exito(res, { mensaje: 'Rol obtenido correctamente.', data: rol });
});

/**
 * PUT /api/v1/roles/:id — HU-02
 */
const actualizar = capturarAsync(async (req, res) => {
  const id = _parsearId(req.params.id);
  const rol = await rolesService.actualizarRol(id, req.body ?? {});
  return respuesta.exito(res, { mensaje: 'Rol actualizado correctamente.', data: rol });
});

/**
 * PATCH /api/v1/roles/:id/estado — HU-04
 */
const cambiarEstado = capturarAsync(async (req, res) => {
  const id = _parsearId(req.params.id);
  const { estado } = req.body ?? {};

  if (!estado) {
    throw AppError.validacion('El campo "estado" es obligatorio.');
  }

  const rol = await rolesService.cambiarEstado(id, estado);
  return respuesta.exito(res, { mensaje: 'Estado del rol actualizado correctamente.', data: rol });
});

/**
 * POST /api/v1/roles/:id/modulos — HU-06
 */
const asignarModulo = capturarAsync(async (req, res) => {
  const id = _parsearId(req.params.id);
  const modulos = await rolesService.asignarModulo(id, req.body ?? {});
  return respuesta.exito(res, { mensaje: 'Modulo asignado al rol correctamente.', data: modulos });
});

/**
 * GET /api/v1/roles/:id/modulos — HU-07
 */
const listarModulos = capturarAsync(async (req, res) => {
  const id = _parsearId(req.params.id);
  const modulos = await rolesService.listarModulosDelRol(id);
  return respuesta.exito(res, { mensaje: 'Modulos del rol obtenidos correctamente.', data: modulos });
});

/**
 * DELETE /api/v1/roles/:id/modulos/:idModulo — HU-08
 */
const retirarModulo = capturarAsync(async (req, res) => {
  const id = _parsearId(req.params.id);
  const idModulo = _parsearId(req.params.idModulo);
  await rolesService.retirarModulo(id, idModulo);
  return respuesta.exito(res, { mensaje: 'Modulo retirado del rol correctamente.', data: null });
});

function _parsearId(valor) {
  const id = parseInt(valor, 10);
  if (!Number.isInteger(id) || id <= 0) {
    throw AppError.validacion('El parametro "id" debe ser un numero entero positivo.');
  }
  return id;
}

module.exports = { crear, listar, detalle, actualizar, cambiarEstado, asignarModulo, listarModulos, retirarModulo };
