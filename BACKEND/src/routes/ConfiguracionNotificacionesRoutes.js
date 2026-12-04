// ==========================================================
// routes/ConfiguracionNotificacionesRoutes.js
// Define los endpoints del recurso "configuracion-notificaciones" y los conecta
// con su respectivo metodo del controller. Este router se monta
// en config/app.js bajo el prefijo "/api/configuracion-notificaciones".
// ==========================================================

const express = require('express');
const ConfiguracionNotificacionesController = require('../controllers/ConfiguracionNotificacionesController');

const routerConfiguracionNotificacion = express.Router();

// POST   /api/configuracion-notificaciones      -> crear un registro
routerConfiguracionNotificacion.post('/', ConfiguracionNotificacionesController.crearConfiguracionNotificacion);

// GET    /api/configuracion-notificaciones      -> listar todos los registros
routerConfiguracionNotificacion.get('/', ConfiguracionNotificacionesController.obtenerConfiguracionesNotificacion);

// GET    /api/configuracion-notificaciones/:id  -> obtener un registro por id
routerConfiguracionNotificacion.get('/:id', ConfiguracionNotificacionesController.obtenerConfiguracionNotificacionPorId);

// PUT    /api/configuracion-notificaciones/:id  -> actualizar un registro existente
routerConfiguracionNotificacion.put('/:id', ConfiguracionNotificacionesController.actualizarConfiguracionNotificacion);

// DELETE /api/configuracion-notificaciones/:id  -> eliminar un registro
routerConfiguracionNotificacion.delete('/:id', ConfiguracionNotificacionesController.eliminarConfiguracionNotificacion);

module.exports = routerConfiguracionNotificacion;
