// ==========================================================
// routes/NotificacionesRoutes.js
// HU-55: Configuracion y plantillas de notificaciones
// Montado en app.js bajo /api/v1/notificaciones
// ==========================================================

const { Router } = require('express');
const NotificacionesController = require('../controllers/NotificacionesController');
const { verificarToken, autorizarPermiso } = require('../middlewares/autenticacion');

const router = Router();

router.use(verificarToken);

// GET  /api/v1/notificaciones/configuracion
router.get('/configuracion', autorizarPermiso('notificaciones', 'ver'), NotificacionesController.obtenerConfiguracion);

// PUT  /api/v1/notificaciones/configuracion
router.put('/configuracion', autorizarPermiso('notificaciones', 'editar'), NotificacionesController.actualizarConfiguracion);

// GET  /api/v1/notificaciones/plantillas
router.get('/plantillas', autorizarPermiso('notificaciones', 'ver'), NotificacionesController.listarPlantillas);

// PUT  /api/v1/notificaciones/plantillas/:tipo
router.put('/plantillas/:tipo', autorizarPermiso('notificaciones', 'editar'), NotificacionesController.actualizarPlantilla);

module.exports = router;
