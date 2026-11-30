// ==========================================================
// routes/CategoriasInteresRoutes.js
// Define los endpoints del recurso "categorias-interes" y los conecta
// con su respectivo metodo del controller. Este router se monta
// en config/app.js bajo el prefijo "/api/categorias-interes".
// ==========================================================

const express = require('express');
const CategoriasInteresController = require('../controllers/CategoriasInteresController');

const routerCategoriaInteres = express.Router();

// POST   /api/categorias-interes      -> crear un registro
routerCategoriaInteres.post('/', CategoriasInteresController.crearCategoriaInteres);

// GET    /api/categorias-interes      -> listar todos los registros
routerCategoriaInteres.get('/', CategoriasInteresController.obtenerCategoriasInteres);

// GET    /api/categorias-interes/:id  -> obtener un registro por id
routerCategoriaInteres.get('/:id', CategoriasInteresController.obtenerCategoriaInteresPorId);

// PUT    /api/categorias-interes/:id  -> actualizar un registro existente
routerCategoriaInteres.put('/:id', CategoriasInteresController.actualizarCategoriaInteres);

// DELETE /api/categorias-interes/:id  -> eliminar un registro
routerCategoriaInteres.delete('/:id', CategoriasInteresController.eliminarCategoriaInteres);

module.exports = routerCategoriaInteres;
