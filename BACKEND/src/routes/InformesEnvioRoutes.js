// ==========================================================
// routes/InformesEnvioRoutes.js
// Define los endpoints del recurso "informes-envio" y los conecta
// con su respectivo metodo del controller. Este router se monta
// en config/app.js bajo el prefijo "/api/informes-envio".
// ==========================================================

const express = require('express');
const InformesEnvioController = require('../controllers/InformesEnvioController');

const routerInformeEnvio = express.Router();

// POST   /api/informes-envio      -> crear un registro
routerInformeEnvio.post('/', InformesEnvioController.crearInformeEnvio);

// GET    /api/informes-envio      -> listar todos los registros
routerInformeEnvio.get('/', InformesEnvioController.obtenerInformesEnvio);

// GET    /api/informes-envio/:id  -> obtener un registro por id
routerInformeEnvio.get('/:id', InformesEnvioController.obtenerInformeEnvioPorId);

// PUT    /api/informes-envio/:id  -> actualizar un registro existente
routerInformeEnvio.put('/:id', InformesEnvioController.actualizarInformeEnvio);

// DELETE /api/informes-envio/:id  -> eliminar un registro
routerInformeEnvio.delete('/:id', InformesEnvioController.eliminarInformeEnvio);

module.exports = routerInformeEnvio;
