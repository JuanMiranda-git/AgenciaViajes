// ==========================================================
// controllers/CategoriasInteresController.js
// HU-64: Categorias de interes para clientes
// ==========================================================

const { capturarAsync } = require('../middlewares/errorHandler');
const CategoriasInteresServices = require('../services/CategoriasInteresServices');
const respuesta = require('../utils/respuesta');

const service = new CategoriasInteresServices();

// GET /api/v1/categorias-interes — HU-64
const listar = capturarAsync(async (req, res) => {
  const categorias = await service.listar();
  return respuesta.exito(res, { mensaje: 'Categorias de interes obtenidas correctamente.', data: categorias });
});

// POST /api/v1/categorias-interes — HU-64
const crear = capturarAsync(async (req, res) => {
  const categoria = await service.crear(req.body ?? {});
  return respuesta.creado(res, { mensaje: 'Categoria de interes creada correctamente.', data: categoria });
});

module.exports = { listar, crear };
