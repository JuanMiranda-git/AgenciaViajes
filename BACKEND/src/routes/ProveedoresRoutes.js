// ==========================================================
// routes/ProveedoresRoutes.js
// Define los endpoints del recurso "proveedores" y los conecta
// con su respectivo metodo del controller. Este router se monta
// en config/app.js bajo el prefijo "/api/proveedores".
// ==========================================================

const express = require('express');
const ProveedoresController = require('../controllers/ProveedoresController');

const routerProveedor = express.Router();

// POST   /api/proveedores      -> crear un registro
routerProveedor.post('/', ProveedoresController.crearProveedor);

// GET    /api/proveedores      -> listar todos los registros
routerProveedor.get('/', ProveedoresController.obtenerProveedores);

// GET    /api/proveedores/:id  -> obtener un registro por id
routerProveedor.get('/:id', ProveedoresController.obtenerProveedorPorId);

// PUT    /api/proveedores/:id  -> actualizar un registro existente
routerProveedor.put('/:id', ProveedoresController.actualizarProveedor);

// DELETE /api/proveedores/:id  -> eliminar un registro
routerProveedor.delete('/:id', ProveedoresController.eliminarProveedor);

module.exports = routerProveedor;
