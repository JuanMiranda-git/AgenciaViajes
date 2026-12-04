// ==========================================================
// routes/TokensRevocadosRoutes.js
// Define los endpoints del recurso "tokens-revocados" y los conecta
// con su respectivo metodo del controller. Este router se monta
// en config/app.js bajo el prefijo "/api/tokens-revocados".
// ==========================================================

const express = require('express');
const TokensRevocadosController = require('../controllers/TokensRevocadosController');

const routerTokenRevocado = express.Router();

// POST   /api/tokens-revocados      -> crear un registro
routerTokenRevocado.post('/', TokensRevocadosController.crearTokenRevocado);

// GET    /api/tokens-revocados      -> listar todos los registros
routerTokenRevocado.get('/', TokensRevocadosController.obtenerTokensRevocados);

// GET    /api/tokens-revocados/:id  -> obtener un registro por id
routerTokenRevocado.get('/:id', TokensRevocadosController.obtenerTokenRevocadoPorId);

// PUT    /api/tokens-revocados/:id  -> actualizar un registro existente
routerTokenRevocado.put('/:id', TokensRevocadosController.actualizarTokenRevocado);

// DELETE /api/tokens-revocados/:id  -> eliminar un registro
routerTokenRevocado.delete('/:id', TokensRevocadosController.eliminarTokenRevocado);

module.exports = routerTokenRevocado;
