/**
 * routes/ActividadesItinerarioRoutes.js
 * Endpoints de Actividades de Itinerario — Spec 005
 * Montado en /api/v1/actividades-itinerario
 * HU-35: actualizar y eliminar actividades
 */

const { Router } = require('express');
const Controller = require('../controllers/ActividadesItinerarioController');
const { verificarToken, autorizarPermiso } = require('../middlewares/autenticacion');

const router = Router();

router.use(verificarToken);

// PUT    /api/v1/actividades-itinerario/:id — HU-35: actualizar actividad
router.put('/:id', autorizarPermiso('/itinerarios', 'editar'), Controller.actualizar);

// DELETE /api/v1/actividades-itinerario/:id — HU-35: eliminar actividad
router.delete('/:id', autorizarPermiso('/itinerarios', 'editar'), Controller.eliminar);

module.exports = router;
