// ==========================================================
// controllers/ServiciosProveedorController.js
// Specs 006 — HU-40
// ==========================================================

const { capturarAsync } = require('../middlewares/errorHandler');
const ServiciosProveedorServices = require('../services/ServiciosProveedorServices');
const AppError = require('../utils/AppError');
const { exito } = require('../utils/respuesta');

const service = new ServiciosProveedorServices();

function _parsearId(valor) {
  const id = parseInt(valor, 10);
  if (!Number.isInteger(id) || id <= 0) {
    throw AppError.validacion('El parametro "id" debe ser un numero entero positivo.');
  }
  return id;
}

// PUT /servicios-proveedor/:id
const actualizarServicio = capturarAsync(async (req, res) => {
  const id = _parsearId(req.params.id);
  const servicio = await service.actualizarServicio(id, req.body);
  return exito(res, {
    mensaje: 'Servicio de proveedor actualizado correctamente.',
    data: servicio,
  });
});

// PATCH /servicios-proveedor/:id/estado
const cambiarEstadoServicio = capturarAsync(async (req, res) => {
  const id = _parsearId(req.params.id);
  const { estado } = req.body;
  if (!estado) {
    throw AppError.validacion('El campo "estado" es obligatorio.');
  }
  const servicio = await service.cambiarEstado(id, estado);
  return exito(res, {
    mensaje: 'Estado del servicio actualizado correctamente.',
    data: servicio,
  });
});

module.exports = {
  actualizarServicio,
  cambiarEstadoServicio,
};
