// ==========================================================
// routes/PlantillasNotificacionRoutes.js
// Define los endpoints del recurso "plantillas-notificacion" y los conecta
// con su respectivo metodo del controller. Este router se monta
// en config/app.js bajo el prefijo "/api/plantillas-notificacion".
// ==========================================================

const express = require('express');
const PlantillasNotificacionController = require('../controllers/PlantillasNotificacionController');

const routerPlantillaNotificacion = express.Router();

// POST   /api/plantillas-notificacion      -> crear un registro
routerPlantillaNotificacion.post('/', PlantillasNotificacionController.crearPlantillaNotificacion);

// GET    /api/plantillas-notificacion      -> listar todos los registros
routerPlantillaNotificacion.get('/', PlantillasNotificacionController.obtenerPlantillasNotificacion);

// GET    /api/plantillas-notificacion/:id  -> obtener un registro por id
routerPlantillaNotificacion.get('/:id', PlantillasNotificacionController.obtenerPlantillaNotificacionPorId);

// PUT    /api/plantillas-notificacion/:id  -> actualizar un registro existente
routerPlantillaNotificacion.put('/:id', PlantillasNotificacionController.actualizarPlantillaNotificacion);

// DELETE /api/plantillas-notificacion/:id  -> eliminar un registro
routerPlantillaNotificacion.delete('/:id', PlantillasNotificacionController.eliminarPlantillaNotificacion);

module.exports = routerPlantillaNotificacion;
