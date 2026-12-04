// ==========================================================
// controllers/ContratosController.js
// Specs 007 — HU-41, HU-42, HU-43, HU-44
// ==========================================================

const { capturarAsync } = require('../middlewares/errorHandler');
const ContratosServices = require('../services/ContratosServices');
const AppError = require('../utils/AppError');
const { exito, creado, construirMeta } = require('../utils/respuesta');

const service = new ContratosServices();

function _parsearId(valor) {
  const id = parseInt(valor, 10);
  if (!Number.isInteger(id) || id <= 0) {
    throw AppError.validacion('El parametro "id" debe ser un numero entero positivo.');
  }
  return id;
}

// POST /contratos
const registrarContrato = capturarAsync(async (req, res) => {
  const contrato = await service.crearContrato(req.body);
  return creado(res, {
    mensaje: 'Contrato registrado correctamente.',
    data: contrato,
  });
});

// GET /contratos
const listarContratos = capturarAsync(async (req, res) => {
  const { data, total, pagina, limite } = await service.listarContratos(req.query);
  return exito(res, {
    mensaje: 'Contratos obtenidos correctamente.',
    data,
    meta: construirMeta({ total, pagina, limite, devueltos: data.length }),
  });
});

// GET /contratos/por-vencer — DEBE registrarse ANTES de /:id
const contratosProximosAVencer = capturarAsync(async (req, res) => {
  const dias = req.query.dias ?? 30;
  const contratos = await service.contratosProximosAVencer(dias);
  return exito(res, {
    mensaje: 'Contratos proximos a vencer obtenidos correctamente.',
    data: contratos,
  });
});

// GET /contratos/:id
const obtenerContrato = capturarAsync(async (req, res) => {
  const id = _parsearId(req.params.id);
  const contrato = await service.obtenerPorId(id);
  return exito(res, {
    mensaje: 'Contrato obtenido correctamente.',
    data: contrato,
  });
});

// PUT /contratos/:id
const actualizarContrato = capturarAsync(async (req, res) => {
  const id = _parsearId(req.params.id);
  const contrato = await service.actualizarContrato(id, req.body);
  return exito(res, {
    mensaje: 'Contrato actualizado correctamente.',
    data: contrato,
  });
});

// POST /contratos/:id/otrosies
const registrarOtrosi = capturarAsync(async (req, res) => {
  const id = _parsearId(req.params.id);
  const otrosi = await service.crearOtrosi(id, req.body);
  return creado(res, {
    mensaje: 'Otrosi registrado correctamente.',
    data: otrosi,
  });
});

module.exports = {
  registrarContrato,
  listarContratos,
  obtenerContrato,
  actualizarContrato,
  registrarOtrosi,
  contratosProximosAVencer,
};
