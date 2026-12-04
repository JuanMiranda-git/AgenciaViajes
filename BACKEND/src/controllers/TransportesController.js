// ==========================================================
// controllers/TransportesController.js
// Specs 008 — HU-45, HU-46, HU-48
// ==========================================================

const { capturarAsync } = require('../middlewares/errorHandler');
const TransportesServices = require('../services/TransportesServices');
const AppError = require('../utils/AppError');
const { exito, creado, construirMeta } = require('../utils/respuesta');

const service = new TransportesServices();

function _parsearId(valor) {
  const id = parseInt(valor, 10);
  if (!Number.isInteger(id) || id <= 0) {
    throw AppError.validacion('El parametro "id" debe ser un numero entero positivo.');
  }
  return id;
}

// POST /transportes
const registrarTransporte = capturarAsync(async (req, res) => {
  const transporte = await service.crearTransporte(req.body);
  return creado(res, {
    mensaje: 'Transporte registrado correctamente.',
    data: transporte,
  });
});

// GET /transportes
const listarTransportes = capturarAsync(async (req, res) => {
  const { data, total, pagina, limite } = await service.listarTransportes(req.query);
  return exito(res, {
    mensaje: 'Transportes obtenidos correctamente.',
    data,
    meta: construirMeta({ total, pagina, limite, devueltos: data.length }),
  });
});

// GET /transportes/:id
const obtenerTransporte = capturarAsync(async (req, res) => {
  const id = _parsearId(req.params.id);
  const transporte = await service.obtenerPorId(id);
  return exito(res, {
    mensaje: 'Transporte obtenido correctamente.',
    data: transporte,
  });
});

// PUT /transportes/:id
const actualizarTransporte = capturarAsync(async (req, res) => {
  const id = _parsearId(req.params.id);
  const transporte = await service.actualizarTransporte(id, req.body);
  return exito(res, {
    mensaje: 'Transporte actualizado correctamente.',
    data: transporte,
  });
});

// PATCH /transportes/:id/estado
const cambiarEstadoTransporte = capturarAsync(async (req, res) => {
  const id = _parsearId(req.params.id);
  const { estado } = req.body;
  if (!estado) {
    throw AppError.validacion('El campo "estado" es obligatorio.');
  }
  const transporte = await service.cambiarEstado(id, estado);
  return exito(res, {
    mensaje: 'Estado del transporte actualizado correctamente.',
    data: transporte,
  });
});

module.exports = {
  registrarTransporte,
  listarTransportes,
  obtenerTransporte,
  actualizarTransporte,
  cambiarEstadoTransporte,
};
