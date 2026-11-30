// ==========================================================
// controllers/VentasController.js
// Capa de controladores: maneja la entrada/salida HTTP de cada
// endpoint (req/res), delega la logica de negocio al service y
// se encarga de responder con el formato JSON estandar de la API.
// ==========================================================

const VentasServices = require('../services/VentasServices');
const CODIGOS_HTTP = require('../utils/codigosHttp');

const ventasService = new VentasServices();

const crearVenta = async (req, res) => {
    try {
        const nuevaVenta = await ventasService.crearVenta(req.body);

        res.status(CODIGOS_HTTP.CREADO).json({
            success: true,
            message: 'Venta creada exitosamente.',
            data: nuevaVenta,
        });
    } catch (error) {
        res.status(CODIGOS_HTTP.ERROR_INTERNO).json({ message: error.message });
    }
}

const obtenerVentas = async (req, res) => {
    try {
        const ventas = await ventasService.obtenerVentas();
        res.status(CODIGOS_HTTP.OBTENIDO).json({
            success: true,
            message: 'Ventas obtenidas exitosamente.',
            data: ventas,
        });
    } catch (error) {
        res.status(CODIGOS_HTTP.ERROR_INTERNO).json({ message: error.message });
    }
}

const obtenerVentaPorId = async (req, res) => {
    try {
        const venta = await ventasService.obtenerVentaPorId(req.params.id);
        if (!venta) {
            return res.status(CODIGOS_HTTP.NO_ENCONTRADO).json({
                success: false,
                message: 'Venta no encontrada.',
                data: null,
            });
        }
        res.status(CODIGOS_HTTP.OBTENIDO).json({
            success: true,
            message: 'Venta obtenida exitosamente.',
            data: venta,
        });
    } catch (error) {
        res.status(CODIGOS_HTTP.ERROR_INTERNO).json({ message: error.message });
    }
}

const actualizarVenta = async (req, res) => {
    try {
        const ventaActualizada = await ventasService.actualizarVenta(req.params.id, req.body);
        if (!ventaActualizada) {
            return res.status(CODIGOS_HTTP.NO_ENCONTRADO).json({
                success: false,
                message: 'Venta no encontrada.',
                data: null,
            });
        }
        res.status(CODIGOS_HTTP.CREADO).json({
            success: true,
            message: 'Venta actualizada exitosamente.',
            data: ventaActualizada,
        });
    } catch (error) {
        res.status(CODIGOS_HTTP.ERROR_INTERNO).json({ message: error.message });
    }
}

const eliminarVenta = async (req, res) => {
    try {
        const ventaEliminada = await ventasService.eliminarVenta(req.params.id);
        if (!ventaEliminada) {
            return res.status(CODIGOS_HTTP.NO_ENCONTRADO).json({
                success: false,
                message: 'Venta no encontrada.',
                data: null,
            });
        }
        res.status(CODIGOS_HTTP.OBTENIDO).json({
            success: true,
            message: 'Venta eliminada exitosamente.',
            data: ventaEliminada,
        });
    } catch (error) {
        res.status(CODIGOS_HTTP.ERROR_INTERNO).json({ message: error.message });
    }
}

module.exports = {
    crearVenta,
    obtenerVentas,
    obtenerVentaPorId,
    actualizarVenta,
    eliminarVenta
}
