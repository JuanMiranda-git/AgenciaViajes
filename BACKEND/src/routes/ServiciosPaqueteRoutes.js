// ==========================================================
// routes/ServiciosPaqueteRoutes.js
// Define los endpoints del recurso "servicios-paquete" y los conecta
// con su respectivo metodo del controller. Este router se monta
// en config/app.js bajo el prefijo "/api/servicios-paquete".
// ==========================================================

const express = require('express');
const ServiciosPaqueteController = require('../controllers/ServiciosPaqueteController');

const routerServicioPaquete = express.Router();

// POST   /api/servicios-paquete      -> crear un registro
routerServicioPaquete.post('/', ServiciosPaqueteController.crearServicioPaquete);

// GET    /api/servicios-paquete      -> listar todos los registros
routerServicioPaquete.get('/', ServiciosPaqueteController.obtenerServiciosPaquete);

// GET    /api/servicios-paquete/:id  -> obtener un registro por id
routerServicioPaquete.get('/:id', ServiciosPaqueteController.obtenerServicioPaquetePorId);

// PUT    /api/servicios-paquete/:id  -> actualizar un registro existente
routerServicioPaquete.put('/:id', ServiciosPaqueteController.actualizarServicioPaquete);

// DELETE /api/servicios-paquete/:id  -> eliminar un registro
routerServicioPaquete.delete('/:id', ServiciosPaqueteController.eliminarServicioPaquete);

module.exports = routerServicioPaquete;
