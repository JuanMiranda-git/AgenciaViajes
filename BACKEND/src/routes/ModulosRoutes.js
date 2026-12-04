// ==========================================================
// routes/ModulosRoutes.js
// Define los endpoints del recurso "modulos" y los conecta
// con su respectivo metodo del controller. Este router se monta
// en config/app.js bajo el prefijo "/api/modulos".
// ==========================================================

const express = require('express');
const ModulosController = require('../controllers/ModulosController');

const routerModulo = express.Router();

// POST   /api/modulos      -> crear un registro
routerModulo.post('/', ModulosController.crearModulo);

// GET    /api/modulos      -> listar todos los registros
routerModulo.get('/', ModulosController.obtenerModulos);

// GET    /api/modulos/:id  -> obtener un registro por id
routerModulo.get('/:id', ModulosController.obtenerModuloPorId);

// PUT    /api/modulos/:id  -> actualizar un registro existente
routerModulo.put('/:id', ModulosController.actualizarModulo);

// DELETE /api/modulos/:id  -> eliminar un registro
routerModulo.delete('/:id', ModulosController.eliminarModulo);

module.exports = routerModulo;
