const { Router } = require('express');
const RolesController = require('../controllers/RolesController');
const { verificarToken, autorizarPermiso } = require('../middlewares/autenticacion');

const router = Router();

// Todas las rutas de roles requieren token valido.
router.use(verificarToken);

// POST   /api/v1/roles                           — HU-01: crear rol
router.post('/', autorizarPermiso('roles', 'crear'), RolesController.crear);

// GET    /api/v1/roles?page&limit&q&estado        — HU-03: listar y filtrar
router.get('/', autorizarPermiso('roles', 'ver'), RolesController.listar);

// GET    /api/v1/roles/:id                        — HU-05: detalle del rol
router.get('/:id', autorizarPermiso('roles', 'ver'), RolesController.detalle);

// PUT    /api/v1/roles/:id                        — HU-02: editar rol
router.put('/:id', autorizarPermiso('roles', 'editar'), RolesController.actualizar);

// PATCH  /api/v1/roles/:id/estado                 — HU-04: cambiar estado
router.patch('/:id/estado', autorizarPermiso('roles', 'cambiar_estado'), RolesController.cambiarEstado);

// POST   /api/v1/roles/:id/modulos                — HU-06: asignar modulo
router.post('/:id/modulos', autorizarPermiso('roles', 'editar'), RolesController.asignarModulo);

// GET    /api/v1/roles/:id/modulos                — HU-07: listar modulos del rol
router.get('/:id/modulos', autorizarPermiso('roles', 'ver'), RolesController.listarModulos);

// DELETE /api/v1/roles/:id/modulos/:idModulo      — HU-08: retirar modulo
router.delete('/:id/modulos/:idModulo', autorizarPermiso('roles', 'editar'), RolesController.retirarModulo);

module.exports = router;
