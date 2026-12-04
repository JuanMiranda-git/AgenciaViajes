// ==========================================================
// routes/ServiciosProveedorRoutes.js
// Montado en /api/v1/servicios-proveedor
// Specs 006 — HU-40
// ==========================================================

const { Router } = require('express');
const Controller = require('../controllers/ServiciosProveedorController');
const { verificarToken, autorizarPermiso } = require('../middlewares/autenticacion');

const router = Router();
router.use(verificarToken);

// HU-40: Actualizar servicio
router.put('/:id', autorizarPermiso('proveedores', 'editar'), Controller.actualizarServicio);

// HU-40: Inactivar servicio
router.patch('/:id/estado', autorizarPermiso('proveedores', 'cambiar_estado'), Controller.cambiarEstadoServicio);

module.exports = router;
