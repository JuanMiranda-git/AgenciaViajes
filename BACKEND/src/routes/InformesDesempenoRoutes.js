// ==========================================================
// routes/InformesDesempenoRoutes.js
// Define los endpoints del recurso "informes-desempeno" y los conecta
// con su respectivo metodo del controller. Este router se monta
// en config/app.js bajo el prefijo "/api/informes-desempeno".
// ==========================================================

const express = require('express');
const InformesDesempenoController = require('../controllers/InformesDesempenoController');

const routerInformeDesempeno = express.Router();

// POST   /api/informes-desempeno      -> crear un registro
routerInformeDesempeno.post('/', InformesDesempenoController.crearInformeDesempeno);

// GET    /api/informes-desempeno      -> listar todos los registros
routerInformeDesempeno.get('/', InformesDesempenoController.obtenerInformesDesempeno);

// GET    /api/informes-desempeno/:id  -> obtener un registro por id
routerInformeDesempeno.get('/:id', InformesDesempenoController.obtenerInformeDesempenoPorId);

// PUT    /api/informes-desempeno/:id  -> actualizar un registro existente
routerInformeDesempeno.put('/:id', InformesDesempenoController.actualizarInformeDesempeno);

// DELETE /api/informes-desempeno/:id  -> eliminar un registro
routerInformeDesempeno.delete('/:id', InformesDesempenoController.eliminarInformeDesempeno);

module.exports = routerInformeDesempeno;
