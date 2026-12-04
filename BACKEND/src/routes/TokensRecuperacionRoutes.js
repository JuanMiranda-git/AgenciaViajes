// ==========================================================
// routes/TokensRecuperacionRoutes.js
// Define los endpoints del recurso "tokens-recuperacion" y los conecta
// con su respectivo metodo del controller. Este router se monta
// en config/app.js bajo el prefijo "/api/tokens-recuperacion".
// ==========================================================

const express = require('express');
const TokensRecuperacionController = require('../controllers/TokensRecuperacionController');

const routerTokenRecuperacion = express.Router();

// POST   /api/tokens-recuperacion      -> crear un registro
routerTokenRecuperacion.post('/', TokensRecuperacionController.crearTokenRecuperacion);

// GET    /api/tokens-recuperacion      -> listar todos los registros
routerTokenRecuperacion.get('/', TokensRecuperacionController.obtenerTokensRecuperacion);

// GET    /api/tokens-recuperacion/:id  -> obtener un registro por id
routerTokenRecuperacion.get('/:id', TokensRecuperacionController.obtenerTokenRecuperacionPorId);

// PUT    /api/tokens-recuperacion/:id  -> actualizar un registro existente
routerTokenRecuperacion.put('/:id', TokensRecuperacionController.actualizarTokenRecuperacion);

// DELETE /api/tokens-recuperacion/:id  -> eliminar un registro
routerTokenRecuperacion.delete('/:id', TokensRecuperacionController.eliminarTokenRecuperacion);

module.exports = routerTokenRecuperacion;
