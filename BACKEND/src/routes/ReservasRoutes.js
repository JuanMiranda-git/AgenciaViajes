/**
 * routes/ReservasRoutes.js
 * Endpoints de Reservas — Spec 009
 * Montado en /api/v1/reservas
 *
 * Nota: GET /api/v1/clientes/me/reservas (HU-53) se implementara
 * en ClientesRoutes.js cuando se desarrolle el spec de CRM.
 * El metodo de servicio `misReservas` esta disponible en ReservasController.
 */

const { Router } = require('express');
const Controller = require('../controllers/ReservasController');
const { verificarToken, autorizarPermiso } = require('../middlewares/autenticacion');

const router = Router();

router.use(verificarToken);

// POST   /api/v1/reservas                     — HU-50: crear reserva
router.post('/', autorizarPermiso('reservas', 'crear'), Controller.crear);

// GET    /api/v1/reservas                     — HU-51: panel de reservas
router.get('/', autorizarPermiso('reservas', 'ver'), Controller.listar);

// GET    /api/v1/reservas/:id                 — HU-51: detalle reserva
router.get('/:id', autorizarPermiso('reservas', 'ver'), Controller.obtener);

// PATCH  /api/v1/reservas/:id/confirmacion    — HU-52: confirmar reserva
router.patch('/:id/confirmacion', autorizarPermiso('reservas', 'cambiar_estado'), Controller.confirmar);

// PUT    /api/v1/reservas/:id                 — HU-52: modificar reserva
router.put('/:id', autorizarPermiso('reservas', 'editar'), Controller.actualizar);

// PATCH  /api/v1/reservas/:id/cancelacion     — HU-52/54: cancelar reserva
router.patch('/:id/cancelacion', autorizarPermiso('reservas', 'cambiar_estado'), Controller.cancelar);

// GET    /api/v1/reservas/:id/informe.pdf     — HU-53: generar informe de viaje (stub)
router.get('/:id/informe.pdf', autorizarPermiso('reservas', 'ver'), Controller.informePdf);

// POST   /api/v1/reservas/:id/voucher/envio   — HU-51: reenviar voucher (stub)
router.post('/:id/voucher/envio', autorizarPermiso('reservas', 'ver'), Controller.enviarVoucher);

module.exports = router;
