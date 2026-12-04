// ==========================================================
// routes/OtrosiesRoutes.js
// Define los endpoints del recurso "otrosies" y los conecta
// con su respectivo metodo del controller. Este router se monta
// en config/app.js bajo el prefijo "/api/otrosies".
// ==========================================================

const express = require('express');
const OtrosiesController = require('../controllers/OtrosiesController');

const routerOtrosi = express.Router();

// POST   /api/otrosies      -> crear un registro
routerOtrosi.post('/', OtrosiesController.crearOtrosi);

// GET    /api/otrosies      -> listar todos los registros
routerOtrosi.get('/', OtrosiesController.obtenerOtrosies);

// GET    /api/otrosies/:id  -> obtener un registro por id
routerOtrosi.get('/:id', OtrosiesController.obtenerOtrosiPorId);

// PUT    /api/otrosies/:id  -> actualizar un registro existente
routerOtrosi.put('/:id', OtrosiesController.actualizarOtrosi);

// DELETE /api/otrosies/:id  -> eliminar un registro
routerOtrosi.delete('/:id', OtrosiesController.eliminarOtrosi);

module.exports = routerOtrosi;
