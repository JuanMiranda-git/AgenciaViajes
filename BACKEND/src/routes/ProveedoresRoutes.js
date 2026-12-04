// ==========================================================
// routes/ProveedoresRoutes.js
// Montado en /api/v1/proveedores
// Specs 006 — HU-36, HU-37, HU-38, HU-39, HU-40
// ==========================================================

const { Router } = require('express');
const Controller = require('../controllers/ProveedoresController');
const { verificarToken, autorizarPermiso } = require('../middlewares/autenticacion');

const router = Router();
router.use(verificarToken);

// HU-36: Registrar proveedor
router.post('/', autorizarPermiso('proveedores', 'crear'), Controller.registrarProveedor);

// HU-37: Consultar proveedores
router.get('/', autorizarPermiso('proveedores', 'ver'), Controller.listarProveedores);

// HU-37: Detalle proveedor
router.get('/:id', autorizarPermiso('proveedores', 'ver'), Controller.obtenerProveedor);

// HU-38: Actualizar proveedor
router.put('/:id', autorizarPermiso('proveedores', 'editar'), Controller.actualizarProveedor);

// HU-39: Cambiar estado
router.patch('/:id/estado', autorizarPermiso('proveedores', 'cambiar_estado'), Controller.cambiarEstadoProveedor);

// HU-40: Listar servicios de un proveedor
router.get('/:id/servicios', autorizarPermiso('proveedores', 'ver'), Controller.listarServiciosProveedor);

// HU-40: Registrar servicio en un proveedor
router.post('/:id/servicios', autorizarPermiso('proveedores', 'crear'), Controller.registrarServicioProveedor);

module.exports = router;
