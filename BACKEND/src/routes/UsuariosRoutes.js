const { Router } = require('express');
const UsuariosController = require('../controllers/UsuariosController');
const { verificarToken, autorizarPermiso } = require('../middlewares/autenticacion');

const router = Router();

router.use(verificarToken);

// POST   /api/v1/usuarios                        — HU-09: crear usuario
router.post('/', autorizarPermiso('usuarios', 'crear'), UsuariosController.crear);

// GET    /api/v1/usuarios?page&limit&q&estado&rol — HU-10 / HU-11
router.get('/', autorizarPermiso('usuarios', 'ver'), UsuariosController.listar);

// GET    /api/v1/usuarios/:id                     — HU-13: detalle
router.get('/:id', autorizarPermiso('usuarios', 'ver'), UsuariosController.detalle);

// PUT    /api/v1/usuarios/:id                     — HU-12: editar
router.put('/:id', autorizarPermiso('usuarios', 'editar'), UsuariosController.actualizar);

// PATCH  /api/v1/usuarios/:id/estado              — HU-14: cambiar estado
router.patch('/:id/estado', autorizarPermiso('usuarios', 'cambiar_estado'), UsuariosController.cambiarEstado);

module.exports = router;
