// ==========================================================
// controllers/DesempenoController.js
// HU-70, HU-71, HU-72: Retroalimentacion, informes y reportes
// ==========================================================

const { capturarAsync } = require('../middlewares/errorHandler');
const DesempenoServices = require('../services/DesempenoServices');
const AppError = require('../utils/AppError');
const respuesta = require('../utils/respuesta');

const service = new DesempenoServices();

// GET /api/v1/desempeno/retroalimentacion?desde&hasta&paquete&proveedor — HU-70
const retroalimentacion = capturarAsync(async (req, res) => {
  const datos = await service.obtenerRetroalimentacion(req.query);
  return respuesta.exito(res, { mensaje: 'Retroalimentacion obtenida correctamente.', data: datos });
});

// POST /api/v1/desempeno/informes — HU-71
const generarInforme = capturarAsync(async (req, res) => {
  const idUsuario = req.usuario?.sub ?? null;
  const informe = await service.generarInforme(req.body ?? {}, idUsuario);
  return respuesta.creado(res, { mensaje: 'Informe generado correctamente.', data: informe });
});

// GET /api/v1/desempeno/informes/:id?formato — HU-71
const obtenerInforme = capturarAsync(async (req, res) => {
  const id = _parsearId(req.params.id);
  const informe = await service.obtenerInforme(id, req.query.formato);
  return respuesta.exito(res, { mensaje: 'Informe obtenido correctamente.', data: informe });
});

// POST /api/v1/desempeno/informes/:id/envio — HU-71
const enviarInforme = capturarAsync(async (req, res) => {
  const id = _parsearId(req.params.id);
  const resultado = await service.enviarInforme(id);
  return respuesta.exito(res, { mensaje: 'Solicitud de envio procesada.', data: resultado });
});

// GET /api/v1/reportes/reservas?periodo&desde&hasta&formato — HU-72
const reporteReservas = capturarAsync(async (req, res) => {
  const datos = await service.reporteReservas(req.query);
  return respuesta.exito(res, { mensaje: 'Reporte de reservas generado correctamente.', data: datos });
});

// GET /api/v1/reportes/proveedores?desde&hasta&formato — HU-72
const reporteProveedores = capturarAsync(async (req, res) => {
  const datos = await service.reporteProveedores(req.query);
  return respuesta.exito(res, { mensaje: 'Reporte de proveedores generado correctamente.', data: datos });
});

function _parsearId(valor) {
  const id = parseInt(valor, 10);
  if (!Number.isInteger(id) || id <= 0) {
    throw AppError.validacion('El parametro "id" debe ser un numero entero positivo.');
  }
  return id;
}

module.exports = { retroalimentacion, generarInforme, obtenerInforme, enviarInforme, reporteReservas, reporteProveedores };
