// ==========================================================
// routes/ProgramacionesTransporteRoutes.js
// Define los endpoints del recurso "programaciones-transporte" y los conecta
// con su respectivo metodo del controller. Este router se monta
// en config/app.js bajo el prefijo "/api/programaciones-transporte".
// ==========================================================

const express = require('express');
const ProgramacionesTransporteController = require('../controllers/ProgramacionesTransporteController');

const routerProgramacionTransporte = express.Router();

// POST   /api/programaciones-transporte      -> crear un registro
routerProgramacionTransporte.post('/', ProgramacionesTransporteController.crearProgramacionTransporte);

// GET    /api/programaciones-transporte      -> listar todos los registros
routerProgramacionTransporte.get('/', ProgramacionesTransporteController.obtenerProgramacionesTransporte);

// GET    /api/programaciones-transporte/:id  -> obtener un registro por id
routerProgramacionTransporte.get('/:id', ProgramacionesTransporteController.obtenerProgramacionTransportePorId);

// PUT    /api/programaciones-transporte/:id  -> actualizar un registro existente
routerProgramacionTransporte.put('/:id', ProgramacionesTransporteController.actualizarProgramacionTransporte);

// DELETE /api/programaciones-transporte/:id  -> eliminar un registro
routerProgramacionTransporte.delete('/:id', ProgramacionesTransporteController.eliminarProgramacionTransporte);

module.exports = routerProgramacionTransporte;
