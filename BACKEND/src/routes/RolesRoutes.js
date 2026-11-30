// ==========================================================
// routes/RolesRoutes.js
// Define los endpoints del recurso "roles" y los conecta
// con su respectivo metodo del controller. Este router se monta
// en config/app.js bajo el prefijo "/api/roles".
// ==========================================================

const express = require('express');
const RolesController = require('../controllers/RolesController');

const routerRol = express.Router();

// POST   /api/roles      -> crear un registro
routerRol.post('/', RolesController.crearRol);

// GET    /api/roles      -> listar todos los registros
routerRol.get('/', RolesController.obtenerRoles);

// GET    /api/roles/:id  -> obtener un registro por id
routerRol.get('/:id', RolesController.obtenerRolPorId);

// PUT    /api/roles/:id  -> actualizar un registro existente
routerRol.put('/:id', RolesController.actualizarRol);

// DELETE /api/roles/:id  -> eliminar un registro
routerRol.delete('/:id', RolesController.eliminarRol);

module.exports = routerRol;
