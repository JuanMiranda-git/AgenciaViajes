// ==========================================================
// routes/BitacoraRoutes.js
// Define los endpoints del recurso "bitacora" y los conecta
// con su respectivo metodo del controller. Este router se monta
// en config/app.js bajo el prefijo "/api/bitacora".
// ==========================================================

const express = require('express');
const BitacoraController = require('../controllers/BitacoraController');

const routerBitacora = express.Router();

// POST   /api/bitacora      -> crear un registro
routerBitacora.post('/', BitacoraController.crearBitacora);

// GET    /api/bitacora      -> listar todos los registros
routerBitacora.get('/', BitacoraController.obtenerBitacoras);

// GET    /api/bitacora/:id  -> obtener un registro por id
routerBitacora.get('/:id', BitacoraController.obtenerBitacoraPorId);

// PUT    /api/bitacora/:id  -> actualizar un registro existente
routerBitacora.put('/:id', BitacoraController.actualizarBitacora);

// DELETE /api/bitacora/:id  -> eliminar un registro
routerBitacora.delete('/:id', BitacoraController.eliminarBitacora);

module.exports = routerBitacora;
