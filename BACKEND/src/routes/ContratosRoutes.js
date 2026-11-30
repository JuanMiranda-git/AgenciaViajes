// ==========================================================
// routes/ContratosRoutes.js
// Define los endpoints del recurso "contratos" y los conecta
// con su respectivo metodo del controller. Este router se monta
// en config/app.js bajo el prefijo "/api/contratos".
// ==========================================================

const express = require('express');
const ContratosController = require('../controllers/ContratosController');

const routerContrato = express.Router();

// POST   /api/contratos      -> crear un registro
routerContrato.post('/', ContratosController.crearContrato);

// GET    /api/contratos      -> listar todos los registros
routerContrato.get('/', ContratosController.obtenerContratos);

// GET    /api/contratos/:id  -> obtener un registro por id
routerContrato.get('/:id', ContratosController.obtenerContratoPorId);

// PUT    /api/contratos/:id  -> actualizar un registro existente
routerContrato.put('/:id', ContratosController.actualizarContrato);

// DELETE /api/contratos/:id  -> eliminar un registro
routerContrato.delete('/:id', ContratosController.eliminarContrato);

module.exports = routerContrato;
