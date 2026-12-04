// ==========================================================
// routes/AlertasContratoRoutes.js
// Define los endpoints del recurso "alertas-contrato" y los conecta
// con su respectivo metodo del controller. Este router se monta
// en config/app.js bajo el prefijo "/api/alertas-contrato".
// ==========================================================

const express = require('express');
const AlertasContratoController = require('../controllers/AlertasContratoController');

const routerAlertaContrato = express.Router();

// POST   /api/alertas-contrato      -> crear un registro
routerAlertaContrato.post('/', AlertasContratoController.crearAlertaContrato);

// GET    /api/alertas-contrato      -> listar todos los registros
routerAlertaContrato.get('/', AlertasContratoController.obtenerAlertasContrato);

// GET    /api/alertas-contrato/:id  -> obtener un registro por id
routerAlertaContrato.get('/:id', AlertasContratoController.obtenerAlertaContratoPorId);

// PUT    /api/alertas-contrato/:id  -> actualizar un registro existente
routerAlertaContrato.put('/:id', AlertasContratoController.actualizarAlertaContrato);

// DELETE /api/alertas-contrato/:id  -> eliminar un registro
routerAlertaContrato.delete('/:id', AlertasContratoController.eliminarAlertaContrato);

module.exports = routerAlertaContrato;
