// ==========================================================
// routes/InteraccionesRoutes.js
// Define los endpoints del recurso "interacciones" y los conecta
// con su respectivo metodo del controller. Este router se monta
// en config/app.js bajo el prefijo "/api/interacciones".
// ==========================================================

const express = require('express');
const InteraccionesController = require('../controllers/InteraccionesController');

const routerInteraccion = express.Router();

// POST   /api/interacciones      -> crear un registro
routerInteraccion.post('/', InteraccionesController.crearInteraccion);

// GET    /api/interacciones      -> listar todos los registros
routerInteraccion.get('/', InteraccionesController.obtenerInteracciones);

// GET    /api/interacciones/:id  -> obtener un registro por id
routerInteraccion.get('/:id', InteraccionesController.obtenerInteraccionPorId);

// PUT    /api/interacciones/:id  -> actualizar un registro existente
routerInteraccion.put('/:id', InteraccionesController.actualizarInteraccion);

// DELETE /api/interacciones/:id  -> eliminar un registro
routerInteraccion.delete('/:id', InteraccionesController.eliminarInteraccion);

module.exports = routerInteraccion;
