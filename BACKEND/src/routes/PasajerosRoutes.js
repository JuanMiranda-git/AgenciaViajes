// ==========================================================
// routes/PasajerosRoutes.js
// Define los endpoints del recurso "pasajeros" y los conecta
// con su respectivo metodo del controller. Este router se monta
// en config/app.js bajo el prefijo "/api/pasajeros".
// ==========================================================

const express = require('express');
const PasajerosController = require('../controllers/PasajerosController');

const routerPasajero = express.Router();

// POST   /api/pasajeros      -> crear un registro
routerPasajero.post('/', PasajerosController.crearPasajero);

// GET    /api/pasajeros      -> listar todos los registros
routerPasajero.get('/', PasajerosController.obtenerPasajeros);

// GET    /api/pasajeros/:id  -> obtener un registro por id
routerPasajero.get('/:id', PasajerosController.obtenerPasajeroPorId);

// PUT    /api/pasajeros/:id  -> actualizar un registro existente
routerPasajero.put('/:id', PasajerosController.actualizarPasajero);

// DELETE /api/pasajeros/:id  -> eliminar un registro
routerPasajero.delete('/:id', PasajerosController.eliminarPasajero);

module.exports = routerPasajero;
