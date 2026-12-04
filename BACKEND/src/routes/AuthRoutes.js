const { Router } = require('express');
const AuthController = require('../controllers/AuthController');
const { verificarToken } = require('../middlewares/autenticacion');

const router = Router();

// POST /api/v1/auth/login — HU-16
router.post('/login', AuthController.login);

// POST /api/v1/auth/logout — HU-17 (requiere token valido)
router.post('/logout', verificarToken, AuthController.logout);

// POST /api/v1/auth/recuperar — HU-18
router.post('/recuperar', AuthController.recuperar);

// POST /api/v1/auth/restablecer — HU-19
router.post('/restablecer', AuthController.restablecer);

// POST /api/v1/auth/registro — HU-20
router.post('/registro', AuthController.registro);

module.exports = router;
