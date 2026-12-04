// ==========================================================
// controllers/TokensRecuperacionController.js
// Capa de controladores: maneja la entrada/salida HTTP de cada
// endpoint (req/res), delega la logica de negocio al service y
// se encarga de responder con el formato JSON estandar de la API.
// ==========================================================

const TokensRecuperacionServices = require('../services/TokensRecuperacionServices');
const CODIGOS_HTTP = require('../utils/codigosHttp');

const tokensRecuperacionService = new TokensRecuperacionServices();

const crearTokenRecuperacion = async (req, res) => {
    try {
        const nuevoTokenRecuperacion = await tokensRecuperacionService.crearTokenRecuperacion(req.body);

        res.status(CODIGOS_HTTP.CREADO).json({
            success: true,
            message: 'TokenRecuperacion creado exitosamente.',
            data: nuevoTokenRecuperacion,
        });
    } catch (error) {
        res.status(CODIGOS_HTTP.ERROR_INTERNO).json({ message: error.message });
    }
}

const obtenerTokensRecuperacion = async (req, res) => {
    try {
        const tokensRecuperacion = await tokensRecuperacionService.obtenerTokensRecuperacion();
        res.status(CODIGOS_HTTP.OBTENIDO).json({
            success: true,
            message: 'TokensRecuperacion obtenidos exitosamente.',
            data: tokensRecuperacion,
        });
    } catch (error) {
        res.status(CODIGOS_HTTP.ERROR_INTERNO).json({ message: error.message });
    }
}

const obtenerTokenRecuperacionPorId = async (req, res) => {
    try {
        const tokenRecuperacion = await tokensRecuperacionService.obtenerTokenRecuperacionPorId(req.params.id);
        if (!tokenRecuperacion) {
            return res.status(CODIGOS_HTTP.NO_ENCONTRADO).json({
                success: false,
                message: 'TokenRecuperacion no encontrado.',
                data: null,
            });
        }
        res.status(CODIGOS_HTTP.OBTENIDO).json({
            success: true,
            message: 'TokenRecuperacion obtenido exitosamente.',
            data: tokenRecuperacion,
        });
    } catch (error) {
        res.status(CODIGOS_HTTP.ERROR_INTERNO).json({ message: error.message });
    }
}

const actualizarTokenRecuperacion = async (req, res) => {
    try {
        const tokenRecuperacionActualizado = await tokensRecuperacionService.actualizarTokenRecuperacion(req.params.id, req.body);
        if (!tokenRecuperacionActualizado) {
            return res.status(CODIGOS_HTTP.NO_ENCONTRADO).json({
                success: false,
                message: 'TokenRecuperacion no encontrado.',
                data: null,
            });
        }
        res.status(CODIGOS_HTTP.CREADO).json({
            success: true,
            message: 'TokenRecuperacion actualizado exitosamente.',
            data: tokenRecuperacionActualizado,
        });
    } catch (error) {
        res.status(CODIGOS_HTTP.ERROR_INTERNO).json({ message: error.message });
    }
}

const eliminarTokenRecuperacion = async (req, res) => {
    try {
        const tokenRecuperacionEliminado = await tokensRecuperacionService.eliminarTokenRecuperacion(req.params.id);
        if (!tokenRecuperacionEliminado) {
            return res.status(CODIGOS_HTTP.NO_ENCONTRADO).json({
                success: false,
                message: 'TokenRecuperacion no encontrado.',
                data: null,
            });
        }
        res.status(CODIGOS_HTTP.OBTENIDO).json({
            success: true,
            message: 'TokenRecuperacion eliminado exitosamente.',
            data: tokenRecuperacionEliminado,
        });
    } catch (error) {
        res.status(CODIGOS_HTTP.ERROR_INTERNO).json({ message: error.message });
    }
}

module.exports = {
    crearTokenRecuperacion,
    obtenerTokensRecuperacion,
    obtenerTokenRecuperacionPorId,
    actualizarTokenRecuperacion,
    eliminarTokenRecuperacion
}
