// ==========================================================
// controllers/EnviosNotificacionController.js
// Capa de controladores: maneja la entrada/salida HTTP de cada
// endpoint (req/res), delega la logica de negocio al service y
// se encarga de responder con el formato JSON estandar de la API.
// ==========================================================

const EnviosNotificacionServices = require('../services/EnviosNotificacionServices');
const CODIGOS_HTTP = require('../utils/codigosHttp');

const enviosNotificacionService = new EnviosNotificacionServices();

const crearEnvioNotificacion = async (req, res) => {
    try {
        const nuevoEnvioNotificacion = await enviosNotificacionService.crearEnvioNotificacion(req.body);

        res.status(CODIGOS_HTTP.CREADO).json({
            success: true,
            message: 'EnvioNotificacion creado exitosamente.',
            data: nuevoEnvioNotificacion,
        });
    } catch (error) {
        res.status(CODIGOS_HTTP.ERROR_INTERNO).json({ message: error.message });
    }
}

const obtenerEnviosNotificacion = async (req, res) => {
    try {
        const enviosNotificacion = await enviosNotificacionService.obtenerEnviosNotificacion();
        res.status(CODIGOS_HTTP.OBTENIDO).json({
            success: true,
            message: 'EnviosNotificacion obtenidos exitosamente.',
            data: enviosNotificacion,
        });
    } catch (error) {
        res.status(CODIGOS_HTTP.ERROR_INTERNO).json({ message: error.message });
    }
}

const obtenerEnvioNotificacionPorId = async (req, res) => {
    try {
        const envioNotificacion = await enviosNotificacionService.obtenerEnvioNotificacionPorId(req.params.id);
        if (!envioNotificacion) {
            return res.status(CODIGOS_HTTP.NO_ENCONTRADO).json({
                success: false,
                message: 'EnvioNotificacion no encontrado.',
                data: null,
            });
        }
        res.status(CODIGOS_HTTP.OBTENIDO).json({
            success: true,
            message: 'EnvioNotificacion obtenido exitosamente.',
            data: envioNotificacion,
        });
    } catch (error) {
        res.status(CODIGOS_HTTP.ERROR_INTERNO).json({ message: error.message });
    }
}

const actualizarEnvioNotificacion = async (req, res) => {
    try {
        const envioNotificacionActualizado = await enviosNotificacionService.actualizarEnvioNotificacion(req.params.id, req.body);
        if (!envioNotificacionActualizado) {
            return res.status(CODIGOS_HTTP.NO_ENCONTRADO).json({
                success: false,
                message: 'EnvioNotificacion no encontrado.',
                data: null,
            });
        }
        res.status(CODIGOS_HTTP.CREADO).json({
            success: true,
            message: 'EnvioNotificacion actualizado exitosamente.',
            data: envioNotificacionActualizado,
        });
    } catch (error) {
        res.status(CODIGOS_HTTP.ERROR_INTERNO).json({ message: error.message });
    }
}

const eliminarEnvioNotificacion = async (req, res) => {
    try {
        const envioNotificacionEliminado = await enviosNotificacionService.eliminarEnvioNotificacion(req.params.id);
        if (!envioNotificacionEliminado) {
            return res.status(CODIGOS_HTTP.NO_ENCONTRADO).json({
                success: false,
                message: 'EnvioNotificacion no encontrado.',
                data: null,
            });
        }
        res.status(CODIGOS_HTTP.OBTENIDO).json({
            success: true,
            message: 'EnvioNotificacion eliminado exitosamente.',
            data: envioNotificacionEliminado,
        });
    } catch (error) {
        res.status(CODIGOS_HTTP.ERROR_INTERNO).json({ message: error.message });
    }
}

module.exports = {
    crearEnvioNotificacion,
    obtenerEnviosNotificacion,
    obtenerEnvioNotificacionPorId,
    actualizarEnvioNotificacion,
    eliminarEnvioNotificacion
}
