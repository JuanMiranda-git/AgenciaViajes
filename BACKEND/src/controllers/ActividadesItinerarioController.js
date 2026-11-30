// ==========================================================
// controllers/ActividadesItinerarioController.js
// Capa de controladores: maneja la entrada/salida HTTP de cada
// endpoint (req/res), delega la logica de negocio al service y
// se encarga de responder con el formato JSON estandar de la API.
// ==========================================================

const ActividadesItinerarioServices = require('../services/ActividadesItinerarioServices');
const CODIGOS_HTTP = require('../utils/codigosHttp');

const actividadesItinerarioService = new ActividadesItinerarioServices();

const crearActividadItinerario = async (req, res) => {
    try {
        const nuevaActividadItinerario = await actividadesItinerarioService.crearActividadItinerario(req.body);

        res.status(CODIGOS_HTTP.CREADO).json({
            success: true,
            message: 'ActividadItinerario creada exitosamente.',
            data: nuevaActividadItinerario,
        });
    } catch (error) {
        res.status(CODIGOS_HTTP.ERROR_INTERNO).json({ message: error.message });
    }
}

const obtenerActividadesItinerario = async (req, res) => {
    try {
        const actividadesItinerario = await actividadesItinerarioService.obtenerActividadesItinerario();
        res.status(CODIGOS_HTTP.OBTENIDO).json({
            success: true,
            message: 'ActividadesItinerario obtenidas exitosamente.',
            data: actividadesItinerario,
        });
    } catch (error) {
        res.status(CODIGOS_HTTP.ERROR_INTERNO).json({ message: error.message });
    }
}

const obtenerActividadItinerarioPorId = async (req, res) => {
    try {
        const actividadItinerario = await actividadesItinerarioService.obtenerActividadItinerarioPorId(req.params.id);
        if (!actividadItinerario) {
            return res.status(CODIGOS_HTTP.NO_ENCONTRADO).json({
                success: false,
                message: 'ActividadItinerario no encontrada.',
                data: null,
            });
        }
        res.status(CODIGOS_HTTP.OBTENIDO).json({
            success: true,
            message: 'ActividadItinerario obtenida exitosamente.',
            data: actividadItinerario,
        });
    } catch (error) {
        res.status(CODIGOS_HTTP.ERROR_INTERNO).json({ message: error.message });
    }
}

const actualizarActividadItinerario = async (req, res) => {
    try {
        const actividadItinerarioActualizada = await actividadesItinerarioService.actualizarActividadItinerario(req.params.id, req.body);
        if (!actividadItinerarioActualizada) {
            return res.status(CODIGOS_HTTP.NO_ENCONTRADO).json({
                success: false,
                message: 'ActividadItinerario no encontrada.',
                data: null,
            });
        }
        res.status(CODIGOS_HTTP.CREADO).json({
            success: true,
            message: 'ActividadItinerario actualizada exitosamente.',
            data: actividadItinerarioActualizada,
        });
    } catch (error) {
        res.status(CODIGOS_HTTP.ERROR_INTERNO).json({ message: error.message });
    }
}

const eliminarActividadItinerario = async (req, res) => {
    try {
        const actividadItinerarioEliminada = await actividadesItinerarioService.eliminarActividadItinerario(req.params.id);
        if (!actividadItinerarioEliminada) {
            return res.status(CODIGOS_HTTP.NO_ENCONTRADO).json({
                success: false,
                message: 'ActividadItinerario no encontrada.',
                data: null,
            });
        }
        res.status(CODIGOS_HTTP.OBTENIDO).json({
            success: true,
            message: 'ActividadItinerario eliminada exitosamente.',
            data: actividadItinerarioEliminada,
        });
    } catch (error) {
        res.status(CODIGOS_HTTP.ERROR_INTERNO).json({ message: error.message });
    }
}

module.exports = {
    crearActividadItinerario,
    obtenerActividadesItinerario,
    obtenerActividadItinerarioPorId,
    actualizarActividadItinerario,
    eliminarActividadItinerario
}
