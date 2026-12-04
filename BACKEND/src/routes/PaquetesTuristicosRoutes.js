/**
 * routes/PaquetesTuristicosRoutes.js
 * Endpoints autenticados de Paquetes Turisticos — Spec 004
 * Montado en /api/v1/paquetes
 */

const { Router } = require('express');
const Controller = require('../controllers/PaquetesTuristicosController');
const { verificarToken, autorizarPermiso } = require('../middlewares/autenticacion');

const router = Router();

router.use(verificarToken);

// POST   /api/v1/paquetes                          — HU-21: crear paquete
router.post('/', autorizarPermiso('/paquetes', 'crear'), Controller.crear);

// GET    /api/v1/paquetes?page&limit&q&estado       — HU-22/23: listar/buscar
router.get('/', autorizarPermiso('/paquetes', 'ver'), Controller.listar);

// GET    /api/v1/paquetes/:id                       — HU-24/25: detalle
router.get('/:id', autorizarPermiso('/paquetes', 'ver'), Controller.obtener);

// PUT    /api/v1/paquetes/:id                       — HU-24: editar
router.put('/:id', autorizarPermiso('/paquetes', 'editar'), Controller.actualizar);

// PATCH  /api/v1/paquetes/:id/estado                — HU-26: cambiar estado
router.patch('/:id/estado', autorizarPermiso('/paquetes', 'cambiar_estado'), Controller.cambiarEstado);

// POST   /api/v1/paquetes/:id/servicios             — HU-27: asociar servicio
router.post('/:id/servicios', autorizarPermiso('/paquetes', 'editar'), Controller.asociarServicio);

// DELETE /api/v1/paquetes/:id/servicios/:idServicio — HU-27: eliminar servicio
router.delete('/:id/servicios/:idServicio', autorizarPermiso('/paquetes', 'editar'), Controller.eliminarServicio);

// POST   /api/v1/paquetes/:id/itinerarios           — HU-29: crear itinerario anidado
router.post('/:id/itinerarios', autorizarPermiso('/paquetes', 'editar'), Controller.crearItinerario);

// GET    /api/v1/paquetes/:id/transportes           — HU-49: listar transportes
router.get('/:id/transportes', autorizarPermiso('/paquetes', 'ver'), Controller.listarTransportes);

// POST   /api/v1/paquetes/:id/transportes           — HU-49: programar transporte
router.post('/:id/transportes', autorizarPermiso('/paquetes', 'editar'), Controller.programarTransporte);

module.exports = router;
