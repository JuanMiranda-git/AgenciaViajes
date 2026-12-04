// ==========================================================
// routes/PagosRoutes.js
// Define los endpoints del recurso "pagos" y los conecta
// con su respectivo metodo del controller. Este router se monta
// en config/app.js bajo el prefijo "/api/pagos".
// ==========================================================

const express = require('express');
const PagosController = require('../controllers/PagosController');

const routerPago = express.Router();

// POST   /api/pagos      -> crear un registro
routerPago.post('/', PagosController.crearPago);

// GET    /api/pagos      -> listar todos los registros
routerPago.get('/', PagosController.obtenerPagos);

// GET    /api/pagos/:id  -> obtener un registro por id
routerPago.get('/:id', PagosController.obtenerPagoPorId);

// PUT    /api/pagos/:id  -> actualizar un registro existente
routerPago.put('/:id', PagosController.actualizarPago);

// DELETE /api/pagos/:id  -> eliminar un registro
routerPago.delete('/:id', PagosController.eliminarPago);

module.exports = routerPago;
