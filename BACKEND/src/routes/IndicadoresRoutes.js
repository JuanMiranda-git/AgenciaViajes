// ==========================================================
// routes/IndicadoresRoutes.js
// HU-73: Dashboard de indicadores de desempeno
// Montado en app.js bajo /api/v1/indicadores
// ==========================================================

const { Router } = require('express');
const IndicadoresController = require('../controllers/IndicadoresController');
const { verificarToken, autorizarPermiso } = require('../middlewares/autenticacion');

const router = Router();

router.use(verificarToken);

// GET /api/v1/indicadores?periodo — HU-73
router.get('/', autorizarPermiso('desempeno', 'ver'), IndicadoresController.obtener);

module.exports = router;
