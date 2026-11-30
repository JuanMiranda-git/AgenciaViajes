// ==========================================================
// routes/UsuariosRoutes.js
// Define los endpoints del recurso "usuarios" y los conecta
// con su respectivo metodo del controller. Este router se monta
// en config/app.js bajo el prefijo "/api/usuarios".
// ==========================================================

const express = require('express');
const UsuariosController = require('../controllers/UsuariosController');

const routerUsuario = express.Router();

// POST   /api/usuarios      -> crear un usuario
routerUsuario.post('/', UsuariosController.crearUsuario);

// GET    /api/usuarios      -> listar todos los usuarios
routerUsuario.get('/', UsuariosController.obtenerUsuarios);

// GET    /api/usuarios/:id  -> obtener una persona por id
routerUsuario.get('/:id', UsuariosController.obtenerUsuarioPorId);

// PUT    /api/usuarios/:id  -> actualizar una persona existente
routerUsuario.put('/:id', UsuariosController.actualizarUsuario);

// DELETE /api/usuarios/:id  -> eliminar una persona
routerUsuario.delete('/:id', UsuariosController.eliminarUsuario);

module.exports = routerUsuario;