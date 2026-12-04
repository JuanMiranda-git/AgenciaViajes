// ==========================================================
// routes/EnviosNotificacionRoutes.js
// HU-58: Historial de envios y reenvio de notificaciones
// Montado en app.js bajo /api/v1/envios-notificacion
// ==========================================================

const { Router } = require('express');
const EnviosNotificacionController = require('../controllers/EnviosNotificacionController');
const { verificarToken, autorizarPermiso } = require('../middlewares/autenticacion');

const router = Router();

router.use(verificarToken);

// GET  /api/v1/envios-notificacion?estado&tipo
router.get('/', autorizarPermiso('notificaciones', 'ver'), EnviosNotificacionController.listar);

// POST /api/v1/envios-notificacion/:id/reenvio
router.post('/:id/reenvio', autorizarPermiso('notificaciones', 'editar'), EnviosNotificacionController.reenviar);

module.exports = router;
