// ==========================================================
// routes/PermisosRoutes.js
// Define los endpoints del recurso "permisos" y los conecta
// con su respectivo metodo del controller. Este router se monta
// en config/app.js bajo el prefijo "/api/permisos".
// ==========================================================

const express = require('express');
const PermisosController = require('../controllers/PermisosController');

const routerPermiso = express.Router();

// POST   /api/permisos      -> crear un registro
routerPermiso.post('/', PermisosController.crearPermiso);

// GET    /api/permisos      -> listar todos los registros
routerPermiso.get('/', PermisosController.obtenerPermisos);

// GET    /api/permisos/:id  -> obtener un registro por id
routerPermiso.get('/:id', PermisosController.obtenerPermisoPorId);

// PUT    /api/permisos/:id  -> actualizar un registro existente
routerPermiso.put('/:id', PermisosController.actualizarPermiso);

// DELETE /api/permisos/:id  -> eliminar un registro
routerPermiso.delete('/:id', PermisosController.eliminarPermiso);

module.exports = routerPermiso;
