// ==========================================================
// controllers/PlantillasNotificacionController.js
// Capa de controladores: maneja la entrada/salida HTTP de cada
// endpoint (req/res), delega la logica de negocio al service y
// se encarga de responder con el formato JSON estandar de la API.
// ==========================================================

const PlantillasNotificacionServices = require('../services/PlantillasNotificacionServices');
const CODIGOS_HTTP = require('../utils/codigosHttp');

const plantillasNotificacionService = new PlantillasNotificacionServices();

const crearPlantillaNotificacion = async (req, res) => {
    try {
        const nuevaPlantillaNotificacion = await plantillasNotificacionService.crearPlantillaNotificacion(req.body);

        res.status(CODIGOS_HTTP.CREADO).json({
            success: true,
            message: 'PlantillaNotificacion creada exitosamente.',
            data: nuevaPlantillaNotificacion,
        });
    } catch (error) {
        res.status(CODIGOS_HTTP.ERROR_INTERNO).json({ message: error.message });
    }
}

const obtenerPlantillasNotificacion = async (req, res) => {
    try {
        const plantillasNotificacion = await plantillasNotificacionService.obtenerPlantillasNotificacion();
        res.status(CODIGOS_HTTP.OBTENIDO).json({
            success: true,
            message: 'PlantillasNotificacion obtenidas exitosamente.',
            data: plantillasNotificacion,
        });
    } catch (error) {
        res.status(CODIGOS_HTTP.ERROR_INTERNO).json({ message: error.message });
    }
}

const obtenerPlantillaNotificacionPorId = async (req, res) => {
    try {
        const plantillaNotificacion = await plantillasNotificacionService.obtenerPlantillaNotificacionPorId(req.params.id);
        if (!plantillaNotificacion) {
            return res.status(CODIGOS_HTTP.NO_ENCONTRADO).json({
                success: false,
                message: 'PlantillaNotificacion no encontrada.',
                data: null,
            });
        }
        res.status(CODIGOS_HTTP.OBTENIDO).json({
            success: true,
            message: 'PlantillaNotificacion obtenida exitosamente.',
            data: plantillaNotificacion,
        });
    } catch (error) {
        res.status(CODIGOS_HTTP.ERROR_INTERNO).json({ message: error.message });
    }
}

const actualizarPlantillaNotificacion = async (req, res) => {
    try {
        const plantillaNotificacionActualizada = await plantillasNotificacionService.actualizarPlantillaNotificacion(req.params.id, req.body);
        if (!plantillaNotificacionActualizada) {
            return res.status(CODIGOS_HTTP.NO_ENCONTRADO).json({
                success: false,
                message: 'PlantillaNotificacion no encontrada.',
                data: null,
            });
        }
        res.status(CODIGOS_HTTP.CREADO).json({
            success: true,
            message: 'PlantillaNotificacion actualizada exitosamente.',
            data: plantillaNotificacionActualizada,
        });
    } catch (error) {
        res.status(CODIGOS_HTTP.ERROR_INTERNO).json({ message: error.message });
    }
}

const eliminarPlantillaNotificacion = async (req, res) => {
    try {
        const plantillaNotificacionEliminada = await plantillasNotificacionService.eliminarPlantillaNotificacion(req.params.id);
        if (!plantillaNotificacionEliminada) {
            return res.status(CODIGOS_HTTP.NO_ENCONTRADO).json({
                success: false,
                message: 'PlantillaNotificacion no encontrada.',
                data: null,
            });
        }
        res.status(CODIGOS_HTTP.OBTENIDO).json({
            success: true,
            message: 'PlantillaNotificacion eliminada exitosamente.',
            data: plantillaNotificacionEliminada,
        });
    } catch (error) {
        res.status(CODIGOS_HTTP.ERROR_INTERNO).json({ message: error.message });
    }
}

module.exports = {
    crearPlantillaNotificacion,
    obtenerPlantillasNotificacion,
    obtenerPlantillaNotificacionPorId,
    actualizarPlantillaNotificacion,
    eliminarPlantillaNotificacion
}
