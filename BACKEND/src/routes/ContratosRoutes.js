// ==========================================================
// routes/ContratosRoutes.js
// Montado en /api/v1/contratos
// Specs 007 — HU-41, HU-42, HU-43, HU-44
//
// IMPORTANTE: /por-vencer debe registrarse ANTES de /:id para
// que Express no interprete "por-vencer" como un id numerico.
// ==========================================================

const { Router } = require('express');
const Controller = require('../controllers/ContratosController');
const { verificarToken, autorizarPermiso } = require('../middlewares/autenticacion');

const router = Router();
router.use(verificarToken);

// HU-41: Registrar contrato
router.post('/', autorizarPermiso('contratos', 'crear'), Controller.registrarContrato);

// HU-42: Consultar contratos
router.get('/', autorizarPermiso('contratos', 'ver'), Controller.listarContratos);

// HU-44: Contratos por vencer — ANTES de /:id
router.get('/por-vencer', autorizarPermiso('contratos', 'ver'), Controller.contratosProximosAVencer);

// HU-42: Detalle contrato
router.get('/:id', autorizarPermiso('contratos', 'ver'), Controller.obtenerContrato);

// HU-43: Actualizar condiciones
router.put('/:id', autorizarPermiso('contratos', 'editar'), Controller.actualizarContrato);

// HU-43: Registrar otrosi
router.post('/:id/otrosies', autorizarPermiso('contratos', 'editar'), Controller.registrarOtrosi);

module.exports = router;
