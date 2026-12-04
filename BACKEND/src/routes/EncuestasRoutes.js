// ==========================================================
// routes/EncuestasRoutes.js
// HU-69, HU-70: Encuestas de satisfaccion
// Montado en app.js bajo /api/v1/encuestas
//
// IMPORTANTE: /pendientes debe ir ANTES de /:id para que
// Express no trate "pendientes" como parametro dinamico.
// ==========================================================

const { Router } = require('express');
const EncuestasController = require('../controllers/EncuestasController');
const { verificarToken, autorizarPermiso } = require('../middlewares/autenticacion');

const router = Router();

router.use(verificarToken);

// GET /api/v1/encuestas/pendientes — HU-69 (ANTES de /:id)
router.get('/pendientes', autorizarPermiso('desempeno', 'ver'), EncuestasController.listarPendientes);

// POST /api/v1/encuestas — HU-69
router.post('/', EncuestasController.crear);

// PATCH /api/v1/encuestas/:id/categoria — HU-70
router.patch('/:id/categoria', autorizarPermiso('desempeno', 'editar'), EncuestasController.categorizar);

module.exports = router;
