/**
 * routes/ItinerariosRoutes.js
 * Endpoints de Itinerarios — Spec 005
 * Montado en /api/v1/itinerarios
 */

const { Router } = require('express');
const Controller = require('../controllers/ItinerariosController');
const { verificarToken, autorizarPermiso } = require('../middlewares/autenticacion');

const router = Router();

router.use(verificarToken);

// GET    /api/v1/itinerarios?page&limit&paquete&estado — HU-30/31: listar/buscar
router.get('/', autorizarPermiso('/itinerarios', 'ver'), Controller.listar);

// GET    /api/v1/itinerarios/:id                       — HU-33: detalle
router.get('/:id', autorizarPermiso('/itinerarios', 'ver'), Controller.obtener);

// PUT    /api/v1/itinerarios/:id                       — HU-32: editar
router.put('/:id', autorizarPermiso('/itinerarios', 'editar'), Controller.actualizar);

// PATCH  /api/v1/itinerarios/:id/estado                — HU-34: cambiar estado
router.patch('/:id/estado', autorizarPermiso('/itinerarios', 'cambiar_estado'), Controller.cambiarEstado);

// POST   /api/v1/itinerarios/:id/actividades           — HU-35: agregar actividad
router.post('/:id/actividades', autorizarPermiso('/itinerarios', 'editar'), Controller.agregarActividad);

module.exports = router;
