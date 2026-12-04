// ==========================================================
// controllers/PagosController.js
// Capa de controladores: maneja la entrada/salida HTTP de cada
// endpoint (req/res), delega la logica de negocio al service y
// se encarga de responder con el formato JSON estandar de la API.
// ==========================================================

const PagosServices = require('../services/PagosServices');
const CODIGOS_HTTP = require('../utils/codigosHttp');

const pagosService = new PagosServices();

const crearPago = async (req, res) => {
    try {
        const nuevoPago = await pagosService.crearPago(req.body);

        res.status(CODIGOS_HTTP.CREADO).json({
            success: true,
            message: 'Pago creado exitosamente.',
            data: nuevoPago,
        });
    } catch (error) {
        res.status(CODIGOS_HTTP.ERROR_INTERNO).json({ message: error.message });
    }
}

const obtenerPagos = async (req, res) => {
    try {
        const pagos = await pagosService.obtenerPagos();
        res.status(CODIGOS_HTTP.OBTENIDO).json({
            success: true,
            message: 'Pagos obtenidos exitosamente.',
            data: pagos,
        });
    } catch (error) {
        res.status(CODIGOS_HTTP.ERROR_INTERNO).json({ message: error.message });
    }
}

const obtenerPagoPorId = async (req, res) => {
    try {
        const pago = await pagosService.obtenerPagoPorId(req.params.id);
        if (!pago) {
            return res.status(CODIGOS_HTTP.NO_ENCONTRADO).json({
                success: false,
                message: 'Pago no encontrado.',
                data: null,
            });
        }
        res.status(CODIGOS_HTTP.OBTENIDO).json({
            success: true,
            message: 'Pago obtenido exitosamente.',
            data: pago,
        });
    } catch (error) {
        res.status(CODIGOS_HTTP.ERROR_INTERNO).json({ message: error.message });
    }
}

const actualizarPago = async (req, res) => {
    try {
        const pagoActualizado = await pagosService.actualizarPago(req.params.id, req.body);
        if (!pagoActualizado) {
            return res.status(CODIGOS_HTTP.NO_ENCONTRADO).json({
                success: false,
                message: 'Pago no encontrado.',
                data: null,
            });
        }
        res.status(CODIGOS_HTTP.CREADO).json({
            success: true,
            message: 'Pago actualizado exitosamente.',
            data: pagoActualizado,
        });
    } catch (error) {
        res.status(CODIGOS_HTTP.ERROR_INTERNO).json({ message: error.message });
    }
}

const eliminarPago = async (req, res) => {
    try {
        const pagoEliminado = await pagosService.eliminarPago(req.params.id);
        if (!pagoEliminado) {
            return res.status(CODIGOS_HTTP.NO_ENCONTRADO).json({
                success: false,
                message: 'Pago no encontrado.',
                data: null,
            });
        }
        res.status(CODIGOS_HTTP.OBTENIDO).json({
            success: true,
            message: 'Pago eliminado exitosamente.',
            data: pagoEliminado,
        });
    } catch (error) {
        res.status(CODIGOS_HTTP.ERROR_INTERNO).json({ message: error.message });
    }
}

module.exports = {
    crearPago,
    obtenerPagos,
    obtenerPagoPorId,
    actualizarPago,
    eliminarPago
}
