// ==========================================================
// controllers/OtrosiesController.js
// Capa de controladores: maneja la entrada/salida HTTP de cada
// endpoint (req/res), delega la logica de negocio al service y
// se encarga de responder con el formato JSON estandar de la API.
// ==========================================================

const OtrosiesServices = require('../services/OtrosiesServices');
const CODIGOS_HTTP = require('../utils/codigosHttp');

const otrosiesService = new OtrosiesServices();

const crearOtrosi = async (req, res) => {
    try {
        const nuevoOtrosi = await otrosiesService.crearOtrosi(req.body);

        res.status(CODIGOS_HTTP.CREADO).json({
            success: true,
            message: 'Otrosi creado exitosamente.',
            data: nuevoOtrosi,
        });
    } catch (error) {
        res.status(CODIGOS_HTTP.ERROR_INTERNO).json({ message: error.message });
    }
}

const obtenerOtrosies = async (req, res) => {
    try {
        const otrosies = await otrosiesService.obtenerOtrosies();
        res.status(CODIGOS_HTTP.OBTENIDO).json({
            success: true,
            message: 'Otrosies obtenidos exitosamente.',
            data: otrosies,
        });
    } catch (error) {
        res.status(CODIGOS_HTTP.ERROR_INTERNO).json({ message: error.message });
    }
}

const obtenerOtrosiPorId = async (req, res) => {
    try {
        const otrosi = await otrosiesService.obtenerOtrosiPorId(req.params.id);
        if (!otrosi) {
            return res.status(CODIGOS_HTTP.NO_ENCONTRADO).json({
                success: false,
                message: 'Otrosi no encontrado.',
                data: null,
            });
        }
        res.status(CODIGOS_HTTP.OBTENIDO).json({
            success: true,
            message: 'Otrosi obtenido exitosamente.',
            data: otrosi,
        });
    } catch (error) {
        res.status(CODIGOS_HTTP.ERROR_INTERNO).json({ message: error.message });
    }
}

const actualizarOtrosi = async (req, res) => {
    try {
        const otrosiActualizado = await otrosiesService.actualizarOtrosi(req.params.id, req.body);
        if (!otrosiActualizado) {
            return res.status(CODIGOS_HTTP.NO_ENCONTRADO).json({
                success: false,
                message: 'Otrosi no encontrado.',
                data: null,
            });
        }
        res.status(CODIGOS_HTTP.CREADO).json({
            success: true,
            message: 'Otrosi actualizado exitosamente.',
            data: otrosiActualizado,
        });
    } catch (error) {
        res.status(CODIGOS_HTTP.ERROR_INTERNO).json({ message: error.message });
    }
}

const eliminarOtrosi = async (req, res) => {
    try {
        const otrosiEliminado = await otrosiesService.eliminarOtrosi(req.params.id);
        if (!otrosiEliminado) {
            return res.status(CODIGOS_HTTP.NO_ENCONTRADO).json({
                success: false,
                message: 'Otrosi no encontrado.',
                data: null,
            });
        }
        res.status(CODIGOS_HTTP.OBTENIDO).json({
            success: true,
            message: 'Otrosi eliminado exitosamente.',
            data: otrosiEliminado,
        });
    } catch (error) {
        res.status(CODIGOS_HTTP.ERROR_INTERNO).json({ message: error.message });
    }
}

module.exports = {
    crearOtrosi,
    obtenerOtrosies,
    obtenerOtrosiPorId,
    actualizarOtrosi,
    eliminarOtrosi
}
