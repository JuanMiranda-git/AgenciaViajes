// ==========================================================
// routes/ItinerariosRoutes.js
// Define los endpoints del recurso "itinerarios" y los conecta
// con su respectivo metodo del controller. Este router se monta
// en config/app.js bajo el prefijo "/api/itinerarios".
// ==========================================================

const express = require('express');
const ItinerariosController = require('../controllers/ItinerariosController');
const WeatherController = require('../../open_meteo/controllers/WeatherController');

const routerItinerario = express.Router();

// POST   /api/itinerarios      -> crear un registro
routerItinerario.post('/', ItinerariosController.crearItinerario);

// GET    /api/itinerarios      -> listar todos los registros
routerItinerario.get('/', ItinerariosController.obtenerItinerarios);

// GET    /api/itinerarios/:id/weather -> clima del itinerario
routerItinerario.get('/:id/weather', WeatherController.obtenerClimaItinerario);

// GET    /api/itinerarios/:id  -> obtener un registro por id
routerItinerario.get('/:id', ItinerariosController.obtenerItinerarioPorId);

// PUT    /api/itinerarios/:id  -> actualizar un registro existente
routerItinerario.put('/:id', ItinerariosController.actualizarItinerario);

// DELETE /api/itinerarios/:id  -> eliminar un registro
routerItinerario.delete('/:id', ItinerariosController.eliminarItinerario);

module.exports = routerItinerario;
