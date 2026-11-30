// ==========================================================
// routes/ActividadesItinerarioRoutes.js
// Define los endpoints del recurso "actividades-itinerario" y los conecta
// con su respectivo metodo del controller. Este router se monta
// en config/app.js bajo el prefijo "/api/actividades-itinerario".
// ==========================================================

const express = require('express');
const ActividadesItinerarioController = require('../controllers/ActividadesItinerarioController');

const routerActividadItinerario = express.Router();

// POST   /api/actividades-itinerario      -> crear un registro
routerActividadItinerario.post('/', ActividadesItinerarioController.crearActividadItinerario);

// GET    /api/actividades-itinerario      -> listar todos los registros
routerActividadItinerario.get('/', ActividadesItinerarioController.obtenerActividadesItinerario);

// GET    /api/actividades-itinerario/:id  -> obtener un registro por id
routerActividadItinerario.get('/:id', ActividadesItinerarioController.obtenerActividadItinerarioPorId);

// PUT    /api/actividades-itinerario/:id  -> actualizar un registro existente
routerActividadItinerario.put('/:id', ActividadesItinerarioController.actualizarActividadItinerario);

// DELETE /api/actividades-itinerario/:id  -> eliminar un registro
routerActividadItinerario.delete('/:id', ActividadesItinerarioController.eliminarActividadItinerario);

module.exports = routerActividadItinerario;
