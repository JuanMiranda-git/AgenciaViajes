// ==========================================================
// routes/PaquetesTuristicosRoutes.js
// Define los endpoints del recurso "paquetes-turisticos" y los conecta
// con su respectivo metodo del controller. Este router se monta
// en config/app.js bajo el prefijo "/api/paquetes-turisticos".
// ==========================================================

const express = require('express');
const PaquetesTuristicosController = require('../controllers/PaquetesTuristicosController');
const WeatherController = require('../../open_meteo/controllers/WeatherController');

const routerPaqueteTuristico = express.Router();

// POST   /api/paquetes-turisticos      -> crear un registro
routerPaqueteTuristico.post('/', PaquetesTuristicosController.crearPaqueteTuristico);

// GET    /api/paquetes-turisticos      -> listar todos los registros
routerPaqueteTuristico.get('/', PaquetesTuristicosController.obtenerPaquetesTuristicos);

// GET    /api/paquetes-turisticos/:id/weather -> clima del paquete
routerPaqueteTuristico.get('/:id/weather', WeatherController.obtenerClimaPaquete);

// GET    /api/paquetes-turisticos/:id  -> obtener un registro por id
routerPaqueteTuristico.get('/:id', PaquetesTuristicosController.obtenerPaqueteTuristicoPorId);

// PUT    /api/paquetes-turisticos/:id  -> actualizar un registro existente
routerPaqueteTuristico.put('/:id', PaquetesTuristicosController.actualizarPaqueteTuristico);

// DELETE /api/paquetes-turisticos/:id  -> eliminar un registro
routerPaqueteTuristico.delete('/:id', PaquetesTuristicosController.eliminarPaqueteTuristico);

module.exports = routerPaqueteTuristico;
