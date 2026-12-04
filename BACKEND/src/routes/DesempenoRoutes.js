// ==========================================================
// routes/DesempenoRoutes.js
// HU-70, HU-71: Retroalimentacion e informes de desempeno
// Montado en app.js bajo /api/v1/desempeno
// ==========================================================

const { Router } = require('express');
const DesempenoController = require('../controllers/DesempenoController');
const { verificarToken, autorizarPermiso } = require('../middlewares/autenticacion');

const router = Router();

router.use(verificarToken);

// GET /api/v1/desempeno/retroalimentacion?desde&hasta&paquete&proveedor — HU-70
router.get('/retroalimentacion', autorizarPermiso('desempeno', 'ver'), DesempenoController.retroalimentacion);

// POST /api/v1/desempeno/informes — HU-71
router.post('/informes', autorizarPermiso('desempeno', 'crear'), DesempenoController.generarInforme);

// GET /api/v1/desempeno/informes/:id?formato — HU-71
router.get('/informes/:id', autorizarPermiso('desempeno', 'ver'), DesempenoController.obtenerInforme);

// POST /api/v1/desempeno/informes/:id/envio — HU-71
router.post('/informes/:id/envio', autorizarPermiso('desempeno', 'ver'), DesempenoController.enviarInforme);

module.exports = router;
