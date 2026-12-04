// ==========================================================
// routes/ClientesRoutes.js
// HU-66, HU-65, HU-63, HU-64, HU-53, HU-67: CRM - Clientes
// Montado en app.js bajo /api/v1/clientes
//
// IMPORTANTE: Las rutas /me deben ir ANTES de /:id para que
// Express no trate "me" como parametro dinamico.
// ==========================================================

const { Router } = require('express');
const ClientesController = require('../controllers/ClientesController');
const PQRController = require('../controllers/PQRController');
const { verificarToken, autorizarPermiso } = require('../middlewares/autenticacion');

const router = Router();

router.use(verificarToken);

// --- Rutas /me (ANTES de /:id) ---

// GET /api/v1/clientes/me — cliente ve su propio perfil
router.get('/me', ClientesController.obtenerPropioCliente);

// PUT /api/v1/clientes/me — cliente actualiza su propio perfil
router.put('/me', ClientesController.actualizarPropioCliente);

// GET /api/v1/clientes/me/reservas — HU-53
router.get('/me/reservas', ClientesController.obtenerPropioClienteReservas);

// GET /api/v1/clientes/me/pqr — HU-67
router.get('/me/pqr', PQRController.listarPropios);

// --- Rutas administrativas ---

// POST /api/v1/clientes — HU-66
router.post('/', autorizarPermiso('clientes', 'crear'), ClientesController.crear);

// GET /api/v1/clientes?q&categoria&pagina&limite — HU-66
router.get('/', autorizarPermiso('clientes', 'ver'), ClientesController.listar);

// GET /api/v1/clientes/:id — HU-66
router.get('/:id', autorizarPermiso('clientes', 'ver'), ClientesController.detalle);

// PUT /api/v1/clientes/:id — HU-66
router.put('/:id', autorizarPermiso('clientes', 'editar'), ClientesController.actualizar);

// GET /api/v1/clientes/:id/historial — HU-65
router.get('/:id/historial', autorizarPermiso('clientes', 'ver'), ClientesController.historial);

// POST /api/v1/clientes/:id/interacciones — HU-63
router.post('/:id/interacciones', autorizarPermiso('clientes', 'editar'), ClientesController.registrarInteraccion);

// PUT /api/v1/clientes/:id/categorias — HU-64
router.put('/:id/categorias', autorizarPermiso('clientes', 'editar'), ClientesController.setCategorias);

module.exports = router;
