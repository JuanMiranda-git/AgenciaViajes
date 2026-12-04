// ==========================================================
// controllers/InteraccionesController.js
// Capa de controladores: maneja la entrada/salida HTTP de cada
// endpoint (req/res), delega la logica de negocio al service y
// se encarga de responder con el formato JSON estandar de la API.
// ==========================================================

const InteraccionesServices = require('../services/InteraccionesServices');
const CODIGOS_HTTP = require('../utils/codigosHttp');

const interaccionesService = new InteraccionesServices();

const crearInteraccion = async (req, res) => {
    try {
        const nuevaInteraccion = await interaccionesService.crearInteraccion(req.body);

        res.status(CODIGOS_HTTP.CREADO).json({
            success: true,
            message: 'Interaccion creada exitosamente.',
            data: nuevaInteraccion,
        });
    } catch (error) {
        res.status(CODIGOS_HTTP.ERROR_INTERNO).json({ message: error.message });
    }
}

const obtenerInteracciones = async (req, res) => {
    try {
        const interacciones = await interaccionesService.obtenerInteracciones();
        res.status(CODIGOS_HTTP.OBTENIDO).json({
            success: true,
            message: 'Interacciones obtenidas exitosamente.',
            data: interacciones,
        });
    } catch (error) {
        res.status(CODIGOS_HTTP.ERROR_INTERNO).json({ message: error.message });
    }
}

const obtenerInteraccionPorId = async (req, res) => {
    try {
        const interaccion = await interaccionesService.obtenerInteraccionPorId(req.params.id);
        if (!interaccion) {
            return res.status(CODIGOS_HTTP.NO_ENCONTRADO).json({
                success: false,
                message: 'Interaccion no encontrada.',
                data: null,
            });
        }
        res.status(CODIGOS_HTTP.OBTENIDO).json({
            success: true,
            message: 'Interaccion obtenida exitosamente.',
            data: interaccion,
        });
    } catch (error) {
        res.status(CODIGOS_HTTP.ERROR_INTERNO).json({ message: error.message });
    }
}

const actualizarInteraccion = async (req, res) => {
    try {
        const interaccionActualizada = await interaccionesService.actualizarInteraccion(req.params.id, req.body);
        if (!interaccionActualizada) {
            return res.status(CODIGOS_HTTP.NO_ENCONTRADO).json({
                success: false,
                message: 'Interaccion no encontrada.',
                data: null,
            });
        }
        res.status(CODIGOS_HTTP.CREADO).json({
            success: true,
            message: 'Interaccion actualizada exitosamente.',
            data: interaccionActualizada,
        });
    } catch (error) {
        res.status(CODIGOS_HTTP.ERROR_INTERNO).json({ message: error.message });
    }
}

const eliminarInteraccion = async (req, res) => {
    try {
        const interaccionEliminada = await interaccionesService.eliminarInteraccion(req.params.id);
        if (!interaccionEliminada) {
            return res.status(CODIGOS_HTTP.NO_ENCONTRADO).json({
                success: false,
                message: 'Interaccion no encontrada.',
                data: null,
            });
        }
        res.status(CODIGOS_HTTP.OBTENIDO).json({
            success: true,
            message: 'Interaccion eliminada exitosamente.',
            data: interaccionEliminada,
        });
    } catch (error) {
        res.status(CODIGOS_HTTP.ERROR_INTERNO).json({ message: error.message });
    }
}

module.exports = {
    crearInteraccion,
    obtenerInteracciones,
    obtenerInteraccionPorId,
    actualizarInteraccion,
    eliminarInteraccion
}
