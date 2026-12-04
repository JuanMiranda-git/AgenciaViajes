// ==========================================================
// routes/PQRRoutes.js
// HU-67, HU-68: Gestion de PQR
// Montado en app.js bajo /api/v1/pqr
// ==========================================================

const { Router } = require('express');
const PQRController = require('../controllers/PQRController');
const { verificarToken, autorizarPermiso } = require('../middlewares/autenticacion');

const router = Router();

router.use(verificarToken);

// POST /api/v1/pqr — HU-67 (cliente o admin radica PQR)
router.post('/', PQRController.crear);

// GET /api/v1/pqr?estado — HU-68 (admin lista PQRs)
router.get('/', autorizarPermiso('pqr', 'ver'), PQRController.listar);

// PATCH /api/v1/pqr/:id/respuesta — HU-68
router.patch('/:id/respuesta', autorizarPermiso('pqr', 'editar'), PQRController.responder);

// PATCH /api/v1/pqr/:id/cierre — HU-68
router.patch('/:id/cierre', autorizarPermiso('pqr', 'editar'), PQRController.cerrar);

module.exports = router;
