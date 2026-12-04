// ==========================================================
// controllers/TokensRevocadosController.js
// Capa de controladores: maneja la entrada/salida HTTP de cada
// endpoint (req/res), delega la logica de negocio al service y
// se encarga de responder con el formato JSON estandar de la API.
// ==========================================================

const TokensRevocadosServices = require('../services/TokensRevocadosServices');
const CODIGOS_HTTP = require('../utils/codigosHttp');

const tokensRevocadosService = new TokensRevocadosServices();

const crearTokenRevocado = async (req, res) => {
    try {
        const nuevoTokenRevocado = await tokensRevocadosService.crearTokenRevocado(req.body);

        res.status(CODIGOS_HTTP.CREADO).json({
            success: true,
            message: 'TokenRevocado creado exitosamente.',
            data: nuevoTokenRevocado,
        });
    } catch (error) {
        res.status(CODIGOS_HTTP.ERROR_INTERNO).json({ message: error.message });
    }
}

const obtenerTokensRevocados = async (req, res) => {
    try {
        const tokensRevocados = await tokensRevocadosService.obtenerTokensRevocados();
        res.status(CODIGOS_HTTP.OBTENIDO).json({
            success: true,
            message: 'TokensRevocados obtenidos exitosamente.',
            data: tokensRevocados,
        });
    } catch (error) {
        res.status(CODIGOS_HTTP.ERROR_INTERNO).json({ message: error.message });
    }
}

const obtenerTokenRevocadoPorId = async (req, res) => {
    try {
        const tokenRevocado = await tokensRevocadosService.obtenerTokenRevocadoPorId(req.params.id);
        if (!tokenRevocado) {
            return res.status(CODIGOS_HTTP.NO_ENCONTRADO).json({
                success: false,
                message: 'TokenRevocado no encontrado.',
                data: null,
            });
        }
        res.status(CODIGOS_HTTP.OBTENIDO).json({
            success: true,
            message: 'TokenRevocado obtenido exitosamente.',
            data: tokenRevocado,
        });
    } catch (error) {
        res.status(CODIGOS_HTTP.ERROR_INTERNO).json({ message: error.message });
    }
}

const actualizarTokenRevocado = async (req, res) => {
    try {
        const tokenRevocadoActualizado = await tokensRevocadosService.actualizarTokenRevocado(req.params.id, req.body);
        if (!tokenRevocadoActualizado) {
            return res.status(CODIGOS_HTTP.NO_ENCONTRADO).json({
                success: false,
                message: 'TokenRevocado no encontrado.',
                data: null,
            });
        }
        res.status(CODIGOS_HTTP.CREADO).json({
            success: true,
            message: 'TokenRevocado actualizado exitosamente.',
            data: tokenRevocadoActualizado,
        });
    } catch (error) {
        res.status(CODIGOS_HTTP.ERROR_INTERNO).json({ message: error.message });
    }
}

const eliminarTokenRevocado = async (req, res) => {
    try {
        const tokenRevocadoEliminado = await tokensRevocadosService.eliminarTokenRevocado(req.params.id);
        if (!tokenRevocadoEliminado) {
            return res.status(CODIGOS_HTTP.NO_ENCONTRADO).json({
                success: false,
                message: 'TokenRevocado no encontrado.',
                data: null,
            });
        }
        res.status(CODIGOS_HTTP.OBTENIDO).json({
            success: true,
            message: 'TokenRevocado eliminado exitosamente.',
            data: tokenRevocadoEliminado,
        });
    } catch (error) {
        res.status(CODIGOS_HTTP.ERROR_INTERNO).json({ message: error.message });
    }
}

module.exports = {
    crearTokenRevocado,
    obtenerTokensRevocados,
    obtenerTokenRevocadoPorId,
    actualizarTokenRevocado,
    eliminarTokenRevocado
}
