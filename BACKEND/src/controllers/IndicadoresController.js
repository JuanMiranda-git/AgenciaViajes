// ==========================================================
// controllers/IndicadoresController.js
// HU-73: Dashboard de indicadores de desempeno
// ==========================================================

const { capturarAsync } = require('../middlewares/errorHandler');
const IndicadoresServices = require('../services/IndicadoresServices');
const respuesta = require('../utils/respuesta');

const service = new IndicadoresServices();

// GET /api/v1/indicadores?periodo — HU-73
const obtener = capturarAsync(async (req, res) => {
  const datos = await service.obtenerIndicadores(req.query);
  return respuesta.exito(res, { mensaje: 'Indicadores de desempeno obtenidos correctamente.', data: datos });
});

module.exports = { obtener };
