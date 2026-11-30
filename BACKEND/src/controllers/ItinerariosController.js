// ==========================================================
// controllers/ItinerariosController.js
// Capa de controladores: maneja la entrada/salida HTTP de cada
// endpoint (req/res), delega la logica de negocio al service y
// se encarga de responder con el formato JSON estandar de la API.
// ==========================================================

const ItinerariosServices = require('../services/ItinerariosServices');
const CODIGOS_HTTP = require('../utils/codigosHttp');

const itinerariosService = new ItinerariosServices();

const crearItinerario = async (req, res) => {
    try {
        const nuevoItinerario = await itinerariosService.crearItinerario(req.body);

        res.status(CODIGOS_HTTP.CREADO).json({
            success: true,
            message: 'Itinerario creado exitosamente.',
            data: nuevoItinerario,
        });
    } catch (error) {
        res.status(CODIGOS_HTTP.ERROR_INTERNO).json({ message: error.message });
    }
}

const obtenerItinerarios = async (req, res) => {
    try {
        const itinerarios = await itinerariosService.obtenerItinerarios();
        res.status(CODIGOS_HTTP.OBTENIDO).json({
            success: true,
            message: 'Itinerarios obtenidos exitosamente.',
            data: itinerarios,
        });
    } catch (error) {
        res.status(CODIGOS_HTTP.ERROR_INTERNO).json({ message: error.message });
    }
}

const obtenerItinerarioPorId = async (req, res) => {
    try {
        const itinerario = await itinerariosService.obtenerItinerarioPorId(req.params.id);
        if (!itinerario) {
            return res.status(CODIGOS_HTTP.NO_ENCONTRADO).json({
                success: false,
                message: 'Itinerario no encontrado.',
                data: null,
            });
        }
        res.status(CODIGOS_HTTP.OBTENIDO).json({
            success: true,
            message: 'Itinerario obtenido exitosamente.',
            data: itinerario,
        });
    } catch (error) {
        res.status(CODIGOS_HTTP.ERROR_INTERNO).json({ message: error.message });
    }
}

const actualizarItinerario = async (req, res) => {
    try {
        const itinerarioActualizado = await itinerariosService.actualizarItinerario(req.params.id, req.body);
        if (!itinerarioActualizado) {
            return res.status(CODIGOS_HTTP.NO_ENCONTRADO).json({
                success: false,
                message: 'Itinerario no encontrado.',
                data: null,
            });
        }
        res.status(CODIGOS_HTTP.CREADO).json({
            success: true,
            message: 'Itinerario actualizado exitosamente.',
            data: itinerarioActualizado,
        });
    } catch (error) {
        res.status(CODIGOS_HTTP.ERROR_INTERNO).json({ message: error.message });
    }
}

const eliminarItinerario = async (req, res) => {
    try {
        const itinerarioEliminado = await itinerariosService.eliminarItinerario(req.params.id);
        if (!itinerarioEliminado) {
            return res.status(CODIGOS_HTTP.NO_ENCONTRADO).json({
                success: false,
                message: 'Itinerario no encontrado.',
                data: null,
            });
        }
        res.status(CODIGOS_HTTP.OBTENIDO).json({
            success: true,
            message: 'Itinerario eliminado exitosamente.',
            data: itinerarioEliminado,
        });
    } catch (error) {
        res.status(CODIGOS_HTTP.ERROR_INTERNO).json({ message: error.message });
    }
}

module.exports = {
    crearItinerario,
    obtenerItinerarios,
    obtenerItinerarioPorId,
    actualizarItinerario,
    eliminarItinerario
}
