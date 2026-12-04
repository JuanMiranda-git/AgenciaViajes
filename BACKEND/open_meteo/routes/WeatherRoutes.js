/**
 * open_meteo/routes/WeatherRoutes.js
 * ---------------------------------------------------------------------
 * Router del endpoint generico GET /api/weather.
 *
 * Los endpoints de paquetes e itinerarios se agregan en sus routers
 * existentes (src/routes/PaquetesTuristicosRoutes.js y
 * src/routes/ItinerariosRoutes.js) para conservar la ruta anidada.
 */

const express = require('express');
const WeatherController = require('../controllers/WeatherController');

const router = express.Router();

// GET /api/weather
router.get('/', WeatherController.obtenerClima);

module.exports = router;
