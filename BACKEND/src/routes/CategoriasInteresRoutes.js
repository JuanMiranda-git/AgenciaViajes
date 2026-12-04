// ==========================================================
// routes/CategoriasInteresRoutes.js
// HU-64: Categorias de interes para clientes
// Montado en app.js bajo /api/v1/categorias-interes
// ==========================================================

const { Router } = require('express');
const CategoriasInteresController = require('../controllers/CategoriasInteresController');
const { verificarToken, autorizarPermiso } = require('../middlewares/autenticacion');

const router = Router();

router.use(verificarToken);

// GET /api/v1/categorias-interes — HU-64
router.get('/', autorizarPermiso('clientes', 'ver'), CategoriasInteresController.listar);

// POST /api/v1/categorias-interes — HU-64
router.post('/', autorizarPermiso('clientes', 'crear'), CategoriasInteresController.crear);

module.exports = router;
