// ==========================================================
// routes/EncuestasRoutes.js
// Define los endpoints del recurso "encuestas" y los conecta
// con su respectivo metodo del controller. Este router se monta
// en config/app.js bajo el prefijo "/api/encuestas".
// ==========================================================

const express = require('express');
const EncuestasController = require('../controllers/EncuestasController');

const routerEncuesta = express.Router();

// POST   /api/encuestas      -> crear un registro
routerEncuesta.post('/', EncuestasController.crearEncuesta);

// GET    /api/encuestas      -> listar todos los registros
routerEncuesta.get('/', EncuestasController.obtenerEncuestas);

// GET    /api/encuestas/:id  -> obtener un registro por id
routerEncuesta.get('/:id', EncuestasController.obtenerEncuestaPorId);

// PUT    /api/encuestas/:id  -> actualizar un registro existente
routerEncuesta.put('/:id', EncuestasController.actualizarEncuesta);

// DELETE /api/encuestas/:id  -> eliminar un registro
routerEncuesta.delete('/:id', EncuestasController.eliminarEncuesta);

module.exports = routerEncuesta;
