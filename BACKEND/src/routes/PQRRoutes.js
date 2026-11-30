// ==========================================================
// routes/PQRRoutes.js
// Define los endpoints del recurso "pqr" y los conecta
// con su respectivo metodo del controller. Este router se monta
// en config/app.js bajo el prefijo "/api/pqr".
// ==========================================================

const express = require('express');
const PQRController = require('../controllers/PQRController');

const routerPQR = express.Router();

// POST   /api/pqr      -> crear un registro
routerPQR.post('/', PQRController.crearPQR);

// GET    /api/pqr      -> listar todos los registros
routerPQR.get('/', PQRController.obtenerPQR);

// GET    /api/pqr/:id  -> obtener un registro por id
routerPQR.get('/:id', PQRController.obtenerPQRPorId);

// PUT    /api/pqr/:id  -> actualizar un registro existente
routerPQR.put('/:id', PQRController.actualizarPQR);

// DELETE /api/pqr/:id  -> eliminar un registro
routerPQR.delete('/:id', PQRController.eliminarPQR);

module.exports = routerPQR;
