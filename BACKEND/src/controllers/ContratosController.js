// ==========================================================
// controllers/ContratosController.js
// Capa de controladores: maneja la entrada/salida HTTP de cada
// endpoint (req/res), delega la logica de negocio al service y
// se encarga de responder con el formato JSON estandar de la API.
// ==========================================================

const ContratosServices = require('../services/ContratosServices');
const CODIGOS_HTTP = require('../utils/codigosHttp');

const contratosService = new ContratosServices();

const crearContrato = async (req, res) => {
    try {
        const nuevoContrato = await contratosService.crearContrato(req.body);

        res.status(CODIGOS_HTTP.CREADO).json({
            success: true,
            message: 'Contrato creado exitosamente.',
            data: nuevoContrato,
        });
    } catch (error) {
        res.status(CODIGOS_HTTP.ERROR_INTERNO).json({ message: error.message });
    }
}

const obtenerContratos = async (req, res) => {
    try {
        const contratos = await contratosService.obtenerContratos();
        res.status(CODIGOS_HTTP.OBTENIDO).json({
            success: true,
            message: 'Contratos obtenidos exitosamente.',
            data: contratos,
        });
    } catch (error) {
        res.status(CODIGOS_HTTP.ERROR_INTERNO).json({ message: error.message });
    }
}

const obtenerContratoPorId = async (req, res) => {
    try {
        const contrato = await contratosService.obtenerContratoPorId(req.params.id);
        if (!contrato) {
            return res.status(CODIGOS_HTTP.NO_ENCONTRADO).json({
                success: false,
                message: 'Contrato no encontrado.',
                data: null,
            });
        }
        res.status(CODIGOS_HTTP.OBTENIDO).json({
            success: true,
            message: 'Contrato obtenido exitosamente.',
            data: contrato,
        });
    } catch (error) {
        res.status(CODIGOS_HTTP.ERROR_INTERNO).json({ message: error.message });
    }
}

const actualizarContrato = async (req, res) => {
    try {
        const contratoActualizado = await contratosService.actualizarContrato(req.params.id, req.body);
        if (!contratoActualizado) {
            return res.status(CODIGOS_HTTP.NO_ENCONTRADO).json({
                success: false,
                message: 'Contrato no encontrado.',
                data: null,
            });
        }
        res.status(CODIGOS_HTTP.CREADO).json({
            success: true,
            message: 'Contrato actualizado exitosamente.',
            data: contratoActualizado,
        });
    } catch (error) {
        res.status(CODIGOS_HTTP.ERROR_INTERNO).json({ message: error.message });
    }
}

const eliminarContrato = async (req, res) => {
    try {
        const contratoEliminado = await contratosService.eliminarContrato(req.params.id);
        if (!contratoEliminado) {
            return res.status(CODIGOS_HTTP.NO_ENCONTRADO).json({
                success: false,
                message: 'Contrato no encontrado.',
                data: null,
            });
        }
        res.status(CODIGOS_HTTP.OBTENIDO).json({
            success: true,
            message: 'Contrato eliminado exitosamente.',
            data: contratoEliminado,
        });
    } catch (error) {
        res.status(CODIGOS_HTTP.ERROR_INTERNO).json({ message: error.message });
    }
}

module.exports = {
    crearContrato,
    obtenerContratos,
    obtenerContratoPorId,
    actualizarContrato,
    eliminarContrato
}
