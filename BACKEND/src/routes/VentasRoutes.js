/**
 * routes/VentasRoutes.js
 * Endpoints de Ventas y Pagos — Spec 011
 * Montado en /api/v1/ventas
 */

const { Router } = require('express');
const Controller = require('../controllers/VentasController');
const { verificarToken, autorizarPermiso } = require('../middlewares/autenticacion');

const router = Router();

router.use(verificarToken);

// POST   /api/v1/ventas                       — HU-59: registrar venta sobre reserva confirmada
router.post('/', autorizarPermiso('ventas', 'crear'), Controller.crear);

// GET    /api/v1/ventas                       — HU-61: historial de ventas
router.get('/', autorizarPermiso('ventas', 'ver'), Controller.listar);

// GET    /api/v1/ventas/:id                   — HU-61: detalle venta
router.get('/:id', autorizarPermiso('ventas', 'ver'), Controller.obtener);

// POST   /api/v1/ventas/:id/pagos             — HU-60: registrar pago/abono
router.post('/:id/pagos', autorizarPermiso('ventas', 'crear'), Controller.registrarPago);

// PATCH  /api/v1/ventas/:id/anulacion         — HU-62: anular venta
router.patch('/:id/anulacion', autorizarPermiso('ventas', 'cambiar_estado'), Controller.anular);

// GET    /api/v1/ventas/:id/comprobante.pdf   — HU-59: descargar comprobante (stub)
router.get('/:id/comprobante.pdf', autorizarPermiso('ventas', 'ver'), Controller.comprobantePdf);

module.exports = router;
