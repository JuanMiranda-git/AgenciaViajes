// ==========================================================
// routes/ServiciosProveedorRoutes.js
// Define los endpoints del recurso "servicios-proveedor" y los conecta
// con su respectivo metodo del controller. Este router se monta
// en config/app.js bajo el prefijo "/api/servicios-proveedor".
// ==========================================================

const express = require('express');
const ServiciosProveedorController = require('../controllers/ServiciosProveedorController');

const routerServicioProveedor = express.Router();

// POST   /api/servicios-proveedor      -> crear un registro
routerServicioProveedor.post('/', ServiciosProveedorController.crearServicioProveedor);

// GET    /api/servicios-proveedor      -> listar todos los registros
routerServicioProveedor.get('/', ServiciosProveedorController.obtenerServiciosProveedor);

// GET    /api/servicios-proveedor/:id  -> obtener un registro por id
routerServicioProveedor.get('/:id', ServiciosProveedorController.obtenerServicioProveedorPorId);

// PUT    /api/servicios-proveedor/:id  -> actualizar un registro existente
routerServicioProveedor.put('/:id', ServiciosProveedorController.actualizarServicioProveedor);

// DELETE /api/servicios-proveedor/:id  -> eliminar un registro
routerServicioProveedor.delete('/:id', ServiciosProveedorController.eliminarServicioProveedor);

module.exports = routerServicioProveedor;
