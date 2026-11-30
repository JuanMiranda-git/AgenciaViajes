// ==========================================================
// routes/VentasRoutes.js
// Define los endpoints del recurso "ventas" y los conecta
// con su respectivo metodo del controller. Este router se monta
// en config/app.js bajo el prefijo "/api/ventas".
// ==========================================================

const express = require('express');
const VentasController = require('../controllers/VentasController');

const routerVenta = express.Router();

// POST   /api/ventas      -> crear un registro
routerVenta.post('/', VentasController.crearVenta);

// GET    /api/ventas      -> listar todos los registros
routerVenta.get('/', VentasController.obtenerVentas);

// GET    /api/ventas/:id  -> obtener un registro por id
routerVenta.get('/:id', VentasController.obtenerVentaPorId);

// PUT    /api/ventas/:id  -> actualizar un registro existente
routerVenta.put('/:id', VentasController.actualizarVenta);

// DELETE /api/ventas/:id  -> eliminar un registro
routerVenta.delete('/:id', VentasController.eliminarVenta);

module.exports = routerVenta;
