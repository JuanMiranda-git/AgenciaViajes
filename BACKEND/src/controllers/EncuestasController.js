// ==========================================================
// controllers/EncuestasController.js
// Capa de controladores: maneja la entrada/salida HTTP de cada
// endpoint (req/res), delega la logica de negocio al service y
// se encarga de responder con el formato JSON estandar de la API.
// ==========================================================

const EncuestasServices = require('../services/EncuestasServices');
const CODIGOS_HTTP = require('../utils/codigosHttp');

const encuestasService = new EncuestasServices();

const crearEncuesta = async (req, res) => {
    try {
        const nuevaEncuesta = await encuestasService.crearEncuesta(req.body);

        res.status(CODIGOS_HTTP.CREADO).json({
            success: true,
            message: 'Encuesta creada exitosamente.',
            data: nuevaEncuesta,
        });
    } catch (error) {
        res.status(CODIGOS_HTTP.ERROR_INTERNO).json({ message: error.message });
    }
}

const obtenerEncuestas = async (req, res) => {
    try {
        const encuestas = await encuestasService.obtenerEncuestas();
        res.status(CODIGOS_HTTP.OBTENIDO).json({
            success: true,
            message: 'Encuestas obtenidas exitosamente.',
            data: encuestas,
        });
    } catch (error) {
        res.status(CODIGOS_HTTP.ERROR_INTERNO).json({ message: error.message });
    }
}

const obtenerEncuestaPorId = async (req, res) => {
    try {
        const encuesta = await encuestasService.obtenerEncuestaPorId(req.params.id);
        if (!encuesta) {
            return res.status(CODIGOS_HTTP.NO_ENCONTRADO).json({
                success: false,
                message: 'Encuesta no encontrada.',
                data: null,
            });
        }
        res.status(CODIGOS_HTTP.OBTENIDO).json({
            success: true,
            message: 'Encuesta obtenida exitosamente.',
            data: encuesta,
        });
    } catch (error) {
        res.status(CODIGOS_HTTP.ERROR_INTERNO).json({ message: error.message });
    }
}

const actualizarEncuesta = async (req, res) => {
    try {
        const encuestaActualizada = await encuestasService.actualizarEncuesta(req.params.id, req.body);
        if (!encuestaActualizada) {
            return res.status(CODIGOS_HTTP.NO_ENCONTRADO).json({
                success: false,
                message: 'Encuesta no encontrada.',
                data: null,
            });
        }
        res.status(CODIGOS_HTTP.CREADO).json({
            success: true,
            message: 'Encuesta actualizada exitosamente.',
            data: encuestaActualizada,
        });
    } catch (error) {
        res.status(CODIGOS_HTTP.ERROR_INTERNO).json({ message: error.message });
    }
}

const eliminarEncuesta = async (req, res) => {
    try {
        const encuestaEliminada = await encuestasService.eliminarEncuesta(req.params.id);
        if (!encuestaEliminada) {
            return res.status(CODIGOS_HTTP.NO_ENCONTRADO).json({
                success: false,
                message: 'Encuesta no encontrada.',
                data: null,
            });
        }
        res.status(CODIGOS_HTTP.OBTENIDO).json({
            success: true,
            message: 'Encuesta eliminada exitosamente.',
            data: encuestaEliminada,
        });
    } catch (error) {
        res.status(CODIGOS_HTTP.ERROR_INTERNO).json({ message: error.message });
    }
}

module.exports = {
    crearEncuesta,
    obtenerEncuestas,
    obtenerEncuestaPorId,
    actualizarEncuesta,
    eliminarEncuesta
}
