// ==========================================================
// routes/ClienteCategoriasRoutes.js
// Define los endpoints del recurso "cliente-categorias" y los
// conecta con su respectivo metodo del controller. Este router se
// monta en config/app.js bajo el prefijo "/api/cliente-categorias".
// La relacion usa una clave compuesta: /:idCliente/:idCategoria.
// ==========================================================

const express = require('express');
const ClienteCategoriasController = require('../controllers/ClienteCategoriasController');

const routerClienteCategoria = express.Router();

// POST   /api/cliente-categorias                          -> crear una relacion
routerClienteCategoria.post('/', ClienteCategoriasController.crearClienteCategoria);

// GET    /api/cliente-categorias                          -> listar todas las relaciones
routerClienteCategoria.get('/', ClienteCategoriasController.obtenerClienteCategorias);

// GET    /api/cliente-categorias/:idCliente/:idCategoria  -> obtener una relacion
routerClienteCategoria.get('/:idCliente/:idCategoria', ClienteCategoriasController.obtenerClienteCategoriaPorIds);

// DELETE /api/cliente-categorias/:idCliente/:idCategoria  -> eliminar una relacion
routerClienteCategoria.delete('/:idCliente/:idCategoria', ClienteCategoriasController.eliminarClienteCategoria);

module.exports = routerClienteCategoria;
