// ==========================================================
// routes/ClientesRoutes.js
// Define los endpoints del recurso "clientes" y los conecta
// con su respectivo metodo del controller. Este router se monta
// en config/app.js bajo el prefijo "/api/clientes".
// ==========================================================

const express = require('express');
const ClientesController = require('../controllers/ClientesController');

const routerCliente = express.Router();

// POST   /api/clientes      -> crear un registro
routerCliente.post('/', ClientesController.crearCliente);

// GET    /api/clientes      -> listar todos los registros
routerCliente.get('/', ClientesController.obtenerClientes);

// GET    /api/clientes/:id  -> obtener un registro por id
routerCliente.get('/:id', ClientesController.obtenerClientePorId);

// PUT    /api/clientes/:id  -> actualizar un registro existente
routerCliente.put('/:id', ClientesController.actualizarCliente);

// DELETE /api/clientes/:id  -> eliminar un registro
routerCliente.delete('/:id', ClientesController.eliminarCliente);

module.exports = routerCliente;
