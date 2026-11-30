// ==========================================================
// routes/TransportesRoutes.js
// Define los endpoints del recurso "transportes" y los conecta
// con su respectivo metodo del controller. Este router se monta
// en config/app.js bajo el prefijo "/api/transportes".
// ==========================================================

const express = require('express');
const TransportesController = require('../controllers/TransportesController');

const routerTransporte = express.Router();

// POST   /api/transportes      -> crear un registro
routerTransporte.post('/', TransportesController.crearTransporte);

// GET    /api/transportes      -> listar todos los registros
routerTransporte.get('/', TransportesController.obtenerTransportes);

// GET    /api/transportes/:id  -> obtener un registro por id
routerTransporte.get('/:id', TransportesController.obtenerTransportePorId);

// PUT    /api/transportes/:id  -> actualizar un registro existente
routerTransporte.put('/:id', TransportesController.actualizarTransporte);

// DELETE /api/transportes/:id  -> eliminar un registro
routerTransporte.delete('/:id', TransportesController.eliminarTransporte);

module.exports = routerTransporte;
