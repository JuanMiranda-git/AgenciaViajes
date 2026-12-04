const { Router } = require('express');
const UsuariosController = require('../controllers/UsuariosController');
const DesempenoController = require('../controllers/DesempenoController');
const { verificarToken, autorizarPermiso } = require('../middlewares/autenticacion');

const router = Router();

router.use(verificarToken);

// GET /api/v1/reportes/usuarios?rol&estado — HU-15
router.get('/usuarios', autorizarPermiso('usuarios', 'ver'), UsuariosController.reporte);

// GET /api/v1/reportes/reservas?periodo&desde&hasta&formato — HU-72
router.get('/reservas', autorizarPermiso('desempeno', 'ver'), DesempenoController.reporteReservas);

// GET /api/v1/reportes/proveedores?desde&hasta&formato — HU-72
router.get('/proveedores', autorizarPermiso('desempeno', 'ver'), DesempenoController.reporteProveedores);

module.exports = router;
