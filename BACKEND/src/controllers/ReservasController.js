// ==========================================================
// controllers/ReservasController.js
// Capa de controladores: maneja la entrada/salida HTTP de cada
// endpoint (req/res), delega la logica de negocio al service y
// se encarga de responder con el formato JSON estandar de la API.
// ==========================================================

const ReservasServices = require('../services/ReservasServices');
const CODIGOS_HTTP = require('../utils/codigosHttp');

const reservasService = new ReservasServices();

const crearReserva = async (req, res) => {
    try {
        const nuevaReserva = await reservasService.crearReserva(req.body);

        res.status(CODIGOS_HTTP.CREADO).json({
            success: true,
            message: 'Reserva creada exitosamente.',
            data: nuevaReserva,
        });
    } catch (error) {
        res.status(CODIGOS_HTTP.ERROR_INTERNO).json({ message: error.message });
    }
}

const obtenerReservas = async (req, res) => {
    try {
        const reservas = await reservasService.obtenerReservas();
        res.status(CODIGOS_HTTP.OBTENIDO).json({
            success: true,
            message: 'Reservas obtenidas exitosamente.',
            data: reservas,
        });
    } catch (error) {
        res.status(CODIGOS_HTTP.ERROR_INTERNO).json({ message: error.message });
    }
}

const obtenerReservaPorId = async (req, res) => {
    try {
        const reserva = await reservasService.obtenerReservaPorId(req.params.id);
        if (!reserva) {
            return res.status(CODIGOS_HTTP.NO_ENCONTRADO).json({
                success: false,
                message: 'Reserva no encontrada.',
                data: null,
            });
        }
        res.status(CODIGOS_HTTP.OBTENIDO).json({
            success: true,
            message: 'Reserva obtenida exitosamente.',
            data: reserva,
        });
    } catch (error) {
        res.status(CODIGOS_HTTP.ERROR_INTERNO).json({ message: error.message });
    }
}

const actualizarReserva = async (req, res) => {
    try {
        const reservaActualizada = await reservasService.actualizarReserva(req.params.id, req.body);
        if (!reservaActualizada) {
            return res.status(CODIGOS_HTTP.NO_ENCONTRADO).json({
                success: false,
                message: 'Reserva no encontrada.',
                data: null,
            });
        }
        res.status(CODIGOS_HTTP.CREADO).json({
            success: true,
            message: 'Reserva actualizada exitosamente.',
            data: reservaActualizada,
        });
    } catch (error) {
        res.status(CODIGOS_HTTP.ERROR_INTERNO).json({ message: error.message });
    }
}

const eliminarReserva = async (req, res) => {
    try {
        const reservaEliminada = await reservasService.eliminarReserva(req.params.id);
        if (!reservaEliminada) {
            return res.status(CODIGOS_HTTP.NO_ENCONTRADO).json({
                success: false,
                message: 'Reserva no encontrada.',
                data: null,
            });
        }
        res.status(CODIGOS_HTTP.OBTENIDO).json({
            success: true,
            message: 'Reserva eliminada exitosamente.',
            data: reservaEliminada,
        });
    } catch (error) {
        res.status(CODIGOS_HTTP.ERROR_INTERNO).json({ message: error.message });
    }
}

module.exports = {
    crearReserva,
    obtenerReservas,
    obtenerReservaPorId,
    actualizarReserva,
    eliminarReserva
}
