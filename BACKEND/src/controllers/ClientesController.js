// ==========================================================
// controllers/ClientesController.js
// HU-66, HU-65, HU-63, HU-64, HU-53: CRM - Clientes
// ==========================================================

const { capturarAsync } = require('../middlewares/errorHandler');
const ClientesServices = require('../services/ClientesServices');
const AppError = require('../utils/AppError');
const respuesta = require('../utils/respuesta');

const service = new ClientesServices();

// POST /api/v1/clientes — HU-66
const crear = capturarAsync(async (req, res) => {
  const cliente = await service.crearCliente(req.body ?? {});
  return respuesta.creado(res, { mensaje: 'Cliente registrado correctamente.', data: cliente });
});

// GET /api/v1/clientes?q&categoria&pagina&limite — HU-66
const listar = capturarAsync(async (req, res) => {
  const { filas, total, pagina, limite } = await service.listar(req.query);
  return respuesta.exito(res, {
    mensaje: 'Lista de clientes obtenida correctamente.',
    data: filas,
    meta: respuesta.construirMeta({ total, pagina, limite, devueltos: filas.length })
  });
});

// GET /api/v1/clientes/me — HU-66 (cliente ve su propio perfil)
// DEBE registrarse ANTES de /:id en el router
const obtenerPropioCliente = capturarAsync(async (req, res) => {
  const idUsuario = req.usuario.sub;
  const cliente = await service.obtenerPorIdUsuario(idUsuario);
  return respuesta.exito(res, { mensaje: 'Perfil de cliente obtenido correctamente.', data: cliente });
});

// GET /api/v1/clientes/me/reservas — HU-53
const obtenerPropioClienteReservas = capturarAsync(async (req, res) => {
  const idUsuario = req.usuario.sub;
  const resultado = await service.obtenerReservasCliente(idUsuario);
  return respuesta.exito(res, { mensaje: 'Reservas del cliente obtenidas correctamente.', data: resultado });
});

// GET /api/v1/clientes/:id — HU-66
const detalle = capturarAsync(async (req, res) => {
  const id = _parsearId(req.params.id);
  const cliente = await service.obtenerPorId(id);
  return respuesta.exito(res, { mensaje: 'Cliente obtenido correctamente.', data: cliente });
});

// PUT /api/v1/clientes/:id — HU-66
const actualizar = capturarAsync(async (req, res) => {
  const id = _parsearId(req.params.id);
  const cliente = await service.actualizarCliente(id, req.body ?? {});
  return respuesta.exito(res, { mensaje: 'Cliente actualizado correctamente.', data: cliente });
});

// PUT /api/v1/clientes/me — HU-66 (cliente actualiza su propio perfil)
// DEBE registrarse ANTES de /:id en el router
const actualizarPropioCliente = capturarAsync(async (req, res) => {
  const idUsuario = req.usuario.sub;
  const cliente = await service.actualizarPropioCliente(idUsuario, req.body ?? {});
  return respuesta.exito(res, { mensaje: 'Perfil actualizado correctamente.', data: cliente });
});

// GET /api/v1/clientes/:id/historial — HU-65
const historial = capturarAsync(async (req, res) => {
  const id = _parsearId(req.params.id);
  const datos = await service.obtenerHistorial(id);
  return respuesta.exito(res, { mensaje: 'Historial del cliente obtenido correctamente.', data: datos });
});

// POST /api/v1/clientes/:id/interacciones — HU-63
const registrarInteraccion = capturarAsync(async (req, res) => {
  const id = _parsearId(req.params.id);
  const idUsuario = req.usuario?.sub ?? null;
  const interaccion = await service.registrarInteraccion(id, req.body ?? {}, idUsuario);
  return respuesta.creado(res, { mensaje: 'Interaccion registrada correctamente.', data: interaccion });
});

// PUT /api/v1/clientes/:id/categorias — HU-64
const setCategorias = capturarAsync(async (req, res) => {
  const id = _parsearId(req.params.id);
  const { categorias } = req.body ?? {};
  const cliente = await service.setCategorias(id, categorias);
  return respuesta.exito(res, { mensaje: 'Categorias de interes actualizadas correctamente.', data: cliente });
});

function _parsearId(valor) {
  const id = parseInt(valor, 10);
  if (!Number.isInteger(id) || id <= 0) {
    throw AppError.validacion('El parametro "id" debe ser un numero entero positivo.');
  }
  return id;
}

module.exports = {
  crear,
  listar,
  obtenerPropioCliente,
  obtenerPropioClienteReservas,
  detalle,
  actualizar,
  actualizarPropioCliente,
  historial,
  registrarInteraccion,
  setCategorias
};
