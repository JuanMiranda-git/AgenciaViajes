// ==========================================================
// controllers/ProveedoresController.js
// Specs 006 — HU-36, HU-37, HU-38, HU-39, HU-40
// ==========================================================

const { capturarAsync } = require('../middlewares/errorHandler');
const ProveedoresServices = require('../services/ProveedoresServices');
const AppError = require('../utils/AppError');
const { exito, creado, construirMeta } = require('../utils/respuesta');

const service = new ProveedoresServices();

function _parsearId(valor) {
  const id = parseInt(valor, 10);
  if (!Number.isInteger(id) || id <= 0) {
    throw AppError.validacion('El parametro "id" debe ser un numero entero positivo.');
  }
  return id;
}

// POST /proveedores
const registrarProveedor = capturarAsync(async (req, res) => {
  const proveedor = await service.crearProveedor(req.body);
  return creado(res, {
    mensaje: 'Proveedor registrado correctamente.',
    data: proveedor,
  });
});

// GET /proveedores
const listarProveedores = capturarAsync(async (req, res) => {
  const { data, total, pagina, limite } = await service.listarProveedores(req.query);
  return exito(res, {
    mensaje: 'Proveedores obtenidos correctamente.',
    data,
    meta: construirMeta({ total, pagina, limite, devueltos: data.length }),
  });
});

// GET /proveedores/:id
const obtenerProveedor = capturarAsync(async (req, res) => {
  const id = _parsearId(req.params.id);
  const proveedor = await service.obtenerPorId(id);
  return exito(res, {
    mensaje: 'Proveedor obtenido correctamente.',
    data: proveedor,
  });
});

// PUT /proveedores/:id
const actualizarProveedor = capturarAsync(async (req, res) => {
  const id = _parsearId(req.params.id);
  const proveedor = await service.actualizarProveedor(id, req.body);
  return exito(res, {
    mensaje: 'Proveedor actualizado correctamente.',
    data: proveedor,
  });
});

// PATCH /proveedores/:id/estado
const cambiarEstadoProveedor = capturarAsync(async (req, res) => {
  const id = _parsearId(req.params.id);
  const { estado } = req.body;
  if (!estado) {
    throw AppError.validacion('El campo "estado" es obligatorio.');
  }
  const proveedor = await service.cambiarEstado(id, estado);
  return exito(res, {
    mensaje: 'Estado del proveedor actualizado correctamente.',
    data: proveedor,
  });
});

// GET /proveedores/:id/servicios
const listarServiciosProveedor = capturarAsync(async (req, res) => {
  const id = _parsearId(req.params.id);
  const servicios = await service.listarServicios(id);
  return exito(res, {
    mensaje: 'Servicios del proveedor obtenidos correctamente.',
    data: servicios,
  });
});

// POST /proveedores/:id/servicios
const registrarServicioProveedor = capturarAsync(async (req, res) => {
  const id = _parsearId(req.params.id);
  const servicio = await service.crearServicio(id, req.body);
  return creado(res, {
    mensaje: 'Servicio del proveedor registrado correctamente.',
    data: servicio,
  });
});

module.exports = {
  registrarProveedor,
  listarProveedores,
  obtenerProveedor,
  actualizarProveedor,
  cambiarEstadoProveedor,
  listarServiciosProveedor,
  registrarServicioProveedor,
};
