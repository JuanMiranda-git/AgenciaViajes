// ==========================================================
// controllers/PQRController.js
// Capa de controladores: maneja la entrada/salida HTTP de cada
// endpoint (req/res), delega la logica de negocio al service y
// se encarga de responder con el formato JSON estandar de la API.
// ==========================================================

const PQRServices = require('../services/PQRServices');
const CODIGOS_HTTP = require('../utils/codigosHttp');

const pqrService = new PQRServices();

const crearPQR = async (req, res) => {
    try {
        const nuevoPQR = await pqrService.crearPQR(req.body);

        res.status(CODIGOS_HTTP.CREADO).json({
            success: true,
            message: 'PQR creado exitosamente.',
            data: nuevoPQR,
        });
    } catch (error) {
        res.status(CODIGOS_HTTP.ERROR_INTERNO).json({ message: error.message });
    }
}

const obtenerPQR = async (req, res) => {
    try {
        const pqr = await pqrService.obtenerPQR();
        res.status(CODIGOS_HTTP.OBTENIDO).json({
            success: true,
            message: 'PQR obtenidos exitosamente.',
            data: pqr,
        });
    } catch (error) {
        res.status(CODIGOS_HTTP.ERROR_INTERNO).json({ message: error.message });
    }
}

const obtenerPQRPorId = async (req, res) => {
    try {
        const pqr = await pqrService.obtenerPQRPorId(req.params.id);
        if (!pqr) {
            return res.status(CODIGOS_HTTP.NO_ENCONTRADO).json({
                success: false,
                message: 'PQR no encontrado.',
                data: null,
            });
        }
        res.status(CODIGOS_HTTP.OBTENIDO).json({
            success: true,
            message: 'PQR obtenido exitosamente.',
            data: pqr,
        });
    } catch (error) {
        res.status(CODIGOS_HTTP.ERROR_INTERNO).json({ message: error.message });
    }
}

const actualizarPQR = async (req, res) => {
    try {
        const pqrActualizado = await pqrService.actualizarPQR(req.params.id, req.body);
        if (!pqrActualizado) {
            return res.status(CODIGOS_HTTP.NO_ENCONTRADO).json({
                success: false,
                message: 'PQR no encontrado.',
                data: null,
            });
        }
        res.status(CODIGOS_HTTP.CREADO).json({
            success: true,
            message: 'PQR actualizado exitosamente.',
            data: pqrActualizado,
        });
    } catch (error) {
        res.status(CODIGOS_HTTP.ERROR_INTERNO).json({ message: error.message });
    }
}

const eliminarPQR = async (req, res) => {
    try {
        const pqrEliminado = await pqrService.eliminarPQR(req.params.id);
        if (!pqrEliminado) {
            return res.status(CODIGOS_HTTP.NO_ENCONTRADO).json({
                success: false,
                message: 'PQR no encontrado.',
                data: null,
            });
        }
        res.status(CODIGOS_HTTP.OBTENIDO).json({
            success: true,
            message: 'PQR eliminado exitosamente.',
            data: pqrEliminado,
        });
    } catch (error) {
        res.status(CODIGOS_HTTP.ERROR_INTERNO).json({ message: error.message });
    }
}

module.exports = {
    crearPQR,
    obtenerPQR,
    obtenerPQRPorId,
    actualizarPQR,
    eliminarPQR
}
