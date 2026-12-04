// ==========================================================
// controllers/AlertasContratoController.js
// Capa de controladores: maneja la entrada/salida HTTP de cada
// endpoint (req/res), delega la logica de negocio al service y
// se encarga de responder con el formato JSON estandar de la API.
// ==========================================================

const AlertasContratoServices = require('../services/AlertasContratoServices');
const CODIGOS_HTTP = require('../utils/codigosHttp');

const alertasContratoService = new AlertasContratoServices();

const crearAlertaContrato = async (req, res) => {
    try {
        const nuevaAlertaContrato = await alertasContratoService.crearAlertaContrato(req.body);

        res.status(CODIGOS_HTTP.CREADO).json({
            success: true,
            message: 'AlertaContrato creada exitosamente.',
            data: nuevaAlertaContrato,
        });
    } catch (error) {
        res.status(CODIGOS_HTTP.ERROR_INTERNO).json({ message: error.message });
    }
}

const obtenerAlertasContrato = async (req, res) => {
    try {
        const alertasContrato = await alertasContratoService.obtenerAlertasContrato();
        res.status(CODIGOS_HTTP.OBTENIDO).json({
            success: true,
            message: 'AlertasContrato obtenidas exitosamente.',
            data: alertasContrato,
        });
    } catch (error) {
        res.status(CODIGOS_HTTP.ERROR_INTERNO).json({ message: error.message });
    }
}

const obtenerAlertaContratoPorId = async (req, res) => {
    try {
        const alertaContrato = await alertasContratoService.obtenerAlertaContratoPorId(req.params.id);
        if (!alertaContrato) {
            return res.status(CODIGOS_HTTP.NO_ENCONTRADO).json({
                success: false,
                message: 'AlertaContrato no encontrada.',
                data: null,
            });
        }
        res.status(CODIGOS_HTTP.OBTENIDO).json({
            success: true,
            message: 'AlertaContrato obtenida exitosamente.',
            data: alertaContrato,
        });
    } catch (error) {
        res.status(CODIGOS_HTTP.ERROR_INTERNO).json({ message: error.message });
    }
}

const actualizarAlertaContrato = async (req, res) => {
    try {
        const alertaContratoActualizada = await alertasContratoService.actualizarAlertaContrato(req.params.id, req.body);
        if (!alertaContratoActualizada) {
            return res.status(CODIGOS_HTTP.NO_ENCONTRADO).json({
                success: false,
                message: 'AlertaContrato no encontrada.',
                data: null,
            });
        }
        res.status(CODIGOS_HTTP.CREADO).json({
            success: true,
            message: 'AlertaContrato actualizada exitosamente.',
            data: alertaContratoActualizada,
        });
    } catch (error) {
        res.status(CODIGOS_HTTP.ERROR_INTERNO).json({ message: error.message });
    }
}

const eliminarAlertaContrato = async (req, res) => {
    try {
        const alertaContratoEliminada = await alertasContratoService.eliminarAlertaContrato(req.params.id);
        if (!alertaContratoEliminada) {
            return res.status(CODIGOS_HTTP.NO_ENCONTRADO).json({
                success: false,
                message: 'AlertaContrato no encontrada.',
                data: null,
            });
        }
        res.status(CODIGOS_HTTP.OBTENIDO).json({
            success: true,
            message: 'AlertaContrato eliminada exitosamente.',
            data: alertaContratoEliminada,
        });
    } catch (error) {
        res.status(CODIGOS_HTTP.ERROR_INTERNO).json({ message: error.message });
    }
}

module.exports = {
    crearAlertaContrato,
    obtenerAlertasContrato,
    obtenerAlertaContratoPorId,
    actualizarAlertaContrato,
    eliminarAlertaContrato
}
