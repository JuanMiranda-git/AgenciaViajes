// ==========================================================
// controllers/BitacoraController.js
// Capa de controladores: maneja la entrada/salida HTTP de cada
// endpoint (req/res), delega la logica de negocio al service y
// se encarga de responder con el formato JSON estandar de la API.
// ==========================================================

const BitacoraServices = require('../services/BitacoraServices');
const CODIGOS_HTTP = require('../utils/codigosHttp');

const bitacorasService = new BitacoraServices();

const crearBitacora = async (req, res) => {
    try {
        const nuevaBitacora = await bitacorasService.crearBitacora(req.body);

        res.status(CODIGOS_HTTP.CREADO).json({
            success: true,
            message: 'Bitacora creada exitosamente.',
            data: nuevaBitacora,
        });
    } catch (error) {
        res.status(CODIGOS_HTTP.ERROR_INTERNO).json({ message: error.message });
    }
}

const obtenerBitacoras = async (req, res) => {
    try {
        const bitacoras = await bitacorasService.obtenerBitacoras();
        res.status(CODIGOS_HTTP.OBTENIDO).json({
            success: true,
            message: 'Bitacoras obtenidas exitosamente.',
            data: bitacoras,
        });
    } catch (error) {
        res.status(CODIGOS_HTTP.ERROR_INTERNO).json({ message: error.message });
    }
}

const obtenerBitacoraPorId = async (req, res) => {
    try {
        const bitacora = await bitacorasService.obtenerBitacoraPorId(req.params.id);
        if (!bitacora) {
            return res.status(CODIGOS_HTTP.NO_ENCONTRADO).json({
                success: false,
                message: 'Bitacora no encontrada.',
                data: null,
            });
        }
        res.status(CODIGOS_HTTP.OBTENIDO).json({
            success: true,
            message: 'Bitacora obtenida exitosamente.',
            data: bitacora,
        });
    } catch (error) {
        res.status(CODIGOS_HTTP.ERROR_INTERNO).json({ message: error.message });
    }
}

const actualizarBitacora = async (req, res) => {
    try {
        const bitacoraActualizada = await bitacorasService.actualizarBitacora(req.params.id, req.body);
        if (!bitacoraActualizada) {
            return res.status(CODIGOS_HTTP.NO_ENCONTRADO).json({
                success: false,
                message: 'Bitacora no encontrada.',
                data: null,
            });
        }
        res.status(CODIGOS_HTTP.CREADO).json({
            success: true,
            message: 'Bitacora actualizada exitosamente.',
            data: bitacoraActualizada,
        });
    } catch (error) {
        res.status(CODIGOS_HTTP.ERROR_INTERNO).json({ message: error.message });
    }
}

const eliminarBitacora = async (req, res) => {
    try {
        const bitacoraEliminada = await bitacorasService.eliminarBitacora(req.params.id);
        if (!bitacoraEliminada) {
            return res.status(CODIGOS_HTTP.NO_ENCONTRADO).json({
                success: false,
                message: 'Bitacora no encontrada.',
                data: null,
            });
        }
        res.status(CODIGOS_HTTP.OBTENIDO).json({
            success: true,
            message: 'Bitacora eliminada exitosamente.',
            data: bitacoraEliminada,
        });
    } catch (error) {
        res.status(CODIGOS_HTTP.ERROR_INTERNO).json({ message: error.message });
    }
}

module.exports = {
    crearBitacora,
    obtenerBitacoras,
    obtenerBitacoraPorId,
    actualizarBitacora,
    eliminarBitacora
}
