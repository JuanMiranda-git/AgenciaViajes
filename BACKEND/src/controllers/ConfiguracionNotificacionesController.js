// ==========================================================
// controllers/ConfiguracionNotificacionesController.js
// Capa de controladores: maneja la entrada/salida HTTP de cada
// endpoint (req/res), delega la logica de negocio al service y
// se encarga de responder con el formato JSON estandar de la API.
// ==========================================================

const ConfiguracionNotificacionesServices = require('../services/ConfiguracionNotificacionesServices');
const CODIGOS_HTTP = require('../utils/codigosHttp');

const configuracionesNotificacionService = new ConfiguracionNotificacionesServices();

const crearConfiguracionNotificacion = async (req, res) => {
    try {
        const nuevaConfiguracionNotificacion = await configuracionesNotificacionService.crearConfiguracionNotificacion(req.body);

        res.status(CODIGOS_HTTP.CREADO).json({
            success: true,
            message: 'ConfiguracionNotificacion creada exitosamente.',
            data: nuevaConfiguracionNotificacion,
        });
    } catch (error) {
        res.status(CODIGOS_HTTP.ERROR_INTERNO).json({ message: error.message });
    }
}

const obtenerConfiguracionesNotificacion = async (req, res) => {
    try {
        const configuracionesNotificacion = await configuracionesNotificacionService.obtenerConfiguracionesNotificacion();
        res.status(CODIGOS_HTTP.OBTENIDO).json({
            success: true,
            message: 'ConfiguracionesNotificacion obtenidas exitosamente.',
            data: configuracionesNotificacion,
        });
    } catch (error) {
        res.status(CODIGOS_HTTP.ERROR_INTERNO).json({ message: error.message });
    }
}

const obtenerConfiguracionNotificacionPorId = async (req, res) => {
    try {
        const configuracionNotificacion = await configuracionesNotificacionService.obtenerConfiguracionNotificacionPorId(req.params.id);
        if (!configuracionNotificacion) {
            return res.status(CODIGOS_HTTP.NO_ENCONTRADO).json({
                success: false,
                message: 'ConfiguracionNotificacion no encontrada.',
                data: null,
            });
        }
        res.status(CODIGOS_HTTP.OBTENIDO).json({
            success: true,
            message: 'ConfiguracionNotificacion obtenida exitosamente.',
            data: configuracionNotificacion,
        });
    } catch (error) {
        res.status(CODIGOS_HTTP.ERROR_INTERNO).json({ message: error.message });
    }
}

const actualizarConfiguracionNotificacion = async (req, res) => {
    try {
        const configuracionNotificacionActualizada = await configuracionesNotificacionService.actualizarConfiguracionNotificacion(req.params.id, req.body);
        if (!configuracionNotificacionActualizada) {
            return res.status(CODIGOS_HTTP.NO_ENCONTRADO).json({
                success: false,
                message: 'ConfiguracionNotificacion no encontrada.',
                data: null,
            });
        }
        res.status(CODIGOS_HTTP.CREADO).json({
            success: true,
            message: 'ConfiguracionNotificacion actualizada exitosamente.',
            data: configuracionNotificacionActualizada,
        });
    } catch (error) {
        res.status(CODIGOS_HTTP.ERROR_INTERNO).json({ message: error.message });
    }
}

const eliminarConfiguracionNotificacion = async (req, res) => {
    try {
        const configuracionNotificacionEliminada = await configuracionesNotificacionService.eliminarConfiguracionNotificacion(req.params.id);
        if (!configuracionNotificacionEliminada) {
            return res.status(CODIGOS_HTTP.NO_ENCONTRADO).json({
                success: false,
                message: 'ConfiguracionNotificacion no encontrada.',
                data: null,
            });
        }
        res.status(CODIGOS_HTTP.OBTENIDO).json({
            success: true,
            message: 'ConfiguracionNotificacion eliminada exitosamente.',
            data: configuracionNotificacionEliminada,
        });
    } catch (error) {
        res.status(CODIGOS_HTTP.ERROR_INTERNO).json({ message: error.message });
    }
}

module.exports = {
    crearConfiguracionNotificacion,
    obtenerConfiguracionesNotificacion,
    obtenerConfiguracionNotificacionPorId,
    actualizarConfiguracionNotificacion,
    eliminarConfiguracionNotificacion
}
