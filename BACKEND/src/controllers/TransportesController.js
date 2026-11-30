// ==========================================================
// controllers/TransportesController.js
// Capa de controladores: maneja la entrada/salida HTTP de cada
// endpoint (req/res), delega la logica de negocio al service y
// se encarga de responder con el formato JSON estandar de la API.
// ==========================================================

const TransportesServices = require('../services/TransportesServices');
const CODIGOS_HTTP = require('../utils/codigosHttp');

const transportesService = new TransportesServices();

const crearTransporte = async (req, res) => {
    try {
        const nuevoTransporte = await transportesService.crearTransporte(req.body);

        res.status(CODIGOS_HTTP.CREADO).json({
            success: true,
            message: 'Transporte creado exitosamente.',
            data: nuevoTransporte,
        });
    } catch (error) {
        res.status(CODIGOS_HTTP.ERROR_INTERNO).json({ message: error.message });
    }
}

const obtenerTransportes = async (req, res) => {
    try {
        const transportes = await transportesService.obtenerTransportes();
        res.status(CODIGOS_HTTP.OBTENIDO).json({
            success: true,
            message: 'Transportes obtenidos exitosamente.',
            data: transportes,
        });
    } catch (error) {
        res.status(CODIGOS_HTTP.ERROR_INTERNO).json({ message: error.message });
    }
}

const obtenerTransportePorId = async (req, res) => {
    try {
        const transporte = await transportesService.obtenerTransportePorId(req.params.id);
        if (!transporte) {
            return res.status(CODIGOS_HTTP.NO_ENCONTRADO).json({
                success: false,
                message: 'Transporte no encontrado.',
                data: null,
            });
        }
        res.status(CODIGOS_HTTP.OBTENIDO).json({
            success: true,
            message: 'Transporte obtenido exitosamente.',
            data: transporte,
        });
    } catch (error) {
        res.status(CODIGOS_HTTP.ERROR_INTERNO).json({ message: error.message });
    }
}

const actualizarTransporte = async (req, res) => {
    try {
        const transporteActualizado = await transportesService.actualizarTransporte(req.params.id, req.body);
        if (!transporteActualizado) {
            return res.status(CODIGOS_HTTP.NO_ENCONTRADO).json({
                success: false,
                message: 'Transporte no encontrado.',
                data: null,
            });
        }
        res.status(CODIGOS_HTTP.CREADO).json({
            success: true,
            message: 'Transporte actualizado exitosamente.',
            data: transporteActualizado,
        });
    } catch (error) {
        res.status(CODIGOS_HTTP.ERROR_INTERNO).json({ message: error.message });
    }
}

const eliminarTransporte = async (req, res) => {
    try {
        const transporteEliminado = await transportesService.eliminarTransporte(req.params.id);
        if (!transporteEliminado) {
            return res.status(CODIGOS_HTTP.NO_ENCONTRADO).json({
                success: false,
                message: 'Transporte no encontrado.',
                data: null,
            });
        }
        res.status(CODIGOS_HTTP.OBTENIDO).json({
            success: true,
            message: 'Transporte eliminado exitosamente.',
            data: transporteEliminado,
        });
    } catch (error) {
        res.status(CODIGOS_HTTP.ERROR_INTERNO).json({ message: error.message });
    }
}

module.exports = {
    crearTransporte,
    obtenerTransportes,
    obtenerTransportePorId,
    actualizarTransporte,
    eliminarTransporte
}
