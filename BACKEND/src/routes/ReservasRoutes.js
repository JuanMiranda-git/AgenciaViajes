// ==========================================================
// routes/ReservasRoutes.js
// Define los endpoints del recurso "reservas" y los conecta
// con su respectivo metodo del controller. Este router se monta
// en config/app.js bajo el prefijo "/api/reservas".
// ==========================================================

const express = require('express');
const ReservasController = require('../controllers/ReservasController');

const routerReserva = express.Router();

// POST   /api/reservas      -> crear un registro
routerReserva.post('/', ReservasController.crearReserva);

// GET    /api/reservas      -> listar todos los registros
routerReserva.get('/', ReservasController.obtenerReservas);

// GET    /api/reservas/:id  -> obtener un registro por id
routerReserva.get('/:id', ReservasController.obtenerReservaPorId);

// PUT    /api/reservas/:id  -> actualizar un registro existente
routerReserva.put('/:id', ReservasController.actualizarReserva);

// DELETE /api/reservas/:id  -> eliminar un registro
routerReserva.delete('/:id', ReservasController.eliminarReserva);

module.exports = routerReserva;
