// ==========================================================
// routes/EnviosNotificacionRoutes.js
// Define los endpoints del recurso "envios-notificacion" y los conecta
// con su respectivo metodo del controller. Este router se monta
// en config/app.js bajo el prefijo "/api/envios-notificacion".
// ==========================================================

const express = require('express');
const EnviosNotificacionController = require('../controllers/EnviosNotificacionController');

const routerEnvioNotificacion = express.Router();

// POST   /api/envios-notificacion      -> crear un registro
routerEnvioNotificacion.post('/', EnviosNotificacionController.crearEnvioNotificacion);

// GET    /api/envios-notificacion      -> listar todos los registros
routerEnvioNotificacion.get('/', EnviosNotificacionController.obtenerEnviosNotificacion);

// GET    /api/envios-notificacion/:id  -> obtener un registro por id
routerEnvioNotificacion.get('/:id', EnviosNotificacionController.obtenerEnvioNotificacionPorId);

// PUT    /api/envios-notificacion/:id  -> actualizar un registro existente
routerEnvioNotificacion.put('/:id', EnviosNotificacionController.actualizarEnvioNotificacion);

// DELETE /api/envios-notificacion/:id  -> eliminar un registro
routerEnvioNotificacion.delete('/:id', EnviosNotificacionController.eliminarEnvioNotificacion);

module.exports = routerEnvioNotificacion;
