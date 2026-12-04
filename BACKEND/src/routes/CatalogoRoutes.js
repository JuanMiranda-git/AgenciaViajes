/**
 * routes/CatalogoRoutes.js
 * Endpoints publicos del catalogo — Spec 004
 * Montado en /api/v1/catalogo
 * Sin autenticacion requerida.
 */

const { Router } = require('express');
const Controller = require('../controllers/CatalogoController');

const router = Router();

// GET /api/v1/catalogo/paquetes?destino&tipo&desde&hasta&precioMax — HU-28: listar catalogo
router.get('/paquetes', Controller.listar);

// GET /api/v1/catalogo/paquetes/:id/disponibilidad — HU-50: disponibilidad
// (must be before /:id to avoid matching "disponibilidad" as an id)
router.get('/paquetes/:id/disponibilidad', Controller.disponibilidad);

// GET /api/v1/catalogo/paquetes/:id — HU-28: detalle catalogo
router.get('/paquetes/:id', Controller.obtener);

module.exports = router;
