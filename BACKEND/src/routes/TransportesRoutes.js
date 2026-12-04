// ==========================================================
// routes/TransportesRoutes.js
// Montado en /api/v1/transportes
// Specs 008 — HU-45, HU-46, HU-48
// ==========================================================

const { Router } = require('express');
const Controller = require('../controllers/TransportesController');
const { verificarToken, autorizarPermiso } = require('../middlewares/autenticacion');

const router = Router();
router.use(verificarToken);

// HU-45: Registrar transporte
router.post('/', autorizarPermiso('transportes', 'crear'), Controller.registrarTransporte);

// HU-46: Consultar transportes
router.get('/', autorizarPermiso('transportes', 'ver'), Controller.listarTransportes);

// HU-46: Detalle transporte
router.get('/:id', autorizarPermiso('transportes', 'ver'), Controller.obtenerTransporte);

// HU-48: Actualizar transporte
router.put('/:id', autorizarPermiso('transportes', 'editar'), Controller.actualizarTransporte);

// HU-48: Inactivar transporte
router.patch('/:id/estado', autorizarPermiso('transportes', 'cambiar_estado'), Controller.cambiarEstadoTransporte);

module.exports = router;
