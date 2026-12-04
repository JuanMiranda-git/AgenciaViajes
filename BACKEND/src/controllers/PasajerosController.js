// ==========================================================
// controllers/PasajerosController.js
// Capa de controladores: maneja la entrada/salida HTTP de cada
// endpoint (req/res), delega la logica de negocio al service y
// se encarga de responder con el formato JSON estandar de la API.
// ==========================================================

const PasajerosServices = require('../services/PasajerosServices');
const CODIGOS_HTTP = require('../utils/codigosHttp');

const pasajerosService = new PasajerosServices();

const crearPasajero = async (req, res) => {
    try {
        const nuevoPasajero = await pasajerosService.crearPasajero(req.body);

        res.status(CODIGOS_HTTP.CREADO).json({
            success: true,
            message: 'Pasajero creado exitosamente.',
            data: nuevoPasajero,
        });
    } catch (error) {
        res.status(CODIGOS_HTTP.ERROR_INTERNO).json({ message: error.message });
    }
}

const obtenerPasajeros = async (req, res) => {
    try {
        const pasajeros = await pasajerosService.obtenerPasajeros();
        res.status(CODIGOS_HTTP.OBTENIDO).json({
            success: true,
            message: 'Pasajeros obtenidos exitosamente.',
            data: pasajeros,
        });
    } catch (error) {
        res.status(CODIGOS_HTTP.ERROR_INTERNO).json({ message: error.message });
    }
}

const obtenerPasajeroPorId = async (req, res) => {
    try {
        const pasajero = await pasajerosService.obtenerPasajeroPorId(req.params.id);
        if (!pasajero) {
            return res.status(CODIGOS_HTTP.NO_ENCONTRADO).json({
                success: false,
                message: 'Pasajero no encontrado.',
                data: null,
            });
        }
        res.status(CODIGOS_HTTP.OBTENIDO).json({
            success: true,
            message: 'Pasajero obtenido exitosamente.',
            data: pasajero,
        });
    } catch (error) {
        res.status(CODIGOS_HTTP.ERROR_INTERNO).json({ message: error.message });
    }
}

const actualizarPasajero = async (req, res) => {
    try {
        const pasajeroActualizado = await pasajerosService.actualizarPasajero(req.params.id, req.body);
        if (!pasajeroActualizado) {
            return res.status(CODIGOS_HTTP.NO_ENCONTRADO).json({
                success: false,
                message: 'Pasajero no encontrado.',
                data: null,
            });
        }
        res.status(CODIGOS_HTTP.CREADO).json({
            success: true,
            message: 'Pasajero actualizado exitosamente.',
            data: pasajeroActualizado,
        });
    } catch (error) {
        res.status(CODIGOS_HTTP.ERROR_INTERNO).json({ message: error.message });
    }
}

const eliminarPasajero = async (req, res) => {
    try {
        const pasajeroEliminado = await pasajerosService.eliminarPasajero(req.params.id);
        if (!pasajeroEliminado) {
            return res.status(CODIGOS_HTTP.NO_ENCONTRADO).json({
                success: false,
                message: 'Pasajero no encontrado.',
                data: null,
            });
        }
        res.status(CODIGOS_HTTP.OBTENIDO).json({
            success: true,
            message: 'Pasajero eliminado exitosamente.',
            data: pasajeroEliminado,
        });
    } catch (error) {
        res.status(CODIGOS_HTTP.ERROR_INTERNO).json({ message: error.message });
    }
}

module.exports = {
    crearPasajero,
    obtenerPasajeros,
    obtenerPasajeroPorId,
    actualizarPasajero,
    eliminarPasajero
}
